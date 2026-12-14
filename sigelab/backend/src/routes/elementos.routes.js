const router = require('express').Router();
const { verificarToken, permitirRoles } = require('../middlewares/auth');
const ctrl = require('../controllers/elementos.controller');

const editar = permitirRoles('practicante', 'coordinador');

router.use(verificarToken);

router.get('/', ctrl.listar);
router.get('/:id', ctrl.detalle);
router.post('/', editar, ctrl.crear);
router.put('/:id', editar, ctrl.actualizar);
router.delete('/:id', editar, ctrl.eliminar);

module.exports = router;
