const router = require('express').Router();
const controller = require('../controllers/userController');
const verifyToken = require('../middleware/verifyToken');
const requireRole = require('../middleware/requireRole');

router.get('/users', verifyToken, requireRole('superadmin'), controller.listUsers);
router.put('/users/:id', verifyToken, requireRole('superadmin'), controller.updateUser);
router.delete('/users/:id', verifyToken, requireRole('superadmin'), controller.deleteUser);

module.exports = router;
