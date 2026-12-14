const { Op } = require('sequelize');
const { Prestamo, Usuario, Laboratorio, Equipo, Mesa } = require('../models');
const { manejarError } = require('../utils/helpers');
const { horasDisponibles, validarFranja } = require('../utils/disponibilidad');

const MAX_HORAS = 24;
const HORA_MS = 3600 * 1000;
const esStaff = (req) => ['practicante', 'coordinador'].includes(req.usuario.rol);

const incluir = () => [
  { model: Usuario, as: 'profesor', attributes: ['id', 'nombre', 'correo'] },
  { model: Usuario, as: 'gestionadoPor', attributes: ['id', 'nombre'] },
  { model: Laboratorio, as: 'laboratorio', attributes: ['id', 'nombre'] },
  {
    model: Equipo, as: 'equipo', attributes: ['id', 'nombre', 'etiqueta', 'codigo_unisb'],
    include: [{ model: Mesa, as: 'mesa', attributes: ['id', 'laboratorio_id'], include: [{ model: Laboratorio, as: 'laboratorio', attributes: ['id', 'nombre'] }] }],
  },
];

// Préstamos de laboratorio completo (no cancelados) de un laboratorio que se cruzan con [desde, hasta)
async function prestamosDeLab(laboratorioId, desde, hasta) {
  const candidatos = await Prestamo.findAll({
    where: {
      cancelado: false, laboratorio_id: laboratorioId, tipo_equipo: null,
      fecha_inicio: { [Op.lt]: hasta, [Op.gt]: new Date(desde.getTime() - MAX_HORAS * HORA_MS) },
    },
  });
  return candidatos.filter((p) => new Date(p.fecha_inicio).getTime() + p.duracion_horas * HORA_MS > desde.getTime());
}

// GET /api/prestamos/disponibilidad?laboratorio_id=&fecha=YYYY-MM-DD&tipo=laboratorio|equipo
// Horas en que se puede pedir prestado según el horario (clases) del laboratorio.
// Si es el laboratorio completo, también se descuentan las horas que ya tiene prestadas otro profesor.
exports.disponibilidad = async (req, res) => {
  try {
    const { laboratorio_id, fecha, tipo } = req.query;
    if (!laboratorio_id || !/^\d{4}-\d{2}-\d{2}$/.test(fecha || '')) {
      return res.status(400).json({ error: 'Indica laboratorio_id y fecha (AAAA-MM-DD)' });
    }
    const r = await horasDisponibles(Number(laboratorio_id), fecha);
    if (tipo === 'laboratorio' && !r.cerrado) {
      const diaInicio = new Date(`${fecha}T05:00:00Z`);   // 00:00 en Colombia (UTC-5)
      const prestados = await prestamosDeLab(Number(laboratorio_id), diaInicio, new Date(diaInicio.getTime() + 24 * HORA_MS));
      r.horas.forEach((h) => {
        const ini = diaInicio.getTime() + Number(h.hora.slice(0, 2)) * HORA_MS;
        const ocupada = prestados.some((p) => new Date(p.fecha_inicio).getTime() < ini + HORA_MS
          && new Date(p.fecha_inicio).getTime() + p.duracion_horas * HORA_MS > ini);
        if (ocupada && h.disponible) { h.disponible = false; h.motivo = 'Ya está prestado'; }
      });
    }
    res.json(r);
  } catch (e) { manejarError(res, e); }
};

