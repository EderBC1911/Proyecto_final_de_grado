const router = require('express').Router();
const { verificarToken, permitirRoles } = require('../middlewares/auth');
const ctrl = require('../controllers/mesas.controller');

router.use(verificarToken, permitirRoles('practicante', 'coordinador'));

router.post('/', ctrl.crear);
router.put('/:id', ctrl.actualizar);
router.delete('/:id', ctrl.eliminar);

module.exports = router;
