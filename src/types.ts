export interface Customer {
  id: number;
  name: string;
  mobile: string;
  address: string;
  gstin: string;
  state: string;
  statecode: string;
}

export interface Product {
  id: number;
  name: string;
  hsn: string;
  price: number;
}

export interface Party {
  id: number;
  name: string;
  address: string;
  gstin: string;
  statecode: string;
}

export interface InvoiceItem {
  id: number;
  name: string;
  hsn: string;
  qty: number;
  m: string;
  c: string;
  mc: string;
  rate: number;
  amt: number;
}

export interface InvoicePartyInfo {
  name: string;
  address: string;
  gstin: string;
  stateCode: string;
}

export interface Invoice {
  id: number;
  invoiceNo: number;
  invoiceNoStr: string;
  date: string;
  reverseCharge: string;
  transport: string;
  lrNo: string;
  transportDate: string;
  supplyDate: string;
  bundles: string;
  placeOfSupply: string;
  stateCode: string;
  receiver: InvoicePartyInfo;
  consignee: InvoicePartyInfo;
  items: InvoiceItem[];
  taxable: number;
  cgstRate: number;
  cgstAmt: number;
  sgstRate: number;
  sgstAmt: number;
  igstRate: number;
  igstAmt: number;
  grandTotal: number;
  createdAt: string;
}

export interface StoreSettings {
  nextInvoiceNo: number;
}

export type ViewMode = 
  | 'dashboard' 
  | 'billing' 
  | 'invoices' 
  | 'parties' 
  | 'customers' 
  | 'products' 
  | 'reports';
