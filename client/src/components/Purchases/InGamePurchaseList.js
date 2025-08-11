import React, { useState, useEffect } from 'react';
import { inGamePurchaseService, gameService, itemService, playerService } from '../../services/api';

const PurchaseList = () => {
    const [purchases, setPurchases] = useState([]);
    const [games, setGames] = useState([]);
    const [items, setItems] = useState([]);
    const [players, setPlayers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [isAddingNew, setIsAddingNew] = useState(false);
    const [newPurchase, setNewPurchase] = useState({
        GameID: '',
        ItemID: '',
        PlayerID: '',
        Amount: 0,
        PurchaseDate: new Date().toISOString().split('T')[0]
    });
    const [editingPurchase, setEditingPurchase] = useState(null);
    const [editForm, setEditForm] = useState({
        GameID: '',
        ItemID: '',
        PlayerID: '',
        Amount: 0,
        PurchaseDate: ''
    });

    useEffect(() => {
        loadInitialData();
    }, []);

    const loadInitialData = async () => {
        try {
            setLoading(true);
            const [purchasesRes, gamesRes, itemsRes, playersRes] = await Promise.all([
                inGamePurchaseService.getAll(),
                gameService.getAll(),
                itemService.getAll(),
                playerService.getAll()
            ]);

            setPurchases(purchasesRes.data);
            setGames(gamesRes.data);
            setItems(itemsRes.data);
            setPlayers(playersRes.data);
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
            await inGamePurchaseService.create({
                ...newPurchase,
                GameID: parseInt(newPurchase.GameID),
                ItemID: parseInt(newPurchase.ItemID),
                PlayerID: parseInt(newPurchase.PlayerID),
                Amount: parseFloat(newPurchase.Amount)
            });

            await loadInitialData();
            setIsAddingNew(false);
            setNewPurchase({
                GameID: '',
                ItemID: '',
                PlayerID: '',
                Amount: 0,
                PurchaseDate: new Date().toISOString().split('T')[0]
            });
        } catch (err) {
            setError(err.message || 'An error occurred while creating purchase');
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this purchase?')) {
            try {
                await inGamePurchaseService.delete(id);
                await loadInitialData();
            } catch (err) {
                setError(err.message || 'An error occurred while deleting purchase');
            }
        }
    };

    const handleEdit = (purchase) => {
        setEditingPurchase(purchase.PurchaseID);
        setEditForm({
            GameID: purchase.GameID,
            ItemID: purchase.ItemID,
            PlayerID: purchase.PlayerID,
            Amount: purchase.Amount,
            PurchaseDate: new Date(purchase.PurchaseDate).toISOString().split('T')[0]
        });
    };

    const handleUpdate = async (e) => {
        e.preventDefault();
        try {
            await inGamePurchaseService.update(editingPurchase, {
                ...editForm,
                GameID: parseInt(editForm.GameID),
                ItemID: parseInt(editForm.ItemID),
                PlayerID: parseInt(editForm.PlayerID),
                Amount: parseFloat(editForm.Amount)
            });
            await loadInitialData();
            setEditingPurchase(null);
            setError(null);
        } catch (err) {
            console.error('Error updating purchase:', err);
            setError(err.message || 'Failed to update purchase');
        }
    };

    const handleCancelEdit = () => {
        setEditingPurchase(null);
        setEditForm({
            GameID: '',
            ItemID: '',
            PlayerID: '',
            Amount: 0,
            PurchaseDate: ''
        });
    };

    return (
        <div className="bg-white shadow-md rounded-lg p-6">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold">In-Game Purchases</h2>
                <button
                    onClick={() => setIsAddingNew(true)}
                    className="bg-spektra-dark text-white px-4 py-2 rounded-md hover:bg-opacity-90"
                >
                    Add New Purchase
                </button>
            </div>

            {isAddingNew && (
                <form onSubmit={handleSubmit} className="mb-6 p-4 border rounded-md">
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Game</label>
                            <select
                                required
                                value={newPurchase.GameID}
                                onChange={(e) => setNewPurchase({
                                    ...newPurchase,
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
                            <label className="block text-sm font-medium text-gray-700">Item</label>
                            <select
                                required
                                value={newPurchase.ItemID}
                                onChange={(e) => setNewPurchase({
                                    ...newPurchase,
                                    ItemID: e.target.value
                                })}
                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-spektra-dark focus:ring-spektra-dark"
                            >
                                <option value="">Select Item</option>
                                {items.map(item => (
                                    <option key={item.ItemID} value={item.ItemID}>
                                        {item.ItemName}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700">Player</label>
                            <select
                                required
                                value={newPurchase.PlayerID}
                                onChange={(e) => setNewPurchase({
                                    ...newPurchase,
                                    PlayerID: e.target.value
                                })}
                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-spektra-dark focus:ring-spektra-dark"
                            >
                                <option value="">Select Player</option>
                                {players.map(player => (
                                    <option key={player.PlayerID} value={player.PlayerID}>
                                        {player.Username}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700">Amount</label>
                            <input
                                type="number"
                                required
                                min="0"
                                step="0.01"
                                value={newPurchase.Amount}
                                onChange={(e) => setNewPurchase({
                                    ...newPurchase,
                                    Amount: e.target.value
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
                            Save Purchase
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
                            <th className="px-4 py-2">Item</th>
                            <th className="px-4 py-2">Player</th>
                            <th className="px-4 py-2">Amount</th>
                            <th className="px-4 py-2">Purchase Date</th>
                            <th className="px-4 py-2">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {purchases.map((purchase) => (
                            <tr key={purchase.PurchaseID} className="border-b hover:bg-gray-50">
                                <td className="px-4 py-2">{purchase.PurchaseID}</td>
                                {editingPurchase === purchase.PurchaseID ? (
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
                                            <select
                                                value={editForm.ItemID}
                                                onChange={(e) => setEditForm({...editForm, ItemID: e.target.value})}
                                                className="w-full border rounded px-2 py-1"
                                            >
                                                {items.map(item => (
                                                    <option key={item.ItemID} value={item.ItemID}>
                                                        {item.ItemName}
                                                    </option>
                                                ))}
                                            </select>
                                        </td>
                                        <td className="px-4 py-2">
                                            <select
                                                value={editForm.PlayerID}
                                                onChange={(e) => setEditForm({...editForm, PlayerID: e.target.value})}
                                                className="w-full border rounded px-2 py-1"
                                            >
                                                {players.map(player => (
                                                    <option key={player.PlayerID} value={player.PlayerID}>
                                                        {player.Username}
                                                    </option>
                                                ))}
                                            </select>
                                        </td>
                                        <td className="px-4 py-2">
                                            <input
                                                type="number"
                                                min="0"
                                                step="0.01"
                                                value={editForm.Amount}
                                                onChange={(e) => setEditForm({...editForm, Amount: e.target.value})}
                                                className="w-full border rounded px-2 py-1"
                                            />
                                        </td>
                                        <td className="px-4 py-2">
                                            <input
                                                type="date"
                                                value={editForm.PurchaseDate}
                                                max={new Date().toISOString().split('T')[0]}
                                                onChange={(e) => setEditForm({...editForm, PurchaseDate: e.target.value})}
                                                className="w-full border rounded px-2 py-1"
                                            />
                                        </td>
                                    </>
                                ) : (
                                    <>
                                        <td className="px-4 py-2">{purchase.GameName}</td>
                                        <td className="px-4 py-2">{purchase.ItemName}</td>
                                        <td className="px-4 py-2">{purchase.PlayerName}</td>
                                        <td className="px-4 py-2">${purchase.Amount.toFixed(2)}</td>
                                        <td className="px-4 py-2">{new Date(purchase.PurchaseDate).toLocaleDateString()}</td>
                                    </>
                                )}
                                <td className="px-4 py-2">
                                    {editingPurchase === purchase.PurchaseID ? (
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
                                                onClick={() => handleEdit(purchase)}
                                                className="text-blue-600 hover:text-blue-800 mr-2"
                                            >
                                                Edit
                                            </button>
                                            <button
                                                onClick={() => handleDelete(purchase.PurchaseID)}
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

export default PurchaseList;