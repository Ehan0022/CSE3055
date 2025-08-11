const InGamePurchase = require('../models/InGamePurchase');

exports.getAll = async (req, res) => {
    try {
        const purchases = await InGamePurchase.findAll();
        res.json(purchases);
    } catch (error) {
        console.error('Error fetching purchases:', error);
        res.status(500).json({ message: 'Error fetching purchases' });
    }
};

exports.create = async (req, res) => {
    try {
        const purchase = new InGamePurchase(req.body);
        await purchase.save();
        res.status(201).json({
            PurchaseID: purchase.PurchaseID,
            message: 'Purchase created successfully'
        });
    } catch (error) {
        console.error('Error creating purchase:', error);
        res.status(400).json({ message: error.message });
    }
};

exports.delete = async (req, res) => {
    try {
        await InGamePurchase.delete(req.params.id);
        res.json({ message: 'Purchase deleted successfully' });
    } catch (error) {
        console.error('Error deleting purchase:', error);
        res.status(500).json({ message: 'Error deleting purchase' });
    }
};

exports.update = async (req, res) => {
    try {
        const purchase = new InGamePurchase({
            PurchaseID: req.params.id,
            ...req.body
        });
        await purchase.save();

        res.json({ message: 'Purchase updated successfully' });
    } catch (error) {
        if (error.number === 547) {
            return res.status(400).json({
                message: 'Invalid Game, Item or Player ID'
            });
        }
        console.error('Error updating purchase:', error);
        res.status(400).json({ message: error.message });
    }
};