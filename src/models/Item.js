const sql = require('mssql');
const db = require('../config/dbConfig');

class Item {
    constructor(data) {
        this.ItemID = data.ItemID;
        this.GameID = data.GameID;
        this.ItemName = data.ItemName;
        this.Category = data.Category;
        this.Price = data.Price;
        this.Rarity = data.Rarity;
        this.Attributes = data.Attributes;
    }

    validate() {
        if (!this.GameID) {
            throw new Error('Game ID is required');
        }
        if (!this.ItemName) {
            throw new Error('Item name is required');
        }
        if (!this.Category) {
            throw new Error('Category is required');
        }
        if (this.Price < 0) {
            throw new Error('Price cannot be negative');
        }
        if (!this.Rarity) {
            throw new Error('Rarity is required');
        }

        const validRarities = ['Common', 'Uncommon', 'Rare', 'Epic', 'Legendary'];
        if (!validRarities.includes(this.Rarity)) {
            throw new Error('Invalid rarity value');
        }

        const validCategories = ['Weapon', 'Armor', 'Consumable', 'Cosmetic', 'Other'];
        if (!validCategories.includes(this.Category)) {
            throw new Error('Invalid category value');
        }
    }

    static async findAll() {
        const pool = await db.getConnection();
        const result = await pool.request().query(`
            SELECT i.*, g.GameName
            FROM Item i
            LEFT JOIN Game g ON i.GameID = g.GameID
            ORDER BY i.ItemID DESC
        `);
        return result.recordset;
    }

    async save() {
        this.validate();
        const pool = await db.getConnection();

        if (this.ItemID) {
            await pool.request()
                .input('ItemID', sql.Int, this.ItemID)
                .input('GameID', sql.Int, this.GameID)
                .input('ItemName', sql.VarChar(255), this.ItemName)
                .input('Category', sql.VarChar(50), this.Category)
                .input('Price', sql.Decimal(10,2), this.Price)
                .input('Rarity', sql.VarChar(50), this.Rarity)
                .input('Attributes', sql.Int, this.Attributes)
                .query(`
                    UPDATE Item
                    SET GameID = @GameID,
                        ItemName = @ItemName,
                        Category = @Category,
                        Price = @Price,
                        Rarity = @Rarity,
                        Attributes = @Attributes
                    WHERE ItemID = @ItemID
                `);
        } else {
            const result = await pool.request()
                .input('GameID', sql.Int, this.GameID)
                .input('ItemName', sql.VarChar(255), this.ItemName)
                .input('Category', sql.VarChar(50), this.Category)
                .input('Price', sql.Decimal(10,2), this.Price)
                .input('Rarity', sql.VarChar(50), this.Rarity)
                .input('Attributes', sql.Int, this.Attributes)
                .query(`
                    INSERT INTO Item (GameID, ItemName, Category, Price, Rarity, Attributes)
                    VALUES (@GameID, @ItemName, @Category, @Price, @Rarity, @Attributes);
                    SELECT SCOPE_IDENTITY() AS ItemID;
                `);
            this.ItemID = result.recordset[0].ItemID;
        }
        return this;
    }

    static async delete(id) {
        const pool = await db.getConnection();
        await pool.request()
            .input('ItemID', sql.Int, id)
            .query('DELETE FROM Item WHERE ItemID = @ItemID');
    }
}

module.exports = Item;