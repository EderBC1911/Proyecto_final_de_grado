const ExcelJS = require('exceljs');

const DIAS = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];

const sinTildes = (s) =>
  String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLowerCase();

const capitalizar = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const nombreDia = (n) => capitalizar(DIAS[n - 1] || '');

// "Lunes", "lunes", "miercoles" o 1..6  ->  1..6  (null si no es válido)
function parseDia(v) {
  if (v === null || v === undefined || v === '') return null;
  const n = Number(v);
  if (Number.isInteger(n)) return n >= 1 && n <= 6 ? n : null;
  const i = DIAS.findIndex((d) => sinTildes(d) === sinTildes(v));
  return i === -1 ? null : i + 1;
}

// "7:30", "07:30", "07:30:00", fracción de día de Excel o Date  ->  "HH:MM:SS" (null si no es válida)
function parseHora(v) {
  if (v === null || v === undefined || v === '') return null;
  const pad = (n) => String(n).padStart(2, '0');
  if (v instanceof Date) {
    return `${pad(v.getUTCHours())}:${pad(v.getUTCMinutes())}:00`;
  }
  if (typeof v === 'number') {
    if (v < 0 || v >= 1) return null;
    const min = Math.round(v * 1440) % 1440;
    return `${pad(Math.floor(min / 60))}:${pad(min % 60)}:00`;
  }
  const m = String(v).trim().match(/^(\d{1,2}):([0-5]\d)(?::([0-5]\d))?$/);
  if (!m || Number(m[1]) > 23) return null;
  return `${pad(m[1])}:${m[2]}:${m[3] || '00'}`;
}

// Dos franjas "HH:MM:SS" se cruzan si una empieza antes de que termine la otra
const cruzan = (a, b) => a.hora_inicio < b.hora_fin && a.hora_fin > b.hora_inicio;

// ---------------------------------------------------------------------
// Lectura del Excel
// ---------------------------------------------------------------------
function valorCelda(v) {
  if (v && typeof v === 'object' && !(v instanceof Date)) {
    if (v.richText) return v.richText.map((t) => t.text).join('');
    if ('result' in v) return v.result;
    if ('text' in v) return v.text;
  }
  return v;
}
const texto = (v) => {
  const x = valorCelda(v);
  return x === null || x === undefined ? '' : String(x).trim();
};

const COLUMNAS = ['laboratorio', 'dia', 'hora inicio', 'hora fin', 'asignatura', 'docente', 'grupo'];
const OBLIGATORIAS = ['laboratorio', 'dia', 'hora inicio', 'hora fin', 'asignatura'];
const MAX_FILAS = 2000;

// mapaLabs: Map(nombreSinTildes -> id)
// Devuelve { filas, errores }. Si hay errores no se debe importar nada.
async function leerExcel(buffer, mapaLabs) {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(buffer);
  const hoja = wb.worksheets[0];
  if (!hoja) throw new Error('El archivo no tiene hojas');

  const col = {};
  hoja.getRow(1).eachCell((cell, n) => { col[sinTildes(texto(cell.value))] = n; });
  const faltan = OBLIGATORIAS.filter((c) => !col[c]);
  if (faltan.length) throw new Error(`Faltan columnas: ${faltan.join(', ')}`);
  if (hoja.rowCount - 1 > MAX_FILAS) throw new Error(`Máximo ${MAX_FILAS} filas por archivo`);

  const get = (row, clave) => (col[clave] ? valorCelda(row.getCell(col[clave]).value) : null);
  const filas = [];
  const errores = [];

  for (let r = 2; r <= hoja.rowCount; r++) {
    const row = hoja.getRow(r);
    if (COLUMNAS.every((k) => texto(get(row, k)) === '')) continue;   // fila vacía

    const problemas = [];
    const nombreLab = texto(get(row, 'laboratorio'));
    const laboratorio_id = mapaLabs.get(sinTildes(nombreLab));
    if (!laboratorio_id) problemas.push(`el laboratorio "${nombreLab}" no existe`);

    const dia_semana = parseDia(get(row, 'dia'));
    if (!dia_semana) problemas.push('el día debe ser lunes a sábado');

    const hora_inicio = parseHora(get(row, 'hora inicio'));
    const hora_fin = parseHora(get(row, 'hora fin'));
    if (!hora_inicio) problemas.push('la hora de inicio no es válida (usa HH:MM)');
    if (!hora_fin) problemas.push('la hora de fin no es válida (usa HH:MM)');
    if (hora_inicio && hora_fin && hora_fin <= hora_inicio) {
      problemas.push('la hora de fin debe ser posterior a la de inicio');
    }

    const asignatura = texto(get(row, 'asignatura'));
    const docente = texto(get(row, 'docente'));
    const grupo = texto(get(row, 'grupo'));
    if (!asignatura) problemas.push('la asignatura es obligatoria');
    if (asignatura.length > 120 || docente.length > 120) problemas.push('asignatura y docente admiten máximo 120 caracteres');
    if (grupo.length > 30) problemas.push('el grupo admite máximo 30 caracteres');

    if (problemas.length) {
      errores.push(`Fila ${r}: ${problemas.join('; ')}`);
    } else {
      filas.push({
        fila: r, laboratorio_id, dia_semana, hora_inicio, hora_fin,
        asignatura, docente: docente || null, grupo: grupo || null,
      });
    }
  }
  return { filas, errores };
}

