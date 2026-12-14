const { Op } = require('sequelize');
const multer = require('multer');
const { Horario, Laboratorio, sequelize } = require('../models');
const { pick, manejarError } = require('../utils/helpers');
const H = require('../utils/horarios');

const CAMPOS = ['laboratorio_id', 'dia_semana', 'hora_inicio', 'hora_fin', 'codigo', 'asignatura', 'docente', 'grupo'];
const XLSX_MIME = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';

// Convierte lo que llega en el body a los formatos de la base de datos
function normalizar(body) {
  const d = pick(body, CAMPOS);
  if (d.dia_semana !== undefined) d.dia_semana = H.parseDia(d.dia_semana);
  if (d.hora_inicio !== undefined) d.hora_inicio = H.parseHora(d.hora_inicio);
  if (d.hora_fin !== undefined) d.hora_fin = H.parseHora(d.hora_fin);
  if (d.codigo !== undefined) d.codigo = d.codigo ? String(d.codigo).trim() : null;
  if (d.asignatura !== undefined) d.asignatura = String(d.asignatura).trim();
  if (d.docente !== undefined) d.docente = d.docente ? String(d.docente).trim() : null;
  if (d.grupo !== undefined) d.grupo = d.grupo ? String(d.grupo).trim() : null;
  return d;
}

// Devuelve { status, error } o null si el horario completo es válido
async function validar(h, idExcluir) {
  if (!h.laboratorio_id || !(await Laboratorio.findByPk(h.laboratorio_id))) {
    return { status: 400, error: 'El laboratorio no existe' };
  }
  if (!h.dia_semana) return { status: 400, error: 'El día debe ser lunes a sábado (o 1 a 6)' };
  if (!h.hora_inicio || !h.hora_fin) return { status: 400, error: 'Las horas deben tener formato HH:MM' };
  if (h.hora_fin <= h.hora_inicio) return { status: 400, error: 'La hora de fin debe ser posterior a la de inicio' };
  if (!h.asignatura) return { status: 400, error: 'La asignatura es obligatoria' };
  if (h.asignatura.length > 120 || (h.docente && h.docente.length > 120)) {
    return { status: 400, error: 'Asignatura y docente admiten máximo 120 caracteres' };
  }
  if (h.codigo && h.codigo.length > 20) return { status: 400, error: 'El código admite máximo 20 caracteres' };
  if (h.grupo && h.grupo.length > 30) return { status: 400, error: 'El grupo admite máximo 30 caracteres' };

  const where = { laboratorio_id: h.laboratorio_id, dia_semana: h.dia_semana };
  if (idExcluir) where.id = { [Op.ne]: idExcluir };
  const choque = (await Horario.findAll({ where, raw: true })).find((o) => H.cruzan(h, o));
  if (choque) {
    return { status: 409, error: `Se cruza con "${choque.asignatura}" (${choque.hora_inicio.slice(0, 5)} - ${choque.hora_fin.slice(0, 5)})` };
  }
  return null;
}

// GET /api/horarios?laboratorio_id=&dia_semana=   (todos los roles pueden consultar)
exports.listar = async (req, res) => {
  try {
    const where = {};
    if (req.query.laboratorio_id) where.laboratorio_id = req.query.laboratorio_id;
    if (req.query.dia_semana) where.dia_semana = H.parseDia(req.query.dia_semana) || 0;
    res.json(await Horario.findAll({
      where,
      include: [{ model: Laboratorio, as: 'laboratorio', attributes: ['id', 'nombre'] }],
      order: [['laboratorio_id', 'ASC'], ['dia_semana', 'ASC'], ['hora_inicio', 'ASC']],
    }));
  } catch (e) { manejarError(res, e); }
};

// POST /api/horarios
exports.crear = async (req, res) => {
  try {
    const datos = normalizar(req.body);
    const fallo = await validar(datos);
    if (fallo) return res.status(fallo.status).json({ error: fallo.error });
    res.status(201).json(await Horario.create(datos));
  } catch (e) { manejarError(res, e); }
};

