const Department = require('../models/Department');

exports.getAll = async (req, res) => {
    try {
        const departments = await Department.findAll();
        res.json(departments);
    } catch (error) {
        console.error('Error fetching departments:', error);
        res.status(500).json({ message: 'Error fetching departments' });
    }
};

exports.create = async (req, res) => {
    try {
        const department = new Department(req.body);
        await department.save();
        res.status(201).json({
            department,
            message: 'Department created successfully'
        });
    } catch (error) {
        console.error('Error creating department:', error);
        res.status(400).json({ message: error.message });
    }
};

exports.update = async (req, res) => {
    try {
        const department = new Department({
            DepartmentID: req.params.id,
            ...req.body
        });

        await department.update();

        res.json({ message: 'Department updated successfully' });
    } catch (error) {
        if (error.number === 547) {
            return res.status(400).json({
                message: 'Invalid Manager ID'
            });
        }
        console.error('Error updating department:', error);
        res.status(400).json({ message: error.message });
    }
};

exports.delete = async (req, res) => {
    try {
        await Department.delete(req.params.id);
        res.json({ message: 'Department deleted successfully' });
    } catch (error) {
        console.error('Error deleting department:', error);
        res.status(500).json({ message: 'Error deleting department' });
    }
};