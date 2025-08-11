const express = require('express');
const router = express.Router();
const itemController = require('../controllers/itemController');

// GET tüm itemları getir
router.get('/', itemController.getItems);

// POST yeni item ekle
router.post('/', itemController.addItem);

// PUT item güncelle
router.put('/:id', itemController.updateItem);

// DELETE item sil
router.delete('/:id', itemController.deleteItem);

module.exports = router;