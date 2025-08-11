const sql = require('mssql');
const db = require('../config/dbConfig');

class InGamePurchase {
    constructor(data) {
        this.PurchaseID = data.PurchaseID;
        this.GameID = data.GameID;
        this.ItemID = data.ItemID;
        this.PlayerID = data.PlayerID;
        this.PurchaseDate = data.PurchaseDate ? new Date(data.PurchaseDate) : new Date();
        this.Amount = data.Amount || 0;
    }

    validate() {
        if (!this.GameID) throw new Error('Game ID is required');
        if (!this.ItemID) throw new Error('Item ID is required');
        if (!this.PlayerID) throw new Error('Player ID is required');
        if (this.Amount < 0) throw new Error('Amount cannot be negative');
    }

    static async findAll() {
        try {
            const pool = await db.getConnection();
            const result = await pool.request()
                .execute('GetAllInGamePurchases');
            return result.recordset;
        } catch (error) {
            console.error('Error executing GetAllInGamePurchases:', error);
            throw new Error('Failed to retrieve in-game purchases');
        }
    }

    async save() {
        this.validate();
        const pool = await db.getConnection();
        if (this.PurchaseID) {
            await pool.request()
                .input('PurchaseID', sql.Int, this.PurchaseID)
                .input('GameID', sql.Int, this.GameID)
                .input('ItemID', sql.Int, this.ItemID)
                .input('PlayerID', sql.Int, this.PlayerID)
                .input('Amount', sql.Float, this.Amount)
                .input('PurchaseDate', sql.Date, this.PurchaseDate)
                .query(`
                    UPDATE InGamePurchases
                    SET GameID = @GameID,
                        ItemID = @ItemID,
                        PlayerID = @PlayerID,
                        Amount = @Amount,
                        PurchaseDate = @PurchaseDate
                    WHERE PurchaseID = @PurchaseID
                `);
        } else {
            const result = await pool.request()
                .input('GameID', sql.Int, this.GameID)
                .input('ItemID', sql.Int, this.ItemID)
                .input('PlayerID', sql.Int, this.PlayerID)
                .input('Amount', sql.Float, this.Amount)
                .input('PurchaseDate', sql.Date, this.PurchaseDate)
                .query(`
                    INSERT INTO InGamePurchases (GameID, ItemID, PlayerID, Amount, PurchaseDate)
                    VALUES (@GameID, @ItemID, @PlayerID, @Amount, @PurchaseDate);
                    SELECT SCOPE_IDENTITY() AS PurchaseID;
                `);
            this.PurchaseID = result.recordset[0].PurchaseID;
        }
        return this;
    }

    static async delete(id) {
        const pool = await db.getConnection();
        await pool.request()
            .input('PurchaseID', sql.Int, id)
            .query('DELETE FROM InGamePurchases WHERE PurchaseID = @PurchaseID');
    }
}

module.exports = InGamePurchase;