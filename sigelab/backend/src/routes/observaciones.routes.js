const router = require('express').Router();
const { verificarToken, permitirRoles } = require('../middlewares/auth');
const ctrl = require('../controllers/observaciones.controller');

router.use(verificarToken);

router.post('/', ctrl.crear);                                   // cualquier rol
router.get('/', ctrl.listar);
router.put('/:id/respuesta', permitirRoles('practicante', 'coordinador'), ctrl.responder);
router.delete('/:id', permitirRoles('practicante', 'coordinador'), ctrl.eliminar);

module.exports = router;
