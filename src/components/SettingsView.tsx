/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { Save, RefreshCw, Upload, Download, Trash2, CheckCircle, Info } from 'lucide-react';
import { ShopSettings, Product, Sale } from '../types';
import { DEFAULT_SETTINGS, INITIAL_PRODUCTS } from '../data';

interface SettingsViewProps {
  settings: ShopSettings;
  setSettings: React.Dispatch<React.SetStateAction<ShopSettings>>;
  products: Product[];
  setProducts: React.Dispatch<React.SetStateAction<Product[]>>;
  salesHistory: Sale[];
  setSalesHistory: React.Dispatch<React.SetStateAction<Sale[]>>;
}

export default function SettingsView({
  settings,
  setSettings,
  products,
  setProducts,
  salesHistory,
  setSalesHistory,
}: SettingsViewProps) {
  const [exchangeRate, setExchangeRate] = useState<number>(settings.exchangeRate);
  const [shopNameKh, setShopNameKh] = useState<string>(settings.shopNameKh);
  const [shopNameEn, setShopNameEn] = useState<string>(settings.shopNameEn);
  const [address, setAddress] = useState<string>(settings.address);
  const [phone, setPhone] = useState<string>(settings.phone);
  const [receiptFooter, setReceiptFooter] = useState<string>(settings.receiptFooter);
  const [taxRatePercent, setTaxRatePercent] = useState<number>(settings.taxRatePercent);

  // Status logs
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Save changes
  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();

    setSettings({
      shopNameKh,
      shopNameEn,
      address,
      phone,
      exchangeRate: Number(exchangeRate),
      receiptFooter,
      taxRatePercent: Number(taxRatePercent),
    });

    triggerSuccessNotification('ការកំណត់ប្រព័ន្ធរបស់លោកអ្នក ត្រូវបានរក្សាទុកដោយជោគជ័យ!');
  };

  const triggerSuccessNotification = (msg: string) => {
    setSuccessMsg(msg);
    setTimeout(() => {
      setSuccessMsg(null);
    }, 4000);
  };

  // Reset database entirely to initial seeds
  const handleResetDatabase = () => {
    if (window.confirm('ព្រមាន៖ ការធ្វើបែបនេះនឹងលុបប្រវត្តិលក់ និងទំនិញថ្មីៗរបស់អ្នកទាំងអស់! តើអ្នកប្រាកដជាចង់កំណត់ឡើងវិញមែនទេ? (Reset entire DB to seeds?)')) {
      setProducts(INITIAL_PRODUCTS);
      setSalesHistory([]);
      setSettings(DEFAULT_SETTINGS);

      // Reset form controls
      setShopNameKh(DEFAULT_SETTINGS.shopNameKh);
      setShopNameEn(DEFAULT_SETTINGS.shopNameEn);
      setAddress(DEFAULT_SETTINGS.address);
      setPhone(DEFAULT_SETTINGS.phone);
      setExchangeRate(DEFAULT_SETTINGS.exchangeRate);
      setReceiptFooter(DEFAULT_SETTINGS.receiptFooter);
      setTaxRatePercent(DEFAULT_SETTINGS.taxRatePercent);

      triggerSuccessNotification('ប្រព័ន្ធទិន្នន័យត្រូវបានកំណត់ឡើងវិញដូចដើម! (Database reset successfully)');
    }
  };

  // Export current DB to JSON file description
  const handleExportDatabase = () => {
    const fullBackup = {
      backupDate: new Date().toISOString(),
      settings: {
        shopNameKh,
        shopNameEn,
        address,
        phone,
        exchangeRate,
        receiptFooter,
        taxRatePercent
      },
      products,
      salesHistory
    };

    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(fullBackup, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `khmer_sales_pos_backup_${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();

    triggerSuccessNotification('ការនាំចេញឯកសារបម្រុងទុក .json បានសម្រេចជោគជ័យ!');
  };

  // Import DB from uploaded file
  const decodeAndImportJson = (jsonText: string) => {
    try {
      const parsed = JSON.parse(jsonText);
      if (!parsed.products || !Array.isArray(parsed.products)) {
        alert('ឯកសារខុសទម្រង់! រកមិនឃើញបញ្ជីទំនិញផលិតផលឡើយ។ (Invalid JSON structure)');
        return;
      }

      setProducts(parsed.products);
      if (parsed.salesHistory && Array.isArray(parsed.salesHistory)) {
        setSalesHistory(parsed.salesHistory);
      }
      if (parsed.settings) {
        const s = parsed.settings;
        setSettings(s);
        setShopNameKh(s.shopNameKh || '');
        setShopNameEn(s.shopNameEn || '');
        setAddress(s.address || '');
        setPhone(s.phone || '');
        setExchangeRate(s.exchangeRate || 4100);
        setReceiptFooter(s.receiptFooter || '');
        setTaxRatePercent(s.taxRatePercent || 0);
      }

      triggerSuccessNotification('ការនាំចូលទិន្នន័យបម្រុងទុកបានជោគជ័យ! បញ្ជីទំនិញត្រូវបានធ្វើបច្ចុប្បន្នភាព។');
    } catch (err) {
      alert('មិនអាចអានឯកសារ .json បានឡើយ! សូមពិនិត្យមើលគុណភាពឯកសារប្រភពរបស់លោកអ្នកឡើងវិញ។');
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result) {
        decodeAndImportJson(event.target.result as string);
      }
    };
    reader.readAsText(file);
  };

  // Drag and Drop support
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          decodeAndImportJson(event.target.result as string);
        }
      };
      reader.readAsText(file);
    }
  };

  return (
    <div className="flex-1 overflow-y-auto p-4 md:p-6 bg-slate-50 space-y-6">
      
      {/* Dynamic Success dialog toast */}
      {successMsg && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl text-emerald-800 text-xs font-bold flex items-center gap-3 shadow-sm animate-fade-in">
          <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Side Column: Config inputs */}
        <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm lg:col-span-2 space-y-5">
          <div>
            <h3 className="text-sm font-bold text-gray-800">ការកំណត់ប្រវត្តិរូប និងរៀបចំវិក្កយបត្រ</h3>
            <p className="text-[11px] text-gray-400 mt-1">កែប្រែព័ត៌មានដែលត្រូវបង្ហាញនៅលើក្បាលសន្លឹកវិក្កយបត្របោះពុម្ព</p>
          </div>

          <form onSubmit={handleSaveSettings} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Khmer Shop Name */}
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-gray-400 uppercase">ឈ្មោះហាងភាសាខ្មែរ (Shop Name Khmer)</label>
                <input
                  type="text"
                  id="settings-shop-name-kh"
                  value={shopNameKh}
                  onChange={(e) => setShopNameKh(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-gray-200 outline-none rounded-xl text-xs font-bold text-gray-700 focus:border-blue-500 transition-colors"
                  required
                />
              </div>

              {/* English Shop Name */}
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-gray-400 uppercase">ឈ្មោះហាងឡាតាំង (Shop Name English)</label>
                <input
                  type="text"
                  id="settings-shop-name-en"
                  value={shopNameEn}
                  onChange={(e) => setShopNameEn(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-gray-200 outline-none rounded-xl text-xs font-bold text-gray-700 focus:border-blue-500 transition-colors"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Telephone */}
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-gray-400 uppercase">លេខទូរស័ព្ទទំនាក់ទំនង (Store Phone)</label>
                <input
                  type="text"
                  id="settings-phone"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-gray-200 outline-none rounded-xl text-xs font-bold text-gray-700 focus:border-blue-500 transition-colors"
                  required
                />
              </div>

              {/* Exchange rate */}
              <div className="space-y-1">
                <label className="text-[10px] font-semibold text-emerald-700 uppercase">អត្រាប្តូរប្រាក់រៀលប្រចាំថ្ងៃ (Daily Market Exchange Rate)</label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-bold text-gray-400 text-xs">1 USD =</span>
                  <input
                    type="number"
                    id="settings-exchange-rate"
                    value={exchangeRate || ''}
                    onChange={(e) => setExchangeRate(parseInt(e.target.value) || 0)}
                    className="w-full pl-18 pr-10 py-2.5 border border-emerald-200 focus:border-emerald-600 outline-none rounded-xl text-xs font-extrabold text-emerald-800 font-mono transition-colors"
                    required
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 font-bold text-emerald-700 text-xs">៛</span>
                </div>
              </div>
            </div>

            {/* Address */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-gray-400 uppercase">អាសយដ្ឋានហាង (Store Address)</label>
              <input
                type="text"
                id="settings-address"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-gray-200 outline-none rounded-xl text-xs font-semibold text-gray-700 focus:border-blue-500 transition-colors"
                required
              />
            </div>

            {/* Receipt Footer Message */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-gray-400 uppercase">សារជូនពរចុងសន្លឹកវិក្កយបត្រ (Receipt Footer Note)</label>
              <textarea
                id="settings-footer"
                value={receiptFooter}
                onChange={(e) => setReceiptFooter(e.target.value)}
                rows={2}
                className="w-full px-3.5 py-2.5 border border-gray-200 outline-none rounded-xl text-xs font-semibold text-gray-700 focus:border-blue-500 transition-colors resize-none"
                required
              />
            </div>

            {/* Tax policy (VAT) */}
            <div className="space-y-1 max-w-[200px]">
              <label className="text-[10px] font-bold text-gray-400 uppercase">អត្រាអាករលើតម្លៃបន្ថែម (VAT Tax %)</label>
              <div className="relative">
                <input
                  type="number"
                  id="settings-tax"
                  step="0.5"
                  min="0"
                  max="100"
                  value={taxRatePercent}
                  onChange={(e) => setTaxRatePercent(Number(e.target.value) || 0)}
                  className="w-full px-3.5 py-2.5 border border-gray-200 focus:border-blue-500 outline-none rounded-xl text-xs font-bold font-mono text-gray-700"
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 font-bold text-gray-400 text-sm">%</span>
              </div>
            </div>

            <button
              type="submit"
              id="save-settings-btn"
              className="px-6 py-3.5 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-xs font-extrabold text-white rounded-xl shadow-md shadow-blue-100 flex items-center justify-center gap-2 cursor-pointer transition-colors"
            >
              <Save className="w-4 h-4" />
              <span>រក្សាទុកទិន្នន័យ (Apply & Save)</span>
            </button>
          </form>
        </div>

        {/* Right Side Column: Import/Export Database Utilities */}
        <div className="space-y-6">
          
          {/* Section A: Backup Manager */}
          <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm space-y-4">
            <div>
              <h3 className="text-sm font-bold text-gray-800">រក្សាទុកការបម្រុងទុក (Data Backup)</h3>
              <p className="text-[11px] text-gray-400 mt-1">នាំចេញឯកសារទិន្នន័យដើម្បីរក្សាទុកកុំឱ្យបាត់បង់ស្តុក និងប្រវត្តិលក់</p>
            </div>

            <button
              id="export-db-btn"
              onClick={handleExportDatabase}
              className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold rounded-xl shadow-md shadow-emerald-150 transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <Download className="w-4.5 h-4.5" />
              <span>នាំចេញកញ្ចប់ទិន្នន័យ (Export JSON)</span>
            </button>

            {/* Drag and drop panel for drag-upload database */}
            <div 
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-2xl p-5 flex flex-col items-center justify-center text-center cursor-pointer transition-all ${
                dragActive 
                  ? 'border-blue-500 bg-blue-50/50' 
                  : 'border-slate-200 hover:border-blue-400 bg-slate-50/50'
              }`}
            >
              <Upload className={`w-8 h-8 mb-2 ${dragActive ? 'text-blue-500 animate-bounce' : 'text-slate-400'}`} />
              <p className="text-[11px] font-bold text-gray-700">នាំចូលទិន្នន័យបម្រុងទុក (Import Backup)</p>
              <p className="text-[9px] text-gray-400 mt-0.5">ចុចត្រង់នេះ ឬអូសទម្លាក់ឯកសារ .json ចូល</p>
              
              <input
                ref={fileInputRef}
                type="file"
                accept=".json"
                onChange={handleFileUpload}
                className="hidden"
              />
            </div>
          </div>

          {/* Section B: System Resets */}
          <div className="bg-white rounded-2xl border border-red-100 p-6 shadow-sm space-y-4">
            <div>
              <h3 className="text-sm font-bold text-red-500 flex items-center gap-1.5">
                <Trash2 className="w-4.5 h-4.5" /> គ្រោះថ្នាក់៖ កំណត់ប្រព័ន្ធឡើងវិញ
              </h3>
              <p className="text-[11px] text-gray-450 mt-1">
                ការកំណត់នេះនឹងលុបចោលទិន្នន័យការលក់របស់អ្នកទាំងអស់ ហើយវិលទៅរកទិន្នន័យគំរូដើមរបស់ប្រព័ន្ធវិញ។
              </p>
            </div>

            <button
              id="reset-db-btn"
              onClick={handleResetDatabase}
              className="w-full py-3 bg-red-100 hover:bg-red-200 text-red-700 text-xs font-bold rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              <span>កំណត់ប្រព័ន្ធឡើងវិញ (Database Reset)</span>
            </button>
            
            <div className="bg-slate-50 rounded-xl p-3 flex gap-2 border border-slate-100">
              <Info className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
              <p className="text-[9px] text-slate-500 leading-normal">
                ចំណាំ៖ រាល់ទិន្នន័យលក់ និងទំនិញត្រូវបានរក្សាទុកតែនៅក្នុងកម្មវិធីរុករករបស់អ្នក (LocalStorage) ប៉ុណ្ណោះ គ្មានការលេចធ្លាយឡើយ។
              </p>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
