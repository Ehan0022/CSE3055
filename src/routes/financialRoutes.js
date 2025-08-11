const express = require('express');
const router = express.Router();
const financialController = require('../controllers/financialController');

router.get('/', financialController.getFinancials);
router.get('/:id', financialController.getFinancialById);
router.post('/', financialController.addFinancial);
router.put('/:id', financialController.updateFinancial);
router.delete('/:id', financialController.deleteFinancial);

module.exports = router;