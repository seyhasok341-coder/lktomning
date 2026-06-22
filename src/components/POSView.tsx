/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { Search, ShoppingCart, Trash2, Plus, Minus, Tag, Zap, AlertTriangle } from 'lucide-react';
import { Product, CartItem, Category, ShopSettings } from '../types';
import { INITIAL_CATEGORIES } from '../data';

interface POSViewProps {
  products: Product[];
  settings: ShopSettings;
  cart: CartItem[];
  setCart: React.Dispatch<React.SetStateAction<CartItem[]>>;
  globalDiscountPercent: number;
  setGlobalDiscountPercent: (val: number) => void;
  onInitiateCheckout: () => void;
}

export default function POSView({
  products,
  settings,
  cart,
  setCart,
  globalDiscountPercent,
  setGlobalDiscountPercent,
  onInitiateCheckout,
}: POSViewProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [barcodeInput, setBarcodeInput] = useState<string>('');
  const [barcodeNotification, setBarcodeNotification] = useState<string | null>(null);

  const barcodeInputRef = useRef<HTMLInputElement>(null);

  // Filter products by search and category
  const filteredProducts = products.filter(p => {
    const matchesCategory = selectedCategory === 'all' || p.category === selectedCategory;
    const searchLower = searchQuery.toLowerCase();
    const matchesSearch = 
      p.nameKh.toLowerCase().includes(searchLower) ||
      p.nameEn.toLowerCase().includes(searchLower) ||
      p.barcode.includes(searchLower);
    return matchesCategory && matchesSearch;
  });

  // Handle adding product to cart
  const handleAddProduct = (product: Product, qty = 1) => {
    if (product.stock <= 0) {
      alert(`សោកស្តាយ! ទំនិញ "${product.nameKh}" គឺអស់ពីស្តុកហើយ! (Product is out of stock)`);
      return;
    }

    setCart(prev => {
      const existing = prev.find(item => item.product.id === product.id);
      if (existing) {
        const nextQty = existing.quantity + qty;
        if (nextQty > product.stock) {
          alert(`មិនអាចបន្ថែមបានទៀតទេ! ស្តុកសល់ត្រឹមតែ ${product.stock} ប៉ុណ្ណោះ។ (Requested quantity exceeds available stock)`);
          return prev;
        }
        return prev.map(item => 
          item.product.id === product.id ? { ...item, quantity: nextQty } : item
        );
      }
      return [...prev, { product, quantity: qty, discountPercent: 0 }];
    });
  };

  // Handle quantity changes
  const handleUpdateQty = (productId: string, newQty: number) => {
    const product = products.find(p => p.id === productId);
    if (!product) return;

    if (newQty <= 0) {
      setCart(prev => prev.filter(item => item.product.id !== productId));
      return;
    }

    if (newQty > product.stock) {
      alert(`មិនអាចបន្ថែមបានទៀតទេ! ស្តុកសល់ត្រឹមតែ ${product.stock} ប៉ុណ្ណោះ។`);
      return;
    }

    setCart(prev => prev.map(item => 
      item.product.id === productId ? { ...item, quantity: newQty } : item
    ));
  };

  // Adjust specific item discount percentage
  const handleItemDiscount = (productId: string, discount: number) => {
    const validatedDiscount = Math.min(100, Math.max(0, discount));
    setCart(prev => prev.map(item => 
      item.product.id === productId ? { ...item, discountPercent: validatedDiscount } : item
    ));
  };

  const handleRemoveItem = (productId: string) => {
    setCart(prev => prev.filter(item => item.product.id !== productId));
  };

  const handleClearCart = () => {
    if (window.confirm('តើអ្នកពិតជាចង់សម្អាតកន្ត្រកទំនិញទាំងស្រុងមែនទេ? (Clear entire cart?)')) {
      setCart([]);
    }
  };

  // Handle simulated barcode scanning direct action
  const handleBarcodeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!barcodeInput.trim()) return;

    const matched = products.find(p => p.barcode === barcodeInput.trim());
    if (matched) {
      handleAddProduct(matched);
      setBarcodeNotification(`បានបន្ថែម៖ ${matched.nameKh}`);
      setBarcodeInput('');
      setTimeout(() => setBarcodeNotification(null), 3500);
    } else {
      setBarcodeNotification(`❌ រកមិនឃើញទំនិញដែលមានបាកូដ៖ ${barcodeInput}`);
      setBarcodeInput('');
      setTimeout(() => setBarcodeNotification(null), 4000);
    }

    barcodeInputRef.current?.focus();
  };

  // Total mathematics
  const cartSubtotal = cart.reduce((acc, item) => {
    const finalPrice = item.product.priceUsd * (1 - item.discountPercent / 100);
    return acc + finalPrice * item.quantity;
  }, 0);

  const cartGlobalDiscountAmount = cartSubtotal * (globalDiscountPercent / 100);
  const cartTotalUsd = cartSubtotal - cartGlobalDiscountAmount;
  const cartTotalKhr = Math.round(cartTotalUsd * settings.exchangeRate);

  return (
    <div className="flex flex-col flex-1 overflow-hidden md:flex-row bg-slate-100">
      
      {/* LEFT SECTION: Catalog & categories */}
      <div className="flex-1 flex flex-col p-4 md:p-6 overflow-hidden max-h-full">
        {/* Top search & barcode simulator bar */}
        <div className="flex flex-col gap-3 sm:flex-row mb-5">
          {/* Main search catalog */}
          <div className="flex-1 relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-gray-400" />
            <input
              type="text"
              id="search-catalog-input"
              placeholder="ស្វែងរកឈ្មោះទំនិញ ឬ បាកូដ... (Search name or barcode...)"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-white border border-gray-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-100 outline-none rounded-xl text-xs font-semibold text-gray-700 shadow-sm transition-all"
            />
          </div>

          {/* Barcode Simulator Quick Box */}
          <form onSubmit={handleBarcodeSubmit} className="relative sm:w-72 flex gap-1.5 pt-0">
            <div className="relative flex-1">
              <Zap className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-orange-500" />
              <input
                ref={barcodeInputRef}
                type="text"
                id="barcode-scanner-input"
                placeholder="ម៉ាស៊ីនស្កែនបាកូដ (Scan simulation)..."
                value={barcodeInput}
                onChange={(e) => setBarcodeInput(e.target.value)}
                className="w-full pl-9 pr-3 py-3 bg-white border border-gray-200 focus:border-orange-500 outline-none rounded-xl text-xs font-bold text-gray-800 shadow-sm placeholder:font-normal placeholder:text-gray-400 transition-colors"
              />
            </div>
            <button
              type="submit"
              id="sim-scan-btn"
              className="px-4 py-2 text-xs font-bold text-white bg-orange-500 hover:bg-orange-600 rounded-xl shadow-md shadow-orange-100 transition-colors cursor-pointer whitespace-nowrap"
            >
              ស្កែន (Scan)
            </button>
          </form>
        </div>

        {/* Barcode simulated notification toast */}
        {barcodeNotification && (
          <div className="mb-4 p-3 bg-slate-900 text-white rounded-xl text-xs font-bold flex items-center justify-between shadow-lg animate-fade-in">
            <span>{barcodeNotification}</span>
            <button onClick={() => setBarcodeNotification(null)} className="text-gray-400 hover:text-white cursor-pointer px-1">✕</button>
          </div>
        )}

        {/* Categories Tabs Scrollable Row from Professional Polish design template */}
        <div className="flex gap-3 mb-4 overflow-x-auto pb-2 scrollbar-thin">
          {INITIAL_CATEGORIES.map(cat => {
            const isActive = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                id={`cat-tab-${cat.id}`}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-6 py-2.5 text-xs font-semibold rounded-full whitespace-nowrap transition-all border cursor-pointer ${
                  isActive
                    ? 'bg-blue-600 border-blue-600 text-white shadow-md shadow-blue-100/50'
                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                <span>{cat.nameKh}</span>
                <span className="text-[10px] ml-1.5 opacity-70 font-mono font-normal">({cat.nameEn})</span>
              </button>
            );
          })}
        </div>

        {/* Products Grid */}
        <div className="flex-1 overflow-y-auto pr-1">
          {filteredProducts.length === 0 ? (
            <div className="h-64 flex flex-col items-center justify-center bg-white border border-gray-200 border-dashed rounded-2xl text-center p-6 mt-2">
              <span className="text-3xl mb-2">📦</span>
              <p className="font-semibold text-gray-700">រកមិនឃើញទំនិញដែលស្វែងរកឡើយ</p>
              <p className="text-xs text-gray-400 mt-1">សាកល្បងវាយពាក្យផ្សេង ឬ បង្កើតទំនិញថ្មីនៅក្នុងផ្ទាំងស្តុក</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 pt-1">
              {filteredProducts.map(prod => {
                const isLowStock = prod.stock <= prod.minStockAlert;
                const isOutOfStock = prod.stock === 0;

                return (
                  <button
                    key={prod.id}
                    id={`product-card-${prod.id}`}
                    disabled={isOutOfStock}
                    onClick={() => handleAddProduct(prod)}
                    className={`bg-white border border-slate-200 rounded-xl p-3 flex flex-col justify-between text-left h-44 hover:border-blue-400 hover:shadow-md transition-all cursor-pointer group shadow-sm relative ${
                      isOutOfStock ? 'opacity-55 cursor-not-allowed border-red-105' : ''
                    }`}
                  >
                    {/* Top color tag / category */}
                    <div className="flex justify-between items-center w-full gap-2 mb-1.5">
                      <span 
                        className="w-3.5 h-3.5 rounded-full shrink-0 shadow-inner" 
                        style={{ backgroundColor: prod.color || '#94a3b8' }}
                      />
                      <span className="text-[9px] bg-slate-100 text-slate-500 font-mono font-medium px-2 py-0.5 rounded-md leading-none">
                        BC: {prod.barcode.slice(-5)}
                      </span>
                    </div>

                    {/* Middle titles */}
                    <div className="flex-1 flex flex-col justify-center">
                      <h4 className="font-bold text-slate-800 text-xs font-sans line-clamp-2 leading-snug group-hover:text-blue-600 transition-colors">{prod.nameKh}</h4>
                      <p className="text-[10px] text-slate-400 font-mono italic truncate mt-0.5">{prod.nameEn}</p>
                    </div>

                    {/* Bottom values */}
                    <div className="flex items-end justify-between border-t border-slate-100 pt-2.5 mt-2">
                      <div className="font-mono">
                        <span className="text-sm font-extrabold text-blue-600">${prod.priceUsd.toFixed(2)}</span>
                        <div className="text-[9px] text-emerald-600 font-semibold leading-none mt-0.5">
                          ~{(prod.priceUsd * settings.exchangeRate).toLocaleString('en-US')} ៛
                        </div>
                      </div>

                      {/* Stock count */}
                      <span className={`text-[9px] font-bold px-2 py-1 rounded-lg ${
                        isOutOfStock 
                          ? 'bg-red-100 text-red-700' 
                          : isLowStock 
                          ? 'bg-amber-100 text-amber-800 font-bold flex items-center gap-1 animate-pulse' 
                          : 'bg-slate-100 text-slate-700'
                      }`}>
                        {isOutOfStock ? 'អស់ស្តុក' : isLowStock ? (
                          <>
                            <AlertTriangle className="w-3 h-3" />
                            <span>សល់៖ {prod.stock}</span>
                          </>
                        ) : `សល់៖ ${prod.stock}`}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* RIGHT SECTION: Cart list / Summary conforming to Professional Polish sidebar */}
      <div className="w-full md:w-96 border-t md:border-t-0 md:border-l border-slate-200 bg-white flex flex-col justify-between max-h-[500px] md:max-h-full shadow-2xl z-20">
        {/* Cart Header styled like professional receipt */}
        <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
          <div>
            <h2 className="text-base font-bold text-slate-800">វិក្កយបត្របច្ចុប្បន្ន</h2>
            <p className="text-xs text-slate-400 font-mono">#INV-{new Date().toISOString().slice(0, 10).replace(/-/g, '')}-0042</p>
          </div>
          {cart.length > 0 && (
            <button
              id="clear-cart-btn"
              onClick={handleClearCart}
              className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
              title="សម្អាតកន្ត្រកទំនិញ"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Cart Item rows scrollable */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3.5">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-8 text-gray-400">
              <div className="w-16 h-16 rounded-full bg-slate-50 flex items-center justify-center mb-3">
                <ShoppingCart className="w-8 h-8 text-gray-300" />
              </div>
              <p className="font-semibold text-gray-600 text-xs">មិនទាន់មានទំនិញក្នុងកន្ត្រកទេ</p>
              <p className="text-[10px] text-gray-400 mt-1 max-w-[200px]">សូមចុចលើទំនិញនៅខាងឆ្វេង ឬស្កែនបាកូដដើម្បីបន្ថែម</p>
            </div>
          ) : (
            cart.map((item) => {
              const discountedPrice = item.product.priceUsd * (1 - item.discountPercent / 100);
              
              return (
                <div key={item.product.id} className="flex flex-col gap-2 p-3 bg-slate-50 rounded-xl relative group">
                  {/* Title & delete */}
                  <div className="flex justify-between items-start gap-2">
                    <div className="flex-1">
                      <p className="font-bold text-gray-800 text-xs leading-tight line-clamp-2">{item.product.nameKh}</p>
                      <p className="text-[10px] text-gray-400 font-mono italic mt-0.5">{item.product.nameEn}</p>
                    </div>
                    <button
                      onClick={() => handleRemoveItem(item.product.id)}
                      className="text-gray-400 hover:text-red-500 p-1 rounded-lg hover:bg-red-50 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Quantity and Price controllers */}
                  <div className="flex justify-between items-center mt-2.5 pt-2 border-t border-gray-100">
                    
                    {/* Item Math */}
                    <div className="font-mono">
                      <span className="text-xs font-extrabold text-gray-900">${discountedPrice.toFixed(2)}</span>
                      {item.discountPercent > 0 && (
                        <span className="text-[9px] line-through text-gray-400 ml-1.5">${item.product.priceUsd.toFixed(2)}</span>
                      )}
                      <div className="text-[9px] text-gray-400 leading-none mt-0.5">សរុប: ${(discountedPrice * item.quantity).toFixed(2)}</div>
                    </div>

                    {/* Plus/Minus triggers */}
                    <div className="flex items-center gap-1.5 bg-white p-1 rounded-lg border border-gray-200">
                      <button
                        onClick={() => handleUpdateQty(item.product.id, item.quantity - 1)}
                        className="p-1 rounded bg-slate-50 hover:bg-slate-100 text-gray-600 active:bg-slate-200 cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-6 text-center text-xs font-bold font-mono text-gray-800">{item.quantity}</span>
                      <button
                        onClick={() => handleAddProduct(item.product, 1)}
                        className="p-1 rounded bg-slate-50 hover:bg-slate-100 text-gray-600 active:bg-slate-200 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Specific item discount setting */}
                  <div className="flex justify-between items-center pt-1.5">
                    <span className="text-[10px] text-gray-400 font-semibold flex items-center gap-1">
                      <Tag className="w-3 h-3 text-red-400" /> បញ្ចុះតម្លៃទំនិញ (%) :
                    </span>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      placeholder="0"
                      value={item.discountPercent || ''}
                      onChange={(e) => handleItemDiscount(item.product.id, parseInt(e.target.value) || 0)}
                      className="w-12 text-center border border-gray-200 rounded p-0.5 font-mono text-[10px] font-bold text-red-600 outline-none focus:border-red-400"
                    />
                  </div>

                </div>
              );
            })
          )}
        </div>

        {/* Totals & checkout controls - Styled like professional invoice summary */}
        <div className="p-6 bg-slate-50 border-t border-slate-200 space-y-3.5 shrink-0">
          {/* Global Discount block */}
          <div className="flex items-center justify-between text-xs font-semibold text-slate-600">
            <span>បញ្ចុះតម្លៃរួម (%) (Global Discount):</span>
            <div className="flex items-center gap-1.5">
              <input
                type="number"
                id="global-discount-input"
                min="0"
                max="100"
                value={globalDiscountPercent || ''}
                onChange={(e) => setGlobalDiscountPercent(Math.min(100, Math.max(0, parseInt(e.target.value) || 0)))}
                className="w-14 text-center py-1 border border-slate-200 rounded-lg font-mono text-xs font-bold text-red-600 outline-none focus:border-red-400 bg-white"
                placeholder="0"
              />
              <span className="font-bold text-slate-500">%</span>
            </div>
          </div>

          <div className="space-y-2 border-t border-slate-200/60 pt-3">
            {/* Subtotal */}
            <div className="flex justify-between items-center text-xs text-slate-500">
              <span>សរុបបណ្តោះអាសន្ន (Subtotal):</span>
              <span className="font-mono font-medium">${cartSubtotal.toFixed(2)}</span>
            </div>

            {/* Final Payable values */}
            <div className="flex justify-between items-baseline text-slate-900">
              <span className="font-bold text-xs">សរុបរួម (Grand Total):</span>
              <span className="text-xl font-black font-mono text-blue-600">${cartTotalUsd.toFixed(2)}</span>
            </div>
            
            <div className="flex justify-between text-emerald-700 font-extrabold text-[11px] leading-tight pt-1">
              <span>សរុបជាលុយរៀល (KHR total):</span>
              <span className="font-mono">{cartTotalKhr.toLocaleString('en-US')} ៛</span>
            </div>
          </div>

          {/* Checkout trigger button */}
          <button
            id="checkout-trigger-btn"
            disabled={cart.length === 0}
            onClick={onInitiateCheckout}
            className={`w-full py-3.5 text-sm font-bold rounded-xl shadow-lg hover:shadow-blue-200/50 flex items-center justify-center gap-2 transition-all cursor-pointer hover:bg-blue-700 active:scale-[0.98] ${
              cart.length > 0
                ? 'bg-blue-600 text-white shadow-md shadow-blue-105'
                : 'bg-slate-200 text-slate-400 cursor-not-allowed shadow-none'
            }`}
          >
            <span>បង់ប្រាក់សាច់ប្រាក់ (Proceed to Pay)</span>
          </button>
        </div>

      </div>
    </div>
  );
}
