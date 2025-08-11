const express = require('express');
const router = express.Router();
const inGamePurchaseController = require('../controllers/inGamePurchaseController');

router.get('/', inGamePurchaseController.getAll);
router.post('/', inGamePurchaseController.create);
router.put('/:id', inGamePurchaseController.update);
router.delete('/:id', inGamePurchaseController.delete);

module.exports = router;