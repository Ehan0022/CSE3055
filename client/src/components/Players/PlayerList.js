import React, { useState, useEffect } from 'react';
import { playerService, gameService } from '../../services/api';

const PlayerList = () => {
  const [players, setPlayers] = useState([]);
  const [games, setGames] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [newPlayer, setNewPlayer] = useState({
    GameID: '',
    Username: '',
    Email: '',
    PasswordHash: '',
    JoinDate: new Date().toISOString().split('T')[0],
    LastLoginDate: new Date().toISOString().split('T')[0],
    PlayerLevel: 1,
    TotalPlaytime: 0.0
  });
  const [editingPlayer, setEditingPlayer] = useState(null);
  const [editForm, setEditForm] = useState({
    GameID: '',
    Username: '',
    Email: '',
    PlayerLevel: '',
    TotalPlaytime: ''
  });

  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    try {
      setLoading(true);
      const [playersRes, gamesRes] = await Promise.all([
        playerService.getAll(),
        gameService.getAll()
      ]);

      if (!playersRes.data || !gamesRes.data) {
        throw new Error('Data not received from server');
      }

      setPlayers(playersRes.data);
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
      if (!newPlayer.GameID || !newPlayer.Username || !newPlayer.Email || !newPlayer.PasswordHash) {
        throw new Error('Please fill in all required fields');
      }

      const response = await playerService.create({
        ...newPlayer,
        GameID: parseInt(newPlayer.GameID),
        PlayerLevel: parseInt(newPlayer.PlayerLevel),
        TotalPlaytime: parseFloat(newPlayer.TotalPlaytime)
      });

      if (!response.data) {
        throw new Error('No response from server');
      }

      await loadInitialData();
      setIsAddingNew(false);
      setNewPlayer({
        GameID: '',
        Username: '',
        Email: '',
        PasswordHash: '',
        JoinDate: new Date().toISOString().split('T')[0],
        LastLoginDate: new Date().toISOString().split('T')[0],
        PlayerLevel: 1,
        TotalPlaytime: 0.0
      });
      setError(null);
    } catch (err) {
      console.error('Error creating player:', err);
      setError(err.response?.data?.message || err.message || 'An error occurred while creating player');
    }
  };

  const handleDelete = async (playerId) => {
    if (window.confirm('Are you sure you want to delete this player?')) {
        try {
            await playerService.delete(playerId);
            await loadInitialData();
            setError(null);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Cannot delete player because they have associated records. Please remove their in-game purchases first.'
            );
            console.error('Error deleting player:', err);
        }
    }
  };

  const handleEdit = (player) => {
    setEditingPlayer(player.PlayerID);
    setEditForm({
      GameID: player.GameID,
      Username: player.Username,
      Email: player.Email,
      PlayerLevel: player.PlayerLevel,
      TotalPlaytime: player.TotalPlaytime
    });
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      await playerService.update(editingPlayer, editForm);
      await loadInitialData();
      setEditingPlayer(null);
      setError(null);
    } catch (err) {
      console.error('Error updating player:', err);
      setError(err.response?.data?.message || err.message || 'An error occurred while updating player');
    }
  };

  const handleCancelEdit = () => {
    setEditingPlayer(null);
    setEditForm({
      GameID: '',
      Username: '',
      Email: '',
      PlayerLevel: '',
      TotalPlaytime: ''
    });
  };

  if (loading) return <div className="text-center p-4">Loading...</div>;
  if (error) return <div className="text-red-500 p-4">Error: {error}</div>;

  return (
    <div className="bg-white shadow-md rounded-lg p-6">
      {error && (
        <div className="mb-4 p-4 text-red-700 bg-red-100 rounded-md flex justify-between items-center">
          <span>{error}</span>
          <button
            onClick={() => setError(null)}
            className="text-red-700 hover:text-red-900"
          >
            ×
          </button>
        </div>
      )}

      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">Players</h2>
        <button
          onClick={() => setIsAddingNew(true)}
          className="bg-spektra-dark text-white px-4 py-2 rounded-md hover:bg-opacity-90"
        >
          Add Player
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
                value={newPlayer.GameID}
                onChange={(e) => setNewPlayer({
                  ...newPlayer,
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
                Username
              </label>
              <input
                type="text"
                required
                value={newPlayer.Username}
                onChange={(e) => setNewPlayer({
                  ...newPlayer,
                  Username: e.target.value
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
                value={newPlayer.Email}
                onChange={(e) => setNewPlayer({
                  ...newPlayer,
                  Email: e.target.value
                })}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-spektra-dark focus:ring-spektra-dark"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Password
              </label>
              <input
                type="password"
                required
                value={newPlayer.PasswordHash}
                onChange={(e) => setNewPlayer({
                  ...newPlayer,
                  PasswordHash: e.target.value
                })}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-spektra-dark focus:ring-spektra-dark"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Player Level
              </label>
              <input
                type="number"
                min="1"
                required
                value={newPlayer.PlayerLevel}
                onChange={(e) => setNewPlayer({
                  ...newPlayer,
                  PlayerLevel: parseInt(e.target.value)
                })}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-spektra-dark focus:ring-spektra-dark"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Total Playtime (hours)
              </label>
              <input
                type="number"
                min="0"
                step="0.1"
                required
                value={newPlayer.TotalPlaytime}
                onChange={(e) => setNewPlayer({
                  ...newPlayer,
                  TotalPlaytime: parseFloat(e.target.value)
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
              Save Player
            </button>
          </div>
        </form>
      )}

      <div className="overflow-x-auto">
        <table className="min-w-full table-auto">
          <thead className="bg-gray-100">
            <tr>
              <th className="px-4 py-2">Player ID</th>
              <th className="px-4 py-2">Game</th>
              <th className="px-4 py-2">Username</th>
              <th className="px-4 py-2">Email</th>
              <th className="px-4 py-2">Level</th>
              <th className="px-4 py-2">Playtime</th>
              <th className="px-4 py-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {players.map((player) => (
              <tr key={player.PlayerID} className="border-b hover:bg-gray-50">
                <td className="px-4 py-2">{player.PlayerID}</td>
                {editingPlayer === player.PlayerID ? (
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
                        value={editForm.Username}
                        onChange={(e) => setEditForm({...editForm, Username: e.target.value})}
                        className="w-full border rounded px-2 py-1"
                      />
                    </td>
                    <td className="px-4 py-2">
                      <input
                        type="email"
                        value={editForm.Email}
                        onChange={(e) => setEditForm({...editForm, Email: e.target.value})}
                        className="w-full border rounded px-2 py-1"
                      />
                    </td>
                    <td className="px-4 py-2">
                      <input
                        type="number"
                        value={editForm.PlayerLevel}
                        onChange={(e) => setEditForm({...editForm, PlayerLevel: e.target.value})}
                        className="w-full border rounded px-2 py-1"
                      />
                    </td>
                    <td className="px-4 py-2">
                      <input
                        type="number"
                        step="0.1"
                        value={editForm.TotalPlaytime}
                        onChange={(e) => setEditForm({...editForm, TotalPlaytime: e.target.value})}
                        className="w-full border rounded px-2 py-1"
                      />
                    </td>
                  </>
                ) : (
                  <>
                    <td className="px-4 py-2">
                      {games.find(g => g.GameID === player.GameID)?.GameName || 'Unknown'}
                    </td>
                    <td className="px-4 py-2">{player.Username}</td>
                    <td className="px-4 py-2">{player.Email}</td>
                    <td className="px-4 py-2">{player.PlayerLevel}</td>
                    <td className="px-4 py-2">{player.TotalPlaytime}</td>
                  </>
                )}
                <td className="px-4 py-2">
                  {editingPlayer === player.PlayerID ? (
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
                        onClick={() => handleEdit(player)}
                        className="text-blue-600 hover:text-blue-800 mr-2"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(player.PlayerID)}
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

export default PlayerList;