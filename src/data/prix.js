// =============================================================================
// MOTEUR DE MÉTRÉ & BASE DE PRIX — Avant-Métré BTP (Bénin)
//
// Principes de métré appliqués (cf. règles de lecture de plans et de mesurage) :
//  - Les LONGUEURS se lisent sur les cotes du plan (somme périmétrique) → ml
//  - Les SURFACES de murs = longueur de développement × hauteur sous plafond → m²
//  - Les SURFACES de sol/plafond/chape/carrelage = surface au sol → m²
//  - Les VOLUMES (fondation, poteaux) = longueur × section → m³
//  Tous les postes générés sont ENSUITE librement modifiables par l'utilisateur.
//
// Les prix matériaux proviennent d'un répertoire officiel de prix de référence
// (détails dans les politiques d'utilisation, non affichés dans l'interface).
// =============================================================================

// ---------------------------------------------------------------------------
// 1. PRIX UNITAIRES DE BASE (matériaux + pose élémentaire)
// ---------------------------------------------------------------------------
export const PRIX_MATERIAUX = {
  gravier_5_15: { designation: "Gravier 5/15 roulé lavé", unite: "m³", prix: 20000, ref: "5403" },
  gravier_concasse: { designation: "Gravier concassé", unite: "m³", prix: 29000, ref: "5404" },
  sable_lagunaire: { designation: "Sable lagunaire", unite: "m³", prix: 8000, ref: "5406" },
  sable_lateritique: { designation: "Sable latéritique", unite: "m³", prix: 10000, ref: "5407" },

  ciment_tonne: { designation: "Ciment ordinaire", unite: "tonne", prix: 75000, ref: "5424" },
  ciment_sac: { designation: "Ciment ordinaire (sac 50kg)", unite: "sac", prix: 3750, ref: "5424" },
  fer_beton_tonne: { designation: "Fer à béton HA, barres de 12m", unite: "tonne", prix: 740000, ref: "5425" },
  fil_fer_recuit: { designation: "Fil de fer recuit", unite: "rouleau", prix: 1900, ref: "5427" },

  beton_dose_250: { designation: "Béton dosé à 250kg/m³", unite: "m³", prix: 73000, ref: "5415" },
  beton_dose_300: { designation: "Béton dosé à 300kg/m³", unite: "m³", prix: 83000, ref: "5416" },
  beton_dose_350: { designation: "Béton dosé à 350kg/m³", unite: "m³", prix: 120000, ref: "5417" },
  beton_arme_250: { designation: "Béton armé dosé à 250kg/m³", unite: "m³", prix: 125000, ref: "5409" },
  beton_arme_300: { designation: "Béton armé dosé à 300kg/m³", unite: "m³", prix: 135000, ref: "5410" },
  beton_arme_350: { designation: "Béton armé dosé à 350kg/m³", unite: "m³", prix: 160000, ref: "5411" },
  beton_proprete: { designation: "Béton de propreté dosé à 150kg/m³", unite: "m³", prix: 67000, ref: "5413" },

  mur_agglo_creux_15: { designation: "Maçonnerie agglos creux 40x20x15", unite: "m²", prix: 8500, ref: "5431" },
  mur_agglo_creux_20: { designation: "Maçonnerie agglos creux 40x20x20", unite: "m²", prix: 9000, ref: "5432" },
  mur_agglo_creux_10: { designation: "Cloison agglos creux 40x20x10", unite: "m²", prix: 7000, ref: "5430" },
  mur_agglo_plein_15: { designation: "Maçonnerie agglos plein 40x20x15", unite: "m²", prix: 7500, ref: "5435" },

  plancher_corps_creux_1820: { designation: "Plancher corps creux (16/20+5) complet", unite: "m²", prix: 31000, ref: "5440" },
  plancher_corps_creux_25: { designation: "Plancher corps creux (25+5) complet", unite: "m²", prix: 39800, ref: "5441" },
  plancher_dalle_pleine: { designation: "Dalle pleine béton armé 350kg/m³", unite: "m³", prix: 200000, ref: "5442" },

  chape_bouchardee: { designation: "Chape bouchardée mortier 250kg/m³", unite: "m²", prix: 6500, ref: "5428" },
  mortier_pose_carreaux: { designation: "Mortier 250kg/m³ pour pose carreaux", unite: "m²", prix: 2550, ref: "5429" },
  enduit_mortier: { designation: "Enduit mortier de ciment (1 face)", unite: "m²", prix: 2900, ref: "5713" },

  bac_alu_710: { designation: "Couverture bac aluminium 7/10", unite: "m²", prix: 19625, ref: "5535" },
  tuile_fibrociment: { designation: "Couverture tuile fibrociment", unite: "m²", prix: 5400, ref: "5545" },
  planche_coffrage: { designation: "Planche de coffrage", unite: "m³", prix: 56000, ref: "5420" },

  peinture_eau_mur: { designation: "Peinture à eau type foam sur mur", unite: "m²", prix: 2550, ref: "5712" },
  peinture_eau_plafond: { designation: "Peinture à eau type foam sur plafond", unite: "m²", prix: 2550, ref: "5713" },

  carreaux_40x40_gres: { designation: "Carreaux grès cérame 40x40", unite: "m²", prix: 4900, ref: "5192" },
  faience_20x30: { designation: "Faïence murale 20x30", unite: "m²", prix: 3000, ref: "5186" },

  wc_complet: { designation: "Cuvette WC complète avec réservoir", unite: "u", prix: 65000, ref: "estim." },
  lavabo: { designation: "Lavabo avec robinetterie", unite: "u", prix: 45000, ref: "estim." },
  douche_kit: { designation: "Kit douche complet", unite: "u", prix: 35000, ref: "estim." },
  robinet_arret: { designation: "Robinet d'arrêt 15/21", unite: "u", prix: 6500, ref: "5897" },

  porte_interieure: { designation: "Porte intérieure isoplane + bâti", unite: "u", prix: 75000, ref: "estim." },
  porte_entree: { designation: "Porte d'entrée métallique", unite: "u", prix: 150000, ref: "estim." },
  fenetre_alu: { designation: "Fenêtre aluminium vitrée", unite: "m²", prix: 55000, ref: "estim." },

  prise_2pt: { designation: "Point électrique (prise/interrupteur) câblé", unite: "u", prix: 2500, ref: "4904" },
  point_lumineux: { designation: "Point lumineux câblé", unite: "u", prix: 3500, ref: "estim." },
};

