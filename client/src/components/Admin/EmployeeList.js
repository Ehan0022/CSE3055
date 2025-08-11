import React, { useState, useEffect } from 'react';
import { employeeService, departmentService } from '../../services/api';

const EmployeeList = () => {
  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [newEmployee, setNewEmployee] = useState({
    DepartmentID: '',
    FirstName: '',
    LastName: '',
    Email: '',
    HireDate: new Date().toISOString().split('T')[0]
  });
  const [editingEmployee, setEditingEmployee] = useState(null);
  const [editForm, setEditForm] = useState({
    DepartmentID: '',
    FirstName: '',
    LastName: '',
    Email: '',
    HireDate: ''
  });

  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    try {
      setLoading(true);
      const [employeesRes, departmentsRes] = await Promise.all([
        employeeService.getAll(),
        departmentService.getAll()
      ]);
      setEmployees(employeesRes.data);
      setDepartments(departmentsRes.data);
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
      await employeeService.create({
        ...newEmployee,
        DepartmentID: parseInt(newEmployee.DepartmentID)
      });
      await loadInitialData();
      setIsAddingNew(false);
      setNewEmployee({
        DepartmentID: '',
        FirstName: '',
        LastName: '',
        Email: '',
        HireDate: new Date().toISOString().split('T')[0]
      });
    } catch (err) {
      setError(err.message || 'An error occurred while creating employee');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this employee?')) {
      try {
        await employeeService.delete(id);
        await loadInitialData();
      } catch (err) {
        setError(err.message || 'An error occurred while deleting employee');
      }
    }
  };

  const handleEdit = (emp) => {
    setEditingEmployee(emp.EmployeeID);
    setEditForm({
      DepartmentID: emp.DepartmentID,
      FirstName: emp.FirstName,
      LastName: emp.LastName,
      Email: emp.Email,
      HireDate: new Date(emp.HireDate).toISOString().split('T')[0]
    });
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      await employeeService.update(editingEmployee, {
        ...editForm,
        DepartmentID: parseInt(editForm.DepartmentID)
      });
      await loadInitialData();
      setEditingEmployee(null);
      setError(null);
    } catch (err) {
      console.error('Error updating employee:', err);
      setError(err.response?.data?.message || err.message || 'Failed to update employee');
    }
  };

  const handleCancelEdit = () => {
    setEditingEmployee(null);
    setEditForm({
      DepartmentID: '',
      FirstName: '',
      LastName: '',
      Email: '',
      HireDate: ''
    });
  };

  if (loading) return (
    <div className="flex justify-center items-center h-64">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-spektra-dark"></div>
    </div>
  );

  if (error) return (
    <div className="bg-red-50 border-l-4 border-red-500 p-4 my-4">
      <div className="flex">
        <div className="flex-shrink-0">
          <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
          </svg>
        </div>
        <div className="ml-3">
          <p className="text-sm text-red-700">{error}</p>
        </div>
      </div>
    </div>
  );

  return (
    <div className="bg-white shadow-md rounded-lg p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">Employees</h2>
        <button
          onClick={() => setIsAddingNew(true)}
          className="bg-spektra-dark text-white px-4 py-2 rounded-md hover:bg-opacity-90"
        >
          Add Employee
        </button>
      </div>

      {isAddingNew && (
        <form onSubmit={handleSubmit} className="mb-6 p-4 border rounded-md">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Department
              </label>
              <select
                required
                value={newEmployee.DepartmentID}
                onChange={(e) => setNewEmployee({
                  ...newEmployee,
                  DepartmentID: e.target.value
                })}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-spektra-dark focus:ring-spektra-dark"
              >
                <option value="">Select Department</option>
                {departments.map(dept => (
                  <option key={dept.DepartmentID} value={dept.DepartmentID}>
                    {dept.DepartmentName}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">
                First Name
              </label>
              <input
                type="text"
                required
                value={newEmployee.FirstName}
                onChange={(e) => setNewEmployee({
                  ...newEmployee,
                  FirstName: e.target.value
                })}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-spektra-dark focus:ring-spektra-dark"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Last Name
              </label>
              <input
                type="text"
                required
                value={newEmployee.LastName}
                onChange={(e) => setNewEmployee({
                  ...newEmployee,
                  LastName: e.target.value
                })}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-spektra-dark focus:ring-spektra-dark"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Email
              </label>
              <input
                type="email"
                required
                value={newEmployee.Email}
                onChange={(e) => setNewEmployee({
                  ...newEmployee,
                  Email: e.target.value
                })}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-spektra-dark focus:ring-spektra-dark"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Hire Date
              </label>
              <input
                type="date"
                required
                max={new Date().toISOString().split('T')[0]}
                value={newEmployee.HireDate}
                onChange={(e) => setNewEmployee({
                  ...newEmployee,
                  HireDate: e.target.value
                })}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-spektra-dark focus:ring-spektra-dark"
              />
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
              Save Employee
            </button>
          </div>
        </form>
      )}

      <div className="overflow-x-auto">
        <table className="min-w-full table-auto">
          <thead className="bg-gray-100">
            <tr>
              <th className="px-4 py-2">Employee ID</th>
              <th className="px-4 py-2">Department</th>
              <th className="px-4 py-2">First Name</th>
              <th className="px-4 py-2">Last Name</th>
              <th className="px-4 py-2">Email</th>
              <th className="px-4 py-2">Hire Date</th>
              <th className="px-4 py-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {employees.map((emp) => (
              <tr key={emp.EmployeeID} className="border-b hover:bg-gray-50">
                <td className="px-4 py-2">{emp.EmployeeID}</td>
                {editingEmployee === emp.EmployeeID ? (
                  <>
                    <td className="px-4 py-2">
                      <select
                        value={editForm.DepartmentID}
                        onChange={(e) => setEditForm({
                          ...editForm,
                          DepartmentID: e.target.value
                        })}
                        className="w-full border rounded px-2 py-1"
                      >
                        {departments.map(dept => (
                          <option key={dept.DepartmentID} value={dept.DepartmentID}>
                            {dept.DepartmentName}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-2">
                      <input
                        type="text"
                        value={editForm.FirstName}
                        onChange={(e) => setEditForm({
                          ...editForm,
                          FirstName: e.target.value
                        })}
                        className="w-full border rounded px-2 py-1"
                      />
                    </td>
                    <td className="px-4 py-2">
                      <input
                        type="text"
                        value={editForm.LastName}
                        onChange={(e) => setEditForm({
                          ...editForm,
                          LastName: e.target.value
                        })}
                        className="w-full border rounded px-2 py-1"
                      />
                    </td>
                    <td className="px-4 py-2">
                      <input
                        type="email"
                        value={editForm.Email}
                        onChange={(e) => setEditForm({
                          ...editForm,
                          Email: e.target.value
                        })}
                        className="w-full border rounded px-2 py-1"
                      />
                    </td>
                    <td className="px-4 py-2">
                      <input
                        type="date"
                        value={editForm.HireDate}
                        max={new Date().toISOString().split('T')[0]}
                        onChange={(e) => setEditForm({
                          ...editForm,
                          HireDate: e.target.value
                        })}
                        className="w-full border rounded px-2 py-1"
                      />
                    </td>
                  </>
                ) : (
                  <>
                    <td className="px-4 py-2">
                      {departments.find(d => d.DepartmentID === emp.DepartmentID)?.DepartmentName || 'Unknown'}
                    </td>
                    <td className="px-4 py-2">{emp.FirstName}</td>
                    <td className="px-4 py-2">{emp.LastName}</td>
                    <td className="px-4 py-2">{emp.Email}</td>
                    <td className="px-4 py-2">{new Date(emp.HireDate).toLocaleDateString()}</td>
                  </>
                )}
                <td className="px-4 py-2">
                  {editingEmployee === emp.EmployeeID ? (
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
                        onClick={() => handleEdit(emp)}
                        className="text-blue-600 hover:text-blue-800 mr-2"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(emp.EmployeeID)}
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

export default EmployeeList;