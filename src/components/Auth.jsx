import React, { useState } from "react";
import { Building2, Mail, Lock, User, Loader2, Sparkles, FileText, Calculator, Check } from "lucide-react";
import { EMAILJS_TEMPLATES, ADMIN_EMAIL, PRIX_PREMIUM_FCFA } from "../config";
import { envoyerEmail } from "../utils/emailjs";
import { formatFCFA } from "../utils/format";
import Politiques from "./Politiques";

// ---------------------------------------------------------------------------
// Authentification "MVP" : les comptes sont stockés dans le navigateur
// (localStorage) avec mot de passe haché (SHA-256). À chaque inscription,
// une notification est envoyée par EmailJS vers ADMIN_EMAIL (si configuré).
//
// ⚠️ Limite à connaître : ce n'est PAS une vraie authentification sécurisée
// (pas de serveur, pas de récupération de mot de passe, les comptes sont
// liés au navigateur de l'utilisateur). Suffisant pour lancer et collecter
// des inscriptions ; à remplacer par Firebase Auth / Supabase plus tard.
// ---------------------------------------------------------------------------

async function hashPassword(pw) {
  const enc = new TextEncoder().encode(pw);
  const buf = await crypto.subtle.digest("SHA-256", enc);
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function getUsers() {
  try {
    return JSON.parse(localStorage.getItem("amb_users") || "[]");
  } catch {
    return [];
  }
}

function saveUsers(users) {
  localStorage.setItem("amb_users", JSON.stringify(users));
}

async function notifierInscription({ nom, email }) {
  const date = new Date().toLocaleString("fr-FR");

  // Email 1 — Bienvenue, envoyé à l'utilisateur
  envoyerEmail(EMAILJS_TEMPLATES.BIENVENUE, {
    to_email: email,
    user_name: nom,
    prix_premium: formatFCFA(PRIX_PREMIUM_FCFA),
  });

  // Email 4 — Notification admin, envoyé à l'administrateur
  envoyerEmail(EMAILJS_TEMPLATES.ADMIN_NOTIF, {
    to_email: ADMIN_EMAIL,
    user_name: nom,
    user_email: email,
    date,
  });
}

export default function Auth({ onAuth }) {
  const [mode, setMode] = useState("signup"); // 'signup' | 'login'
  const [nom, setNom] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [accept, setAccept] = useState(false);
  const [showPolitiques, setShowPolitiques] = useState(false);

  const submit = async () => {
    setError("");
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(cleanEmail)) {
      setError("Entre une adresse email valide.");
      return;
    }
    if (password.length < 6) {
      setError("Le mot de passe doit faire au moins 6 caractères.");
      return;
    }
    if (mode === "signup" && nom.trim().length < 2) {
      setError("Entre ton nom complet.");
      return;
    }
    if (mode === "signup" && !accept) {
      setError("Tu dois accepter les politiques d'utilisation pour créer un compte.");
      return;
    }

    setLoading(true);
    try {
      const users = getUsers();
      const hash = await hashPassword(password);

      if (mode === "signup") {
        if (users.some((u) => u.email === cleanEmail)) {
          setError("Un compte existe déjà avec cet email. Connecte-toi plutôt.");
          setLoading(false);
          return;
        }
        const user = { nom: nom.trim(), email: cleanEmail, hash, createdAt: new Date().toISOString() };
        users.push(user);
        saveUsers(users);
        notifierInscription(user); // non bloquant
        localStorage.setItem("amb_session", JSON.stringify({ nom: user.nom, email: user.email }));
        onAuth({ nom: user.nom, email: user.email });
      } else {
        const user = users.find((u) => u.email === cleanEmail);
        if (!user || user.hash !== hash) {
          setError("Email ou mot de passe incorrect.");
          setLoading(false);
          return;
        }
        localStorage.setItem("amb_session", JSON.stringify({ nom: user.nom, email: user.email }));
        onAuth({ nom: user.nom, email: user.email });
      }
    } catch (e) {
      console.error(e);
      setError("Une erreur est survenue. Réessaie.");
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-orange-200 bg-white px-10 py-3 text-sm text-stone-800 placeholder-stone-400 shadow-sm focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-200 transition";

  return (
    <div className="min-h-screen bg-[#FDF8F3] flex items-stretch">
      {/* Panneau gauche — branding */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-gradient-to-br from-[#9A3412] via-[#C2410C] to-[#F59E0B] text-white">
        {/* motif décoratif */}
        <svg className="absolute inset-0 h-full w-full opacity-10" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="grid" width="42" height="42" patternUnits="userSpaceOnUse">
              <path d="M 42 0 L 0 0 0 42" fill="none" stroke="white" strokeWidth="1" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
        </svg>

        <div className="relative z-10 flex flex-col justify-center px-14 py-16 gap-10">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15 backdrop-blur">
              <Building2 size={26} />
            </div>
            <div>
              <div className="text-2xl font-extrabold tracking-tight">Avant-Métré BTP</div>
              <div className="text-sm text-orange-100">Estimation de construction — Bénin</div>
            </div>
          </div>

          <h1 className="text-4xl font-extrabold leading-tight">
            Ton devis de construction,
            <br />
            <span className="text-amber-200">en quelques minutes.</span>
          </h1>

          <div className="space-y-5">
            <div className="flex items-start gap-4">
              <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/15">
                <Sparkles size={20} />
              </div>
              <div>
                <p className="font-semibold">Analyse de plan par IA</p>
                <p className="text-sm text-orange-100">Dépose ton plan PDF, on en extrait les données.</p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/15">
                <Calculator size={20} />
              </div>
              <div>
                <p className="font-semibold">Prix officiels 2023</p>
                <p className="text-sm text-orange-100">Basé sur le Répertoire des Prix de Référence du Bénin.</p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/15">
                <FileText size={20} />
              </div>
              <div>
                <p className="font-semibold">DQE, BPU & sous-détails</p>
                <p className="text-sm text-orange-100">Export PDF professionnel avec page de garde personnalisée.</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Panneau droit — formulaire */}
      <div className="flex w-full lg:w-1/2 items-center justify-center px-6 py-12">
        <div className="w-full max-w-md">
          {/* logo mobile */}
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-[#C2410C] to-[#F59E0B] text-white">
              <Building2 size={22} />
            </div>
            <div>
              <div className="text-xl font-extrabold text-stone-800">Avant-Métré BTP</div>
              <div className="text-xs text-stone-500">Estimation de construction — Bénin</div>
            </div>
          </div>

          <div className="rounded-3xl border border-orange-100 bg-white p-8 shadow-xl shadow-orange-100/50">
            {/* Onglets */}
            <div className="mb-6 grid grid-cols-2 gap-1 rounded-2xl bg-orange-50 p-1">
              <button
                onClick={() => { setMode("signup"); setError(""); }}
                className={`rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                  mode === "signup"
                    ? "bg-gradient-to-r from-[#C2410C] to-[#EA580C] text-white shadow"
                    : "text-stone-600 hover:text-stone-800"
                }`}
              >
                Créer un compte
              </button>
              <button
                onClick={() => { setMode("login"); setError(""); }}
                className={`rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                  mode === "login"
                    ? "bg-gradient-to-r from-[#C2410C] to-[#EA580C] text-white shadow"
                    : "text-stone-600 hover:text-stone-800"
                }`}
              >
                Se connecter
              </button>
            </div>

            <h2 className="mb-1 text-2xl font-extrabold text-stone-800">
              {mode === "signup" ? "Bienvenue 👋" : "Content de te revoir"}
            </h2>
            <p className="mb-6 text-sm text-stone-500">
              {mode === "signup"
                ? "Crée ton compte gratuit pour estimer ton projet."
                : "Connecte-toi pour retrouver tes estimations."}
            </p>

            <div className="space-y-4">
              {mode === "signup" && (
                <div className="relative">
                  <User size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" />
                  <input
                    type="text"
                    placeholder="Nom complet"
                    value={nom}
                    onChange={(e) => setNom(e.target.value)}
                    className={inputClass}
                  />
                </div>
              )}
              <div className="relative">
                <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" />
                <input
                  type="email"
                  placeholder="Adresse email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div className="relative">
                <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" />
                <input
                  type="password"
                  placeholder="Mot de passe (6 caractères min.)"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && submit()}
                  className={inputClass}
                />
              </div>

              {error && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  {error}
                </div>
              )}

              {mode === "signup" && (
                <button
                  type="button"
                  onClick={() => setAccept((v) => !v)}
                  className="flex w-full items-start gap-2.5 text-left"
                >
                  <span
                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border-2 transition ${
                      accept ? "border-[#C2410C] bg-[#C2410C] text-white" : "border-stone-300 bg-white"
                    }`}
                  >
                    {accept && <Check size={13} strokeWidth={3} />}
                  </span>
                  <span className="text-xs leading-relaxed text-stone-500">
                    J'ai lu et j'accepte les{" "}
                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); setShowPolitiques(true); }}
                      className="font-bold text-[#C2410C] underline underline-offset-2"
                    >
                      politiques d'utilisation
                    </button>
                    {" "}du service.
                  </span>
                </button>
              )}

              <button
                onClick={submit}
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#C2410C] to-[#EA580C] px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-orange-200 transition hover:from-[#9A3412] hover:to-[#C2410C] disabled:opacity-60"
              >
                {loading && <Loader2 size={16} className="animate-spin" />}
                {mode === "signup" ? "Créer mon compte" : "Se connecter"}
              </button>

              {mode === "login" && (
                <p className="text-center text-xs text-stone-400">
                  En te connectant, tu acceptes les{" "}
                  <button
                    type="button"
                    onClick={() => setShowPolitiques(true)}
                    className="font-semibold text-[#C2410C] underline underline-offset-2"
                  >
                    politiques d'utilisation
                  </button>
                  .
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      {showPolitiques && <Politiques onClose={() => setShowPolitiques(false)} />}
    </div>
  );
}
