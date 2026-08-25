const express = require('express');
const router = express.Router();
const cityController = require('../controllers/cityController');
const { requireRole } = require('../middleware/authMiddleware');

router.post('/build', requireRole('city'), cityController.buildStructure);
router.post('/move', requireRole('city'), cityController.moveStructure);
router.post('/demolish', requireRole('city'), cityController.demolishStructure);
router.post('/buyLand', requireRole('city'), cityController.buyLand);
router.post('/buildRoad', requireRole('city'), cityController.buildRoad);
router.post('/upgradeBuilding', requireRole('city'), cityController.upgradeBuilding);
router.get('/state/:teamId', cityController.getCityState);
router.get('/buildings', cityController.getBuildings);

module.exports = router;
