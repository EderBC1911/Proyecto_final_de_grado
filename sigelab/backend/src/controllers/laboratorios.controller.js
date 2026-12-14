const { sequelize, Laboratorio, Mesa, Equipo, ElementoLaboratorio } = require('../models');
const { renumerarLaboratorio } = require('../utils/numeracion');
const { pick, manejarError, contarReportes } = require('../utils/helpers');
const { prefijoLab, codigosOcupados, codigoLibre, SIGLA, NOMBRE } = require('../utils/codigos');

// GET /api/laboratorios   (incluye total_equipos de cada laboratorio)
exports.listar = async (req, res) => {
  try {
    const [labs, mesas, equipos] = await Promise.all([
      Laboratorio.findAll({ order: [['nombre', 'ASC']] }),
      Mesa.findAll({ attributes: ['id', 'laboratorio_id'], raw: true }),
      Equipo.findAll({ attributes: ['mesa_id'], raw: true }),
    ]);
    const labDeMesa = Object.fromEntries(mesas.map((m) => [m.id, m.laboratorio_id]));
    const totales = {};
    equipos.forEach((e) => {
      const lab = labDeMesa[e.mesa_id];
      totales[lab] = (totales[lab] || 0) + 1;
    });
    res.json(labs.map((l) => ({ ...l.toJSON(), total_equipos: totales[l.id] || 0 })));
  } catch (e) { manejarError(res, e); }
};

// GET /api/laboratorios/:id
// Devuelve el "esquema" completo del laboratorio: mesas con sus equipos + elementos
exports.detalle = async (req, res) => {
  try {
    const lab = await Laboratorio.findByPk(req.params.id, {
      include: [
        {
          model: Mesa, as: 'mesas',
          include: [{
            model: Equipo, as: 'equipos',
            attributes: ['id', 'nombre', 'etiqueta', 'posicion', 'codigo_unisb', 'estado_general',
              'estado_pantalla', 'estado_raton', 'estado_teclado', 'estado_pc', 'estado_internet'],
          }],
        },
        { model: ElementoLaboratorio, as: 'elementos' },
      ],
      order: [[{ model: Mesa, as: 'mesas' }, 'lado', 'ASC'], [{ model: Mesa, as: 'mesas' }, 'numero', 'ASC'],
        [{ model: Mesa, as: 'mesas' }, { model: Equipo, as: 'equipos' }, 'posicion', 'ASC']],
    });
    if (!lab) return res.status(404).json({ error: 'Laboratorio no encontrado' });

    const json = lab.toJSON();
    const idsEquipos = json.mesas.flatMap((m) => m.equipos.map((e) => e.id));
    const idsElementos = json.elementos.map((el) => el.id);
    const [repEquipos, repElementos] = await Promise.all([
      contarReportes('equipo_id', idsEquipos),
      contarReportes('elemento_id', idsElementos),
    ]);

    json.mesas.forEach((m) => m.equipos.forEach((e) => { e.cantidad_reportes = repEquipos[e.id] || 0; }));
    json.elementos.forEach((el) => { el.cantidad_reportes = repElementos[el.id] || 0; });
    res.json(json);
  } catch (e) { manejarError(res, e); }
};

// POST /api/laboratorios   (solo Coordinador)
exports.crear = async (req, res) => {
  try {
    const datos = pick(req.body, ['nombre', 'piso', 'sede', 'descripcion', 'tipo_equipos']);
    if (!datos.nombre) return res.status(400).json({ error: 'El nombre es obligatorio' });
    res.status(201).json(await Laboratorio.create(datos));
  } catch (e) { manejarError(res, e); }
};

// PUT /api/laboratorios/:id   (solo Coordinador)
exports.actualizar = async (req, res) => {
  try {
    const lab = await Laboratorio.findByPk(req.params.id);
    if (!lab) return res.status(404).json({ error: 'Laboratorio no encontrado' });
    await lab.update(pick(req.body, ['nombre', 'piso', 'sede', 'descripcion', 'tipo_equipos']));
    res.json(lab);
  } catch (e) { manejarError(res, e); }
};

const ESTADOS_LAB = ['habilitado', 'no_habilitado', 'limpieza', 'mantenimiento'];

