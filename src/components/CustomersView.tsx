import React, { useState } from 'react';
import { Users, Plus, Pencil, Trash2, Search } from 'lucide-react';
import { Customer } from '../types';

interface CustomersViewProps {
  customers: Customer[];
  onSaveCustomer: (customer: Customer) => void;
  onDeleteCustomer: (id: number) => void;
}

export const CustomersView: React.FC<CustomersViewProps> = ({
  customers,
  onSaveCustomer,
  onDeleteCustomer
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [address, setAddress] = useState('');
  const [gstin, setGstin] = useState('');
  const [statecode, setStatecode] = useState('');
  const [state, setState] = useState('');

  const openAddModal = () => {
    setEditingId(null);
    setName('');
    setMobile('');
    setAddress('');
    setGstin('');
    setStatecode('');
    setState('Andhra Pradesh');
    setModalOpen(true);
  };

  const openEditModal = (c: Customer) => {
    setEditingId(c.id);
    setName(c.name);
    setMobile(c.mobile);
    setAddress(c.address || '');
    setGstin(c.gstin || '');
    setStatecode(c.statecode || '');
    setState(c.state || '');
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    let sc = statecode.trim();
    if (!sc && gstin.trim().length >= 2) {
      sc = gstin.trim().substring(0, 2);
    }

    onSaveCustomer({
      id: editingId || Date.now(),
      name: name.trim(),
      mobile: mobile.trim(),
      address: address.trim(),
      gstin: gstin.trim().toUpperCase(),
      statecode: sc,
      state: state.trim() || 'Andhra Pradesh'
    });

    setModalOpen(false);
  };

  const filtered = customers.filter((c) => {
    const q = searchQuery.toLowerCase();
    return c.name.toLowerCase().includes(q) || 
           (c.mobile && c.mobile.includes(q)) || 
           (c.gstin && c.gstin.toLowerCase().includes(q));
  });

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="bg-white rounded-xl border border-gray-200 shadow-xs overflow-hidden">
        <div className="p-5 border-b border-gray-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <h3 className="font-bold text-gray-900 text-lg">Customers Directory</h3>
            <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-[#8B4513] text-xs font-bold">
              {customers.length}
            </span>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 absolute left-3 top-3 text-gray-400" />
              <input
                type="text"
                placeholder="Search customers..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2 rounded-lg border border-gray-300 focus:border-[#8B4513] text-sm"
              />
            </div>
            <button
              onClick={openAddModal}
              className="px-4 py-2 bg-[#8B4513] hover:bg-[#5e2f0d] text-white font-bold rounded-lg text-sm flex items-center justify-center gap-1.5 transition-all shadow"
            >
              <Plus className="w-4 h-4" /> Add Customer
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200 text-xs uppercase text-gray-500 font-bold tracking-wider">
                <th className="py-3.5 px-5">Name</th>
                <th className="py-3.5 px-5">Phone</th>
                <th className="py-3.5 px-5">GSTIN</th>
                <th className="py-3.5 px-5">State</th>
                <th className="py-3.5 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-sm">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-16 text-center text-gray-400">
                    <Users className="w-12 h-12 mx-auto mb-3 opacity-30" />
                    <p className="font-semibold text-gray-600">No customers found</p>
                  </td>
                </tr>
              ) : (
                filtered.map((c) => (
                  <tr key={c.id} className="hover:bg-amber-50/40 transition-colors">
                    <td className="py-4 px-5 font-bold text-gray-900">{c.name}</td>
                    <td className="py-4 px-5 text-gray-600">{c.mobile || "-"}</td>
                    <td className="py-4 px-5 font-mono text-gray-600 text-xs">{c.gstin || "-"}</td>
                    <td className="py-4 px-5 text-gray-600">{c.state || "-"}</td>
                    <td className="py-4 px-5 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => openEditModal(c)}
                          className="p-1.5 text-gray-600 hover:text-[#8B4513] hover:bg-amber-50 rounded transition-colors"
                          title="Edit"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => {
                            if (window.confirm(`Delete customer ${c.name}?`)) {
                              onDeleteCustomer(c.id);
                            }
                          }}
                          className="p-1.5 text-red-500 hover:bg-red-50 rounded transition-colors"
                          title="Delete"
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

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-xl overflow-hidden animate-scale-up">
            <div className="p-4 bg-[#8B4513] text-white flex items-center justify-between">
              <h3 className="font-bold text-base">{editingId ? 'Edit' : 'Add'} Customer</h3>
              <button onClick={() => setModalOpen(false)} className="p-1 hover:bg-black/20 rounded">✕</button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Name *</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:border-[#8B4513] text-sm font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Mobile</label>
                <input
                  type="tel"
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:border-[#8B4513] text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Address</label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:border-[#8B4513] text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">GSTIN</label>
                  <input
                    type="text"
                    value={gstin}
                    onChange={(e) => setGstin(e.target.value.toUpperCase())}
                    className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:border-[#8B4513] text-sm font-mono uppercase"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">State Code</label>
                  <input
                    type="text"
                    maxLength={2}
                    value={statecode}
                    onChange={(e) => setStatecode(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:border-[#8B4513] text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-1">State Name</label>
                <input
                  type="text"
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:border-[#8B4513] text-sm"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#8B4513] hover:bg-[#5e2f0d] text-white rounded-lg text-xs font-bold shadow"
                >
                  Save Customer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
