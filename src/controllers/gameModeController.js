const GameMode = require('../models/GameMode');

exports.getGameModes = async (req, res) => {
    try {
        const gameModes = await GameMode.findAll();
        res.json(gameModes);
    } catch (error) {
        console.error('Error fetching game modes:', error);
        res.status(500).json({ message: 'Error fetching game modes' });
    }
};

exports.getGameModeById = async (req, res) => {
    try {
        const gameMode = await GameMode.findById(req.params.id);
        if (!gameMode) {
            return res.status(404).json({ message: 'Game mode not found' });
        }
        res.json(gameMode);
    } catch (error) {
        console.error('Error fetching game mode:', error);
        res.status(500).json({ message: 'Error fetching game mode' });
    }
};

exports.addGameMode = async (req, res) => {
    try {
        const gameMode = new GameMode(req.body);
        await gameMode.save();

        res.status(201).json({
            GameModeID: gameMode.GameModeID,
            message: 'Game mode created successfully'
        });
    } catch (error) {
        if (error.number === 547) {
            return res.status(400).json({
                message: 'Invalid Game ID'
            });
        }
        if (error.number === 2627) {
            return res.status(400).json({
                message: 'A game mode with this name already exists for this game'
            });
        }
        console.error('Error creating game mode:', error);
        res.status(400).json({ message: error.message });
    }
};

exports.updateGameMode = async (req, res) => {
    try {
        const gameMode = new GameMode({
            ModeID: req.params.id,
            ...req.body
        });
        await gameMode.save();

        res.json({ message: 'Game mode updated successfully' });
    } catch (error) {
        if (error.number === 547) {
            return res.status(400).json({
                message: 'Invalid Game ID'
            });
        }
        if (error.number === 2627) {
            return res.status(400).json({
                message: 'A game mode with this name already exists for this game'
            });
        }
        console.error('Error updating game mode:', error);
        res.status(400).json({ message: error.message });
    }
};

exports.delete = async (req, res) => {
    try {
        const { id } = req.params;
        await GameMode.delete(id);
        res.json({ message: 'Game mode deleted successfully' });
    } catch (error) {
        if (error.number === 547) {
            return res.status(400).json({
                message: 'Cannot delete game mode because it has associated records'
            });
        }
        console.error('Error deleting game mode:', error);
        res.status(500).json({ message: 'Error deleting game mode' });
    }
};