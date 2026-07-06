import { Customer, Product, Party, Invoice, StoreSettings } from '../types';

const KEYS = {
  INIT: 'akb_init_react_v1',
  CUSTOMERS: 'akb_customers',
  PRODUCTS: 'akb_products',
  INVOICES: 'akb_invoices',
  RECEIVERS: 'akb_receivers',
  CONSIGNEES: 'akb_consignees',
  SETTINGS: 'akb_settings',
  AUTH: 'akb_auth',
  LAST_BACKUP: 'akb_last_backup_time'
};

const INITIAL_CUSTOMERS: Customer[] = [
  { id: 1, name: "Ramesh Textiles", mobile: "9876543210", address: "Tenali", gstin: "37AAACR5055K1Z5", state: "Andhra Pradesh", statecode: "37" },
  { id: 2, name: "Anudeep Sai Handlooms", mobile: "9123456789", address: "Guntur", gstin: "", state: "Andhra Pradesh", statecode: "37" },
  { id: 3, name: "Kumar Traders", mobile: "9988776655", address: "Vijayawada", gstin: "36AAACR5055K1Z7", state: "Telangana", statecode: "36" }
];

const INITIAL_PRODUCTS: Product[] = [
  { id: 1, name: "Khadi Cotton Shirt", hsn: "6205", price: 1200 },
  { id: 2, name: "Khadi Silk Saree", hsn: "6304", price: 4500 },
  { id: 3, name: "Cotton Dhoti Pure", hsn: "6207", price: 850 },
  { id: 4, name: "Khadi Handloom Towel", hsn: "6302", price: 350 },
  { id: 5, name: "Poly-Cotton Shirt Piece", hsn: "6205", price: 680 },
  { id: 6, name: "Khadi Kurta Fabric (per Meter)", hsn: "5208", price: 320 }
];

const INITIAL_RECEIVERS: Party[] = [
  { id: 1, name: "Ramesh Textiles", address: "Tenali, Guntur Dist.", gstin: "37AAACR5055K1Z5", statecode: "37" },
  { id: 2, name: "Anudeep Sai Handlooms", address: "Main Road, Guntur", gstin: "", statecode: "37" },
  { id: 3, name: "Kumar Traders", address: "MG Road, Vijayawada", gstin: "36AAACR5055K1Z7", statecode: "36" }
];

const INITIAL_CONSIGNEES: Party[] = [
  { id: 1, name: "Ramesh Textiles", address: "Tenali, Guntur Dist.", gstin: "37AAACR5055K1Z5", statecode: "37" },
  { id: 2, name: "Kumar Traders Warehouse", address: "Autonagar, Vijayawada", gstin: "36AAACR5055K1Z7", statecode: "36" }
];

