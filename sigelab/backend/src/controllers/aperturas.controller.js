const { SolicitudApertura, Usuario, Laboratorio } = require('../models');
const { manejarError } = require('../utils/helpers');

const esStaff = (req) => ['practicante', 'coordinador'].includes(req.usuario.rol);

const incluir = () => [
  { model: Usuario, as: 'profesor', attributes: ['id', 'nombre', 'correo', 'telefono'] },
  { model: Usuario, as: 'atendidaPor', attributes: ['id', 'nombre'] },
  { model: Laboratorio, as: 'laboratorio', attributes: ['id', 'nombre', 'piso', 'sede'] },
];

// POST /api/aperturas   (solo Profesor)   body: { laboratorio_id }
exports.crear = async (req, res) => {
  try {
    const { laboratorio_id } = req.body;
    if (!laboratorio_id) return res.status(400).json({ error: 'laboratorio_id es obligatorio' });
    if (!(await Laboratorio.findByPk(laboratorio_id))) {
      return res.status(400).json({ error: 'El laboratorio no existe' });
    }

    // Evita avisos repetidos: una sola solicitud pendiente por profesor y laboratorio
    const yaPidio = await SolicitudApertura.findOne({
      where: { profesor_id: req.usuario.id, laboratorio_id, estado: 'pendiente' },
    });
    if (yaPidio) {
      return res.status(409).json({ error: 'Ya pediste la apertura de este laboratorio; el personal ya fue avisado' });
    }

    const nueva = await SolicitudApertura.create({ profesor_id: req.usuario.id, laboratorio_id });
    res.status(201).json(await SolicitudApertura.findByPk(nueva.id, { include: incluir() }));
  } catch (e) { manejarError(res, e); }
};

// GET /api/aperturas?estado=pendiente&laboratorio_id=
// Practicante/Coordinador: por defecto las pendientes de todos. Profesor: solo las suyas.
exports.listar = async (req, res) => {
  try {
    const where = {};
    if (req.query.estado) where.estado = req.query.estado;
    else if (esStaff(req)) where.estado = 'pendiente';
    if (req.query.laboratorio_id) where.laboratorio_id = req.query.laboratorio_id;
    if (!esStaff(req)) where.profesor_id = req.usuario.id;

    res.json(await SolicitudApertura.findAll({
      where, include: incluir(), limit: 200,
      // pendientes: la más antigua primero; atendidas/canceladas: las más recientes primero
      order: [['created_at', where.estado === 'pendiente' ? 'ASC' : 'DESC']],
    }));
  } catch (e) { manejarError(res, e); }
};

// PATCH /api/aperturas/:id/atender   (Practicante/Coordinador: "ya abrí el laboratorio")
exports.atender = async (req, res) => {
  try {
    const sol = await SolicitudApertura.findByPk(req.params.id);
    if (!sol) return res.status(404).json({ error: 'Solicitud no encontrada' });
    if (sol.estado !== 'pendiente') {
      return res.status(409).json({ error: 'Esta solicitud ya fue atendida o cancelada' });
    }
    await sol.update({ estado: 'atendida', atendida_por: req.usuario.id, atendida_at: new Date() });
    res.json(await SolicitudApertura.findByPk(sol.id, { include: incluir() }));
  } catch (e) { manejarError(res, e); }
};

// PATCH /api/aperturas/:id/cancelar   (el Profesor que la pidió, o el personal)
exports.cancelar = async (req, res) => {
  try {
    const sol = await SolicitudApertura.findByPk(req.params.id);
    if (!sol) return res.status(404).json({ error: 'Solicitud no encontrada' });
    if (!esStaff(req) && sol.profesor_id !== req.usuario.id) {
      return res.status(403).json({ error: 'No tienes permiso para cancelar esta solicitud' });
    }
    if (sol.estado !== 'pendiente') {
      return res.status(409).json({ error: 'Esta solicitud ya fue atendida o cancelada' });
    }
    await sol.update({ estado: 'cancelada' });
    res.json(await SolicitudApertura.findByPk(sol.id, { include: incluir() }));
  } catch (e) { manejarError(res, e); }
};
