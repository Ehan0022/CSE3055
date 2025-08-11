const Invoice = require('../models/Invoice');

exports.getAll = async (req, res) => {
    try {
        const invoices = await Invoice.findAll();
        res.json(invoices);
    } catch (error) {
        console.error('Error fetching invoices:', error);
        res.status(500).json({ message: 'Error fetching invoices' });
    }
};

exports.create = async (req, res) => {
    try {
        const invoice = new Invoice(req.body);
        await invoice.save();
        res.status(201).json({
            invoice,
            message: 'Invoice created successfully'
        });
    } catch (error) {
        console.error('Error creating invoice:', error);
        res.status(400).json({ message: error.message });
    }
};

exports.update = async (req, res) => {
    try {
        const invoice = new Invoice({
            InvoiceID: parseInt(req.params.id),
            employeeId: req.body.employeeId,
            partnerId: req.body.partnerId,
            invoiceDate: req.body.invoiceDate,
            description: req.body.description,
            status: req.body.status
        });
        await invoice.save();
        res.json({ message: 'Invoice updated successfully' });
    } catch (error) {
        console.error('Error updating invoice:', error);
        res.status(400).json({ message: error.message });
    }
};

exports.delete = async (req, res) => {
    try {
        await Invoice.delete(req.params.id);
        res.json({ message: 'Invoice deleted successfully' });
    } catch (error) {
        console.error('Error deleting invoice:', error);
        res.status(500).json({ message: 'Error deleting invoice' });
    }
};