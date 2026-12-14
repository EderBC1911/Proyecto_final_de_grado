// Crea el primer Coordinador (el sistema no tiene registro público).
// Uso (desde la carpeta backend):
//   node src/scripts/crearCoordinador.js "Nombre Apellido" correo@ejemplo.com ContraseñaSegura123
require('dotenv').config();
const bcrypt = require('bcryptjs');
const { sequelize, Usuario } = require('../models');

(async () => {
  const [nombre, correo, password] = process.argv.slice(2);
  if (!nombre || !correo || !password) {
    console.log('Uso: node src/scripts/crearCoordinador.js "Nombre" correo contraseña');
    process.exit(1);
  }
  try {
    const password_hash = await bcrypt.hash(password, 10);
    const u = await Usuario.create({ nombre, correo, rol: 'coordinador', password_hash });
    console.log(`Coordinador creado con id ${u.id}`);
  } catch (e) {
    console.error('No se pudo crear:', e.message);
  } finally {
    await sequelize.close();
  }
})();
