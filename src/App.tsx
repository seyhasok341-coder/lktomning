/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  ShoppingCart, 
  Package, 
  BarChart3, 
  Settings as SettingsIcon, 
  Store, 
  Info,
  DollarSign,
  AlertCircle
} from 'lucide-react';

import { Product, CartItem, Sale, ShopSettings } from './types';
import { INITIAL_PRODUCTS, DEFAULT_SETTINGS } from './data';

import POSView from './components/POSView';
import InventoryView from './components/InventoryView';
import ReportsView from './components/ReportsView';
import SettingsView from './components/SettingsView';
import CashierPanel from './components/CashierPanel';
import ReceiptModal from './components/ReceiptModal';

// Seed initial historic sales to populate graphics beautifully on first visit
const getMockHistoricalSales = (rate: number): Sale[] => {
  const dates = [
    new Date(Date.now() - 4 * 24 * 3600 * 1000), // 4 days ago
    new Date(Date.now() - 3 * 24 * 3600 * 1000), // 3 days ago
    new Date(Date.now() - 2 * 24 * 3600 * 1000), // 2 days ago
    new Date(Date.now() - 1 * 24 * 3600 * 1000), // 1 day ago
    new Date(Date.now() - 4 * 3600 * 1000),      // Today morning
  ];

  return [
    {
      id: 'sale-mock-1',
      invoiceNumber: 'INV-302145',
      date: dates[0].toISOString(),
      items: [
        { productId: 'prod-001', nameKh: 'កាហ្វេទឹកដោះគោទឹកកក (ប្រចាំហាង)', nameEn: 'Traditional Khmer Iced Milk Coffee', priceUsd: 1.50, quantity: 2, discountPercent: 0, totalUsd: 3.00 },
        { productId: 'prod-005', nameKh: 'ទឹកសុទ្ធ វីតាល់ (Vital) 500ml', nameEn: 'Vital Mineral Water 500ml', priceUsd: 0.35, quantity: 2, discountPercent: 0, totalUsd: 0.70 }
      ],
      subtotalUsd: 3.70,
      discountPercent: 0,
      discountAmountUsd: 0,
      taxAmountUsd: 0,
      totalUsd: 3.70,
      totalKhr: Math.round(3.70 * rate),
      receivedUsd: 5.00,
      receivedKhr: 0,
      changeUsd: 1.30,
      changeKhr: Math.round(1.30 * rate),
      paymentMethod: 'cash',
      exchangeRate: rate
    },
    {
      id: 'sale-mock-2',
      invoiceNumber: 'INV-401562',
      date: dates[1].toISOString(),
      items: [
        { productId: 'prod-011', nameKh: 'អង្ករផ្ការំដួលប្រណីត ៥គីឡូក្រាម', nameEn: 'Premium Jasmine Phka Rumduol Rice 5kg', priceUsd: 6.50, quantity: 1, discountPercent: 0, totalUsd: 6.50 },
        { productId: 'prod-012', nameKh: 'ប្រេងឆា កុក (Cook Cooking Oil) ១លីត្រ', nameEn: 'Cook Vegetable Cooking Oil 1L', priceUsd: 1.85, quantity: 1, discountPercent: 0, totalUsd: 1.85 }
      ],
      subtotalUsd: 8.35,
      discountPercent: 5,
      discountAmountUsd: 0.42,
      taxAmountUsd: 0,
      totalUsd: 7.93,
      totalKhr: Math.round(7.93 * rate),
      receivedUsd: 10.00,
      receivedKhr: 0,
      changeUsd: 2.07,
      changeKhr: Math.round(2.07 * rate),
      paymentMethod: 'aba_pay',
      exchangeRate: rate
    },
    {
      id: 'sale-mock-3',
      invoiceNumber: 'INV-110482',
      date: dates[2].toISOString(),
      items: [
        { productId: 'prod-006', nameKh: 'កូកាកូឡា (Coca-Cola) កំប៉ុង', nameEn: 'Coca-Cola 330ml Can', priceUsd: 0.60, quantity: 4, discountPercent: 0, totalUsd: 2.40 },
        { productId: 'prod-007', nameKh: 'ស្រាបៀរ អង្គរ (Angkor Beer) កំប៉ុង', nameEn: 'Angkor Beer Can 330ml', priceUsd: 0.85, quantity: 3, discountPercent: 0, totalUsd: 2.55 }
      ],
      subtotalUsd: 4.95,
      discountPercent: 0,
      discountAmountUsd: 0,
      taxAmountUsd: 0,
      totalUsd: 4.95,
      totalKhr: Math.round(4.95 * rate),
      receivedUsd: 5.00,
      receivedKhr: 0,
      changeUsd: 0.05,
      changeKhr: Math.round(0.05 * rate),
      paymentMethod: 'cash',
      exchangeRate: rate
    },
    {
      id: 'sale-mock-4',
      invoiceNumber: 'INV-201584',
      date: dates[3].toISOString(),
      items: [
        { productId: 'prod-008', nameKh: 'សាំងវិចប៉ាតេសាច់ជ្រូក (នំប៉័ងប៉ាតេ)', nameEn: 'Khmer Num Pang Pate Sandwich', priceUsd: 1.50, quantity: 2, discountPercent: 10, totalUsd: 2.70 },
        { productId: 'prod-002', nameKh: 'តែបៃតងទឹកដោះគោទឹកកក', nameEn: 'Iced Green Tea Latte', priceUsd: 1.75, quantity: 1, discountPercent: 0, totalUsd: 1.75 }
      ],
      subtotalUsd: 4.45,
      discountPercent: 0,
      discountAmountUsd: 0,
      taxAmountUsd: 0,
      totalUsd: 4.45,
      totalKhr: Math.round(4.45 * rate),
      receivedUsd: 4.45,
      receivedKhr: 0,
      changeUsd: 0,
      changeKhr: 0,
      paymentMethod: 'aba_pay',
      exchangeRate: rate
    },
    {
      id: 'sale-mock-5',
      invoiceNumber: 'INV-550214',
      date: dates[4].toISOString(),
      items: [
        { productId: 'prod-001', nameKh: 'កាហ្វេទឹកដោះគោទឹកកក (ប្រចាំហាង)', nameEn: 'Traditional Khmer Iced Milk Coffee', priceUsd: 1.50, quantity: 3, discountPercent: 0, totalUsd: 4.50 },
        { productId: 'prod-009', nameKh: 'ដំឡូងបារាំងបំពង Lays រសជាតិដើម', nameEn: 'Lays Potato Chips Classic 50g', priceUsd: 1.00, quantity: 2, discountPercent: 0, totalUsd: 2.00 }
      ],
      subtotalUsd: 6.50,
      discountPercent: 0,
      discountAmountUsd: 0,
      taxAmountUsd: 0,
      totalUsd: 6.50,
      totalKhr: Math.round(6.50 * rate),
      receivedUsd: 10.00,
      receivedKhr: 0,
      changeUsd: 3.50,
      changeKhr: Math.round(3.50 * rate),
      paymentMethod: 'cash',
      exchangeRate: rate
    }
  ];
};

