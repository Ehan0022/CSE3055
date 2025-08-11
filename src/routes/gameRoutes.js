const express = require('express');
const router = express.Router();
const gameController = require('../controllers/gameController');

router.get('/', gameController.getGames);
router.post('/', gameController.addGame);
router.put('/:id', gameController.updateGame);
router.delete('/:id', gameController.delete);

module.exports = router;