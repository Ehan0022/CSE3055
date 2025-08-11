import React, { useState, useEffect } from 'react';
import { invoiceService, employeeService, partnerService } from '../../services/api';

const InvoiceList = () => {
  const [invoices, setInvoices] = useState([]);
  const [employees, setEmployees] = useState([]); // For employee selection
  const [partners, setPartners] = useState([]); // For partner selection
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [newInvoice, setNewInvoice] = useState({
    employeeId: '',
    partnerId: '',
    invoiceDate: new Date().toISOString().split('T')[0],
    description: '',
    status: 'Pending'
  });
  const [editingInvoice, setEditingInvoice] = useState(null);
  const [editForm, setEditForm] = useState({
    employeeId: '',
    partnerId: '',
    invoiceDate: '',
    description: '',
    status: ''
  });

  const loadInitialData = async () => {
    try {
      const [invoicesRes, employeesRes, partnersRes] = await Promise.all([
        invoiceService.getAll(),
        employeeService.getAll(),
        partnerService.getAll()
      ]);
      setInvoices(invoicesRes.data);
      setEmployees(employeesRes.data);
      setPartners(partnersRes.data);
    } catch (err) {
      console.error('Error loading data:', err);
    }
  };

  useEffect(() => {
    loadInitialData();
  }, []);

  const statusOptions = ['Pending', 'Paid', 'Cancelled', 'Overdue'];

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await invoiceService.create({
        ...newInvoice,
        employeeId: parseInt(newInvoice.employeeId),
        partnerId: parseInt(newInvoice.partnerId),
        totalAmount: parseFloat(newInvoice.totalAmount)
      });
      await loadInitialData();
      setIsAddingNew(false);
      setNewInvoice({
        employeeId: '',
        partnerId: '',
        invoiceDate: new Date().toISOString().split('T')[0],
        totalAmount: '',
        status: 'Pending'
      });
    } catch (err) {
      console.error('Error creating invoice:', err);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this invoice?')) {
      try {
        await invoiceService.delete(id);
        await loadInitialData();
      } catch (err) {
        console.error('Error deleting invoice:', err);
      }
    }
  };

  const handleEdit = (invoice) => {
    setEditingInvoice(invoice.InvoiceID);
    setEditForm({
      employeeId: invoice.EmployeeID?.toString() || '',
      partnerId: invoice.PartnerID?.toString() || '',
      invoiceDate: invoice.InvoiceDate ? new Date(invoice.InvoiceDate).toISOString().split('T')[0] : '',
      description: invoice.Description || '',
      status: invoice.Status || 'Pending'
    });
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      await invoiceService.update(editingInvoice, {
        employeeId: parseInt(editForm.employeeId),
        partnerId: parseInt(editForm.partnerId),
        invoiceDate: editForm.invoiceDate,
        description: editForm.description,
        status: editForm.status
      });
      await loadInitialData();
      setEditingInvoice(null);
    } catch (err) {
      console.error('Error updating invoice:', err);
    }
  };

  const handleCancelEdit = () => {
    setEditingInvoice(null);
    setEditForm({
      employeeId: '',
      partnerId: '',
      invoiceDate: '',
      totalAmount: '',
      status: ''
    });
  };

  return (
    <div className="bg-white shadow-md rounded-lg p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">Invoices</h2>
        <button
          onClick={() => setIsAddingNew(true)}
          className="bg-spektra-dark text-white px-4 py-2 rounded-md hover:bg-opacity-90"
        >
          Create Invoice
        </button>
      </div>

      {isAddingNew && (
        <form onSubmit={handleSubmit} className="mb-6 p-4 border rounded-md">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Employee
              </label>
              <select
                required
                value={newInvoice.employeeId}
                onChange={(e) => setNewInvoice({
                  ...newInvoice,
                  employeeId: e.target.value
                })}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-spektra-dark focus:ring-spektra-dark"
              >
                <option value="">Select Employee</option>
                {employees.map(emp => (
                  <option key={emp.EmployeeID} value={emp.EmployeeID}>
                    {`${emp.FirstName} ${emp.LastName}`}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Partner
              </label>
              <select
                required
                value={newInvoice.partnerId}
                onChange={(e) => setNewInvoice({
                  ...newInvoice,
                  partnerId: e.target.value
                })}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-spektra-dark focus:ring-spektra-dark"
              >
                <option value="">Select Partner</option>
                {partners.map(partner => (
                  <option key={partner.PartnerID} value={partner.PartnerID}>
                    {partner.PartnerName}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Invoice Date
              </label>
              <input
                type="date"
                required
                value={newInvoice.invoiceDate}
                onChange={(e) => setNewInvoice({
                  ...newInvoice,
                  invoiceDate: e.target.value
                })}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-spektra-dark focus:ring-spektra-dark"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Description
              </label>
              <input
                type="text"
                value={newInvoice.description}
                onChange={(e) => setNewInvoice({
                  ...newInvoice,
                  description: e.target.value
                })}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-spektra-dark focus:ring-spektra-dark"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Status
              </label>
              <select
                required
                value={newInvoice.status}
                onChange={(e) => setNewInvoice({
                  ...newInvoice,
                  status: e.target.value
                })}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-spektra-dark focus:ring-spektra-dark"
              >
                {statusOptions.map(status => (
                  <option key={status} value={status}>
                    {status}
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
              Create Invoice
            </button>
          </div>
        </form>
      )}

      <div className="overflow-x-auto">
        <table className="min-w-full table-auto">
          <thead className="bg-gray-100">
            <tr>
              <th className="px-4 py-2">Invoice ID</th>
              <th className="px-4 py-2">Employee</th>
              <th className="px-4 py-2">Partner</th>
              <th className="px-4 py-2">Invoice Date</th>
              <th className="px-4 py-2">Description</th>
              <th className="px-4 py-2">Status</th>
              <th className="px-4 py-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {invoices.map((invoice) => (
              <tr key={invoice.InvoiceID} className="border-b hover:bg-gray-50">
                <td className="px-4 py-2">{invoice.InvoiceID}</td>
                {editingInvoice === invoice.InvoiceID ? (
                  <>
                    <td className="px-4 py-2">
                      <select
                        value={editForm.employeeId}
                        onChange={(e) => setEditForm({
                          ...editForm,
                          employeeId: e.target.value
                        })}
                        className="w-full border rounded px-2 py-1"
                      >
                        {employees.map(emp => (
                          <option key={emp.EmployeeID} value={emp.EmployeeID}>
                            {`${emp.FirstName} ${emp.LastName}`}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-2">
                      <select
                        value={editForm.partnerId}
                        onChange={(e) => setEditForm({
                          ...editForm,
                          partnerId: e.target.value
                        })}
                        className="w-full border rounded px-2 py-1"
                      >
                        {partners.map(partner => (
                          <option key={partner.PartnerID} value={partner.PartnerID}>
                            {partner.PartnerName}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-2">
                      <input
                        type="date"
                        value={editForm.invoiceDate}
                        onChange={(e) => setEditForm({
                          ...editForm,
                          invoiceDate: e.target.value
                        })}
                        className="w-full border rounded px-2 py-1"
                      />
                    </td>
                    <td className="px-4 py-2">
                      <input
                        type="text"
                        value={editForm.description}
                        onChange={(e) => setEditForm({
                          ...editForm,
                          description: e.target.value
                        })}
                        className="w-full border rounded px-2 py-1"
                      />
                    </td>
                    <td className="px-4 py-2">
                      <select
                        value={editForm.status}
                        onChange={(e) => setEditForm({
                          ...editForm,
                          status: e.target.value
                        })}
                        className="w-full border rounded px-2 py-1"
                      >
                        {statusOptions.map(status => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>
                    </td>
                  </>
                ) : (
                  <>
                    <td className="px-4 py-2">
                      {employees.find(e => e.EmployeeID === invoice.EmployeeID)
                        ? `${employees.find(e => e.EmployeeID === invoice.EmployeeID).FirstName}
                           ${employees.find(e => e.EmployeeID === invoice.EmployeeID).LastName}`
                        : 'Unknown'}
                    </td>
                    <td className="px-4 py-2">
                      {partners.find(p => p.PartnerID === invoice.PartnerID)?.PartnerName || 'Unknown'}
                    </td>
                    <td className="px-4 py-2">{new Date(invoice.InvoiceDate).toLocaleDateString()}</td>
                    <td className="px-4 py-2">{invoice.Description}</td>
                    <td className="px-4 py-2">
                      <span className={`px-2 py-1 rounded-full text-sm ${
                        invoice.Status === 'Paid' ? 'bg-green-100 text-green-800' :
                        invoice.Status === 'Pending' ? 'bg-yellow-100 text-yellow-800' :
                        invoice.Status === 'Overdue' ? 'bg-red-100 text-red-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {invoice.Status}
                      </span>
                    </td>
                  </>
                )}
                <td className="px-4 py-2">
                  {editingInvoice === invoice.InvoiceID ? (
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
                        onClick={() => handleEdit(invoice)}
                        className="text-blue-600 hover:text-blue-800 mr-2"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(invoice.InvoiceID)}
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

export default InvoiceList;