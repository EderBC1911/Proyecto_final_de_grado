const router = require('express').Router();
const { verificarToken, permitirRoles } = require('../middlewares/auth');
const ctrl = require('../controllers/equipos.controller');

const editar = permitirRoles('practicante', 'coordinador');

router.use(verificarToken);

// Cualquier usuario autenticado puede consultar (el Profesor los necesita para reportes y préstamos)
router.get('/', ctrl.listar);
router.get('/opciones', editar, ctrl.opciones);   // antes de /:id
router.get('/:id', ctrl.detalle);

// Solo Practicante y Coordinador modifican ("Modificar laboratorio")
router.post('/', editar, ctrl.crear);
router.put('/:id', editar, ctrl.actualizar);
router.delete('/:id', editar, ctrl.eliminar);
router.post('/:id/programas', editar, ctrl.agregarPrograma);
router.delete('/:id/programas/:programaId', editar, ctrl.eliminarPrograma);
router.put('/:id/usuarios', editar, ctrl.asignarUsuarios);

module.exports = router;
