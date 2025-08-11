const sql = require('mssql');
const db = require('../config/dbConfig');

class Partner {
    constructor(data) {
        this.PartnerID = data.PartnerID;
        this.PartnerName = data.PartnerName;
        this.ContactEmail = data.ContactEmail;
        this.ContactPhone = data.ContactPhone;
        this.Address = data.Address;
    }

    validate() {
        if (!this.PartnerName) {
            throw new Error('Partner name is required');
        }
        if (!this.ContactEmail) {
            throw new Error('Contact email is required');
        }
        // Email format check
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(this.ContactEmail)) {
            throw new Error('Invalid email format');
        }
        // Telephone format control
        if (this.ContactPhone) {
            if (this.ContactPhone.length > 20) {
                throw new Error('Phone number is too long (max 20 characters)');
            }
        }
    }

    static async findAll() {
        try {
            const pool = await db.getConnection();
            const result = await pool.request().query('SELECT * FROM Partners ORDER BY PartnerName');
            return result.recordset;
        } catch (error) {
            console.error('Database error:', error);
            throw new Error('Failed to fetch partners');
        }
    }

    static async findById(id) {
        const pool = await db.getConnection();
        const result = await pool.request()
            .input('PartnerID', sql.Int, id)
            .query('SELECT * FROM Partners WHERE PartnerID = @PartnerID');
        return result.recordset[0];
    }

    async save() {
        try {
            this.validate();
            const pool = await db.getConnection();

            if (this.PartnerID) {
                await pool.request()
                    .input('PartnerID', sql.Int, this.PartnerID)
                    .input('PartnerName', sql.NVarChar(100), this.PartnerName)
                    .input('ContactEmail', sql.VarChar(100), this.ContactEmail)
                    .input('ContactPhone', sql.VarChar(20), this.ContactPhone)
                    .input('Address', sql.NVarChar(200), this.Address)
                    .query(`
                        UPDATE Partners
                        SET PartnerName = @PartnerName,
                            ContactEmail = @ContactEmail,
                            ContactPhone = @ContactPhone,
                            Address = @Address
                        WHERE PartnerID = @PartnerID
                    `);
            } else {
                const result = await pool.request()
                    .input('PartnerName', sql.NVarChar(100), this.PartnerName)
                    .input('ContactEmail', sql.VarChar(100), this.ContactEmail)
                    .input('ContactPhone', sql.VarChar(20), this.ContactPhone)
                    .input('Address', sql.NVarChar(200), this.Address)
                    .query(`
                        INSERT INTO Partners (PartnerName, ContactEmail, ContactPhone, Address)
                        VALUES (@PartnerName, @ContactEmail, @ContactPhone, @Address);
                        SELECT SCOPE_IDENTITY() AS PartnerID;
                    `);
                this.PartnerID = result.recordset[0].PartnerID;
            }
            return this;
        } catch (error) {
            console.error('Database error:', error);
            throw new Error(error.message || 'Failed to save partner');
        }
    }

    static async delete(id) {
        try {
            const pool = await db.getConnection();

            // We check the associated invoices first
            const checkResult = await pool.request()
                .input('PartnerID', sql.Int, id)
                .query(`
                    SELECT COUNT(*) as count
                    FROM Invoices
                    WHERE PartnerID = @PartnerID
                `);

            if (checkResult.recordset[0].count > 0) {
                throw new Error('Cannot delete partner because it has associated invoices');
            }

            // If there is no associated invoice, delete it
            const result = await pool.request()
                .input('PartnerID', sql.Int, id)
                .query('DELETE FROM Partners WHERE PartnerID = @PartnerID');

            if (result.rowsAffected[0] === 0) {
                throw new Error('Partner not found');
            }

            return true;

        } catch (error) {
            console.error('Database error:', error);
            if (error.message.includes('associated invoices')) {
                throw error;
            }
            if (error.message === 'Partner not found') {
                throw error;
            }
            if (error.number === 547) { // Foreign key constraint error
                throw new Error('Cannot delete partner because it has associated records');
            }
            throw new Error('Failed to delete partner');
        }
    }
}

module.exports = Partner;