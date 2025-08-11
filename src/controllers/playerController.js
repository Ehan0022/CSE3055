const Player = require('../models/Player');

exports.getPlayers = async (req, res) => {
    try {
        const players = await Player.findAll();
        res.json(players);
    } catch (error) {
        console.error('Error fetching players:', error);
        res.status(500).json({ message: 'Error fetching players' });
    }
};

exports.getPlayerById = async (req, res) => {
    try {
        const player = await Player.findById(req.params.id);
        if (!player) {
            return res.status(404).json({ message: 'Player not found' });
        }
        res.json(player);
    } catch (error) {
        console.error('Error fetching player:', error);
        res.status(500).json({ message: 'Error fetching player' });
    }
};

exports.addPlayer = async (req, res) => {
    try {
        const player = new Player(req.body);
        await player.save();

        res.status(201).json({
            PlayerID: player.PlayerID,
            message: 'Player created successfully'
        });
    } catch (error) {
        if (error.number === 2627) {
            return res.status(400).json({
                message: 'A player with this username or email already exists'
            });
        }
        if (error.number === 547) {
            return res.status(400).json({
                message: 'Invalid Game ID'
            });
        }
        console.error('Error creating player:', error);
        res.status(400).json({ message: error.message });
    }
};

exports.updatePlayer = async (req, res) => {
    try {
        const player = new Player({
            PlayerID: req.params.id,
            ...req.body
        });
        await player.save(true);

        res.json({ message: 'Player updated successfully' });
    } catch (error) {
        console.error('Error updating player:', error);
        res.status(400).json({ message: error.message });
    }
};

exports.deletePlayer = async (req, res) => {
    try {
        await Player.delete(req.params.id);
        res.json({ message: 'Player deleted successfully' });
    } catch (error) {
        if (error.number === 547) {
            return res.status(400).json({
                message: 'Cannot delete player because they have associated records'
            });
        }
        console.error('Error deleting player:', error);
        res.status(500).json({ message: 'Error deleting player' });
    }
};