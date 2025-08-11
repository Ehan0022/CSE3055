import React, { useState, useEffect } from 'react';
import { partnerService } from '../../services/api';

const PartnerList = () => {
  const [partners, setPartners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [newPartner, setNewPartner] = useState({
    PartnerName: '',
    ContactEmail: '',
    ContactPhone: '',
    Address: ''
  });
  const [editingPartner, setEditingPartner] = useState(null);
  const [editForm, setEditForm] = useState({
    PartnerName: '',
    ContactEmail: '',
    ContactPhone: '',
    Address: ''
  });

  const loadPartners = async () => {
    try {
      setLoading(true);
      const response = await partnerService.getAll();
      setPartners(response.data);
      setError(null);
    } catch (err) {
      setError(err.message || 'An error occurred while loading partners');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPartners();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await partnerService.create(newPartner);
      await loadPartners();
      setIsAddingNew(false);
      setNewPartner({
        PartnerName: '',
        ContactEmail: '',
        ContactPhone: '',
        Address: ''
      });
    } catch (err) {
      setError(err.message || 'An error occurred while creating partner');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this partner?')) {
      try {
        await partnerService.delete(id);
        await loadPartners();
      } catch (err) {
        setError(err.message || 'An error occurred while deleting partner');
      }
    }
  };

  const handleEdit = (partner) => {
    setEditingPartner(partner.PartnerID);
    setEditForm({
      PartnerName: partner.PartnerName,
      ContactEmail: partner.ContactEmail,
      ContactPhone: partner.ContactPhone,
      Address: partner.Address
    });
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      await partnerService.update(editingPartner, editForm);
      await loadPartners();
      setEditingPartner(null);
      setError(null);
    } catch (err) {
      console.error('Error updating partner:', err);
      setError(err.response?.data?.message || err.message || 'Failed to update partner');
    }
  };

  const handleCancelEdit = () => {
    setEditingPartner(null);
    setEditForm({
      PartnerName: '',
      ContactEmail: '',
      ContactPhone: '',
      Address: ''
    });
  };

  return (
    <div className="bg-white shadow-md rounded-lg p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">Business Partners</h2>
        <button
          onClick={() => setIsAddingNew(true)}
          className="bg-spektra-dark text-white px-4 py-2 rounded-md hover:bg-opacity-90"
        >
          Add Partner
        </button>
      </div>

      {isAddingNew && (
        <form onSubmit={handleSubmit} className="mb-6 p-4 border rounded-md">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Partner Name
              </label>
              <input
                type="text"
                required
                value={newPartner.PartnerName}
                onChange={(e) => setNewPartner({
                  ...newPartner,
                  PartnerName: e.target.value
                })}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-spektra-dark focus:ring-spektra-dark"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Contact Email
              </label>
              <input
                type="email"
                value={newPartner.ContactEmail}
                onChange={(e) => setNewPartner({
                  ...newPartner,
                  ContactEmail: e.target.value
                })}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-spektra-dark focus:ring-spektra-dark"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Contact Phone
              </label>
              <input
                type="tel"
                maxLength={20}
                value={newPartner.ContactPhone}
                onChange={(e) => setNewPartner({
                  ...newPartner,
                  ContactPhone: e.target.value
                })}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-spektra-dark focus:ring-spektra-dark"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Address
              </label>
              <textarea
                value={newPartner.Address}
                onChange={(e) => setNewPartner({
                  ...newPartner,
                  Address: e.target.value
                })}
                rows="3"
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
              Save Partner
            </button>
          </div>
        </form>
      )}

      <div className="overflow-x-auto">
        <table className="min-w-full table-auto">
          <thead className="bg-gray-100">
            <tr>
              <th className="px-4 py-2">Partner ID</th>
              <th className="px-4 py-2">Partner Name</th>
              <th className="px-4 py-2">Contact Email</th>
              <th className="px-4 py-2">Contact Phone</th>
              <th className="px-4 py-2">Address</th>
              <th className="px-4 py-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {partners.map((partner) => (
              <tr key={partner.PartnerID} className="border-b hover:bg-gray-50">
                <td className="px-4 py-2">{partner.PartnerID}</td>
                {editingPartner === partner.PartnerID ? (
                  <>
                    <td className="px-4 py-2">
                      <input
                        type="text"
                        value={editForm.PartnerName}
                        onChange={(e) => setEditForm({
                          ...editForm,
                          PartnerName: e.target.value
                        })}
                        className="w-full border rounded px-2 py-1"
                      />
                    </td>
                    <td className="px-4 py-2">
                      <input
                        type="email"
                        value={editForm.ContactEmail}
                        onChange={(e) => setEditForm({
                          ...editForm,
                          ContactEmail: e.target.value
                        })}
                        className="w-full border rounded px-2 py-1"
                      />
                    </td>
                    <td className="px-4 py-2">
                      <input
                        type="tel"
                        value={editForm.ContactPhone}
                        onChange={(e) => setEditForm({
                          ...editForm,
                          ContactPhone: e.target.value
                        })}
                        className="w-full border rounded px-2 py-1"
                      />
                    </td>
                    <td className="px-4 py-2">
                      <textarea
                        value={editForm.Address}
                        onChange={(e) => setEditForm({
                          ...editForm,
                          Address: e.target.value
                        })}
                        className="w-full border rounded px-2 py-1"
                      />
                    </td>
                  </>
                ) : (
                  <>
                    <td className="px-4 py-2">{partner.PartnerName}</td>
                    <td className="px-4 py-2">{partner.ContactEmail}</td>
                    <td className="px-4 py-2">{partner.ContactPhone}</td>
                    <td className="px-4 py-2">{partner.Address}</td>
                  </>
                )}
                <td className="px-4 py-2">
                  {editingPartner === partner.PartnerID ? (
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
                        onClick={() => handleEdit(partner)}
                        className="text-blue-600 hover:text-blue-800 mr-2"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(partner.PartnerID)}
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

export default PartnerList;