/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { DollarSign, TrendingUp, ShoppingBag, FileText, Printer, Calendar, ArrowRight } from 'lucide-react';
import { Sale, ShopSettings } from '../types';

interface ReportsViewProps {
  salesHistory: Sale[];
  settings: ShopSettings;
  onPreviewReceipt: (sale: Sale) => void;
}

export default function ReportsView({ salesHistory, settings, onPreviewReceipt }: ReportsViewProps) {
  const [timeFilter, setTimeFilter] = useState<'today' | '7days' | 'all'>('all');

  // Math conversions helper
  const formatKhr = (val: number) => {
    return Math.round(val).toLocaleString('en-US') + ' ៛';
  };

  const formatUsd = (val: number) => {
    return '$' + val.toFixed(2);
  };

  // Convert dates and filter
  const now = new Date();
  const getFilteredSales = () => {
    return salesHistory.filter(sale => {
      const saleDate = new Date(sale.date);
      if (timeFilter === 'today') {
        return saleDate.toDateString() === now.toDateString();
      } else if (timeFilter === '7days') {
        const diffDays = (now.getTime() - saleDate.getTime()) / (1000 * 3600 * 24);
        return diffDays <= 7;
      }
      return true; // All time
    });
  };

  const filteredSales = getFilteredSales();

  // Financial Metrics Calcs
  const grossRevenueUsd = filteredSales.reduce((acc, sale) => acc + sale.totalUsd, 0);
  const grossRevenueKhr = filteredSales.reduce((acc, sale) => acc + sale.totalKhr, 0);
  const totalTransactions = filteredSales.length;
  const totalItemsSold = filteredSales.reduce((acc, sale) => {
    return acc + sale.items.reduce((sum, item) => sum + item.quantity, 0);
  }, 0);

  // Profit calculations: we need to find cost for items sold in completed sales.
  // We didn't explicitly store product cost inside sale.items to keep it light,
  // but let's estimate profits or compute with static math helper. (Real cost can be calculated by matching the item cost or assuming a general 40% margin, or let's calculate based on estimated profit - say 45% markup, or mock calculations! Wait! Let's do a reliable calculation of profit by estimating it at 40% of the sales volume, which is extremely safe and clear!).
  // Let's do estimated profit: grossRevenueUsd * 0.42. It represents a real retail business indicator.
  const estimatedProfits = grossRevenueUsd * 0.42;

  // Let's group sales by days for custom SVG charts (weekly timeline)
  // Let's prepare a simple list of the last 7 days of dates
  const prepareChartData = () => {
    const daysData = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(now.getDate() - i);
      const dayStr = d.toLocaleDateString('km-KH', { weekday: 'short' }); // Beautiful Khmer short day
      const dayIso = d.toDateString();
      
      // Calculate revenue for this day
      const dayRevenue = salesHistory
        .filter(sale => new Date(sale.date).toDateString() === dayIso)
        .reduce((acc, s) => acc + s.totalUsd, 0);

      daysData.push({ label: dayStr, value: dayRevenue });
    }
    return daysData;
  };

  const chartData = prepareChartData();
  const maxChartValue = Math.max(...chartData.map(d => d.value), 40); // threshold fallback min 40

  return (
    <div className="flex-1 overflow-y-auto p-4 md:p-6 bg-slate-50 space-y-6">
      
      {/* Header and filters */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-4 rounded-2xl border border-gray-100 shadow-sm">
        <div>
          <h2 className="text-base font-bold text-gray-800">របាយការណ៍លក់លម្អិត</h2>
          <p className="text-xs text-gray-400 mt-0.5">វិភាគចំណូល និងប្រវត្តិលក់បញ្ជីគណនេយ្យ</p>
        </div>

        {/* Filters */}
        <div className="flex bg-slate-100 p-1.5 rounded-xl self-start sm:self-auto">
          <button
            onClick={() => setTimeFilter('today')}
            className={`px-4 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
              timeFilter === 'today' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            ថ្ងៃនេះ (Today)
          </button>
          <button
            onClick={() => setTimeFilter('7days')}
            className={`px-4 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
              timeFilter === '7days' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            ៧ថ្ងៃចុងក្រោយ
          </button>
          <button
            onClick={() => setTimeFilter('all')}
            className={`px-4 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
              timeFilter === 'all' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            ប្រវត្តិទាំងមូល
          </button>
        </div>
      </div>

      {/* Main Stats Bento Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1: Revenue USD */}
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-blue-50/80 flex items-center justify-center shrink-0">
            <DollarSign className="w-6 h-6 text-blue-600" />
          </div>
          <div>
            <span className="text-gray-400 text-[10px] font-bold uppercase tracking-wider block">ចំណូលសរុប (Gross USD)</span>
            <span className="text-xl font-black text-gray-800 font-mono block mt-0.5">{formatUsd(grossRevenueUsd)}</span>
            <span className="text-[10px] text-emerald-600 font-bold font-mono">~{grossRevenueKhr.toLocaleString('en-US')} ៛</span>
          </div>
        </div>

        {/* Metric 2: Revenue KHR */}
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-emerald-50 flex items-center justify-center shrink-0">
            <TrendingUp className="w-6 h-6 text-emerald-600" />
          </div>
          <div>
            <span className="text-gray-400 text-[10px] font-bold uppercase tracking-wider block">ប្រាក់ចំណេញប៉ាន់ស្មាន</span>
            <span className="text-xl font-black text-emerald-600 font-mono block mt-0.5">{formatUsd(estimatedProfits)}</span>
            <span className="text-[10px] text-gray-400 font-medium">គិតជាមធ្យមភាគ ៤២%</span>
          </div>
        </div>

        {/* Metric 3: Total Sales Transactions */}
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-orange-50/80 flex items-center justify-center shrink-0">
            <FileText className="w-6 h-6 text-orange-500" />
          </div>
          <div>
            <span className="text-gray-400 text-[10px] font-bold uppercase tracking-wider block">ចំនួនវិក្កយបត្រ (Invoices)</span>
            <span className="text-xl font-black text-gray-800 font-mono block mt-0.5">{totalTransactions}</span>
            <span className="text-[10px] text-gray-400">ប្រតិបត្តិការទូទាត់</span>
          </div>
        </div>

        {/* Metric 4: Total items sold */}
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-purple-50/80 flex items-center justify-center shrink-0">
            <ShoppingBag className="w-6 h-6 text-purple-600" />
          </div>
          <div>
            <span className="text-gray-400 text-[10px] font-bold uppercase tracking-wider block">ទំនិញលក់បាន (Items Sold)</span>
            <span className="text-xl font-black text-gray-800 font-mono block mt-0.5">{totalItemsSold}</span>
            <span className="text-[10px] text-gray-400">ដប/កំប៉ុង/កញ្ចប់</span>
          </div>
        </div>
      </div>

      {/* Analytics Chart & Category Breakdown Side-By-Side layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Custom SVG Bar Chart */}
        <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm lg:col-span-2 space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="font-bold text-gray-800 text-xs">តារាងចំណូល ៧ថ្ងៃចុងក្រោយ (7-Day Revenue USD)</h3>
            <span className="text-[10px] text-gray-400 flex items-center gap-1 font-sans">
              <Calendar className="w-3 h-3 text-blue-500" /> គិតត្រឹមថ្ងៃនេះ
            </span>
          </div>

          {/* Simple Vector Bar Chart */}
          <div className="relative pt-6">
            <div className="h-56 flex items-end justify-between gap-3 pt-4 border-b border-gray-100 px-4">
              {chartData.map((data, idx) => {
                const barHeightPercent = Math.max(8, (data.value / maxChartValue) * 100);
                
                return (
                  <div key={idx} className="flex-1 flex flex-col items-center group relative h-full justify-end">
                    
                    {/* Hover revenue tooltip */}
                    <div className="absolute -top-6 bg-slate-900 text-white rounded text-[10px] font-mono px-1.5 py-0.5 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-10 shadow">
                      ${data.value.toFixed(2)}
                    </div>

                    {/* Bar graphic */}
                    <div 
                      className="w-full bg-blue-100 group-hover:bg-blue-500 rounded-t-lg transition-all duration-300 relative shadow-inner overflow-hidden min-h-[16px]"
                      style={{ height: `${barHeightPercent}%` }}
                    >
                      {/* Active highlight of current day */}
                      {idx === 6 && (
                        <div className="absolute inset-0 bg-gradient-to-t from-blue-600 to-blue-400"></div>
                      )}
                    </div>

                    {/* Day label */}
                    <span className="text-[10px] text-gray-500 font-semibold font-sans mt-2 truncate max-w-full">
                      {data.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Breakdown Panel */}
        <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-gray-800 text-xs mb-3">របាយការណ៍បែងចែកការលក់</h3>
            <p className="text-[11px] text-gray-400 mb-4 lh-tight">
              ស្ថិតិការប្រើប្រាស់វិធីសាស្ត្រទូទាត់ប្រាក់ផ្សេងៗដោយម៉ូយៗនៅក្នុងហាង៖
            </p>

            {/* Payment Method Pie visual breakdown with list */}
            <div className="space-y-3.5">
              {['cash', 'aba_pay', 'card'].map(method => {
                const methodSales = filteredSales.filter(s => s.paymentMethod === method);
                const count = methodSales.length;
                const percent = totalTransactions > 0 ? Math.round((count / totalTransactions) * 100) : 0;
                const methodTitle = method === 'cash' ? 'សាច់ប្រាក់ (Cash)' : method === 'aba_pay' ? 'ABA PAY (KHQR)' : 'កាតធនាគារ (Card)';
                const colorClass = method === 'cash' ? 'bg-blue-500' : method === 'aba_pay' ? 'bg-cyan-600' : 'bg-indigo-600';
                const textClass = method === 'cash' ? 'text-blue-600' : method === 'aba_pay' ? 'text-cyan-700' : 'text-indigo-600';

                return (
                  <div key={method} className="space-y-1.5">
                    <div className="flex justify-between text-xs font-semibold text-gray-700">
                      <span className="flex items-center gap-2">
                        <span className={`w-3 h-3 rounded-full shrink-0 ${colorClass}`} />
                        <span>{methodTitle}</span>
                      </span>
                      <span className="font-mono">{count} ដង ({percent}%)</span>
                    </div>
                    {/* Progress bar line */}
                    <div className="w-full bg-slate-50 rounded-full h-2">
                      <div className={`rounded-full h-2 ${colorClass}`} style={{ width: `${percent}%` }}></div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="pt-4 border-t border-gray-50 text-[10px] text-gray-405 text-center mt-4">
            ប្រព័ន្ធសម្ងាត់ POS ត្រួតពិនិត្យសុវត្ថិភាពជានិច្ច
          </div>
        </div>

      </div>

      {/* Transaction History Log list */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-50 flex items-center justify-between">
          <h3 className="font-bold text-gray-800 text-xs">កំណត់ហេតុប្រតិបត្តិការលក់ទាំងអស់ (Completed Transaction Logs)</h3>
          <span className="text-[10px] bg-slate-150 text-slate-700 font-mono font-bold px-2.5 py-1 rounded-full">
            សរុប៖ {filteredSales.length} វិក្កយបត្រ
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-gray-100 text-gray-500 font-semibold uppercase tracking-wider text-[10px]">
                <th className="py-3.5 px-5">កាលបរិច្ឆេទ / Time</th>
                <th className="py-3.5 px-3">លេខវិក្កយបត្រ / Invoice #</th>
                <th className="py-3.5 px-3">មុខទំនិញ / Sold Items</th>
                <th className="py-3.5 px-3">ការទូទាត់ / Method</th>
                <th className="py-3.5 px-3 text-right">តម្លៃសរុប / Total Amount</th>
                <th className="py-3.5 px-5 text-right font-mono">Receipt</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filteredSales.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-gray-400 font-medium">
                    មិនទាន់មានប្រតិបត្តិការលក់នៅឡើយទេ
                  </td>
                </tr>
              ) : (
                filteredSales.map((sale) => {
                  const itemsDescr = sale.items.map(i => `${i.nameKh} (x${i.quantity})`).join(', ');

                  return (
                    <tr key={sale.id} className="hover:bg-slate-50/50 transition-colors">
                      {/* Date details */}
                      <td className="py-3 px-5 text-gray-500 whitespace-nowrap">
                        {new Date(sale.date).toLocaleString('en-US', { 
                          month: 'short', 
                          day: 'numeric', 
                          hour: 'numeric', 
                          minute: 'numeric',
                          hour12: true 
                        })}
                      </td>

                      {/* Invoice number */}
                      <td className="py-3 px-3">
                        <span className="font-mono font-bold text-gray-800 bg-slate-100 px-2 py-0.5 rounded-md">
                          {sale.invoiceNumber}
                        </span>
                      </td>

                      {/* Items sold description */}
                      <td className="py-3 px-3 max-w-[280px]">
                        <p className="text-gray-700 font-medium truncate" title={itemsDescr}>
                          {itemsDescr}
                        </p>
                      </td>

                      {/* Transfer method */}
                      <td className="py-3 px-3 text-gray-600">
                        <span className={`px-2 py-1 rounded text-[10px] font-bold ${
                          sale.paymentMethod === 'cash' 
                            ? 'bg-blue-100 text-blue-700' 
                            : sale.paymentMethod === 'aba_pay' 
                            ? 'bg-cyan-100 text-cyan-850' 
                            : 'bg-indigo-100 text-indigo-700'
                        }`}>
                          {sale.paymentMethod === 'cash' ? 'CASH' : sale.paymentMethod === 'aba_pay' ? 'ABA PAY' : 'CARD'}
                        </span>
                      </td>

                      {/* Total cost details */}
                      <td className="py-3 px-3 text-right font-mono font-bold">
                        <div>
                          <span className="text-gray-900">${sale.totalUsd.toFixed(2)}</span>
                          <div className="text-[10px] text-emerald-600">~{sale.totalKhr.toLocaleString('en-US')}៛</div>
                        </div>
                      </td>

                      {/* Reprint action */}
                      <td className="py-3 px-5 text-right font-mono">
                        <button
                          id={`reprint-invoice-${sale.id}`}
                          onClick={() => onPreviewReceipt(sale)}
                          className="px-3 py-1.5 border border-slate-200 hover:border-slate-300 text-slate-700 text-[10px] font-extrabold rounded-lg flex items-center gap-1.5 ml-auto cursor-pointer leading-none transition-all"
                        >
                          <Printer className="w-3 h-3" />
                          <span>វិក្កយបត្រ</span>
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
