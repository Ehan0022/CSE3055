const Game = require('../models/Game');

exports.getGames = async (req, res) => {
    try {
        const games = await Game.findAll();
        res.json(games);
    } catch (error) {
        console.error('Error fetching games:', error);
        res.status(500).json({ message: 'Error fetching games' });
    }
};

exports.getGameById = async (req, res) => {
    try {
        const game = await Game.findById(req.params.id);
        if (!game) {
            return res.status(404).json({ message: 'Game not found' });
        }
        res.json(game);
    } catch (error) {
        console.error('Error fetching game:', error);
        res.status(500).json({ message: 'Error fetching game' });
    }
};

exports.addGame = async (req, res) => {
    try {
        const game = new Game(req.body);
        await game.save();

        res.status(201).json({
            GameID: game.GameID,
            message: 'Game created successfully'
        });
    } catch (error) {
        if (error.number === 2627) {
            return res.status(400).json({
                message: 'A game with this name already exists'
            });
        }
        console.error('Error creating game:', error);
        res.status(400).json({ message: error.message });
    }
};

exports.updateGame = async (req, res) => {
    try {
        const game = new Game({
            GameID: req.params.id,
            ...req.body
        });
        await game.save();

        res.json({ message: 'Game updated successfully' });
    } catch (error) {
        if (error.number === 2627) {
            return res.status(400).json({
                message: 'A game with this name already exists'
            });
        }
        console.error('Error updating game:', error);
        res.status(400).json({ message: error.message });
    }
};

exports.deleteGame = async (req, res) => {
    try {
        await Game.delete(req.params.id);
        res.json({ message: 'Game deleted successfully' });
    } catch (error) {
        if (error.number === 547) {
            return res.status(400).json({
                message: 'Cannot delete game because it has associated records'
            });
        }
        console.error('Error deleting game:', error);
        res.status(500).json({ message: 'Error deleting game' });
    }
};

exports.delete = async (req, res) => {
    try {
        const { id } = req.params;
        await Game.delete(id);
        res.json({ message: 'Game deleted successfully' });
    } catch (error) {
        console.error('Error deleting game:', error);
        res.status(500).json({ message: error.message });
    }
};