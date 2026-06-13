import jsPDF from "jspdf";
import { formatFCFA, formatNombre } from "./format";
import { RATIO_MAIN_OEUVRE } from "../data/prix";

// ---------------------------------------------------------------------------
// Helpers de dessin
// ---------------------------------------------------------------------------
export function hexToRgb(hex) {
  const clean = hex.replace("#", "");
  const bigint = parseInt(clean, 16);
  return { r: (bigint >> 16) & 255, g: (bigint >> 8) & 255, b: bigint & 255 };
}

function addPageHeader(doc, accentRGB, title) {
  const pageWidth = doc.internal.pageSize.getWidth();
  doc.setFillColor(accentRGB.r, accentRGB.g, accentRGB.b);
  doc.rect(0, 0, pageWidth, 16, "F");
  doc.setFont("helvetica", "bold");
  // Réduit la taille de police jusqu'à ce que le titre tienne sur une ligne
  let fs = 13;
  doc.setFontSize(fs);
  while (fs > 8.5 && doc.getTextWidth(title) > pageWidth - 30) {
    fs -= 0.5;
    doc.setFontSize(fs);
  }
  doc.setTextColor(255, 255, 255);
  doc.text(title, 15, 10.5);
  return 26;
}

// Tableau dessiné manuellement. IMPORTANT : la somme des largeurs de colonnes
// doit faire exactement 180 (A4 = 210mm, marges 15mm de chaque côté).
function drawTable(doc, { startY, columns, rows, accentRGB, footRow, marginLeft = 15, fontSize = 9 }) {
  const pageHeight = doc.internal.pageSize.getHeight();
  const pageWidth = doc.internal.pageSize.getWidth();
  const tableWidth = pageWidth - marginLeft * 2; // 180mm
  const headerHeight = 9;
  const lineH = fontSize * 0.42; // hauteur de ligne en mm, approx pour helvetica
  const cellPadY = 2.2;
  let y = startY;

  const drawHeader = () => {
    doc.setFillColor(accentRGB.r, accentRGB.g, accentRGB.b);
    doc.rect(marginLeft, y, tableWidth, headerHeight, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(fontSize);
    doc.setTextColor(255, 255, 255);
    let x = marginLeft;
    columns.forEach((col) => {
      const textX = col.align === "right" ? x + col.width - 2 : x + 2;
      doc.text(col.header, textX, y + headerHeight / 2 + lineH / 2 - 0.5, {
        align: col.align === "right" ? "right" : "left",
        maxWidth: col.width - 4,
      });
      x += col.width;
    });
    y += headerHeight;
  };

  const checkPageBreak = (neededHeight) => {
    if (y + neededHeight > pageHeight - 20) {
      // bordure de clôture de la portion courante
      doc.setDrawColor(58, 47, 37);
      doc.setLineWidth(0.25);
      doc.rect(marginLeft, tableStartY, tableWidth, y - tableStartY);
      doc.addPage();
      y = addPageHeader(doc, accentRGB, "(suite)");
      tableStartY = y;
      drawHeader();
    }
  };

  let tableStartY = y;
  drawHeader();

  doc.setFont("helvetica", "normal");
  doc.setTextColor(43, 33, 24);

  rows.forEach((row, rowIdx) => {
    // Découpe le texte de chaque cellule à la largeur de sa colonne
    let maxLines = 1;
    const wrapped = row.map((cell, ci) => {
      const lines = doc.splitTextToSize(String(cell), columns[ci].width - 4);
      maxLines = Math.max(maxLines, lines.length);
      return lines;
    });
    const rowH = maxLines * lineH + cellPadY * 2;

    checkPageBreak(rowH);

    // (checkPageBreak peut avoir redessiné un en-tête en gras/blanc)
    doc.setFont("helvetica", "normal");
    doc.setTextColor(43, 33, 24);

    if (rowIdx % 2 === 1) {
      doc.setFillColor(252, 245, 235);
      doc.rect(marginLeft, y, tableWidth, rowH, "F");
    }

    doc.setFontSize(fontSize);
    let x = marginLeft;
    columns.forEach((col, ci) => {
      const textX = col.align === "right" ? x + col.width - 2 : x + 2;
      // première ligne de texte : baseline à y + padding + hauteur de ligne
      doc.text(wrapped[ci], textX, y + cellPadY + lineH - 0.8, {
        align: col.align === "right" ? "right" : "left",
      });
      x += col.width;
    });

    // séparateurs verticaux légers
    doc.setDrawColor(232, 220, 200);
    doc.setLineWidth(0.1);
    let vx = marginLeft;
    columns.forEach((col) => {
      vx += col.width;
      if (vx < marginLeft + tableWidth) doc.line(vx, y, vx, y + rowH);
    });

    // bordure basse de la ligne
    doc.line(marginLeft, y + rowH, marginLeft + tableWidth, y + rowH);

    y += rowH;
  });

  if (footRow) {
    const footH = headerHeight;
    checkPageBreak(footH);
    doc.setFillColor(accentRGB.r, accentRGB.g, accentRGB.b);
    doc.rect(marginLeft, y, tableWidth, footH, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(fontSize);
    doc.setTextColor(255, 255, 255);
    let x = marginLeft;
    columns.forEach((col, ci) => {
      const textX = col.align === "right" ? x + col.width - 2 : x + 2;
      doc.text(String(footRow[ci]), textX, y + footH / 2 + lineH / 2 - 0.5, {
        align: col.align === "right" ? "right" : "left",
        maxWidth: col.width - 4,
      });
      x += col.width;
    });
    y += footH;
  }

  // bordure extérieure
  doc.setDrawColor(58, 47, 37);
  doc.setLineWidth(0.25);
  doc.rect(marginLeft, tableStartY, tableWidth, y - tableStartY);

  return y;
}

// ---------------------------------------------------------------------------
// Génération du document complet
// ---------------------------------------------------------------------------
export function genererPDF({ dqe, totaux, form, villeInfo, coverInfo }) {
  const accent = coverInfo.couleurAccent || "#C2410C";
  const accentRGB = hexToRgb(accent);

  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();

  // --- PAGE DE GARDE ---
  doc.setFillColor(accentRGB.r, accentRGB.g, accentRGB.b);
  doc.rect(0, 0, pageWidth, 10, "F");
  doc.rect(0, pageHeight - 10, pageWidth, 10, "F");
  // bande latérale décorative
  doc.setFillColor(245, 158, 11); // ambre
  doc.rect(0, 10, 4, pageHeight - 20, "F");

  if (coverInfo.logoDataUrl) {
    try {
      doc.addImage(coverInfo.logoDataUrl, "PNG", pageWidth / 2 - 16, 24, 32, 32, undefined, "FAST");
    } catch (e) {
      /* logo non supporté : on continue sans */
    }
  }

  doc.setFont("times", "bold");
  doc.setFontSize(24);
  doc.setTextColor(accentRGB.r, accentRGB.g, accentRGB.b);
  doc.text("AVANT-MÉTRÉ DE CONSTRUCTION", pageWidth / 2, coverInfo.logoDataUrl ? 72 : 52, { align: "center" });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(13);
  doc.setTextColor(43, 33, 24);
  const titre = coverInfo.titreProjet || "Projet de construction";
  doc.text(titre, pageWidth / 2, coverInfo.logoDataUrl ? 86 : 66, { align: "center", maxWidth: pageWidth - 50 });

  let yInfo = coverInfo.logoDataUrl ? 104 : 84;
  doc.setFontSize(11);
  if (coverInfo.maitreOuvrage) {
    doc.text(`Maître d'ouvrage : ${coverInfo.maitreOuvrage}`, pageWidth / 2, yInfo, { align: "center" });
    yInfo += 7;
  }
  const lieu = coverInfo.lieu || form.ville;
  if (lieu) {
    doc.text(`Lieu : ${lieu}${villeInfo ? " (" + villeInfo.region + ")" : ""}`, pageWidth / 2, yInfo, { align: "center" });
    yInfo += 7;
  }
  doc.text(`Surface au sol : ${formatNombre(parseFloat(form.surfaceTotale) || 0, 1)} m²`, pageWidth / 2, yInfo, { align: "center" });
  yInfo += 7;
  doc.text(`Surface construite totale : ${formatNombre(dqe.surfaceConstruite, 1)} m²`, pageWidth / 2, yInfo, { align: "center" });
  yInfo += 7;
  doc.text(`Date d'édition : ${new Date().toLocaleDateString("fr-FR")}`, pageWidth / 2, yInfo, { align: "center" });

  // Cadre total TTC
  doc.setDrawColor(accentRGB.r, accentRGB.g, accentRGB.b);
  doc.setLineWidth(0.8);
  doc.roundedRect(38, pageHeight - 66, pageWidth - 76, 26, 2, 2);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(43, 33, 24);
  doc.text("ESTIMATION TOTALE TTC", pageWidth / 2, pageHeight - 56, { align: "center" });
  doc.setFontSize(17);
  doc.setTextColor(accentRGB.r, accentRGB.g, accentRGB.b);
  doc.text(formatFCFA(totaux.totalTTC), pageWidth / 2, pageHeight - 46, { align: "center" });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(140, 122, 100);
  doc.text(
    "Document généré par Avant-Métré BTP — estimation indicative.",
    pageWidth / 2,
    pageHeight - 16,
    { align: "center", maxWidth: pageWidth - 30 }
  );

  // --- PAGE : RÉCAPITULATIF ---
  doc.addPage();
  let y = addPageHeader(doc, accentRGB, "Récapitulatif financier");

  drawTable(doc, {
    startY: y,
    accentRGB,
    columns: [
      { header: "Poste", width: 120, align: "left" },
      { header: "Montant (FCFA)", width: 60, align: "right" },
    ],
    rows: [
      ["Sous-total travaux (HT, hors marge)", formatFCFA(totaux.sousTotal)],
      ["Marge entrepreneur (12%)", formatFCFA(totaux.marge)],
      ["Total HT", formatFCFA(totaux.baseHT)],
      ["TVA (18%)", formatFCFA(totaux.tva)],
    ],
    footRow: ["TOTAL TTC", formatFCFA(totaux.totalTTC)],
    fontSize: 10,
  });

  // --- PAGE : DQE ---  (somme des largeurs = 180)
  doc.addPage();
  y = addPageHeader(doc, accentRGB, "Devis Quantitatif et Estimatif (DQE)");

  drawTable(doc, {
    startY: y,
    accentRGB,
    columns: [
      { header: "N°", width: 10, align: "left" },
      { header: "Désignation", width: 76, align: "left" },
      { header: "U", width: 14, align: "right" },
      { header: "Qté", width: 18, align: "right" },
      { header: "PU (FCFA)", width: 31, align: "right" },
      { header: "Montant (FCFA)", width: 31, align: "right" },
    ],
    rows: dqe.lignes.map((l) => [
      l.numero,
      l.designation,
      l.unite,
      formatNombre(l.quantite),
      formatFCFA(l.prixUnitaire),
      formatFCFA(l.montant),
    ]),
    footRow: ["", "", "", "", "TOTAL HT", formatFCFA(dqe.sousTotal)],
    fontSize: 8.5,
  });

  // --- PAGE : BPU --- (somme = 180)
  doc.addPage();
  y = addPageHeader(doc, accentRGB, "Bordereau des Prix Unitaires (BPU)");

  const bpuEndY = drawTable(doc, {
    startY: y,
    accentRGB,
    columns: [
      { header: "Code", width: 14, align: "left" },
      { header: "Désignation", width: 64, align: "left" },
      { header: "U", width: 12, align: "right" },
      { header: "Matériaux", width: 30, align: "right" },
      { header: "M. d'œuvre", width: 30, align: "right" },
      { header: "PU (FCFA)", width: 30, align: "right" },
    ],
    rows: dqe.lignes.map((l, i) => [
      `P-${String(i + 1).padStart(2, "0")}`,
      l.designation,
      l.unite,
      formatFCFA(l.sousDetail.totalMateriaux * l.coeffAjustement),
      formatFCFA(l.sousDetail.mainOeuvre * l.coeffAjustement),
      formatFCFA(l.prixUnitaire),
    ]),
    fontSize: 8.5,
  });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(140, 122, 100);
  doc.text(
    `Main d'œuvre estimée à ${Math.round(RATIO_MAIN_OEUVRE * 100)}% du coût des matériaux.`,
    15,
    bpuEndY + 6,
    { maxWidth: pageWidth - 30 }
  );

  // --- PAGES : SOUS-DÉTAILS --- (somme = 180)
  dqe.lignes.forEach((l, i) => {
    doc.addPage();
    y = addPageHeader(doc, accentRGB, `Sous-détail P-${String(i + 1).padStart(2, "0")} — ${l.designation}`);

    drawTable(doc, {
      startY: y,
      accentRGB,
      columns: [
        { header: "Composant", width: 62, align: "left" },
        { header: "Réf.", width: 20, align: "left" },
        { header: "U", width: 12, align: "right" },
        { header: "Qté/u. ouvrage", width: 26, align: "right" },
        { header: "PU (FCFA)", width: 30, align: "right" },
        { header: "Montant", width: 30, align: "right" },
      ],
      rows: [
        ...l.sousDetail.lignes.map((c) => [
          c.designation,
          c.ref,
          c.unite,
          formatNombre(c.quantite),
          formatFCFA(c.prixUnitaire),
          formatFCFA(c.montant * l.coeffAjustement),
        ]),
        ["Sous-total matériaux", "", "", "", "", formatFCFA(l.sousDetail.totalMateriaux * l.coeffAjustement)],
        [`Main d'œuvre (${Math.round(RATIO_MAIN_OEUVRE * 100)}%)`, "", "", "", "", formatFCFA(l.sousDetail.mainOeuvre * l.coeffAjustement)],
      ],
      footRow: [
        "Prix unitaire (PU)" + (l.coeffAjustement !== 1 ? ` — coeff. ${l.coeffAjustement}` : ""),
        "", "", "", "",
        formatFCFA(l.prixUnitaire),
      ],
      fontSize: 8.5,
    });
  });

  // --- PIED DE PAGE GLOBAL ---
  const totalPages = doc.internal.getNumberOfPages();
  for (let p = 2; p <= totalPages; p++) {
    doc.setPage(p);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.5);
    doc.setTextColor(140, 122, 100);
    doc.text(
      "Ceci est un avant-métré. Il est conseillé de consulter une entreprise pour une réelle quantification, en prenant en compte une étude de sol.",
      15,
      pageHeight - 10,
      { maxWidth: pageWidth - 50 }
    );
    doc.text(`Page ${p - 1} / ${totalPages - 1}`, pageWidth - 15, pageHeight - 10, { align: "right" });
  }

  const filename = `avant-metre-${(coverInfo.titreProjet || "projet").toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 40)}.pdf`;
  doc.save(filename);
}
