const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { Usuario } = require('../models');

exports.login = async (req, res) => {
  try {
    const { correo, password } = req.body;
    if (!correo || !password) {
      return res.status(400).json({ error: 'Correo y contraseña son obligatorios' });
    }

    const usuario = await Usuario.scope('conPassword').findOne({ where: { correo } });
    const valido = usuario && usuario.activo &&
      (await bcrypt.compare(password, usuario.password_hash));

    // Mismo mensaje para todos los casos: no revela si el correo existe
    if (!valido) return res.status(401).json({ error: 'Credenciales incorrectas' });

    const token = jwt.sign(
      { id: usuario.id, rol: usuario.rol, nombre: usuario.nombre },
      process.env.JWT_SECRET,
      { expiresIn: '8h' }
    );

    res.json({
      token,
      usuario: { id: usuario.id, nombre: usuario.nombre, correo: usuario.correo, rol: usuario.rol },
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

exports.me = async (req, res) => {
  try {
    const usuario = await Usuario.findByPk(req.usuario.id);
    if (!usuario || !usuario.activo) {
      return res.status(401).json({ error: 'Usuario no disponible' });
    }
    res.json(usuario);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

// PUT /api/auth/password   { actual, nueva }  -> cada usuario cambia su propia contraseña
exports.cambiarPassword = async (req, res) => {
  try {
    const { actual, nueva } = req.body;
    if (!actual || !nueva) return res.status(400).json({ error: 'Escribe tu contraseña actual y la nueva' });
    if (String(nueva).length < 8) return res.status(400).json({ error: 'La nueva contraseña debe tener al menos 8 caracteres' });
    if (nueva === actual) return res.status(400).json({ error: 'La nueva contraseña debe ser diferente a la actual' });

    const usuario = await Usuario.scope('conPassword').findByPk(req.usuario.id);
    if (!usuario || !usuario.activo) return res.status(401).json({ error: 'Usuario no disponible' });
    if (!(await bcrypt.compare(actual, usuario.password_hash))) {
      return res.status(400).json({ error: 'La contraseña actual no es correcta' });
    }
    await usuario.update({ password_hash: await bcrypt.hash(nueva, 10) });
    res.json({ ok: true });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};
