import React, { useState, useEffect } from 'react';
import { financialService, gameService } from '../../services/api';

const FinancialList = () => {
  const [financials, setFinancials] = useState([]);
  const [games, setGames] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [newFinancial, setNewFinancial] = useState({
    GameID: '',
    Revenue: 0,
    Expense: 0,
    Date: new Date().toISOString().split('T')[0]
  });
  const [editingFinancial, setEditingFinancial] = useState(null);
  const [editForm, setEditForm] = useState({
    GameID: '',
    Revenue: 0,
    Expense: 0,
    Date: ''
  });

  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    try {
      setLoading(true);
      const [financialsRes, gamesRes] = await Promise.all([
        financialService.getAll(),
        gameService.getAll()
      ]);

      if (!financialsRes?.data || !gamesRes?.data) {
        throw new Error('Data not received from server');
      }

      setFinancials(financialsRes.data);
      setGames(gamesRes.data);
      setError(null);
    } catch (err) {
      console.error('Error loading data:', err);
      setError(err.message || 'An error occurred while loading data');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await financialService.create({
        ...newFinancial,
        GameID: parseInt(newFinancial.GameID),
        Revenue: parseFloat(newFinancial.Revenue),
        Expense: parseFloat(newFinancial.Expense)
      });

      if (!response?.data) {
        throw new Error('No response from server');
      }

      await loadInitialData();
      setIsAddingNew(false);
      setNewFinancial({
        GameID: '',
        Revenue: 0,
        Expense: 0,
        Date: new Date().toISOString().split('T')[0]
      });
    } catch (err) {
      setError(err.message || 'An error occurred while creating financial record');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this financial record?')) {
      try {
        await financialService.delete(id);
        await loadInitialData();
      } catch (err) {
        setError(err.message || 'An error occurred while deleting financial record');
      }
    }
  };

  const handleEdit = (financial) => {
    setEditingFinancial(financial.FinancialID);
    setEditForm({
      GameID: financial.GameID,
      Revenue: financial.Revenue,
      Expense: financial.Expense,
      Date: new Date(financial.Date).toISOString().split('T')[0]
    });
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      await financialService.update(editingFinancial, {
        ...editForm,
        GameID: parseInt(editForm.GameID),
        Revenue: parseFloat(editForm.Revenue),
        Expense: parseFloat(editForm.Expense)
      });
      await loadInitialData();
      setEditingFinancial(null);
      setError(null);
    } catch (err) {
      console.error('Error updating financial record:', err);
      setError(err.message || 'Failed to update financial record');
    }
  };

  const handleCancelEdit = () => {
    setEditingFinancial(null);
    setEditForm({
      GameID: '',
      Revenue: 0,
      Expense: 0,
      Date: ''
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
        <h2 className="text-2xl font-bold">Financial Records</h2>
        <button
          onClick={() => setIsAddingNew(true)}
          className="bg-spektra-dark text-white px-4 py-2 rounded-md hover:bg-opacity-90"
        >
          Add Financial Record
        </button>
      </div>

      {isAddingNew && (
        <form onSubmit={handleSubmit} className="mb-6 p-4 border rounded-md">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Game</label>
              <select
                required
                value={newFinancial.GameID}
                onChange={(e) => setNewFinancial({
                  ...newFinancial,
                  GameID: e.target.value
                })}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-spektra-dark focus:ring-spektra-dark"
              >
                <option value="">Select Game</option>
                {games.map(game => (
                  <option key={game.GameID} value={game.GameID}>
                    {game.GameName}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Date</label>
              <input
                type="date"
                required
                max={new Date().toISOString().split('T')[0]}
                value={newFinancial.Date}
                onChange={(e) => setNewFinancial({
                  ...newFinancial,
                  Date: e.target.value
                })}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-spektra-dark focus:ring-spektra-dark"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Revenue</label>
              <input
                type="number"
                required
                min="0"
                step="0.01"
                value={newFinancial.Revenue}
                onChange={(e) => setNewFinancial({
                  ...newFinancial,
                  Revenue: e.target.value
                })}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-spektra-dark focus:ring-spektra-dark"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Expense</label>
              <input
                type="number"
                required
                min="0"
                step="0.01"
                value={newFinancial.Expense}
                onChange={(e) => setNewFinancial({
                  ...newFinancial,
                  Expense: e.target.value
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
              Save Financial Record
            </button>
          </div>
        </form>
      )}

      <div className="overflow-x-auto">
        <table className="min-w-full table-auto">
          <thead className="bg-gray-100">
            <tr>
              <th className="px-4 py-2">ID</th>
              <th className="px-4 py-2">Game</th>
              <th className="px-4 py-2">Date</th>
              <th className="px-4 py-2">Revenue</th>
              <th className="px-4 py-2">Expense</th>
              <th className="px-4 py-2">Net Revenue</th>
              <th className="px-4 py-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {financials.map((financial) => (
              <tr key={`financial-${financial.FinancialID}`} className="border-b hover:bg-gray-50">
                <td className="px-4 py-2">{financial.FinancialID}</td>
                {editingFinancial === financial.FinancialID ? (
                  <>
                    <td className="px-4 py-2">
                      <select
                        value={editForm.GameID}
                        onChange={(e) => setEditForm({...editForm, GameID: e.target.value})}
                        className="w-full border rounded px-2 py-1"
                      >
                        {games.map(game => (
                          <option key={game.GameID} value={game.GameID}>
                            {game.GameName}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-2">
                      <input
                        type="date"
                        value={editForm.Date}
                        max={new Date().toISOString().split('T')[0]}
                        onChange={(e) => setEditForm({...editForm, Date: e.target.value})}
                        className="w-full border rounded px-2 py-1"
                      />
                    </td>
                    <td className="px-4 py-2">
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={editForm.Revenue}
                        onChange={(e) => setEditForm({...editForm, Revenue: e.target.value})}
                        className="w-full border rounded px-2 py-1"
                      />
                    </td>
                    <td className="px-4 py-2">
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={editForm.Expense}
                        onChange={(e) => setEditForm({...editForm, Expense: e.target.value})}
                        className="w-full border rounded px-2 py-1"
                      />
                    </td>
                    <td className="px-4 py-2 font-semibold">
                      {new Intl.NumberFormat('en-US', {
                        style: 'currency',
                        currency: 'USD'
                      }).format(editForm.Revenue - editForm.Expense)}
                    </td>
                  </>
                ) : (
                  <>
                    <td className="px-4 py-2">
                      {games.find(g => g.GameID === financial.GameID)?.GameName || 'Unknown'}
                    </td>
                    <td className="px-4 py-2">{new Date(financial.Date).toLocaleDateString()}</td>
                    <td className="px-4 py-2">
                      {new Intl.NumberFormat('en-US', {
                        style: 'currency',
                        currency: 'USD'
                      }).format(financial.Revenue)}
                    </td>
                    <td className="px-4 py-2">
                      {new Intl.NumberFormat('en-US', {
                        style: 'currency',
                        currency: 'USD'
                      }).format(financial.Expense)}
                    </td>
                    <td className="px-4 py-2 font-semibold">
                      {new Intl.NumberFormat('en-US', {
                        style: 'currency',
                        currency: 'USD'
                      }).format(financial.NetRevenue)}
                    </td>
                  </>
                )}
                <td className="px-4 py-2">
                  {editingFinancial === financial.FinancialID ? (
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
                        onClick={() => handleEdit(financial)}
                        className="text-blue-600 hover:text-blue-800 mr-2"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(financial.FinancialID)}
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

export default FinancialList;