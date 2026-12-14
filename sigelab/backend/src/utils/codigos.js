const { Op } = require('sequelize');
const { Equipo, ElementoLaboratorio } = require('../models');

const PALABRAS_VACIAS = ['de', 'del', 'la', 'las', 'el', 'los', 'y', 'en'];
const SIGLA = { aire_acondicionado: 'AA', proyector: 'PY', luz: 'LZ', cortina_sol: 'CS', cortina_proyector: 'CP' };
const NOMBRE = {
  aire_acondicionado: 'Aire acondicionado', proyector: 'Proyector', luz: 'Luces',
  cortina_sol: 'Cortina de sol', cortina_proyector: 'Cortina de proyector',
};

// "Desarrollo de software A" -> "DSA"
function prefijoLab(nombre = '') {
  const limpio = nombre.normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase();
  const iniciales = limpio.split(/\s+/).filter((p) => p && !PALABRAS_VACIAS.includes(p.toLowerCase()))
    .map((p) => p[0]).join('');
  return iniciales.replace(/[^A-Z0-9]/g, '') || 'LAB';
}

// Conjunto con todos los códigos que ya empiezan con ese prefijo (equipos y elementos)
async function codigosOcupados(prefijo, transaction) {
  const where = { codigo_unisb: { [Op.like]: `${prefijo}-%` } };
  const [eq, el] = await Promise.all([
    Equipo.findAll({ where, attributes: ['codigo_unisb'], raw: true, transaction }),
    ElementoLaboratorio.findAll({ where, attributes: ['codigo_unisb'], raw: true, transaction }),
  ]);
  return new Set([...eq, ...el].map((x) => x.codigo_unisb));
}

// Devuelve el primer código libre: DSA-PC-01, DSA-PC-02... (y lo marca como usado)
function codigoLibre(ocupados, prefijo, parte, ancho = 2) {
  for (let n = 1; ; n += 1) {
    const c = `${prefijo}-${parte}-${String(n).padStart(ancho, '0')}`;
    if (!ocupados.has(c)) { ocupados.add(c); return c; }
  }
}

module.exports = { prefijoLab, codigosOcupados, codigoLibre, SIGLA, NOMBRE };
