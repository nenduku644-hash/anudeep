import React, { useState, useEffect } from 'react';
import { 
  Calculator, 
  Plus, 
  Trash2, 
  Search, 
  Copy, 
  Save, 
  CheckCircle, 
  RotateCcw,
  ShoppingBag,
  ListFilter
} from 'lucide-react';
import { Product, Party, InvoiceItem, Invoice, StoreSettings } from '../types';
import { STORE_DETAILS, STATE_CODES } from '../constants';
import { formatINR, padInvoiceNo, getTodayISODate } from '../utils/formatters';

interface GSTBillingViewProps {
  products: Product[];
  receivers: Party[];
  consignees: Party[];
  settings: StoreSettings;
  onSaveInvoice: (invoice: Invoice) => void;
  onSaveParty: (type: 'receiver' | 'consignee', party: Party) => void;
  showToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

export const GSTBillingView: React.FC<GSTBillingViewProps> = ({
  products,
  receivers,
  consignees,
  settings,
  onSaveInvoice,
  onSaveParty,
  showToast
}) => {
  const [invoiceNo, setInvoiceNo] = useState<number>(settings.nextInvoiceNo || 1);
  const [reverseCharge, setReverseCharge] = useState<string>("No");
  const [date, setDate] = useState<string>(getTodayISODate());
  const [transport, setTransport] = useState<string>("");
  const [lrNo, setLrNo] = useState<string>("");
  const [transportDate, setTransportDate] = useState<string>(getTodayISODate());
  const [supplyDate, setSupplyDate] = useState<string>(getTodayISODate());
  const [bundles, setBundles] = useState<string>("0");
  const [placeOfSupply, setPlaceOfSupply] = useState<string>("Andhra Pradesh");
  const [stateCode, setStateCode] = useState<string>("37");

  // GST Tax Mode and Slab Configuration
  const [taxMode, setTaxMode] = useState<'auto' | 'cgst_sgst' | 'igst'>('auto');
  const [gstRatePercentage, setGstRatePercentage] = useState<number>(5);

  // Receiver fields
  const [receiverName, setReceiverName] = useState<string>("");
  const [receiverAddress, setReceiverAddress] = useState<string>("");
  const [receiverGstin, setReceiverGstin] = useState<string>("");
  const [receiverStateCode, setReceiverStateCode] = useState<string>("");

  // Consignee fields
  const [consigneeName, setConsigneeName] = useState<string>("");
  const [consigneeAddress, setConsigneeAddress] = useState<string>("");
  const [consigneeGstin, setConsigneeGstin] = useState<string>("");
  const [consigneeStateCode, setConsigneeStateCode] = useState<string>("");

  // Add Item form fields
  const [productName, setProductName] = useState<string>("");
  const [hsnCode, setHsnCode] = useState<string>("");
  const [qty, setQty] = useState<number>(0);
  const [meters, setMeters] = useState<string>("0");
  const [cms, setCms] = useState<string>("0");
  const [rate, setRate] = useState<string>("");

  // Invoice Items
  const [items, setItems] = useState<InvoiceItem[]>([]);

  // Party Picker Modal state
  const [pickerType, setPickerType] = useState<'receiver' | 'consignee' | null>(null);
  const [pickerSearch, setPickerSearch] = useState<string>("");

  useEffect(() => {
    setInvoiceNo(settings.nextInvoiceNo || 1);
  }, [settings.nextInvoiceNo]);

  // Handle state code changes auto-updating Place of Supply
  const handleStateCodeChange = (code: string) => {
    setStateCode(code);
    if (STATE_CODES[code] && !placeOfSupply.trim()) {
      setPlaceOfSupply(STATE_CODES[code]);
    }
  };

  // Handle product name selection auto-populate HSN and Price
  const handleProductSelect = (name: string) => {
    setProductName(name);
    const found = products.find((p) => p.name.toLowerCase() === name.trim().toLowerCase());
    if (found) {
      setHsnCode(found.hsn);
      setRate(String(found.price));
    }
  };

  // Add Item to Invoice
  const handleAddItem = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!productName.trim()) {
      showToast("Please enter or select a product", "error");
      return;
    }
    if (qty <= 0) {
      showToast("Quantity must be greater than 0", "error");
      return;
    }
    const parsedRate = parseFloat(rate) || 0;
    if (parsedRate <= 0) {
      showToast("Rate must be greater than 0", "error");
      return;
    }