// ---------------------------------------------------------------------------
// 2. SOUS-DÉTAILS DE PRIX (article composé → prix unitaire matériaux + MO)
// ---------------------------------------------------------------------------
export const RATIO_MAIN_OEUVRE = 0.35; // MO = 35% du coût matériaux (ajustable)

export const SOUS_DETAILS = {
  fondation_semelle_filante: {
    designation: "Semelle filante béton armé 300kg/m³ (avec coffrage + acier)",
    unite: "m³",
    composants: [
      { materiau: "beton_arme_300", quantite: 1 },
      { materiau: "planche_coffrage", quantite: 0.15 },
      { materiau: "fil_fer_recuit", quantite: 0.5 },
    ],
  },
  fondation_semelle_isolee: {
    designation: "Semelle isolée béton armé 250kg/m³ (avec coffrage + acier)",
    unite: "m³",
    composants: [
      { materiau: "beton_arme_250", quantite: 1 },
      { materiau: "planche_coffrage", quantite: 0.1 },
      { materiau: "fil_fer_recuit", quantite: 0.4 },
    ],
  },
  fondation_radier: {
    designation: "Radier général béton armé 300kg/m³",
    unite: "m³",
    composants: [
      { materiau: "beton_arme_300", quantite: 1 },
      { materiau: "planche_coffrage", quantite: 0.05 },
      { materiau: "fil_fer_recuit", quantite: 0.6 },
    ],
  },
  beton_proprete_pose: {
    designation: "Béton de propreté 150kg/m³ en fond de fouille",
    unite: "m³",
    composants: [{ materiau: "beton_proprete", quantite: 1 }],
  },
  amorce_poteaux: {
    designation: "Amorces de poteaux en béton armé 350kg/m³",
    unite: "m³",
    composants: [
      { materiau: "beton_arme_350", quantite: 1 },
      { materiau: "planche_coffrage", quantite: 0.2 },
      { materiau: "fil_fer_recuit", quantite: 0.8 },
    ],
  },
  mur_elevation_agglos_10: {
    designation: "Cloison en agglos creux de 10 cm",
    unite: "m²",
    composants: [{ materiau: "mur_agglo_creux_10", quantite: 1 }],
  },
  mur_elevation_agglos_15: {
    designation: "Mur en élévation agglos creux de 15 cm",
    unite: "m²",
    composants: [{ materiau: "mur_agglo_creux_15", quantite: 1 }],
  },
  mur_elevation_agglos_20: {
    designation: "Mur en élévation agglos creux de 20 cm",
    unite: "m²",
    composants: [{ materiau: "mur_agglo_creux_20", quantite: 1 }],
  },
  poteau_chainage_ba: {
    designation: "Poteaux et chaînages béton armé 350kg/m³",
    unite: "m³",
    composants: [
      { materiau: "beton_arme_350", quantite: 1 },
      { materiau: "planche_coffrage", quantite: 0.2 },
      { materiau: "fil_fer_recuit", quantite: 0.8 },
    ],
  },
  plancher_corps_creux: {
    designation: "Plancher corps creux (16/20+5), béton armé 350kg/m³",
    unite: "m²",
    composants: [{ materiau: "plancher_corps_creux_1820", quantite: 1 }],
  },
  chape_finition: {
    designation: "Chape bouchardée mortier 250kg/m³",
    unite: "m²",
    composants: [{ materiau: "chape_bouchardee", quantite: 1 }],
  },
  enduit_mur: {
    designation: "Enduit mortier sur murs (intérieur + extérieur)",
    unite: "m²",
    composants: [{ materiau: "enduit_mortier", quantite: 1 }],
  },
  toiture_tole_alu: {
    designation: "Couverture bac alu 7/10 sur charpente bois",
    unite: "m²",
    composants: [
      { materiau: "bac_alu_710", quantite: 1 },
      { materiau: "planche_coffrage", quantite: 0.04 },
    ],
  },
  enduit_peinture_mur_int: {
    designation: "Peinture à eau (foam) sur murs",
    unite: "m²",
    composants: [{ materiau: "peinture_eau_mur", quantite: 1 }],
  },
  enduit_peinture_plafond: {
    designation: "Peinture à eau (foam) sur plafond",
    unite: "m²",
    composants: [{ materiau: "peinture_eau_plafond", quantite: 1 }],
  },
  carrelage_sol: {
    designation: "Carrelage grès cérame 40x40 sur mortier",
    unite: "m²",
    composants: [
      { materiau: "carreaux_40x40_gres", quantite: 1 },
      { materiau: "mortier_pose_carreaux", quantite: 1 },
    ],
  },
  faience_murale: {
    designation: "Faïence murale 20x30 (sanitaires/cuisine)",
    unite: "m²",
    composants: [
      { materiau: "faience_20x30", quantite: 1 },
      { materiau: "mortier_pose_carreaux", quantite: 1 },
    ],
  },
  bloc_sanitaire: {
    designation: "Bloc sanitaire complet (WC + lavabo + douche)",
    unite: "ens.",
    composants: [
      { materiau: "wc_complet", quantite: 1 },
      { materiau: "lavabo", quantite: 1 },
      { materiau: "douche_kit", quantite: 1 },
      { materiau: "robinet_arret", quantite: 2 },
    ],
  },
  porte_interieure_pose: {
    designation: "Porte intérieure isoplane posée",
    unite: "u",
    composants: [{ materiau: "porte_interieure", quantite: 1 }],
  },
  porte_entree_pose: {
    designation: "Porte d'entrée métallique posée",
    unite: "u",
    composants: [{ materiau: "porte_entree", quantite: 1 }],
  },
  fenetre_pose: {
    designation: "Fenêtre aluminium vitrée posée",
    unite: "m²",
    composants: [{ materiau: "fenetre_alu", quantite: 1 }],
  },
  point_electrique: {
    designation: "Point électrique (prise/interrupteur) câblé",
    unite: "u",
    composants: [{ materiau: "prise_2pt", quantite: 1 }],
  },
  point_lumineux_pose: {
    designation: "Point lumineux câblé",
    unite: "u",
    composants: [{ materiau: "point_lumineux", quantite: 1 }],
  },
};

