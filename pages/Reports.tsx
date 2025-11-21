import React, { useState } from 'react';
import { AppState } from '../types';
import { generateSOA } from '../services/pdf';
import { Download, FileText, Eye, X } from 'lucide-react';

interface Props {
  state: AppState;
}

const Reports: React.FC<Props> = ({ state }) => {
  const [reportType, setReportType] = useState<'CUSTOMER' | 'SUPPLIER'>('CUSTOMER');
  const [entityId, setEntityId] = useState('');
  const [startDate, setStartDate] = useState(new Date(new Date().getFullYear(), 0, 1).toISOString().split('T')[0]);
  const [endDate, setEndDate] = useState(new Date().toISOString().split('T')[0]);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const entityList = reportType === 'CUSTOMER' ? state.customers : state.suppliers;

  const getData = () => {
    if (!entityId) return null;
    const entity = entityList.find(e => e.id === entityId);
    if (!entity) return null;

    // Filter relevant data
    const relatedDocs = state.documents.filter(d => 
      d.entityId === entityId && 
      d.date >= startDate && 
      d.date <= endDate &&
      (reportType === 'CUSTOMER' ? ['INV'] : ['BILL']).includes(d.type)
    );

    const relatedTx = state.transactions.filter(t => 
      t.entityId === entityId &&
      t.date >= startDate && 
      t.date <= endDate
    );

    return { entity, relatedDocs, relatedTx };
  };

  const handleDownload = () => {
    const data = getData();
    if (!data) {
      alert('Please select a partner');
      return;
    }
    generateSOA(data.entity, data.relatedDocs, data.relatedTx, startDate, endDate, reportType, false);
  };

  const handlePreview = () => {
    const data = getData();
    if (!data) {
      alert('Please select a partner');
      return;
    }
    const url = generateSOA(data.entity, data.relatedDocs, data.relatedTx, startDate, endDate, reportType, true);
    if (url && typeof url === 'string') setPreviewUrl(url);
  };

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold text-gray-800">Statement of Account</h1>

      <div className="bg-white p-8 rounded-lg shadow max-w-2xl mx-auto">
        <div className="space-y-6">
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Report Type</label>
            <div className="flex gap-4">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="radio" name="type" checked={reportType === 'CUSTOMER'} onChange={() => { setReportType('CUSTOMER'); setEntityId(''); }} />
                Customer Statement
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="radio" name="type" checked={reportType === 'SUPPLIER'} onChange={() => { setReportType('SUPPLIER'); setEntityId(''); }} />
                Supplier Statement
              </label>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Select {reportType === 'CUSTOMER' ? 'Customer' : 'Supplier'}</label>
            <select className="w-full border rounded p-3" value={entityId} onChange={e => setEntityId(e.target.value)}>
              <option value="">-- Select --</option>
              {entityList.map(e => (
                <option key={e.id} value={e.id}>{e.businessName} ({e.name})</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">From Date</label>
              <input type="date" className="w-full border rounded p-3" value={startDate} onChange={e => setStartDate(e.target.value)} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">To Date</label>
              <input type="date" className="w-full border rounded p-3" value={endDate} onChange={e => setEndDate(e.target.value)} />
            </div>
          </div>

          <div className="pt-4 flex gap-3">
            <button onClick={handlePreview} className="flex-1 bg-gray-800 text-white py-3 rounded-lg hover:bg-gray-900 flex items-center justify-center gap-2 font-bold shadow-lg">
              <Eye size={20} />
              Preview
            </button>
            <button onClick={handleDownload} className="flex-1 bg-indigo-600 text-white py-3 rounded-lg hover:bg-indigo-700 flex items-center justify-center gap-2 font-bold shadow-lg">
              <Download size={20} />
              Download PDF
            </button>
          </div>

        </div>
      </div>

      <div className="text-center text-gray-400 mt-8 flex flex-col items-center">
        <FileText size={48} className="mb-2 opacity-20" />
        <p>Generate professional PDF reports for your records.</p>
      </div>

      {/* Preview Modal */}
      {previewUrl && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-5xl h-[90vh] rounded-xl flex flex-col shadow-2xl overflow-hidden">
            <div className="flex justify-between items-center p-4 border-b bg-gray-50">
              <h3 className="font-bold text-lg text-gray-800 flex items-center gap-2">
                <FileText size={20} className="text-primary"/>
                Report Preview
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

export default Reports;