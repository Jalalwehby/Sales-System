export interface Item {
  id: string;
  itemNumber: string;
  description: string;
  qtyOnHand: number;
  barcode: string;
  unitPrice: number;
  unitsPerCarton: number;
  cartonPrice: number;
}

export interface Customer {
  id: string;
  name: string;
  businessName: string;
  address: string;
  phone: string;
  email: string;
}

export interface Supplier {
  id: string;
  name: string;
  businessName: string;
  address: string;
  phone: string;
  email: string;
}

export type DocType = 'SO' | 'DN' | 'INV' | 'BILL';
export type DocStatus = 'DRAFT' | 'CONFIRMED' | 'PAID' | 'PARTIAL' | 'COMPLETED';

export interface DocItem {
  itemId: string;
  description: string;
  quantity: number;
  unitPrice: number;
  total: number;
  barcode: string; // Added for PDF display
}

export interface Document {
  id: string;
  type: DocType;
  number: string;
  date: string;
  dueDate?: string;
  entityId: string; // CustomerId or SupplierId
  items: DocItem[];
  totalAmount: number;
  status: DocStatus;
  relatedDocId?: string; // For linking SO -> DN -> INV
  notes?: string;
  paidAmount: number;
}

export type TransactionType = 'PAYMENT' | 'RECEIPT';

export interface Transaction {
  id: string;
  type: TransactionType;
  date: string;
  entityId: string;
  amount: number;
  relatedDocIds: string[]; // Which invoices/bills this pays
  reference?: string;
}

export interface CompanyInfo {
  name: string;
  address: string;
  phone: string;
  email: string;
  logoUrl: string; // Base64 string
}

export interface AppState {
  items: Item[];
  customers: Customer[];
  suppliers: Supplier[];
  documents: Document[];
  transactions: Transaction[];
  companyInfo: CompanyInfo;
}