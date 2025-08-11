const sql = require('mssql');
const db = require('../config/dbConfig');

class Game {
    constructor(data) {
        this.GameID = data.GameID;
        this.GameName = data.GameName;
        this.ReleaseDate = data.ReleaseDate || new Date();
        this.Genre = data.Genre;
        this.Platform = data.Platform;
    }

    validate() {
        if (!this.GameName) {
            throw new Error('Game name is required');
        }
        if (!this.Genre) {
            throw new Error('Genre is required');
        }
        if (!this.Platform) {
            throw new Error('Platform is required');
        }
    }

    async save() {
        try {
            this.validate();
            const pool = await db.getConnection();

            const result = await pool.request()
                .input('GameName', sql.VarChar(255), this.GameName)
                .input('ReleaseDate', sql.Date, this.ReleaseDate)
                .input('Genre', sql.VarChar(100), this.Genre)
                .input('Platform', sql.VarChar(50), this.Platform)
                .execute('CreateGame');  // Stored procedure

            this.GameID = result.recordset[0].GameID;
            return this;
        } catch (error) {
            console.error('Error in stored procedure:', error);
            throw new Error('Failed to save game using stored procedure');
        }
    }

    static async findAll() {
        try {
            const pool = await db.getConnection();
            const result = await pool.request()
                .execute('GetAllGames');
            return result.recordset;
        } catch (error) {
            console.error('Error executing GetAllGames:', error);
            throw new Error('Failed to fetch games');
        }
    }

    static async findById(id) {
        try {
            const pool = await db.getConnection();
            const result = await pool.request()
                .input('GameID', sql.Int, id)
                .execute('GetGameById');
            return result.recordset[0];
        } catch (error) {
            console.error('Error executing GetGameById:', error);
            throw new Error('Failed to fetch game details');
        }
    }

    static async delete(id) {
        try {
            const pool = await db.getConnection();
            await pool.request()
                .input('GameID', sql.Int, id)
                .query('DELETE FROM Game WHERE GameID = @GameID');
        } catch (error) {
            console.error('Database error:', error);
            throw new Error('Failed to delete game');
        }
    }
}

module.exports = Game;