// PATCH /api/laboratorios/:id/estado   (Practicante/Coordinador)   body: { estado_general }
exports.cambiarEstado = async (req, res) => {
  try {
    const { estado_general } = req.body;
    if (!ESTADOS_LAB.includes(estado_general)) {
      return res.status(400).json({ error: `estado_general debe ser uno de: ${ESTADOS_LAB.join(', ')}` });
    }
    const lab = await Laboratorio.findByPk(req.params.id);
    if (!lab) return res.status(404).json({ error: 'Laboratorio no encontrado' });
    await lab.update({ estado_general });
    res.json(lab);
  } catch (e) { manejarError(res, e); }
};

const ZONAS = ['arriba_izquierda', 'arriba_centro', 'arriba_derecha', 'centro',
  'abajo_izquierda', 'abajo_centro', 'abajo_derecha'];
const MAX_POR_MESA = 4;

// PUT /api/laboratorios/:id/distribucion   (Practicante/Coordinador)
// body: {
//   movimientos: [ { tipo: 'equipo', id, mesa_id } | { tipo: 'elemento', id, zona } | { tipo: 'mesa', id, zona } ],
//   orden: { "<mesaId>": [equipoId, equipoId, ...] }     // orden final de los PCs de cada mesa
// }
// Todo se aplica junto (si algo falla no se guarda nada). Al final las etiquetas PC-01, PC-02...
// se recalculan solas según la posición de cada PC.
exports.guardarDistribucion = async (req, res) => {
  try {
    const labId = Number(req.params.id);
    const { movimientos = [], orden = {} } = req.body;
    if (!Array.isArray(movimientos) || movimientos.length > 500) {
      return res.status(400).json({ error: 'movimientos debe ser una lista de hasta 500 cambios' });
    }
    if (typeof orden !== 'object' || orden === null || Array.isArray(orden)) {
      return res.status(400).json({ error: 'orden no es válido' });
    }
    if (!movimientos.length && !Object.keys(orden).length) {
      return res.status(400).json({ error: 'No hay cambios para guardar' });
    }
    if (!(await Laboratorio.findByPk(labId))) {
      return res.status(404).json({ error: 'Laboratorio no encontrado' });
    }

    const [mesas, equipos, elementos] = await Promise.all([
      Mesa.findAll({ where: { laboratorio_id: labId }, attributes: ['id', 'lado'], raw: true }),
      Equipo.findAll({
        attributes: ['id'], raw: true,
        include: [{ model: Mesa, as: 'mesa', attributes: [], where: { laboratorio_id: labId } }],
      }),
      ElementoLaboratorio.findAll({ where: { laboratorio_id: labId }, attributes: ['id'], raw: true }),
    ]);
    const mesaPorId = new Map(mesas.map((m) => [m.id, m]));
    const idsEquipos = new Set(equipos.map((e) => e.id));
    const idsElementos = new Set(elementos.map((e) => e.id));

    for (const [i, mv] of movimientos.entries()) {
      const n = i + 1;
      if (mv && mv.tipo === 'equipo') {
        if (!idsEquipos.has(Number(mv.id))) return res.status(400).json({ error: `Cambio ${n}: el equipo no pertenece a este laboratorio` });
        if (!mesaPorId.has(Number(mv.mesa_id))) return res.status(400).json({ error: `Cambio ${n}: la mesa de destino no pertenece a este laboratorio` });
      } else if (mv && mv.tipo === 'elemento') {
        if (!idsElementos.has(Number(mv.id))) return res.status(400).json({ error: `Cambio ${n}: el elemento no pertenece a este laboratorio` });
        if (!ZONAS.includes(mv.zona)) return res.status(400).json({ error: `Cambio ${n}: zona no válida` });
      } else if (mv && mv.tipo === 'mesa') {
        const mesa = mesaPorId.get(Number(mv.id));
        if (!mesa) return res.status(400).json({ error: `Cambio ${n}: la mesa no pertenece a este laboratorio` });
        if (mesa.lado !== 'profesor') return res.status(400).json({ error: `Cambio ${n}: solo se puede mover el escritorio del profesor` });
        if (!ZONAS.includes(mv.zona)) return res.status(400).json({ error: `Cambio ${n}: zona no válida` });
      } else {
        return res.status(400).json({ error: `Cambio ${n}: tipo no válido` });
      }
    }
    for (const [mesaId, ids] of Object.entries(orden)) {
      if (!mesaPorId.has(Number(mesaId)) || !Array.isArray(ids) || ids.some((x) => !idsEquipos.has(Number(x)))) {
        return res.status(400).json({ error: 'El orden de los equipos no es válido' });
      }
      if (ids.length > MAX_POR_MESA) {
        return res.status(409).json({ error: `Una mesa no puede tener más de ${MAX_POR_MESA} computadores` });
      }
    }

    await sequelize.transaction(async (t) => {
      // Al correr PCs en cadena una mesa puede pasar de 4 por un instante: se apaga el tope
      // del trigger solo durante estos cambios y después se comprueba cada mesa.
      await sequelize.query('SET @sigelab_sin_tope = 1', { transaction: t });
      try {
        for (const mv of movimientos) {
          if (mv.tipo === 'equipo') await Equipo.update({ mesa_id: Number(mv.mesa_id) }, { where: { id: Number(mv.id) }, transaction: t });
          else if (mv.tipo === 'elemento') await ElementoLaboratorio.update({ zona: mv.zona }, { where: { id: Number(mv.id) }, transaction: t });
          else {
            await sequelize.query('UPDATE mesas SET zona = :zona WHERE id = :id AND laboratorio_id = :lab',
              { replacements: { zona: mv.zona, id: Number(mv.id), lab: labId }, transaction: t });
          }
        }
      } finally {
        await sequelize.query('SET @sigelab_sin_tope = NULL', { transaction: t });
      }
      const [llenas] = await sequelize.query(
        `SELECT m.id FROM mesas m JOIN equipos e ON e.mesa_id = m.id
         WHERE m.laboratorio_id = :lab AND m.lado <> 'portatiles' GROUP BY m.id HAVING COUNT(*) > ${MAX_POR_MESA}`,
        { replacements: { lab: labId }, transaction: t });
      if (llenas.length) throw Object.assign(new Error('mesa-llena'), { codigo: 'LLENA' });
      // El orden final dentro de cada mesa debe coincidir con los PCs que realmente quedaron en ella
      for (const [mesaId, ids] of Object.entries(orden)) {
        const reales = await Equipo.findAll({ where: { mesa_id: Number(mesaId) }, attributes: ['id'], raw: true, transaction: t });
        const a = ids.map(Number).sort((x, y) => x - y).join(',');
        const b = reales.map((e) => e.id).sort((x, y) => x - y).join(',');
        if (a !== b) throw Object.assign(new Error('orden-inconsistente'), { codigo: 'ORDEN' });
        for (const [i, id] of ids.entries()) {
          await Equipo.update({ posicion: i + 1 }, { where: { id: Number(id) }, transaction: t });
        }
      }
      await renumerarLaboratorio(labId, t);
    });
    // Se devuelve lo que quedó guardado para que la pantalla pueda comprobarlo
    const guardadas = await Mesa.findAll({ where: { laboratorio_id: labId, lado: 'profesor' }, attributes: ['id', 'zona'], raw: true });
    res.json({ ok: true, aplicados: movimientos.length, escritorios: guardadas });
  } catch (e) {
    if (e.codigo === 'LLENA') {
      return res.status(409).json({ error: `Una mesa no puede tener más de ${MAX_POR_MESA} computadores` });
    }
    if (e.codigo === 'ORDEN') {
      return res.status(409).json({ error: 'El laboratorio cambió mientras editabas. Recarga la página e inténtalo de nuevo.' });
    }
    manejarError(res, e);
  }
};

