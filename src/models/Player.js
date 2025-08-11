const sql = require('mssql');
const db = require('../config/dbConfig');

class Player {
    constructor(data) {
        this.PlayerID = data.PlayerID;
        this.GameID = data.GameID;
        this.Username = data.Username;
        this.Email = data.Email;
        this.PasswordHash = data.PasswordHash;
        this.PlayerLevel = data.PlayerLevel || 1;
        this.TotalPlaytime = data.TotalPlaytime || 0;
    }

    validate(isUpdate = false) {
        if (!this.Username) {
            throw new Error('Username is required');
        }
        if (!this.Email) {
            throw new Error('Email is required');
        }
        if (!this.GameID) {
            throw new Error('Game ID is required');
        }
        if (!isUpdate && !this.PasswordHash) {
            throw new Error('Password is required');
        }
    }

    static async findAll() {
        const pool = await db.getConnection();
        const result = await pool.request().query(`
            SELECT
                p.*,
                g.GameName
            FROM Player p
            LEFT JOIN Game g ON p.GameID = g.GameID
            ORDER BY p.JoinDate DESC
        `);
        return result.recordset;
    }

    async save(isUpdate = false) {
        try {
            this.validate(isUpdate);
            const pool = await db.getConnection();

            if (isUpdate) {
                await pool.request()
                    .input('PlayerID', sql.Int, this.PlayerID)
                    .input('GameID', sql.Int, this.GameID)
                    .input('Username', sql.VarChar(255), this.Username)
                    .input('Email', sql.VarChar(255), this.Email)
                    .input('PlayerLevel', sql.Int, this.PlayerLevel)
                    .input('TotalPlaytime', sql.Float, this.TotalPlaytime)
                    .query(`
                        UPDATE Player
                        SET GameID = @GameID,
                            Username = @Username,
                            Email = @Email,
                            PlayerLevel = @PlayerLevel,
                            TotalPlaytime = @TotalPlaytime
                        WHERE PlayerID = @PlayerID
                    `);
            } else {
                await pool.request()
                    .input('GameID', sql.Int, this.GameID)
                    .input('Username', sql.VarChar(255), this.Username)
                    .input('Email', sql.VarChar(255), this.Email)
                    .input('PasswordHash', sql.VarChar(255), this.PasswordHash)
                    .input('PlayerLevel', sql.Int, this.PlayerLevel)
                    .input('TotalPlaytime', sql.Float, this.TotalPlaytime)
                    .query(`
                        INSERT INTO Player (GameID, Username, Email, PasswordHash, PlayerLevel, TotalPlaytime)
                        VALUES (@GameID, @Username, @Email, @PasswordHash, @PlayerLevel, @TotalPlaytime)
                    `);
            }
            return this;
        } catch (error) {
            console.error('Database error:', error);
            throw error;
        }
    }

    static async delete(id) {
        const pool = await db.getConnection();
        await pool.request()
            .input('PlayerID', sql.Int, id)
            .query('DELETE FROM Player WHERE PlayerID = @PlayerID');
    }
}

module.exports = Player;