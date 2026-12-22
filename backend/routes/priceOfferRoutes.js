const router = require('express').Router();
const controller = require('../controllers/priceOfferController');
const verifyToken = require('../middleware/verifyToken');

router.post('/price-offers', verifyToken, controller.createOffer);
router.get('/all-price-offers', verifyToken, controller.listOffers);
router.get('/priceOffers/:id', verifyToken, controller.getOffer);
router.put('/priceOffers/:id', verifyToken, controller.updateOffer);
router.delete('/priceOffers/:id', verifyToken, controller.deleteOffer);

module.exports = router;
