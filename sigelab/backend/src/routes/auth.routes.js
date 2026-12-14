const router = require('express').Router();
const { verificarToken } = require('../middlewares/auth');
const ctrl = require('../controllers/auth.controller');

router.post('/login', ctrl.login);
router.get('/me', verificarToken, ctrl.me);
router.put('/password', verificarToken, ctrl.cambiarPassword);

module.exports = router;