    const mVal = meters.trim() || "0";
    const cVal = cms.trim() || "0";
    const mcStr = `${mVal}m ${cVal}cm`;

    const newItem: InvoiceItem = {
      id: Date.now(),
      name: productName.trim(),
      hsn: hsnCode.trim(),
      qty,
      m: mVal,
      c: cVal,
      mc: mcStr,
      rate: parsedRate,
      amt: qty * parsedRate
    };

    setItems([...items, newItem]);
    setProductName("");
    setHsnCode("");
    setQty(0);
    setMeters("0");
    setCms("0");
    setRate("");
    showToast("Added item to invoice", "success");
  };

  const handleRemoveItem = (id: number) => {
    setItems(items.filter((it) => it.id !== id));
  };

  // Calculations
  const taxableAmount = items.reduce((sum, it) => sum + it.amt, 0);
  // Determine if Inter-State (IGST) or Intra-State (CGST + SGST)
  const isInterState = taxMode === 'igst' ? true :
                       taxMode === 'cgst_sgst' ? false :
                       ((receiverStateCode.trim() !== "" && receiverStateCode.trim() !== "37") || 
                        (stateCode.trim() !== "" && stateCode.trim() !== "37"));

  const cgstRate = isInterState ? 0 : (gstRatePercentage / 2);
  const sgstRate = isInterState ? 0 : (gstRatePercentage / 2);
  const igstRate = isInterState ? gstRatePercentage : 0;

  const cgstAmt = taxableAmount * (cgstRate / 100);
  const sgstAmt = taxableAmount * (sgstRate / 100);
  const igstAmt = taxableAmount * (igstRate / 100);
  const grandTotal = taxableAmount + cgstAmt + sgstAmt + igstAmt;

  const handleCopyReceiverToConsignee = () => {
    setConsigneeName(receiverName);
    setConsigneeAddress(receiverAddress);
    setConsigneeGstin(receiverGstin);
    setConsigneeStateCode(receiverStateCode);
    showToast("Receiver details copied to Consignee", "info");
  };

  const handleSavePartyQuick = (type: 'receiver' | 'consignee') => {
    const name = type === 'receiver' ? receiverName.trim() : consigneeName.trim();
    if (!name) {
      showToast(`Please enter ${type} name first`, "error");
      return;
    }
    const address = type === 'receiver' ? receiverAddress.trim() : consigneeAddress.trim();
    const gstin = (type === 'receiver' ? receiverGstin.trim() : consigneeGstin.trim()).toUpperCase();
    let sc = type === 'receiver' ? receiverStateCode.trim() : consigneeStateCode.trim();
    if (!sc && gstin && gstin.length >= 2) {
      sc = gstin.substring(0, 2);
    }
    onSaveParty(type, { id: Date.now(), name, address, gstin, statecode: sc });
    showToast(`Saved to ${type === 'receiver' ? 'Receivers' : 'Consignees'} directory`, "success");
  };

  const handlePickParty = (party: Party) => {
    if (pickerType === 'receiver') {
      setReceiverName(party.name);
      setReceiverAddress(party.address || "");
      setReceiverGstin(party.gstin || "");
      setReceiverStateCode(party.statecode || "");
    } else if (pickerType === 'consignee') {
      setConsigneeName(party.name);
      setConsigneeAddress(party.address || "");
      setConsigneeGstin(party.gstin || "");
      setConsigneeStateCode(party.statecode || "");
    }
    setPickerType(null);
    showToast(`Loaded ${party.name}`, "info");
  };

  const handleGenerateInvoice = () => {
    if (items.length === 0) {
      showToast("Please add at least one item to generate invoice", "error");
      return;
    }
    if (!receiverName.trim()) {
      showToast("Receiver name is required", "error");
      return;
    }

    const newInvoice: Invoice = {
      id: Date.now(),
      invoiceNo,
      invoiceNoStr: padInvoiceNo(invoiceNo),
      date,
      reverseCharge,
      transport,
      lrNo,
      transportDate,
      supplyDate,
      bundles,
      placeOfSupply,
      stateCode,
      receiver: {
        name: receiverName.trim(),
        address: receiverAddress.trim(),
        gstin: receiverGstin.trim().toUpperCase(),
        stateCode: receiverStateCode.trim()
      },
      consignee: {
        name: consigneeName.trim() || receiverName.trim(),
        address: consigneeAddress.trim() || receiverAddress.trim(),
        gstin: (consigneeGstin.trim() || receiverGstin.trim()).toUpperCase(),
        stateCode: consigneeStateCode.trim() || receiverStateCode.trim()
      },
      items,
      taxable: taxableAmount,
      cgstRate,
      cgstAmt,
      sgstRate,
      sgstAmt,
      igstRate,
      igstAmt,
      grandTotal,
      createdAt: new Date().toISOString()
    };

    onSaveInvoice(newInvoice);
  };

  const handleClearAll = () => {
    if (items.length > 0 && !window.confirm("Clear all items and reset the form?")) {
      return;
    }
    setItems([]);
    setReceiverName("");
    setReceiverAddress("");
    setReceiverGstin("");
    setReceiverStateCode("");
    setConsigneeName("");
    setConsigneeAddress("");
    setConsigneeGstin("");
    setConsigneeStateCode("");
    setTransport("");
    setLrNo("");
    setBundles("0");
    showToast("Form reset successfully", "info");
  };

  const filteredParties = (pickerType === 'receiver' ? receivers : consignees).filter(
    (p) => p.name.toLowerCase().includes(pickerSearch.toLowerCase()) || 
           (p.gstin && p.gstin.toLowerCase().includes(pickerSearch.toLowerCase()))
  );

  return (
    <div className="grid grid-cols-1 xl:grid-cols-4 gap-6 animate-fade-in">
      {/* Left 3 Cols: Main Billing Form */}
      <div className="xl:col-span-3 space-y-6">
        <div className="bg-white rounded-xl border border-gray-200 shadow-xs overflow-hidden">
          {/* Section 0: Store Header Banner with God Photos */}
          <div className="p-4 sm:p-5 border-b border-gray-200 bg-gradient-to-r from-amber-50/70 via-white to-amber-50/70 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 sm:gap-4">
              <div className="w-14 h-14 sm:w-20 sm:h-20 bg-white rounded-xl border border-amber-200/80 p-1.5 shadow-xs flex items-center justify-center flex-shrink-0">
                <img 
                  src={STORE_DETAILS.GANESHA_URL} 
                  alt="Lord Ganesha" 
                  className="max-w-full max-h-full object-contain"
                  onError={(e) => { (e.target as HTMLElement).style.display = 'none'; }}
                />
              </div>
              <div>
                <span className="inline-block text-[10px] font-bold tracking-wider uppercase px-2 py-0.5 rounded bg-[#8B4513]/10 text-[#8B4513] mb-0.5">
                  Tax Invoice Billing
                </span>
                <h2 className="text-base sm:text-xl font-bold font-serif text-gray-900 leading-tight">
                  {STORE_DETAILS.NAME}
                </h2>
                <p className="text-xs text-gray-500 font-medium mt-0.5">
                  GSTIN: <span className="font-mono font-semibold text-gray-700">{STORE_DETAILS.GSTIN}</span>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="hidden md:block text-right">
                <div className="text-xs font-bold text-gray-800">{STORE_DETAILS.SUBTITLE}</div>
                <div className="text-[11px] text-gray-500">{STORE_DETAILS.PHONE}</div>
              </div>
              <div className="w-14 h-14 sm:w-20 sm:h-20 bg-white rounded-xl border border-amber-200/80 p-1.5 shadow-xs flex items-center justify-center flex-shrink-0">
                <img 
                  src={STORE_DETAILS.HANUMAN_URL} 
                  alt="Lord Hanuman" 
                  className="max-w-full max-h-full object-contain"
                  onError={(e) => { (e.target as HTMLElement).style.display = 'none'; }}
                />
              </div>
            </div>
          </div>

          {/* Section 1: Top Invoice Info */}
          <div className="p-5 border-b border-gray-200 bg-gray-50/50">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                  Reverse Charge
                </label>
                <select
                  value={reverseCharge}
                  onChange={(e) => setReverseCharge(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:border-[#8B4513] focus:ring-1 focus:ring-[#8B4513] text-sm bg-white"
                >
                  <option value="No">No</option>
                  <option value="Yes">Yes</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                  Invoice No.
                </label>
                <input
                  type="text"
                  readOnly
                  value={padInvoiceNo(invoiceNo)}
                  className="w-full px-3 py-2 rounded-lg border border-gray-200 bg-gray-100 font-bold text-gray-800 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                  Invoice Date
                </label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:border-[#8B4513] focus:ring-1 focus:ring-[#8B4513] text-sm bg-white"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Transport & Supply Details */}
          <div className="p-5 border-b border-gray-200">
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                  Transport Mode
                </label>
                <select
                  value={transport}
                  onChange={(e) => setTransport(e.target.value)}
                  className="w-full px-2.5 py-2 rounded-lg border border-gray-300 focus:border-[#8B4513] text-sm bg-white"
                >
                  <option value="">-- Select --</option>
                  <option value="Road">Road</option>
                  <option value="Rail">Rail</option>
                  <option value="Air">Air</option>
                  <option value="Ship">Ship</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                  L.R./Docket No.
                </label>
                <input
                  type="text"
                  placeholder="LR No."
                  value={lrNo}
                  onChange={(e) => setLrNo(e.target.value)}
                  className="w-full px-2.5 py-2 rounded-lg border border-gray-300 focus:border-[#8B4513] text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                  Transport Date
                </label>
                <input
                  type="date"
                  value={transportDate}
                  onChange={(e) => setTransportDate(e.target.value)}
                  className="w-full px-2.5 py-2 rounded-lg border border-gray-300 focus:border-[#8B4513] text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                  Date of Supply
                </label>
                <input
                  type="date"
                  value={supplyDate}
                  onChange={(e) => setSupplyDate(e.target.value)}
                  className="w-full px-2.5 py-2 rounded-lg border border-gray-300 focus:border-[#8B4513] text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                  No. of Bundles
                </label>
                <input
                  type="number"
                  min="0"
                  value={bundles}
                  onChange={(e) => setBundles(e.target.value)}
                  className="w-full px-2.5 py-2 rounded-lg border border-gray-300 focus:border-[#8B4513] text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                  State Code
                </label>
                <input
                  type="text"
                  maxLength={2}
                  placeholder="37"
                  value={stateCode}
                  onChange={(e) => handleStateCodeChange(e.target.value)}
                  className="w-full px-2.5 py-2 rounded-lg border border-gray-300 focus:border-[#8B4513] text-sm"
                />
              </div>
            </div>
          </div>

          {/* Section 2.5: GST Tax Configuration */}
          <div className="p-4 bg-amber-50/50 border-b border-gray-200 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[#8B4513] bg-amber-100 px-2.5 py-1 rounded-md border border-amber-300">
                GST Tax Mode
              </span>
              <span className="text-xs text-gray-700 font-medium hidden sm:inline">
                Toggle between Intra-State (2.5% + 2.5%) or Inter-State (5% IGST):
              </span>
            </div>
            
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-1.5">
                <label className="text-xs font-bold text-gray-700 uppercase">Applied Tax:</label>
                <select
                  value={taxMode}
                  onChange={(e) => setTaxMode(e.target.value as any)}
                  className="px-2.5 py-1.5 rounded-lg border border-gray-300 focus:border-[#8B4513] text-xs font-bold bg-white text-gray-800 shadow-2xs"
                >
                  <option value="auto">Auto (by State Code)</option>
                  <option value="igst">IGST @ 5% (Inter-State)</option>
                  <option value="cgst_sgst">CGST 2.5% + SGST 2.5% (Intra-State)</option>
                </select>
              </div>

              <div className="flex items-center gap-1.5">
                <label className="text-xs font-bold text-gray-700 uppercase">Slab:</label>
                <select
                  value={gstRatePercentage}
                  onChange={(e) => setGstRatePercentage(Number(e.target.value))}
                  className="px-2 py-1.5 rounded-lg border border-gray-300 focus:border-[#8B4513] text-xs font-black bg-white text-[#8B4513] shadow-2xs"
                >
                  <option value={5}>5% GST</option>
                  <option value={12}>12% GST</option>
                  <option value={18}>18% GST</option>
                  <option value={28}>28% GST</option>
                  <option value={0}>0% Exempt</option>
                </select>
              </div>
            </div>
          </div>

          {/* Section 3: Parties (Receiver & Consignee) */}
          <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-gray-200 bg-gray-50/30">
            {/* Receiver / Billed to */}
            <div className="p-5">
              <div className="flex items-center justify-between pb-3 mb-3 border-b border-gray-200">
                <span className="font-extrabold text-xs text-[#8B4513] uppercase tracking-wider">
                  Receiver | Billed to:
                </span>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => { setPickerType('receiver'); setPickerSearch(""); }}
                    className="p-1.5 bg-white hover:bg-[#fef2e6] text-[#8B4513] rounded border border-gray-300 text-xs font-semibold flex items-center gap-1 transition-colors"
                    title="Pick from Directory"
                  >
                    <ListFilter className="w-3.5 h-3.5" /> Pick
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSavePartyQuick('receiver')}
                    className="p-1.5 bg-[#8B4513] hover:bg-[#5e2f0d] text-white rounded text-xs font-semibold flex items-center gap-1 transition-colors shadow-xs"
                    title="Save to Receivers Directory"
                  >
                    <Save className="w-3.5 h-3.5" /> Save
                  </button>
                </div>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="block text-[11px] font-bold text-gray-500 uppercase mb-0.5">Name *</label>
                  <input
                    type="text"
                    placeholder="Receiver Name"
                    value={receiverName}
                    onChange={(e) => setReceiverName(e.target.value)}
                    className="w-full px-3 py-1.5 rounded border border-gray-300 focus:border-[#8B4513] text-sm font-medium"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-gray-500 uppercase mb-0.5">Address</label>
                  <input
                    type="text"
                    placeholder="Address"
                    value={receiverAddress}
                    onChange={(e) => setReceiverAddress(e.target.value)}
                    className="w-full px-3 py-1.5 rounded border border-gray-300 focus:border-[#8B4513] text-sm"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-gray-500 uppercase mb-0.5">GSTIN</label>
                    <input
                      type="text"
                      placeholder="GSTIN"
                      value={receiverGstin}
                      onChange={(e) => setReceiverGstin(e.target.value.toUpperCase())}
                      className="w-full px-3 py-1.5 rounded border border-gray-300 focus:border-[#8B4513] text-sm font-mono uppercase"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-gray-500 uppercase mb-0.5">State Code</label>
                    <input
                      type="text"
                      maxLength={2}
                      placeholder="37"
                      value={receiverStateCode}
                      onChange={(e) => setReceiverStateCode(e.target.value)}
                      className="w-full px-3 py-1.5 rounded border border-gray-300 focus:border-[#8B4513] text-sm"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Consignee / Shipped to */}
            <div className="p-5">
              <div className="flex items-center justify-between pb-3 mb-3 border-b border-gray-200">
                <span className="font-extrabold text-xs text-[#8B4513] uppercase tracking-wider">
                  Consignee | Shipped to:
                </span>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={handleCopyReceiverToConsignee}
                    className="p-1.5 bg-white hover:bg-gray-100 text-gray-700 rounded border border-gray-300 text-xs font-semibold flex items-center gap-1 transition-colors"
                    title="Copy from Receiver"
                  >
                    <Copy className="w-3.5 h-3.5" /> Copy
                  </button>
                  <button
                    type="button"
                    onClick={() => { setPickerType('consignee'); setPickerSearch(""); }}
                    className="p-1.5 bg-white hover:bg-[#fef2e6] text-[#8B4513] rounded border border-gray-300 text-xs font-semibold flex items-center gap-1 transition-colors"
                    title="Pick from Directory"
                  >
                    <ListFilter className="w-3.5 h-3.5" /> Pick
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSavePartyQuick('consignee')}
                    className="p-1.5 bg-[#8B4513] hover:bg-[#5e2f0d] text-white rounded text-xs font-semibold flex items-center gap-1 transition-colors shadow-xs"
                    title="Save to Consignees Directory"
                  >
                    <Save className="w-3.5 h-3.5" /> Save
                  </button>
                </div>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="block text-[11px] font-bold text-gray-500 uppercase mb-0.5">Name</label>
                  <input
                    type="text"
                    placeholder="Consignee Name"
                    value={consigneeName}
                    onChange={(e) => setConsigneeName(e.target.value)}
                    className="w-full px-3 py-1.5 rounded border border-gray-300 focus:border-[#8B4513] text-sm font-medium"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-gray-500 uppercase mb-0.5">Address</label>
                  <input
                    type="text"
                    placeholder="Address"
                    value={consigneeAddress}
                    onChange={(e) => setConsigneeAddress(e.target.value)}
                    className="w-full px-3 py-1.5 rounded border border-gray-300 focus:border-[#8B4513] text-sm"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-gray-500 uppercase mb-0.5">GSTIN</label>
                    <input
                      type="text"
                      placeholder="GSTIN"
                      value={consigneeGstin}
                      onChange={(e) => setConsigneeGstin(e.target.value.toUpperCase())}
                      className="w-full px-3 py-1.5 rounded border border-gray-300 focus:border-[#8B4513] text-sm font-mono uppercase"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-gray-500 uppercase mb-0.5">State Code</label>
                    <input
                      type="text"
                      maxLength={2}
                      placeholder="37"
                      value={consigneeStateCode}
                      onChange={(e) => setConsigneeStateCode(e.target.value)}
                      className="w-full px-3 py-1.5 rounded border border-gray-300 focus:border-[#8B4513] text-sm"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Add Item Bar */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-xs p-4 bg-gradient-to-r from-amber-50/40 to-transparent">
          <form onSubmit={handleAddItem} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-3 items-end">
            <div className="lg:col-span-2">
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Product Description</label>
              <input
                type="text"
                list="billing-product-list"
                placeholder="Search / Type product..."
                value={productName}
                onChange={(e) => handleProductSelect(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:border-[#8B4513] text-sm font-medium"
              />
              <datalist id="billing-product-list">
                {products.map((p) => (
                  <option key={p.id} value={p.name} />
                ))}
              </datalist>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">HSN Code</label>
              <input
                type="text"
                readOnly
                placeholder="HSN"
                value={hsnCode}
                className="w-full px-3 py-2 rounded-lg border border-gray-200 bg-gray-100 text-sm font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Quantity</label>
              <input
                type="number"
                min="0"
                value={qty || ""}
                onChange={(e) => setQty(parseInt(e.target.value) || 0)}
                className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:border-[#8B4513] text-sm font-bold"
              />
            </div>

            <div className="grid grid-cols-2 gap-1.5">
              <div>
                <label className="block text-[10px] font-bold text-gray-600 uppercase mb-1">Meters</label>
                <input
                  type="text"
                  value={meters}
                  onChange={(e) => setMeters(e.target.value)}
                  className="w-full px-2 py-2 rounded-lg border border-gray-300 focus:border-[#8B4513] text-sm text-center"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-gray-600 uppercase mb-1">Cms</label>
                <input
                  type="text"
                  value={cms}
                  onChange={(e) => setCms(e.target.value)}
                  className="w-full px-2 py-2 rounded-lg border border-gray-300 focus:border-[#8B4513] text-sm text-center"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Rate (₹)</label>
              <input
                type="number"
                step="0.01"
                placeholder="0.00"
                value={rate}
                onChange={(e) => setRate(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:border-[#8B4513] text-sm font-bold text-right"
              />
            </div>

            <div>
              <button
                type="submit"
                className="w-full py-2 bg-[#8B4513] hover:bg-[#5e2f0d] text-white font-bold rounded-lg text-sm transition-all shadow flex items-center justify-center gap-1"
              >
                <Plus className="w-4 h-4" /> Add Item
              </button>
            </div>
          </form>
        </div>

        {/* Invoice Items Table */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200 text-xs uppercase text-gray-500 font-bold tracking-wider">
                  <th className="py-3 px-4 w-12 text-center">#</th>
                  <th className="py-3 px-4">Description</th>
                  <th className="py-3 px-4 w-24 text-center">HSN</th>
                  <th className="py-3 px-4 w-20 text-center">Qty</th>
                  <th className="py-3 px-4 w-28 text-center">M/Cms</th>
                  <th className="py-3 px-4 w-28 text-right">Rate</th>
                  <th className="py-3 px-4 w-32 text-right">Amount</th>
                  <th className="py-3 px-4 w-12 text-center"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-sm">
                {items.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-12 text-center text-gray-400">
                      <ShoppingBag className="w-10 h-10 mx-auto mb-2 opacity-30" />
                      <p className="font-medium">No items added yet</p>
                      <p className="text-xs mt-0.5">Use the add item bar above to add products to this invoice</p>
                    </td>
                  </tr>
                ) : (
                  items.map((it, idx) => (
                    <tr key={it.id} className="hover:bg-amber-50/30 transition-colors">
                      <td className="py-3 px-4 text-center text-gray-500">{idx + 1}</td>
                      <td className="py-3 px-4 font-semibold text-gray-800">{it.name}</td>
                      <td className="py-3 px-4 text-center font-mono text-gray-600">{it.hsn}</td>
                      <td className="py-3 px-4 text-center font-bold">{it.qty}</td>
                      <td className="py-3 px-4 text-center text-gray-600">{it.mc}</td>
                      <td className="py-3 px-4 text-right font-medium">{formatINR(it.rate)}</td>
                      <td className="py-3 px-4 text-right font-bold text-gray-900">{formatINR(it.amt)}</td>
                      <td className="py-3 px-4 text-center">
                        <button
                          onClick={() => handleRemoveItem(it.id)}
                          className="p-1 text-red-500 hover:bg-red-50 rounded transition-colors"
                          title="Remove Item"
                        >
                          <Trash2 className="w-4 h-4" />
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

      {/* Right 1 Col: Summary Card */}
      <div className="xl:col-span-1">
        <div className="bg-white rounded-xl border border-gray-200 shadow-xs p-5 sticky top-6 space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-gray-200">
            <Calculator className="w-5 h-5 text-[#8B4513]" />
            <h3 className="font-bold text-gray-900 text-base">Invoice Summary</h3>
          </div>

          <div className="space-y-2.5 text-sm">
            <div className="flex justify-between text-gray-600">
              <span>Taxable Amount</span>
              <span className="font-semibold text-gray-900">{formatINR(taxableAmount)}</span>
            </div>

            {/* Quick Tax Mode Toggle Switches */}
            <div className="py-1">
              <div className="text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1.5 flex justify-between">
                <span>GST Tax Mode</span>
                <span className="text-[#8B4513] font-extrabold">{gstRatePercentage}% Slab</span>
              </div>
              <div className="grid grid-cols-2 gap-1.5 bg-gray-100 p-1 rounded-lg text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setTaxMode('cgst_sgst')}
                  className={`py-1.5 px-2 rounded-md transition-all text-center ${
                    !isInterState
                      ? "bg-white text-[#8B4513] shadow-xs font-bold border border-gray-200"
                      : "text-gray-600 hover:text-gray-900"
                  }`}
                >
                  CGST+SGST ({gstRatePercentage}%)
                </button>
                <button
                  type="button"
                  onClick={() => setTaxMode('igst')}
                  className={`py-1.5 px-2 rounded-md transition-all text-center ${
                    isInterState
                      ? "bg-[#8B4513] text-white shadow-xs font-bold"
                      : "text-gray-600 hover:text-gray-900"
                  }`}
                >
                  IGST ({gstRatePercentage}%)
                </button>
              </div>
            </div>

            {isInterState ? (
              <div className="p-2.5 rounded-lg bg-amber-50/60 border border-amber-200/60 space-y-1">
                <div className="flex justify-between text-xs text-amber-900 font-semibold">
                  <span>IGST @ {igstRate}% (Inter-state)</span>
                  <span>{formatINR(igstAmt)}</span>
                </div>
              </div>
            ) : (
              <div className="p-2.5 rounded-lg bg-gray-50 border border-gray-200/60 space-y-1 text-xs">
                <div className="flex justify-between text-gray-700">
                  <span>CGST @ {cgstRate}%</span>
                  <span className="font-medium">{formatINR(cgstAmt)}</span>
                </div>
                <div className="flex justify-between text-gray-700">
                  <span>SGST @ {sgstRate}%</span>
                  <span className="font-medium">{formatINR(sgstAmt)}</span>
                </div>
              </div>
            )}

            <div className="pt-3 border-t-2 border-gray-200 flex justify-between items-baseline">
              <span className="font-extrabold text-gray-900 text-base">Grand Total</span>
              <span className="font-black text-xl text-[#8B4513]">{formatINR(grandTotal)}</span>
            </div>

            <div className="text-[11px] text-gray-400 pt-1 flex justify-between">
              <span>Total Items: {items.length}</span>
              <span>Total Tax: {formatINR(cgstAmt + sgstAmt + igstAmt)}</span>
            </div>
          </div>

          <div className="pt-4 space-y-2.5">
            <button
              onClick={handleGenerateInvoice}
              className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl shadow-md transition-all flex items-center justify-center gap-2"
            >
              <CheckCircle className="w-5 h-5" /> Generate Invoice
            </button>

            <button
              onClick={handleClearAll}
              className="w-full py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold rounded-xl transition-all text-xs flex items-center justify-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Clear Form
            </button>
          </div>
        </div>
      </div>

      {/* Party Picker Modal */}
      {pickerType && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-xl overflow-hidden animate-scale-up">
            <div className="p-4 bg-[#8B4513] text-white flex items-center justify-between">
              <h4 className="font-bold text-sm">
                Select {pickerType === 'receiver' ? 'Receiver (Billed to)' : 'Consignee (Shipped to)'}
              </h4>
              <button onClick={() => setPickerType(null)} className="p-1 hover:bg-black/20 rounded">
                ✕
              </button>
            </div>
            <div className="p-4">
              <div className="relative mb-3">
                <Search className="w-4 h-4 absolute left-3 top-3 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search name or GSTIN..."
                  value={pickerSearch}
                  onChange={(e) => setPickerSearch(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 rounded-lg border border-gray-300 focus:border-[#8B4513] text-sm"
                  autoFocus
                />
              </div>
              <div className="max-h-64 overflow-y-auto divide-y divide-gray-100 border border-gray-200 rounded-lg">
                {filteredParties.length === 0 ? (
                  <div className="p-6 text-center text-gray-400 text-sm">No directory entries found</div>
                ) : (
                  filteredParties.map((p) => (
                    <div
                      key={p.id}
                      onClick={() => handlePickParty(p)}
                      className="p-3 hover:bg-[#fef2e6] cursor-pointer transition-colors flex items-center justify-between"
                    >
                      <div>
                        <p className="font-bold text-sm text-gray-800">{p.name}</p>
                        <p className="text-xs text-gray-500">{p.address || "No address provided"}</p>
                      </div>
                      <span className="text-xs font-mono bg-gray-100 px-2 py-1 rounded text-gray-700">
                        {p.gstin || "Unregistered"}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