export function calculerSousDetail(cle) {
  const sd = SOUS_DETAILS[cle];
  if (!sd) return null;
  const lignes = sd.composants.map((c) => {
    const mat = PRIX_MATERIAUX[c.materiau];
    return {
      designation: mat.designation, ref: mat.ref, unite: mat.unite,
      quantite: c.quantite, prixUnitaire: mat.prix, montant: mat.prix * c.quantite,
    };
  });
  const totalMateriaux = lignes.reduce((s, l) => s + l.montant, 0);
  const mainOeuvre = totalMateriaux * RATIO_MAIN_OEUVRE;
  return {
    cle, designation: sd.designation, unite: sd.unite, lignes,
    totalMateriaux, mainOeuvre, prixUnitaire: totalMateriaux + mainOeuvre,
  };
}

// Liste des sous-détails disponibles (pour le menu "ajouter un poste")
export const CATALOGUE_POSTES = Object.keys(SOUS_DETAILS).map((cle) => ({
  cle, designation: SOUS_DETAILS[cle].designation, unite: SOUS_DETAILS[cle].unite,
}));

// ---------------------------------------------------------------------------
// 3. PARAMÈTRES DE MÉTRÉ (hypothèses de calcul, toutes ajustables)
// ---------------------------------------------------------------------------
export const PARAMS_METRE = {
  hauteurSousPlafond: 3.0,      // m (hauteur d'étage courante au Bénin)
  largeurSemelle: 0.5,          // m (largeur de la semelle filante)
  hauteurSemelle: 0.3,          // m (hauteur de la semelle)
  sectionPoteau_m3_par_ml: 0.045, // m³ de poteaux+chaînage par ml de mur porteur
  epaisseurProprete: 0.05,      // m (5 cm de béton de propreté sous semelle)
  ratioToiture: 1.2,            // m² de couverture / m² au sol (pente + débords)
  ratioFenetres: 0.12,          // m² de fenêtres / m² au sol (≈ 1/8 de la surface)
  ratioFaience: 0.15,           // part des murs recevant de la faïence
  deductionOuvertures: 0.85,    // on garde 85% du dev. mur (déduction portes/fenêtres)
};

