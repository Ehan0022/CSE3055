const express = require('express');
const router = express.Router();
const invoiceController = require('../controllers/invoiceController');

// GET /api/invoices
router.get('/', invoiceController.getAll);

// POST /api/invoices
router.post('/', invoiceController.create);

// PUT /api/invoices/:id
router.put('/:id', invoiceController.update);

// DELETE /api/invoices/:id
router.delete('/:id', invoiceController.delete);

module.exports = router;