const { Mesa, Laboratorio, Equipo } = require('../models');
const { manejarError } = require('../utils/helpers');
const { renumerarLaboratorio } = require('../utils/numeracion');

const LADOS = ['izquierda', 'derecha', 'profesor'];

// POST /api/mesas   body: { laboratorio_id, lado?, numero? }
// Si no mandas lado, es "izquierda". Si no mandas número, toma el siguiente de ese lado.
exports.crear = async (req, res) => {
  try {
    const { laboratorio_id } = req.body;
    const lado = req.body.lado || 'izquierda';
    if (!laboratorio_id) return res.status(400).json({ error: 'laboratorio_id es obligatorio' });
    if (!LADOS.includes(lado)) return res.status(400).json({ error: 'lado debe ser izquierda, derecha o profesor' });
    if (!(await Laboratorio.findByPk(laboratorio_id))) {
      return res.status(400).json({ error: 'El laboratorio no existe' });
    }

    let { numero } = req.body;
    if (!numero) {
      const maximo = await Mesa.max('numero', { where: { laboratorio_id, lado } });
      numero = (Number(maximo) || 0) + 1;
    }
    res.status(201).json(await Mesa.create({ laboratorio_id, lado, numero }));
  } catch (e) { manejarError(res, e); }
};

// PUT /api/mesas/:id   body: { lado?, numero? }
exports.actualizar = async (req, res) => {
  try {
    const mesa = await Mesa.findByPk(req.params.id);
    if (!mesa) return res.status(404).json({ error: 'Mesa no encontrada' });

    const { lado, numero } = req.body;
    if (lado !== undefined && !LADOS.includes(lado)) {
      return res.status(400).json({ error: 'lado debe ser izquierda, derecha o profesor' });
    }
    if (numero !== undefined && (!Number.isInteger(Number(numero)) || Number(numero) < 1)) {
      return res.status(400).json({ error: 'numero debe ser un entero mayor a 0' });
    }
    await mesa.update({
      ...(lado !== undefined && { lado }),
      ...(numero !== undefined && { numero: Number(numero) }),
    });
    await renumerarLaboratorio(mesa.laboratorio_id);
    res.json(mesa);
  } catch (e) { manejarError(res, e); }
};

// DELETE /api/mesas/:id   (solo si está vacía)
exports.eliminar = async (req, res) => {
  try {
    const mesa = await Mesa.findByPk(req.params.id);
    if (!mesa) return res.status(404).json({ error: 'Mesa no encontrada' });

    const equipos = await Equipo.count({ where: { mesa_id: mesa.id } });
    if (equipos > 0) {
      return res.status(409).json({ error: 'La mesa tiene equipos: muévelos o elimínalos primero' });
    }
    await mesa.destroy();
    await renumerarLaboratorio(mesa.laboratorio_id);
    res.json({ ok: true });
  } catch (e) { manejarError(res, e); }
};
