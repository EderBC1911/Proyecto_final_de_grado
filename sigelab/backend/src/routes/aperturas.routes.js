const router = require('express').Router();
const { verificarToken, permitirRoles } = require('../middlewares/auth');
const ctrl = require('../controllers/aperturas.controller');

router.use(verificarToken);

router.post('/', permitirRoles('profesor'), ctrl.crear);
router.get('/', ctrl.listar);
router.patch('/:id/atender', permitirRoles('practicante', 'coordinador'), ctrl.atender);
router.patch('/:id/cancelar', ctrl.cancelar);

module.exports = router;