// PUT /api/horarios/:id
exports.actualizar = async (req, res) => {
  try {
    const horario = await Horario.findByPk(req.params.id);
    if (!horario) return res.status(404).json({ error: 'Horario no encontrado' });

    const completo = { ...horario.toJSON(), ...normalizar(req.body) };
    const fallo = await validar(completo, horario.id);
    if (fallo) return res.status(fallo.status).json({ error: fallo.error });

    await horario.update(pick(completo, CAMPOS));
    res.json(horario);
  } catch (e) { manejarError(res, e); }
};

// DELETE /api/horarios/:id
exports.eliminar = async (req, res) => {
  try {
    const borrados = await Horario.destroy({ where: { id: req.params.id } });
    if (!borrados) return res.status(404).json({ error: 'Horario no encontrado' });
    res.json({ ok: true });
  } catch (e) { manejarError(res, e); }
};

// GET /api/horarios/exportar?laboratorio_id=   -> descarga .xlsx
exports.exportar = async (req, res) => {
  try {
    const where = {};
    if (req.query.laboratorio_id) where.laboratorio_id = req.query.laboratorio_id;
    const horarios = await Horario.findAll({
      where,
      include: [{ model: Laboratorio, as: 'laboratorio', attributes: ['nombre'] }],
      order: [[{ model: Laboratorio, as: 'laboratorio' }, 'nombre', 'ASC'], ['dia_semana', 'ASC'], ['hora_inicio', 'ASC']],
    });
    const wb = H.construirExcel(horarios.map((h) => ({ ...h.toJSON(), laboratorio: h.laboratorio.nombre })));
    res.setHeader('Content-Type', XLSX_MIME);
    res.setHeader('Content-Disposition', 'attachment; filename="horarios.xlsx"');
    await wb.xlsx.write(res);
    res.end();
  } catch (e) { manejarError(res, e); }
};

// GET /api/horarios/plantilla   -> Excel de ejemplo para importar
exports.plantilla = async (req, res) => {
  try {
    const lab = await Laboratorio.findOne({ order: [['nombre', 'ASC']] });
    const wb = H.construirPlantilla(lab && lab.nombre);
    res.setHeader('Content-Type', XLSX_MIME);
    res.setHeader('Content-Disposition', 'attachment; filename="plantilla_horarios.xlsx"');
    await wb.xlsx.write(res);
    res.end();
  } catch (e) { manejarError(res, e); }
};

// POST /api/horarios/importar   (multipart: archivo = .xlsx, reemplazar = "true" | "false")
// Todo o nada: si una sola fila tiene error, no se importa nada.
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } }).single('archivo');
const subir = (req, res, next) => upload(req, res, (err) => {
  if (err) return res.status(400).json({ error: `Error al subir el archivo: ${err.message}` });
  next();
});

const importar = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'Adjunta un archivo .xlsx en el campo "archivo"' });

    const labs = await Laboratorio.findAll();
    const mapa = new Map(labs.map((l) => [H.sinTildes(l.nombre), l.id]));

    let lectura;
    try {
      lectura = await H.leerExcel(req.file.buffer, mapa);
    } catch (e) {
      return res.status(400).json({ error: `No se pudo leer el Excel: ${e.message}` });
    }
    const { filas, errores } = lectura;
    if (errores.length) {
      return res.status(400).json({ error: 'El archivo tiene errores; no se importó nada', detalles: errores });
    }
    if (!filas.length) return res.status(400).json({ error: 'El archivo no tiene filas de horario' });

    // reemplazar = true  ->  borra primero los horarios de los laboratorios que aparecen en el archivo
    const reemplazar = req.body.reemplazar === 'true';
    const idsLab = [...new Set(filas.map((f) => f.laboratorio_id))];
    const existentes = reemplazar ? [] : await Horario.findAll({ where: { laboratorio_id: idsLab }, raw: true });

    const conflictos = [];
    filas.forEach((f, i) => {
      const otros = [...existentes, ...filas.slice(0, i)];
      const choque = otros.find((o) => o.laboratorio_id === f.laboratorio_id && o.dia_semana === f.dia_semana && H.cruzan(f, o));
      if (choque) {
        conflictos.push(`Fila ${f.fila}: se cruza con ${choque.fila ? `la fila ${choque.fila}` : `un horario ya registrado ("${choque.asignatura}")`}`);
      }
    });
    if (conflictos.length) {
      return res.status(409).json({ error: 'Hay horarios que se cruzan; no se importó nada', detalles: conflictos });
    }

    await sequelize.transaction(async (t) => {
      if (reemplazar) await Horario.destroy({ where: { laboratorio_id: idsLab }, transaction: t });
      await Horario.bulkCreate(filas.map(({ fila, ...f }) => f), { transaction: t, validate: true });
    });
    res.status(201).json({ importados: filas.length, reemplazado: reemplazar });
  } catch (e) { manejarError(res, e); }
};
exports.importar = [subir, importar];

