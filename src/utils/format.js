// Formatters partagés. Important : Intl en "fr-FR" insère des espaces
// insécables étroites (U+202F) comme séparateurs de milliers, que les polices
// standard de jsPDF ne savent pas afficher (d'où les caractères décalés/bizarres
// dans le PDF). On les remplace par des espaces normales.

export function formatFCFA(n) {
  return (
    new Intl.NumberFormat("fr-FR")
      .format(Math.round(n))
      .replace(/[\u202F\u00A0]/g, " ") + " FCFA"
  );
}

export function formatNombre(n, dec = 2) {
  return new Intl.NumberFormat("fr-FR", { maximumFractionDigits: dec })
    .format(n)
    .replace(/[\u202F\u00A0]/g, " ");
}