export const StorageService = {
  init(): void {
    if (!localStorage.getItem(KEYS.INIT)) {
      if (!localStorage.getItem(KEYS.CUSTOMERS)) {
        localStorage.setItem(KEYS.CUSTOMERS, JSON.stringify(INITIAL_CUSTOMERS));
      }
      if (!localStorage.getItem(KEYS.PRODUCTS)) {
        localStorage.setItem(KEYS.PRODUCTS, JSON.stringify(INITIAL_PRODUCTS));
      }
      if (!localStorage.getItem(KEYS.RECEIVERS)) {
        localStorage.setItem(KEYS.RECEIVERS, JSON.stringify(INITIAL_RECEIVERS));
      }
      if (!localStorage.getItem(KEYS.CONSIGNEES)) {
        localStorage.setItem(KEYS.CONSIGNEES, JSON.stringify(INITIAL_CONSIGNEES));
      }
      if (!localStorage.getItem(KEYS.INVOICES)) {
        localStorage.setItem(KEYS.INVOICES, JSON.stringify([]));
      }
      if (!localStorage.getItem(KEYS.SETTINGS)) {
        localStorage.setItem(KEYS.SETTINGS, JSON.stringify({ nextInvoiceNo: 1 }));
      }
      localStorage.setItem(KEYS.INIT, "1");
    }
  },

  getCustomers(): Customer[] {
    try {
      const raw = localStorage.getItem(KEYS.CUSTOMERS);
      return raw ? JSON.parse(raw) : [];
    } catch { return []; }
  },
  saveCustomers(data: Customer[]): void {
    localStorage.setItem(KEYS.CUSTOMERS, JSON.stringify(data));
  },

  getProducts(): Product[] {
    try {
      const raw = localStorage.getItem(KEYS.PRODUCTS);
      return raw ? JSON.parse(raw) : [];
    } catch { return []; }
  },
  saveProducts(data: Product[]): void {
    localStorage.setItem(KEYS.PRODUCTS, JSON.stringify(data));
  },

  getReceivers(): Party[] {
    try {
      const raw = localStorage.getItem(KEYS.RECEIVERS);
      return raw ? JSON.parse(raw) : [];
    } catch { return []; }
  },
  saveReceivers(data: Party[]): void {
    localStorage.setItem(KEYS.RECEIVERS, JSON.stringify(data));
  },

  getConsignees(): Party[] {
    try {
      const raw = localStorage.getItem(KEYS.CONSIGNEES);
      return raw ? JSON.parse(raw) : [];
    } catch { return []; }
  },
  saveConsignees(data: Party[]): void {
    localStorage.setItem(KEYS.CONSIGNEES, JSON.stringify(data));
  },

  getInvoices(): Invoice[] {
    try {
      const raw = localStorage.getItem(KEYS.INVOICES);
      const list = raw ? JSON.parse(raw) : [];
      return Array.isArray(list) ? list : [];
    } catch { return []; }
  },
  saveInvoices(data: Invoice[]): boolean {
    try {
      localStorage.setItem(KEYS.INVOICES, JSON.stringify(data));
      return true;
    } catch (e) {
      console.error("Storage save failed", e);
      return false;
    }
  },

  getSettings(): StoreSettings {
    try {
      const raw = localStorage.getItem(KEYS.SETTINGS);
      return raw ? JSON.parse(raw) : { nextInvoiceNo: 1 };
    } catch { return { nextInvoiceNo: 1 }; }
  },
  saveSettings(settings: StoreSettings): void {
    localStorage.setItem(KEYS.SETTINGS, JSON.stringify(settings));
  },

  exportAllData(): string {
    this.recordBackupDate();
    const data = {
      version: "1.0",
      timestamp: new Date().toISOString(),
      customers: this.getCustomers(),
      products: this.getProducts(),
      receivers: this.getReceivers(),
      consignees: this.getConsignees(),
      invoices: this.getInvoices(),
      settings: this.getSettings()
    };
    return JSON.stringify(data, null, 2);
  },

  getLastBackupDate(): string | null {
    try {
      return localStorage.getItem(KEYS.LAST_BACKUP);
    } catch { return null; }
  },

  recordBackupDate(): void {
    try {
      localStorage.setItem(KEYS.LAST_BACKUP, new Date().toISOString());
    } catch { /* ignore */ }
  },

  triggerDownloadBackup(): void {
    const jsonStr = this.exportAllData();
    const today = new Date().toISOString().split('T')[0];
    const anchor = document.createElement('a');
    anchor.setAttribute("href", "data:text/json;charset=utf-8," + encodeURIComponent(jsonStr));
    anchor.setAttribute("download", `AKB_Store_Backup_${today}.json`);
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
  },

  importData(jsonStr: string): boolean {
    try {
      const data = JSON.parse(jsonStr);
      if (data && typeof data === 'object') {
        if (Array.isArray(data.customers)) this.saveCustomers(data.customers);
        if (Array.isArray(data.products)) this.saveProducts(data.products);
        if (Array.isArray(data.receivers)) this.saveReceivers(data.receivers);
        if (Array.isArray(data.consignees)) this.saveConsignees(data.consignees);
        if (Array.isArray(data.invoices)) this.saveInvoices(data.invoices);
        if (data.settings) this.saveSettings(data.settings);
        return true;
      }
      return false;
    } catch {
      return false;
    }
  }
};
