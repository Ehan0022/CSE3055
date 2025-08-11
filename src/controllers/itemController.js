const Item = require('../models/Item');

exports.getItems = async (req, res) => {
    try {
        const items = await Item.findAll();
        res.json(items);
    } catch (error) {
        console.error('Error fetching items:', error);
        res.status(500).json({ message: 'Error fetching items' });
    }
};

exports.addItem = async (req, res) => {
    try {
        const item = new Item(req.body);
        await item.save();

        res.status(201).json({
            ItemID: item.ItemID,
            message: 'Item created successfully'
        });
    } catch (error) {
        console.error('Error creating item:', error);
        res.status(400).json({ message: error.message });
    }
};

exports.updateItem = async (req, res) => {
    try {
        const item = new Item({ ItemID: req.params.id, ...req.body });
        await item.save();

        res.json({ message: 'Item updated successfully' });
    } catch (error) {
        console.error('Error updating item:', error);
        res.status(400).json({ message: error.message });
    }
};

exports.deleteItem = async (req, res) => {
    try {
        await Item.delete(req.params.id);
        res.json({ message: 'Item deleted successfully' });
    } catch (error) {
        console.error('Error deleting item:', error);
        res.status(500).json({ message: 'Error deleting item' });
    }
};