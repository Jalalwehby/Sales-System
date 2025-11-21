import React, { useState, useEffect, useRef } from 'react';
import { AppState, Document, DocType, DocItem, Item } from '../types';
import { store } from '../services/store';
import { generateInvoicePDF } from '../services/pdf';
import { Plus, Search, ArrowRight, Printer, CheckCircle, Camera, X, Eye } from 'lucide-react';
import { Html5QrcodeScanner } from 'html5-qrcode';

interface Props {
  state: AppState;
  category: 'SALES' | 'PURCHASE'; // SALES handles SO, DN, INV. PURCHASE handles BILL.
}

const Documents: React.FC<Props> = ({ state, category }) => {
  const [view, setView] = useState<'LIST' | 'FORM'>('LIST');
  const [currentDocType, setCurrentDocType] = useState<DocType>(category === 'SALES' ? 'SO' : 'BILL');
  const [editingDoc, setEditingDoc] = useState<Partial<Document> | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  
  // Form State
  const [formData, setFormData] = useState<{
    number: string; date: string; entityId: string; items: DocItem[]
  }>({
    number: '', date: new Date().toISOString().split('T')[0], entityId: '', items: []
  });

  // Item Selection State
  const [itemSearchTerm, setItemSearchTerm] = useState('');
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const scannerRef = useRef<Html5QrcodeScanner | null>(null);

  // List filtering
  const allowedTypes = category === 'SALES' ? ['SO', 'DN', 'INV'] : ['BILL'];
  const docs = state.documents.filter(d => allowedTypes.includes(d.type));

  // Helpers
  const getEntityName = (id: string) => {
    const c = state.customers.find(c => c.id === id);
    if (c) return c.businessName;
    const s = state.suppliers.find(s => s.id === id);
    if (s) return s.businessName;
    return 'Unknown';
  };

  const handleNew = (type: DocType) => {
    setCurrentDocType(type);
    setFormData({
      number: `${type}-${Date.now().toString().substr(-6)}`,
      date: new Date().toISOString().split('T')[0],
      entityId: '',
      items: []
    });
    setEditingDoc(null);
    setView('FORM');
    setItemSearchTerm('');
  };

  const handleAddItem = (item: Item) => {
    const newItem: DocItem = {
      itemId: item.id,
      description: item.description,
      quantity: 1,
      unitPrice: category === 'SALES' ? item.unitPrice : 0, 
      total: category === 'SALES' ? item.unitPrice : 0,
      barcode: item.barcode
    };
    setFormData(prev => ({ ...prev, items: [...prev.items, newItem] }));
  };

  const updateItemQty = (index: number, qty: number) => {
    const newItems = [...formData.items];
    newItems[index].quantity = qty;
    newItems[index].total = qty * newItems[index].unitPrice;
    setFormData({ ...formData, items: newItems });
  };

  const handleSubmit = () => {
    if (!formData.entityId || formData.items.length === 0) {
      alert('Please select a partner and add items');
      return;
    }

    const total = formData.items.reduce((acc, i) => acc + i.total, 0);
    
    const docPayload: Omit<Document, 'id' | 'paidAmount'> = {
      type: currentDocType,
      number: formData.number,
      date: formData.date,
      entityId: formData.entityId,
      items: formData.items,
      totalAmount: total,
      status: 'CONFIRMED',
      relatedDocId: editingDoc?.relatedDocId
    };

    store.addDocument(docPayload);
    setView('LIST');
  };

  const transferDocument = (source: Document, targetType: DocType) => {
    setCurrentDocType(targetType);
    setFormData({
      number: `${targetType}-${Date.now().toString().substr(-6)}`,
      date: new Date().toISOString().split('T')[0],
      entityId: source.entityId,
      items: source.items.map(i => ({ ...i })) 
    });
    setEditingDoc({ relatedDocId: source.id }); 
    setView('FORM');
  };

  const handlePrint = (doc: Document, preview = false) => {
    const entity = category === 'SALES' 
      ? state.customers.find(c => c.id === doc.entityId)
      : state.suppliers.find(s => s.id === doc.entityId);
    
    if(entity) {
      if (preview) {
        const url = generateInvoicePDF(doc, entity, state.companyInfo, true);
        if (typeof url === 'string') setPreviewUrl(url);
      } else {
        generateInvoicePDF(doc, entity, state.companyInfo, false);
      }
    }
  };

  // Scanner Logic
  useEffect(() => {
    if (isScannerOpen && !scannerRef.current) {
      const scanner = new Html5QrcodeScanner(
        "reader", 
        { fps: 10, qrbox: { width: 250, height: 250 } },
        false
      );
      scannerRef.current = scanner;
      scanner.render((decodedText) => {
        const item = state.items.find(i => i.barcode === decodedText);
        if (item) {
          handleAddItem(item);
          alert(`Added ${item.description}`);
        } else {
          alert('Item not found with barcode: ' + decodedText);
        }
        // Keep scanner open for multiple scans
      }, (error) => {
        // console.warn(error);
      });
    }
    return () => {
      if (!isScannerOpen && scannerRef.current) {
        scannerRef.current.clear().catch(e => console.error(e));
        scannerRef.current = null;
      }
    };
  }, [isScannerOpen, state.items]);


  if (view === 'FORM') {
    const entityList = category === 'SALES' ? state.customers : state.suppliers;
    const total = formData.items.reduce((acc, i) => acc + i.total, 0);
    
    // Search Items
    const filteredItems = state.items.filter(i => 
      i.description.toLowerCase().includes(itemSearchTerm.toLowerCase()) ||
      i.itemNumber.toLowerCase().includes(itemSearchTerm.toLowerCase()) ||
      i.barcode.includes(itemSearchTerm)
    ).slice(0, 5); // Limit results

    return (
      <div className="p-6 bg-gray-50 min-h-screen">
        <div className="max-w-5xl mx-auto bg-white shadow-lg rounded-lg p-8">
          <div className="flex justify-between mb-6 border-b pb-4">
            <h2 className="text-2xl font-bold text-gray-800">
              New {currentDocType === 'SO' ? 'Sales Order' : currentDocType === 'DN' ? 'Delivery Note' : currentDocType === 'INV' ? 'Invoice' : 'Bill'}
            </h2>
            <button onClick={() => setView('LIST')} className="text-gray-500 hover:text-gray-800">Cancel</button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
            <div>
              <label className="block text-sm font-medium text-gray-700">Document Number</label>
              <input type="text" readOnly className="w-full border rounded p-2 bg-gray-100" value={formData.number} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Date</label>
              <input type="date" className="w-full border rounded p-2" value={formData.date} onChange={e => setFormData({...formData, date: e.target.value})} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">{category === 'SALES' ? 'Customer' : 'Supplier'}</label>
              <select 
                className="w-full border rounded p-2"
                value={formData.entityId}
                onChange={e => setFormData({...formData, entityId: e.target.value})}
              >
                <option value="">Select...</option>
                {entityList.map(e => (
                  <option key={e.id} value={e.id}>{e.businessName}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Add Items Section */}
          <div className="mb-6 p-4 bg-gray-50 rounded border">
            <h3 className="font-bold mb-3 text-sm uppercase text-gray-500">Add Items</h3>
            <div className="flex gap-2 mb-3">
              <div className="relative flex-1">
                <Search className="absolute left-2 top-2.5 text-gray-400" size={18}/>
                <input 
                  type="text" 
                  className="w-full border rounded p-2 pl-8" 
                  placeholder="Search by Name, Barcode, or Item #" 
                  value={itemSearchTerm}
                  onChange={e => setItemSearchTerm(e.target.value)}
                />
              </div>
              <button 
                onClick={() => setIsScannerOpen(true)}
                className="bg-gray-800 text-white px-3 rounded flex items-center gap-2 hover:bg-black"
              >
                <Camera size={18} /> Scan
              </button>
            </div>

            {/* Scanner Box */}
            {isScannerOpen && (
              <div className="mb-4 p-2 border rounded bg-black">
                <div className="flex justify-between text-white mb-2 px-2">
                  <span>Scan Barcode</span>
                  <button onClick={() => setIsScannerOpen(false)}><X size={18}/></button>
                </div>
                <div id="reader" className="w-full bg-white"></div>
              </div>
            )}

            {/* Search Results */}
            {itemSearchTerm && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2 mb-4">
                {filteredItems.map(item => (
                  <div key={item.id} className="border p-3 rounded bg-white shadow-sm flex justify-between items-center hover:bg-blue-50 cursor-pointer" onClick={() => handleAddItem(item)}>
                    <div>
                      <div className="font-bold text-sm">{item.description}</div>
                      <div className="text-xs text-gray-500">#{item.itemNumber} | Bar: {item.barcode} | Stock: {item.qtyOnHand}</div>
                    </div>
                    <Plus size={18} className="text-primary" />
                  </div>
                ))}
                {filteredItems.length === 0 && <div className="text-gray-500 text-sm p-2">No items found.</div>}
              </div>
            )}
          </div>

          <table className="w-full mb-6">
            <thead className="bg-gray-100 text-left text-sm font-bold text-gray-600">
              <tr>
                <th className="p-2">Barcode</th>
                <th className="p-2">Description</th>
                <th className="p-2 w-24">Qty</th>
                <th className="p-2 w-32">Unit Price</th>
                <th className="p-2 w-32 text-right">Total</th>
                <th className="p-2 w-10"></th>
              </tr>
            </thead>
            <tbody>
              {formData.items.map((item, idx) => (
                <tr key={idx} className="border-b">
                  <td className="p-2 text-xs text-gray-500">{item.barcode}</td>
                  <td className="p-2">{item.description}</td>
                  <td className="p-2">
                    <input type="number" className="w-full border p-1 rounded" value={item.quantity} onChange={e => updateItemQty(idx, Number(e.target.value))} />
                  </td>
                  <td className="p-2">
                    <input type="number" className="w-full border p-1 rounded" value={item.unitPrice} onChange={e => {
                      const newItems = [...formData.items];
                      newItems[idx].unitPrice = Number(e.target.value);
                      newItems[idx].total = newItems[idx].quantity * Number(e.target.value);
                      setFormData({ ...formData, items: newItems });
                    }} />
                  </td>
                  <td className="p-2 text-right">Le {item.total.toFixed(2)}</td>
                  <td className="p-2 text-red-500 cursor-pointer" onClick={() => {
                    const newItems = formData.items.filter((_, i) => i !== idx);
                    setFormData({ ...formData, items: newItems });
                  }}>X</td>
                </tr>
              ))}
              {formData.items.length === 0 && (
                <tr><td colSpan={6} className="p-4 text-center text-gray-400">No items added. Search or Scan to add.</td></tr>
              )}
            </tbody>
          </table>

          <div className="flex justify-between items-center border-t pt-6">
            <div className="text-xl font-bold">Total: Le {total.toFixed(2)}</div>
            <button onClick={handleSubmit} className="bg-primary text-white px-6 py-3 rounded-lg hover:bg-indigo-700 shadow">
              Save Document
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-800">{category === 'SALES' ? 'Sales Documents' : 'Bills & Purchases'}</h1>
        <div className="flex gap-2">
          {category === 'SALES' && (
            <>
              <button onClick={() => handleNew('SO')} className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600">New Order</button>
              <button onClick={() => handleNew('INV')} className="bg-primary text-white px-4 py-2 rounded hover:bg-indigo-700">New Invoice</button>
            </>
          )}
          {category === 'PURCHASE' && (
            <button onClick={() => handleNew('BILL')} className="bg-primary text-white px-4 py-2 rounded hover:bg-indigo-700">New Bill</button>
          )}
        </div>
      </div>

      {/* Document Tabs for Sales */}
      {category === 'SALES' && (
        <div className="flex gap-4 border-b">
          {['SO', 'DN', 'INV'].map(t => (
            <button 
              key={t}
              className={`pb-2 px-1 ${currentDocType === t ? 'border-b-2 border-primary text-primary font-bold' : 'text-gray-500'}`}
              onClick={() => setCurrentDocType(t as DocType)}
            >
              {t === 'SO' ? 'Sales Orders' : t === 'DN' ? 'Delivery Notes' : 'Invoices'}
            </button>
          ))}
        </div>
      )}

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-gray-50 text-gray-600 uppercase text-sm">
            <tr>
              <th className="p-4">Date</th>
              <th className="p-4">Number</th>
              <th className="p-4">Partner</th>
              <th className="p-4 text-right">Total</th>
              <th className="p-4">Status</th>
              <th className="p-4">Linked To</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {docs.filter(d => d.type === currentDocType).map(doc => {
              const related = docs.find(r => r.id === doc.relatedDocId);
              return (
                <tr key={doc.id} className="hover:bg-gray-50">
                  <td className="p-4">{doc.date}</td>
                  <td className="p-4 font-medium">{doc.number}</td>
                  <td className="p-4">{getEntityName(doc.entityId)}</td>
                  <td className="p-4 text-right">Le {doc.totalAmount.toFixed(2)}</td>
                  <td className="p-4">
                    <span className="bg-green-100 text-green-800 px-2 py-1 rounded-full text-xs">{doc.status}</span>
                  </td>
                  <td className="p-4 text-xs text-gray-500">{related ? `${related.type} ${related.number}` : '-'}</td>
                  <td className="p-4 text-right flex justify-end gap-2">
                    <button onClick={() => handlePrint(doc, true)} title="Preview PDF" className="text-indigo-600 hover:text-indigo-800">
                      <Eye size={18} />
                    </button>
                    <button onClick={() => handlePrint(doc, false)} title="Download PDF" className="text-gray-600 hover:text-black">
                      <Printer size={18} />
                    </button>
                    
                    {/* Transfer Actions */}
                    {doc.type === 'SO' && (
                      <button 
                        onClick={() => transferDocument(doc, 'DN')} 
                        className="text-blue-600 hover:text-blue-800 flex items-center gap-1 text-xs border border-blue-200 px-2 py-1 rounded"
                      >
                        To DN <ArrowRight size={12} />
                      </button>
                    )}
                    {(doc.type === 'SO' || doc.type === 'DN') && (
                      <button 
                        onClick={() => transferDocument(doc, 'INV')} 
                        className="text-indigo-600 hover:text-indigo-800 flex items-center gap-1 text-xs border border-indigo-200 px-2 py-1 rounded"
                      >
                        To INV <ArrowRight size={12} />
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
            {docs.filter(d => d.type === currentDocType).length === 0 && (
              <tr><td colSpan={7} className="p-8 text-center text-gray-500">No documents found</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Preview Modal */}
      {previewUrl && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-5xl h-[90vh] rounded-xl flex flex-col shadow-2xl overflow-hidden">
            <div className="flex justify-between items-center p-4 border-b bg-gray-50">
              <h3 className="font-bold text-lg text-gray-800 flex items-center gap-2">
                <Printer size={20} className="text-primary"/>
                Document Preview
              </h3>
              <button onClick={() => setPreviewUrl(null)} className="text-gray-500 hover:text-red-600 transition-colors">
                <X size={24} />
              </button>
            </div>
            <div className="flex-1 bg-gray-200 p-0">
              <iframe src={previewUrl} className="w-full h-full border-none" title="PDF Preview" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Documents;