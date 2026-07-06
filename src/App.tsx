/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useCallback } from 'react';
import { Menu, Calendar } from 'lucide-react';
import { 
  ViewMode, 
  Invoice, 
  Customer, 
  Product, 
  Party, 
  StoreSettings 
} from './types';
import { StorageService } from './services/storage';
import { LoginScreen } from './components/LoginScreen';
import { Sidebar } from './components/Sidebar';
import { DashboardView } from './components/DashboardView';
import { GSTBillingView } from './components/GSTBillingView';
import { InvoiceHistoryView } from './components/InvoiceHistoryView';
import { PartiesView } from './components/PartiesView';
import { CustomersView } from './components/CustomersView';
import { ProductsView } from './components/ProductsView';
import { ReportsView } from './components/ReportsView';
import { InvoicePrintModal } from './components/InvoicePrintModal';
import { ToastContainer, ToastMessage } from './components/Toast';

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [currentView, setCurrentView] = useState<ViewMode>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);

  // App state
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [receivers, setReceivers] = useState<Party[]>([]);
  const [consignees, setConsignees] = useState<Party[]>([]);
  const [settings, setSettings] = useState<StoreSettings>({ nextInvoiceNo: 1 });

  // Modal print preview
  const [previewInvoice, setPreviewInvoice] = useState<Invoice | null>(null);

  // Toast notifications
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const showToast = useCallback((message: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToasts((prev) => [
      ...prev,
      { id: Date.now() + Math.random(), message, type }
    ]);
  }, []);

  const dismissToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const refreshData = useCallback(() => {
    setInvoices(StorageService.getInvoices());
    setCustomers(StorageService.getCustomers());
    setProducts(StorageService.getProducts());
    setReceivers(StorageService.getReceivers());
    setConsignees(StorageService.getConsignees());
    setSettings(StorageService.getSettings());
  }, []);

  useEffect(() => {
    StorageService.init();
    refreshData();
    const authStatus = sessionStorage.getItem('akb_auth');
    if (authStatus === '1') {
      setIsAuthenticated(true);
    }
  }, [refreshData]);

  const handleLoginSuccess = () => {
    sessionStorage.setItem('akb_auth', '1');
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    sessionStorage.removeItem('akb_auth');
    setIsAuthenticated(false);
  };

  // Handlers for data mutations
  const handleSaveInvoice = (newInvoice: Invoice) => {
    const currentList = StorageService.getInvoices();
    const updatedList = [...currentList, newInvoice];
    StorageService.saveInvoices(updatedList);
    
    const newSettings = { ...settings, nextInvoiceNo: (settings.nextInvoiceNo || 1) + 1 };
    StorageService.saveSettings(newSettings);

    refreshData();
    showToast(`Invoice #${newInvoice.invoiceNoStr} created successfully!`, 'success');
    
    // Open preview modal immediately
    setPreviewInvoice(newInvoice);
  };

  const handleDeleteInvoice = (id: number) => {
    const currentList = StorageService.getInvoices();
    const updatedList = currentList.filter((inv) => inv.id !== id);
    StorageService.saveInvoices(updatedList);
    refreshData();
    showToast('Invoice deleted', 'info');
  };

  const handleSaveParty = (type: 'receiver' | 'consignee', party: Party) => {
    if (type === 'receiver') {
      const list = StorageService.getReceivers();
      const idx = list.findIndex((p) => p.id === party.id || p.name.toLowerCase() === party.name.toLowerCase());
      if (idx >= 0) {
        list[idx] = party;
      } else {
        list.push(party);
      }
      StorageService.saveReceivers(list);
    } else {
      const list = StorageService.getConsignees();
      const idx = list.findIndex((p) => p.id === party.id || p.name.toLowerCase() === party.name.toLowerCase());
      if (idx >= 0) {
        list[idx] = party;
      } else {
        list.push(party);
      }
      StorageService.saveConsignees(list);
    }
    refreshData();
    showToast(`${type === 'receiver' ? 'Receiver' : 'Consignee'} saved successfully`, 'success');
  };

  const handleDeleteParty = (type: 'receiver' | 'consignee', id: number) => {
    if (type === 'receiver') {
      const list = StorageService.getReceivers().filter((p) => p.id !== id);
      StorageService.saveReceivers(list);
    } else {
      const list = StorageService.getConsignees().filter((p) => p.id !== id);
      StorageService.saveConsignees(list);
    }
    refreshData();
    showToast(`${type === 'receiver' ? 'Receiver' : 'Consignee'} removed`, 'info');
  };

  const handleSaveCustomer = (cust: Customer) => {
    const list = StorageService.getCustomers();
    const idx = list.findIndex((c) => c.id === cust.id);
    if (idx >= 0) {
      list[idx] = cust;
    } else {
      list.push(cust);
    }
    StorageService.saveCustomers(list);
    refreshData();
    showToast(`Customer "${cust.name}" saved`, 'success');
  };

  const handleDeleteCustomer = (id: number) => {
    const list = StorageService.getCustomers().filter((c) => c.id !== id);
    StorageService.saveCustomers(list);
    refreshData();
    showToast('Customer deleted', 'info');
  };

  const handleSaveProduct = (prod: Product) => {
    const list = StorageService.getProducts();
    const idx = list.findIndex((p) => p.id === prod.id);
    if (idx >= 0) {
      list[idx] = prod;
    } else {
      list.push(prod);
    }
    StorageService.saveProducts(list);
    refreshData();
    showToast(`Product "${prod.name}" saved`, 'success');
  };

  const handleDeleteProduct = (id: number) => {
    const list = StorageService.getProducts().filter((p) => p.id !== id);
    StorageService.saveProducts(list);
    refreshData();
    showToast('Product deleted', 'info');
  };

  const handleViewInvoice = (id: number) => {
    const inv = invoices.find((x) => x.id === id);
    if (inv) {
      setPreviewInvoice(inv);
    } else {
      showToast('Invoice not found', 'error');
    }
  };

  if (!isAuthenticated) {
    return (
      <>
        <LoginScreen onLoginSuccess={handleLoginSuccess} showToast={showToast} />
        <ToastContainer toasts={toasts} onDismiss={dismissToast} />
      </>
    );
  }

  const currentDateFormatted = new Date().toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });

  const viewTitles: Record<ViewMode, string> = {
    dashboard: 'Dashboard Overview',
    billing: 'Create GST Tax Invoice',
    invoices: 'Invoice Archives & History',
    parties: 'Receivers & Consignees Directory',
    customers: 'Customer Accounts',
    products: 'Products & HSN Master',
    reports: 'Sales & GST Returns Reports'
  };

  return (
    <div className="min-h-screen bg-[#f8f9fa] text-gray-800 flex flex-col md:flex-row">
      {/* Toast Notifications */}
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />

      {/* Printable Invoice Preview Modal */}
      <InvoicePrintModal
        invoice={previewInvoice}
        onClose={() => setPreviewInvoice(null)}
        showToast={showToast}
      />

      {/* Navigation Sidebar */}
      <Sidebar
        currentView={currentView}
        onSelectView={(view) => setCurrentView(view)}
        onLogout={handleLogout}
        isOpenMobile={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden">
        {/* Top Header Bar */}
        <header className="bg-white/90 backdrop-blur-md border-b border-gray-200 px-6 py-4 flex items-center justify-between z-20 flex-shrink-0 no-print">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg md:hidden transition-colors"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h2 className="text-xl font-bold text-gray-900 tracking-tight">
              {viewTitles[currentView]}
            </h2>
          </div>

          <div className="hidden sm:flex items-center gap-2 text-xs font-semibold text-gray-500 bg-gray-100 px-3 py-1.5 rounded-full">
            <Calendar className="w-3.5 h-3.5 text-[#8B4513]" />
            <span>{currentDateFormatted}</span>
          </div>
        </header>

        {/* Dynamic View Content */}
        <main className="flex-1 overflow-y-auto p-4 md:p-8">
          <div className="max-w-7xl mx-auto pb-12">
            {currentView === 'dashboard' && (
              <DashboardView
                invoices={invoices}
                customers={customers}
                onNavigate={(v) => setCurrentView(v)}
                onViewInvoice={handleViewInvoice}
              />
            )}

            {currentView === 'billing' && (
              <GSTBillingView
                products={products}
                receivers={receivers}
                consignees={consignees}
                settings={settings}
                onSaveInvoice={handleSaveInvoice}
                onSaveParty={handleSaveParty}
                showToast={showToast}
              />
            )}

            {currentView === 'invoices' && (
              <InvoiceHistoryView
                invoices={invoices}
                onViewInvoice={handleViewInvoice}
                onDeleteInvoice={handleDeleteInvoice}
              />
            )}

            {currentView === 'parties' && (
              <PartiesView
                receivers={receivers}
                consignees={consignees}
                onSaveParty={handleSaveParty}
                onDeleteParty={handleDeleteParty}
              />
            )}

            {currentView === 'customers' && (
              <CustomersView
                customers={customers}
                onSaveCustomer={handleSaveCustomer}
                onDeleteCustomer={handleDeleteCustomer}
              />
            )}

            {currentView === 'products' && (
              <ProductsView
                products={products}
                onSaveProduct={handleSaveProduct}
                onDeleteProduct={handleDeleteProduct}
              />
            )}

            {currentView === 'reports' && (
              <ReportsView
                invoices={invoices}
                onRefreshData={refreshData}
                showToast={showToast}
              />
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