// ---------------------------------------------------------------------
// PDF de horarios de la universidad
// ---------------------------------------------------------------------
const { leerPdf } = require('../utils/horariosPdf');
const subirPdf = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } }).single('archivo');

// POST /api/horarios/pdf/leer   (multipart: archivo = .pdf)  -> solo LEE, no guarda nada
const leerDelPdf = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'Adjunta el PDF del horario en el campo "archivo"' });
    let r;
    try {
      r = await leerPdf(req.file.buffer);
    } catch (e) {
      return res.status(400).json({ error: `No se pudo leer el PDF: ${e.message}` });
    }
    if (!r.clases.length) return res.status(400).json({ error: 'El PDF no tiene clases (¿es un horario vacío?)' });
    res.json(r);
  } catch (e) { manejarError(res, e); }
};
exports.leerPdf = [(req, res, next) => subirPdf(req, res, (err) => (err ? res.status(400).json({ error: `Error al subir el archivo: ${err.message}` }) : next())), leerDelPdf];

// POST /api/horarios/lote   { laboratorio_id, reemplazar, clases: [...] }   (todo o nada)
exports.lote = async (req, res) => {
  try {
    const { laboratorio_id: labId, reemplazar, clases } = req.body;
    if (!labId || !(await Laboratorio.findByPk(labId))) return res.status(400).json({ error: 'El laboratorio no existe' });
    if (!Array.isArray(clases) || !clases.length) return res.status(400).json({ error: 'No hay clases para guardar' });
    if (clases.length > 500) return res.status(400).json({ error: 'Demasiadas clases en un solo envío' });

    const filas = clases.map((c) => normalizar({ ...c, laboratorio_id: labId }));
    const errores = [];
    const previas = reemplazar ? [] : await Horario.findAll({ where: { laboratorio_id: labId }, raw: true });
    filas.forEach((f, i) => {
      const base = !f.dia_semana ? 'día inválido' : !f.hora_inicio || !f.hora_fin || f.hora_fin <= f.hora_inicio ? 'horas inválidas'
        : !f.asignatura ? 'falta la asignatura' : (f.asignatura.length > 120 || (f.docente && f.docente.length > 120)) ? 'texto demasiado largo' : null;
      if (base) return errores.push(`Clase ${i + 1} (${f.asignatura || 'sin nombre'}): ${base}`);
      const choque = [...previas, ...filas.slice(0, i)].find((o) => o.dia_semana === f.dia_semana && H.cruzan(f, o));
      if (choque) errores.push(`"${f.asignatura}" (${hhmm(f.hora_inicio)}) se cruza con "${choque.asignatura}" el mismo día`);
    });
    if (errores.length) return res.status(409).json({ error: 'Hay clases con problemas; no se guardó nada', detalles: errores });

    await sequelize.transaction(async (t) => {
      if (reemplazar) await Horario.destroy({ where: { laboratorio_id: labId }, transaction: t });
      await Horario.bulkCreate(filas, { transaction: t });
    });
    res.status(201).json({ guardadas: filas.length });
  } catch (e) { manejarError(res, e); }
};
function hhmm(t) { return String(t).slice(0, 5); }
