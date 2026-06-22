/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Product {
  id: string;
  nameKh: string; // Khmer Name (e.g., កាហ្វេទឹកដោះគោ)
  nameEn: string; // English Name (e.g., Iced Latte with Condensed Milk)
  barcode: string;
  priceUsd: number;
  costUsd: number; // For profit calculations
  stock: number;
  minStockAlert: number;
  category: string;
  image?: string;
  color: string; // Hex color or Tailwind color class for visual placeholder
}

export interface CartItem {
  product: Product;
  quantity: number;
  discountPercent: number; // Per item discount
}

export interface Category {
  id: string;
  nameKh: string;
  nameEn: string;
  icon: string; // Lucide icon name
}

export interface Sale {
  id: string;
  invoiceNumber: string;
  date: string; // ISO string
  items: {
    productId: string;
    nameKh: string;
    nameEn: string;
    priceUsd: number;
    quantity: number;
    discountPercent: number;
    totalUsd: number;
  }[];
  subtotalUsd: number;
  discountPercent: number;
  discountAmountUsd: number;
  taxAmountUsd: number;
  totalUsd: number;
  totalKhr: number;
  receivedUsd: number;
  receivedKhr: number;
  changeUsd: number;
  changeKhr: number;
  paymentMethod: 'cash' | 'aba_pay' | 'card';
  exchangeRate: number;
}

export interface ShopSettings {
  shopNameKh: string;
  shopNameEn: string;
  address: string;
  phone: string;
  exchangeRate: number; // e.g., 4100
  receiptFooter: string;
  taxRatePercent: number;
}
