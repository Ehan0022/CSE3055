const sql = require('mssql');
const db = require('../config/dbConfig');

class Financial {
    constructor(data) {
        this.FinancialID = data.FinancialID;
        this.GameID = data.GameID;
        this.Revenue = data.Revenue || 0;
        this.Expense = data.Expense || 0;
        this.Date = data.Date ? new Date(data.Date) : new Date();
        // NetRevenue is not in the constructor because it is a computed column
    }

    validate() {
        if (!this.GameID) {
            throw new Error('Game ID is required');
        }
        if (this.Revenue < 0) {
            throw new Error('Revenue cannot be negative');
        }
        if (this.Expense < 0) {
            throw new Error('Expense cannot be negative');
        }
        if (this.Date > new Date()) {
            throw new Error('Date cannot be in the future');
        }
    }

    static async findAll() {
        const pool = await db.getConnection();
        const result = await pool.request().query(`
            SELECT
                f.FinancialID,
                f.GameID,
                f.Revenue,
                f.Expense,
                f.Date,
                f.NetRevenue,
                g.GameName
            FROM Financials f
            LEFT JOIN Game g ON f.GameID = g.GameID
            ORDER BY f.Date DESC
        `);
        return result.recordset;
    }

    static async findById(id) {
        const pool = await db.getConnection();
        const result = await pool.request()
            .input('FinancialID', sql.Int, id)
            .query(`
                SELECT
                    f.*,
                    g.GameName,
                    (f.Revenue - f.Expense) as NetRevenue
                FROM Financials f
                LEFT JOIN Game g ON f.GameID = g.GameID
                WHERE f.FinancialID = @FinancialID
            `);
        return result.recordset[0];
    }

    async save() {
        this.validate();

        const pool = await db.getConnection();
        if (this.FinancialID) {
            // Update
            await pool.request()
                .input('FinancialID', sql.Int, this.FinancialID)
                .input('GameID', sql.Int, this.GameID)
                .input('Revenue', sql.Float, this.Revenue)
                .input('Expense', sql.Float, this.Expense)
                .input('Date', sql.Date, this.Date)
                .query(`
                    UPDATE Financials
                    SET GameID = @GameID,
                        Revenue = @Revenue,
                        Expense = @Expense,
                        Date = @Date
                    WHERE FinancialID = @FinancialID
                `);
            return this;
        } else {
            // Insert
            const result = await pool.request()
                .input('GameID', sql.Int, this.GameID)
                .input('Revenue', sql.Float, this.Revenue)
                .input('Expense', sql.Float, this.Expense)
                .input('Date', sql.Date, this.Date)
                .query(`
                    INSERT INTO Financials (GameID, Revenue, Expense, Date)
                    VALUES (@GameID, @Revenue, @Expense, @Date);
                    SELECT SCOPE_IDENTITY() AS FinancialID;
                `);
            this.FinancialID = result.recordset[0].FinancialID;
            return this;
        }
    }

    static async delete(id) {
        const pool = await db.getConnection();
        await pool.request()
            .input('FinancialID', sql.Int, id)
            .query('DELETE FROM Financials WHERE FinancialID = @FinancialID');
    }
}

module.exports = Financial;