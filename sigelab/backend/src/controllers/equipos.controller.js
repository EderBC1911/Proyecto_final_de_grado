const { sequelize, Equipo, Mesa, Laboratorio, ProgramaInstalado, EquipoCuenta, Usuario } = require('../models');
const { pick, manejarError, contarReportes } = require('../utils/helpers');
const { renumerarLaboratorio, compactarMesa } = require('../utils/numeracion');
const { prefijoLab, codigosOcupados, codigoLibre } = require('../utils/codigos');

// Los campos de texto vacíos se guardan como NULL (la MAC es única: dos '' chocarían)
const vaciosANull = (d) => Object.fromEntries(Object.entries(d).map(([k, v]) => [k, v === '' ? null : v]));

const CAMPOS = [
  'nombre', 'codigo_unisb', 'mac_address', 'fecha_instalacion', 'mesa_id',
  'marca', 'sistema_operativo', 'procesador', 'ram', 'grafica', 'disco', 'tipo', 'capacidad',
  'estado_general', 'estado_pantalla', 'estado_raton', 'estado_teclado', 'estado_pc', 'estado_internet',
];

const ubicacion = () => ({
  model: Mesa, as: 'mesa', attributes: ['id', 'lado', 'numero', 'laboratorio_id'],
  include: [{ model: Laboratorio, as: 'laboratorio', attributes: ['id', 'nombre'] }],
});

// Listas que vienen del formulario: programas (textos o { nombre, version }) y cuentas (textos).
// Se limpian, se quitan repetidos y se devuelve null si no vinieron (= no tocar).
function listaTextos(v, max, etiqueta) {
  if (v === undefined) return { lista: null };
  if (!Array.isArray(v) || v.length > 200) return { error: `${etiqueta} debe ser una lista de hasta 200 elementos` };
  const vistos = new Set();
  const lista = [];
  for (const x of v) {
    const nombre = String(typeof x === 'object' && x ? x.nombre : x ?? '').trim();
    if (!nombre) continue;
    if (nombre.length > max) return { error: `Cada elemento de ${etiqueta} admite máximo ${max} caracteres` };
    const clave = nombre.toLowerCase();
    if (!vistos.has(clave)) { vistos.add(clave); lista.push(nombre); }
  }
  return { lista };
}

// Reemplaza los programas y las cuentas de un equipo por las listas indicadas (si vinieron)
async function guardarListas(equipoId, programas, cuentas, t) {
  if (programas) {
    await ProgramaInstalado.destroy({ where: { equipo_id: equipoId }, transaction: t });
    if (programas.length) await ProgramaInstalado.bulkCreate(programas.map((nombre) => ({ equipo_id: equipoId, nombre })), { transaction: t });
  }
  if (cuentas) {
    await EquipoCuenta.destroy({ where: { equipo_id: equipoId }, transaction: t });
    if (cuentas.length) await EquipoCuenta.bulkCreate(cuentas.map((nombre) => ({ equipo_id: equipoId, nombre })), { transaction: t });
  }
}

async function obtenerDetalle(id) {
  const equipo = await Equipo.findByPk(id, {
    include: [
      ubicacion(),
      { model: ProgramaInstalado, as: 'programas' },
      { model: EquipoCuenta, as: 'cuentas' },
      { model: Usuario, as: 'usuarios', attributes: ['id', 'nombre', 'correo', 'rol'], through: { attributes: [] } },
    ],
  });
  if (!equipo) return null;
  const conteo = await contarReportes('equipo_id', [equipo.id]);
  return { ...equipo.toJSON(), cantidad_reportes: conteo[equipo.id] || 0 };
}

// GET /api/equipos/opciones   -> valores ya usados en otros equipos, para elegirlos en vez de escribirlos
exports.opciones = async (req, res) => {
  try {
    const campos = ['marca', 'sistema_operativo', 'procesador', 'ram', 'grafica', 'disco', 'tipo', 'capacidad'];
    const filas = await Equipo.findAll({ attributes: campos, raw: true });
    const out = {};
    campos.forEach((c) => {
      const cuenta = new Map();
      filas.forEach((f) => { if (f[c]) cuenta.set(f[c], (cuenta.get(f[c]) || 0) + 1); });
      out[c] = [...cuenta.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([v]) => v);   // los más usados primero
    });
    const progs = await ProgramaInstalado.findAll({ attributes: ['nombre'], raw: true });
    const pc = new Map();
    progs.forEach((p) => pc.set(p.nombre, (pc.get(p.nombre) || 0) + 1));
    out.programas = [...pc.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([v]) => v);
    const cuentas = await EquipoCuenta.findAll({ attributes: ['nombre'], raw: true });
    const cc = new Map();
    cuentas.forEach((c) => cc.set(c.nombre, (cc.get(c.nombre) || 0) + 1));
    out.cuentas = [...cc.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([v]) => v);
    res.json(out);
  } catch (e) { manejarError(res, e); }
};

