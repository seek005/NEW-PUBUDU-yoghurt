import React, { createContext, useContext, useState, ReactNode } from 'react';

export type Language = 'si' | 'en';

export interface TranslationMap {
  [key: string]: {
    si: string;
    en: string;
  };
}

export const translations: TranslationMap = {
  // Navigation / Tabs
  dashboard: { si: 'නිවස (Dashboard)', en: 'Dashboard' },
  products: { si: 'නිෂ්පාදන', en: 'Products' },
  customers: { si: 'පාරිභෝගිකයන්', en: 'Customers' },
  routes: { si: 'බෙදාහැරීම් මාර්ග', en: 'Delivery Routes' },
  orders: { si: 'ඇණවුම්', en: 'Orders' },
  riderApp: { si: 'බෙදාහැරීම් රියදුරු යෙදුම', en: 'Rider Portal' },
  pos: { si: 'POS ඇණවුම්', en: 'Fast POS' },
  stock: { si: 'තොග කළමනාකරණය', en: 'Stock' },
  suppliers: { si: 'සැපයුම්කරුවන්', en: 'Suppliers' },
  expenses: { si: 'වියදම්', en: 'Expenses' },
  employees: { si: 'සේවකයින් සහ වාහන', en: 'Employees & Vehicles' },
  reports: { si: 'වාර්තා', en: 'Reports' },
  settings: { si: 'සැකසුම්', en: 'Settings' },

  // Role names
  admin: { si: 'ප්‍රධාන පරිපාලක (Admin)', en: 'Admin' },
  manager: { si: 'කළමනාකරු', en: 'Manager' },
  cashier: { si: 'මුදල් අයකැමි', en: 'Cashier' },
  rider: { si: 'බෙදාහැරීම් රියදුරු', en: 'Delivery Rider' },
  salesRep: { si: 'විකුණුම් නියෝජිත', en: 'Sales Rep' },
  owner: { si: 'හිමිකරු', en: 'Owner' },

  // Stats / Dashboard Labels
  todaySales: { si: 'අද දවසේ විකුණුම්', en: "Today's Sales" },
  todayOrders: { si: 'අද දවසේ ඇණවුම්', en: "Today's Orders" },
  completedDeliveries: { si: 'නිම කරන ලද බෙදාහැරීම්', en: 'Completed Deliveries' },
  pendingDeliveries: { si: 'පොරොත්තුවෙන් පවතින බෙදාහැරීම්', en: 'Pending Deliveries' },
  cancelledOrders: { si: 'අවලංගු කළ ඇණවුම්', en: 'Cancelled Orders' },
  monthlySales: { si: 'මාසික විකුණුම්', en: 'Monthly Sales' },
  weeklySales: { si: 'සතිපතා විකුණුම්', en: 'Weekly Sales' },
  topProduct: { si: 'වැඩිපුරම අලෙවි වූ නිෂ්පාදනය', en: 'Top Selling Product' },
  bestCustomer: { si: 'විශිෂ්ටතම පාරිභෝගිකයා', en: 'Best Customer' },
  lowStockAlert: { si: 'අඩු තොග අනතුරු ඇඟවීම්', en: 'Low Stock Alerts' },
  outstandingBalance: { si: 'හිඟ මුදල් ශේෂයන්', en: 'Outstanding Balance' },
  recentActivities: { si: 'මෑතකාලීන ක්‍රියාකාරකම්', en: 'Recent Activities' },

  // Forms / Labels
  productName: { si: 'නිෂ්පාදන නාමය', en: 'Product Name' },
  nameSi: { si: 'සිංහල නම', en: 'Sinhala Name' },
  nameEn: { si: 'ඉංග්‍රීසි නම', en: 'English Name' },
  category: { si: 'ප්‍රභේදය', en: 'Category' },
  costPrice: { si: 'මිලදී ගත් මිල', en: 'Cost Price' },
  sellingPrice: { si: 'විකුණුම් මිල', en: 'Selling Price' },
  wholesalePrice: { si: 'තොග මිල', en: 'Wholesale Price' },
  retailPrice: { si: 'සිල්ලර මිල', en: 'Retail Price' },
  currentStock: { si: 'දැනට පවතින තොගය', en: 'Current Stock' },
  minimumStock: { si: 'අවම තොග සීමාව', en: 'Minimum Stock' },
  expiryDate: { si: 'කල් ඉකුත් වීමේ දිනය', en: 'Expiry Date' },
  mfdDate: { si: 'නිෂ්පාදිත දිනය', en: 'Mfg. Date' },
  sku: { si: 'කේතය (SKU)', en: 'SKU' },
  unit: { si: 'ඒකකය', en: 'Unit' },
  barcode: { si: 'බාර්කෝඩ්', en: 'Barcode' },
  batchNumber: { si: 'කාණ්ඩ අංකය (Batch)', en: 'Batch No' },
  supplier: { si: 'සැපයුම්කරු', en: 'Supplier' },
  status: { si: 'තත්ත්වය', en: 'Status' },

  // Button text
  add: { si: 'එක් කරන්න', en: 'Add New' },
  save: { si: 'සුරකින්න', en: 'Save' },
  edit: { si: 'සංස්කරණය කරන්න', en: 'Edit' },
  delete: { si: 'මකා දමන්න', en: 'Delete' },
  cancel: { si: 'අවලංගු කරන්න', en: 'Cancel' },
  search: { si: 'සොයන්න...', en: 'Search...' },
  filter: { si: 'පෙරන්න', en: 'Filter' },
  export: { si: 'දත්ත බාගත කරන්න (Export)', en: 'Export' },
  viewInvoice: { si: 'ඉන්වොයිසිය බලන්න', en: 'Invoice Preview' },
  print: { si: 'මුද්‍රණය කරන්න', en: 'Print' },

  // Customer portal
  customerName: { si: 'පාරිභෝගිකයාගේ නම', en: 'Customer Name' },
  customerCode: { si: 'පාරිභෝගික කේතය', en: 'Customer Code' },
  mobile: { si: 'දුරකථන අංකය', en: 'Mobile' },
  address: { si: 'ලිපිනය', en: 'Address' },
  route: { si: 'බෙදාහැරීමේ මාර්ගය', en: 'Route' },
  creditLimit: { si: 'ණය සීමාව', en: 'Credit Limit' },
  deliveryDay: { si: 'බෙදාහැරීමේ දිනය', en: 'Delivery Day' },
  customerType: { si: 'පාරිභෝගික වර්ගය', en: 'Customer Type' },
};

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [language, setLanguage] = useState<Language>('si'); // Default is Sinhala

  const t = (key: string): string => {
    const item = translations[key];
    if (!item) return key;
    return language === 'si' ? item.si : item.en;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
