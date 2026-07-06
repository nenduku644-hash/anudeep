import React, { useState } from 'react';
import { FileText, Search, Printer, Trash2, Eye } from 'lucide-react';
import { Invoice } from '../types';
import { formatINR, formatDate } from '../utils/formatters';

interface InvoiceHistoryViewProps {
  invoices: Invoice[];
  onViewInvoice: (id: number) => void;
  onDeleteInvoice: (id: number) => void;
}

export const InvoiceHistoryView: React.FC<InvoiceHistoryViewProps> = ({
  invoices,
  onViewInvoice,
  onDeleteInvoice
}) => {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredInvoices = invoices.filter((inv) => {
    const q = searchQuery.toLowerCase();
    const noMatch = (inv.invoiceNoStr || '').toLowerCase().includes(q);
    const receiverMatch = (inv.receiver?.name || '').toLowerCase().includes(q);
    return noMatch || receiverMatch;
  }).sort((a, b) => (b.id || 0) - (a.id || 0));

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="bg-white rounded-xl border border-gray-200 shadow-xs overflow-hidden">
        <div className="p-5 border-b border-gray-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <h3 className="font-bold text-gray-900 text-lg">Invoice History</h3>
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">
              {invoices.length} Total
            </span>
          </div>

          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 absolute left-3.5 top-3 text-gray-400" />
            <input
              type="text"
              placeholder="Search Invoice # or Customer name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-300 focus:border-[#8B4513] text-sm outline-none"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200 text-xs uppercase text-gray-500 font-bold tracking-wider">
                <th className="py-3.5 px-5">Invoice #</th>
                <th className="py-3.5 px-5">Date</th>
                <th className="py-3.5 px-5">Customer / Receiver</th>
                <th className="py-3.5 px-5 text-center">Items</th>
                <th className="py-3.5 px-5 text-right">Grand Total</th>
                <th className="py-3.5 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-sm">
              {filteredInvoices.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-16 text-center text-gray-400">
                    <FileText className="w-12 h-12 mx-auto mb-3 opacity-30" />
                    <p className="font-semibold text-gray-600">No matching invoices found</p>
                    <p className="text-xs mt-1">Generate an invoice from GST Billing to see it archived here</p>
                  </td>
                </tr>
              ) : (
                filteredInvoices.map((inv) => (
                  <tr key={inv.id} className="hover:bg-amber-50/40 transition-colors">
                    <td className="py-4 px-5 font-bold text-[#8B4513]">
                      #{inv.invoiceNoStr}
                    </td>
                    <td className="py-4 px-5 text-gray-600">
                      {formatDate(inv.date)}
                    </td>
                    <td className="py-4 px-5 font-semibold text-gray-800">
                      {inv.receiver?.name || "Unknown"}
                      {inv.receiver?.gstin && (
                        <span className="block text-[11px] font-mono text-gray-400 font-normal">
                          {inv.receiver.gstin}
                        </span>
                      )}
                    </td>
                    <td className="py-4 px-5 text-center font-mono text-gray-600">
                      {inv.items?.length || 0}
                    </td>
                    <td className="py-4 px-5 text-right font-black text-gray-900">
                      {formatINR(inv.grandTotal)}
                    </td>
                    <td className="py-4 px-5 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => onViewInvoice(inv.id)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#8B4513] text-white rounded-lg text-xs font-semibold hover:bg-[#5e2f0d] transition-all shadow-xs"
                          title="View & Print Invoice"
                        >
                          <Printer className="w-3.5 h-3.5" /> Print / View
                        </button>
                        <button
                          onClick={() => {
                            if (window.confirm(`Are you sure you want to delete invoice #${inv.invoiceNoStr}?`)) {
                              onDeleteInvoice(inv.id);
                            }
                          }}
                          className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                          title="Delete Invoice"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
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
