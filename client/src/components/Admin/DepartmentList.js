import React, { useState, useEffect } from 'react';
import { departmentService, employeeService } from '../../services/api';

const DepartmentList = () => {
    const [departments, setDepartments] = useState([]);
    const [employees, setEmployees] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [isAddingNew, setIsAddingNew] = useState(false);
    const [newDepartment, setNewDepartment] = useState({
        DepartmentName: '',
        ManagerID: ''
    });
    const [editingDepartment, setEditingDepartment] = useState(null);
    const [editForm, setEditForm] = useState({
        DepartmentName: '',
        ManagerID: ''
    });

    useEffect(() => {
        loadInitialData();
    }, []);

    const loadInitialData = async () => {
        try {
            setLoading(true);
            const [departmentsRes, employeesRes] = await Promise.all([
                departmentService.getAll(),
                employeeService.getAll()
            ]);
            setDepartments(departmentsRes.data);
            setEmployees(employeesRes.data);
            setError(null);
        } catch (err) {
            setError(err.message || 'An error occurred while loading data');
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (!newDepartment.DepartmentName) {
                setError('Department name is required');
                return;
            }

            const departmentData = {
                DepartmentName: newDepartment.DepartmentName,
                ManagerID: newDepartment.ManagerID || null
            };

            await departmentService.create(departmentData);
            await loadInitialData();
            setIsAddingNew(false);
            setNewDepartment({
                DepartmentName: '',
                ManagerID: ''
            });
            setError(null);
        } catch (err) {
            console.error('Error creating department:', err);
            setError(err.response?.data?.message || err.message || 'An error occurred while creating department');
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this department?')) {
            try {
                await departmentService.delete(id);
                await loadInitialData();
            } catch (err) {
                setError(err.message || 'An error occurred while deleting department');
            }
        }
    };

    const handleEdit = (dept) => {
        setEditingDepartment(dept.DepartmentID);
        setEditForm({
            DepartmentName: dept.DepartmentName,
            ManagerID: dept.ManagerID || ''
        });
    };

    const handleUpdate = async (e) => {
        e.preventDefault();
        try {
            if (!editForm.DepartmentName) {
                setError('Department name is required');
                return;
            }

            const departmentData = {
                DepartmentName: editForm.DepartmentName,
                ManagerID: editForm.ManagerID || null
            };

            await departmentService.update(editingDepartment, departmentData);
            await loadInitialData();
            setEditingDepartment(null);
            setError(null);
        } catch (err) {
            console.error('Error updating department:', err);
            setError(err.response?.data?.message || err.message || 'Failed to update department');
        }
    };

    const handleCancelEdit = () => {
        setEditingDepartment(null);
        setEditForm({
            DepartmentName: '',
            ManagerID: ''
        });
    };

    return (
        <div className="bg-white shadow-md rounded-lg p-6">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold">Departments</h2>
                <button
                    onClick={() => setIsAddingNew(true)}
                    className="bg-spektra-dark text-white px-4 py-2 rounded-md hover:bg-opacity-90"
                >
                    Add Department
                </button>
            </div>

            {isAddingNew && (
                <form onSubmit={handleSubmit} className="mb-6 p-4 border rounded-md">
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700">
                                Department Name
                            </label>
                            <input
                                type="text"
                                required
                                value={newDepartment.DepartmentName}
                                onChange={(e) => setNewDepartment({
                                    ...newDepartment,
                                    DepartmentName: e.target.value
                                })}
                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-spektra-dark focus:ring-spektra-dark"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">
                                Manager
                            </label>
                            <select
                                value={newDepartment.ManagerID || ''}
                                onChange={(e) => setNewDepartment({
                                    ...newDepartment,
                                    ManagerID: e.target.value ? parseInt(e.target.value) : null
                                })}
                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-spektra-dark focus:ring-spektra-dark"
                            >
                                <option value="">Select Manager</option>
                                {employees.map(emp => (
                                    <option key={emp.EmployeeID} value={emp.EmployeeID}>
                                        {emp.FirstName} {emp.LastName}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>
                    <div className="mt-4 flex justify-end space-x-3">
                        <button
                            type="button"
                            onClick={() => setIsAddingNew(false)}
                            className="bg-gray-100 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-200"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="bg-spektra-dark text-white px-4 py-2 rounded-md hover:bg-opacity-90"
                        >
                            Save Department
                        </button>
                    </div>
                </form>
            )}

            <div className="overflow-x-auto">
                <table className="min-w-full table-auto">
                    <thead className="bg-gray-100">
                        <tr>
                            <th className="px-4 py-2">Department ID</th>
                            <th className="px-4 py-2">Department Name</th>
                            <th className="px-4 py-2">Manager</th>
                            <th className="px-4 py-2">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {departments.map((dept) => (
                            <tr key={dept.DepartmentID} className="border-b hover:bg-gray-50">
                                <td className="px-4 py-2">{dept.DepartmentID}</td>
                                {editingDepartment === dept.DepartmentID ? (
                                    <>
                                        <td className="px-4 py-2">
                                            <input
                                                type="text"
                                                value={editForm.DepartmentName}
                                                onChange={(e) => setEditForm({
                                                    ...editForm,
                                                    DepartmentName: e.target.value
                                                })}
                                                className="w-full border rounded px-2 py-1"
                                            />
                                        </td>
                                        <td className="px-4 py-2">
                                            <select
                                                value={editForm.ManagerID || ''}
                                                onChange={(e) => setEditForm({
                                                    ...editForm,
                                                    ManagerID: e.target.value ? parseInt(e.target.value) : null
                                                })}
                                                className="w-full border rounded px-2 py-1"
                                            >
                                                <option value="">Select Manager</option>
                                                {employees.map(emp => (
                                                    <option key={emp.EmployeeID} value={emp.EmployeeID}>
                                                        {emp.FirstName} {emp.LastName}
                                                    </option>
                                                ))}
                                            </select>
                                        </td>
                                    </>
                                ) : (
                                    <>
                                        <td className="px-4 py-2">{dept.DepartmentName}</td>
                                        <td className="px-4 py-2">
                                            {employees.find(e => e.EmployeeID === dept.ManagerID)
                                                ? `${employees.find(e => e.EmployeeID === dept.ManagerID).FirstName} ${employees.find(e => e.EmployeeID === dept.ManagerID).LastName}`
                                                : 'Not Assigned'}
                                        </td>
                                    </>
                                )}
                                <td className="px-4 py-2">
                                    {editingDepartment === dept.DepartmentID ? (
                                        <>
                                            <button
                                                onClick={handleUpdate}
                                                className="text-green-600 hover:text-green-800 mr-2"
                                            >
                                                Save
                                            </button>
                                            <button
                                                onClick={handleCancelEdit}
                                                className="text-gray-600 hover:text-gray-800"
                                            >
                                                Cancel
                                            </button>
                                        </>
                                    ) : (
                                        <>
                                            <button
                                                onClick={() => handleEdit(dept)}
                                                className="text-blue-600 hover:text-blue-800 mr-2"
                                            >
                                                Edit
                                            </button>
                                            <button
                                                onClick={() => handleDelete(dept.DepartmentID)}
                                                className="text-red-600 hover:text-red-800"
                                            >
                                                Delete
                                            </button>
                                        </>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default DepartmentList;