// ---------------------------------------------------------------------------
// 4. VILLES → région / sol / fondation recommandée
// ---------------------------------------------------------------------------
export const VILLES = {
  "Cotonou": { region: "Littoral", sol: "sablonneux", fondationCle: "fondation_semelle_filante", coeffFondation: 1.25 },
  "Abomey-Calavi": { region: "Atlantique", sol: "sablonneux", fondationCle: "fondation_semelle_filante", coeffFondation: 1.2 },
  "Porto-Novo": { region: "Ouémé", sol: "argilo-sablonneux", fondationCle: "fondation_semelle_filante", coeffFondation: 1.15 },
  "Parakou": { region: "Borgou", sol: "latéritique compact", fondationCle: "fondation_semelle_isolee", coeffFondation: 0.95 },
  "Djougou": { region: "Donga", sol: "latéritique compact", fondationCle: "fondation_semelle_isolee", coeffFondation: 0.95 },
  "Bohicon": { region: "Zou", sol: "latéritique (terre de barre)", fondationCle: "fondation_semelle_isolee", coeffFondation: 0.9 },
  "Natitingou": { region: "Atacora", sol: "latéritique / affleurements rocheux", fondationCle: "fondation_semelle_isolee", coeffFondation: 0.95 },
  "Savé": { region: "Collines", sol: "latéritique (terre de barre)", fondationCle: "fondation_semelle_isolee", coeffFondation: 0.9 },
  "Abomey": { region: "Zou", sol: "latéritique (terre de barre)", fondationCle: "fondation_semelle_isolee", coeffFondation: 0.9 },
  "Nikki": { region: "Borgou", sol: "latéritique compact", fondationCle: "fondation_semelle_isolee", coeffFondation: 0.95 },
  "Lokossa": { region: "Mono", sol: "argilo-sablonneux", fondationCle: "fondation_semelle_filante", coeffFondation: 1.05 },
  "Ouidah": { region: "Atlantique", sol: "sablonneux", fondationCle: "fondation_semelle_filante", coeffFondation: 1.2 },
  "Dogbo-Tota": { region: "Couffo", sol: "argilo-sablonneux", fondationCle: "fondation_semelle_filante", coeffFondation: 1.0 },
  "Kandi": { region: "Alibori", sol: "latéritique / sablo-graveleux", fondationCle: "fondation_semelle_isolee", coeffFondation: 0.95 },
  "Cové": { region: "Zou", sol: "latéritique (terre de barre)", fondationCle: "fondation_semelle_isolee", coeffFondation: 0.9 },
  "Malanville": { region: "Alibori", sol: "alluvionnaire (proche fleuve)", fondationCle: "fondation_semelle_filante", coeffFondation: 1.15 },
  "Pobé": { region: "Plateau", sol: "latéritique (terre de barre)", fondationCle: "fondation_semelle_isolee", coeffFondation: 0.9 },
  "Kérou": { region: "Atacora", sol: "latéritique / affleurements rocheux", fondationCle: "fondation_semelle_isolee", coeffFondation: 0.95 },
  "Savalou": { region: "Collines", sol: "latéritique (terre de barre)", fondationCle: "fondation_semelle_isolee", coeffFondation: 0.9 },
  "Sakété": { region: "Plateau", sol: "latéritique (terre de barre)", fondationCle: "fondation_semelle_isolee", coeffFondation: 0.9 },
  "Comè": { region: "Mono", sol: "sablonneux côtier", fondationCle: "fondation_semelle_filante", coeffFondation: 1.2 },
  "Bembéréké": { region: "Borgou", sol: "latéritique compact", fondationCle: "fondation_semelle_isolee", coeffFondation: 0.95 },
  "Bassila": { region: "Donga", sol: "latéritique compact", fondationCle: "fondation_semelle_isolee", coeffFondation: 0.95 },
  "Banikoara": { region: "Alibori", sol: "latéritique / sablo-graveleux", fondationCle: "fondation_semelle_isolee", coeffFondation: 0.95 },
  "Kétou": { region: "Plateau", sol: "latéritique (terre de barre)", fondationCle: "fondation_semelle_isolee", coeffFondation: 0.9 },
  "Dassa-Zoumè": { region: "Collines", sol: "latéritique (terre de barre)", fondationCle: "fondation_semelle_isolee", coeffFondation: 0.9 },
  "Tchaourou": { region: "Borgou", sol: "latéritique compact", fondationCle: "fondation_semelle_isolee", coeffFondation: 0.95 },
  "Allada": { region: "Atlantique", sol: "sablonneux", fondationCle: "fondation_semelle_filante", coeffFondation: 1.15 },
  "Aplahoué": { region: "Couffo", sol: "argilo-sablonneux", fondationCle: "fondation_semelle_filante", coeffFondation: 1.0 },
  "Tanguiéta": { region: "Atacora", sol: "latéritique / affleurements rocheux", fondationCle: "fondation_semelle_isolee", coeffFondation: 0.95 },
  "N'Dali": { region: "Borgou", sol: "latéritique compact", fondationCle: "fondation_semelle_isolee", coeffFondation: 0.95 },
  "Segbana": { region: "Alibori", sol: "latéritique / sablo-graveleux", fondationCle: "fondation_semelle_isolee", coeffFondation: 0.95 },
  "Athiémé": { region: "Mono", sol: "argilo-sablonneux", fondationCle: "fondation_semelle_filante", coeffFondation: 1.05 },
  "Grand-Popo": { region: "Mono", sol: "sablonneux côtier", fondationCle: "fondation_semelle_filante", coeffFondation: 1.2 },
  "Kouandé": { region: "Atacora", sol: "latéritique / affleurements rocheux", fondationCle: "fondation_semelle_isolee", coeffFondation: 0.95 },
};