export default function App() {
  const [activeTab, setActiveTab] = useState<'pos' | 'inventory' | 'reports' | 'settings'>('pos');

  // Coordinated localized Storage state lazy initializers
  const [settings, setSettings] = useState<ShopSettings>(() => {
    const stored = localStorage.getItem('khmer_pos_settings');
    return stored ? JSON.parse(stored) : DEFAULT_SETTINGS;
  });

  const [products, setProducts] = useState<Product[]>(() => {
    const stored = localStorage.getItem('khmer_pos_products');
    return stored ? JSON.parse(stored) : INITIAL_PRODUCTS;
  });

  const [salesHistory, setSalesHistory] = useState<Sale[]>(() => {
    const stored = localStorage.getItem('khmer_pos_sales_history');
    if (stored) return JSON.parse(stored);
    
    // Fallback: seed mockup historical transactions so dashboard stats aren't empty initially.
    const initialRate = DEFAULT_SETTINGS.exchangeRate;
    return getMockHistoricalSales(initialRate);
  });

  const [cart, setCart] = useState<CartItem[]>([]);
  const [globalDiscountPercent, setGlobalDiscountPercent] = useState<number>(0);
  
  // Modals Visibility
  const [isCashierModalOpen, setIsCashierModalOpen] = useState<boolean>(false);
  const [activeReceipt, setActiveReceipt] = useState<Sale | null>(null);

  // Sync to LocalStorage on updates
  useEffect(() => {
    localStorage.setItem('khmer_pos_settings', JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    localStorage.setItem('khmer_pos_products', JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem('khmer_pos_sales_history', JSON.stringify(salesHistory));
  }, [salesHistory]);

  // Handle transaction confirmation
  const handleCompleteSaleSubmit = (completedSale: Sale) => {
    // 1. Subtract sold inventory stock quantities
    setProducts(prevProducts => {
      return prevProducts.map(prod => {
        const soldItem = completedSale.items.find(item => item.productId === prod.id);
        if (soldItem) {
          return {
            ...prod,
            stock: Math.max(0, prod.stock - soldItem.quantity),
          };
        }
        return prod;
      });
    });

    // 2. Append sale record to salesHistory (top of list)
    setSalesHistory(prevHistory => [completedSale, ...prevHistory]);

    // 3. Clear cart
    setCart([]);
    setGlobalDiscountPercent(0);

    // 4. Close payment drawer and open receipt receipt drawer
    setIsCashierModalOpen(false);
    setActiveReceipt(completedSale);
  };

  // Find products that are beneath minimum alert
  const lowStockNotificationCount = products.filter(p => p.stock <= p.minStockAlert).length;

  return (
    <div className="flex flex-col h-screen bg-slate-100 font-sans text-gray-800 antialiased overflow-hidden md:flex-row max-w-[100vw]">
      
      {/* LEFT SIDEBAR NAVIGATION: Perfect Desktop layout, hides on print receipt */}
      <aside className="w-full shrink-0 md:w-64 bg-slate-900 text-slate-100 flex flex-col justify-between border-r border-slate-950 no-print md:h-full">
        
        {/* Brand Header */}
        <div className="p-5 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-lg shadow-blue-900/50">
              <Store className="w-5.5 h-5.5" />
            </div>
            <div>
              <h1 className="text-sm font-bold tracking-tight text-white font-sans truncate pr-1 max-w-[150px]">{settings.shopNameKh}</h1>
              <span className="text-[10px] text-slate-400 font-medium block truncate max-w-[150px]">{settings.shopNameEn}</span>
            </div>
          </div>
        </div>

        {/* Navigation Tabs List */}
        <nav className="flex-1 px-3.5 py-4 space-y-1.5 overflow-y-auto flex flex-row md:flex-col gap-1 md:gap-0">
          {/* 1. POS Terminal */}
          <button
            id="tab-nav-pos"
            onClick={() => setActiveTab('pos')}
            className={`flex-1 md:flex-none flex items-center justify-center md:justify-start gap-3 px-4 py-3 text-xs font-bold rounded-xl cursor-pointer transition-all ${
              activeTab === 'pos'
                ? 'bg-blue-600 text-white shadow-md shadow-blue-900/40 font-extrabold'
                : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
            }`}
          >
            <ShoppingCart className="w-4.5 h-4.5 shrink-0" />
            <span className="hidden md:inline">ទំព័រលក់ (POS)</span>
          </button>

          {/* 2. Stock inventory */}
          <button
            id="tab-nav-inventory"
            onClick={() => setActiveTab('inventory')}
            className={`flex-1 md:flex-none flex items-center justify-center md:justify-start gap-3 px-4 py-3 text-xs font-bold rounded-xl cursor-pointer transition-all relative ${
              activeTab === 'inventory'
                ? 'bg-blue-600 text-white shadow-md shadow-blue-900/40 font-extrabold'
                : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
            }`}
          >
            <Package className="w-4.5 h-4.5 shrink-0" />
            <span className="hidden md:inline">គ្រប់គ្រងស្តុក (Stock)</span>
            {lowStockNotificationCount > 0 && (
              <span className="absolute right-3.5 top-1/2 -translate-y-1/2 bg-amber-500 text-slate-950 px-2 py-0.5 rounded-full text-[9px] font-extrabold font-mono hidden md:inline-block animate-pulse">
                {lowStockNotificationCount}
              </span>
            )}
          </button>

          {/* 3. Sales statistics */}
          <button
            id="tab-nav-reports"
            onClick={() => setActiveTab('reports')}
            className={`flex-1 md:flex-none flex items-center justify-center md:justify-start gap-3 px-4 py-3 text-xs font-bold rounded-xl cursor-pointer transition-all ${
              activeTab === 'reports'
                ? 'bg-blue-600 text-white shadow-md shadow-blue-900/40 font-extrabold'
                : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
            }`}
          >
            <BarChart3 className="w-4.5 h-4.5 shrink-0" />
            <span className="hidden md:inline">របាយការណ៍លក់ (Reports)</span>
          </button>

          {/* 4. Settings console */}
          <button
            id="tab-nav-settings"
            onClick={() => setActiveTab('settings')}
            className={`flex-1 md:flex-none flex items-center justify-center md:justify-start gap-3 px-4 py-3 text-xs font-bold rounded-xl cursor-pointer transition-all ${
              activeTab === 'settings'
                ? 'bg-blue-600 text-white shadow-md shadow-blue-900/40 font-extrabold'
                : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
            }`}
          >
            <SettingsIcon className="w-4.5 h-4.5 shrink-0" />
            <span className="hidden md:inline">ការកំណត់ប្រព័ន្ធ (Settings)</span>
          </button>
        </nav>

        {/* Footer info block */}
        <div className="p-4 border-t border-slate-800/80 hidden md:block bg-slate-950/20 text-[10px] text-slate-500">
          <div className="flex items-center gap-2 mb-1.5 text-slate-400">
            <Info className="w-3.5 h-3.5" />
            <span className="font-semibold uppercase tracking-wider">ព័ត៌មានប្រព័ន្ធ</span>
          </div>
          <p className="leading-relaxed">រក្សាទុកទិន្នន័យប្រចាំការលក់ និងស្តុកដោយសុវត្ថិភាពខ្ពស់។ អត្រាប្តូរប្រាក់៖ 1$ = {settings.exchangeRate.toLocaleString()}៛</p>
        </div>

      </aside>

      {/* MAIN VIEWPORT STAGE */}
      <main className="flex-1 flex flex-col overflow-hidden max-h-screen">
        
        {/* Header Section from Professional Polish Design */}
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 flex-shrink-0 shadow-sm z-10 no-print">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center text-white shadow-lg shadow-blue-600/30">
              <Store className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-sm md:text-base font-bold text-slate-850 leading-tight">
                {activeTab === 'pos' && 'ប្រព័ន្ធលក់ទំនិញសរុប (POS Terminal)'}
                {activeTab === 'inventory' && 'ការគ្រប់គ្រងបញ្ជីសារពើភ័ណ្ឌទំនិញ (Inventory)'}
                {activeTab === 'reports' && 'របាយការណ៍លក់ និងស្ថិតិហិរញ្ញវត្ថុ (Reports)'}
                {activeTab === 'settings' && 'ការកំណត់ប្រព័ន្ធ និងទិន្នន័យ (Settings)'}
              </h1>
              <p className="text-[10px] text-slate-405 font-bold uppercase tracking-wider font-mono">
                {settings.shopNameEn || 'Smart POS System v2.4'}
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-6">
            <div className="text-right hidden sm:block">
              <p className="text-xs font-semibold text-slate-700">អ្នកលក់៖ {settings.cashierName || 'សុខ ហេង'}</p>
              <p className="text-[10px] text-slate-400">វេនការងារ • {new Date().toLocaleTimeString('km-KH', { hour: '2-digit', minute: '2-digit' })}</p>
            </div>
            <div className="w-9 h-9 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center font-bold text-blue-600 text-[11px] shadow-sm">
              {(settings.cashierName || 'សុខ ហេង').substring(0, 2)}
            </div>
          </div>
        </header>

        {/* Dynamic renders based on active tab view */}
        <div className="flex-grow flex flex-col overflow-hidden bg-slate-50">
          {activeTab === 'pos' && (
            <POSView
              products={products}
              settings={settings}
              cart={cart}
              setCart={setCart}
              globalDiscountPercent={globalDiscountPercent}
              setGlobalDiscountPercent={setGlobalDiscountPercent}
              onInitiateCheckout={() => setIsCashierModalOpen(true)}
            />
          )}

          {activeTab === 'inventory' && (
            <InventoryView
              products={products}
              setProducts={setProducts}
            />
          )}

          {activeTab === 'reports' && (
            <ReportsView
              salesHistory={salesHistory}
              settings={settings}
              onPreviewReceipt={(sale) => setActiveReceipt(sale)}
            />
          )}

          {activeTab === 'settings' && (
            <SettingsView
              settings={settings}
              setSettings={setSettings}
              products={products}
              setProducts={setProducts}
              salesHistory={salesHistory}
              setSalesHistory={setSalesHistory}
            />
          )}
        </div>

        {/* Bottom Action Bar Footer */}
        <footer className="h-12 bg-slate-800 px-6 flex items-center justify-between text-white text-[11px] flex-shrink-0 no-print">
          <div className="flex gap-6">
            <span className="flex items-center gap-2 font-medium">
              <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
              ប្រព័ន្ធកំពុងដំណើរការ (POS Terminal Active)
            </span>
            <span className="text-slate-500">|</span>
            <span className="text-slate-350">ម៉ាស៊ីនបោះពុម្ព៖ ភ្ជាប់តាម USB</span>
          </div>
          <div className="flex gap-4">
            <button onClick={() => setActiveTab('reports')} className="hover:text-blue-400 transition-colors uppercase font-semibold text-[10px] tracking-wider cursor-pointer">កំណត់ត្រាលក់</button>
            <button onClick={() => setActiveTab('inventory')} className="hover:text-blue-400 transition-colors uppercase font-semibold text-[10px] tracking-wider cursor-pointer">សារពើភ័ណ្ឌ</button>
            <button onClick={() => setActiveTab('settings')} className="hover:text-red-400 transition-colors uppercase font-semibold text-[10px] tracking-wider text-slate-300 cursor-pointer">ការកំណត់</button>
          </div>
        </footer>

      </main>

      {/* CORE ACTIVE OVERLAY PANELS */}
      
      {/* 1. Cashier Drawer checkout Modal */}
      {isCashierModalOpen && (
        <CashierPanel
          cart={cart}
          settings={settings}
          globalDiscountPercent={globalDiscountPercent}
          onCompleteSale={handleCompleteSaleSubmit}
          onClose={() => setIsCashierModalOpen(false)}
        />
      )}

      {/* 2. Printable Thermal Receipt Modal */}
      {activeReceipt && (
        <ReceiptModal
          sale={activeReceipt}
          settings={settings}
          onClose={() => setActiveReceipt(null)}
        />
      )}

    </div>
  );
}