// GET /api/equipos?laboratorio_id=&mesa_id=&estado_general=
exports.listar = async (req, res) => {
  try {
    const where = {};
    if (req.query.mesa_id) where.mesa_id = req.query.mesa_id;
    if (req.query.estado_general) where.estado_general = req.query.estado_general;

    const mesa = ubicacion();
    if (req.query.laboratorio_id) mesa.where = { laboratorio_id: req.query.laboratorio_id };

    const equipos = await Equipo.findAll({ where, include: [mesa], order: [['nombre', 'ASC']] });
    const conteo = await contarReportes('equipo_id', equipos.map((e) => e.id));
    res.json(equipos.map((e) => ({ ...e.toJSON(), cantidad_reportes: conteo[e.id] || 0 })));
  } catch (e) { manejarError(res, e); }
};

// GET /api/equipos/:id
exports.detalle = async (req, res) => {
  try {
    const equipo = await obtenerDetalle(req.params.id);
    if (!equipo) return res.status(404).json({ error: 'Equipo no encontrado' });
    res.json(equipo);
  } catch (e) { manejarError(res, e); }
};

// POST /api/equipos   (solo mesa_id es obligatorio; si no mandas código o nombre se generan solos)
exports.crear = async (req, res) => {
  try {
    const datos = vaciosANull(pick(req.body, CAMPOS));
    const progs = listaTextos(req.body.programas, 100, 'programas');
    const ctas = listaTextos(req.body.cuentas, 80, 'cuentas');
    if (progs.error || ctas.error) return res.status(400).json({ error: progs.error || ctas.error });
    // En un laboratorio de portátiles basta con indicar laboratorio_id: se usa (o se crea) su "contenedor" de portátiles
    if (!datos.mesa_id && req.body.laboratorio_id) {
      const labPort = await Laboratorio.findByPk(req.body.laboratorio_id);
      if (!labPort) return res.status(400).json({ error: 'El laboratorio no existe' });
      if (labPort.tipo_equipos !== 'portatiles') return res.status(400).json({ error: 'Este laboratorio usa mesas: indica mesa_id' });
      const [contenedor] = await Mesa.findOrCreate({
        where: { laboratorio_id: labPort.id, lado: 'portatiles' }, defaults: { numero: 1 },
      });
      datos.mesa_id = contenedor.id;
    }
    if (!datos.mesa_id) return res.status(400).json({ error: 'mesa_id es obligatorio' });
    const mesa = await Mesa.findByPk(datos.mesa_id);
    if (!mesa) return res.status(400).json({ error: 'La mesa no existe' });
    const lab = await Laboratorio.findByPk(mesa.laboratorio_id);

    const nuevo = await sequelize.transaction(async (t) => {
      if (!datos.codigo_unisb) {
        const prefijo = prefijoLab(lab.nombre);
        datos.codigo_unisb = codigoLibre(await codigosOcupados(prefijo, t), prefijo, { profesor: 'PROF', portatiles: 'PT' }[mesa.lado] || 'PC');
      }
      if (!datos.nombre) datos.nombre = datos.codigo_unisb;
      const ultima = await Equipo.max('posicion', { where: { mesa_id: datos.mesa_id }, transaction: t });
      const creado = await Equipo.create({ ...datos, posicion: (Number(ultima) || 0) + 1 }, { transaction: t });   // el trigger valida el máximo de 4 por mesa
      await guardarListas(creado.id, progs.lista, ctas.lista, t);
      await renumerarLaboratorio(mesa.laboratorio_id, t);
      return creado;
    });
    res.status(201).json(await obtenerDetalle(nuevo.id));
  } catch (e) { manejarError(res, e); }
};