// POST /api/prestamos   (Profesor; el Coordinador también, con profesor_id opcional)
//  · Laboratorio completo (cualquiera de las salas): { laboratorio_id, fecha_inicio, duracion_horas, ... }
//  · Equipos: SOLO portátiles: { laboratorio_id (el de portátiles), tipo_equipo: "Portátil de capacidad alta", lugar, ... }
// fecha_inicio (ISO) debe ser en punto; duracion_horas en horas.
exports.crear = async (req, res) => {
  try {
    const { laboratorio_id, contacto_telefono, contacto_correo } = req.body;
    const tipoEquipo = (req.body.tipo_equipo || '').trim();
    const duracion = Number(req.body.duracion_horas);
    const inicio = new Date(req.body.fecha_inicio);

    if (tipoEquipo && !/^port[aá]til/i.test(tipoEquipo)) {
      return res.status(400).json({ error: 'De los equipos solo se pueden pedir prestados los portátiles' });
    }
    if (isNaN(inicio.getTime())) {
      return res.status(400).json({ error: 'fecha_inicio no es una fecha válida (usa formato ISO, ej. 2026-10-05T14:00:00-05:00)' });
    }
    if (inicio.getTime() < Date.now() - 5 * 60 * 1000) {
      return res.status(400).json({ error: 'La fecha de inicio no puede estar en el pasado' });
    }
    if (!Number.isInteger(duracion) || duracion < 1 || duracion > MAX_HORAS) {
      return res.status(400).json({ error: `duracion_horas debe ser un entero entre 1 y ${MAX_HORAS}` });
    }
    const lab = laboratorio_id ? await Laboratorio.findByPk(laboratorio_id) : null;
    if (!lab) return res.status(400).json({ error: 'Indica el laboratorio' });
    if (tipoEquipo && lab.tipo_equipos !== 'portatiles') {
      return res.status(400).json({ error: 'Ese laboratorio no tiene portátiles para prestar' });
    }
    const problema = await validarFranja(lab.id, inicio, duracion);
    if (problema) return res.status(409).json({ error: problema });

    // Un laboratorio completo no se puede prestar dos veces a la misma hora
    // (los pedidos de portátiles no chocan: el personal decide si hay equipos disponibles)
    if (!tipoEquipo) {
      const choques = await prestamosDeLab(lab.id, inicio, new Date(inicio.getTime() + duracion * HORA_MS));
      if (choques.length) return res.status(409).json({ error: 'Ese laboratorio ya está prestado en ese horario' });
    }

    // El Coordinador puede registrar el préstamo a nombre de un profesor (profesor_id); si no, queda a su nombre
    let solicitante = req.usuario;
    if (req.usuario.rol === 'coordinador' && req.body.profesor_id && Number(req.body.profesor_id) !== req.usuario.id) {
      solicitante = await Usuario.findOne({ where: { id: req.body.profesor_id, rol: 'profesor', activo: true } });
      if (!solicitante) return res.status(400).json({ error: 'El profesor indicado no existe o está inactivo' });
    }

    const nuevo = await Prestamo.create({
      profesor_id: solicitante.id,
      laboratorio_id: lab.id,
      equipo_id: null,
      fecha_inicio: inicio,
      duracion_horas: duracion,
      contacto_nombre: (req.body.contacto_nombre || '').trim() || solicitante.nombre,
      contacto_telefono,
      contacto_correo,
      tipo_equipo: tipoEquipo || null,
      lugar: tipoEquipo ? ((req.body.lugar || '').trim() || null) : null,
      codigo_asignatura: (req.body.codigo_asignatura || '').trim() || null,
    });
    res.status(201).json(await Prestamo.findByPk(nuevo.id, { include: incluir() }));
  } catch (e) { manejarError(res, e); }
};

// GET /api/prestamos?estado=&cancelado=true|false&laboratorio_id=&equipo_id=&profesor_id=
// Practicante/Coordinador ven todos; el Profesor solo los suyos.
exports.listar = async (req, res) => {
  try {
    const where = {};
    const { estado, cancelado, laboratorio_id, equipo_id, profesor_id } = req.query;

    if (estado) where.estado = estado;
    if (cancelado === 'true') where.cancelado = true;
    if (cancelado === 'false') where.cancelado = false;
    if (laboratorio_id) where.laboratorio_id = laboratorio_id;
    if (equipo_id) where.equipo_id = equipo_id;

    if (esStaff(req)) {
      if (profesor_id) where.profesor_id = profesor_id;
    } else {
      where.profesor_id = req.usuario.id;
    }

    res.json(await Prestamo.findAll({
      where, include: incluir(), order: [['fecha_inicio', 'DESC']], limit: 200,
    }));
  } catch (e) { manejarError(res, e); }
};

