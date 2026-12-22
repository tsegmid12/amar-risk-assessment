const router = require('express').Router();
const controller = require('../controllers/authController');

router.post('/login', controller.login);
router.post('/register', controller.register);
router.put("/verify-email", controller.verifyEmail);
router.put('/reset-password', controller.resetPassword);
router.post('/forgot-password', controller.forgotPassword);
router.put('/verify-reset-password-code', controller.verifyResetCode);

module.exports = router;
