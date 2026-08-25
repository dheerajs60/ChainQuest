const express = require('express');
const router = express.Router();
const marketController = require('../controllers/marketController');

router.get('/', marketController.getMarketPrices);
router.post('/buy', marketController.buyResource);
router.post('/sell', marketController.sellResource);

module.exports = router;
