const router = require('express').Router();
const { verificarToken, permitirRoles } = require('../middlewares/auth');
const ctrl = require('../controllers/reportes.controller');

router.use(verificarToken);

router.post('/', ctrl.crear);                                   // cualquier rol
router.get('/', ctrl.listar);                                   // staff: todos / profesor: los suyos
router.get('/:id', ctrl.detalle);
router.patch('/:id/estado', permitirRoles('practicante', 'coordinador'), ctrl.cambiarEstado);
router.put('/:id/respuesta', permitirRoles('practicante', 'coordinador'), ctrl.responder);
router.delete('/:id', permitirRoles('practicante', 'coordinador'), ctrl.eliminar);

module.exports = router;
