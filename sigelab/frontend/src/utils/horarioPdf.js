// Genera el PDF del horario tal como se está viendo en pantalla (semana de un laboratorio o un día con los 5 laboratorios).
// Usa jsPDF (npm install jspdf); se carga solo al exportar para no pesar en el resto de la app.

const PALETA = {   // [relleno, borde, texto]
  verde: [[226, 244, 232], [63, 174, 106], [18, 82, 44]],
  azul: [[224, 238, 252], [74, 144, 217], [22, 62, 110]],
  ambar: [[255, 243, 209], [226, 164, 30], [110, 76, 0]],
  rosa: [[252, 228, 238], [214, 99, 150], [112, 32, 68]],
  violeta: [[236, 230, 252], [140, 110, 214], [62, 40, 120]],
  cian: [[220, 244, 248], [56, 170, 190], [14, 78, 90]],
};
const VERDE_U = [12, 133, 59];

// datos: { titulo, subtitulo, columnas: [texto], franjas: [{ etiqueta }], bloques: [{ col, desde, hasta, color, lineas: [texto] }], archivo }
export async function crearPdfHorario(datos) {
  const { jsPDF } = await import('jspdf');
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
  const W = doc.internal.pageSize.getWidth();
  const H = doc.internal.pageSize.getHeight();
  const margen = 10;

  // Encabezado
  doc.setFont('helvetica', 'bold'); doc.setFontSize(15); doc.setTextColor(...VERDE_U);
  doc.text(datos.titulo, margen, 14);
  doc.setFont('helvetica', 'normal'); doc.setFontSize(8.5); doc.setTextColor(90, 100, 108);
  doc.text(datos.subtitulo, margen, 19);
  doc.text('SigeLab - Universidad Simon Bolivar', W - margen, 14, { align: 'right' });
  doc.text(`Generado el ${new Date().toLocaleDateString('es-CO', { day: '2-digit', month: '2-digit', year: 'numeric' })}`, W - margen, 19, { align: 'right' });

  // Cuadrícula
  const top = 23;
  const altoCab = 7;
  const anchoHoras = 20;
  const n = datos.franjas.length;
  const altoFila = (H - margen - top - altoCab) / n;
  const anchoCol = (W - 2 * margen - anchoHoras) / datos.columnas.length;
  const xCol = (i) => margen + anchoHoras + i * anchoCol;
  const yFila = (i) => top + altoCab + i * altoFila;

  doc.setLineWidth(0.2); doc.setDrawColor(205, 214, 210);
  // cabecera
  doc.setFillColor(...VERDE_U); doc.setTextColor(255, 255, 255);
  doc.rect(margen, top, W - 2 * margen, altoCab, 'F');
  doc.setFont('helvetica', 'bold'); doc.setFontSize(8.5);
  doc.text('HORAS', margen + anchoHoras / 2, top + 4.7, { align: 'center' });
  datos.columnas.forEach((c, i) => doc.text(String(c).toUpperCase(), xCol(i) + anchoCol / 2, top + 4.7, { align: 'center', maxWidth: anchoCol - 2 }));
  // filas
  datos.franjas.forEach((f, i) => {
    doc.setFillColor(...(i % 2 ? [255, 255, 255] : [245, 249, 247]));
    doc.rect(margen, yFila(i), W - 2 * margen, altoFila, 'FD');
    doc.setFont('helvetica', 'bold'); doc.setFontSize(6.5); doc.setTextColor(40, 70, 55);
    doc.text(f.etiqueta, margen + anchoHoras / 2, yFila(i) + altoFila / 2 + 1, { align: 'center' });
  });
  doc.setDrawColor(205, 214, 210);
  for (let i = 0; i <= datos.columnas.length; i++) doc.line(i === 0 ? margen + anchoHoras : xCol(i), top + altoCab, i === 0 ? margen + anchoHoras : xCol(i), H - margen);
  doc.line(margen, top + altoCab, margen, H - margen);

  // Clases
  datos.bloques.forEach((b) => {
    const [relleno, borde, texto] = PALETA[b.color] || PALETA.verde;
    const x = xCol(b.col) + 0.6; const y = yFila(b.desde) + 0.6;
    const w = anchoCol - 1.2; const h = (b.hasta - b.desde + 1) * altoFila - 1.2;
    doc.setFillColor(...relleno); doc.setDrawColor(...borde); doc.setLineWidth(0.35);
    doc.roundedRect(x, y, w, h, 1, 1, 'FD');
    doc.setFillColor(...borde); doc.rect(x, y + 0.4, 0.9, h - 0.8, 'F');

    const tam = h < 9 ? 5.6 : h < 16 ? 6.6 : 7.4;
    const interlinea = tam * 0.38;
    const maxLineas = Math.max(1, Math.floor((h - 1.6) / interlinea));
    const lineas = [];
    b.lineas.forEach((t, k) => {
      doc.setFont('helvetica', k === 0 ? 'bold' : 'normal'); doc.setFontSize(tam);
      doc.splitTextToSize(String(t), w - 3).forEach((l) => lineas.push({ l, negrita: k === 0 }));
    });
    const visibles = lineas.slice(0, maxLineas);
    if (lineas.length > maxLineas && visibles.length) visibles[visibles.length - 1].l = `${visibles[visibles.length - 1].l.replace(/\s+\S*$/, '')}...`;
    doc.setTextColor(...texto);
    visibles.forEach(({ l, negrita }, k) => {
      doc.setFont('helvetica', negrita ? 'bold' : 'normal'); doc.setFontSize(tam);
      doc.text(l, x + 2, y + 2.4 + k * interlinea);
    });
  });

  return doc;
}

export async function exportarPdfHorario(datos) {
  const doc = await crearPdfHorario(datos);
  doc.save(datos.archivo || 'horario.pdf');
}
