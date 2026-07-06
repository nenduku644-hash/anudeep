import React, { useState } from 'react';
import { 
  IndianRupee, 
  TrendingUp, 
  FileText, 
  Users, 
  PlusCircle, 
  Printer, 
  ArrowRight,
  Sparkles,
  Download,
  Database,
  AlertTriangle,
  CheckCircle2
} from 'lucide-react';
import { Invoice, Customer, ViewMode } from '../types';
import { formatINR, formatDate, getTodayISODate } from '../utils/formatters';
import { StorageService } from '../services/storage';

interface DashboardViewProps {
  invoices: Invoice[];
  customers: Customer[];
  onNavigate: (view: ViewMode) => void;
  onViewInvoice: (id: number) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  invoices,
  customers,
  onNavigate,
  onViewInvoice
}) => {
  const [lastBackup, setLastBackup] = useState<string | null>(() => StorageService.getLastBackupDate());

  const handleManualBackup = () => {
    StorageService.triggerDownloadBackup();
    setLastBackup(StorageService.getLastBackupDate());
  };

  const today = getTodayISODate();
  const now = new Date();
  const monthStart = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-01`;

  let todaySales = 0;
  let monthSales = 0;

  invoices.forEach((inv) => {
    if (inv.date === today) {
      todaySales += (inv.grandTotal || 0);
    }
    if (inv.date >= monthStart) {
      monthSales += (inv.grandTotal || 0);
    }
  });

  const recentInvoices = [...invoices]
    .sort((a, b) => (b.id || 0) - (a.id || 0))
    .slice(0, 5);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-[#8B4513] to-[#5e2f0d] text-white rounded-xl p-6 shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/10 text-amber-200 text-xs font-medium mb-2">
            <Sparkles className="w-3.5 h-3.5" /> Khadi Handloom Tax Portal
          </div>
          <h2 className="text-xl md:text-2xl font-bold">Welcome, Sridhar</h2>
          <p className="text-sm text-amber-100/90 mt-1 max-w-xl">
            Anudeep Khadi Bandar GST Billing & Inventory system. Generate Indian Tax Invoices compliant with Tenali & Guntur district regulations.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => onNavigate('billing')}
            className="px-4 py-2.5 bg-white text-[#8B4513] hover:bg-amber-50 font-bold rounded-lg text-sm transition-all shadow flex items-center gap-2 flex-shrink-0"
          >
            <PlusCircle className="w-4 h-4" />
            New GST Invoice
          </button>
        </div>
      </div>

      {/* Data Backup Safety Reminder Banner */}
      <div className={`p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all ${
        !lastBackup 
          ? 'bg-amber-50/90 border-amber-300 shadow-xs' 
          : 'bg-white border-gray-200 shadow-2xs'
      }`}>
        <div className="flex items-start gap-3.5">
          <div className={`p-2.5 rounded-lg flex-shrink-0 ${!lastBackup ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-700'}`}>
            {!lastBackup ? <AlertTriangle className="w-5 h-5" /> : <CheckCircle2 className="w-5 h-5" />}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-gray-900">
                Data Protection & Backup Reminder
              </h3>
              {lastBackup ? (
                <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                  Last Backup: {new Date(lastBackup).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                </span>
              ) : (
                <span className="text-[11px] font-bold text-amber-800 bg-amber-100 px-2 py-0.5 rounded-full border border-amber-300 animate-pulse">
                  Backup Recommended
                </span>
              )}
            </div>
            <p className="text-xs text-gray-600 mt-1 max-w-2xl leading-relaxed">
              All store invoices, parties, and products are stored securely inside this browser. To prevent accidental data loss if browser cache is cleared, download a periodic JSON backup.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 flex-shrink-0 self-end sm:self-center">
          <button
            onClick={handleManualBackup}
            className="px-3.5 py-2 bg-[#8B4513] hover:bg-[#5e2f0d] text-white font-semibold rounded-lg text-xs transition-all shadow-2xs flex items-center gap-1.5"
          >
            <Download className="w-4 h-4" />
            <span>Download JSON Backup</span>
          </button>
          <button
            onClick={() => onNavigate('reports')}
            className="px-3 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold rounded-lg text-xs transition-all flex items-center gap-1.5"
          >
            <Database className="w-3.5 h-3.5 text-gray-500" />
            <span>Restore / Reports</span>
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-xs relative overflow-hidden group hover:border-[#8B4513]/30 transition-all">
          <div className="absolute top-0 right-0 w-24 h-24 bg-[#fef2e6] rounded-full -mr-8 -mt-8 opacity-60 transition-transform group-hover:scale-110" />
          <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Today's Sales</p>
          <p className="text-2xl font-black text-gray-900 mt-1 relative z-10">{formatINR(todaySales)}</p>
          <div className="absolute top-4 right-4 p-2.5 bg-[#fef2e6] text-[#8B4513] rounded-full">
            <IndianRupee className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-xs relative overflow-hidden group hover:border-[#8B4513]/30 transition-all">
          <div className="absolute top-0 right-0 w-24 h-24 bg-[#fef2e6] rounded-full -mr-8 -mt-8 opacity-60 transition-transform group-hover:scale-110" />
          <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Monthly Sales</p>
          <p className="text-2xl font-black text-gray-900 mt-1 relative z-10">{formatINR(monthSales)}</p>
          <div className="absolute top-4 right-4 p-2.5 bg-[#fef2e6] text-[#8B4513] rounded-full">
            <TrendingUp className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-xs relative overflow-hidden group hover:border-[#8B4513]/30 transition-all">
          <div className="absolute top-0 right-0 w-24 h-24 bg-[#fef2e6] rounded-full -mr-8 -mt-8 opacity-60 transition-transform group-hover:scale-110" />
          <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Total Invoices</p>
          <p className="text-2xl font-black text-gray-900 mt-1 relative z-10">{invoices.length}</p>
          <div className="absolute top-4 right-4 p-2.5 bg-[#fef2e6] text-[#8B4513] rounded-full">
            <FileText className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-xs relative overflow-hidden group hover:border-[#8B4513]/30 transition-all">
          <div className="absolute top-0 right-0 w-24 h-24 bg-[#fef2e6] rounded-full -mr-8 -mt-8 opacity-60 transition-transform group-hover:scale-110" />
          <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Total Customers</p>
          <p className="text-2xl font-black text-gray-900 mt-1 relative z-10">{customers.length}</p>
          <div className="absolute top-4 right-4 p-2.5 bg-[#fef2e6] text-[#8B4513] rounded-full">
            <Users className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Recent Invoices Table */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-xs overflow-hidden">
        <div className="p-5 border-b border-gray-200 flex items-center justify-between">
          <div>
            <h3 className="font-bold text-gray-900 text-base">Recent Invoices</h3>
            <p className="text-xs text-gray-500 mt-0.5">Quick access to latest generated bills</p>
          </div>
          <button
            onClick={() => onNavigate('invoices')}
            className="text-xs font-semibold text-[#8B4513] hover:underline flex items-center gap-1"
          >
            View All History <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50/80 border-b border-gray-200 text-xs uppercase text-gray-500 font-semibold tracking-wider">
                <th className="py-3 px-4">Invoice #</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Receiver / Customer</th>
                <th className="py-3 px-4 text-center">Items</th>
                <th className="py-3 px-4 text-right">Grand Total</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-sm">
              {recentInvoices.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-gray-400">
                    <FileText className="w-10 h-10 mx-auto mb-2 opacity-30" />
                    <p className="font-medium">No invoices generated yet</p>
                    <button
                      onClick={() => onNavigate('billing')}
                      className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#8B4513] text-white text-xs font-semibold rounded-lg hover:bg-[#5e2f0d] transition-colors"
                    >
                      <PlusCircle className="w-3.5 h-3.5" /> Create First Invoice
                    </button>
                  </td>
                </tr>
              ) : (
                recentInvoices.map((inv) => (
                  <tr key={inv.id} className="hover:bg-[#fef2e6]/40 transition-colors">
                    <td className="py-3.5 px-4 font-bold text-[#8B4513]">
                      #{inv.invoiceNoStr}
                    </td>
                    <td className="py-3.5 px-4 text-gray-600">
                      {formatDate(inv.date)}
                    </td>
                    <td className="py-3.5 px-4 font-medium text-gray-800">
                      {inv.receiver?.name || "Unknown"}
                    </td>
                    <td className="py-3.5 px-4 text-center text-gray-500 font-mono">
                      {inv.items?.length || 0}
                    </td>
                    <td className="py-3.5 px-4 text-right font-bold text-gray-900">
                      {formatINR(inv.grandTotal)}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={() => onViewInvoice(inv.id)}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-gray-100 hover:bg-[#8B4513] hover:text-white text-gray-700 rounded-lg text-xs font-medium transition-colors"
                        title="Print / View Invoice"
                      >
                        <Printer className="w-3.5 h-3.5" /> Print
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
