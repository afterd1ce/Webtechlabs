const { Router } = require('express');
const ctrl = require('../controllers/ideas');
const auth = require('../middleware/auth');
const router = Router();

router.use(auth);
router.get('/', ctrl.list);
router.get('/:id', ctrl.detail);
router.post('/', ctrl.create);
router.patch('/:id', ctrl.update);
router.delete('/:id', ctrl.remove);

module.exports = router;
