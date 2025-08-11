import React, { useState, useEffect } from 'react';
import { itemService, gameService } from '../../services/api';

const ItemList = () => {
    const [items, setItems] = useState([]);
    const [games, setGames] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [editingItem, setEditingItem] = useState(null);
    const [editForm, setEditForm] = useState({
        GameID: '',
        ItemName: '',
        Category: '',
        Price: '',
        Rarity: '',
        Attributes: ''
    });
    const [isAddingNew, setIsAddingNew] = useState(false);
    const [newItem, setNewItem] = useState({
        GameID: '',
        ItemName: '',
        Category: 'Other',
        Price: '',
        Rarity: 'Common',
        Attributes: ''
    });

    const validCategories = ['Weapon', 'Armor', 'Consumable', 'Cosmetic', 'Other'];
    const validRarities = ['Common', 'Uncommon', 'Rare', 'Epic', 'Legendary'];

    useEffect(() => {
        loadInitialData();
    }, []);

    const loadInitialData = async () => {
        try {
            const [itemsRes, gamesRes] = await Promise.all([
                itemService.getAll(),
                gameService.getAll()
            ]);
            setItems(itemsRes.data);
            setGames(gamesRes.data);
            setError(null);
        } catch (err) {
            setError(err.message || 'Failed to load data');
        } finally {
            setLoading(false);
        }
    };

    const handleEdit = (item) => {
        setEditingItem(item.ItemID);
        setEditForm({
            GameID: item.GameID,
            ItemName: item.ItemName,
            Category: item.Category,
            Price: item.Price,
            Rarity: item.Rarity,
            Attributes: item.Attributes
        });
    };

    const handleUpdate = async (e) => {
        e.preventDefault();
        try {
            await itemService.update(editingItem, {
                ...editForm,
                Price: parseFloat(editForm.Price),
                Attributes: parseInt(editForm.Attributes)
            });
            await loadInitialData();
            setEditingItem(null);
            setError(null);
        } catch (err) {
            setError(err.message || 'Failed to update item');
        }
    };

    const handleCancelEdit = () => {
        setEditingItem(null);
        setEditForm({
            GameID: '',
            ItemName: '',
            Category: '',
            Price: '',
            Rarity: '',
            Attributes: ''
        });
    };

    const handleDelete = async (itemId) => {
        if (window.confirm('Are you sure you want to delete this item?')) {
            try {
                await itemService.delete(itemId);
                await loadInitialData();
            } catch (err) {
                setError(err.message || 'Failed to delete item');
            }
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await itemService.create({
                ...newItem,
                Price: parseFloat(newItem.Price),
                Attributes: parseInt(newItem.Attributes)
            });
            await loadInitialData();
            setIsAddingNew(false);
            setNewItem({
                GameID: '',
                ItemName: '',
                Category: 'Other',
                Price: '',
                Rarity: 'Common',
                Attributes: ''
            });
            setError(null);
        } catch (err) {
            setError(err.message || 'Failed to create item');
        }
    };

    if (loading) return <div>Loading...</div>;
    if (error) return <div>Error: {error}</div>;

    return (
        <div className="bg-white shadow-md rounded-lg p-6">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold">Items</h2>
                <button
                    onClick={() => setIsAddingNew(true)}
                    className="bg-spektra-dark text-white px-4 py-2 rounded-md hover:bg-opacity-90"
                >
                    Add Item
                </button>
            </div>

            {isAddingNew && (
                <form onSubmit={handleSubmit} className="mb-6 p-4 border rounded-md">
                    <div className="grid grid-cols-3 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Game</label>
                            <select
                                required
                                value={newItem.GameID}
                                onChange={(e) => setNewItem({...newItem, GameID: e.target.value})}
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
                            <label className="block text-sm font-medium text-gray-700">Item Name</label>
                            <input
                                type="text"
                                required
                                value={newItem.ItemName}
                                onChange={(e) => setNewItem({...newItem, ItemName: e.target.value})}
                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-spektra-dark focus:ring-spektra-dark"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Category</label>
                            <select
                                required
                                value={newItem.Category}
                                onChange={(e) => setNewItem({...newItem, Category: e.target.value})}
                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-spektra-dark focus:ring-spektra-dark"
                            >
                                {validCategories.map(category => (
                                    <option key={category} value={category}>{category}</option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Price</label>
                            <input
                                type="number"
                                step="0.01"
                                required
                                value={newItem.Price}
                                onChange={(e) => setNewItem({...newItem, Price: e.target.value})}
                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-spektra-dark focus:ring-spektra-dark"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Rarity</label>
                            <select
                                required
                                value={newItem.Rarity}
                                onChange={(e) => setNewItem({...newItem, Rarity: e.target.value})}
                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-spektra-dark focus:ring-spektra-dark"
                            >
                                {validRarities.map(rarity => (
                                    <option key={rarity} value={rarity}>{rarity}</option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Attributes</label>
                            <input
                                type="number"
                                required
                                value={newItem.Attributes}
                                onChange={(e) => setNewItem({...newItem, Attributes: e.target.value})}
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
                            Save Item
                        </button>
                    </div>
                </form>
            )}

            <div className="overflow-x-auto">
                <table className="min-w-full table-auto">
                    <thead className="bg-gray-100">
                        <tr>
                            <th className="px-4 py-2">Item ID</th>
                            <th className="px-4 py-2">Game</th>
                            <th className="px-4 py-2">Item Name</th>
                            <th className="px-4 py-2">Category</th>
                            <th className="px-4 py-2">Price</th>
                            <th className="px-4 py-2">Rarity</th>
                            <th className="px-4 py-2">Attributes</th>
                            <th className="px-4 py-2">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {items.map((item) => (
                            <tr key={item.ItemID} className="border-b hover:bg-gray-50">
                                <td className="px-4 py-2">{item.ItemID}</td>
                                {editingItem === item.ItemID ? (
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
                                                value={editForm.ItemName}
                                                onChange={(e) => setEditForm({...editForm, ItemName: e.target.value})}
                                                className="w-full border rounded px-2 py-1"
                                            />
                                        </td>
                                        <td className="px-4 py-2">
                                            <select
                                                value={editForm.Category}
                                                onChange={(e) => setEditForm({...editForm, Category: e.target.value})}
                                                className="w-full border rounded px-2 py-1"
                                            >
                                                {validCategories.map(category => (
                                                    <option key={category} value={category}>
                                                        {category}
                                                    </option>
                                                ))}
                                            </select>
                                        </td>
                                        <td className="px-4 py-2">
                                            <input
                                                type="number"
                                                step="0.01"
                                                value={editForm.Price}
                                                onChange={(e) => setEditForm({...editForm, Price: e.target.value})}
                                                className="w-full border rounded px-2 py-1"
                                            />
                                        </td>
                                        <td className="px-4 py-2">
                                            <select
                                                value={editForm.Rarity}
                                                onChange={(e) => setEditForm({...editForm, Rarity: e.target.value})}
                                                className="w-full border rounded px-2 py-1"
                                            >
                                                {validRarities.map(rarity => (
                                                    <option key={rarity} value={rarity}>
                                                        {rarity}
                                                    </option>
                                                ))}
                                            </select>
                                        </td>
                                        <td className="px-4 py-2">
                                            <input
                                                type="number"
                                                value={editForm.Attributes}
                                                onChange={(e) => setEditForm({...editForm, Attributes: e.target.value})}
                                                className="w-full border rounded px-2 py-1"
                                            />
                                        </td>
                                    </>
                                ) : (
                                    <>
                                        <td className="px-4 py-2">
                                            {games.find(g => g.GameID === item.GameID)?.GameName || 'Unknown'}
                                        </td>
                                        <td className="px-4 py-2">{item.ItemName}</td>
                                        <td className="px-4 py-2">{item.Category}</td>
                                        <td className="px-4 py-2">${item.Price}</td>
                                        <td className="px-4 py-2">{item.Rarity}</td>
                                        <td className="px-4 py-2">{item.Attributes}</td>
                                    </>
                                )}
                                <td className="px-4 py-2">
                                    {editingItem === item.ItemID ? (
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
                                                onClick={() => handleEdit(item)}
                                                className="text-blue-600 hover:text-blue-800 mr-2"
                                            >
                                                Edit
                                            </button>
                                            <button
                                                onClick={() => handleDelete(item.ItemID)}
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

export default ItemList;