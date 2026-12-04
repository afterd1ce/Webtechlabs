const { Router } = require('express');
const ctrl = require('../controllers/auth');
const router = Router();

router.post('/signup', ctrl.signup);
router.post('/login', ctrl.login);

module.exports = router;
