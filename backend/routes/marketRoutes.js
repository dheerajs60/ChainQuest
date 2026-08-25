const express = require('express');
const router = express.Router();
const marketController = require('../controllers/marketController');
const { requireRole } = require('../middleware/authMiddleware');

router.get('/', marketController.getMarketPrices);
router.post('/buy', requireRole('market'), marketController.buyResource);
router.post('/sell', requireRole('market'), marketController.sellResource);

module.exports = router;
