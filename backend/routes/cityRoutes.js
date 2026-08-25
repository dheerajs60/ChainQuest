const express = require('express');
const router = express.Router();
const cityController = require('../controllers/cityController');

router.post('/build', cityController.buildStructure);
router.post('/move', cityController.moveStructure);
router.post('/demolish', cityController.demolishStructure);
router.post('/buyLand', cityController.buyLand);
router.post('/buildRoad', cityController.buildRoad);
router.post('/upgradeBuilding', cityController.upgradeBuilding);
router.get('/state/:teamId', cityController.getCityState);
router.get('/buildings', cityController.getBuildings);

module.exports = router;
