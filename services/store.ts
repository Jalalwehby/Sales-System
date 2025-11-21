import { AppState, Item, Customer, Supplier, Document, Transaction, DocType, CompanyInfo } from '../types';

const STORAGE_KEY = 'nexsales_erp_db_v2';

// Initial seed data
const INITIAL_STATE: AppState = {
  items: [
    { id: '1', itemNumber: 'ITM001', description: 'Wireless Mouse', qtyOnHand: 100, barcode: '8834712', unitPrice: 25, unitsPerCarton: 50, cartonPrice: 1000 },
    { id: '2', itemNumber: 'ITM002', description: 'Mechanical Keyboard', qtyOnHand: 40, barcode: '8834713', unitPrice: 120, unitsPerCarton: 10, cartonPrice: 1100 },
  ],
  customers: [
    { id: 'c1', name: 'John Doe', businessName: 'Doe Retail', address: '123 Main St', phone: '555-0101', email: 'john@doeretail.com' },
  ],
  suppliers: [
    { id: 's1', name: 'Acme Corp', businessName: 'Acme Wholesale', address: '456 Ind Park', phone: '555-0202', email: 'sales@acme.com' },
  ],
  documents: [],
  transactions: [],
  companyInfo: {
    name: 'Foodland Store',
    address: '123 Business Rd, Freetown',
    phone: '123-456-789',
    email: 'info@foodlandstore.com',
    logoUrl: ''
  }
};

class StoreService {
  private state: AppState;
  private listeners: (() => void)[] = [];

  constructor() {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      this.state = JSON.parse(stored);
      // Ensure companyInfo exists if migrating from v1
      if (!this.state.companyInfo) {
        this.state.companyInfo = INITIAL_STATE.companyInfo;
      }
    } else {
      this.state = INITIAL_STATE;
    }
  }

  private notify() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
    this.listeners.forEach(l => l());
  }

  subscribe(listener: () => void) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  getState() {
    return this.state;
  }

  // Generic Helpers
  generateId() {
    return Math.random().toString(36).substr(2, 9);
  }

  // Company Info
  updateCompanyInfo(info: CompanyInfo) {
    this.state.companyInfo = info;
    this.notify();
  }

  // Items
  addItem(item: Omit<Item, 'id'>) {
    this.state.items.push({ ...item, id: this.generateId() });
    this.notify();
  }
  updateItem(id: string, data: Partial<Item>) {
    this.state.items = this.state.items.map(i => i.id === id ? { ...i, ...data } : i);
    this.notify();
  }
  deleteItem(id: string) {
    this.state.items = this.state.items.filter(i => i.id !== id);
    this.notify();
  }
  importItems(items: Omit<Item, 'id'>[]) {
    const newItems = items.map(i => ({ ...i, id: this.generateId() }));
    this.state.items = [...this.state.items, ...newItems];
    this.notify();
  }

  // Customers
  addCustomer(customer: Omit<Customer, 'id'>) {
    this.state.customers.push({ ...customer, id: this.generateId() });
    this.notify();
  }
  updateCustomer(id: string, data: Partial<Customer>) {
    this.state.customers = this.state.customers.map(c => c.id === id ? { ...c, ...data } : c);
    this.notify();
  }
  deleteCustomer(id: string) {
    this.state.customers = this.state.customers.filter(c => c.id !== id);
    this.notify();
  }
  importCustomers(customers: Omit<Customer, 'id'>[]) {
    const newCustomers = customers.map(c => ({ ...c, id: this.generateId() }));
    this.state.customers = [...this.state.customers, ...newCustomers];
    this.notify();
  }

  // Suppliers
  addSupplier(supplier: Omit<Supplier, 'id'>) {
    this.state.suppliers.push({ ...supplier, id: this.generateId() });
    this.notify();
  }
  updateSupplier(id: string, data: Partial<Supplier>) {
    this.state.suppliers = this.state.suppliers.map(s => s.id === id ? { ...s, ...data } : s);
    this.notify();
  }
  deleteSupplier(id: string) {
    this.state.suppliers = this.state.suppliers.filter(s => s.id !== id);
    this.notify();
  }
  importSuppliers(suppliers: Omit<Supplier, 'id'>[]) {
    const newSuppliers = suppliers.map(s => ({ ...s, id: this.generateId() }));
    this.state.suppliers = [...this.state.suppliers, ...newSuppliers];
    this.notify();
  }

  // Documents
  addDocument(doc: Omit<Document, 'id' | 'paidAmount'>) {
    this.state.documents.push({ 
      ...doc, 
      id: this.generateId(),
      paidAmount: 0 
    });
    this.notify();
  }

  updateDocumentStatus(id: string, status: Document['status']) {
    this.state.documents = this.state.documents.map(d => 
      d.id === id ? { ...d, status } : d
    );
    this.notify();
  }

  // Transactions
  addTransaction(tx: Omit<Transaction, 'id'>) {
    const newTx = { ...tx, id: this.generateId() };
    this.state.transactions.push(newTx);

    let remainingTxAmount = tx.amount;
     
    tx.relatedDocIds.forEach(docId => {
      const doc = this.state.documents.find(d => d.id === docId);
      if (doc && remainingTxAmount > 0) {
        const outstanding = doc.totalAmount - doc.paidAmount;
        const toPay = Math.min(outstanding, remainingTxAmount);
         
        doc.paidAmount += toPay;
        remainingTxAmount -= toPay;
         
        if (doc.paidAmount >= doc.totalAmount - 0.01) doc.status = 'PAID';
        else doc.status = 'PARTIAL';
      }
    });
     
    this.notify();
  }

  getDocPaidAmount(docId: string) {
    const doc = this.state.documents.find(d => d.id === docId);
    return doc ? doc.paidAmount : 0;
  }
}

export const store = new StoreService();