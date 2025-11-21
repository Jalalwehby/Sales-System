import React, { useState } from 'react';
import { AppState, Item } from '../types';
import { store } from '../services/store';
import { Plus, Search, Trash2, Edit } from 'lucide-react';

interface Props {
  state: AppState;
}

const Inventory: React.FC<Props> = ({ state }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Item | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const initialFormState = {
    itemNumber: '', description: '', qtyOnHand: 0, barcode: '', unitPrice: 0, unitsPerCarton: 1, cartonPrice: 0
  };
  const [formData, setFormData] = useState(initialFormState);

  const handleOpenModal = (item?: Item) => {
    if (item) {
      setEditingItem(item);
      setFormData({ ...item });
    } else {
      setEditingItem(null);
      setFormData(initialFormState);
    }
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingItem) {
      store.updateItem(editingItem.id, formData);
    } else {
      store.addItem(formData);
    }
    setIsModalOpen(false);
  };

  const filteredItems = state.items.filter(i => 
    i.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
    i.itemNumber.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-800">Inventory</h1>
        <button onClick={() => handleOpenModal()} className="bg-primary text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-indigo-700">
          <Plus size={20} /> Add Item
        </button>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-3 text-gray-400" size={20} />
        <input 
          type="text" 
          placeholder="Search items..." 
          className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary focus:outline-none"
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-gray-50 text-gray-600 uppercase text-sm">
            <tr>
              <th className="p-4">Item #</th>
              <th className="p-4">Description</th>
              <th className="p-4">Stock</th>
              <th className="p-4">Price (Unit)</th>
              <th className="p-4">Carton Price</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {filteredItems.map(item => (
              <tr key={item.id} className="hover:bg-gray-50">
                <td className="p-4 font-medium">{item.itemNumber}</td>
                <td className="p-4">{item.description}</td>
                <td className="p-4">
                  <span className={`px-2 py-1 rounded-full text-xs font-bold ${item.qtyOnHand > 10 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                    {item.qtyOnHand}
                  </span>
                </td>
                <td className="p-4">Le {item.unitPrice}</td>
                <td className="p-4">Le {item.cartonPrice}</td>
                <td className="p-4 text-right space-x-2">
                  <button onClick={() => handleOpenModal(item)} className="text-blue-600 hover:text-blue-800"><Edit size={18}/></button>
                  <button onClick={() => store.deleteItem(item.id)} className="text-red-600 hover:text-red-800"><Trash2 size={18}/></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-bold mb-4">{editingItem ? 'Edit Item' : 'New Item'}</h2>
            <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-4">
              <div className="col-span-1">
                <label className="block text-sm font-medium text-gray-700">Item Number</label>
                <input required type="text" className="mt-1 block w-full border rounded-md p-2" value={formData.itemNumber} onChange={e => setFormData({...formData, itemNumber: e.target.value})} />
              </div>
              <div className="col-span-1">
                <label className="block text-sm font-medium text-gray-700">Barcode</label>
                <input type="text" className="mt-1 block w-full border rounded-md p-2" value={formData.barcode} onChange={e => setFormData({...formData, barcode: e.target.value})} />
              </div>
              <div className="col-span-2">
                <label className="block text-sm font-medium text-gray-700">Description</label>
                <input required type="text" className="mt-1 block w-full border rounded-md p-2" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} />
              </div>
              <div className="col-span-1">
                <label className="block text-sm font-medium text-gray-700">Qty On Hand</label>
                <input required type="number" className="mt-1 block w-full border rounded-md p-2" value={formData.qtyOnHand} onChange={e => setFormData({...formData, qtyOnHand: Number(e.target.value)})} />
              </div>
              <div className="col-span-1">
                <label className="block text-sm font-medium text-gray-700">Units Per Carton</label>
                <input required type="number" className="mt-1 block w-full border rounded-md p-2" value={formData.unitsPerCarton} onChange={e => setFormData({...formData, unitsPerCarton: Number(e.target.value)})} />
              </div>
              <div className="col-span-1">
                <label className="block text-sm font-medium text-gray-700">Unit Price</label>
                <input required type="number" className="mt-1 block w-full border rounded-md p-2" value={formData.unitPrice} onChange={e => setFormData({...formData, unitPrice: Number(e.target.value)})} />
              </div>
              <div className="col-span-1">
                <label className="block text-sm font-medium text-gray-700">Carton Price</label>
                <input required type="number" className="mt-1 block w-full border rounded-md p-2" value={formData.cartonPrice} onChange={e => setFormData({...formData, cartonPrice: Number(e.target.value)})} />
              </div>
              <div className="col-span-2 flex justify-end gap-2 mt-4">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 border rounded text-gray-600 hover:bg-gray-100">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-primary text-white rounded hover:bg-indigo-700">Save</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Inventory;