import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Document, Transaction, Customer, Supplier, CompanyInfo } from '../types';

// Helper to format currency
const formatCurrency = (amount: number) => `Le ${amount.toFixed(2)}`;

const addCompanyHeader = (doc: jsPDF, companyInfo: CompanyInfo) => {
  if (companyInfo.logoUrl) {
    try {
      doc.addImage(companyInfo.logoUrl, 'JPEG', 14, 10, 30, 30);
    } catch (e) {
      console.error("Error adding logo", e);
    }
  }

  doc.setFontSize(18);
  doc.setTextColor(79, 70, 229);
  doc.text(companyInfo.name, 50, 20);
  
  doc.setFontSize(10);
  doc.setTextColor(100, 100, 100);
  doc.text(companyInfo.address, 50, 26);
  doc.text(`Phone: ${companyInfo.phone}`, 50, 31);
  doc.text(`Email: ${companyInfo.email}`, 50, 36);
  
  return 50; // Return Y start for body
};

export const generateSOA = (
  entity: Customer | Supplier,
  documents: Document[],
  transactions: Transaction[],
  startDate: string,
  endDate: string,
  type: 'CUSTOMER' | 'SUPPLIER',
  returnBlob: boolean = false,
  companyInfo?: CompanyInfo
): string | void => {
  const doc = new jsPDF();

  // Header
  let startY = 22;
  if (companyInfo) {
    startY = addCompanyHeader(doc, companyInfo);
  }

  doc.setFontSize(20);
  doc.setTextColor(0,0,0);
  doc.text('Statement of Account', 14, startY + 15);
  
  doc.setFontSize(12);
  doc.text(`For: ${entity.businessName} (${entity.name})`, 14, startY + 25);
  doc.text(`Period: ${startDate} to ${endDate}`, 14, startY + 33);
  doc.text(`Date Generated: ${new Date().toLocaleDateString()}`, 14, startY + 41);

  // Data Preparation
  const events = [
    ...documents.map(d => ({
      date: d.date,
      type: d.type,
      ref: d.number,
      debit: type === 'CUSTOMER' ? d.totalAmount : 0,
      credit: type === 'SUPPLIER' ? d.totalAmount : 0,
      balance: 0 
    })),
    ...transactions.map(t => ({
      date: t.date,
      type: t.type === 'RECEIPT' ? 'Payment Rcvd' : 'Payment Sent',
      ref: t.reference || 'N/A',
      debit: type === 'SUPPLIER' ? t.amount : 0,
      credit: type === 'CUSTOMER' ? t.amount : 0,
      balance: 0
    }))
  ].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  let balance = 0;
  const tableRows = events.map(e => {
    if (type === 'CUSTOMER') {
      balance += e.debit - e.credit;
    } else {
      balance += e.credit - e.debit; 
    }
    return [
      e.date,
      e.type,
      e.ref,
      e.debit > 0 ? formatCurrency(e.debit) : '-',
      e.credit > 0 ? formatCurrency(e.credit) : '-',
      formatCurrency(balance)
    ];
  });

  // @ts-ignore
  autoTable(doc, {
    startY: startY + 50,
    head: [['Date', 'Type', 'Ref', 'Debit', 'Credit', 'Balance']],
    body: tableRows,
    theme: 'grid',
    headStyles: { fillColor: [79, 70, 229] },
  });

  const finalY = (doc as any).lastAutoTable.finalY + 10;
  doc.text(`Closing Balance: ${formatCurrency(balance)}`, 14, finalY);

  if (returnBlob) {
    return doc.output('bloburl');
  } else {
    doc.save(`SOA_${entity.businessName}_${startDate}_${endDate}.pdf`);
  }
};

export const generateInvoicePDF = (
  docData: Document, 
  entity: Customer | Supplier, 
  companyInfo: CompanyInfo,
  returnBlob: boolean = false
): string | void => {
  const doc = new jsPDF();
  
  const startY = addCompanyHeader(doc, companyInfo);
  
  doc.setFontSize(22);
  doc.setTextColor(79, 70, 229);
  const docTitle = docData.type === 'INV' ? 'INVOICE' : docData.type === 'SO' ? 'SALES ORDER' : docData.type === 'DN' ? 'DELIVERY NOTE' : 'BILL';
  doc.text(docTitle, 14, startY + 20);
  
  doc.setFontSize(10);
  doc.setTextColor(0, 0, 0);
  doc.text(`Number: ${docData.number}`, 14, startY + 30);
  doc.text(`Date: ${docData.date}`, 14, startY + 36);
  
  doc.text(`Bill To:`, 14, startY + 48);
  doc.setFontSize(12);
  doc.text(entity.businessName, 14, startY + 54);
  doc.setFontSize(10);
  doc.text(entity.address, 14, startY + 60);
  doc.text(entity.phone, 14, startY + 66);

  const rows = docData.items.map(item => [
    item.barcode,
    item.description,
    item.quantity,
    formatCurrency(item.unitPrice),
    formatCurrency(item.total)
  ]);

  // @ts-ignore
  autoTable(doc, {
    startY: startY + 75,
    head: [['Barcode', 'Description', 'Qty', 'Unit Price', 'Total']],
    body: rows,
    theme: 'striped',
    headStyles: { fillColor: [60, 60, 60] }
  });

  const finalY = (doc as any).lastAutoTable.finalY + 10;
  doc.setFontSize(14);
  doc.text(`Total: ${formatCurrency(docData.totalAmount)}`, 150, finalY);

  if (returnBlob) {
    return doc.output('bloburl');
  } else {
    doc.save(`${docData.type}_${docData.number}.pdf`);
  }
}