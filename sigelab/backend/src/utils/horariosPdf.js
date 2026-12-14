// Lee el PDF de horarios de la universidad (una tabla: filas = franjas de hora, columnas = lunes..sábado).
// Cada celda trae:  (código) ASIGNATURA  cédula - DOCENTE
// Las filas consecutivas con la misma clase se juntan en un solo bloque (ej. 15:00 a 18:00).
const H = require('./horarios');

const DIAS_COL = ['lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado'];
const pad = (n) => String(n).padStart(2, '0');

// "18:44" + 1 minuto -> "18:45:00"   ("06:59" -> "07:00:00")
function masUnMinuto(hhmm) {
  const [h, m] = hhmm.split(':').map(Number);
  const t = h * 60 + m + 1;
  return `${pad(Math.floor(t / 60))}:${pad(t % 60)}:00`;
}

async function leerItems(buffer) {
  // pdf.js avisa si no hay 'canvas' (solo se necesita para dibujar, no para leer texto)
  if (!global.DOMMatrix) global.DOMMatrix = class {};
  if (!global.Path2D) global.Path2D = class {};
  const pdfjs = require('pdfjs-dist/legacy/build/pdf.js');
  const doc = await pdfjs.getDocument({ data: new Uint8Array(buffer), useSystemFonts: true, verbosity: 0 }).promise;
  const items = [];
  for (let p = 1; p <= doc.numPages; p += 1) {
    const page = await doc.getPage(p);
    const { items: textos } = await page.getTextContent();
    textos.forEach((t) => {
      const str = t.str.replace(/\s+/g, ' ').trim();
      if (str) items.push({ str, x: t.transform[4], y: t.transform[5], pagina: p });
    });
  }
  return { items, paginas: doc.numPages };
}

// "(5913) REDES Y COMUNICACIONES 72002897 - BENAVIDES NIEVES YESSID" -> { codigo, asignatura, docente }
function parsearCelda(texto) {
  return texto.split(/(?=\(\d+\)\s)/).map((t) => t.trim()).filter(Boolean).map((t) => {
    const m = t.match(/^\((\d+)\)\s*(.*?)\s*(?:(\d{5,12})\s*-\s*(.+))?$/);
    if (!m) return { codigo: null, asignatura: t, docente: null };
    return { codigo: m[1], asignatura: m[2].trim() || t, docente: m[4] ? m[4].trim() : null };
  });
}

async function leerPdf(buffer) {
  const { items, paginas } = await leerItems(buffer);
  if (paginas > 1) throw new Error('El PDF tiene varias páginas; sube el horario de un solo salón (una página)');

  // Columnas: posición x de los títulos LUNES ... SABADO
  const cols = [];
  DIAS_COL.forEach((d, i) => {
    const t = items.find((it) => H.sinTildes(it.str) === d);
    if (t) cols[i] = t.x;
  });
  if (cols.filter((c) => c !== undefined).length < 3) throw new Error('No reconozco el formato: faltan las columnas LUNES a SABADO');
  const xHoras = (items.find((it) => it.str === 'HORAS') || {}).x ?? 0;
  const colDe = (x) => {
    let r = -1;
    cols.forEach((cx, i) => { if (cx !== undefined && x >= cx - 4) r = i; });
    return r;
  };

  // Filas: cada franja empieza con una etiqueta "06:00 -" en la columna de horas
  const etiquetas = items
    .filter((it) => /^\d{1,2}:\d{2}\s*-?$/.test(it.str) && it.x < cols.find((c) => c !== undefined) - 4 && it.x >= xHoras - 4)
    .sort((a, b) => b.y - a.y);
  const filas = [];
  etiquetas.forEach((it) => {
    const hora = it.str.replace(/\s*-$/, '').padStart(5, '0');
    if (it.str.trim().endsWith('-')) filas.push({ y: it.y, ini: hora, fin: null });
    else {
      const f = [...filas].reverse().find((r) => r.fin === null && it.y <= r.y + 1);
      if (f) f.fin = hora;
    }
  });
  const validas = filas.filter((f) => f.fin);
  if (!validas.length) throw new Error('No encontré las franjas de hora del horario');

  const yMin = validas[validas.length - 1].y - 48;
  const filaDe = (y) => {
    let r = -1;
    validas.forEach((f, i) => { if (y <= f.y + 3) r = i; });
    return r;
  };

  // Texto de cada celda
  const celdas = new Map();   // "fila|col" -> [items]
  items.forEach((it) => {
    if (it.y < yMin || /^\d+\/\d+$/.test(it.str) || it.str === 'about:blank') return;
    const c = colDe(it.x);
    const f = filaDe(it.y);
    if (c < 0 || f < 0 || it.y > validas[0].y + 3) return;
    const k = `${f}|${c}`;
    if (!celdas.has(k)) celdas.set(k, []);
    celdas.get(k).push(it);
  });
  const textoCelda = (arr) => {
    const lineas = [];
    [...arr].sort((a, b) => b.y - a.y || a.x - b.x).forEach((it) => {
      const l = lineas.find((x) => Math.abs(x.y - it.y) < 2);
      if (l) l.t.push(it.str); else lineas.push({ y: it.y, t: [it.str] });
    });
    return lineas.map((l) => l.t.join(' ')).join(' ');
  };

  // Salón (ej. "Laboratorio telematica William Stallings (Cap. 25)")
  const sal = items.find((it) => /^Sal[oó]n:/i.test(it.str));
  let salon = null;
  if (sal) {
    salon = items.filter((it) => Math.abs(it.y - sal.y) < 2 && it.x >= sal.x).sort((a, b) => a.x - b.x)
      .map((it) => it.str).join(' ').replace(/^Sal[oó]n:\s*/i, '').trim();
  }

  // Une filas consecutivas con la misma clase
  const clases = [];
  cols.forEach((cx, c) => {
    if (cx === undefined) return;
    let abiertas = [];     // clases que continúan desde la fila anterior
    validas.forEach((f, i) => {
      const arr = celdas.get(`${i}|${c}`);
      const entradas = arr ? parsearCelda(textoCelda(arr)) : [];
      const siguen = [];
      entradas.forEach((e) => {
        const previa = abiertas.find((a) => a.codigo === e.codigo && a.asignatura === e.asignatura && a.docente === e.docente);
        if (previa) { previa.hora_fin = masUnMinuto(f.fin); siguen.push(previa); abiertas = abiertas.filter((a) => a !== previa); }
        else {
          const nueva = { dia_semana: c + 1, hora_inicio: `${f.ini}:00`, hora_fin: masUnMinuto(f.fin), ...e };
          clases.push(nueva);
          siguen.push(nueva);
        }
      });
      abiertas = siguen;
    });
  });

  clases.sort((a, b) => a.dia_semana - b.dia_semana || a.hora_inicio.localeCompare(b.hora_inicio));
  return { salon, clases };
}

module.exports = { leerPdf };
