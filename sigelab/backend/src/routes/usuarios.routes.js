const router = require('express').Router();
const { verificarToken, permitirRoles } = require('../middlewares/auth');
const ctrl = require('../controllers/usuarios.controller');

// "Comunicarse con admins": cualquier usuario con sesión ve a quién escribirle
router.get('/contacto', verificarToken, ctrl.contacto);
router.get('/oficina', verificarToken, ctrl.oficina);

// Módulo "Credenciales": solo el Coordinador
router.use(verificarToken, permitirRoles('coordinador'));

router.put('/oficina', ctrl.guardarOficina);
router.get('/', ctrl.listar);
router.post('/', ctrl.crear);
router.put('/:id', ctrl.actualizar);
router.delete('/:id', ctrl.eliminar);

module.exports = router;
