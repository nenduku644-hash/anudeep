import React, { useState } from 'react';
import { Truck, Plus, Pencil, Trash2, BookOpen } from 'lucide-react';
import { Party } from '../types';

interface PartiesViewProps {
  receivers: Party[];
  consignees: Party[];
  onSaveParty: (type: 'receiver' | 'consignee', party: Party) => void;
  onDeleteParty: (type: 'receiver' | 'consignee', id: number) => void;
}

export const PartiesView: React.FC<PartiesViewProps> = ({
  receivers,
  consignees,
  onSaveParty,
  onDeleteParty
}) => {
  const [modalOpen, setModalOpen] = useState(false);
  const [modalType, setModalType] = useState<'receiver' | 'consignee'>('receiver');
  const [editingId, setEditingId] = useState<number | null>(null);
  
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [gstin, setGstin] = useState('');
  const [statecode, setStatecode] = useState('');

  const openAddModal = (type: 'receiver' | 'consignee') => {
    setModalType(type);
    setEditingId(null);
    setName('');
    setAddress('');
    setGstin('');
    setStatecode('');
    setModalOpen(true);
  };

  const openEditModal = (type: 'receiver' | 'consignee', party: Party) => {
    setModalType(type);
    setEditingId(party.id);
    setName(party.name);
    setAddress(party.address || '');
    setGstin(party.gstin || '');
    setStatecode(party.statecode || '');
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    let sc = statecode.trim();
    if (!sc && gstin.trim().length >= 2) {
      sc = gstin.trim().substring(0, 2);
    }

    onSaveParty(modalType, {
      id: editingId || Date.now(),
      name: name.trim(),
      address: address.trim(),
      gstin: gstin.trim().toUpperCase(),
      statecode: sc
    });

    setModalOpen(false);
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-fade-in">
      {/* Receivers Card */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-xs overflow-hidden flex flex-col">
        <div className="p-4 bg-[#8B4513] text-white flex items-center justify-between">
          <div className="flex items-center gap-2 font-bold text-sm uppercase tracking-wider">
            <BookOpen className="w-4 h-4" /> Receivers (Billed To)
          </div>
          <button
            onClick={() => openAddModal('receiver')}
            className="px-2.5 py-1 bg-white/20 hover:bg-white/30 rounded text-xs font-semibold flex items-center gap-1 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" /> Add New
          </button>
        </div>

        <div className="p-4 flex-1 overflow-y-auto max-h-[500px] divide-y divide-gray-100">
          {receivers.length === 0 ? (
            <div className="py-12 text-center text-gray-400 text-sm">No receivers registered yet</div>
          ) : (
            receivers.map((p) => (
              <div key={p.id} className="py-3.5 flex items-start justify-between gap-3 group hover:bg-amber-50/30 px-2 rounded-lg transition-colors">
                <div className="space-y-0.5 text-sm">
                  <p className="font-bold text-gray-900">{p.name}</p>
                  <p className="text-xs text-gray-500">Addr: {p.address || "-"}</p>
                  <p className="text-xs text-gray-500 font-mono">GSTIN: {p.gstin || "Unregistered"}</p>
                  {p.statecode && <p className="text-xs text-gray-400">State Code: {p.statecode}</p>}
                </div>
                <div className="flex items-center gap-1 opacity-80 group-hover:opacity-100">
                  <button
                    onClick={() => openEditModal('receiver', p)}
                    className="p-1.5 text-gray-600 hover:text-[#8B4513] hover:bg-amber-50 rounded transition-colors"
                    title="Edit"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => {
                      if (window.confirm(`Delete receiver ${p.name}?`)) {
                        onDeleteParty('receiver', p.id);
                      }
                    }}
                    className="p-1.5 text-red-500 hover:bg-red-50 rounded transition-colors"
                    title="Delete"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Consignees Card */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-xs overflow-hidden flex flex-col">
        <div className="p-4 bg-[#8B4513] text-white flex items-center justify-between">
          <div className="flex items-center gap-2 font-bold text-sm uppercase tracking-wider">
            <Truck className="w-4 h-4" /> Consignees (Shipped To)
          </div>
          <button
            onClick={() => openAddModal('consignee')}
            className="px-2.5 py-1 bg-white/20 hover:bg-white/30 rounded text-xs font-semibold flex items-center gap-1 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" /> Add New
          </button>
        </div>

        <div className="p-4 flex-1 overflow-y-auto max-h-[500px] divide-y divide-gray-100">
          {consignees.length === 0 ? (
            <div className="py-12 text-center text-gray-400 text-sm">No consignees registered yet</div>
          ) : (
            consignees.map((p) => (
              <div key={p.id} className="py-3.5 flex items-start justify-between gap-3 group hover:bg-amber-50/30 px-2 rounded-lg transition-colors">
                <div className="space-y-0.5 text-sm">
                  <p className="font-bold text-gray-900">{p.name}</p>
                  <p className="text-xs text-gray-500">Addr: {p.address || "-"}</p>
                  <p className="text-xs text-gray-500 font-mono">GSTIN: {p.gstin || "Unregistered"}</p>
                  {p.statecode && <p className="text-xs text-gray-400">State Code: {p.statecode}</p>}
                </div>
                <div className="flex items-center gap-1 opacity-80 group-hover:opacity-100">
                  <button
                    onClick={() => openEditModal('consignee', p)}
                    className="p-1.5 text-gray-600 hover:text-[#8B4513] hover:bg-amber-50 rounded transition-colors"
                    title="Edit"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => {
                      if (window.confirm(`Delete consignee ${p.name}?`)) {
                        onDeleteParty('consignee', p.id);
                      }
                    }}
                    className="p-1.5 text-red-500 hover:bg-red-50 rounded transition-colors"
                    title="Delete"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-xl overflow-hidden animate-scale-up">
            <div className="p-4 bg-[#8B4513] text-white flex items-center justify-between">
              <h3 className="font-bold text-base">
                {editingId ? 'Edit' : 'Add'} {modalType === 'receiver' ? 'Receiver' : 'Consignee'}
              </h3>
              <button onClick={() => setModalOpen(false)} className="p-1 hover:bg-black/20 rounded">
                ✕
              </button>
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
                  Save Party
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
