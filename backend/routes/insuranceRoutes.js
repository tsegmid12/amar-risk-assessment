const router = require('express').Router();
const controller = require('../controllers/insuranceController');
const verifyToken = require('../middleware/verifyToken');

router.post('/insurance-products', verifyToken, controller.createProduct);
router.post('/recomendations', controller.createRecommendation);
router.get('/insurance-products', controller.listProducts);
router.put('/insurance-products/:id', controller.updateProduct);
router.get('/products/:id', controller.getProduct);
router.delete('/products/:id', controller.deleteProduct);

module.exports = router;
