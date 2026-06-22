/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Plus, Edit2, Trash2, Search, AlertTriangle, ArrowUpDown, ChevronDown, Sparkles } from 'lucide-react';
import { Product, Category } from '../types';
import { INITIAL_CATEGORIES } from '../data';

interface InventoryViewProps {
  products: Product[];
  setProducts: React.Dispatch<React.SetStateAction<Product[]>>;
}

export default function InventoryView({ products, setProducts }: InventoryViewProps) {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Form States for Add/Edit
  const [formData, setFormData] = useState({
    nameKh: '',
    nameEn: '',
    barcode: '',
    priceUsd: 0,
    costUsd: 0,
    stock: 0,
    minStockAlert: 5,
    category: 'coffee-tea',
    color: '#3b82f6',
  });

  // Analytics Stats
  const totalSku = products.length;
  const outOfStock = products.filter(p => p.stock === 0).length;
  const lowStock = products.filter(p => p.stock > 0 && p.stock <= p.minStockAlert).length;
  const totalStockAsset = products.reduce((acc, p) => acc + (p.stock * p.priceUsd), 0);
  const totalStockCost = products.reduce((acc, p) => acc + (p.stock * p.costUsd), 0);

  // Filtered lists
  const filteredProducts = products.filter(p => {
    const matchesCategory = categoryFilter === 'all' || p.category === categoryFilter;
    const sLower = searchQuery.toLowerCase();
    const matchesSearch = 
      p.nameKh.toLowerCase().includes(sLower) ||
      p.nameEn.toLowerCase().includes(sLower) ||
      p.barcode.includes(sLower);
    return matchesCategory && matchesSearch;
  });

  const handleOpenAddModal = () => {
    setEditingProduct(null);
    setFormData({
      nameKh: '',
      nameEn: '',
      barcode: Math.floor(100000000000 + Math.random() * 900000000000).toString(), // Generate mockup standard barcode
      priceUsd: 1.00,
      costUsd: 0.50,
      stock: 20,
      minStockAlert: 5,
      category: 'coffee-tea',
      color: '#' + Math.floor(Math.random()*16777215).toString(16).padEnd(6, '0'), // Random vivid color
    });
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (product: Product) => {
    setEditingProduct(product);
    setFormData({
      nameKh: product.nameKh,
      nameEn: product.nameEn,
      barcode: product.barcode,
      priceUsd: product.priceUsd,
      costUsd: product.costUsd,
      stock: product.stock,
      minStockAlert: product.minStockAlert,
      category: product.category,
      color: product.color || '#3b82f6',
    });
    setIsModalOpen(true);
  };

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.nameKh || !formData.nameEn || !formData.barcode) {
      alert('សូមបំពេញព័ត៌មានចាំបាច់ឱ្យបានគ្រប់គ្រាន់! (Please fill required fields)');
      return;
    }

    if (formData.priceUsd < formData.costUsd) {
      if (!window.confirm('ព្រមាន៖ តម្លៃលក់ទាបជាងតម្លៃដើម! តើអ្នកពិតជាចង់រក្សាទុកមែនទេ? (Selling price is lower than cost)')) {
        return;
      }
    }

    if (editingProduct) {
      // Edit
      setProducts(prev => prev.map(p => 
        p.id === editingProduct.id 
          ? { 
              ...p, 
              nameKh: formData.nameKh,
              nameEn: formData.nameEn,
              barcode: formData.barcode,
              priceUsd: Number(formData.priceUsd),
              costUsd: Number(formData.costUsd),
              stock: Number(formData.stock),
              minStockAlert: Number(formData.minStockAlert),
              category: formData.category,
              color: formData.color,
            }
          : p
      ));
    } else {
      // Add
      const newProd: Product = {
        id: 'prod-' + Date.now(),
        nameKh: formData.nameKh,
        nameEn: formData.nameEn,
        barcode: formData.barcode,
        priceUsd: Number(formData.priceUsd),
        costUsd: Number(formData.costUsd),
        stock: Number(formData.stock),
        minStockAlert: Number(formData.minStockAlert),
        category: formData.category,
        color: formData.color,
      };
      setProducts(prev => [newProd, ...prev]);
    }

    setIsModalOpen(false);
  };

  const handleDeleteProduct = (productId: string, name: string) => {
    if (window.confirm(`តើអ្នកពិតជាចង់លុបទំនិញ "${name}" នេះចេញពីស្តុកមែនទេ? (Delete product?)`)) {
      setProducts(prev => prev.filter(p => p.id !== productId));
    }
  };

  return (
    <div className="flex-1 overflow-y-auto p-4 md:p-6 bg-slate-50 space-y-6">
      
      {/* Bento Grid Stats Card row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total SKU */}
        <div className="bg-white p-4.5 rounded-2xl border border-gray-100 shadow-sm flex flex-col justify-between">
          <span className="text-gray-400 text-xs font-semibold uppercase tracking-wider block">ចំនួនមុខទំនិញ (Total SKUs)</span>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-2xl font-black text-gray-800 font-mono">{totalSku}</span>
            <span className="text-xs text-gray-450">ទំនិញ</span>
          </div>
        </div>

        {/* Out of Stock */}
        <div className="bg-white p-4.5 rounded-2xl border border-gray-100 shadow-sm flex flex-col justify-between">
          <span className="text-gray-400 text-xs font-semibold uppercase tracking-wider block">អស់ពីស្តុក (Out of Stock)</span>
          <div className="flex items-baseline gap-2 mt-2">
            <span className={`text-2xl font-black font-mono ${outOfStock > 0 ? 'text-red-500' : 'text-gray-800'}`}>
              {outOfStock}
            </span>
            <span className="text-xs text-gray-450">មុខ</span>
          </div>
        </div>

        {/* Low Stock alerts */}
        <div className="bg-white p-4.5 rounded-2xl border border-gray-100 shadow-sm flex flex-col justify-between">
          <span className="text-gray-400 text-xs font-semibold uppercase tracking-wider block">ស្តុកទាប (Low Stock alert)</span>
          <div className="flex items-baseline gap-2 mt-2">
            <span className={`text-2xl font-black font-mono ${lowStock > 0 ? 'text-amber-500 animate-pulse' : 'text-gray-800'}`}>
              {lowStock}
            </span>
            <span className="text-xs text-gray-450">មុខ</span>
          </div>
        </div>

        {/* Asset values */}
        <div className="bg-white p-4.5 rounded-2xl border border-gray-100 shadow-sm flex flex-col justify-between">
          <span className="text-gray-400 text-xs font-semibold uppercase tracking-wider block">តម្លៃទ្រព្យស្តុកសរុប (Total Assets)</span>
          <div className="mt-2 font-mono">
            <span className="text-xl font-black text-emerald-600">${totalStockAsset.toFixed(2)}</span>
            <div className="text-[10px] text-gray-400 leading-tight">តម្លៃដើម (Cost)：${totalStockCost.toFixed(2)}</div>
          </div>
        </div>
      </div>

      {/* Database control row */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4.5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        
        {/* Search controls */}
        <div className="flex flex-col sm:flex-row gap-3 flex-1 max-w-2xl">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-gray-400" />
            <input
              type="text"
              id="search-inventory-input"
              placeholder="ស្វែងរកឈ្មោះទំនិញ ឬ បាកូដ... (Search name or barcode...)"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-gray-200 focus:border-blue-500 outline-none rounded-xl text-xs font-semibold text-gray-700 transition-colors"
            />
          </div>

          <div className="relative">
            <select
              id="filter-inventory-category"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="appearance-none pl-4 pr-10 py-2.5 bg-slate-50 border border-gray-200 outline-none rounded-xl text-xs font-bold text-gray-600 focus:border-blue-500 cursor-pointer min-w-[150px]"
            >
              {INITIAL_CATEGORIES.map(cat => (
                <option key={cat.id} value={cat.id}>{cat.nameKh} ({cat.nameEn})</option>
              ))}
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
          </div>
        </div>

        {/* Action Button */}
        <div>
          <button
            id="add-product-trigger-btn"
            onClick={handleOpenAddModal}
            className="w-full sm:w-auto px-5 py-3 text-xs font-extrabold text-white bg-blue-600 hover:bg-blue-700 active:bg-blue-800 rounded-xl shadow-md shadow-blue-100 flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>បន្ថែមទំនិញថ្មី (Add Product)</span>
          </button>
        </div>
      </div>

      {/* Product List Table Card */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-gray-100 text-gray-500 text-[10px] font-bold uppercase tracking-wider">
                <th className="py-4 px-5">ពណ៌ / Color</th>
                <th className="py-4 px-3">ឈ្មោះទំនិញ / Name</th>
                <th className="py-4 px-3 font-mono">បាកូដ / Barcode</th>
                <th className="py-4 px-3">ក្រុម / Category</th>
                <th className="py-4 px-3 text-right">តម្លៃដើម / Cost</th>
                <th className="py-4 px-3 text-right">តម្លៃលក់ / Price</th>
                <th className="py-4 px-3 text-center">ស្តុក / Stock</th>
                <th className="py-4 px-5 text-right">គ្រប់គ្រង / Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50 text-xs">
              {filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-gray-400 font-medium">
                    មិនមានទំនិញនៅក្នុងតារាងឡើយ
                  </td>
                </tr>
              ) : (
                filteredProducts.map(p => {
                  const isLow = p.stock <= p.minStockAlert;
                  const catDetails = INITIAL_CATEGORIES.find(c => c.id === p.category);

                  return (
                    <tr key={p.id} className="hover:bg-slate-50/50 transition-colors">
                      {/* Visual Category Color */}
                      <td className="py-3 px-5">
                        <div className="flex items-center gap-2">
                          <span 
                            className="w-4 h-4 rounded-full border shadow-inner block" 
                            style={{ backgroundColor: p.color || '#cbd5e1' }}
                          />
                          <span className="text-[10px] text-gray-400 font-mono">#{p.id.slice(-4)}</span>
                        </div>
                      </td>

                      {/* Names */}
                      <td className="py-3 px-3 max-w-[200px]">
                        <p className="font-bold text-gray-800 line-clamp-1">{p.nameKh}</p>
                        <p className="text-[10px] text-gray-400 italic font-mono truncate">{p.nameEn}</p>
                      </td>

                      {/* Barcode */}
                      <td className="py-3 px-3 font-mono text-[11px] text-gray-600 font-semibold">{p.barcode}</td>

                      {/* Category field */}
                      <td className="py-3 px-3">
                        <span className="bg-slate-100 text-gray-600 font-medium px-2 py-1 rounded text-[10px]">
                          {catDetails ? catDetails.nameKh : p.category}
                        </span>
                      </td>

                      {/* Cost */}
                      <td className="py-3 px-3 text-right font-mono text-gray-600">${p.costUsd.toFixed(2)}</td>

                      {/* Price */}
                      <td className="py-3 px-3 text-right font-mono font-bold text-blue-600">${p.priceUsd.toFixed(2)}</td>

                      {/* Stock count and Alert */}
                      <td className="py-3 px-3 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          <span className={`font-mono text-xs font-bold px-2 py-0.5 rounded ${
                            p.stock === 0 
                              ? 'bg-red-100 text-red-700' 
                              : isLow 
                              ? 'bg-amber-100 text-amber-800 animate-pulse' 
                              : 'bg-emerald-100 text-emerald-800'
                          }`}>
                            {p.stock}
                          </span>
                          {isLow && p.stock > 0 && <AlertTriangle className="w-3.5 h-3.5 text-amber-500" title="ស្តុកទាប" />}
                        </div>
                      </td>

                      {/* Actions */}
                      <td className="py-3 px-5 text-right">
                        <div className="flex justify-end gap-1 px-1">
                          <button
                            id={`edit-product-${p.id}`}
                            onClick={() => handleOpenEditModal(p)}
                            className="p-1.5 text-blue-500 hover:bg-blue-50 hover:text-blue-600 rounded-lg transition-colors cursor-pointer"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            id={`delete-product-${p.id}`}
                            onClick={() => handleDeleteProduct(p.id, p.nameKh)}
                            className="p-1.5 text-red-400 hover:bg-red-50 hover:text-red-500 rounded-lg transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* POPUP MODAL FOR ADD/EDIT */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl w-full max-w-xl shadow-2xl overflow-hidden animate-fade-in">
            {/* Header */}
            <div className="px-6 py-4 border-b border-gray-100 bg-gray-50 flex justify-between items-center">
              <h3 className="font-bold text-gray-800 text-sm">
                {editingProduct ? 'កែសម្រួលព័ត៌មានទំនិញ' : 'បន្ថែមទំនិញថ្មីចូលស្តុក'}
              </h3>
              <button 
                onClick={() => setIsModalOpen(false)} 
                className="text-gray-400 hover:text-gray-600 cursor-pointer font-bold text-lg"
              >
                ✕
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSaveProduct} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                {/* Khmer Name */}
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-gray-400 uppercase">ឈ្មោះខ្មែរ (Khmer Name) <span className="text-red-500">*</span></label>
                  <input
                    type="text"
                    id="input-name-kh"
                    value={formData.nameKh}
                    onChange={(e) => setFormData({ ...formData, nameKh: e.target.value })}
                    placeholder="ឧ. កាហ្វេទឹកដោះគោទឹកកក"
                    className="w-full px-3.5 py-2.5 border border-gray-200 outline-none rounded-xl text-xs font-semibold focus:border-blue-500 focus:ring-1 focus:ring-blue-100 transition-all font-sans"
                    required
                  />
                </div>

                {/* English Name */}
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-gray-400 uppercase">ឈ្មោះឡាតាំង (English Name) <span className="text-red-500">*</span></label>
                  <input
                    type="text"
                    id="input-name-en"
                    value={formData.nameEn}
                    onChange={(e) => setFormData({ ...formData, nameEn: e.target.value })}
                    placeholder="e.g. Traditional Iced Milk Coffee"
                    className="w-full px-3.5 py-2.5 border border-gray-200 outline-none rounded-xl text-xs font-semibold focus:border-blue-500 focus:ring-1 focus:ring-blue-100 transition-all font-mono"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                {/* Barcode */}
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-gray-400 uppercase">លេខបាកូដ (Barcode #) <span className="text-red-500">*</span></label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      id="input-barcode"
                      value={formData.barcode}
                      onChange={(e) => setFormData({ ...formData, barcode: e.target.value })}
                      className="w-full px-3.5 py-2.5 border border-gray-200 outline-none rounded-xl text-xs font-bold font-mono focus:border-blue-500 transition-all"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, barcode: Math.floor(100000000000 + Math.random() * 900000000000).toString() })}
                      className="px-3 bg-gray-100 hover:bg-gray-200 text-gray-650 rounded-xl text-[10px] font-bold transition-all cursor-pointer whitespace-nowrap"
                      title="បង្កើតបាកូដដោយស្វ័យប្រវត្តិ"
                    >
                      <Sparkles className="w-3.5 h-3.5 inline mr-1 text-purple-600" /> Auto
                    </button>
                  </div>
                </div>

                {/* Category selectors */}
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-gray-400 uppercase">ក្រុមទំនិញ (Category)</label>
                  <select
                    id="input-product-category"
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-3.5 py-2.5 border border-gray-200 outline-none rounded-xl text-xs font-bold text-gray-600 focus:border-blue-500 cursor-pointer"
                  >
                    {INITIAL_CATEGORIES.filter(c => c.id !== 'all').map(cat => (
                      <option key={cat.id} value={cat.id}>{cat.nameKh} ({cat.nameEn})</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                {/* Supplier Cost */}
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-gray-400 uppercase">តម្លៃដើម (Cost USD $) <span className="text-red-500">*</span></label>
                  <input
                    type="number"
                    id="input-cost"
                    step="0.01"
                    min="0"
                    value={formData.costUsd || ''}
                    onChange={(e) => setFormData({ ...formData, costUsd: Number(e.target.value) })}
                    className="w-full px-3.5 py-2.5 border border-gray-200 outline-none rounded-xl text-xs font-bold font-mono focus:border-blue-500 transition-all"
                    required
                  />
                </div>

                {/* Selling Price */}
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-gray-400 uppercase">តម្លៃលក់ (Price USD $) <span className="text-red-500">*</span></label>
                  <input
                    type="number"
                    id="input-price"
                    step="0.01"
                    min="0"
                    value={formData.priceUsd || ''}
                    onChange={(e) => setFormData({ ...formData, priceUsd: Number(e.target.value) })}
                    className="w-full px-3.5 py-2.5 border border-gray-200 outline-none rounded-xl text-xs font-bold font-mono focus:border-blue-500 transition-all"
                    required
                  />
                </div>

                {/* Initial stock */}
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-gray-400 uppercase">ស្តុកដំបូង (Initial Stock) <span className="text-red-500">*</span></label>
                  <input
                    type="number"
                    id="input-stock"
                    min="0"
                    value={formData.stock || ''}
                    onChange={(e) => setFormData({ ...formData, stock: Number(e.target.value) })}
                    className="w-full px-3.5 py-2.5 border border-gray-200 outline-none rounded-xl text-xs font-bold font-mono focus:border-blue-500 transition-all"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                {/* Minimum stock threshold */}
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-gray-400 uppercase">ស្តុកទាបបំផុតត្រូវលោតដំណឹង (Min Alert)</label>
                  <input
                    type="number"
                    id="input-min-alert"
                    min="0"
                    value={formData.minStockAlert || ''}
                    onChange={(e) => setFormData({ ...formData, minStockAlert: Number(e.target.value) })}
                    className="w-full px-3.5 py-2.5 border border-gray-200 outline-none rounded-xl text-xs font-bold font-mono focus:border-blue-500 transition-all"
                  />
                </div>

                {/* Color preview selection */}
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-gray-400 uppercase">ពណ៌តំណាងទំនិញ (Color Accent)</label>
                  <div className="flex gap-2.5 items-center">
                    <input
                      type="color"
                      id="input-color-picker"
                      value={formData.color}
                      onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                      className="w-10 h-10 border-0 p-0 rounded-lg cursor-pointer shrink-0"
                    />
                    <input
                      type="text"
                      id="input-color-hex"
                      value={formData.color}
                      onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-200 outline-none rounded-xl text-xs font-semibold font-mono"
                    />
                  </div>
                </div>
              </div>

              {/* Action row */}
              <div className="flex gap-3 pt-4 border-t border-gray-100 bg-gray-50 -mx-6 -mb-6 p-6">
                <button
                  type="submit"
                  id="save-product-btn"
                  className="flex-1 py-3 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 active:bg-blue-800 rounded-xl shadow-md shadow-blue-100 transition-colors cursor-pointer"
                >
                  រក្សាទុកព័ត៌មាន (Save & Register)
                </button>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-6 py-3 border border-gray-200 hover:bg-gray-50 text-gray-600 text-xs font-semibold rounded-xl transition-colors cursor-pointer"
                >
                  បោះបង់ (Cancel)
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}
