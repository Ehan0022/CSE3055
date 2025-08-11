const sql = require('mssql');
const db = require('../config/dbConfig');

class Employee {
    constructor(data) {
        this.EmployeeID = data.EmployeeID;
        this.DepartmentID = data.DepartmentID;
        this.FirstName = data.FirstName;
        this.LastName = data.LastName;
        this.Email = data.Email;
        this.HireDate = data.HireDate;
    }

    async update() {
        try {
            this.validate();
            const pool = await db.getConnection();

            await pool.request()
                .input('EmployeeID', sql.Int, this.EmployeeID)
                .input('DepartmentID', sql.Int, this.DepartmentID)
                .input('FirstName', sql.VarChar(50), this.FirstName)
                .input('LastName', sql.VarChar(50), this.LastName)
                .input('Email', sql.VarChar(100), this.Email)
                .input('HireDate', sql.Date, this.HireDate)
                .execute('UpdateEmployee');

            return this;
        } catch (error) {
            console.error('Error updating employee:', error);
            throw new Error('Failed to update employee');
        }
    }

    validate() {
        if (!this.FirstName) throw new Error('First name is required');
        if (!this.LastName) throw new Error('Last name is required');
        if (!this.Email) throw new Error('Email is required');
        if (!this.DepartmentID) throw new Error('Department ID is required');
        if (!this.HireDate) throw new Error('Hire date is required');

        // Email format check
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(this.Email)) {
            throw new Error('Invalid email format');
        }
    }

    static async findAll() {
        const pool = await db.getConnection();
        const result = await pool.request().query(`
            SELECT
                e.*,
                d.DepartmentName
            FROM Employees e
            LEFT JOIN Departments d ON e.DepartmentID = d.DepartmentID
        `);
        return result.recordset;
    }

    static async findById(id) {
        try {
            const pool = await db.getConnection();
            const result = await pool.request()
                .input('EmployeeID', sql.Int, id)
                .execute('GetEmployeeById');
            return result.recordset[0];
        } catch (error) {
            console.error('Error getting employee by ID:', error);
            throw new Error('Failed to retrieve employee');
        }
    }

    async save() {
        try {
            this.validate();
            const pool = await db.getConnection();

            if (this.EmployeeID) {
                // Update - used the UpdateEmployee procedure
                await pool.request()
                    .input('EmployeeID', sql.Int, this.EmployeeID)
                    .input('DepartmentID', sql.Int, this.DepartmentID)
                    .input('FirstName', sql.VarChar(255), this.FirstName)
                    .input('LastName', sql.VarChar(255), this.LastName)
                    .input('Email', sql.VarChar(255), this.Email)
                    .input('HireDate', sql.Date, this.HireDate)
                    .execute('UpdateEmployee');
                return this;
            } else {
                // Insert - Used the CreateEmployee procedure
                const result = await pool.request()
                    .input('DepartmentID', sql.Int, this.DepartmentID)
                    .input('FirstName', sql.VarChar(255), this.FirstName)
                    .input('LastName', sql.VarChar(255), this.LastName)
                    .input('Email', sql.VarChar(255), this.Email)
                    .input('HireDate', sql.Date, this.HireDate)
                    .execute('CreateEmployee');

                this.EmployeeID = result.recordset[0].EmployeeID;
                return this;
            }
        } catch (error) {
            console.error('Error in employee operation:', error);
            throw new Error('Failed to save employee');
        }
    }

    static async delete(id) {
        const pool = await db.getConnection();
        await pool.request()
            .input('EmployeeID', sql.Int, id)
            .query('DELETE FROM Employees WHERE EmployeeID = @EmployeeID');
    }
}

module.exports = Employee;