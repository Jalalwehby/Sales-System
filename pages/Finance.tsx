import React, { useState } from 'react';
import { AppState, Transaction, DocType } from '../types';
import { store } from '../services/store';
import { DollarSign, CheckCircle } from 'lucide-react';

interface Props {
  state: AppState;
  mode: 'PAYMENT' | 'RECEIPT';
}

const Finance: React.FC<Props> = ({ state, mode }) => {
  const [selectedEntityId, setSelectedEntityId] = useState('');
  const [selectedDocIds, setSelectedDocIds] = useState<string[]>([]);
  
  // Filter variables
  const entityList = mode === 'PAYMENT' ? state.suppliers : state.customers;
  const docTypeFilter: DocType = mode === 'PAYMENT' ? 'BILL' : 'INV';
  
  // Get unpaid or partially paid documents for the selected entity
  const availableDocs = state.documents.filter(d => 
    d.type === docTypeFilter && 
    d.entityId === selectedEntityId && 
    (store.getDocPaidAmount(d.id) < d.totalAmount)
  );

  const handleToggleDoc = (id: string) => {
    if (selectedDocIds.includes(id)) {
      setSelectedDocIds(selectedDocIds.filter(d => d !== id));
    } else {
      setSelectedDocIds([...selectedDocIds, id]);
    }
  };

  const handleSubmit = () => {
    if (selectedDocIds.length === 0) return;

    // Calculate total to pay
    // Simple logic: pay full remaining balance of selected docs
    const totalAmount = selectedDocIds.reduce((sum, id) => {
      const doc = state.documents.find(d => d.id === id)!;
      const paid = store.getDocPaidAmount(id);
      return sum + (doc.totalAmount - paid);
    }, 0);

    if (totalAmount <= 0) return;

    store.addTransaction({
      type: mode,
      date: new Date().toISOString().split('T')[0],
      entityId: selectedEntityId,
      amount: totalAmount,
      relatedDocIds: selectedDocIds,
      reference: `${mode.substring(0,3)}-${Date.now().toString().substr(-6)}`
    });

    // Reset
    setSelectedDocIds([]);
    setSelectedEntityId('');
    alert(`${mode === 'RECEIPT' ? 'Receipt' : 'Payment'} recorded successfully!`);
  };

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold text-gray-800">{mode === 'RECEIPT' ? 'Receive Payments' : 'Pay Bills'}</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Panel: Selection */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white p-6 rounded-lg shadow">
            <label className="block text-sm font-medium text-gray-700 mb-2">Select {mode === 'PAYMENT' ? 'Supplier' : 'Customer'}</label>
            <select 
              className="w-full border rounded p-3"
              value={selectedEntityId}
              onChange={e => { setSelectedEntityId(e.target.value); setSelectedDocIds([]); }}
            >
              <option value="">-- Select Partner --</option>
              {entityList.map(e => (
                <option key={e.id} value={e.id}>{e.businessName}</option>
              ))}
            </select>
          </div>

          {selectedEntityId && (
            <div className="bg-white rounded-lg shadow overflow-hidden">
              <div className="p-4 border-b bg-gray-50 font-medium text-gray-700">
                Outstanding {mode === 'PAYMENT' ? 'Bills' : 'Invoices'}
              </div>
              <table className="w-full text-left">
                <thead className="text-xs uppercase text-gray-500 border-b">
                  <tr>
                    <th className="p-4 w-10"></th>
                    <th className="p-4">Doc #</th>
                    <th className="p-4">Date</th>
                    <th className="p-4 text-right">Total</th>
                    <th className="p-4 text-right">Paid</th>
                    <th className="p-4 text-right">Balance</th>
                  </tr>
                </thead>
                <tbody>
                  {availableDocs.map(doc => {
                    const paid = store.getDocPaidAmount(doc.id);
                    const balance = doc.totalAmount - paid;
                    return (
                      <tr key={doc.id} className={`hover:bg-gray-50 cursor-pointer ${selectedDocIds.includes(doc.id) ? 'bg-indigo-50' : ''}`} onClick={() => handleToggleDoc(doc.id)}>
                        <td className="p-4">
                          <div className={`w-5 h-5 rounded border flex items-center justify-center ${selectedDocIds.includes(doc.id) ? 'bg-primary border-primary' : 'border-gray-300'}`}>
                            {selectedDocIds.includes(doc.id) && <CheckCircle size={14} className="text-white" />}
                          </div>
                        </td>
                        <td className="p-4">{doc.number}</td>
                        <td className="p-4 text-sm text-gray-500">{doc.date}</td>
                        <td className="p-4 text-right">Le {doc.totalAmount.toFixed(2)}</td>
                        <td className="p-4 text-right text-green-600">Le {paid.toFixed(2)}</td>
                        <td className="p-4 text-right font-bold text-red-600">Le {balance.toFixed(2)}</td>
                      </tr>
                    );
                  })}
                  {availableDocs.length === 0 && (
                    <tr><td colSpan={6} className="p-8 text-center text-gray-500">No pending payments found.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Right Panel: Summary */}
        <div className="lg:col-span-1">
          <div className="bg-white p-6 rounded-lg shadow sticky top-6">
            <h3 className="text-lg font-bold text-gray-800 mb-4">Summary</h3>
            <div className="space-y-3 mb-6">
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Selected Docs:</span>
                <span className="font-medium">{selectedDocIds.length}</span>
              </div>
              <div className="flex justify-between text-xl font-bold text-primary border-t pt-3">
                <span>Total:</span>
                <span>
                  Le {selectedDocIds.reduce((sum, id) => {
                    const doc = state.documents.find(d => d.id === id)!;
                    const paid = store.getDocPaidAmount(id);
                    return sum + (doc.totalAmount - paid);
                  }, 0).toFixed(2)}
                </span>
              </div>
            </div>
            <button 
              disabled={selectedDocIds.length === 0}
              onClick={handleSubmit}
              className="w-full bg-green-600 text-white py-3 rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 font-bold"
            >
              <DollarSign size={20} />
              Confirm {mode === 'RECEIPT' ? 'Receipt' : 'Payment'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Finance;