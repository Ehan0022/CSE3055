const sql = require('mssql');
const db = require('../config/dbConfig');

class GameMode {
    constructor(data) {
        this.ModeID = data.ModeID;
        this.GameID = data.GameID;
        this.ModeName = data.ModeName;
        this.Description = data.Description;
    }

    validate() {
        if (!this.GameID) {
            throw new Error('Game ID is required');
        }
        if (!this.ModeName) {
            throw new Error('Mode name is required');
        }
        if (!this.Description) {
            throw new Error('Description is required');
        }
    }

    static async findAll() {
        const pool = await db.getConnection();
        const result = await pool.request().query(`
            SELECT
                gm.*,
                g.GameName
            FROM GameMode gm
            LEFT JOIN Game g ON gm.GameID = g.GameID
            ORDER BY g.GameName, gm.ModeName
        `);
        return result.recordset;
    }

    async save() {
        this.validate();
        const pool = await db.getConnection();

        if (this.ModeID) {
            await pool.request()
                .input('ModeID', sql.Int, this.ModeID)
                .input('GameID', sql.Int, this.GameID)
                .input('ModeName', sql.VarChar(255), this.ModeName)
                .input('Description', sql.VarChar(500), this.Description)
                .query(`
                    UPDATE GameMode
                    SET GameID = @GameID,
                        ModeName = @ModeName,
                        Description = @Description
                    WHERE ModeID = @ModeID
                `);
        } else {
            const result = await pool.request()
                .input('GameID', sql.Int, this.GameID)
                .input('ModeName', sql.VarChar(255), this.ModeName)
                .input('Description', sql.VarChar(500), this.Description)
                .query(`
                    INSERT INTO GameMode (GameID, ModeName, Description)
                    VALUES (@GameID, @ModeName, @Description);
                    SELECT SCOPE_IDENTITY() AS ModeID;
                `);
            this.ModeID = result.recordset[0].ModeID;
        }
        return this;
    }

    static async delete(id) {
        try {
            const pool = await db.getConnection();
            await pool.request()
                .input('ModeID', sql.Int, id)
                .query('DELETE FROM GameMode WHERE ModeID = @ModeID');
        } catch (error) {
            console.error('Database error:', error);
            throw new Error('Failed to delete game mode');
        }
    }
}

module.exports = GameMode;