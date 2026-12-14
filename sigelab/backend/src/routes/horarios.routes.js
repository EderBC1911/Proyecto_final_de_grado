const router = require('express').Router();
const { verificarToken, permitirRoles } = require('../middlewares/auth');
const ctrl = require('../controllers/horarios.controller');

const staff = permitirRoles('practicante', 'coordinador');

router.use(verificarToken);

router.get('/', ctrl.listar);                              // todos los roles consultan

// Estas rutas van antes de las que llevan /:id
router.get('/exportar', staff, ctrl.exportar);
router.get('/plantilla', staff, ctrl.plantilla);
router.post('/importar', staff, ...ctrl.importar);
router.post('/pdf/leer', staff, ...ctrl.leerPdf);   // lee el PDF y devuelve las clases (no guarda)
router.post('/lote', staff, ctrl.lote);             // guarda varias clases de una vez

router.post('/', staff, ctrl.crear);
router.put('/:id', staff, ctrl.actualizar);
router.delete('/:id', staff, ctrl.eliminar);

module.exports = router;
