const Financial = require('../models/Financial');

exports.getFinancials = async (req, res) => {
    try {
        const financials = await Financial.findAll();
        res.json(financials);
    } catch (error) {
        console.error('Error fetching financials:', error);
        res.status(500).json({ message: 'Error fetching financials' });
    }
};

exports.getFinancialById = async (req, res) => {
    try {
        const financial = await Financial.findById(req.params.id);
        if (!financial) {
            return res.status(404).json({ message: 'Financial record not found' });
        }
        res.json(financial);
    } catch (error) {
        console.error('Error fetching financial record:', error);
        res.status(500).json({ message: 'Error fetching financial record' });
    }
};

exports.addFinancial = async (req, res) => {
    try {
        const financial = new Financial(req.body);
        await financial.save();

        res.status(201).json({
            FinancialID: financial.FinancialID,
            message: 'Financial record created successfully'
        });
    } catch (error) {
        if (error.number === 547) {
            return res.status(400).json({
                message: 'Invalid Game ID'
            });
        }
        console.error('Error creating financial record:', error);
        res.status(400).json({ message: error.message });
    }
};

exports.updateFinancial = async (req, res) => {
    try {
        const financial = new Financial({
            FinancialID: req.params.id,
            ...req.body
        });
        await financial.save();

        res.json({ message: 'Financial record updated successfully' });
    } catch (error) {
        if (error.number === 547) {
            return res.status(400).json({
                message: 'Invalid Game ID'
            });
        }
        console.error('Error updating financial record:', error);
        res.status(400).json({ message: error.message });
    }
};

exports.deleteFinancial = async (req, res) => {
    try {
        await Financial.delete(req.params.id);
        res.json({ message: 'Financial record deleted successfully' });
    } catch (error) {
        console.error('Error deleting financial record:', error);
        res.status(500).json({ message: 'Error deleting financial record' });
    }
};