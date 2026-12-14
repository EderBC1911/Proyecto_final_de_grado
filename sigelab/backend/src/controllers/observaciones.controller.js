const { Observacion, Usuario, Laboratorio } = require('../models');
const { manejarError } = require('../utils/helpers');

const esStaff = (req) => ['practicante', 'coordinador'].includes(req.usuario.rol);

const incluir = () => [
  { model: Usuario, as: 'autor', attributes: ['id', 'nombre', 'rol', 'correo'] },
  { model: Usuario, as: 'respondidoPor', attributes: ['id', 'nombre'] },
  { model: Laboratorio, as: 'laboratorio', attributes: ['id', 'nombre'] },
];

// POST /api/observaciones   (cualquier rol)   body: { laboratorio_id, texto }
exports.crear = async (req, res) => {
  try {
    const { laboratorio_id } = req.body;
    const texto = (req.body.texto || '').trim();

    if (!laboratorio_id) return res.status(400).json({ error: 'laboratorio_id es obligatorio' });
    if (!texto) return res.status(400).json({ error: 'El texto es obligatorio' });
    if (texto.length > 300) {
      return res.status(400).json({ error: 'La observación no puede superar 300 caracteres' });
    }
    if (!(await Laboratorio.findByPk(laboratorio_id))) {
      return res.status(400).json({ error: 'El laboratorio no existe' });
    }

    const nueva = await Observacion.create({ autor_id: req.usuario.id, laboratorio_id, texto });
    res.status(201).json(await Observacion.findByPk(nueva.id, { include: incluir() }));
  } catch (e) { manejarError(res, e); }
};

// GET /api/observaciones?laboratorio_id=&sin_respuesta=true
// Practicante/Coordinador ven todas; los demás roles solo las suyas.
exports.listar = async (req, res) => {
  try {
    const where = {};
    if (req.query.laboratorio_id) where.laboratorio_id = req.query.laboratorio_id;
    if (req.query.sin_respuesta === 'true') where.respuesta = null;
    if (!esStaff(req)) where.autor_id = req.usuario.id;

    res.json(await Observacion.findAll({
      where, include: incluir(), order: [['created_at', 'DESC']], limit: 200,
    }));
  } catch (e) { manejarError(res, e); }
};

// PUT /api/observaciones/:id/respuesta   body: { respuesta }   (Practicante/Coordinador)
// Se responde una sola vez: una respuesta nueva sobrescribe la anterior.
exports.responder = async (req, res) => {
  try {
    const respuesta = (req.body.respuesta || '').trim();
    if (!respuesta) return res.status(400).json({ error: 'La respuesta es obligatoria' });
    if (respuesta.length > 300) {
      return res.status(400).json({ error: 'La respuesta no puede superar 300 caracteres' });
    }

    const obs = await Observacion.findByPk(req.params.id);
    if (!obs) return res.status(404).json({ error: 'Observación no encontrada' });

    await obs.update({ respuesta, respondido_por: req.usuario.id, respondido_at: new Date() });
    res.json(await Observacion.findByPk(obs.id, { include: incluir() }));
  } catch (e) { manejarError(res, e); }
};

// DELETE /api/observaciones/:id   (Practicante/Coordinador)
exports.eliminar = async (req, res) => {
  try {
    const obs = await Observacion.findByPk(req.params.id);
    if (!obs) return res.status(404).json({ error: 'Observación no encontrada' });
    await obs.destroy();
    res.json({ ok: true });
  } catch (e) { manejarError(res, e); }
};
