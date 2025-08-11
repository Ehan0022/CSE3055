const Partner = require('../models/Partner');

exports.getAll = async (req, res) => {
    try {
        const partners = await Partner.findAll();
        res.json(partners);
    } catch (error) {
        console.error('Error fetching partners:', error);
        res.status(500).json({ message: 'Error fetching partners' });
    }
};

exports.create = async (req, res) => {
    try {
        const partner = new Partner(req.body);
        await partner.save();
        res.status(201).json({
            partner,
            message: 'Partner created successfully'
        });
    } catch (error) {
        console.error('Error creating partner:', error);
        res.status(400).json({ message: error.message });
    }
};

exports.delete = async (req, res) => {
    try {
        await Partner.delete(req.params.id);
        res.json({ message: 'Partner deleted successfully' });
    } catch (error) {
        console.error('Error deleting partner:', error);

        if (error.message.includes('associated games')) {
            return res.status(400).json({
                message: 'Cannot delete partner because it has associated games'
            });
        }

        if (error.message === 'Partner not found') {
            return res.status(404).json({
                message: 'Partner not found'
            });
        }

        res.status(500).json({
            message: error.message || 'Error deleting partner'
        });
    }
};

exports.update = async (req, res) => {
    try {
        const partner = new Partner({
            PartnerID: req.params.id,
            ...req.body
        });
        await partner.save();
        res.json({ message: 'Partner updated successfully' });
    } catch (error) {
        console.error('Error updating partner:', error);
        res.status(400).json({ message: error.message });
    }
};

exports.getById = async (req, res) => {
    try {
        const partner = await Partner.findById(req.params.id);
        if (!partner) {
            return res.status(404).json({ message: 'Partner not found' });
        }
        res.json(partner);
    } catch (error) {
        console.error('Error fetching partner:', error);
        res.status(500).json({ message: 'Error fetching partner' });
    }
};