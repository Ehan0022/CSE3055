const Employee = require('../models/Employee');

exports.getAll = async (req, res) => {
    try {
        const employees = await Employee.findAll();
        res.json(employees);
    } catch (error) {
        console.error('Error fetching employees:', error);
        res.status(500).json({ message: 'Error fetching employees' });
    }
};

exports.getById = async (req, res) => {
    try {
        const employee = await Employee.findById(req.params.id);
        if (!employee) {
            return res.status(404).json({ message: 'Employee not found' });
        }
        res.json(employee);
    } catch (error) {
        console.error('Error fetching employee:', error);
        res.status(500).json({ message: 'Error fetching employee' });
    }
};

exports.create = async (req, res) => {
    try {
        const employee = new Employee(req.body);
        await employee.save();
        res.status(201).json({
            EmployeeID: employee.EmployeeID,
            message: 'Employee created successfully'
        });
    } catch (error) {
        console.error('Error creating employee:', error);
        res.status(400).json({ message: error.message });
    }
};

exports.update = async (req, res) => {
    try {
        const employee = new Employee({
            EmployeeID: req.params.id,
            ...req.body
        });
        await employee.update();
        res.json({ message: 'Employee updated successfully' });
    } catch (error) {
        if (error.number === 547) {
            return res.status(400).json({
                message: 'Invalid Department ID'
            });
        }
        console.error('Error updating employee:', error);
        res.status(400).json({ message: error.message });
    }
};

exports.delete = async (req, res) => {
    try {
        await Employee.delete(req.params.id);
        res.json({ message: 'Employee deleted successfully' });
    } catch (error) {
        console.error('Error deleting employee:', error);
        res.status(500).json({ message: 'Error deleting employee' });
    }
};