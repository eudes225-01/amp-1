import React, { useState, useRef, useEffect } from "react";
import {
  Upload, FileText, Image as ImageIcon, Loader2, Building2, MapPin, CheckCircle2,
  AlertTriangle, ChevronDown, ChevronUp, LogOut, Crown, Lock, Plus, Trash2, Pencil,
} from "lucide-react";
import Auth from "./components/Auth";
import Politiques from "./components/Politiques";
import { genererPDF } from "./utils/pdf";
import { envoyerEmail } from "./utils/emailjs";
import { formatFCFA, formatNombre } from "./utils/format";
import {
  VILLES, VILLES_LISTE, SOUS_DETAILS, TYPES_CONSTRUCTION, TYPES_FONDATION,
  CATALOGUE_POSTES, RATIO_MAIN_OEUVRE, PARAMS_METRE,
  genererDQE, calculerSousDetail, calculerTotaux, recalculerLigne,
} from "./data/prix";
import { FEDAPAY_PUBLIC_KEY, PRIX_PREMIUM_FCFA, DEV_EMAILS, EMAILJS_TEMPLATES, ADMIN_EMAIL } from "./config";

// ---------------------------------------------------------------------------
// UI helpers
// ---------------------------------------------------------------------------
function StepBadge({ n, label, active, done }) {
  return (
    <div className="flex items-center gap-3">
      <div className={`flex h-10 w-10 items-center justify-center rounded-2xl text-sm font-bold transition-all ${
        done ? "bg-gradient-to-br from-teal-500 to-teal-700 text-white shadow-lg shadow-teal-200"
        : active ? "bg-gradient-to-br from-[#C2410C] to-[#F59E0B] text-white shadow-lg shadow-orange-200 scale-110"
        : "bg-white border-2 border-stone-200 text-stone-400"}`}>
        {done ? <CheckCircle2 size={18} /> : n}
      </div>
      <span className={`text-sm font-semibold ${active ? "text-stone-800" : done ? "text-teal-700" : "text-stone-400"}`}>{label}</span>
    </div>
  );
}

function PremiumBadge() {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-amber-400 to-orange-500 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white shadow">
      <Crown size={10} /> Premium
    </span>
  );
}

const labelClass = "mb-1.5 block text-xs font-bold uppercase tracking-wider text-stone-500";
const fieldClass = "w-full rounded-xl border border-orange-200 bg-white px-3.5 py-2.5 text-sm text-stone-800 shadow-sm focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-200 transition";

