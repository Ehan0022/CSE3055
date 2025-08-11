import React, { useState, useEffect } from 'react';
import { gameModeService, gameService } from '../../services/api';

const GameModeList = () => {
  const [gameModes, setGameModes] = useState([]);
  const [games, setGames] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [newGameMode, setNewGameMode] = useState({
    GameID: '',
    ModeName: '',
    Description: ''
  });
  const [editingMode, setEditingMode] = useState(null);
  const [editForm, setEditForm] = useState({
    GameID: '',
    ModeName: '',
    Description: ''
  });

  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    try {
      setLoading(true);
      const [gameModesRes, gamesRes] = await Promise.all([
        gameModeService.getAll(),
        gameService.getAll()
      ]);

      if (!gameModesRes.data || !gamesRes.data) {
        throw new Error('Data not received from server');
      }

      setGameModes(gameModesRes.data);
      setGames(gamesRes.data);
      setError(null);
    } catch (err) {
      console.error('Error loading data:', err);
      setError(err.response?.data?.message || err.message || 'An error occurred while loading data');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (!newGameMode.GameID || !newGameMode.ModeName || !newGameMode.Description) {
        throw new Error('Please fill in all required fields');
      }

      const response = await gameModeService.create({
        ...newGameMode,
        GameID: parseInt(newGameMode.GameID),
        IsActive: true
      });

      if (!response.data) {
        throw new Error('No response from server');
      }

      await loadInitialData();
      setIsAddingNew(false);
      setNewGameMode({
        GameID: '',
        ModeName: '',
        Description: ''
      });
      setError(null);
    } catch (err) {
      console.error('Error creating game mode:', err);
      setError(err.response?.data?.message || err.message || 'An error occurred while creating game mode');
    }
  };

  const handleEdit = (mode) => {
    setEditingMode(mode.ModeID);
    setEditForm({
      GameID: mode.GameID,
      ModeName: mode.ModeName,
      Description: mode.Description
    });
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      await gameModeService.update(editingMode, editForm);
      await loadInitialData();
      setEditingMode(null);
      setError(null);
    } catch (err) {
      console.error('Error updating game mode:', err);
      setError(err.message || 'Failed to update game mode');
    }
  };

  const handleCancelEdit = () => {
    setEditingMode(null);
    setEditForm({
      GameID: '',
      ModeName: '',
      Description: ''
    });
  };

  const handleDelete = async (modeId) => {
    if (window.confirm('Are you sure you want to delete this game mode?')) {
      try {
        await gameModeService.delete(modeId);
        await loadInitialData();
      } catch (err) {
        setError(err.message || 'Failed to delete game mode');
      }
    }
  };

  if (loading) return <div className="text-center p-4">Loading...</div>;
  if (error) return <div className="text-red-500 p-4">Error: {error}</div>;

  return (
    <div className="bg-white shadow-md rounded-lg p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">Game Modes</h2>
        <button
          onClick={() => setIsAddingNew(true)}
          className="bg-spektra-dark text-white px-4 py-2 rounded-md hover:bg-opacity-90"
        >
          Add Game Mode
        </button>
      </div>

      {isAddingNew && (
        <form onSubmit={handleSubmit} className="mb-6 p-4 border rounded-md">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Game
              </label>
              <select
                required
                value={newGameMode.GameID}
                onChange={(e) => setNewGameMode({
                  ...newGameMode,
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
              <label className="block text-sm font-medium text-gray-700">
                Mode Name
              </label>
              <input
                type="text"
                required
                value={newGameMode.ModeName}
                onChange={(e) => setNewGameMode({
                  ...newGameMode,
                  ModeName: e.target.value
                })}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-spektra-dark focus:ring-spektra-dark"
              />
            </div>
            <div className="col-span-2">
              <label className="block text-sm font-medium text-gray-700">
                Description
              </label>
              <textarea
                required
                value={newGameMode.Description}
                onChange={(e) => setNewGameMode({
                  ...newGameMode,
                  Description: e.target.value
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
              Save Game Mode
            </button>
          </div>
        </form>
      )}

      <div className="overflow-x-auto">
        <table className="min-w-full table-auto">
          <thead className="bg-gray-100">
            <tr>
              <th className="px-4 py-2">Mode ID</th>
              <th className="px-4 py-2">Game</th>
              <th className="px-4 py-2">Mode Name</th>
              <th className="px-4 py-2">Description</th>
              <th className="px-4 py-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {gameModes.map((mode) => (
              <tr key={mode.ModeID} className="border-b hover:bg-gray-50">
                <td className="px-4 py-2">{mode.ModeID}</td>
                {editingMode === mode.ModeID ? (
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
                        type="text"
                        value={editForm.ModeName}
                        onChange={(e) => setEditForm({...editForm, ModeName: e.target.value})}
                        className="w-full border rounded px-2 py-1"
                      />
                    </td>
                    <td className="px-4 py-2">
                      <textarea
                        value={editForm.Description}
                        onChange={(e) => setEditForm({...editForm, Description: e.target.value})}
                        className="w-full border rounded px-2 py-1"
                        rows="2"
                      />
                    </td>
                  </>
                ) : (
                  <>
                    <td className="px-4 py-2">
                      {games.find(g => g.GameID === mode.GameID)?.GameName || 'Unknown'}
                    </td>
                    <td className="px-4 py-2">{mode.ModeName}</td>
                    <td className="px-4 py-2">{mode.Description}</td>
                  </>
                )}
                <td className="px-4 py-2">
                  {editingMode === mode.ModeID ? (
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
                        onClick={() => handleEdit(mode)}
                        className="text-blue-600 hover:text-blue-800 mr-2"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(mode.ModeID)}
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

export default GameModeList;