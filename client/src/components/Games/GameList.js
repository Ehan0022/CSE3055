import React, { useState, useEffect } from 'react';
import { gameService } from '../../services/api';

const GameList = () => {
  const [games, setGames] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [newGame, setNewGame] = useState({
    GameName: '',
    ReleaseDate: new Date().toISOString().split('T')[0],
    Genre: '',
    Platform: ''
  });
  const [editingGame, setEditingGame] = useState(null);
  const [editForm, setEditForm] = useState({
    GameName: '',
    ReleaseDate: '',
    Genre: '',
    Platform: ''
  });

  const validPlatforms = ['PC', 'Mobile', 'Console', 'Multi-platform'];

  useEffect(() => {
    loadGames();
  }, []);

  const loadGames = async () => {
    try {
      setLoading(true);
      const response = await gameService.getAll();
      setGames(response.data);
      setError(null);
    } catch (err) {
      setError(err.message || 'An error occurred while loading games');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await gameService.create(newGame);
      await loadGames();
      setIsAddingNew(false);
      setNewGame({
        GameName: '',
        ReleaseDate: new Date().toISOString().split('T')[0],
        Genre: '',
        Platform: ''
      });
    } catch (err) {
      setError(err.message || 'An error occurred while creating game');
    }
  };

  const handleEdit = (game) => {
    setEditingGame(game.GameID);
    setEditForm({
      GameName: game.GameName,
      ReleaseDate: new Date(game.ReleaseDate).toISOString().split('T')[0],
      Genre: game.Genre,
      Platform: game.Platform
    });
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      await gameService.update(editingGame, editForm);
      await loadGames();
      setEditingGame(null);
      setError(null);
    } catch (err) {
      setError(err.message || 'An error occurred while updating game');
    }
  };

  const handleCancelEdit = () => {
    setEditingGame(null);
    setEditForm({
      GameName: '',
      ReleaseDate: '',
      Genre: '',
      Platform: ''
    });
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this game?')) {
        try {
            await gameService.delete(id);
            await loadGames();
            setError('');
        } catch (err) {
            setError('This game cannot be deleted because it is being used by players. Please remove player references first.');
            console.error('Error deleting game:', err);
        }
    }
  };

  if (loading) return <div className="text-center p-4">Loading...</div>;
  if (error) return <div className="text-red-500 p-4">Error: {error}</div>;

  return (
    <div className="bg-white shadow-md rounded-lg p-6">
      {error && (
        <div className="mb-4 p-4 text-red-700 bg-red-100 rounded-md">
          {error}
        </div>
      )}
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">Games</h2>
        <button
          onClick={() => setIsAddingNew(true)}
          className="bg-spektra-dark text-white px-4 py-2 rounded-md hover:bg-opacity-90"
        >
          Add Game
        </button>
      </div>

      {isAddingNew && (
        <form onSubmit={handleSubmit} className="mb-6 p-4 border rounded-md">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Game Name
              </label>
              <input
                type="text"
                required
                value={newGame.GameName}
                onChange={(e) => setNewGame({
                  ...newGame,
                  GameName: e.target.value
                })}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-spektra-dark focus:ring-spektra-dark"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Release Date
              </label>
              <input
                type="date"
                required
                max={new Date().toISOString().split('T')[0]}
                value={newGame.ReleaseDate}
                onChange={(e) => setNewGame({
                  ...newGame,
                  ReleaseDate: e.target.value
                })}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-spektra-dark focus:ring-spektra-dark"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Genre
              </label>
              <input
                type="text"
                required
                value={newGame.Genre}
                onChange={(e) => setNewGame({
                  ...newGame,
                  Genre: e.target.value
                })}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-spektra-dark focus:ring-spektra-dark"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Platform
              </label>
              <select
                required
                value={newGame.Platform}
                onChange={(e) => setNewGame({
                  ...newGame,
                  Platform: e.target.value
                })}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-spektra-dark focus:ring-spektra-dark"
              >
                <option value="">Select Platform</option>
                {validPlatforms.map(platform => (
                  <option key={platform} value={platform}>
                    {platform}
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
              Save Game
            </button>
          </div>
        </form>
      )}

      <div className="overflow-x-auto">
        <table className="min-w-full table-auto">
          <thead className="bg-gray-100">
            <tr>
              <th className="px-4 py-2">Game ID</th>
              <th className="px-4 py-2">Game Name</th>
              <th className="px-4 py-2">Release Date</th>
              <th className="px-4 py-2">Genre</th>
              <th className="px-4 py-2">Platform</th>
              <th className="px-4 py-2">Player Count</th>
              <th className="px-4 py-2">Net Revenue</th>
              <th className="px-4 py-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {games.map((game) => (
              <tr key={game.GameID} className="border-b hover:bg-gray-50">
                <td className="px-4 py-2">{game.GameID}</td>
                {editingGame === game.GameID ? (
                  <>
                    <td className="px-4 py-2">
                      <input
                        type="text"
                        value={editForm.GameName}
                        onChange={(e) => setEditForm({...editForm, GameName: e.target.value})}
                        className="w-full border rounded px-2 py-1"
                      />
                    </td>
                    <td className="px-4 py-2">
                      <input
                        type="date"
                        value={editForm.ReleaseDate}
                        max={new Date().toISOString().split('T')[0]}
                        onChange={(e) => setEditForm({...editForm, ReleaseDate: e.target.value})}
                        className="w-full border rounded px-2 py-1"
                      />
                    </td>
                    <td className="px-4 py-2">
                      <input
                        type="text"
                        value={editForm.Genre}
                        onChange={(e) => setEditForm({...editForm, Genre: e.target.value})}
                        className="w-full border rounded px-2 py-1"
                      />
                    </td>
                    <td className="px-4 py-2">
                      <select
                        value={editForm.Platform}
                        onChange={(e) => setEditForm({...editForm, Platform: e.target.value})}
                        className="w-full border rounded px-2 py-1"
                      >
                        {validPlatforms.map(platform => (
                          <option key={platform} value={platform}>
                            {platform}
                          </option>
                        ))}
                      </select>
                    </td>
                  </>
                ) : (
                  <>
                    <td className="px-4 py-2">{game.GameName}</td>
                    <td className="px-4 py-2">{new Date(game.ReleaseDate).toLocaleDateString()}</td>
                    <td className="px-4 py-2">{game.Genre}</td>
                    <td className="px-4 py-2">{game.Platform}</td>
                  </>
                )}
                <td className="px-4 py-2">{game.PlayerCount || 0}</td>
                <td className="px-4 py-2">${(game.NetRevenue || 0).toLocaleString()}</td>
                <td className="px-4 py-2">
                  {editingGame === game.GameID ? (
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
                        onClick={() => handleEdit(game)}
                        className="text-blue-600 hover:text-blue-800 mr-2"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(game.GameID)}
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

export default GameList;