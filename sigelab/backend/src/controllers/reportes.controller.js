const { Op } = require('sequelize');
const {
  Reporte, Usuario, Equipo, Mesa, Laboratorio, ElementoLaboratorio,
} = require('../models');
const { manejarError } = require('../utils/helpers');

const CATEGORIAS = ['software', 'hardware'];
const PRIORIDADES = ['alta', 'media', 'baja'];
const ESTADOS = ['sin_atender', 'en_proceso', 'atendido'];
const esStaff = (req) => ['practicante', 'coordinador'].includes(req.usuario.rol);

const COMPONENTES = ['pantalla', 'teclado', 'raton', 'torre', 'internet'];

// Valida y limpia el detalle del reporte según el tipo de objetivo
//  equipo + hardware : { componentes: [{ tipo, falla }] }
//  equipo + software : { fallo_comun }
//  elemento          : { falla }
function limpiarDetalle(d, categoria, esEquipo) {
  if (d === undefined || d === null) return { valor: null };
  if (typeof d !== 'object' || Array.isArray(d)) return { error: 'El detalle del reporte no es válido' };
  const txt = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

  if (esEquipo && categoria === 'hardware') {
    const lista = Array.isArray(d.componentes) ? d.componentes : [];
    const vistos = new Set();
    const componentes = [];
    for (const c of lista) {
      if (!c || !COMPONENTES.includes(c.tipo)) return { error: 'Componente de hardware no válido' };
      if (vistos.has(c.tipo)) continue;
      vistos.add(c.tipo);
      componentes.push({ tipo: c.tipo, falla: txt(c.falla, 80) });
    }
    if (!componentes.length) return { error: 'Indica al menos un componente con falla' };
    return { valor: { componentes } };
  }
  if (esEquipo) return { valor: { fallo_comun: txt(d.fallo_comun, 100) } };
  return { valor: { falla: txt(d.falla, 100) } };
}

const incluir = () => [
  { model: Usuario, as: 'autor', attributes: ['id', 'nombre', 'rol'] },
  { model: Usuario, as: 'atendidoPor', attributes: ['id', 'nombre'] },
  { model: Usuario, as: 'respondidoPor', attributes: ['id', 'nombre'] },
  {
    model: Equipo, as: 'equipo', attributes: ['id', 'nombre', 'etiqueta', 'codigo_unisb'],
    include: [{
      model: Mesa, as: 'mesa', attributes: ['id', 'lado', 'numero', 'laboratorio_id'],
      include: [{ model: Laboratorio, as: 'laboratorio', attributes: ['id', 'nombre'] }],
    }],
  },
  {
    model: ElementoLaboratorio, as: 'elemento',
    attributes: ['id', 'nombre', 'codigo_unisb', 'tipo', 'laboratorio_id'],
    include: [{ model: Laboratorio, as: 'laboratorio', attributes: ['id', 'nombre'] }],
  },
];

// POST /api/reportes   (cualquier rol autenticado: "Generar reporte")
// body: { categoria, descripcion, equipo_id  |  elemento_id }
exports.crear = async (req, res) => {
  try {
    const { categoria, equipo_id, elemento_id } = req.body;
    const descripcion = (req.body.descripcion || '').trim();
    const prioridad = req.body.prioridad || 'media';

    if (!CATEGORIAS.includes(categoria)) {
      return res.status(400).json({ error: 'categoria debe ser "software" o "hardware"' });
    }
    if (!PRIORIDADES.includes(prioridad)) {
      return res.status(400).json({ error: 'prioridad debe ser alta, media o baja' });
    }
    if (!descripcion) return res.status(400).json({ error: 'La descripción es obligatoria' });
    if (descripcion.length > 2000) {
      return res.status(400).json({ error: 'La descripción no puede superar 2000 caracteres' });
    }
    if (!!equipo_id === !!elemento_id) {
      return res.status(400).json({ error: 'Indica un equipo (equipo_id) o un elemento de laboratorio (elemento_id), solo uno' });
    }
    if (equipo_id && !(await Equipo.findByPk(equipo_id))) {
      return res.status(400).json({ error: 'El equipo no existe' });
    }
    if (elemento_id && !(await ElementoLaboratorio.findByPk(elemento_id))) {
      return res.status(400).json({ error: 'El elemento de laboratorio no existe' });
    }

    const { valor: detalle, error } = limpiarDetalle(req.body.detalle, categoria, !!equipo_id);
    if (error) return res.status(400).json({ error });

    const nuevo = await Reporte.create({
      autor_id: req.usuario.id,
      categoria,
      prioridad,
      descripcion,
      detalle,
      equipo_id: equipo_id || null,
      elemento_id: elemento_id || null,
    });
    res.status(201).json(await Reporte.findByPk(nuevo.id, { include: incluir() }));
  } catch (e) { manejarError(res, e); }
};