// POST /api/laboratorios/:id/configurar   (Practicante/Coordinador; solo si el laboratorio está vacío)
// body: { pcs, por_mesa (1-4), escritorio: true|false,
//         elementos: { aire_acondicionado, proyector, cortina_sol, cortina_proyector, luz } }
// Crea las mesas (mitad izquierda y mitad derecha), los PCs repartidos parejo, el escritorio del
// profesor con su PC y los elementos. Las etiquetas PC-01, PC-02... se asignan solas.
const LIMITE_ELEMENTO = { aire_acondicionado: 2, proyector: 2, cortina_sol: 2, cortina_proyector: 2, luz: 20 };

exports.configurar = async (req, res) => {
  try {
    const lab = await Laboratorio.findByPk(req.params.id);
    if (!lab) return res.status(404).json({ error: 'Laboratorio no encontrado' });

    const pcs = Number(req.body.pcs ?? 0);
    const portatiles = lab.tipo_equipos === 'portatiles';
    const porMesa = portatiles ? MAX_POR_MESA : Number(req.body.por_mesa ?? 3);
    const escritorio = Boolean(req.body.escritorio);
    const pedidos = req.body.elementos || {};
    if (!Number.isInteger(pcs) || pcs < 0 || pcs > 60) return res.status(400).json({ error: 'La cantidad de PCs debe ser un número entre 0 y 60' });
    if (!Number.isInteger(porMesa) || porMesa < 1 || porMesa > MAX_POR_MESA) return res.status(400).json({ error: `PCs por mesa debe estar entre 1 y ${MAX_POR_MESA}` });
    const cantidades = {};
    for (const [tipo, max] of Object.entries(LIMITE_ELEMENTO)) {
      const n = Number(pedidos[tipo] ?? 0);
      if (!Number.isInteger(n) || n < 0 || n > max) return res.status(400).json({ error: `${NOMBRE[tipo]}: indica un número entre 0 y ${max}` });
      cantidades[tipo] = n;
    }
    const totalElementos = Object.values(cantidades).reduce((a, b) => a + b, 0);
    if (!pcs && !escritorio && !totalElementos) return res.status(400).json({ error: 'Indica al menos un equipo o un componente' });

    const [mesasPrevias, elementosPrevios] = await Promise.all([
      Mesa.count({ where: { laboratorio_id: lab.id } }),
      ElementoLaboratorio.count({ where: { laboratorio_id: lab.id } }),
    ]);
    if (mesasPrevias || elementosPrevios) return res.status(409).json({ error: 'Este laboratorio ya tiene mesas o componentes' });

    const prefijo = prefijoLab(lab.nombre);
    await sequelize.transaction(async (t) => {
      const ocupados = await codigosOcupados(prefijo, t);
      if (portatiles) {
        // Portátiles: sin lugar fijo, van todos en un mismo grupo
        if (pcs) {
          const grupo = await Mesa.create({ laboratorio_id: lab.id, lado: 'portatiles', numero: 1 }, { transaction: t });
          for (let k = 0; k < pcs; k += 1) {
            const codigo = codigoLibre(ocupados, prefijo, 'PT');
            await Equipo.create({ nombre: codigo, codigo_unisb: codigo, mesa_id: grupo.id, posicion: k + 1 }, { transaction: t });
          }
        }
      }
      const nMesas = portatiles ? 0 : Math.ceil(pcs / porMesa);
      const izquierdas = Math.ceil(nMesas / 2);
      const plano = [];   // [{ lado, numero, cantidad }]
      for (let i = 0; i < nMesas; i += 1) {
        const lado = i < izquierdas ? 'izquierda' : 'derecha';
        plano.push({ lado, numero: lado === 'izquierda' ? i + 1 : i - izquierdas + 1 });
      }
      const base = nMesas ? Math.floor(pcs / nMesas) : 0;
      const extra = nMesas ? pcs % nMesas : 0;
      for (const [i, m] of plano.entries()) {
        const mesa = await Mesa.create({ laboratorio_id: lab.id, lado: m.lado, numero: m.numero }, { transaction: t });
        const cantidad = base + (i < extra ? 1 : 0);
        for (let k = 0; k < cantidad; k += 1) {
          const codigo = codigoLibre(ocupados, prefijo, 'PC');
          await Equipo.create({ nombre: codigo, codigo_unisb: codigo, mesa_id: mesa.id, posicion: k + 1 }, { transaction: t });
        }
      }
      if (escritorio) {
        const mesa = await Mesa.create({ laboratorio_id: lab.id, lado: 'profesor', numero: 1 }, { transaction: t });
        const codigo = codigoLibre(ocupados, prefijo, 'PROF');
        await Equipo.create({ nombre: codigo, codigo_unisb: codigo, mesa_id: mesa.id, posicion: 1 }, { transaction: t });
      }
      for (const [tipo, n] of Object.entries(cantidades)) {
        for (let k = 1; k <= n; k += 1) {
          const nombre = tipo === 'luz' ? (k === 1 ? 'Luces' : `Luces ${k}`) : `${NOMBRE[tipo]} ${k}`;
          await ElementoLaboratorio.create({
            laboratorio_id: lab.id, tipo, nombre, codigo_unisb: codigoLibre(ocupados, prefijo, SIGLA[tipo], 1),
          }, { transaction: t });
        }
      }
      await renumerarLaboratorio(lab.id, t);
    });
    res.status(201).json({ ok: true });
  } catch (e) { manejarError(res, e); }
};