// PUT /api/equipos/:id
exports.actualizar = async (req, res) => {
  try {
    const equipo = await Equipo.findByPk(req.params.id);
    if (!equipo) return res.status(404).json({ error: 'Equipo no encontrado' });

    const datos = vaciosANull(pick(req.body, CAMPOS));
    const progs = listaTextos(req.body.programas, 100, 'programas');
    const ctas = listaTextos(req.body.cuentas, 80, 'cuentas');
    if (progs.error || ctas.error) return res.status(400).json({ error: progs.error || ctas.error });
    ['codigo_unisb', 'nombre'].forEach((c) => { if (datos[c] === null) delete datos[c]; });   // obligatorios: vacío = no cambiar
    if (datos.mesa_id && !(await Mesa.findByPk(datos.mesa_id))) {
      return res.status(400).json({ error: 'La mesa no existe' });
    }
    await sequelize.transaction(async (t) => {
      const mesaAntes = equipo.mesa_id;
      if (datos.mesa_id && datos.mesa_id !== mesaAntes) {
        const ultima = await Equipo.max('posicion', { where: { mesa_id: datos.mesa_id }, transaction: t });
        datos.posicion = (Number(ultima) || 0) + 1;
      }
      await equipo.update(datos, { transaction: t });
      await guardarListas(equipo.id, progs.lista, ctas.lista, t);
      if (datos.codigo_unisb) {   // en portátiles la etiqueta es el código
        const m = await Mesa.findByPk(equipo.mesa_id, { transaction: t });
        await renumerarLaboratorio(m.laboratorio_id, t);
      }
      if (datos.mesa_id && datos.mesa_id !== mesaAntes) {
        await compactarMesa(mesaAntes, t);
        const mesa = await Mesa.findByPk(datos.mesa_id, { transaction: t });
        await renumerarLaboratorio(mesa.laboratorio_id, t);
      }
    });
    res.json(await obtenerDetalle(equipo.id));
  } catch (e) { manejarError(res, e); }
};

// DELETE /api/equipos/:id
exports.eliminar = async (req, res) => {
  try {
    const equipo = await Equipo.findByPk(req.params.id);
    if (!equipo) return res.status(404).json({ error: 'Equipo no encontrado' });
    const mesa = await Mesa.findByPk(equipo.mesa_id);
    await sequelize.transaction(async (t) => {
      await equipo.destroy({ transaction: t });   // si tiene reportes o préstamos, MySQL lo impide (409)
      await compactarMesa(mesa.id, t);
      await renumerarLaboratorio(mesa.laboratorio_id, t);
    });
    res.json({ ok: true });
  } catch (e) { manejarError(res, e); }
};

// POST /api/equipos/:id/programas   body: { nombre, version? }
exports.agregarPrograma = async (req, res) => {
  try {
    const equipo = await Equipo.findByPk(req.params.id);
    if (!equipo) return res.status(404).json({ error: 'Equipo no encontrado' });
    const { nombre, version } = req.body;
    if (!nombre) return res.status(400).json({ error: 'El nombre del programa es obligatorio' });
    res.status(201).json(await ProgramaInstalado.create({ equipo_id: equipo.id, nombre, version }));
  } catch (e) { manejarError(res, e); }
};

// DELETE /api/equipos/:id/programas/:programaId
exports.eliminarPrograma = async (req, res) => {
  try {
    const borrados = await ProgramaInstalado.destroy({
      where: { id: req.params.programaId, equipo_id: req.params.id },
    });
    if (!borrados) return res.status(404).json({ error: 'Programa no encontrado en ese equipo' });
    res.json({ ok: true });
  } catch (e) { manejarError(res, e); }
};

// PUT /api/equipos/:id/usuarios   body: { usuarios: [1, 2, 3] }  (reemplaza la lista completa)
exports.asignarUsuarios = async (req, res) => {
  try {
    const equipo = await Equipo.findByPk(req.params.id);
    if (!equipo) return res.status(404).json({ error: 'Equipo no encontrado' });

    const ids = req.body.usuarios;
    if (!Array.isArray(ids)) return res.status(400).json({ error: 'usuarios debe ser una lista de ids' });

    const unicos = [...new Set(ids)];
    const encontrados = unicos.length ? await Usuario.findAll({ where: { id: unicos } }) : [];
    if (encontrados.length !== unicos.length) {
      return res.status(400).json({ error: 'Alguno de los usuarios no existe' });
    }
    await equipo.setUsuarios(encontrados);
    res.json(await obtenerDetalle(equipo.id));
  } catch (e) { manejarError(res, e); }
};