// GET /api/reportes?estado=&categoria=&laboratorio_id=&equipo_id=&elemento_id=&autor_id=
// Practicante/Coordinador ven todos; el Profesor solo los suyos.
exports.listar = async (req, res) => {
  try {
    const where = {};
    const { estado, categoria, equipo_id, elemento_id, autor_id, laboratorio_id } = req.query;

    if (estado) where.estado = estado;
    if (categoria) where.categoria = categoria;
    if (req.query.prioridad) where.prioridad = req.query.prioridad;
    if (equipo_id) where.equipo_id = equipo_id;
    if (elemento_id) where.elemento_id = elemento_id;

    if (esStaff(req)) {
      if (autor_id) where.autor_id = autor_id;
    } else {
      where.autor_id = req.usuario.id;
    }

    // Filtrar por laboratorio: equipos de sus mesas o elementos del laboratorio
    if (laboratorio_id) {
      const [equipos, elementos] = await Promise.all([
        Equipo.findAll({
          attributes: ['id'],
          include: [{ model: Mesa, as: 'mesa', attributes: [], where: { laboratorio_id } }],
        }),
        ElementoLaboratorio.findAll({ attributes: ['id'], where: { laboratorio_id } }),
      ]);
      where[Op.or] = [
        { equipo_id: { [Op.in]: equipos.map((x) => x.id) } },
        { elemento_id: { [Op.in]: elementos.map((x) => x.id) } },
      ];
    }

    const reportes = await Reporte.findAll({
      where, include: incluir(), order: [['created_at', 'DESC']], limit: 200,
    });
    res.json(reportes);
  } catch (e) { manejarError(res, e); }
};

// GET /api/reportes/:id
exports.detalle = async (req, res) => {
  try {
    const reporte = await Reporte.findByPk(req.params.id, { include: incluir() });
    if (!reporte) return res.status(404).json({ error: 'Reporte no encontrado' });
    if (!esStaff(req) && reporte.autor_id !== req.usuario.id) {
      return res.status(403).json({ error: 'No tienes permiso para ver este reporte' });
    }
    res.json(reporte);
  } catch (e) { manejarError(res, e); }
};

// PATCH /api/reportes/:id/estado   body: { estado }   (Practicante/Coordinador)
exports.cambiarEstado = async (req, res) => {
  try {
    const { estado } = req.body;
    if (!ESTADOS.includes(estado)) {
      return res.status(400).json({ error: 'estado debe ser sin_atender, en_proceso o atendido' });
    }
    const reporte = await Reporte.findByPk(req.params.id);
    if (!reporte) return res.status(404).json({ error: 'Reporte no encontrado' });

    const cambios = { estado };
    if (estado === 'sin_atender') {
      cambios.atendido_por = null;
      cambios.atendido_at = null;
    } else {
      cambios.atendido_por = req.usuario.id;
      cambios.atendido_at = estado === 'atendido' ? new Date() : null;
    }
    await reporte.update(cambios);
    res.json(await Reporte.findByPk(reporte.id, { include: incluir() }));
  } catch (e) { manejarError(res, e); }
};

// PUT /api/reportes/:id/respuesta   body: { respuesta }   (Practicante/Coordinador)
// Una respuesta nueva sobrescribe la anterior.
exports.responder = async (req, res) => {
  try {
    const respuesta = (req.body.respuesta || '').trim();
    if (!respuesta) return res.status(400).json({ error: 'La respuesta es obligatoria' });
    if (respuesta.length > 500) return res.status(400).json({ error: 'La respuesta no puede superar 500 caracteres' });
    const reporte = await Reporte.findByPk(req.params.id);
    if (!reporte) return res.status(404).json({ error: 'Reporte no encontrado' });
    await reporte.update({ respuesta, respondido_por: req.usuario.id, respondido_at: new Date() });
    res.json(await Reporte.findByPk(reporte.id, { include: incluir() }));
  } catch (e) { manejarError(res, e); }
};

// DELETE /api/reportes/:id   (Practicante/Coordinador)
exports.eliminar = async (req, res) => {
  try {
    const reporte = await Reporte.findByPk(req.params.id);
    if (!reporte) return res.status(404).json({ error: 'Reporte no encontrado' });
    await reporte.destroy();
    res.json({ ok: true });
  } catch (e) { manejarError(res, e); }
};
