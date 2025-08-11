const express = require('express');
const router = express.Router();
const partnerController = require('../controllers/partnerController');

router.get('/', partnerController.getAll);
router.get('/:id', partnerController.getById);
router.post('/', partnerController.create);
router.put('/:id', partnerController.update);
router.delete('/:id', partnerController.delete);

module.exports = router;