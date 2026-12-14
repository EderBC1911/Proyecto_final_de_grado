const router = require('express').Router();
const { verificarToken, permitirRoles } = require('../middlewares/auth');
const ctrl = require('../controllers/laboratorios.controller');

router.use(verificarToken);

router.get('/', ctrl.listar);
router.get('/:id', ctrl.detalle);
router.post('/', permitirRoles('coordinador'), ctrl.crear);
router.put('/:id', permitirRoles('coordinador'), ctrl.actualizar);
router.patch('/:id/estado', permitirRoles('practicante', 'coordinador'), ctrl.cambiarEstado);
router.post('/:id/configurar', permitirRoles('practicante', 'coordinador'), ctrl.configurar);
router.put('/:id/distribucion', permitirRoles('practicante', 'coordinador'), ctrl.guardarDistribucion);

module.exports = router;
