const sql = require('mssql');
const db = require('../config/dbConfig');

class Invoice {
    constructor(data) {
        this.InvoiceID = data.invoiceId || data.InvoiceID;
        this.EmployeeID = data.employeeId || data.EmployeeID;
        this.PartnerID = data.partnerId || data.PartnerID;
        this.InvoiceDate = data.invoiceDate || data.InvoiceDate;
        this.Description = data.description || data.Description || '';
        this.Status = data.status || data.Status;
    }

    validate() {
        if (!this.EmployeeID) {
            throw new Error('Employee is required');
        }
        if (!this.PartnerID) {
            throw new Error('Partner is required');
        }
        if (!this.InvoiceDate) {
            throw new Error('Invoice date is required');
        }
        if (!['Pending', 'Paid', 'Cancelled', 'Overdue'].includes(this.Status)) {
            throw new Error('Invalid status');
        }
    }

    static async findAll() {
        try {
            const pool = await db.getConnection();
            const result = await pool.request()
                .execute('GetAllInvoices');
            return result.recordset;
        } catch (error) {
            console.error('Error executing GetAllInvoices:', error);
            throw new Error('Failed to fetch invoices');
        }
    }

    async save() {
        try {
            this.validate();
            const pool = await db.getConnection();

            if (this.InvoiceID) {
                await pool.request()
                    .input('InvoiceID', sql.Int, this.InvoiceID)
                    .input('EmployeeID', sql.Int, this.EmployeeID)
                    .input('PartnerID', sql.Int, this.PartnerID)
                    .input('InvoiceDate', sql.Date, this.InvoiceDate)
                    .input('Description', sql.NVarChar(500), this.Description)
                    .input('Status', sql.VarChar(20), this.Status)
                    .execute('UpdateInvoice');
            } else {
                const result = await pool.request()
                    .input('EmployeeID', sql.Int, this.EmployeeID)
                    .input('PartnerID', sql.Int, this.PartnerID)
                    .input('InvoiceDate', sql.Date, this.InvoiceDate)
                    .input('Description', sql.NVarChar(500), this.Description)
                    .input('Status', sql.VarChar(20), this.Status)
                    .execute('CreateInvoice');

                this.InvoiceID = result.recordset[0].InvoiceID;
            }
            return this;
        } catch (error) {
            console.error('Error in invoice operation:', error);
            throw new Error('Failed to save invoice');
        }
    }

    static async delete(id) {
        try {
            const pool = await db.getConnection();
            const result = await pool.request()
                .input('InvoiceID', sql.Int, id)
                .query('DELETE FROM Invoices WHERE InvoiceID = @InvoiceID');

            if (result.rowsAffected[0] === 0) {
                throw new Error('Invoice not found');
            }
        } catch (error) {
            console.error('Database error:', error);
            throw new Error('Failed to delete invoice');
        }
    }
}

module.exports = Invoice;