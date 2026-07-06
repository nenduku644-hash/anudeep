import React, { useState } from 'react';
import { Shirt, Plus, Pencil, Trash2, Search } from 'lucide-react';
import { Product } from '../types';
import { formatINR } from '../utils/formatters';

interface ProductsViewProps {
  products: Product[];
  onSaveProduct: (product: Product) => void;
  onDeleteProduct: (id: number) => void;
}

export const ProductsView: React.FC<ProductsViewProps> = ({
  products,
  onSaveProduct,
  onDeleteProduct
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  const [name, setName] = useState('');
  const [hsn, setHsn] = useState('');
  const [price, setPrice] = useState('');

  const openAddModal = () => {
    setEditingId(null);
    setName('');
    setHsn('6205');
    setPrice('');
    setModalOpen(true);
  };

  const openEditModal = (p: Product) => {
    setEditingId(p.id);
    setName(p.name);
    setHsn(p.hsn || '');
    setPrice(String(p.price || 0));
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    onSaveProduct({
      id: editingId || Date.now(),
      name: name.trim(),
      hsn: hsn.trim(),
      price: parseFloat(price) || 0
    });

    setModalOpen(false);
  };

  const filtered = products.filter((p) => {
    const q = searchQuery.toLowerCase();
    return p.name.toLowerCase().includes(q) || (p.hsn && p.hsn.includes(q));
  });

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="bg-white rounded-xl border border-gray-200 shadow-xs overflow-hidden">
        <div className="p-5 border-b border-gray-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <h3 className="font-bold text-gray-900 text-lg">Products & HSN Directory</h3>
            <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-[#8B4513] text-xs font-bold">
              {products.length}
            </span>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 absolute left-3 top-3 text-gray-400" />
              <input
                type="text"
                placeholder="Search products or HSN..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2 rounded-lg border border-gray-300 focus:border-[#8B4513] text-sm"
              />
            </div>
            <button
              onClick={openAddModal}
              className="px-4 py-2 bg-[#8B4513] hover:bg-[#5e2f0d] text-white font-bold rounded-lg text-sm flex items-center justify-center gap-1.5 transition-all shadow"
            >
              <Plus className="w-4 h-4" /> Add Product
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200 text-xs uppercase text-gray-500 font-bold tracking-wider">
                <th className="py-3.5 px-5">Product Name</th>
                <th className="py-3.5 px-5">HSN Code</th>
                <th className="py-3.5 px-5 text-right">Default Price / Rate</th>
                <th className="py-3.5 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-sm">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-16 text-center text-gray-400">
                    <Shirt className="w-12 h-12 mx-auto mb-3 opacity-30" />
                    <p className="font-semibold text-gray-600">No products found</p>
                  </td>
                </tr>
              ) : (
                filtered.map((p) => (
                  <tr key={p.id} className="hover:bg-amber-50/40 transition-colors">
                    <td className="py-4 px-5 font-bold text-gray-900">{p.name}</td>
                    <td className="py-4 px-5 font-mono text-gray-600 text-xs bg-gray-50/50 rounded">{p.hsn || "-"}</td>
                    <td className="py-4 px-5 text-right font-black text-[#8B4513]">{formatINR(p.price)}</td>
                    <td className="py-4 px-5 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => openEditModal(p)}
                          className="p-1.5 text-gray-600 hover:text-[#8B4513] hover:bg-amber-50 rounded transition-colors"
                          title="Edit"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => {
                            if (window.confirm(`Delete product ${p.name}?`)) {
                              onDeleteProduct(p.id);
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
              <h3 className="font-bold text-base">{editingId ? 'Edit' : 'Add'} Product</h3>
              <button onClick={() => setModalOpen(false)} className="p-1 hover:bg-black/20 rounded">✕</button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Product Name *</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Khadi Cotton Shirt"
                  className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:border-[#8B4513] text-sm font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-1">HSN Code</label>
                <input
                  type="text"
                  value={hsn}
                  onChange={(e) => setHsn(e.target.value)}
                  placeholder="e.g. 6205"
                  className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:border-[#8B4513] text-sm font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Rate / Price (₹) *</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="0.00"
                  className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:border-[#8B4513] text-sm font-bold"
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
                  Save Product
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
