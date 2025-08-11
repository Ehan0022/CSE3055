const express = require('express');
const router = express.Router();
const gameModeController = require('../controllers/gameModeController');

router.get('/', gameModeController.getGameModes);
router.post('/', gameModeController.addGameMode);
router.put('/:id', gameModeController.updateGameMode);
router.delete('/:id', gameModeController.delete);

module.exports = router;