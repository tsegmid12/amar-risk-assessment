const router = require('express').Router();
const controller = require('../controllers/additionalServiceController');
const verifyToken = require('../middleware/verifyToken');

router.post('/additional-services', verifyToken, controller.createService);
router.get('/additional-services', controller.listServices);
router.delete('/additional-services/:id', verifyToken, controller.deleteService);

module.exports = router;