// GET /api/prestamos/:id
exports.detalle = async (req, res) => {
  try {
    const prestamo = await Prestamo.findByPk(req.params.id, { include: incluir() });
    if (!prestamo) return res.status(404).json({ error: 'Préstamo no encontrado' });
    if (!esStaff(req) && prestamo.profesor_id !== req.usuario.id) {
      return res.status(403).json({ error: 'No tienes permiso para ver este préstamo' });
    }
    res.json(prestamo);
  } catch (e) { manejarError(res, e); }
};

// PATCH /api/prestamos/:id/estado   body: { estado: 'pendiente' | 'entregado' | 'cancelado' }
// Se puede cambiar en cualquier ficha; si estaba cancelado y se pasa a otro estado, se reactiva.
exports.cambiarEstado = async (req, res) => {
  try {
    const { estado } = req.body;
    if (!['pendiente', 'entregado', 'cancelado'].includes(estado)) {
      return res.status(400).json({ error: 'estado debe ser "pendiente", "entregado" o "cancelado"' });
    }
    const prestamo = await Prestamo.findByPk(req.params.id);
    if (!prestamo) return res.status(404).json({ error: 'Préstamo no encontrado' });

    if (estado === 'cancelado') {
      if (prestamo.cancelado) return res.status(409).json({ error: 'El préstamo ya estaba cancelado' });
      await prestamo.update({ cancelado: true, gestionado_por: req.usuario.id });
    } else {
      if (prestamo.cancelado) {
        // Al reactivarlo no puede chocar con otro préstamo del mismo laboratorio
        const fin = new Date(new Date(prestamo.fecha_inicio).getTime() + prestamo.duracion_horas * HORA_MS);
        if (!prestamo.tipo_equipo && prestamo.laboratorio_id) {
          const choques = (await prestamosDeLab(prestamo.laboratorio_id, new Date(prestamo.fecha_inicio), fin)).filter((p) => p.id !== prestamo.id);
          if (choques.length) return res.status(409).json({ error: 'No se puede reactivar: ese laboratorio ya está prestado en ese horario' });
        }
      }
      await prestamo.update({ estado, cancelado: false, gestionado_por: req.usuario.id });
    }
    res.json(await Prestamo.findByPk(prestamo.id, { include: incluir() }));
  } catch (e) { manejarError(res, e); }
};

// PATCH /api/prestamos/:id/cancelar   (el personal cualquiera; el Profesor solo el suyo y mientras esté pendiente)
exports.cancelar = async (req, res) => {
  try {
    const prestamo = await Prestamo.findByPk(req.params.id);
    if (!prestamo) return res.status(404).json({ error: 'Préstamo no encontrado' });
    if (!esStaff(req)) {
      if (prestamo.profesor_id !== req.usuario.id) return res.status(403).json({ error: 'No puedes cancelar este préstamo' });
      if (prestamo.estado !== 'pendiente') return res.status(409).json({ error: 'Solo puedes cancelar un préstamo que todavía no ha sido entregado' });
    }
    if (prestamo.cancelado) return res.status(409).json({ error: 'El préstamo ya estaba cancelado' });
    if (prestamo.estado === 'entregado') {
      return res.status(409).json({ error: 'No se puede cancelar un préstamo que ya fue entregado' });
    }
    await prestamo.update({ cancelado: true, gestionado_por: req.usuario.id });
    res.json(await Prestamo.findByPk(prestamo.id, { include: incluir() }));
  } catch (e) { manejarError(res, e); }
};

// DELETE /api/prestamos/:id   (Practicante/Coordinador)
exports.eliminar = async (req, res) => {
  try {
    const prestamo = await Prestamo.findByPk(req.params.id);
    if (!prestamo) return res.status(404).json({ error: 'Préstamo no encontrado' });
    await prestamo.destroy();
    res.json({ ok: true });
  } catch (e) { manejarError(res, e); }
};
