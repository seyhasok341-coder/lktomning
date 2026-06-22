/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Printer, X } from 'lucide-react';
import { Sale, ShopSettings } from '../types';

interface ReceiptModalProps {
  sale: Sale;
  settings: ShopSettings;
  onClose: () => void;
}

export default function ReceiptModal({ sale, settings, onClose }: ReceiptModalProps) {
  const formatKhr = (val: number) => {
    return Math.round(val).toLocaleString('en-US') + ' ៛';
  };

  const formatUsd = (val: number) => {
    return '$' + val.toFixed(2);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm no-print">
      <div 
        id="receipt-modal-card"
        className="relative flex flex-col w-full max-w-md max-h-[90vh] bg-white rounded-2xl shadow-2xl overflow-hidden"
      >
        {/* Header (No print) */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 bg-gray-50 no-print">
          <div className="flex items-center gap-2">
            <h3 className="font-semibold text-gray-800">វិក្កយបត្រទូទាត់ប្រាក់</h3>
            <span className="text-xs bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full font-mono">
              #{sale.invoiceNumber}
            </span>
          </div>
          <button 
            id="close-receipt-btn"
            onClick={onClose} 
            className="p-1 rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Receipt content (printable) */}
        <div className="flex-1 px-6 py-6 overflow-y-auto font-mono text-xs text-gray-800 bg-amber-50/10">
          <div className="max-w-[80mm] mx-auto bg-white p-4 shadow-sm border border-dashed border-gray-200 rounded-lg print:border-none print:shadow-none print:p-0 receipt-container">
            
            {/* Store Information */}
            <div className="text-center space-y-1 mb-4">
              <h1 className="text-sm font-bold text-gray-900 font-sans">{settings.shopNameKh}</h1>
              <h2 className="text-xs font-semibold text-gray-700">{settings.shopNameEn}</h2>
              <p className="text-[10px] text-gray-500 max-w-[200px] mx-auto leading-tight font-sans">
                {settings.address}
              </p>
              <p className="text-[10px] text-gray-500">ទូរស័ព្ទ៖ {settings.phone}</p>
            </div>

            {/* Divider */}
            <div className="border-t border-dashed border-gray-300 my-3"></div>

            {/* Invoice Meta */}
            <div className="space-y-1 text-[11px] text-gray-600">
              <div className="flex justify-between">
                <span>លេខវិក្កយបត្រ / Inv No:</span>
                <span className="font-semibold text-gray-900">{sale.invoiceNumber}</span>
              </div>
              <div className="flex justify-between">
                <span>កាលបរិច្ឆេទ / Date:</span>
                <span>{new Date(sale.date).toLocaleString('en-US', { hour12: true })}</span>
              </div>
              <div className="flex justify-between">
                <span>អ្នកលក់ / Cashier:</span>
                <span>Seyha Sok</span>
              </div>
              <div className="flex justify-between">
                <span>ទូទាត់ដោយ / Payment:</span>
                <span className="font-semibold text-gray-950 uppercase">
                  {sale.paymentMethod === 'cash' ? 'សាច់ប្រាក់ / Cash' : 
                   sale.paymentMethod === 'aba_pay' ? 'ABA PAY (QR)' : 'កាត / Cards'}
                </span>
              </div>
            </div>

            {/* Divider */}
            <div className="border-t border-dashed border-gray-300 my-3"></div>

            {/* Items List */}
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="text-[10px] border-b border-gray-300 text-gray-500 uppercase">
                  <th className="pb-1 font-medium">ទំនិញ / Item</th>
                  <th className="pb-1 text-center font-medium">Qty</th>
                  <th className="pb-1 text-right font-medium">តម្លៃ / Price</th>
                  <th className="pb-1 text-right font-medium">សរុប / Amt</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {sale.items.map((item, index) => (
                  <tr key={index} className="text-[11px]">
                    <td className="py-2 pr-2">
                      <div className="font-sans font-medium text-gray-900 leading-tight">{item.nameKh}</div>
                      <div className="text-[9px] text-gray-400 font-mono italic">{item.nameEn}</div>
                      {item.discountPercent > 0 && (
                        <span className="inline-block mt-0.5 text-[9px] bg-red-50 text-red-600 px-1 rounded">
                          ថែមជូន -{item.discountPercent}%
                        </span>
                      )}
                    </td>
                    <td className="py-2 text-center text-gray-700">{item.quantity}</td>
                    <td className="py-2 text-right text-gray-700">{formatUsd(item.priceUsd)}</td>
                    <td className="py-2 text-right font-semibold text-gray-950">{formatUsd(item.totalUsd)}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Divider */}
            <div className="border-t border-dashed border-gray-300 my-3"></div>

            {/* Financial summary */}
            <div className="space-y-1.5 text-xs text-gray-700">
              <div className="flex justify-between">
                <span className="font-sans">តម្លៃសរុប / Sub Total:</span>
                <span>{formatUsd(sale.subtotalUsd)}</span>
              </div>
              
              {sale.discountPercent > 0 && (
                <div className="flex justify-between text-red-600">
                  <span className="font-sans">បញ្ចុះតម្លៃ / Disc ({sale.discountPercent}%):</span>
                  <span>-{formatUsd(sale.discountAmountUsd)}</span>
                </div>
              )}

              {sale.taxAmountUsd > 0 && (
                <div className="flex justify-between text-gray-600">
                  <span>ពន្ធ / Tax ({settings.taxRatePercent}%):</span>
                  <span>{formatUsd(sale.taxAmountUsd)}</span>
                </div>
              )}

              {/* Grand Total USD */}
              <div className="flex justify-between text-sm font-bold text-gray-950 border-t border-gray-100 pt-1.5">
                <span className="font-sans">សរុបជារួម / Grand Total:</span>
                <span>{formatUsd(sale.totalUsd)}</span>
              </div>

              {/* Grand Total KHR */}
              <div className="flex justify-between text-sm font-extrabold text-emerald-700 pt-0.5">
                <span className="font-sans">សរុបជារៀល / In Riel:</span>
                <span>{formatKhr(sale.totalKhr)}</span>
              </div>

              {/* Exchange rate info */}
              <div className="text-[9px] text-gray-400 text-right mt-1 font-sans">
                អត្រាប្តូរប្រាក់ / Exchange Rate: 1$ = {settings.exchangeRate.toLocaleString()} ៛
              </div>

              {/* Divide block for Payments */}
              <div className="border-t border-gray-100 my-2 pt-1.5 space-y-1 text-[11px] text-gray-600">
                <div className="flex justify-between">
                  <span>ប្រាក់ទទួលបាន USD / Recv USD:</span>
                  <span>{formatUsd(sale.receivedUsd)}</span>
                </div>
                <div className="flex justify-between">
                  <span>ប្រាក់ទទួលបាន Riel / Recv Riel:</span>
                  <span>{formatKhr(sale.receivedKhr)}</span>
                </div>

                {/* Change block */}
                <div className="flex justify-between border-t border-dotted border-gray-200 mt-1.5 pt-1.5 text-gray-900">
                  <span>ប្រាក់អាប់ / Change Due USD:</span>
                  <span className="font-bold">{formatUsd(sale.changeUsd)}</span>
                </div>
                <div className="flex justify-between text-emerald-800">
                  <span>ប្រាក់អាប់រៀល / Change Due Riel:</span>
                  <span className="font-bold">{formatKhr(sale.changeKhr)}</span>
                </div>
              </div>
            </div>

            {/* Divider */}
            <div className="border-t border-dashed border-gray-300 my-4"></div>

            {/* Footer */}
            <div className="text-center space-y-1">
              <p className="text-[10px] font-sans text-gray-600 leading-tight">
                {settings.receiptFooter}
              </p>
              <p className="text-[9px] text-gray-400 font-mono tracking-widest uppercase">
                *** គុណភាព និងទំនុកចិត្ត ***
              </p>
            </div>
          </div>
        </div>

        {/* Footer actions (No print) */}
        <div className="flex gap-3 px-6 py-4 border-t border-gray-100 bg-gray-50 no-print">
          <button
            id="print-receipt-btn"
            onClick={handlePrint}
            className="flex-1 flex items-center justify-center gap-2 px-5 py-3 text-sm font-medium text-white bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 rounded-xl shadow-md shadow-emerald-200 transition-colors cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>បោះពុម្ព (Print)</span>
          </button>
          <button
            id="done-receipt-btn"
            onClick={onClose}
            className="px-5 py-3 text-sm font-medium text-gray-700 bg-white hover:bg-gray-100 active:bg-gray-200 border border-gray-200 rounded-xl transition-colors cursor-pointer"
          >
            <span>រួចរាល់ (Done)</span>
          </button>
        </div>
      </div>
    </div>
  );
}
