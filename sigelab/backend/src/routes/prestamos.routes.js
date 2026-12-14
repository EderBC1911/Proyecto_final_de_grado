const router = require('express').Router();
const { verificarToken, permitirRoles } = require('../middlewares/auth');
const ctrl = require('../controllers/prestamos.controller');

const staff = permitirRoles('practicante', 'coordinador');

router.use(verificarToken);

router.post('/', permitirRoles('profesor', 'coordinador'), ctrl.crear);   // lo solicita el Profesor; el Coordinador también puede crearlo (a su nombre o de un profesor)
router.get('/disponibilidad', ctrl.disponibilidad);
router.get('/', ctrl.listar);
router.get('/:id', ctrl.detalle);
router.patch('/:id/estado', staff, ctrl.cambiarEstado);
router.patch('/:id/cancelar', ctrl.cancelar);   // el staff cualquiera; el profesor, solo el suyo y pendiente
router.delete('/:id', staff, ctrl.eliminar);

module.exports = router;
