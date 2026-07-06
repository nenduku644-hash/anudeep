import React, { useState } from 'react';
import { BarChart3, Search, Download, Upload, Database, CheckCircle } from 'lucide-react';
import { Invoice } from '../types';
import { formatINR, formatDate, getTodayISODate } from '../utils/formatters';
import { StorageService } from '../services/storage';

interface ReportsViewProps {
  invoices: Invoice[];
  onRefreshData: () => void;
  showToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

export const ReportsView: React.FC<ReportsViewProps> = ({
  invoices,
  onRefreshData,
  showToast
}) => {
  const now = new Date();
  const monthStart = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-01`;
  
  const [startDate, setStartDate] = useState(monthStart);
  const [endDate, setEndDate] = useState(getTodayISODate());
  const [hasRun, setHasRun] = useState(true);

  const filtered = invoices.filter((inv) => {
    return (!startDate || inv.date >= startDate) && (!endDate || inv.date <= endDate);
  }).sort((a, b) => a.date.localeCompare(b.date));

  const totalTaxable = filtered.reduce((s, i) => s + (i.taxable || 0), 0);
  const totalCgst = filtered.reduce((s, i) => s + (i.cgstAmt || 0), 0);
  const totalSgst = filtered.reduce((s, i) => s + (i.sgstAmt || 0), 0);
  const totalIgst = filtered.reduce((s, i) => s + (i.igstAmt || 0), 0);
  const totalGrand = filtered.reduce((s, i) => s + (i.grandTotal || 0), 0);
  const totalItems = filtered.reduce((s, i) => s + (i.items?.length || 0), 0);

  const handleRunReport = (e: React.FormEvent) => {
    e.preventDefault();
    if (startDate && endDate && startDate > endDate) {
      showToast("Start date must be before end date", "error");
      return;
    }
    setHasRun(true);
    showToast(`Report generated for ${filtered.length} invoices`, "info");
  };

  const handleExportBackup = () => {
    const jsonStr = StorageService.exportAllData();
    const anchor = document.createElement('a');
    anchor.setAttribute("href", "data:text/json;charset=utf-8," + encodeURIComponent(jsonStr));
    anchor.setAttribute("download", `AKB_Backup_${getTodayISODate()}.json`);
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    showToast("System database backup exported successfully", "success");
  };

  const handleImportBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      const content = evt.target?.result as string;
      if (content && StorageService.importData(content)) {
        onRefreshData();
        showToast("Database restored successfully!", "success");
      } else {
        showToast("Invalid backup file format", "error");
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Run Report Card */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-xs p-5">
        <div className="flex items-center justify-between pb-4 border-b border-gray-200 mb-4">
          <div>
            <h3 className="font-bold text-gray-900 text-lg">Sales & Tax Return Summary</h3>
            <p className="text-xs text-gray-500">Filter invoices by invoice date to summarize taxable sales and GST liabilities</p>
          </div>
        </div>

        <form onSubmit={handleRunReport} className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Start Date</label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:border-[#8B4513] text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase mb-1">End Date</label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:border-[#8B4513] text-sm"
            />
          </div>

          <div>
            <button
              type="submit"
              className="w-full py-2 bg-[#8B4513] hover:bg-[#5e2f0d] text-white font-bold rounded-lg text-sm transition-all shadow flex items-center justify-center gap-2"
            >
              <Search className="w-4 h-4" /> Run Report
            </button>
          </div>
        </form>
      </div>

      {/* Results Section */}
      {hasRun && (
        <div className="space-y-6">
          {/* Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-xs text-center">
              <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Taxable Sales</p>
              <p className="text-lg font-bold text-gray-900 mt-1">{formatINR(totalTaxable)}</p>
            </div>

            <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-xs text-center">
              <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">CGST Collected</p>
              <p className="text-lg font-bold text-[#8B4513] mt-1">{formatINR(totalCgst)}</p>
            </div>

            <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-xs text-center">
              <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">SGST Collected</p>
              <p className="text-lg font-bold text-[#8B4513] mt-1">{formatINR(totalSgst)}</p>
            </div>

            <div className="bg-white p-4 rounded-xl border border-amber-200 bg-amber-50/40 shadow-xs text-center">
              <p className="text-xs font-bold text-amber-800 uppercase tracking-wider">IGST (5%) Collected</p>
              <p className="text-lg font-bold text-amber-900 mt-1">{formatINR(totalIgst)}</p>
            </div>

            <div className="bg-white p-4 rounded-xl border border-emerald-200 bg-emerald-50/30 shadow-xs text-center">
              <p className="text-xs font-bold text-emerald-800 uppercase tracking-wider">Grand Revenue</p>
              <p className="text-xl font-black text-emerald-700 mt-1">{formatINR(totalGrand)}</p>
            </div>
          </div>

          {/* Table */}
          <div className="bg-white rounded-xl border border-gray-200 shadow-xs overflow-hidden">
            <div className="p-4 bg-gray-50 border-b border-gray-200 flex justify-between items-center">
              <span className="font-bold text-sm text-gray-800">
                Detailed Invoices ({filtered.length} bills, {totalItems} items)
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50/80 border-b border-gray-200 text-xs uppercase text-gray-500 font-bold tracking-wider">
                    <th className="py-3 px-4">Invoice #</th>
                    <th className="py-3 px-4">Date</th>
                    <th className="py-3 px-4">Customer</th>
                    <th className="py-3 px-4 text-center">Items</th>
                    <th className="py-3 px-4 text-right">Taxable</th>
                    <th className="py-3 px-4 text-right">CGST</th>
                    <th className="py-3 px-4 text-right">SGST</th>
                    <th className="py-3 px-4 text-right">IGST</th>
                    <th className="py-3 px-4 text-right">Grand Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-sm">
                  {filtered.length === 0 ? (
                    <tr>
                      <td colSpan={9} className="py-12 text-center text-gray-400">
                        No invoices found in this date range.
                      </td>
                    </tr>
                  ) : (
                    filtered.map((inv) => (
                      <tr key={inv.id} className="hover:bg-amber-50/30">
                        <td className="py-3 px-4 font-bold text-[#8B4513]">#{inv.invoiceNoStr}</td>
                        <td className="py-3 px-4 text-gray-600">{formatDate(inv.date)}</td>
                        <td className="py-3 px-4 font-medium">{inv.receiver?.name || "-"}</td>
                        <td className="py-3 px-4 text-center font-mono">{inv.items?.length || 0}</td>
                        <td className="py-3 px-4 text-right">{formatINR(inv.taxable)}</td>
                        <td className="py-3 px-4 text-right">{formatINR(inv.cgstAmt)}</td>
                        <td className="py-3 px-4 text-right">{formatINR(inv.sgstAmt)}</td>
                        <td className="py-3 px-4 text-right">{formatINR(inv.igstAmt)}</td>
                        <td className="py-3 px-4 text-right font-bold text-gray-900">{formatINR(inv.grandTotal)}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Database Backup & Restore */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-xs p-5">
        <div className="flex items-center gap-2 pb-3 border-b border-gray-200 mb-4">
          <Database className="w-5 h-5 text-[#8B4513]" />
          <h4 className="font-bold text-gray-900 text-base">System Data Backup & Migration</h4>
        </div>
        <p className="text-xs text-gray-500 mb-4">
          Your invoices, products, and parties are saved safely in browser storage. Export a backup file to save on your computer or move to another device.
        </p>

        <div className="flex flex-wrap gap-3">
          <button
            onClick={handleExportBackup}
            className="px-4 py-2 bg-[#8B4513] hover:bg-[#5e2f0d] text-white font-bold rounded-lg text-xs flex items-center gap-2 transition-all shadow-xs"
          >
            <Download className="w-4 h-4" /> Export Complete Backup (JSON)
          </button>

          <label className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-800 font-bold rounded-lg text-xs flex items-center gap-2 cursor-pointer transition-all border border-gray-300">
            <Upload className="w-4 h-4" /> Restore from Backup File
            <input
              type="file"
              accept=".json"
              onChange={handleImportBackup}
              className="hidden"
            />
          </label>
        </div>
      </div>
    </div>
  );
};