export const VILLES_LISTE = Object.keys(VILLES).sort();

export const COEFF_FINITION = { economique: 0.85, standard: 1.0, haut_de_gamme: 1.4 };

export const TVA = 0.18;
export const MARGE_ENTREPRENEUR = 0.12;

export const TYPES_CONSTRUCTION = [
  { value: "logement_rdc", label: "Logement de plain-pied (RDC)" },
  { value: "logement_etage", label: "Logement R+1 ou plus" },
  { value: "villa", label: "Villa" },
  { value: "immeuble", label: "Immeuble (usage mixte / locatif)" },
];

// Types de fondation proposés au choix de l'utilisateur (modifiable)
export const TYPES_FONDATION = [
  { cle: "fondation_semelle_filante", label: "Semelle filante (sol meuble/sablonneux)" },
  { cle: "fondation_semelle_isolee", label: "Semelle isolée (sol compact/latéritique)" },
  { cle: "fondation_radier", label: "Radier général (sol très médiocre)" },
];

// ---------------------------------------------------------------------------
// 5. GÉNÉRATION DU DQE PAR MÉTRÉ RÉEL
//    À partir de : surface au sol, longueur de développement des murs (cotes),
//    hauteur sous plafond, nombre de niveaux, fondation choisie, finition.
// ---------------------------------------------------------------------------
let _uid = 0;
const nextId = () => `p${++_uid}`;

