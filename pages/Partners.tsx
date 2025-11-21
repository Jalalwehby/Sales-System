import React, { useState } from 'react';
import { AppState, Customer, Supplier } from '../types';
import { store } from '../services/store';
import { Plus, Search, Edit, Trash2 } from 'lucide-react';

interface Props {
  state: AppState;
  type: 'CUSTOMER' | 'SUPPLIER';
}

const Partners: React.FC<Props> = ({ state, type }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const initialForm = { name: '', businessName: '', address: '', phone: '', email: '' };
  const [formData, setFormData] = useState(initialForm);

  const data = type === 'CUSTOMER' ? state.customers : state.suppliers;

  const handleOpenModal = (entity?: Customer | Supplier) => {
    if (entity) {
      setEditingId(entity.id);
      setFormData({ ...entity });
    } else {
      setEditingId(null);
      setFormData(initialForm);
    }
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (type === 'CUSTOMER') {
      if (editingId) store.updateCustomer(editingId, formData);
      else store.addCustomer(formData);
    } else {
      if (editingId) store.updateSupplier(editingId, formData);
      else store.addSupplier(formData);
    }
    setIsModalOpen(false);
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure?')) {
      if (type === 'CUSTOMER') store.deleteCustomer(id);
      else store.deleteSupplier(id);
    }
  };

  const filteredData = data.filter(d => 
    d.businessName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    d.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-800">{type === 'CUSTOMER' ? 'Customers' : 'Suppliers'}</h1>
        <button onClick={() => handleOpenModal()} className="bg-primary text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-indigo-700">
          <Plus size={20} /> Add New
        </button>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-3 text-gray-400" size={20} />
        <input 
          type="text" 
          placeholder={`Search ${type === 'CUSTOMER' ? 'customers' : 'suppliers'}...`}
          className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary focus:outline-none"
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredData.map(item => (
          <div key={item.id} className="bg-white p-6 rounded-lg shadow hover:shadow-md transition-shadow">
            <div className="flex justify-between items-start mb-2">
              <div>
                <h3 className="text-lg font-bold text-gray-800">{item.businessName}</h3>
                <p className="text-sm text-gray-500">{item.name}</p>
              </div>
              <div className="flex gap-2">
                <button onClick={() => handleOpenModal(item)} className="text-blue-600 hover:text-blue-800"><Edit size={18} /></button>
                <button onClick={() => handleDelete(item.id)} className="text-red-600 hover:text-red-800"><Trash2 size={18} /></button>
              </div>
            </div>
            <div className="text-sm text-gray-600 space-y-1 mt-4">
              <p>{item.address}</p>
              <p>{item.phone}</p>
              <p className="text-primary">{item.email}</p>
            </div>
          </div>
        ))}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-lg">
            <h2 className="text-xl font-bold mb-4">{editingId ? 'Edit' : 'New'} {type === 'CUSTOMER' ? 'Customer' : 'Supplier'}</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Business Name</label>
                <input required type="text" className="mt-1 w-full border rounded p-2" value={formData.businessName} onChange={e => setFormData({...formData, businessName: e.target.value})} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Contact Person Name</label>
                <input required type="text" className="mt-1 w-full border rounded p-2" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Email</label>
                <input required type="email" className="mt-1 w-full border rounded p-2" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Phone</label>
                <input required type="text" className="mt-1 w-full border rounded p-2" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Address</label>
                <textarea required className="mt-1 w-full border rounded p-2" rows={3} value={formData.address} onChange={e => setFormData({...formData, address: e.target.value})} />
              </div>
              <div className="flex justify-end gap-2 pt-4">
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

export default Partners;