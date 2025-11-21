import React, { useState } from 'react';
import { AppState, CompanyInfo } from '../types';
import { store } from '../services/store';
import { Building, Upload, Save, Download, FileUp } from 'lucide-react';

interface Props {
  state: AppState;
}

const Settings: React.FC<Props> = ({ state }) => {
  const [companyInfo, setCompanyInfo] = useState<CompanyInfo>(state.companyInfo);
  const [importMode, setImportMode] = useState<'ITEMS'|'CUSTOMERS'|'SUPPLIERS'>('ITEMS');
  const [csvContent, setCsvContent] = useState('');

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setCompanyInfo({ ...companyInfo, logoUrl: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const saveCompanyInfo = () => {
    store.updateCompanyInfo(companyInfo);
    alert('Company Info Saved');
  };

  const downloadTemplate = () => {
    let headers = '';
    let sample = '';

    if (importMode === 'ITEMS') {
      headers = 'ItemNumber,Description,Qty,Barcode,UnitPrice,CartonPrice';
      sample = 'ITM999,Sample Item Description,100,123456789,10.50,500.00';
    } else if (importMode === 'CUSTOMERS') {
      headers = 'Name,BusinessName,Address,Phone,Email';
      sample = 'John Doe,JD Enterprises,123 Market St Freetown,555-0123,john@example.com';
    } else if (importMode === 'SUPPLIERS') {
      headers = 'Name,BusinessName,Address,Phone,Email';
      sample = 'Jane Smith,Global Supplies Ltd,456 Port Rd,555-0987,sales@globalsupplies.com';
    }

    const blob = new Blob([`${headers}\n${sample}`], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `${importMode.toLowerCase()}_template.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleCsvUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const text = event.target?.result as string;
        setCsvContent(text);
      };
      reader.readAsText(file);
    }
  };

  const handleImport = () => {
    if (!csvContent) return;
    
    const lines = csvContent.trim().split('\n');
    // Assuming simple CSV: Header row skipped, then data
    // Format assumptions:
    // Item: ItemNumber,Description,Qty,Barcode,UnitPrice,CartonPrice
    // Customer/Supplier: Name,BusinessName,Address,Phone,Email

    try {
      const rows = lines.slice(1).map(line => {
        // Handle basic CSV parsing (handling commas inside quotes is complex, simple split for now)
        return line.split(',').map(c => c.trim());
      });
      
      if (importMode === 'ITEMS') {
        const items = rows.map(r => ({
          itemNumber: r[0],
          description: r[1],
          qtyOnHand: Number(r[2] || 0),
          barcode: r[3],
          unitPrice: Number(r[4] || 0),
          unitsPerCarton: 1, // Defaulting to 1 as per current CSV structure
          cartonPrice: Number(r[5] || 0)
        })).filter(i => i.itemNumber && i.description); // Basic validation
        store.importItems(items);
      } else if (importMode === 'CUSTOMERS') {
        const customers = rows.map(r => ({
          name: r[0],
          businessName: r[1],
          address: r[2],
          phone: r[3],
          email: r[4]
        })).filter(c => c.name);
        store.importCustomers(customers);
      } else if (importMode === 'SUPPLIERS') {
        const suppliers = rows.map(r => ({
          name: r[0],
          businessName: r[1],
          address: r[2],
          phone: r[3],
          email: r[4]
        })).filter(s => s.name);
        store.importSuppliers(suppliers);
      }
      
      alert(`Imported successfully. Check the respective pages to see new data.`);
      setCsvContent('');
    } catch (e) {
      alert('Error parsing CSV. Please check format.');
      console.error(e);
    }
  };

  return (
    <div className="p-6 space-y-8">
      <h1 className="text-2xl font-bold text-gray-800">System Settings</h1>

      {/* Company Info */}
      <div className="bg-white p-6 rounded-lg shadow">
        <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
          <Building size={24} /> Company Information
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Company Name</label>
              <input type="text" className="w-full border rounded p-2" value={companyInfo.name} onChange={e => setCompanyInfo({...companyInfo, name: e.target.value})} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Address</label>
              <textarea className="w-full border rounded p-2" rows={2} value={companyInfo.address} onChange={e => setCompanyInfo({...companyInfo, address: e.target.value})} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Phone</label>
              <input type="text" className="w-full border rounded p-2" value={companyInfo.phone} onChange={e => setCompanyInfo({...companyInfo, phone: e.target.value})} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Email</label>
              <input type="text" className="w-full border rounded p-2" value={companyInfo.email} onChange={e => setCompanyInfo({...companyInfo, email: e.target.value})} />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Logo</label>
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center h-48 flex flex-col items-center justify-center">
              {companyInfo.logoUrl ? (
                <img src={companyInfo.logoUrl} alt="Logo" className="max-h-full max-w-full object-contain" />
              ) : (
                <span className="text-gray-400">No logo uploaded</span>
              )}
            </div>
            <input type="file" accept="image/*" onChange={handleLogoUpload} className="mt-2 block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"/>
          </div>
        </div>
        <div className="mt-4 flex justify-end">
          <button onClick={saveCompanyInfo} className="bg-primary text-white px-6 py-2 rounded flex items-center gap-2 hover:bg-indigo-700">
            <Save size={18} /> Save Settings
          </button>
        </div>
      </div>

      {/* Bulk Import */}
      <div className="bg-white p-6 rounded-lg shadow">
        <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
          <Upload size={24} /> Bulk Import Data
        </h2>
        <div className="flex gap-4 mb-4 border-b">
          <button className={`pb-2 px-4 ${importMode === 'ITEMS' ? 'border-b-2 border-primary font-bold' : ''}`} onClick={() => { setImportMode('ITEMS'); setCsvContent(''); }}>Items</button>
          <button className={`pb-2 px-4 ${importMode === 'CUSTOMERS' ? 'border-b-2 border-primary font-bold' : ''}`} onClick={() => { setImportMode('CUSTOMERS'); setCsvContent(''); }}>Customers</button>
          <button className={`pb-2 px-4 ${importMode === 'SUPPLIERS' ? 'border-b-2 border-primary font-bold' : ''}`} onClick={() => { setImportMode('SUPPLIERS'); setCsvContent(''); }}>Suppliers</button>
        </div>
        
        <div className="mb-4 flex flex-wrap gap-4 items-end">
            <div>
                <p className="text-sm text-gray-600 mb-1">1. Download Template</p>
                <button onClick={downloadTemplate} className="text-sm bg-gray-100 border border-gray-300 px-3 py-2 rounded flex items-center gap-2 hover:bg-gray-200 text-gray-700">
                    <Download size={16} /> Download {importMode.toLowerCase()}_template.csv
                </button>
            </div>
            <div>
                <p className="text-sm text-gray-600 mb-1">2. Upload CSV File</p>
                <label className="cursor-pointer text-sm bg-gray-100 border border-gray-300 px-3 py-2 rounded flex items-center gap-2 hover:bg-gray-200 text-gray-700">
                    <FileUp size={16} />
                    <span>Upload CSV</span>
                    <input type="file" accept=".csv" onChange={handleCsvUpload} className="hidden" />
                </label>
            </div>
        </div>

        <p className="text-sm text-gray-500 mb-2">
          Review or paste your CSV data below. First row (headers) will be skipped. <br/>
          {importMode === 'ITEMS' && 'Format: ItemNumber, Description, Qty, Barcode, UnitPrice, CartonPrice'}
          {importMode === 'CUSTOMERS' && 'Format: Name, BusinessName, Address, Phone, Email'}
          {importMode === 'SUPPLIERS' && 'Format: Name, BusinessName, Address, Phone, Email'}
        </p>
        
        <textarea 
          className="w-full border rounded p-2 font-mono text-xs bg-gray-50" 
          rows={10} 
          placeholder="Paste CSV content here or upload a file..."
          value={csvContent}
          onChange={e => setCsvContent(e.target.value)}
        />
        
        <div className="mt-4 flex justify-end">
          <button onClick={handleImport} className="bg-green-600 text-white px-6 py-2 rounded flex items-center gap-2 hover:bg-green-700">
            <Upload size={18} /> Import Records
          </button>
        </div>
      </div>
    </div>
  );
};

export default Settings;