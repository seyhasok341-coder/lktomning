/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { DollarSign, Smartphone, CreditCard, Check, ArrowRight, RefreshCcw } from 'lucide-react';
import { CartItem, ShopSettings, Sale } from '../types';

interface CashierPanelProps {
  cart: CartItem[];
  settings: ShopSettings;
  globalDiscountPercent: number;
  onCompleteSale: (sale: Sale) => void;
  onClose: () => void;
}

export default function CashierPanel({
  cart,
  settings,
  globalDiscountPercent,
  onCompleteSale,
  onClose,
}: CashierPanelProps) {
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'aba_pay' | 'card'>('cash');
  const [receivedUsdStr, setReceivedUsdStr] = useState<string>('');
  const [receivedKhrStr, setReceivedKhrStr] = useState<string>('');
  const [abaPaidSimulated, setAbaPaidSimulated] = useState<boolean>(false);
  const [abaCountdown, setAbaCountdown] = useState<number>(3); // 3 seconds simulation

  // Math totals
  const subtotalUsd = cart.reduce((acc, item) => {
    const itemPrice = item.product.priceUsd * (1 - item.discountPercent / 100);
    return acc + itemPrice * item.quantity;
  }, 0);

  const discountAmountUsd = subtotalUsd * (globalDiscountPercent / 100);
  const afterDiscountUsd = subtotalUsd - discountAmountUsd;
  const taxAmountUsd = afterDiscountUsd * (settings.taxRatePercent / 100);
  const totalUsd = afterDiscountUsd + taxAmountUsd;
  const totalKhr = Math.round(totalUsd * settings.exchangeRate);

  const receivedUsd = parseFloat(receivedUsdStr) || 0;
  const receivedKhr = parseFloat(receivedKhrStr) || 0;

  // Convert received KHR to USD equivalent
  const receivedKhrInUsd = receivedKhr / settings.exchangeRate;
  const totalReceivedUsd = receivedUsd + receivedKhrInUsd;
  const totalReceivedKhr = Math.round(totalReceivedUsd * settings.exchangeRate);

  // Change calculations
  const remainingUsd = Math.max(0, totalUsd - totalReceivedUsd);
  const remainingKhr = Math.max(0, Math.round(remainingUsd * settings.exchangeRate));

  const changeUsdRaw = Math.max(0, totalReceivedUsd - totalUsd);
  // In Cambodia, change is often given back in Riels if it is less than $1.
  // We can calculate whole USD portion + Riel portion for remaining cents
  const changeWholeUsd = Math.floor(changeUsdRaw);
  const changeRielPortion = Math.round((changeUsdRaw - changeWholeUsd) * settings.exchangeRate);
  
  // Or general total change in just USD or just KHR
  const totalChangeUsd = changeUsdRaw;
  const totalChangeKhr = Math.round(changeUsdRaw * settings.exchangeRate);

  // ABA KHQR simulation timer
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (paymentMethod === 'aba_pay' && !abaPaidSimulated) {
      if (abaCountdown > 0) {
        timer = setTimeout(() => {
          setAbaCountdown(abaCountdown - 1);
        }, 1000);
      } else {
        setAbaPaidSimulated(true);
        // Automatically prefill payment
        setReceivedUsdStr(totalUsd.toFixed(2));
        setReceivedKhrStr('0');
      }
    }
    return () => clearTimeout(timer);
  }, [paymentMethod, abaCountdown, abaPaidSimulated]);

  // Reset ABA simulation
  const resetAbaSimulation = () => {
    setAbaCountdown(3);
    setAbaPaidSimulated(false);
    setReceivedUsdStr('');
    setReceivedKhrStr('');
  };

  // Helper values for quick receipts
  useEffect(() => {
    if (paymentMethod === 'card') {
      setReceivedUsdStr(totalUsd.toFixed(2));
      setReceivedKhrStr('0');
    } else if (paymentMethod === 'cash') {
      setReceivedUsdStr('');
      setReceivedKhrStr('');
    }
  }, [paymentMethod, totalUsd]);

  const handleQuickPaid = (currency: 'USD' | 'KHR', amount: number) => {
    if (currency === 'USD') {
      const current = parseFloat(receivedUsdStr) || 0;
      setReceivedUsdStr((current + amount).toString());
    } else {
      const current = parseFloat(receivedKhrStr) || 0;
      setReceivedKhrStr((current + amount).toString());
    }
  };

  const handleExactChange = () => {
    setReceivedUsdStr(totalUsd.toFixed(2));
    setReceivedKhrStr('0');
  };

  const handleClearInputs = () => {
    setReceivedUsdStr('');
    setReceivedKhrStr('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (totalReceivedUsd < totalUsd - 0.01) {
      // Allow minor local rounding
      alert('សូមបញ្ចូលទឹកប្រាក់ឱ្យបានគ្រប់គ្រាន់! (Received amount is less than total)');
      return;
    }

    const saleRecord: Sale = {
      id: 'sale-' + Date.now(),
      invoiceNumber: 'INV-' + Math.floor(100000 + Math.random() * 900000),
      date: new Date().toISOString(),
      items: cart.map(item => ({
        productId: item.product.id,
        nameKh: item.product.nameKh,
        nameEn: item.product.nameEn,
        priceUsd: item.product.priceUsd,
        quantity: item.quantity,
        discountPercent: item.discountPercent,
        totalUsd: item.product.priceUsd * (1 - item.discountPercent / 100) * item.quantity,
      })),
      subtotalUsd,
      discountPercent: globalDiscountPercent,
      discountAmountUsd,
      taxAmountUsd,
      totalUsd,
      totalKhr,
      receivedUsd,
      receivedKhr,
      changeUsd: totalChangeUsd,
      changeKhr: totalChangeKhr,
      paymentMethod,
      exchangeRate: settings.exchangeRate,
    };

    onCompleteSale(saleRecord);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div 
        id="cashier-panel-card"
        className="flex flex-col w-full max-w-4xl max-h-[90vh] bg-white rounded-2xl shadow-2xl overflow-hidden md:flex-row"
      >
        
        {/* Left Panel: Transaction summary */}
        <div className="w-full md:w-5/12 bg-gray-50 p-6 border-r border-gray-100 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-bold text-gray-800">សេចក្តីសង្ខេបវិក្កយបត្រ</h3>
              <span className="text-xs text-gray-400 font-mono">Invoice Summary</span>
            </div>

            {/* Cart Items List brief */}
            <div className="space-y-3 max-h-[220px] overflow-y-auto mb-6 pr-1">
              {cart.map((item, index) => (
                <div key={index} className="flex justify-between text-xs py-1 border-b border-gray-100">
                  <div className="max-w-[70%]">
                    <p className="font-semibold text-gray-800 line-clamp-1">{item.product.nameKh}</p>
                    <p className="text-[10px] text-gray-400 font-mono italic">{item.product.nameEn}</p>
                  </div>
                  <div className="text-right">
                    <span className="font-semibold text-gray-700">{item.quantity} x </span>
                    <span className="font-semibold text-gray-900">${(item.product.priceUsd * (1 - item.discountPercent / 100)).toFixed(2)}</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Price Calculations */}
            <div className="space-y-2 border-t border-gray-200 pt-4 text-xs text-sidebar-foreground">
              <div className="flex justify-between text-gray-600">
                <span>តម្លៃសរុប (Subtotal):</span>
                <span className="font-semibold">${subtotalUsd.toFixed(2)}</span>
              </div>
              {globalDiscountPercent > 0 && (
                <div className="flex justify-between text-red-600 font-medium">
                  <span>បញ្ចុះតម្លៃ (Disc {globalDiscountPercent}%):</span>
                  <span>-${discountAmountUsd.toFixed(2)}</span>
                </div>
              )}
              {taxAmountUsd > 0 && (
                <div className="flex justify-between text-gray-600">
                  <span>ពន្ធ (Tax {settings.taxRatePercent}%):</span>
                  <span>+${taxAmountUsd.toFixed(2)}</span>
                </div>
              )}

              {/* Total USD */}
              <div className="flex items-baseline justify-between border-t border-gray-200 pt-3 text-gray-900">
                <span className="font-bold text-sm">ប្រាក់សរុប (Total USD):</span>
                <span className="text-2xl font-extrabold text-blue-600 font-mono">${totalUsd.toFixed(2)}</span>
              </div>

              {/* Total KHR */}
              <div className="flex justify-between text-emerald-700 font-bold items-center mt-1">
                <span>ប្រាក់សរុបជារៀល (Total KHR):</span>
                <span className="text-lg font-extrabold font-mono">{totalKhr.toLocaleString('en-US')} ៛</span>
              </div>

              <div className="text-[10px] text-gray-400 text-right italic font-mono mt-2">
                អត្រាប្រចាំថ្ងៃ៖ 1$ = {settings.exchangeRate.toLocaleString()} ៛
              </div>
            </div>
          </div>

          <div className="pt-6 border-t border-gray-200 mt-4">
            <button
              onClick={onClose}
              className="w-full py-3 text-sm font-semibold text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-xl transition-all cursor-pointer"
            >
              ត្រឡប់ក្រោយ (Cancel & Return)
            </button>
          </div>
        </div>

        {/* Right Panel: Payments and checkout */}
        <div className="flex-1 p-6 flex flex-col justify-between bg-white">
          <form onSubmit={handleSubmit} className="flex-1 flex flex-col justify-between gap-6">
            
            {/* Step 1: Payment Method Selections */}
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">
                វិធីសាស្ត្រទូទាត់ប្រាក់ / PAYMENT METHOD
              </label>
              <div className="grid grid-cols-3 gap-3">
                <button
                  type="button"
                  id="pay-cash-btn"
                  onClick={() => setPaymentMethod('cash')}
                  className={`flex flex-col items-center justify-center p-3.5 border-2 rounded-2xl transition-all gap-2 cursor-pointer ${
                    paymentMethod === 'cash'
                      ? 'border-blue-500 bg-blue-50/50 text-blue-600 shadow-md shadow-blue-50'
                      : 'border-gray-100 hover:border-gray-200 text-gray-500'
                  }`}
                >
                  <DollarSign className="w-5 h-5" />
                  <span className="text-[11px] font-bold">សាច់ប្រាក់ / Cash</span>
                </button>

                <button
                  type="button"
                  id="pay-aba-btn"
                  onClick={() => setPaymentMethod('aba_pay')}
                  className={`flex flex-col items-center justify-center p-3.5 border-2 rounded-2xl transition-all gap-2 cursor-pointer ${
                    paymentMethod === 'aba_pay'
                      ? 'border-cyan-600 bg-cyan-50/50 text-cyan-700 shadow-md shadow-cyan-50'
                      : 'border-gray-100 hover:border-gray-200 text-gray-500'
                  }`}
                >
                  <Smartphone className="w-5 h-5 text-cyan-600" />
                  <span className="text-[11px] font-bold">ABA PAY (KHQR)</span>
                </button>

                <button
                  type="button"
                  id="pay-card-btn"
                  onClick={() => setPaymentMethod('card')}
                  className={`flex flex-col items-center justify-center p-3.5 border-2 rounded-2xl transition-all gap-2 cursor-pointer ${
                    paymentMethod === 'card'
                      ? 'border-indigo-500 bg-indigo-50/50 text-indigo-600 shadow-md shadow-indigo-50'
                      : 'border-gray-100 hover:border-gray-200 text-gray-500'
                  }`}
                >
                  <CreditCard className="w-5 h-5" />
                  <span className="text-[11px] font-bold">កាត / Card</span>
                </button>
              </div>
            </div>

            {/* Step 2: Dynamic Input forms based on payment method */}
            <div className="flex-1">
              {paymentMethod === 'cash' ? (
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <label className="text-xs font-bold text-gray-500 uppercase">
                      បញ្ចូលទឹកប្រាក់ទទួលបាន / RECEIVED AMOUNT
                    </label>
                    <button
                      type="button"
                      onClick={handleClearInputs}
                      className="text-[11px] text-red-500 hover:underline font-semibold flex items-center gap-1 cursor-pointer"
                    >
                      <RefreshCcw className="w-3 h-3" /> សម្អាត (Clear)
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    {/* Received USD Input */}
                    <div className="space-y-1">
                      <span className="text-[11px] font-semibold text-gray-500 block">ប្រាក់ដុល្លារ (Received USD $)</span>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 font-bold text-gray-400 font-mono text-base">$</span>
                        <input
                          type="number"
                          id="input-received-usd"
                          step="0.01"
                          placeholder="0.00"
                          value={receivedUsdStr}
                          onChange={(e) => setReceivedUsdStr(e.target.value)}
                          className="w-full pl-8 pr-3 py-3 border-2 border-gray-200 focus:border-blue-500 outline-none rounded-xl font-mono text-lg font-bold text-gray-800 transition-colors"
                        />
                      </div>
                    </div>

                    {/* Received KHR Input */}
                    <div className="space-y-1">
                      <span className="text-[11px] font-semibold text-emerald-700 block">ប្រាក់រៀល (Received Riel ៛)</span>
                      <div className="relative">
                        <span className="absolute right-3 top-1/2 -translate-y-1/2 font-bold text-gray-400 text-base">៛</span>
                        <input
                          type="number"
                          id="input-received-khr"
                          step="100"
                          placeholder="0"
                          value={receivedKhrStr}
                          onChange={(e) => setReceivedKhrStr(e.target.value)}
                          className="w-full pl-3 pr-8 py-3 border-2 border-gray-200 focus:border-emerald-600 outline-none rounded-xl font-mono text-lg font-bold text-gray-800 transition-colors"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Cash Quick Add Assistance Buttons */}
                  <div className="space-y-2">
                    <span className="text-[11px] font-semibold text-gray-400 block">ជំនួយរហ័ស (Quick Amount Assistant)</span>
                    
                    {/* USD helpers */}
                    <div className="flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        onClick={handleExactChange}
                        className="px-3 py-1.5 text-[11px] font-bold bg-blue-100 hover:bg-blue-200 text-blue-700 rounded-lg transition-colors cursor-pointer"
                      >
                        គ្រប់ចំនួន (Exact)
                      </button>
                      {[1, 5, 10, 20, 50, 100].map(amt => (
                        <button
                          key={`usd-${amt}`}
                          type="button"
                          onClick={() => handleQuickPaid('USD', amt)}
                          className="px-2.5 py-1.5 text-[11px] font-bold border border-gray-200 hover:bg-gray-50 text-gray-700 font-mono rounded-lg transition-colors cursor-pointer"
                        >
                          +${amt}
                        </button>
                      ))}
                    </div>

                    {/* KHR helpers */}
                    <div className="flex flex-wrap gap-1.5">
                      {[1000, 5000, 10000, 20000, 50000, 100000].map(amt => (
                        <button
                          key={`khr-${amt}`}
                          type="button"
                          onClick={() => handleQuickPaid('KHR', amt)}
                          className="px-2 py-1.5 text-[10px] font-bold border border-emerald-100 hover:bg-emerald-50 text-emerald-800 font-mono rounded-lg transition-colors cursor-pointer"
                        >
                          +{amt.toLocaleString()}៛
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Balance details */}
                  <div className="bg-gray-50 rounded-2xl p-4 space-y-2.5 mt-4">
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-gray-500 font-medium">ទឹកប្រាក់សរុបទទួលបាន (Total Received):</span>
                      <span className="font-semibold text-gray-800 font-mono">
                        ${totalReceivedUsd.toFixed(2)} / {totalReceivedKhr.toLocaleString('en-US')} ៛
                      </span>
                    </div>

                    {remainingUsd > 0 ? (
                      <div className="flex justify-between items-center text-red-600 font-bold border-t border-gray-100 pt-2 text-sm">
                        <span>នៅខ្វះ (Remaining Balance):</span>
                        <span className="font-mono">
                          -${remainingUsd.toFixed(2)} / -{remainingKhr.toLocaleString('en-US')} ៛
                        </span>
                      </div>
                    ) : (
                      <div className="flex flex-col border-t border-gray-100 pt-2 space-y-1">
                        <div className="flex justify-between items-center text-emerald-600 font-bold text-sm">
                          <span>ប្រាក់អាប់សរុប (Change Due USD):</span>
                          <span className="font-mono text-base">${totalChangeUsd.toFixed(2)}</span>
                        </div>
                        {changeRielPortion > 0 && (
                          <div className="flex justify-between items-center text-emerald-700 font-semibold text-xs">
                            <span className="italic">អាប់ជាសន្លឹក (Cash Change Breakdown):</span>
                            <span>
                              {changeWholeUsd > 0 ? `$${changeWholeUsd} + ` : ''}{changeRielPortion.toLocaleString('en-US')} ៛
                            </span>
                          </div>
                        )}
                        <div className="flex justify-between items-center text-emerald-700 text-xs">
                          <span>ប្រាក់អាប់ជាដុល្លារ ឬ រៀលសុទ្ធ (Change in Riel Only):</span>
                          <span className="font-mono font-bold">{totalChangeKhr.toLocaleString('en-US')} ៛</span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ) : paymentMethod === 'aba_pay' ? (
                // ABA Pay Simulator Panel
                <div className="flex flex-col items-center justify-center p-4 border border-cyan-100 bg-cyan-50/20 rounded-2xl">
                  <div className="text-center space-y-1 max-w-xs mb-3">
                    <h4 className="text-sm font-bold text-cyan-900">គណនី KHQR សម្រាប់ទូទាត់</h4>
                    <p className="text-[11px] text-gray-500">ប្រព័ន្ធនឹងត្រួតពិនិត្យការស្កែន اٹូម៉ាទិក</p>
                  </div>

                  {/* ABA QR Layout box */}
                  <div className="relative p-4 bg-white rounded-2xl shadow-md border border-cyan-100 flex flex-col items-center gap-1.5 w-[200px] h-[250px] justify-between">
                    {/* Top Logo Frame */}
                    <div className="w-full flex justify-between items-center text-[10px] font-bold text-cyan-800">
                      <span>KHQR PAY</span>
                      <span className="bg-red-500 text-white rounded px-1 text-[8px]">ABA</span>
                    </div>

                    {/* QR Placeholder containing visual QR details */}
                    <div className="w-32 h-32 bg-gray-50 border-4 border-cyan-600 rounded-lg flex items-center justify-center relative p-1.5 overflow-hidden">
                      {/* Generates standard POS QR mock style */}
                      <svg className="w-full h-full text-cyan-950" viewBox="0 0 100 100" fill="currentColor">
                        <path d="M0,0h40v40h-40z M10,10v20h20v-20z M60,0h40v40h-40z M70,10v20h20v-20z M0,60h40v40h-40z M10,70v20h20v-20z" />
                        <path d="M45,10h10v20h-10z M45,45h10v10h-10z M10,45h20v10h-20z M45,60h10v30h-10z" />
                        <path d="M60,60h10v10h-10z M80,60h20v10h-20z M70,80h30v20h-30z M60,90h5v10h-5z" />
                        <rect x="37" y="37" width="26" height="26" rx="4" fill="white" />
                        <circle cx="50" cy="50" r="10" fill="#006699" />
                      </svg>

                      {/* Overlays dynamic countdown */}
                      {!abaPaidSimulated && (
                        <div className="absolute inset-0 bg-black/65 flex flex-col items-center justify-center text-white p-2">
                          <span className="text-xl font-bold animate-pulse">{abaCountdown}s</span>
                          <span className="text-[8px] tracking-wider text-center font-sans mt-0.5">កំពុងរង់ចាំការស្កែនម៉ូយ...</span>
                        </div>
                      )}
                    </div>

                    {/* Value frame */}
                    <div className="text-center font-mono">
                      <p className="text-xs font-extrabold text-blue-900">${totalUsd.toFixed(2)}</p>
                      <p className="text-[9px] font-semibold text-emerald-600">{totalKhr.toLocaleString('en-US')} ៛</p>
                    </div>
                  </div>

                  {/* Manual Simulation actions */}
                  <div className="flex gap-2 mt-4 items-center w-full max-w-sm">
                    {abaPaidSimulated ? (
                      <div className="w-full flex items-center justify-center gap-2 bg-emerald-50 text-emerald-700 px-3 py-2 rounded-xl text-xs font-bold border border-emerald-200">
                        <Check className="w-4 h-4" />
                        <span>ទទួលបានប្រាក់ជោគជ័យ (Paid via KHQR!)</span>
                      </div>
                    ) : (
                      <button
                        type="button"
                        id="aba-force-success-btn"
                        onClick={() => {
                          setAbaPaidSimulated(true);
                          setReceivedUsdStr(totalUsd.toFixed(2));
                          setReceivedKhrStr('0');
                        }}
                        className="w-full py-2 bg-cyan-600 hover:bg-cyan-700 text-white font-semibold rounded-xl text-xs flex items-center justify-center gap-1 cursor-pointer transition-colors"
                      >
                        <span>ស្កែនដោយដៃ (Force QR Success)</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={resetAbaSimulation}
                      className="p-2 border border-cyan-100 hover:bg-cyan-100 text-cyan-800 rounded-xl transition-colors cursor-pointer"
                      title="រៀបចំសារជាថ្មី (Reset QR)"
                    >
                      <RefreshCcw className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ) : (
                // Credit Card inputs
                <div className="flex flex-col items-center justify-center p-6 border border-indigo-100 bg-indigo-50/10 rounded-2xl space-y-4">
                  <div className="w-full max-w-sm bg-gradient-to-tr from-indigo-700 to-indigo-900 p-5 rounded-2xl text-white shadow-xl flex flex-col justify-between aspect-video relative overflow-hidden">
                    {/* Visual details */}
                    <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-600/30 rounded-full blur-2xl"></div>
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="text-[9px] tracking-widest text-indigo-200">ELECTRONIC TRANSACTION</p>
                        <p className="text-sm font-bold mt-1">Seyha Sok POS Partner</p>
                      </div>
                      <span className="font-extrabold text-sm tracking-wider">VISA</span>
                    </div>

                    <div className="font-mono text-base tracking-widest my-3">
                      •••• •••• •••• 1204
                    </div>

                    <div className="flex justify-between items-end">
                      <div>
                        <p className="text-[8px] text-indigo-200">TOTAL PAID</p>
                        <p className="font-mono text-sm font-bold">${totalUsd.toFixed(2)}</p>
                      </div>
                      <p className="text-xs font-mono text-indigo-100">EXP 12/29</p>
                    </div>
                  </div>

                  <p className="text-xs text-gray-500 font-sans text-center">
                    ប្រព័ន្ធនឹងទូទាត់ប្រាក់ដោយសេរីពីឧបករណ៍អានកាត (System will process amount automatically of <strong>${totalUsd.toFixed(2)}</strong>)
                  </p>
                </div>
              )}
            </div>

            {/* Step 3: Action Buttons */}
            <div className="flex gap-4 pt-4 border-t border-gray-100">
              <button
                type="submit"
                id="submit-payment-btn"
                disabled={totalReceivedUsd < totalUsd - 0.01}
                className={`flex-1 flex items-center justify-center gap-2 py-4 px-6 text-base font-bold rounded-xl shadow-lg transition-all cursor-pointer ${
                  totalReceivedUsd >= totalUsd - 0.01
                    ? 'bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white shadow-blue-200'
                    : 'bg-gray-100 text-gray-400 cursor-not-allowed shadow-none'
                }`}
              >
                <span>ទូទាត់ និងចេញវិក្កយបត្រ (Pay & Print Receipt)</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>

          </form>
        </div>

      </div>
    </div>
  );
}