// ---------------------------------------------------------------------
// Escritura del Excel
// ---------------------------------------------------------------------
const ENCABEZADOS = [
  ['Laboratorio', 'laboratorio', 22], ['Día', 'dia', 14], ['Hora inicio', 'inicio', 12],
  ['Hora fin', 'fin', 12], ['Asignatura', 'asignatura', 32], ['Docente', 'docente', 28], ['Grupo', 'grupo', 10],
];

function nuevaHoja(wb) {
  const hoja = wb.addWorksheet('Horarios');
  hoja.columns = ENCABEZADOS.map(([header, key, width]) => ({ header, key, width }));
  hoja.getRow(1).font = { bold: true };
  hoja.views = [{ state: 'frozen', ySplit: 1 }];
  return hoja;
}

// filas: [{ laboratorio, dia_semana, hora_inicio, hora_fin, asignatura, docente, grupo }]
function construirExcel(filas) {
  const wb = new ExcelJS.Workbook();
  const hoja = nuevaHoja(wb);
  filas.forEach((f) => hoja.addRow({
    laboratorio: f.laboratorio,
    dia: nombreDia(f.dia_semana),
    inicio: String(f.hora_inicio).slice(0, 5),
    fin: String(f.hora_fin).slice(0, 5),
    asignatura: f.asignatura,
    docente: f.docente || '',
    grupo: f.grupo || '',
  }));
  return wb;
}

function construirPlantilla(nombreLab) {
  const wb = new ExcelJS.Workbook();
  const hoja = nuevaHoja(wb);
  hoja.addRow({
    laboratorio: nombreLab || 'Laboratorio 1', dia: 'Lunes', inicio: '07:00', fin: '09:00',
    asignatura: 'Ejemplo: Programación I', docente: 'Nombre del docente', grupo: 'A1',
  });
  const ayuda = wb.addWorksheet('Instrucciones');
  ayuda.getColumn(1).width = 90;
  [
    'Borra la fila de ejemplo antes de importar.',
    'Laboratorio: debe coincidir con el nombre de un laboratorio existente.',
    'Día: lunes, martes, miércoles, jueves, viernes o sábado.',
    'Hora inicio y Hora fin: formato HH:MM (ej. 07:00). La hora fin debe ser posterior a la de inicio.',
    'Asignatura es obligatoria; Docente y Grupo son opcionales.',
    'Si hay cualquier error, no se importa ninguna fila y se te indica cuáles corregir.',
  ].forEach((t) => ayuda.addRow([t]));
  return wb;
}

module.exports = {
  sinTildes, parseDia, parseHora, cruzan, nombreDia,
  leerExcel, construirExcel, construirPlantilla,
};
