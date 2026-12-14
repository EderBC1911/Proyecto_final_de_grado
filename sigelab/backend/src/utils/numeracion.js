const { Mesa, Equipo } = require('../models');

const ORDEN_LADO = { izquierda: 0, derecha: 1 };

// Etiquetas por POSICIÓN: PC-01, PC-02... mesas izquierdas (1,2,3...), luego derechas (1,2,3...),
// y dentro de cada mesa por posición. El escritorio del profesor es PC-Prof.
// Si un PC se mueve al lugar 5, pasa a ser PC-05 y los demás se corren solos.
async function renumerarLaboratorio(labId, transaction) {
  const mesas = await Mesa.findAll({
    where: { laboratorio_id: labId },
    include: [{ model: Equipo, as: 'equipos', attributes: ['id', 'posicion', 'etiqueta', 'codigo_unisb'] }],
    transaction,
  });

  const normales = mesas
    .filter((m) => m.lado === 'izquierda' || m.lado === 'derecha')
    .sort((a, b) => ORDEN_LADO[a.lado] - ORDEN_LADO[b.lado] || a.numero - b.numero);

  const cambios = [];
  let n = 0;
  for (const mesa of normales) {
    const equipos = [...mesa.equipos].sort((a, b) => a.posicion - b.posicion || a.id - b.id);
    for (const eq of equipos) {
      n += 1;
      cambios.push([eq, `PC-${String(n).padStart(2, '0')}`]);
    }
  }
  for (const mesa of mesas.filter((m) => m.lado === 'portatiles')) {
    const equipos = [...mesa.equipos].sort((a, b) => a.posicion - b.posicion || a.id - b.id);
    equipos.forEach((eq) => cambios.push([eq, eq.codigo_unisb]));   // portátiles: la etiqueta es su código
  }
  for (const mesa of mesas.filter((m) => m.lado === 'profesor')) {
    const equipos = [...mesa.equipos].sort((a, b) => a.posicion - b.posicion || a.id - b.id);
    equipos.forEach((eq, i) => cambios.push([eq, i === 0 ? 'PC-Prof' : `PC-Prof ${i + 1}`]));
  }

  for (const [eq, etiqueta] of cambios) {
    if (eq.etiqueta !== etiqueta) await Equipo.update({ etiqueta }, { where: { id: eq.id }, transaction });
  }
}

// Deja las posiciones de una mesa como 1, 2, 3... sin huecos
async function compactarMesa(mesaId, transaction) {
  const equipos = await Equipo.findAll({ where: { mesa_id: mesaId }, attributes: ['id', 'posicion'], transaction });
  equipos.sort((a, b) => a.posicion - b.posicion || a.id - b.id);
  for (const [i, eq] of equipos.entries()) {
    if (eq.posicion !== i + 1) await Equipo.update({ posicion: i + 1 }, { where: { id: eq.id }, transaction });
  }
}

module.exports = { renumerarLaboratorio, compactarMesa };
