const { ElementoLaboratorio, Laboratorio } = require('../models');
const { pick, manejarError, contarReportes } = require('../utils/helpers');
const { prefijoLab, codigosOcupados, codigoLibre, SIGLA, NOMBRE } = require('../utils/codigos');

const vaciosANull = (d) => Object.fromEntries(Object.entries(d).map(([k, v]) => [k, v === '' ? null : v]));

const CAMPOS = [
  'nombre', 'codigo_unisb', 'tipo', 'fecha_instalacion',
  'laboratorio_id', 'zona', 'marca', 'descripcion_corta', 'estado_general',
];

const incluirLab = { model: Laboratorio, as: 'laboratorio', attributes: ['id', 'nombre'] };

async function conConteo(elementos) {
  const lista = Array.isArray(elementos) ? elementos : [elementos];
  const conteo = await contarReportes('elemento_id', lista.map((e) => e.id));
  const salida = lista.map((e) => ({ ...e.toJSON(), cantidad_reportes: conteo[e.id] || 0 }));
  return Array.isArray(elementos) ? salida : salida[0];
}

// GET /api/elementos?laboratorio_id=&tipo=
exports.listar = async (req, res) => {
  try {
    const where = {};
    if (req.query.laboratorio_id) where.laboratorio_id = req.query.laboratorio_id;
    if (req.query.tipo) where.tipo = req.query.tipo;
    const elementos = await ElementoLaboratorio.findAll({ where, include: [incluirLab], order: [['nombre', 'ASC']] });
    res.json(await conConteo(elementos));
  } catch (e) { manejarError(res, e); }
};

// GET /api/elementos/:id
exports.detalle = async (req, res) => {
  try {
    const el = await ElementoLaboratorio.findByPk(req.params.id, { include: [incluirLab] });
    if (!el) return res.status(404).json({ error: 'Elemento no encontrado' });
    res.json(await conConteo(el));
  } catch (e) { manejarError(res, e); }
};

// POST /api/elementos   (obligatorios: tipo y laboratorio_id; nombre y código se generan si no los mandas)
// El trigger valida máx. 2 por tipo en cada laboratorio; las luces no tienen límite.
exports.crear = async (req, res) => {
  try {
    const datos = vaciosANull(pick(req.body, CAMPOS));
    if (!datos.tipo || !datos.laboratorio_id) {
      return res.status(400).json({ error: 'tipo y laboratorio_id son obligatorios' });
    }
    const lab = await Laboratorio.findByPk(datos.laboratorio_id);
    if (!lab) return res.status(400).json({ error: 'El laboratorio no existe' });
    if (!NOMBRE[datos.tipo]) return res.status(400).json({ error: 'Tipo de elemento no válido' });

    if (!datos.codigo_unisb) {
      const prefijo = prefijoLab(lab.nombre);
      datos.codigo_unisb = codigoLibre(await codigosOcupados(prefijo), prefijo, SIGLA[datos.tipo], 1);
    }
    if (!datos.nombre) {
      const hay = await ElementoLaboratorio.count({ where: { laboratorio_id: lab.id, tipo: datos.tipo } });
      datos.nombre = datos.tipo === 'luz' ? (hay ? `Luces ${hay + 1}` : 'Luces') : `${NOMBRE[datos.tipo]} ${hay + 1}`;
    }
    const nuevo = await ElementoLaboratorio.create(datos);
    const el = await ElementoLaboratorio.findByPk(nuevo.id, { include: [incluirLab] });
    res.status(201).json(await conConteo(el));
  } catch (e) { manejarError(res, e); }
};

// PUT /api/elementos/:id
exports.actualizar = async (req, res) => {
  try {
    const el = await ElementoLaboratorio.findByPk(req.params.id);
    if (!el) return res.status(404).json({ error: 'Elemento no encontrado' });
    const datos = vaciosANull(pick(req.body, CAMPOS));
    ['codigo_unisb', 'nombre'].forEach((c) => { if (datos[c] === null) delete datos[c]; });   // obligatorios: vacío = no cambiar
    if (datos.laboratorio_id && !(await Laboratorio.findByPk(datos.laboratorio_id))) {
      return res.status(400).json({ error: 'El laboratorio no existe' });
    }
    await el.update(datos);
    const actualizado = await ElementoLaboratorio.findByPk(el.id, { include: [incluirLab] });
    res.json(await conConteo(actualizado));
  } catch (e) { manejarError(res, e); }
};

// DELETE /api/elementos/:id
exports.eliminar = async (req, res) => {
  try {
    const el = await ElementoLaboratorio.findByPk(req.params.id);
    if (!el) return res.status(404).json({ error: 'Elemento no encontrado' });
    await el.destroy();
    res.json({ ok: true });
  } catch (e) { manejarError(res, e); }
};