function ligne(numero, sousDetail, quantite, coeff = 1) {
  const pu = sousDetail.prixUnitaire * coeff;
  return {
    id: nextId(),
    numero,
    cle: sousDetail.cle,
    designation: sousDetail.designation,
    unite: sousDetail.unite,
    quantite: Math.round(quantite * 100) / 100,
    prixUnitaire: Math.round(pu),
    coeffAjustement: coeff,
    sousDetail,
    montant: Math.round(pu * quantite),
  };
}

// Recalcule une ligne après édition manuelle (quantité ou PU changés)
export function recalculerLigne(l) {
  return { ...l, montant: Math.round(l.prixUnitaire * l.quantite) };
}

export function calculerTotaux(lignes) {
  const sousTotal = lignes.reduce((s, l) => s + l.montant, 0);
  const marge = sousTotal * MARGE_ENTREPRENEUR;
  const baseHT = sousTotal + marge;
  const tva = baseHT * TVA;
  return {
    sousTotal: Math.round(sousTotal),
    marge: Math.round(marge),
    baseHT: Math.round(baseHT),
    tva: Math.round(tva),
    totalTTC: Math.round(baseHT + tva),
  };
}

export function genererDQE(form, villeInfo) {
  _uid = 0;
  const P = PARAMS_METRE;

  const surfaceSol = parseFloat(form.surfaceTotale) || 0;       // m² emprise au sol
  const niveaux = parseInt(form.nombreNiveaux) || 1;
  const hsp = parseFloat(form.hauteurSousPlafond) || P.hauteurSousPlafond;
  // Longueur de développement des murs par niveau (somme périmétrique lue sur le plan)
  let devMur = parseFloat(form.longueurMurs) || 0;
  if (!devMur) {
    // À défaut de cote : estimation par le périmètre d'un carré équivalent + cloisons (~80%)
    const cote = Math.sqrt(surfaceSol);
    devMur = cote * 4 * 1.8; // périmètre extérieur + cloisons intérieures
  }

  const coeffFinition = COEFF_FINITION[form.finition] || 1;
  const fondationCle = form.fondationCle || (villeInfo ? villeInfo.fondationCle : "fondation_semelle_isolee");
  const coeffFondation = villeInfo ? villeInfo.coeffFondation : 1.0;

  // --- Métré dérivé ---
  const surfaceConstruite = surfaceSol * niveaux;
  const devMurTotal = devMur * niveaux;                              // ml de murs tous niveaux
  const surfaceMurBrute = devMurTotal * hsp;                         // m² de murs (dev × hauteur)
  const surfaceMurNette = surfaceMurBrute * P.deductionOuvertures;   // après déduction ouvertures
  // Fondation : volume = longueur des murs porteurs (≈ périmètre, pris ici = dev du RDC) × section
  const longueurPorteurs = devMur;                                   // ml (au sol uniquement)
  const volFondation = longueurPorteurs * P.largeurSemelle * P.hauteurSemelle * coeffFondation;
  const volProprete = longueurPorteurs * P.largeurSemelle * P.epaisseurProprete;
  const volPoteaux = devMurTotal * P.sectionPoteau_m3_par_ml;
  const surfacePlanchersInter = surfaceSol * (niveaux - 1);          // planchers d'étage
  const surfaceToiture = surfaceSol * P.ratioToiture;
  const surfaceFenetres = surfaceSol * P.ratioFenetres;

  const lignes = [];
  let n = 1;
  const num = () => String(n++).padStart(2, "0");

  // 1. Béton de propreté
  lignes.push(ligne(num(), calculerSousDetail("beton_proprete_pose"), volProprete));
  // 2. Fondation (type choisi/modifiable)
  lignes.push(ligne(num(), calculerSousDetail(fondationCle), volFondation));
  // 3. Amorces / poteaux + chaînages
  lignes.push(ligne(num(), calculerSousDetail("poteau_chainage_ba"), volPoteaux));
  // 4. Maçonnerie d'élévation (murs porteurs 15 + cloisons)
  const murCle = form.finition === "haut_de_gamme" ? "mur_elevation_agglos_20" : "mur_elevation_agglos_15";
  lignes.push(ligne(num(), calculerSousDetail(murCle), surfaceMurNette));
  // 5. Plancher haut (si étage)
  if (niveaux > 1) {
    lignes.push(ligne(num(), calculerSousDetail("plancher_corps_creux"), surfacePlanchersInter));
  }
  // 6. Couverture
  lignes.push(ligne(num(), calculerSousDetail("toiture_tole_alu"), surfaceToiture));
  // 7. Enduit sur murs (2 faces ≈ 1.9 × surface nette de murs)
  lignes.push(ligne(num(), calculerSousDetail("enduit_mur"), surfaceMurNette * 1.9));
  // 8. Chape
  lignes.push(ligne(num(), calculerSousDetail("chape_finition"), surfaceConstruite));
  // 9. Carrelage sol
  lignes.push(ligne(num(), calculerSousDetail("carrelage_sol"), surfaceConstruite, coeffFinition));
  // 10. Faïence (part des murs)
  lignes.push(ligne(num(), calculerSousDetail("faience_murale"), surfaceMurNette * P.ratioFaience, coeffFinition));
  // 11. Peinture murs (2 faces)
  lignes.push(ligne(num(), calculerSousDetail("enduit_peinture_mur_int"), surfaceMurNette * 1.9, coeffFinition));
  // 12. Peinture plafond
  lignes.push(ligne(num(), calculerSousDetail("enduit_peinture_plafond"), surfaceConstruite, coeffFinition));
  // 13. Menuiserie : fenêtres
  lignes.push(ligne(num(), calculerSousDetail("fenetre_pose"), surfaceFenetres, coeffFinition));
  // 14. Portes intérieures (≈ 1 / 12 m²)
  lignes.push(ligne(num(), calculerSousDetail("porte_interieure_pose"), Math.max(1, Math.round(surfaceConstruite / 14))));
  // 15. Porte d'entrée
  lignes.push(ligne(num(), calculerSousDetail("porte_entree_pose"), niveaux >= 1 ? 1 : 1));
  // 16. Bloc sanitaire
  lignes.push(ligne(num(), calculerSousDetail("bloc_sanitaire"), Math.max(1, Math.round(surfaceConstruite / 60)), coeffFinition));
  // 17. Points électriques
  lignes.push(ligne(num(), calculerSousDetail("point_electrique"), Math.max(6, Math.round(surfaceConstruite * 0.35))));
  // 18. Points lumineux
  lignes.push(ligne(num(), calculerSousDetail("point_lumineux_pose"), Math.max(4, Math.round(surfaceConstruite * 0.18))));

  const metre = {
    surfaceSol, niveaux, hsp, devMur, devMurTotal,
    surfaceConstruite, surfaceMurBrute, surfaceMurNette,
    longueurPorteurs, volFondation, volProprete, volPoteaux,
    surfaceToiture, surfaceFenetres,
    estimationMurs: !parseFloat(form.longueurMurs),
  };

  return { lignes, metre, ...calculerTotaux(lignes) };
}
