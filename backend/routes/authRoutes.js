const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

router.post('/login', authController.login);
router.post('/register', authController.createTeam);
router.post('/cabinet', authController.createCabinetMember);
router.get('/cabinet/:teamId', authController.getCabinetMembers);
router.get('/teams', authController.getTeams);
router.get('/team/:id', authController.getTeamById);
router.post('/mapWallet', authController.mapWallet);

module.exports = router;
