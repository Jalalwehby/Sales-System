import React, { useEffect, useState } from 'react';
import { store } from './services/store';
import { AppState } from './types';
import { LayoutDashboard, Box, Users, Truck, FileText, ShoppingCart, DollarSign, BarChart, Settings as SettingsIcon } from 'lucide-react';

// Pages
import Inventory from './pages/Inventory';
import Partners from './pages/Partners';
import Documents from './pages/Documents';
import Finance from './pages/Finance';
import Reports from './pages/Reports';
import Settings from './pages/Settings';

type Page = 'DASHBOARD' | 'INVENTORY' | 'CUSTOMERS' | 'SUPPLIERS' | 'SALES' | 'PURCHASES' | 'PAYMENTS' | 'RECEIPTS' | 'REPORTS' | 'SETTINGS';

const App = () => {
  const [state, setState] = useState<AppState>(store.getState());
  const [currentPage, setCurrentPage] = useState<Page>('DASHBOARD');

  useEffect(() => {
    const unsubscribe = store.subscribe(() => {
      setState({ ...store.getState() });
    });
    return unsubscribe;
  }, []);

  const NavItem = ({ page, icon: Icon, label }: { page: Page; icon: any; label: string }) => (
    <button
      onClick={() => setCurrentPage(page)}
      className={`w-full flex items-center gap-3 px-4 py-3 transition-colors ${
        currentPage === page ? 'bg-indigo-900 text-white border-r-4 border-indigo-400' : 'text-indigo-200 hover:bg-indigo-900/50 hover:text-white'
      }`}
    >
      <Icon size={20} />
      <span className="font-medium">{label}</span>
    </button>
  );

  const renderPage = () => {
    switch (currentPage) {
      case 'INVENTORY': return <Inventory state={state} />;
      case 'CUSTOMERS': return <Partners state={state} type="CUSTOMER" />;
      case 'SUPPLIERS': return <Partners state={state} type="SUPPLIER" />;
      case 'SALES': return <Documents state={state} category="SALES" />;
      case 'PURCHASES': return <Documents state={state} category="PURCHASE" />;
      case 'PAYMENTS': return <Finance state={state} mode="PAYMENT" />;
      case 'RECEIPTS': return <Finance state={state} mode="RECEIPT" />;
      case 'REPORTS': return <Reports state={state} />;
      case 'SETTINGS': return <Settings state={state} />;
      default:
        return (
          <div className="p-8">
            <h1 className="text-3xl font-bold text-gray-800 mb-8">Dashboard</h1>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="bg-white p-6 rounded-lg shadow border-l-4 border-blue-500">
                <div className="text-gray-500 text-sm">Total Items</div>
                <div className="text-2xl font-bold">{state.items.length}</div>
              </div>
              <div className="bg-white p-6 rounded-lg shadow border-l-4 border-green-500">
                <div className="text-gray-500 text-sm">Total Customers</div>
                <div className="text-2xl font-bold">{state.customers.length}</div>
              </div>
              <div className="bg-white p-6 rounded-lg shadow border-l-4 border-purple-500">
                <div className="text-gray-500 text-sm">Confirmed Invoices</div>
                <div className="text-2xl font-bold">{state.documents.filter(d => d.type === 'INV').length}</div>
              </div>
              <div className="bg-white p-6 rounded-lg shadow border-l-4 border-orange-500">
                <div className="text-gray-500 text-sm">Pending Bills</div>
                <div className="text-2xl font-bold">{state.documents.filter(d => d.type === 'BILL' && d.status !== 'PAID').length}</div>
              </div>
            </div>
            
            <div className="mt-12 bg-white p-8 rounded-lg shadow text-center">
              <h2 className="text-xl text-gray-700 mb-2">Welcome to Foodland Store ERP</h2>
              <p className="text-gray-500">Select a module from the sidebar to get started.</p>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="flex h-screen bg-gray-100 font-sans">
      {/* Sidebar */}
      <aside className="w-64 bg-indigo-950 text-white flex flex-col flex-shrink-0">
        <div className="p-6 border-b border-indigo-900">
          <div className="text-2xl font-bold tracking-tight">Foodland Store</div>
          <div className="text-indigo-400 text-xs">ERP System v1.0</div>
        </div>
        
        <nav className="flex-1 py-4 space-y-1 overflow-y-auto">
          <NavItem page="DASHBOARD" icon={LayoutDashboard} label="Dashboard" />
          <div className="pt-4 pb-1 px-4 text-xs font-semibold text-indigo-500 uppercase tracking-wider">Master Data</div>
          <NavItem page="INVENTORY" icon={Box} label="Inventory Items" />
          <NavItem page="CUSTOMERS" icon={Users} label="Customers" />
          <NavItem page="SUPPLIERS" icon={Truck} label="Suppliers" />
          
          <div className="pt-4 pb-1 px-4 text-xs font-semibold text-indigo-500 uppercase tracking-wider">Operations</div>
          <NavItem page="SALES" icon={ShoppingCart} label="Sales Orders" />
          <NavItem page="PURCHASES" icon={FileText} label="Bills & Purchases" />
          
          <div className="pt-4 pb-1 px-4 text-xs font-semibold text-indigo-500 uppercase tracking-wider">Finance</div>
          <NavItem page="RECEIPTS" icon={DollarSign} label="Received Payments" />
          <NavItem page="PAYMENTS" icon={DollarSign} label="Pay Bills" />
          
          <div className="pt-4 pb-1 px-4 text-xs font-semibold text-indigo-500 uppercase tracking-wider">Analysis</div>
          <NavItem page="REPORTS" icon={BarChart} label="Reports & SOA" />
          
          <div className="pt-4 pb-1 px-4 text-xs font-semibold text-indigo-500 uppercase tracking-wider">System</div>
          <NavItem page="SETTINGS" icon={SettingsIcon} label="Settings" />
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto">
        {renderPage()}
      </main>
    </div>
  );
};

export default App;