// ---------------------------------------------------------------------------
// APP
// ---------------------------------------------------------------------------
export default function App() {
  const [session, setSession] = useState(() => {
    try { return JSON.parse(localStorage.getItem("amb_session") || "null"); } catch { return null; }
  });

  const [isPremium, setIsPremium] = useState(false);
  useEffect(() => {
    if (!session) return;
    if (DEV_EMAILS.includes(session.email)) { setIsPremium(true); return; }
    setIsPremium(localStorage.getItem(`amb_premium_${session.email}`) === "1");
  }, [session]);
  const unlockPremium = () => {
    setIsPremium(true);
    if (session) localStorage.setItem(`amb_premium_${session.email}`, "1");
    if (session) {
      envoyerEmail(EMAILJS_TEMPLATES.PREMIUM, {
        to_email: session.email,
        user_name: session.nom,
      });
    }
  };

  const [step, setStep] = useState(1);
  const [planFile, setPlanFile] = useState(null);
  const [planKind, setPlanKind] = useState(null); // 'image' | 'pdf'
  const [extracting, setExtracting] = useState(false);
  const [extractError, setExtractError] = useState(null);

  const [form, setForm] = useState({
    typeConstruction: "logement_rdc",
    surfaceTotale: "",
    longueurMurs: "",
    hauteurSousPlafond: "3",
    nombreNiveaux: "1",
    ville: "",
    finition: "standard",
    fondationCle: "",
  });

  const [dqe, setDqe] = useState(null);       // { lignes, metre, totaux... }
  const [villeInfo, setVilleInfo] = useState(null);
  const [activeTab, setActiveTab] = useState("dqe");
  const [expandedLigne, setExpandedLigne] = useState(null);
  const [showPremiumModal, setShowPremiumModal] = useState(false);
  const [showPolitiques, setShowPolitiques] = useState(false);
  const [showAddPoste, setShowAddPoste] = useState(false);
  const [payError, setPayError] = useState("");
  const [sendingEmail, setSendingEmail] = useState(false);
  const [emailSentMsg, setEmailSentMsg] = useState("");

  const [coverInfo, setCoverInfo] = useState({
    titreProjet: "", maitreOuvrage: "", lieu: "", logoDataUrl: null, couleurAccent: "#C2410C",
  });

  const fileInputRef = useRef(null);
  const logoInputRef = useRef(null);

  // --- Upload (image OU pdf) ---
  const handleFile = async (file) => {
    if (!file) return;
    const isPdf = file.type === "application/pdf";
    const isImg = file.type.startsWith("image/");
    if (!isPdf && !isImg) {
      setExtractError({ type: "error", notes: "Format non supporté. Dépose une image (JPG, PNG) ou un PDF." });
      return;
    }
    if (isPdf && !isPremium) {
      setShowPremiumModal(true);
      return;
    }
    setPlanFile(file);
    setPlanKind(isPdf ? "pdf" : "image");
    setExtractError(null);
    const reader = new FileReader();
    reader.onload = async (e) => { await extractFromPlan(e.target.result, isPdf ? "pdf" : "image", file.type); };
    reader.readAsDataURL(file);
  };

  const extractFromPlan = async (dataUrl, kind, mime) => {
    setExtracting(true);
    setExtractError(null);
    try {
      const base64Data = dataUrl.split(",")[1];
      const apiEndpoint = import.meta.env.VITE_ANTHROPIC_PROXY_URL;
      if (!apiEndpoint) throw new Error("Analyse automatique non configurée");

      const sourceBlock = kind === "pdf"
        ? { type: "document", source: { type: "base64", media_type: "application/pdf", data: base64Data } }
        : { type: "image", source: { type: "base64", media_type: mime, data: base64Data } };

      const consigne =
        "Tu es métreur du bâtiment. Tu analyses un plan de construction (vue en plan, cotes en cm). " +
        "Applique les règles de lecture de plans et de métré : " +
        "1) repère les COTES écrites et calcule la LONGUEUR DE DÉVELOPPEMENT DES MURS = somme du périmètre extérieur + longueur des cloisons/refends intérieurs (en mètres). " +
        "2) calcule la SURFACE AU SOL habitable totale (somme des pièces, en m²) à partir des cotes. " +
        "3) compte les NIVEAUX, repère la HAUTEUR SOUS PLAFOND si indiquée (sinon 3 m). " +
        "Réponds UNIQUEMENT par un objet JSON valide, sans texte ni balise markdown, avec ces clés : " +
        '{"typeConstruction":"logement_rdc|logement_etage|villa|immeuble",' +
        '"surfaceTotale":nombre (m² au sol),' +
        '"longueurMurs":nombre (mètres linéaires de développement total des murs, périmètre + cloisons),' +
        '"hauteurSousPlafond":nombre (mètres, 3 par défaut),' +
        '"nombreNiveaux":entier,' +
        '"nombrePieces":entier,' +
        '"confiance":"haute|moyenne|faible",' +
        '"notes":"phrase courte en français : comment tu as lu les cotes et ce que l\'utilisateur doit vérifier"}. ' +
        "Si les cotes sont absentes ou illisibles, estime au mieux d'après les proportions et mets confiance:faible.";

      const response = await fetch(apiEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-6",
          max_tokens: 1000,
          messages: [{ role: "user", content: [sourceBlock, { type: "text", text: consigne }] }],
        }),
      });

      const data = await response.json();
      const textBlock = data.content?.find((b) => b.type === "text");
      if (!textBlock) throw new Error("Réponse vide");
      const parsed = JSON.parse(textBlock.text.trim().replace(/```json|```/g, "").trim());

      setForm((prev) => ({
        ...prev,
        typeConstruction: parsed.typeConstruction || prev.typeConstruction,
        surfaceTotale: parsed.surfaceTotale ? String(parsed.surfaceTotale) : prev.surfaceTotale,
        longueurMurs: parsed.longueurMurs ? String(parsed.longueurMurs) : prev.longueurMurs,
        hauteurSousPlafond: parsed.hauteurSousPlafond ? String(parsed.hauteurSousPlafond) : prev.hauteurSousPlafond,
        nombreNiveaux: parsed.nombreNiveaux ? String(parsed.nombreNiveaux) : prev.nombreNiveaux,
      }));

      if (parsed.confiance === "faible" || parsed.confiance === "moyenne") {
        setExtractError({
          type: "info",
          confiance: parsed.confiance,
          notes: (parsed.notes || "") +
            " La lecture automatique n'est pas certaine. Pour un meilleur résultat, envoie une photo ou une capture d'écran : prise bien droite (pas en angle), cadrée sur le plan, avec un bon éclairage, en t'assurant que les chiffres des cotes sont nets et lisibles (zoome si besoin sur les zones avec beaucoup de cotes). En attendant, vérifie/corrige les valeurs ci-dessous.",
        });
      } else if (parsed.confiance && parsed.notes) {
        setExtractError({ type: "info", confiance: parsed.confiance, notes: parsed.notes });
      }
      setStep(2);
    } catch (err) {
      console.error(err);
      setExtractError({
        type: "error",
        notes: "L'analyse automatique a échoué. Pour qu'elle fonctionne, importe une image nette du plan : photo prise bien droite (sans angle), bonne luminosité, cotes et chiffres bien lisibles, et si le plan est grand, prends-le en plusieurs photos zoomées par zone. En attendant, renseigne les informations manuellement ci-dessous — tu peux tout corriger.",
      });
      setStep(2);
    } finally {
      setExtracting(false);
    }
  };

  const updateForm = (k, v) => setForm((p) => ({ ...p, [k]: v }));

  const calculer = () => {
    const vInfo = VILLES[form.ville];
    const result = genererDQE(form, vInfo);
    setDqe(result);
    setVilleInfo(vInfo);
    setActiveTab("dqe");
    setExpandedLigne(null);
    setStep(3);
  };

  const reset = () => {
    setStep(1); setPlanFile(null); setPlanKind(null); setExtractError(null);
    setDqe(null); setVilleInfo(null);
    setForm({ typeConstruction: "logement_rdc", surfaceTotale: "", longueurMurs: "",
      hauteurSousPlafond: "3", nombreNiveaux: "1", ville: "", finition: "standard", fondationCle: "" });
  };

  // --- Édition du DQE (premium pour voir/éditer les prix, mais quantités éditables par tous) ---
  const majLignes = (nouvellesLignes) => {
    setDqe((d) => ({ ...d, lignes: nouvellesLignes, ...calculerTotaux(nouvellesLignes) }));
  };
  const editQuantite = (id, val) => {
    majLignes(dqe.lignes.map((l) => l.id === id ? recalculerLigne({ ...l, quantite: parseFloat(val) || 0 }) : l));
  };
  const editPU = (id, val) => {
    majLignes(dqe.lignes.map((l) => l.id === id ? recalculerLigne({ ...l, prixUnitaire: parseFloat(val) || 0 }) : l));
  };
  const supprimerLigne = (id) => majLignes(dqe.lignes.filter((l) => l.id !== id));
  const ajouterPoste = (cle) => {
    const sd = calculerSousDetail(cle);
    if (!sd) return;
    const nouvelle = {
      id: `add${Date.now()}`, numero: String(dqe.lignes.length + 1).padStart(2, "0"),
      cle, designation: sd.designation, unite: sd.unite, quantite: 1,
      prixUnitaire: Math.round(sd.prixUnitaire), coeffAjustement: 1, sousDetail: sd,
      montant: Math.round(sd.prixUnitaire),
    };
    majLignes([...dqe.lignes, nouvelle]);
    setShowAddPoste(false);
  };
  const changerFondation = (cle) => {
    updateForm("fondationCle", cle);
    const sd = calculerSousDetail(cle);
    majLignes(dqe.lignes.map((l) =>
      (l.cle && l.cle.startsWith("fondation_"))
        ? recalculerLigne({ ...l, cle, designation: sd.designation, unite: sd.unite, sousDetail: sd, prixUnitaire: Math.round(sd.prixUnitaire * l.coeffAjustement) })
        : l
    ));
  };

  const handleLogoUpload = (file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => setCoverInfo((p) => ({ ...p, logoDataUrl: e.target.result }));
    reader.readAsDataURL(file);
  };

  const logout = () => { localStorage.removeItem("amb_session"); setSession(null); reset(); };

  // --- FedaPay ---
  const payer = () => {
    setPayError("");
    if (!window.FedaPay) { setPayError("Module de paiement non chargé. Vérifie ta connexion et recharge la page."); return; }
    try {
      const w = window.FedaPay.init({
        public_key: FEDAPAY_PUBLIC_KEY,
        transaction: { amount: PRIX_PREMIUM_FCFA, description: "Avant-Métré BTP — Accès Premium" },
        customer: { email: session?.email || "" },
        currency: { iso: "XOF" },
        onComplete: (resp) => { if (resp.reason !== window.FedaPay.DIALOG_DISMISSED) unlockPremium(); },
      });
      w.open();
    } catch (e) { console.error(e); setPayError("Impossible d'ouvrir le paiement. Réessaie."); }
  };

  const totaux = dqe ? { sousTotal: dqe.sousTotal, marge: dqe.marge, baseHT: dqe.baseHT, tva: dqe.tva, totalTTC: dqe.totalTTC } : null;

  // --- Envoi du devis par email (template 3) ---
  const envoyerDevisParMail = async () => {
    if (!session || !totaux) return;
    setSendingEmail(true);
    setEmailSentMsg("");
    const ok = await envoyerEmail(EMAILJS_TEMPLATES.DEVIS, {
      to_email: session.email,
      bcc_email: ADMIN_EMAIL,
      projet: coverInfo.titreProjet || `Projet à ${form.ville || ""}`,
      total_ttc: formatFCFA(totaux.totalTTC),
      lien: window.location.href,
      date: new Date().toLocaleDateString("fr-FR"),
    });
    setEmailSentMsg(ok ? "Devis envoyé par email avec succès." : "L'envoi a échoué. Réessaie plus tard.");
    setSendingEmail(false);
  };


  if (!session) return <Auth onAuth={setSession} />;

  return (
    <div className="min-h-screen bg-[#FDF8F3] text-stone-800">
      <header className="sticky top-0 z-40 border-b border-orange-100 bg-white/80 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-3.5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-[#C2410C] to-[#F59E0B] text-white shadow-lg shadow-orange-200">
              <Building2 size={20} />
            </div>
            <div>
              <div className="text-lg font-extrabold tracking-tight leading-none">Avant-Métré BTP</div>
              <div className="text-[11px] font-medium text-stone-400">Estimation de construction · Bénin</div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {isPremium && <PremiumBadge />}
            <span className="hidden sm:block text-sm font-semibold text-stone-600">{session.nom}</span>
            <button onClick={logout} title="Se déconnecter"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-orange-200 text-stone-500 transition hover:bg-orange-50 hover:text-[#C2410C]">
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-6 py-10">
        <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between sm:gap-0">
          <StepBadge n={1} label="Plan ou saisie" active={step === 1} done={step > 1} />
          <div className="hidden h-0.5 flex-1 rounded bg-gradient-to-r from-orange-200 to-amber-100 sm:mx-4 sm:block" />
          <StepBadge n={2} label="Métré du projet" active={step === 2} done={step > 2} />
          <div className="hidden h-0.5 flex-1 rounded bg-gradient-to-r from-orange-200 to-amber-100 sm:mx-4 sm:block" />
          <StepBadge n={3} label="DQE & estimation" active={step === 3} done={false} />
        </div>

        {/* ÉTAPE 1 — UPLOAD */}
        {step === 1 && (
          <section className="space-y-6">
            <div>
              <h1 className="text-3xl font-extrabold tracking-tight">
                Importer un <span className="bg-gradient-to-r from-[#C2410C] to-[#F59E0B] bg-clip-text text-transparent">plan</span>
              </h1>
              <p className="mt-2 text-sm text-stone-500">
                Dépose une photo ou un scan de ton plan (JPG, PNG ou PDF). L'IA lit les cotes pour estimer
                la surface et les longueurs de murs — tu vérifies et corriges tout à l'étape suivante.
              </p>
            </div>

            {extractError && step === 1 && (
              <div className="flex gap-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                <AlertTriangle size={18} className="mt-0.5 shrink-0" /><p>{extractError.notes}</p>
              </div>
            )}

            <div
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => { e.preventDefault(); handleFile(e.dataTransfer.files?.[0]); }}
              className="group flex cursor-pointer flex-col items-center justify-center gap-4 rounded-3xl border-2 border-dashed border-orange-300 bg-gradient-to-b from-white to-orange-50/50 px-6 py-16 text-center shadow-sm transition hover:border-[#C2410C] hover:shadow-lg hover:shadow-orange-100">
              {extracting ? (
                <>
                  <Loader2 className="animate-spin text-[#C2410C]" size={36} />
                  <p className="text-sm font-semibold text-stone-600">Lecture du plan en cours…</p>
                </>
              ) : (
                <>
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[#C2410C] to-[#F59E0B] text-white shadow-lg shadow-orange-200 transition group-hover:scale-110">
                    <Upload size={28} />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-stone-700">Glisse ton plan ici, ou clique pour choisir</p>
                    <p className="mt-1 flex items-center justify-center gap-2 text-xs text-stone-400">
                      <ImageIcon size={13} /> JPG · PNG
                      <span className="text-stone-300">|</span>
                      <FileText size={13} /> PDF
                      {!isPremium && <PremiumBadge />}
                    </p>
                    {!isPremium && (
                      <p className="mt-2 text-[11px] text-amber-600">L'analyse de plans PDF est réservée aux comptes Premium. Les images (JPG, PNG) sont analysées gratuitement.</p>
                    )}
                  </div>
                </>
              )}
              <input ref={fileInputRef} type="file" accept="image/*,application/pdf" className="hidden"
                onChange={(e) => handleFile(e.target.files?.[0])} />
            </div>

            <div className="flex items-center gap-3">
              <div className="h-px flex-1 bg-orange-100" />
              <span className="text-xs font-bold uppercase tracking-widest text-stone-300">ou</span>
              <div className="h-px flex-1 bg-orange-100" />
            </div>

            <button onClick={() => setStep(2)}
              className="w-full rounded-2xl border-2 border-[#0D9488] px-6 py-3.5 text-sm font-bold text-[#0F766E] transition hover:bg-[#0D9488] hover:text-white">
              Saisir le métré manuellement
            </button>
          </section>
        )}

        {/* ÉTAPE 2 — MÉTRÉ */}
        {step === 2 && (
          <section className="space-y-6">
            <div>
              <h1 className="text-3xl font-extrabold tracking-tight">Métré du projet</h1>
              <p className="mt-2 text-sm text-stone-500">Vérifie et complète. Les longueurs de murs se lisent sur les cotes du plan (périmètre + cloisons).</p>
            </div>

            {extractError && (
              <div className={`flex gap-3 rounded-2xl border px-4 py-3 text-sm ${extractError.type === "error" ? "border-red-200 bg-red-50 text-red-700" : "border-teal-200 bg-teal-50 text-teal-800"}`}>
                <AlertTriangle size={18} className="mt-0.5 shrink-0" />
                <div>
                  {extractError.confiance && <p className="font-bold">Confiance de lecture : {extractError.confiance}</p>}
                  <p>{extractError.notes}</p>
                </div>
              </div>
            )}

            {planFile && (
              <div className="flex items-center gap-3 rounded-2xl border border-orange-100 bg-white px-4 py-3 shadow-sm">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-50 text-[#C2410C]">
                  {planKind === "pdf" ? <FileText size={18} /> : <ImageIcon size={18} />}
                </div>
                <div className="text-sm"><p className="font-bold">{planFile.name}</p>
                  <p className="text-xs text-stone-400">Plan {planKind === "pdf" ? "PDF" : "image"} importé</p></div>
              </div>
            )}

            <div className="rounded-3xl border border-orange-100 bg-white p-6 shadow-sm">
              <div className="grid gap-5 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className={labelClass}>Type de construction</label>
                  <select value={form.typeConstruction} onChange={(e) => updateForm("typeConstruction", e.target.value)} className={fieldClass}>
                    {TYPES_CONSTRUCTION.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
                  </select>
                </div>

                <div>
                  <label className={labelClass}>Surface au sol (m²)</label>
                  <input type="number" min="0" value={form.surfaceTotale} onChange={(e) => updateForm("surfaceTotale", e.target.value)} placeholder="ex : 120" className={fieldClass} />
                </div>
                <div>
                  <label className={labelClass}>Développement des murs (ml)</label>
                  <input type="number" min="0" value={form.longueurMurs} onChange={(e) => updateForm("longueurMurs", e.target.value)} placeholder="périmètre + cloisons" className={fieldClass} />
                  <p className="mt-1 text-[11px] text-stone-400">Somme des cotes : périmètre extérieur + murs intérieurs. Laisse vide pour une estimation auto.</p>
                </div>

                <div>
                  <label className={labelClass}>Hauteur sous plafond (m)</label>
                  <input type="number" min="2" step="0.1" value={form.hauteurSousPlafond} onChange={(e) => updateForm("hauteurSousPlafond", e.target.value)} className={fieldClass} />
                </div>
                <div>
                  <label className={labelClass}>Nombre de niveaux</label>
                  <input type="number" min="1" value={form.nombreNiveaux} onChange={(e) => updateForm("nombreNiveaux", e.target.value)} className={fieldClass} />
                </div>

                <div>
                  <label className={labelClass}>Niveau de finition</label>
                  <select value={form.finition} onChange={(e) => updateForm("finition", e.target.value)} className={fieldClass}>
                    <option value="economique">Économique</option>
                    <option value="standard">Standard</option>
                    <option value="haut_de_gamme">Haut de gamme</option>
                  </select>
                </div>
                <div>
                  <label className={labelClass}><MapPin size={12} className="mr-1 inline" />Ville du projet</label>
                  <select value={form.ville} onChange={(e) => { updateForm("ville", e.target.value); updateForm("fondationCle", ""); }} className={fieldClass}>
                    <option value="">— Sélectionner —</option>
                    {VILLES_LISTE.map((v) => <option key={v} value={v}>{v} ({VILLES[v].region})</option>)}
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className={labelClass}>Type de fondation</label>
                  <select value={form.fondationCle || (form.ville ? VILLES[form.ville].fondationCle : "")} onChange={(e) => updateForm("fondationCle", e.target.value)} className={fieldClass}>
                    <option value="">{form.ville ? "Recommandée automatiquement" : "— Sélectionner une ville d'abord —"}</option>
                    {TYPES_FONDATION.map((f) => <option key={f.cle} value={f.cle}>{f.label}</option>)}
                  </select>
                </div>

                {form.ville && (
                  <div className="sm:col-span-2 rounded-2xl border border-teal-200 bg-gradient-to-r from-teal-50 to-emerald-50 px-4 py-3 text-sm">
                    <p className="text-xs font-bold uppercase tracking-wider text-teal-600">Sol & fondation conseillée</p>
                    <p className="mt-1 text-teal-900">
                      <span className="font-bold">{SOUS_DETAILS[form.fondationCle || VILLES[form.ville].fondationCle].designation}</span>
                      {" "}— sol {VILLES[form.ville].sol}. Tu peux la modifier ci-dessus, puis l'ajuster encore dans le DQE.
                    </p>
                  </div>
                )}
              </div>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <button onClick={() => setStep(1)} className="rounded-2xl border border-stone-200 px-6 py-3.5 text-sm font-bold text-stone-500 transition hover:border-stone-400">Retour</button>
              <button onClick={calculer} disabled={!form.surfaceTotale || !form.ville}
                className="flex-1 rounded-2xl bg-gradient-to-r from-[#C2410C] to-[#EA580C] px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-orange-200 transition hover:from-[#9A3412] hover:to-[#C2410C] disabled:cursor-not-allowed disabled:from-stone-300 disabled:to-stone-300 disabled:shadow-none">
                Générer le DQE
              </button>
            </div>
          </section>
        )}

        {/* ÉTAPE 3 — DQE */}
        {step === 3 && dqe && totaux && (
          <section className="space-y-6">
            <div>
              <h1 className="text-3xl font-extrabold tracking-tight">Devis estimatif</h1>
              <p className="mt-2 text-sm text-stone-500">
                {form.ville} ({villeInfo?.region}) · {formatNombre(dqe.metre.surfaceConstruite, 1)} m² construits ·
                {" "}{formatNombre(dqe.metre.devMurTotal, 1)} ml de murs{dqe.metre.estimationMurs ? " (estimés)" : ""}
              </p>
            </div>

            {/* TOTAL (toujours visible) */}
            <div className="overflow-hidden rounded-3xl shadow-xl shadow-orange-100">
              <div className="bg-gradient-to-r from-[#9A3412] via-[#C2410C] to-[#F59E0B] px-6 py-5 text-white">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-bold uppercase tracking-wider text-orange-100">Coût total estimé (TTC)</span>
                  <span className="text-2xl font-extrabold">{formatFCFA(totaux.totalTTC)}</span>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-px bg-orange-100 sm:grid-cols-4">
                {[["Sous-total travaux", totaux.sousTotal], ["Marge entreprise (12%)", totaux.marge], ["Total HT", totaux.baseHT], ["TVA (18%)", totaux.tva]].map(([lbl, val]) => (
                  <div key={lbl} className="bg-white px-4 py-3.5">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-stone-400">{lbl}</p>
                    <p className="mt-1 text-sm font-bold text-stone-700">{formatFCFA(val)}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Onglets */}
            <div className="flex flex-wrap gap-2">
              {[{ id: "dqe", label: "DQE", lock: false },
                { id: "bpu", label: "Prix unitaires (BPU)", lock: !isPremium },
                { id: "sousdetail", label: "Sous-détails", lock: !isPremium }].map((tab) => (
                <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-1.5 rounded-full px-5 py-2 text-sm font-bold transition ${activeTab === tab.id ? "bg-gradient-to-r from-[#C2410C] to-[#EA580C] text-white shadow-lg shadow-orange-200" : "bg-white border border-orange-200 text-stone-500 hover:text-[#C2410C]"}`}>
                  {tab.lock && <Lock size={12} />}{tab.label}
                </button>
              ))}
            </div>

            {/* DQE (gratuit : désignation + quantité + montant ; PU masqué si non premium) */}
            {activeTab === "dqe" && (
              <div className="space-y-3">
                <div className="overflow-x-auto rounded-3xl border border-orange-100 bg-white shadow-sm">
                  <table className="w-full text-xs sm:text-sm">
                    <thead>
                      <tr className="bg-gradient-to-r from-[#C2410C] to-[#EA580C] text-white">
                        <th className="px-3 py-3 text-left font-bold">N°</th>
                        <th className="px-3 py-3 text-left font-bold">Désignation</th>
                        <th className="px-3 py-3 text-right font-bold">U</th>
                        <th className="px-3 py-3 text-right font-bold">Qté</th>
                        <th className="px-3 py-3 text-right font-bold">{isPremium ? "PU" : ""}</th>
                        <th className="px-3 py-3 text-right font-bold">Montant</th>
                        <th className="px-2 py-3"></th>
                      </tr>
                    </thead>
                    <tbody>
                      {dqe.lignes.map((l, i) => {
                        const isFond = l.cle && l.cle.startsWith("fondation_");
                        return (
                          <tr key={l.id} className={i % 2 === 1 ? "bg-orange-50/50" : ""}>
                            <td className="px-3 py-2 font-semibold text-stone-400">{String(i + 1).padStart(2, "0")}</td>
                            <td className="px-3 py-2">
                              {l.designation}
                              {isFond && (
                                <select value={l.cle} onChange={(e) => changerFondation(e.target.value)}
                                  className="mt-1 block w-full rounded-lg border border-teal-200 bg-teal-50 px-2 py-1 text-[11px] font-semibold text-teal-800">
                                  {TYPES_FONDATION.map((f) => <option key={f.cle} value={f.cle}>{f.label}</option>)}
                                </select>
                              )}
                            </td>
                            <td className="px-3 py-2 text-right text-stone-500">{l.unite}</td>
                            <td className="px-2 py-2 text-right">
                              <input type="number" value={l.quantite} onChange={(e) => editQuantite(l.id, e.target.value)}
                                className="w-16 rounded-lg border border-orange-200 px-2 py-1 text-right text-xs focus:border-orange-500 focus:outline-none" />
                            </td>
                            <td className="px-2 py-2 text-right">
                              {isPremium ? (
                                <input type="number" value={l.prixUnitaire} onChange={(e) => editPU(l.id, e.target.value)}
                                  className="w-24 rounded-lg border border-orange-200 px-2 py-1 text-right text-xs focus:border-orange-500 focus:outline-none" />
                              ) : (
                                <span className="text-stone-300">•••</span>
                              )}
                            </td>
                            <td className="px-3 py-2 text-right font-bold">{formatFCFA(l.montant)}</td>
                            <td className="px-2 py-2 text-right">
                              <button onClick={() => supprimerLigne(l.id)} className="text-stone-300 transition hover:text-red-500"><Trash2 size={14} /></button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                    <tfoot>
                      <tr className="bg-gradient-to-r from-teal-600 to-teal-700 text-white">
                        <td colSpan={5} className="px-3 py-3.5 text-sm font-extrabold sm:text-base">TOTAL HT TRAVAUX</td>
                        <td className="px-3 py-3.5 text-right text-sm font-extrabold sm:text-base">{formatFCFA(dqe.sousTotal)}</td>
                        <td></td>
                      </tr>
                    </tfoot>
                  </table>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <button onClick={() => setShowAddPoste(true)}
                    className="inline-flex items-center gap-2 rounded-xl border-2 border-dashed border-[#0D9488] px-4 py-2.5 text-sm font-bold text-[#0F766E] transition hover:bg-teal-50">
                    <Plus size={16} /> Ajouter un poste
                  </button>
                  <span className="inline-flex items-center gap-1.5 text-xs text-stone-400">
                    <Pencil size={12} /> Quantités, fondation et postes sont modifiables.
                    {!isPremium && " Les prix unitaires sont masqués (premium)."}
                  </span>
                </div>
              </div>
            )}

            {/* BPU (premium) */}
            {activeTab === "bpu" && (
              isPremium ? (
                <div className="overflow-x-auto rounded-3xl border border-orange-100 bg-white shadow-sm">
                  <table className="w-full text-xs sm:text-sm">
                    <thead>
                      <tr className="bg-gradient-to-r from-[#C2410C] to-[#EA580C] text-white">
                        <th className="px-4 py-3 text-left font-bold">Code</th>
                        <th className="px-4 py-3 text-left font-bold">Désignation</th>
                        <th className="px-4 py-3 text-right font-bold">U</th>
                        <th className="px-4 py-3 text-right font-bold">Matériaux</th>
                        <th className="px-4 py-3 text-right font-bold">M. d'œuvre</th>
                        <th className="px-4 py-3 text-right font-bold">PU</th>
                      </tr>
                    </thead>
                    <tbody>
                      {dqe.lignes.map((l, i) => (
                        <tr key={l.id} className={i % 2 === 1 ? "bg-orange-50/50" : ""}>
                          <td className="px-4 py-2.5 font-semibold text-[#C2410C]">P-{String(i + 1).padStart(2, "0")}</td>
                          <td className="px-4 py-2.5">{l.designation}</td>
                          <td className="px-4 py-2.5 text-right text-stone-500">{l.unite}</td>
                          <td className="px-4 py-2.5 text-right">{formatFCFA(l.sousDetail.totalMateriaux * l.coeffAjustement)}</td>
                          <td className="px-4 py-2.5 text-right">{formatFCFA(l.sousDetail.mainOeuvre * l.coeffAjustement)}</td>
                          <td className="px-4 py-2.5 text-right font-bold">{formatFCFA(l.prixUnitaire)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <p className="border-t border-orange-100 bg-orange-50/50 px-4 py-3 text-xs text-stone-400">
                    Main d'œuvre estimée à {Math.round(RATIO_MAIN_OEUVRE * 100)}% du coût des matériaux.
                  </p>
                </div>
              ) : <LockedPanel onUnlock={() => setShowPremiumModal(true)} label="le bordereau des prix unitaires" />
            )}

            {/* Sous-détails (premium) */}
            {activeTab === "sousdetail" && (
              isPremium ? (
                <div className="space-y-3">
                  {dqe.lignes.map((l, i) => (
                    <div key={l.id} className="overflow-hidden rounded-2xl border border-orange-100 bg-white shadow-sm">
                      <button onClick={() => setExpandedLigne(expandedLigne === l.id ? null : l.id)}
                        className="flex w-full items-center justify-between px-5 py-3.5 text-left text-sm transition hover:bg-orange-50/50">
                        <span><span className="font-bold text-[#C2410C]">P-{String(i + 1).padStart(2, "0")}</span><span className="ml-2 font-semibold">{l.designation}</span></span>
                        {expandedLigne === l.id ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                      </button>
                      {expandedLigne === l.id && (
                        <div className="overflow-x-auto border-t border-orange-100">
                          <table className="w-full text-xs">
                            <thead>
                              <tr className="bg-orange-50 text-stone-500">
                                <th className="px-4 py-2 text-left font-bold">Composant</th>
                                <th className="px-4 py-2 text-right font-bold">U</th>
                                <th className="px-4 py-2 text-right font-bold">Qté/u.</th>
                                <th className="px-4 py-2 text-right font-bold">PU</th>
                                <th className="px-4 py-2 text-right font-bold">Montant</th>
                              </tr>
                            </thead>
                            <tbody>
                              {l.sousDetail.lignes.map((c, idx) => (
                                <tr key={idx} className="border-t border-orange-50">
                                  <td className="px-4 py-2">{c.designation}</td>
                                  <td className="px-4 py-2 text-right text-stone-500">{c.unite}</td>
                                  <td className="px-4 py-2 text-right">{formatNombre(c.quantite)}</td>
                                  <td className="px-4 py-2 text-right">{formatFCFA(c.prixUnitaire)}</td>
                                  <td className="px-4 py-2 text-right">{formatFCFA(c.montant * l.coeffAjustement)}</td>
                                </tr>
                              ))}
                              <tr className="border-t border-orange-100 text-stone-500">
                                <td colSpan={4} className="px-4 py-2 font-semibold">Sous-total matériaux</td>
                                <td className="px-4 py-2 text-right font-semibold">{formatFCFA(l.sousDetail.totalMateriaux * l.coeffAjustement)}</td>
                              </tr>
                              <tr className="text-stone-500">
                                <td colSpan={4} className="px-4 py-2 font-semibold">Main d'œuvre ({Math.round(RATIO_MAIN_OEUVRE * 100)}%)</td>
                                <td className="px-4 py-2 text-right font-semibold">{formatFCFA(l.sousDetail.mainOeuvre * l.coeffAjustement)}</td>
                              </tr>
                              <tr className="bg-gradient-to-r from-teal-50 to-emerald-50 font-bold text-teal-900">
                                <td colSpan={4} className="px-4 py-2.5">Prix unitaire (PU)</td>
                                <td className="px-4 py-2.5 text-right">{formatFCFA(l.prixUnitaire)}</td>
                              </tr>
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : <LockedPanel onUnlock={() => setShowPremiumModal(true)} label="les sous-détails de prix" />
            )}

            {/* Export / premium */}
            <div className="overflow-hidden rounded-3xl border border-amber-200 bg-gradient-to-r from-amber-50 via-orange-50 to-amber-50 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-4 px-6 py-5">
                <div>
                  <div className="flex items-center gap-2 text-sm font-extrabold text-stone-800">
                    <FileText size={16} className="text-[#C2410C]" /> Export PDF complet <PremiumBadge />
                  </div>
                  <p className="mt-1 text-xs text-stone-500">Prix unitaires, BPU, sous-détails et page de garde personnalisée, prêts à imprimer.</p>
                </div>
                <button onClick={() => isPremium ? setShowPremiumModal(true) : setShowPremiumModal(true)}
                  className="shrink-0 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 px-5 py-2.5 text-xs font-extrabold text-white shadow-lg shadow-amber-200 transition hover:from-amber-600 hover:to-orange-600">
                  {isPremium ? "Personnaliser et exporter" : `Débloquer · ${formatFCFA(PRIX_PREMIUM_FCFA)}`}
                </button>
              </div>
            </div>

            <div className="flex gap-3 rounded-2xl border border-stone-200 bg-white px-5 py-4 text-sm text-stone-500">
              <AlertTriangle size={18} className="mt-0.5 shrink-0 text-amber-500" />
              <p>Ceci est un avant-métré. Il est conseillé de consulter une entreprise pour une réelle quantification, en prenant en compte une étude de sol.</p>
            </div>

            <button onClick={reset} className="w-full rounded-2xl border border-stone-200 px-6 py-3.5 text-sm font-bold text-stone-500 transition hover:border-[#C2410C] hover:text-[#C2410C]">
              Nouvelle estimation
            </button>
          </section>
        )}

        {/* Modale ajouter poste */}
        {showAddPoste && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/50 px-4 backdrop-blur-sm" onClick={() => setShowAddPoste(false)}>
            <div className="max-h-[80vh] w-full max-w-md overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
              <h2 className="mb-4 text-lg font-extrabold">Ajouter un poste</h2>
              <div className="space-y-1.5">
                {CATALOGUE_POSTES.map((p) => (
                  <button key={p.cle} onClick={() => ajouterPoste(p.cle)}
                    className="flex w-full items-center justify-between rounded-xl border border-orange-100 px-4 py-2.5 text-left text-sm transition hover:border-[#C2410C] hover:bg-orange-50">
                    <span>{p.designation}</span>
                    <span className="text-xs font-semibold text-stone-400">{p.unite}</span>
                  </button>
                ))}
              </div>
              <button onClick={() => setShowAddPoste(false)} className="mt-4 w-full rounded-xl border border-stone-200 px-4 py-2.5 text-sm font-bold text-stone-500">Fermer</button>
            </div>
          </div>
        )}

        {/* Modale premium / export */}
        {showPremiumModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/50 px-4 backdrop-blur-sm">
            <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-white p-7 shadow-2xl">
              <div className="mb-5 flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 text-white"><Crown size={18} /></div>
                <h2 className="text-xl font-extrabold">{isPremium ? "Export PDF personnalisé" : "Passer en Premium"}</h2>
              </div>

              {isPremium ? (
                <div className="space-y-4">
                  <div><label className={labelClass}>Titre du projet</label>
                    <input type="text" value={coverInfo.titreProjet} onChange={(e) => setCoverInfo((p) => ({ ...p, titreProjet: e.target.value }))} placeholder="ex : Villa R+1 à Cotonou" className={fieldClass} /></div>
                  <div><label className={labelClass}>Maître d'ouvrage / Client</label>
                    <input type="text" value={coverInfo.maitreOuvrage} onChange={(e) => setCoverInfo((p) => ({ ...p, maitreOuvrage: e.target.value }))} placeholder="ex : M. Jean Dupont" className={fieldClass} /></div>
                  <div><label className={labelClass}>Lieu</label>
                    <input type="text" value={coverInfo.lieu} onChange={(e) => setCoverInfo((p) => ({ ...p, lieu: e.target.value }))} placeholder={form.ville || "ex : Cotonou"} className={fieldClass} /></div>
                  <div><label className={labelClass}>Logo (optionnel)</label>
                    <div onClick={() => logoInputRef.current?.click()} className="flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-orange-300 bg-orange-50/50 px-4 py-3 transition hover:border-[#C2410C]">
                      {coverInfo.logoDataUrl ? <img src={coverInfo.logoDataUrl} alt="Logo" className="h-10 w-10 rounded object-contain" /> : <ImageIcon size={20} className="text-stone-400" />}
                      <span className="text-sm font-semibold text-stone-500">{coverInfo.logoDataUrl ? "Changer le logo" : "Importer un logo"}</span>
                    </div>
                    <input ref={logoInputRef} type="file" accept="image/*" className="hidden" onChange={(e) => handleLogoUpload(e.target.files?.[0])} /></div>
                  <div><label className={labelClass}>Couleur d'accent</label>
                    <input type="color" value={coverInfo.couleurAccent} onChange={(e) => setCoverInfo((p) => ({ ...p, couleurAccent: e.target.value }))} className="h-11 w-24 cursor-pointer rounded-xl border border-orange-200" /></div>
                  <div className="flex gap-3 pt-2">
                    <button onClick={() => setShowPremiumModal(false)} className="flex-1 rounded-xl border border-stone-200 px-4 py-3 text-sm font-bold text-stone-500">Fermer</button>
                    <button onClick={() => { genererPDF({ dqe, totaux, form, villeInfo, coverInfo }); setShowPremiumModal(false); }}
                      className="flex-1 rounded-xl bg-gradient-to-r from-teal-600 to-teal-700 px-4 py-3 text-sm font-extrabold text-white shadow-lg shadow-teal-200">Télécharger le PDF</button>
                  </div>
                  <button onClick={envoyerDevisParMail} disabled={sendingEmail}
                    className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-[#0D9488] px-4 py-3 text-sm font-extrabold text-[#0F766E] transition hover:bg-teal-50 disabled:opacity-60">
                    {sendingEmail && <Loader2 size={16} className="animate-spin" />}
                    Envoyer le devis par email
                  </button>
                  {emailSentMsg && <p className="text-center text-xs text-teal-700">{emailSentMsg}</p>}
                </div>
              ) : (
                <div className="space-y-4">
                  <p className="text-sm text-stone-600">Débloque l'accès complet pour ce projet :</p>
                  <ul className="space-y-2 text-sm text-stone-600">
                    {["Prix unitaires détaillés dans le DQE", "Bordereau des prix unitaires (BPU)", "Sous-détails de prix (matériaux + main d'œuvre)", "Export PDF professionnel personnalisable"].map((f) => (
                      <li key={f} className="flex items-start gap-2"><CheckCircle2 size={16} className="mt-0.5 shrink-0 text-teal-600" />{f}</li>
                    ))}
                  </ul>
                  <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
                    Paiement unique de <span className="font-extrabold">{formatFCFA(PRIX_PREMIUM_FCFA)}</span> — sécurisé par FedaPay (Mobile Money & carte bancaire).
                  </div>
                  {payError && <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">{payError}</div>}
                  <div className="flex gap-3">
                    <button onClick={() => setShowPremiumModal(false)} className="flex-1 rounded-xl border border-stone-200 px-4 py-3 text-sm font-bold text-stone-500">Plus tard</button>
                    <button onClick={payer} className="flex-1 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 px-4 py-3 text-sm font-extrabold text-white shadow-lg shadow-amber-200">Payer {formatFCFA(PRIX_PREMIUM_FCFA)}</button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {showPolitiques && <Politiques onClose={() => setShowPolitiques(false)} />}
      </main>

      <footer className="border-t border-orange-100 bg-white/60 py-6">
        <p className="mx-auto max-w-5xl px-6 text-center text-xs text-stone-400">
          Avant-Métré BTP · Les estimations sont indicatives ·{" "}
          <button onClick={() => setShowPolitiques(true)} className="font-semibold text-[#C2410C] underline underline-offset-2">Politiques d'utilisation</button>
        </p>
      </footer>
    </div>
  );
}

function LockedPanel({ onUnlock, label }) {
  return (
    <div className="flex flex-col items-center gap-4 rounded-3xl border border-amber-200 bg-gradient-to-b from-amber-50 to-orange-50 px-6 py-12 text-center shadow-sm">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 text-white shadow-lg shadow-amber-200"><Lock size={24} /></div>
      <div>
        <p className="text-base font-extrabold text-stone-800">Contenu premium</p>
        <p className="mt-1 max-w-sm text-sm text-stone-500">Débloque {label}, ainsi que tous les prix unitaires et l'export PDF.</p>
      </div>
      <button onClick={onUnlock} className="rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 px-6 py-3 text-sm font-extrabold text-white shadow-lg shadow-amber-200 transition hover:from-amber-600 hover:to-orange-600">
        Débloquer · {formatFCFA(PRIX_PREMIUM_FCFA)}
      </button>
    </div>
  );
}
