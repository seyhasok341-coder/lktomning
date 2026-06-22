/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Product, Category, ShopSettings } from './types';

export const INITIAL_CATEGORIES: Category[] = [
  { id: 'all', nameKh: 'ទំនិញទាំងអស់', nameEn: 'All Products', icon: 'LayoutGrid' },
  { id: 'coffee-tea', nameKh: 'កាហ្វេ និង តែ', nameEn: 'Coffee & Tea', icon: 'Coffee' },
  { id: 'drinks', nameKh: 'ភេសជ្ជៈសម្របសម្រួល', nameEn: 'Bottled Drinks', icon: 'Milky' },
  { id: 'snacks', nameKh: 'នំចំណី និង អាហារសម្រន់', nameEn: 'Snacks & Food', icon: 'Cookie' },
  { id: 'groceries', nameKh: 'គ្រឿងទេស និង អាហារស្ងួត', nameEn: 'Groceries', icon: 'ShoppingBag' },
  { id: 'hardware', nameKh: 'ប្រចាំថ្ងៃ និង ផ្សេងៗ', nameEn: 'Daily Care & Electronics', icon: 'Sparkles' },
];

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'prod-001',
    nameKh: 'កាហ្វេទឹកដោះគោទឹកកក (ប្រចាំហាង)',
    nameEn: 'Traditional Khmer Iced Milk Coffee',
    barcode: '884100100201',
    priceUsd: 1.50,
    costUsd: 0.60,
    stock: 50,
    minStockAlert: 10,
    category: 'coffee-tea',
    color: '#3e2723', // Dark Brown
  },
  {
    id: 'prod-002',
    nameKh: 'តែបៃតងទឹកដោះគោទឹកកក',
    nameEn: 'Iced Green Tea Latte',
    barcode: '884100100202',
    priceUsd: 1.75,
    costUsd: 0.70,
    stock: 40,
    minStockAlert: 8,
    category: 'coffee-tea',
    color: '#2e7d32', // Green
  },
  {
    id: 'prod-003',
    nameKh: 'ផាសិនភេសជ្ជៈសូដា',
    nameEn: 'Passion Fruit Soda',
    barcode: '884100100203',
    priceUsd: 1.50,
    costUsd: 0.50,
    stock: 35,
    minStockAlert: 5,
    category: 'coffee-tea',
    color: '#f57c00', // Orange
  },
  {
    id: 'prod-004',
    nameKh: 'ទឹកផ្លែឈើក្រូចឆ្មារទឹកឃ្មុំ',
    nameEn: 'Honey Lemon Hot Tea',
    barcode: '884100100204',
    priceUsd: 1.25,
    costUsd: 0.40,
    stock: 25,
    minStockAlert: 5,
    category: 'coffee-tea',
    color: '#ffd54f', // Yellow
  },
  {
    id: 'prod-005',
    nameKh: 'ទឹកសុទ្ធ វីតាល់ (Vital) 500ml',
    nameEn: 'Vital Mineral Water 500ml',
    barcode: '884200100101',
    priceUsd: 0.35,
    costUsd: 0.12,
    stock: 120,
    minStockAlert: 24,
    category: 'drinks',
    color: '#0288d1', // Blue
  },
  {
    id: 'prod-006',
    nameKh: 'កូកាកូឡា (Coca-Cola) កំប៉ុង',
    nameEn: 'Coca-Cola 330ml Can',
    barcode: '5449000000996',
    priceUsd: 0.60,
    costUsd: 0.38,
    stock: 96,
    minStockAlert: 15,
    category: 'drinks',
    color: '#d32f2f', // Red
  },
  {
    id: 'prod-007',
    nameKh: 'ស្រាបៀរ អង្គរ (Angkor Beer) កំប៉ុង',
    nameEn: 'Angkor Beer Can 330ml',
    barcode: '884300200101',
    priceUsd: 0.85,
    costUsd: 0.60,
    stock: 72,
    minStockAlert: 12,
    category: 'drinks',
    color: '#fbc02d', // Yellow Gold
  },
  {
    id: 'prod-008',
    nameKh: 'សាំងវិចប៉ាតេសាច់ជ្រូក (នំប៉័ងប៉ាតេ)',
    nameEn: 'Khmer Num Pang Pate Sandwich',
    barcode: '884400100101',
    priceUsd: 1.50,
    costUsd: 0.75,
    stock: 18,
    minStockAlert: 3,
    category: 'snacks',
    color: '#8d6e63', // Crust Brown
  },
  {
    id: 'prod-009',
    nameKh: 'ដំឡូងបារាំងបំពង Lays រសជាតិដើម',
    nameEn: 'Lays Potato Chips Classic 50g',
    barcode: '028400045439',
    priceUsd: 1.00,
    costUsd: 0.65,
    stock: 45,
    minStockAlert: 10,
    category: 'snacks',
    color: '#afb42b', // Olive
  },
  {
    id: 'prod-010',
    nameKh: 'មីម៉ាម៉ា រសជាតិសាច់ជ្រូកចិញ្ច្រាំ',
    nameEn: 'Mama Instant Noodles Pork 60g',
    barcode: '8850096001235',
    priceUsd: 0.40,
    costUsd: 0.25,
    stock: 150,
    minStockAlert: 20,
    category: 'groceries',
    color: '#ef5350', // Soft Red
  },
  {
    id: 'prod-011',
    nameKh: 'អង្ករផ្ការំដួលប្រណីត ៥គីឡូក្រាម',
    nameEn: 'Premium Jasmine Phka Rumduol Rice 5kg',
    barcode: '884500100105',
    priceUsd: 6.50,
    costUsd: 4.80,
    stock: 15,
    minStockAlert: 4,
    category: 'groceries',
    color: '#e0e0e0', // Light grey
  },
  {
    id: 'prod-012',
    nameKh: 'ប្រេងឆា កុក (Cook Cooking Oil) ១លីត្រ',
    nameEn: 'Cook Vegetable Cooking Oil 1L',
    barcode: '8934567234125',
    priceUsd: 1.85,
    costUsd: 1.30,
    stock: 22,
    minStockAlert: 6,
    category: 'groceries',
    color: '#fbc02d', // Oil Gold
  },
  {
    id: 'prod-013',
    nameKh: 'សាប៊ូកក់សក់ Clear បំបាត់អង្គែ ១៧០មល',
    nameEn: 'Clear Anti-Dandruff Shampoo 170ml',
    barcode: '8999999054326',
    priceUsd: 2.20,
    costUsd: 1.65,
    stock: 14,
    minStockAlert: 4,
    category: 'hardware',
    color: '#00bcd4', // Cyan
  },
];

export const DEFAULT_SETTINGS: ShopSettings = {
  shopNameKh: 'ម៉ាត និង កាហ្វេ ៧មករា',
  shopNameEn: '7 January Minimart & Cafe',
  address: 'ផ្ទះលេខ ១២A ផ្លូវ ២៧១ សង្កាត់បឹងទំពុន ខណ្ឌមានជ័យ ភ្នំពេញ',
  phone: '012 345 678 / 098 765 432',
  exchangeRate: 4100, // standard Khmer Riel to USD
  receiptFooter: 'សូមអរគុណចំពោះការគាំទ្រ! សូមអញ្ជើញមកម្តងទៀត!',
  taxRatePercent: 0, // General retail stores are mostly tax inclusive or 0% for simple POS
};
