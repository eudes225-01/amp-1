// ---------------------------------------------------------------------------
// Petit helper générique pour envoyer un email via l'API REST d'EmailJS.
// N'importe quel appel échoué est non bloquant (juste loggé en console).
// Chaque template porte sa propre PUBLIC_KEY (les 4 templates peuvent
// appartenir à des comptes EmailJS différents).
// ---------------------------------------------------------------------------
export async function envoyerEmail({ SERVICE_ID, TEMPLATE_ID, PUBLIC_KEY }, templateParams) {
  if (!SERVICE_ID || !TEMPLATE_ID || !PUBLIC_KEY) {
    console.warn("EmailJS non configuré (service/template/clé manquant) — envoi ignoré.");
    return false;
  }
  try {
    const res = await fetch("https://api.emailjs.com/api/v1.0/email/send", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        service_id: SERVICE_ID,
        template_id: TEMPLATE_ID,
        user_id: PUBLIC_KEY,
        template_params: templateParams,
      }),
    });
    if (!res.ok) {
      console.warn("EmailJS a répondu avec une erreur :", res.status, await res.text());
      return false;
    }
    return true;
  } catch (e) {
    console.warn("Envoi EmailJS échoué (non bloquant) :", e);
    return false;
  }
}
