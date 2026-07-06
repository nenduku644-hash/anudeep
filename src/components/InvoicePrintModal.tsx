import React from 'react';
import { Printer, X, Download, Share2 } from 'lucide-react';
import { Invoice } from '../types';
import { STORE_DETAILS } from '../constants';
import { formatINR, formatDate } from '../utils/formatters';
import { numberToWords } from '../utils/numberToWords';

interface InvoicePrintModalProps {
  invoice: Invoice | null;
  onClose: () => void;
  showToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

export const InvoicePrintModal: React.FC<InvoicePrintModalProps> = ({
  invoice,
  onClose,
  showToast
}) => {
  if (!invoice) return null;

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadJSON = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(invoice, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `Invoice_${invoice.invoiceNoStr}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    showToast("Downloaded Invoice JSON copy", "success");
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto no-print">
      <div className="bg-white w-full max-w-4xl rounded-2xl shadow-2xl overflow-hidden my-8 max-h-[92vh] flex flex-col animate-scale-up">
        {/* Modal Header Actions */}
        <div className="p-4 bg-gray-900 text-white flex items-center justify-between no-print">
          <div className="flex items-center gap-3">
            <span className="font-bold text-sm tracking-wider uppercase bg-[#8B4513] px-3 py-1 rounded">
              Invoice Preview #{invoice.invoiceNoStr}
            </span>
            <span className="text-xs text-gray-400">
              Generated: {formatDate(invoice.date)}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleDownloadJSON}
              className="px-3 py-1.5 bg-gray-800 hover:bg-gray-700 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors"
              title="Download Data"
            >
              <Download className="w-3.5 h-3.5" /> JSON
            </button>
            <button
              onClick={handlePrint}
              className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-lg text-xs flex items-center gap-1.5 transition-all shadow"
            >
              <Printer className="w-4 h-4" /> Print / Save PDF
            </button>
            <button
              onClick={onClose}
              className="p-1.5 hover:bg-gray-800 rounded-lg transition-colors ml-2"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Invoice Container */}
        <div className="flex-1 overflow-y-auto p-6 md:p-8 bg-gray-100 print-wrapper">
          <div 
            id="print-invoice-paper" 
            className="bg-white mx-auto border-2 border-black p-6 md:p-8 text-black font-sans shadow-lg max-w-[210mm] min-h-[297mm] text-[13px] leading-relaxed relative"
          >
            {/* Header section with logos and store info */}
            <div className="border-b-2 border-black pb-3 mb-3">
              <div className="flex justify-between items-center text-xs font-bold">
                <div>GSTIN: {STORE_DETAILS.GSTIN}</div>
                <div className="bg-[#0b1a4a] text-white px-5 py-1 text-xs font-black uppercase tracking-widest border border-black">
                  TAX INVOICE
                </div>
                <div>Part No: {invoice.invoiceNoStr}</div>
              </div>

              <div className="text-center text-xs font-bold mt-1 uppercase">
                State: {STORE_DETAILS.ADDRESS_LINE_2}
              </div>

              <div className="flex justify-between items-center mt-3">
                <div className="w-20 h-20 flex items-center justify-center overflow-hidden">
                  <img 
                    src={STORE_DETAILS.GANESHA_URL} 
                    alt="Lord Ganesha" 
                    className="max-w-full max-h-full object-contain"
                    onError={(e) => { (e.target as HTMLElement).style.display = 'none'; }}
                  />
                </div>

                <div className="flex-1 text-center px-4">
                  <h1 className="text-3xl font-bold font-serif tracking-tight text-black m-0 leading-tight">
                    {STORE_DETAILS.NAME}
                  </h1>
                  <div className="text-xs font-bold mt-1.5 leading-snug">
                    {STORE_DETAILS.ADDRESS_LINE_1}<br />
                    {STORE_DETAILS.ADDRESS_LINE_2}<br />
                    Cell: {STORE_DETAILS.PHONE}
                  </div>
                </div>

                <div className="w-20 h-20 flex items-center justify-center overflow-hidden">
                  <img 
                    src={STORE_DETAILS.HANUMAN_URL} 
                    alt="Lord Hanuman" 
                    className="max-w-full max-h-full object-contain"
                    onError={(e) => { (e.target as HTMLElement).style.display = 'none'; }}
                  />
                </div>
              </div>
            </div>

            {/* Invoice metadata grid */}
            <div className="border-b border-black pb-2 mb-2 text-xs">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-y-1 gap-x-4">
                <div><span className="font-bold">Invoice No:</span> {invoice.invoiceNoStr}</div>
                <div><span className="font-bold">Date:</span> {formatDate(invoice.date)}</div>
                <div><span className="font-bold">Reverse Charge:</span> {invoice.reverseCharge}</div>
                <div><span className="font-bold">State Code:</span> {invoice.stateCode}</div>
                <div><span className="font-bold">Transport:</span> {invoice.transport || "-"}</div>
                <div><span className="font-bold">LR/Docket No:</span> {invoice.lrNo || "-"}</div>
                <div><span className="font-bold">Date:</span> {formatDate(invoice.transportDate)}</div>
                <div><span className="font-bold">Date of Supply:</span> {formatDate(invoice.supplyDate)}</div>
                <div><span className="font-bold">Place of Supply:</span> {invoice.placeOfSupply || "-"}</div>
                <div><span className="font-bold">Bundles:</span> {invoice.bundles}</div>
              </div>
            </div>

            {/* Parties grid */}
            <div className="grid grid-cols-2 border-b border-black text-xs">
              <div className="p-2.5 border-r border-black">
                <div className="font-extrabold uppercase underline tracking-wider mb-1">
                  Receiver (Billed to):
                </div>
                <div><span className="font-bold">Name:</span> {invoice.receiver.name}</div>
                <div><span className="font-bold">Address:</span> {invoice.receiver.address || "-"}</div>
                <div><span className="font-bold">GSTIN:</span> {invoice.receiver.gstin || "-"}</div>
                <div><span className="font-bold">State Code:</span> {invoice.receiver.stateCode || "-"}</div>
              </div>
              <div className="p-2.5">
                <div className="font-extrabold uppercase underline tracking-wider mb-1">
                  Consignee (Shipped to):
                </div>
                <div><span className="font-bold">Name:</span> {invoice.consignee.name}</div>
                <div><span className="font-bold">Address:</span> {invoice.consignee.address || "-"}</div>
                <div><span className="font-bold">GSTIN:</span> {invoice.consignee.gstin || "-"}</div>
                <div><span className="font-bold">State Code:</span> {invoice.consignee.stateCode || "-"}</div>
              </div>
            </div>

            {/* Items table */}
            <table className="w-full border-collapse border border-black text-xs mt-3">
              <thead>
                <tr className="bg-gray-200 font-bold text-center border-b border-black">
                  <th className="border border-black p-1.5 w-8">#</th>
                  <th className="border border-black p-1.5 text-left">Description of Goods</th>
                  <th className="border border-black p-1.5 w-16">HSN</th>
                  <th className="border border-black p-1.5 w-12">Qty</th>
                  <th className="border border-black p-1.5 w-20">M/Cms</th>
                  <th className="border border-black p-1.5 w-20 text-right">Rate</th>
                  <th className="border border-black p-1.5 w-24 text-right">Amount</th>
                </tr>
              </thead>
              <tbody>
                {invoice.items.map((it, i) => (
                  <tr key={i} className="border-b border-black">
                    <td className="border border-black p-1.5 text-center">{i + 1}</td>
                    <td className="border border-black p-1.5 font-medium">{it.name}</td>
                    <td className="border border-black p-1.5 text-center">{it.hsn}</td>
                    <td className="border border-black p-1.5 text-center font-bold">{it.qty}</td>
                    <td className="border border-black p-1.5 text-center">{it.mc}</td>
                    <td className="border border-black p-1.5 text-right">{formatINR(it.rate)}</td>
                    <td className="border border-black p-1.5 text-right font-bold">{formatINR(it.amt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Summary Box */}
            <div className="border-t border-b border-black mt-3 py-2 flex justify-end">
              <div className="w-full sm:w-1/2 text-xs space-y-1">
                <div className="flex justify-between border-b border-dashed border-gray-400 pb-1">
                  <span className="font-semibold">Taxable Amount</span>
                  <span className="font-bold">{formatINR(invoice.taxable)}</span>
                </div>
                {invoice.cgstAmt > 0 && (
                  <div className="flex justify-between border-b border-dashed border-gray-400 pb-1">
                    <span>CGST @ {invoice.cgstRate}%</span>
                    <span>{formatINR(invoice.cgstAmt)}</span>
                  </div>
                )}
                {invoice.sgstAmt > 0 && (
                  <div className="flex justify-between border-b border-dashed border-gray-400 pb-1">
                    <span>SGST @ {invoice.sgstRate}%</span>
                    <span>{formatINR(invoice.sgstAmt)}</span>
                  </div>
                )}
                {invoice.igstAmt > 0 && (
                  <div className="flex justify-between border-b border-dashed border-gray-400 pb-1">
                    <span>IGST @ {invoice.igstRate}%</span>
                    <span>{formatINR(invoice.igstAmt)}</span>
                  </div>
                )}
                <div className="flex justify-between font-black text-base bg-gray-200 border-2 border-black p-1.5">
                  <span>Grand Total</span>
                  <span>{formatINR(invoice.grandTotal)}</span>
                </div>
              </div>
            </div>

            {/* Bank Details */}
            <div className="border border-black p-2 mt-3 text-xs bg-gray-50/50">
              <div className="font-bold underline mb-1">Bank Details:</div>
              <div className="flex flex-wrap gap-x-6 gap-y-1">
                <div><span className="font-bold">Bank:</span> {STORE_DETAILS.BANK_NAME}</div>
                <div><span className="font-bold">A/c No:</span> {STORE_DETAILS.BANK_ACCOUNT}</div>
                <div><span className="font-bold">IFS Code:</span> {STORE_DETAILS.BANK_IFSC}</div>
              </div>
            </div>

            {/* Amount in words */}
            <div className="mt-3 text-xs">
              <span className="font-bold underline">Amount in Words:</span>{" "}
              <span className="font-semibold text-gray-800 italic">
                {numberToWords(invoice.grandTotal)}
              </span>
            </div>

            {/* Terms and conditions */}
            <div className="mt-3 text-xs text-gray-800">
              <div className="font-bold underline mb-1">Terms & Conditions:</div>
              1. Goods once sold cannot be taken back or exchanged.<br />
              2. SUBJECT TO TENALI JURISDICTION.<br />
              <span className="font-bold">E.& O.E.</span>
            </div>

            {/* Signature footer */}
            <div className="flex justify-between items-end mt-12 text-xs pt-4">
              <div className="text-gray-600 italic">
                This is a Computer Generated Invoice
              </div>
              <div className="text-center">
                <div className="border-t border-black pt-1 w-44 font-bold">
                  Authorized Signatory
                </div>
              </div>
              <div className="text-right font-bold">
                Buyer's Signature
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
