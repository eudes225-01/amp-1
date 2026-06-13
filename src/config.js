// ---------------------------------------------------------------------------
// CONFIGURATION CENTRALE — à personnaliser
// ---------------------------------------------------------------------------

// Clé PUBLIQUE FedaPay (pk_live_...). Elle peut être dans le code du site.
// ⚠️ Ne mets JAMAIS ta clé SECRÈTE (sk_live_...) ici ni nulle part côté front.
export const FEDAPAY_PUBLIC_KEY = "pk_live_PnaLjnojFALVQz_SK7w_VZZW";

// Prix de la fonctionnalité premium (prix unitaires + BPU + sous-détails + export PDF), en FCFA
export const PRIX_PREMIUM_FCFA = 1000;

// Email administrateur (reçoit les notifications d'inscription)
export const ADMIN_EMAIL = "archinova87@gmail.com";

// Emails développeur : premium débloqué automatiquement (comme ton bypass FESTY GC)
export const DEV_EMAILS = ["archinova87@gmail.com", "jeaneudesavocegamou@gmail.com"];

// ---------------------------------------------------------------------------
// EmailJS — 4 templates répartis sur 2 comptes/services EmailJS, chacun avec
// sa propre Public Key :
//   1. Bienvenue (envoyé à l'utilisateur à l'inscription)        — compte A
//   2. Merci Premium (envoyé à l'utilisateur après paiement)      — compte A
//   3. Devis par mail (envoyé à l'utilisateur, copie en bcc)      — compte B
//   4. Notification admin (envoyé à toi, à chaque inscription)    — compte B
// ---------------------------------------------------------------------------
export const EMAILJS_PUBLIC_KEY_A = "6fybQ3eX2Hr9iN42C"; // service_z1ls53e
export const EMAILJS_PUBLIC_KEY_B = "vjuV9vK73Dme6dAcI"; // service_ejqrvcl

export const EMAILJS_TEMPLATES = {
  BIENVENUE: { SERVICE_ID: "service_z1ls53e", TEMPLATE_ID: "template_e0mn6p8", PUBLIC_KEY: EMAILJS_PUBLIC_KEY_A },
  PREMIUM: { SERVICE_ID: "service_z1ls53e", TEMPLATE_ID: "template_6u8a1f3", PUBLIC_KEY: EMAILJS_PUBLIC_KEY_A },
  DEVIS: { SERVICE_ID: "service_ejqrvcl", TEMPLATE_ID: "template_nyoxl1h", PUBLIC_KEY: EMAILJS_PUBLIC_KEY_B },
  ADMIN_NOTIF: { SERVICE_ID: "service_ejqrvcl", TEMPLATE_ID: "template_mdymb88", PUBLIC_KEY: EMAILJS_PUBLIC_KEY_B },
};

// Conservé pour compatibilité (notification admin à l'inscription)
export const EMAILJS = {
  SERVICE_ID: EMAILJS_TEMPLATES.ADMIN_NOTIF.SERVICE_ID,
  TEMPLATE_ID: EMAILJS_TEMPLATES.ADMIN_NOTIF.TEMPLATE_ID,
  PUBLIC_KEY: EMAILJS_TEMPLATES.ADMIN_NOTIF.PUBLIC_KEY,
};
