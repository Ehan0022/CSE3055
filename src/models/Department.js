const sql = require('mssql');
const db = require('../config/dbConfig');

class Department {
    constructor(data) {
        this.DepartmentID = data.DepartmentID;
        this.DepartmentName = data.DepartmentName;
        this.ManagerID = data.ManagerID;
    }

    validate() {
        if (!this.DepartmentName) {
            throw new Error('Department name is required');
        }
    }

    static async getNextDepartmentID() {
        try {
            const pool = await db.getConnection();
            const result = await pool.request()
                .query('SELECT MAX(DepartmentID) as maxID FROM Departments');
            return (result.recordset[0].maxID || 0) + 10; // 10'ar 10'ar artırıyoruz
        } catch (error) {
            console.error('Error getting next department ID:', error);
            throw new Error('Failed to generate department ID');
        }
    }

    async save() {
        try {
            this.validate();
            const pool = await db.getConnection();

            if (!this.DepartmentID) {
                // Yeni kayıt için ID oluştur
                this.DepartmentID = await Department.getNextDepartmentID();
            }

            const result = await pool.request()
                .input('DepartmentID', sql.Int, this.DepartmentID)
                .input('DepartmentName', sql.NVarChar(100), this.DepartmentName)
                .input('ManagerID', sql.Int, this.ManagerID)
                .query(`
                    INSERT INTO Departments (DepartmentID, DepartmentName, ManagerID)
                    VALUES (@DepartmentID, @DepartmentName, @ManagerID)
                `);

            return this;
        } catch (error) {
            console.error('Database error:', error);
            throw new Error(error.message || 'Failed to save department');
        }
    }

    static async findAll() {
        try {
            const pool = await db.getConnection();
            const result = await pool.request().query(`
                SELECT
                    d.*,
                    CONCAT(e.FirstName, ' ', e.LastName) as ManagerName
                FROM Departments d
                LEFT JOIN Employees e ON d.ManagerID = e.EmployeeID
                ORDER BY d.DepartmentName
            `);
            return result.recordset;
        } catch (error) {
            console.error('Database error:', error);
            throw new Error('Failed to fetch departments');
        }
    }

    static async delete(id) {
        try {
            const pool = await db.getConnection();
            await pool.request()
                .input('DepartmentID', sql.Int, id)
                .query('DELETE FROM Departments WHERE DepartmentID = @DepartmentID');
        } catch (error) {
            console.error('Database error:', error);
            throw new Error('Failed to delete department');
        }
    }

    async update() {
        this.validate();
        const pool = await db.getConnection();

        await pool.request()
            .input('DepartmentID', sql.Int, this.DepartmentID)
            .input('DepartmentName', sql.VarChar(100), this.DepartmentName)
            .input('ManagerID', sql.Int, this.ManagerID)
            .query(`
                UPDATE Departments
                SET DepartmentName = @DepartmentName,
                    ManagerID = @ManagerID
                WHERE DepartmentID = @DepartmentID
            `);

        return this;
    }
}

module.exports = Department;