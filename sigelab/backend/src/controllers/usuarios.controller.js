const bcrypt = require('bcryptjs');
const { Usuario, Oficina } = require('../models');
const H = require('../utils/horarios');

const ROLES = ['profesor', 'practicante', 'coordinador'];
const JORNADAS = { practicante: ['manana_tarde', 'tarde_noche'], coordinador: ['todo_dia'] };
const HORAS = ['entrada_lv', 'salida_lv', 'entrada_sab', 'salida_sab'];

// Valida jornada y horario laboral; devuelve { error } o { datos } con las horas en HH:MM:SS
function validarJornada(rol, b) {
  const datos = {};
  if (rol === 'profesor') return { datos };
  if (b.jornada !== undefined) {
    if (!JORNADAS[rol].includes(b.jornada)) return { error: 'La jornada no corresponde al rol' };
    datos.jornada = b.jornada;
  }
  for (const k of HORAS) {
    if (b[k] === undefined) continue;
    const t = b[k] === null || b[k] === '' ? null : H.parseHora(b[k]);
    if (b[k] && !t) return { error: 'Las horas deben tener formato HH:MM' };
    datos[k] = t;
  }
  return { datos };
}

const manejarError = (res, e) => {
  if (e.name === 'SequelizeUniqueConstraintError') {
    return res.status(409).json({ error: 'Ya existe un usuario con ese correo' });
  }
  if (e.name === 'SequelizeValidationError') {
    return res.status(400).json({ error: e.errors.map((x) => x.message).join(', ') });
  }
  console.error(e);
  return res.status(500).json({ error: 'Error interno del servidor' });
};

// GET /api/usuarios?rol=practicante
exports.listar = async (req, res) => {
  try {
    const where = {};
    if (req.query.rol) where.rol = req.query.rol;
    const usuarios = await Usuario.findAll({ where, order: [['nombre', 'ASC']] });
    res.json(usuarios);
  } catch (e) { manejarError(res, e); }
};

// GET /api/usuarios/contacto   (cualquier rol) -> coordinador y practicantes activos, solo datos de contacto
exports.contacto = async (req, res) => {
  try {
    const lista = await Usuario.findAll({
      where: { rol: ['coordinador', 'practicante'], activo: true },
      attributes: ['id', 'nombre', 'correo', 'telefono', 'rol', 'jornada', 'entrada_lv', 'salida_lv', 'entrada_sab', 'salida_sab'],
      order: [['rol', 'ASC'], ['nombre', 'ASC']],   // coordinador primero
    });
    res.json(lista);
  } catch (e) { manejarError(res, e); }
};

// POST /api/usuarios
exports.crear = async (req, res) => {
  try {
    const { nombre, correo, telefono, rol, password } = req.body;
    if (!nombre || !correo || !rol || !password) {
      return res.status(400).json({ error: 'nombre, correo, rol y password son obligatorios' });
    }
    if (!ROLES.includes(rol)) return res.status(400).json({ error: 'Rol no válido' });
    if (password.length < 8) {
      return res.status(400).json({ error: 'La contraseña debe tener al menos 8 caracteres' });
    }

    const j = validarJornada(rol, req.body);
    if (j.error) return res.status(400).json({ error: j.error });

    const password_hash = await bcrypt.hash(password, 10);
    const nuevo = await Usuario.create({ nombre, correo, telefono, rol, password_hash, ...j.datos });
    res.status(201).json(await Usuario.findByPk(nuevo.id));
  } catch (e) { manejarError(res, e); }
};

// PUT /api/usuarios/:id   (password es opcional: solo se cambia si viene)
exports.actualizar = async (req, res) => {
  try {
    const usuario = await Usuario.findByPk(req.params.id);
    if (!usuario) return res.status(404).json({ error: 'Usuario no encontrado' });

    const { nombre, correo, telefono, rol, password, activo } = req.body;
    const esElMismo = usuario.id === req.usuario.id;

    if (rol && !ROLES.includes(rol)) return res.status(400).json({ error: 'Rol no válido' });
    if (esElMismo && ((rol && rol !== usuario.rol) || activo === false)) {
      return res.status(400).json({ error: 'No puedes cambiar tu propio rol ni desactivarte' });
    }
    if (password !== undefined && password.length < 8) {
      return res.status(400).json({ error: 'La contraseña debe tener al menos 8 caracteres' });
    }

    const j = validarJornada(rol || usuario.rol, req.body);
    if (j.error) return res.status(400).json({ error: j.error });

    const cambios = { nombre, correo, telefono, rol, activo, ...j.datos };
    Object.keys(cambios).forEach((k) => cambios[k] === undefined && delete cambios[k]);
    if (password) cambios.password_hash = await bcrypt.hash(password, 10);

    await usuario.update(cambios);
    res.json(await Usuario.findByPk(usuario.id));
  } catch (e) { manejarError(res, e); }
};

// DELETE /api/usuarios/:id   (si ya tiene reportes o préstamos no se puede borrar: se desactiva)
exports.eliminar = async (req, res) => {
  try {
    const usuario = await Usuario.findByPk(req.params.id);
    if (!usuario) return res.status(404).json({ error: 'Usuario no encontrado' });
    if (usuario.id === req.usuario.id) return res.status(400).json({ error: 'No puedes eliminar tu propia cuenta' });
    try {
      await usuario.destroy();
    } catch (e) {
      if (e.name === 'SequelizeForeignKeyConstraintError') {
        return res.status(409).json({ error: 'Esta cuenta ya tiene reportes o préstamos asociados; edítala y desmarca "Cuenta activa" para que no pueda ingresar' });
      }
      throw e;
    }
    res.json({ ok: true });
  } catch (e) { manejarError(res, e); }
};

// GET /api/usuarios/oficina   (cualquier rol)
exports.oficina = async (req, res) => {
  try {
    res.json((await Oficina.findByPk(1)) || {});
  } catch (e) { manejarError(res, e); }
};

// PUT /api/usuarios/oficina   (coordinador)
exports.guardarOficina = async (req, res) => {
  try {
    const d = {};
    for (const [k, max] of [['sede', 60], ['puerta', 80], ['bloque', 80], ['piso', 40], ['direccion', 200]]) {
      if (req.body[k] === undefined) continue;
      const v = String(req.body[k] || '').trim();
      if (v.length > max) return res.status(400).json({ error: `${k} admite máximo ${max} caracteres` });
      d[k] = v || null;
    }
    const [of] = await Oficina.findOrCreate({ where: { id: 1 }, defaults: d });
    await of.update(d);
    res.json(of);
  } catch (e) { manejarError(res, e); }
};
