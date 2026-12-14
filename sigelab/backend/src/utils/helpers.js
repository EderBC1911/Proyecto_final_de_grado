const { fn } = require('sequelize');
const { Reporte } = require('../models');

// Deja pasar solo los campos permitidos (evita que el cliente escriba columnas que no debe)
function pick(obj = {}, campos = []) {
  const limpio = {};
  campos.forEach((c) => { if (obj[c] !== undefined) limpio[c] = obj[c]; });
  return limpio;
}

// Traduce errores de Sequelize/MySQL a respuestas claras
function manejarError(res, e) {
  if (e.name === 'SequelizeUniqueConstraintError') {
    const campo = e.errors && e.errors[0] ? e.errors[0].path : 'un campo único';
    return res.status(409).json({ error: `Ya existe un registro con ese valor en "${campo}"` });
  }
  if (e.name === 'SequelizeValidationError') {
    return res.status(400).json({ error: e.errors.map((x) => x.message).join(', ') });
  }
  if (e.name === 'SequelizeForeignKeyConstraintError') {
    const errno = e.parent && e.parent.errno;
    if (errno === 1451) {
      return res.status(409).json({ error: 'No se puede eliminar: tiene registros asociados (reportes, préstamos, etc.)' });
    }
    return res.status(400).json({ error: 'Se hace referencia a un registro que no existe' });
  }
  // Errores lanzados por los triggers de MySQL (SIGNAL SQLSTATE '45000'): límites de negocio
  if (e.parent && e.parent.sqlState === '45000') {
    return res.status(409).json({ error: e.parent.sqlMessage });
  }
  // Violación de un CHECK de la base de datos
  if (e.parent && e.parent.errno === 3819) {
    return res.status(400).json({ error: 'Los datos no cumplen una regla de validación' });
  }
  console.error(e);
  return res.status(500).json({ error: 'Error interno del servidor' });
}

// Devuelve { idDelObjetivo: cantidadDeReportes } para equipos o elementos
// campo = 'equipo_id' | 'elemento_id'
async function contarReportes(campo, ids) {
  if (!ids.length) return {};
  const filas = await Reporte.findAll({
    attributes: [campo, [fn('COUNT', '*'), 'total']],
    where: { [campo]: ids },
    group: [campo],
    raw: true,
  });
  return Object.fromEntries(filas.map((f) => [f[campo], Number(f.total)]));
}

module.exports = { pick, manejarError, contarReportes };
