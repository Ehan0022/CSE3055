import { useState } from 'react';
import PlayerList from './components/Players/PlayerList';
import GameList from './components/Games/GameList';
import ItemList from './components/Items/ItemList';
import GameModeList from './components/GameModes/GameModeList';
import FinancialList from './components/Financials/FinancialList';
import InGamePurchaseList from './components/Purchases/InGamePurchaseList';
import DepartmentList from './components/Admin/DepartmentList';
import EmployeeList from './components/Admin/EmployeeList';
import PartnerList from './components/Admin/PartnerList';
import InvoiceList from './components/Admin/InvoiceList';

function App() {
  const [selectedMenu, setSelectedMenu] = useState(null);

  const menuItems = [
    { id: 'games', label: 'Games', category: 'game' },
    { id: 'players', label: 'Players', category: 'game' },
    { id: 'items', label: 'Items', category: 'game' },
    { id: 'gameModes', label: 'Game Modes', category: 'game' },
    { id: 'financials', label: 'Financials', category: 'game' },
    { id: 'purchases', label: 'In-Game Purchases', category: 'game' },
    { id: 'departments', label: 'Departments', category: 'admin' },
    { id: 'employees', label: 'Employees', category: 'admin' },
    { id: 'partners', label: 'Partners', category: 'admin' },
    { id: 'invoices', label: 'Invoices', category: 'admin' }
  ];

  const renderContent = () => {
    switch(selectedMenu) {
      case 'players':
        return <PlayerList />;
      case 'games':
        return <GameList />;
      case 'items':
        return <ItemList />;
      case 'gameModes':
        return <GameModeList />;
      case 'financials':
        return <FinancialList />;
      case 'purchases':
        return <InGamePurchaseList />;
      case 'departments':
        return <DepartmentList />;
      case 'employees':
        return <EmployeeList />;
      case 'partners':
        return <PartnerList />;
      case 'invoices':
        return <InvoiceList />;
      default:
        return (
          <div className="text-center text-gray-500 mt-10">
            Please select a menu item from the dropdown
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <header className="bg-spektra-dark shadow-lg">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center justify-center md:justify-start space-x-4">
            <img
              src="/spektra.jpeg"
              className="h-16 w-auto rounded-lg"
              alt="Spektra logo"
            />
            <h1 className="text-2xl font-bold text-white">
              Spektra Games Database Management System
            </h1>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="flex gap-6 flex-wrap">
          {/* Category Tabs */}
          <div className="w-64 space-y-4">
            <select
              className="w-full p-2 border border-gray-300 rounded-md shadow-sm focus:border-spektra-dark focus:ring-1 focus:ring-spektra-dark"
              value={selectedMenu || ''}
              onChange={(e) => setSelectedMenu(e.target.value)}
            >
              <option value="">Select Menu</option>
              <optgroup label="Game Management">
                {menuItems.filter(item => item.category === 'game').map(item => (
                  <option key={item.id} value={item.id}>{item.label}</option>
                ))}
              </optgroup>
              <optgroup label="Business Management">
                {menuItems.filter(item => item.category === 'admin').map(item => (
                  <option key={item.id} value={item.id}>{item.label}</option>
                ))}
              </optgroup>
            </select>
          </div>

          {/* Content Area */}
          <div className="flex-1">
            {renderContent()}
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
