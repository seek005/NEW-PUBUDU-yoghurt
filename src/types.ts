/**
 * Bilingual text support interface
 */
export interface BilingualText {
  si: string;
  en: string;
}

/**
 * Role Based Authentication
 */
export type UserRole = 
  | 'Owner' 
  | 'Admin' 
  | 'Sub Manager' 
  | 'Sales Manager' 
  | 'Cashier' 
  | 'Delivery Manager' 
  | 'Delivery Rider' 
  | 'Store Keeper' 
  | 'Accountant' 
  | 'Sales Representative';

export interface UserPermissions {
  // Navigation & General Views
  dashboard: boolean;

  // Sales
  viewSales: boolean;
  createSales: boolean;
  editSales: boolean;
  deleteSales: boolean;

  // Products
  viewProducts: boolean;
  addProducts: boolean;
  editProducts: boolean;
  deleteProducts: boolean;

  // Customers
  viewCustomers: boolean;
  addCustomers: boolean;
  editCustomers: boolean;
  deleteCustomers: boolean;

  // Suppliers
  viewSuppliers: boolean;
  addSuppliers: boolean;
  editSuppliers: boolean;
  deleteSuppliers: boolean;

  // Purchases
  viewPurchases: boolean;
  createPurchases: boolean;
  editPurchases: boolean;
  deletePurchases: boolean;

  // Stock
  viewStock: boolean;
  stockAdjustment: boolean;
  stockTransfer: boolean;
  stockReturn: boolean;

  // Delivery
  viewDelivery: boolean;
  assignDelivery: boolean;
  completeDelivery: boolean;
  deliveryReturn: boolean;

  // Reports
  viewReports: boolean;
  dailyReport: boolean;
  monthlyReport: boolean;
  profitReport: boolean;

  // Expenses
  viewExpenses: boolean;
  addExpenses: boolean;
  editExpenses: boolean;
  deleteExpenses: boolean;

  // Employees
  viewEmployees: boolean;
  manageEmployees: boolean;

  // User Accounts
  viewUserAccounts: boolean;
  createUsers: boolean;
  editUsers: boolean;
  deleteUsers: boolean;

  // Backup & Restore
  backupDatabase: boolean;
  restoreDatabase: boolean;

  // Company settings
  companySettings: boolean;

  // Special/Overriding actions
  changeProductPrices: boolean;
  giveCustomerDiscount: boolean;
  approveProductReturn: boolean;
  cancelInvoice: boolean;
  deleteInvoice: boolean;
  viewFinancialReports: boolean;
  exportPdf: boolean;
  exportExcel: boolean;
}

export interface User {
  id: string;
  username: string;
  password?: string; // New: Customizable Password
  name: string;
  role: UserRole;
  phone: string;
  email?: string;
  status: 'Active' | 'Inactive';
  avatar?: string;
  branch?: string; // New: branch location
  profilePhoto?: string; // New: custom profile photo
  jobPosition?: string; // New: custom position
  permissions?: UserPermissions;
}

/**
 * Product Categories
 */
export type ProductCategory = 'Yoghurt' | 'Curd' | 'Flavoured Milk' | 'Ice Cream' | 'Fresh Milk' | 'Butter' | 'Cheese' | 'Drinks';

export interface Product {
  id: string;
  nameSi: string;
  nameEn: string;
  category: ProductCategory;
  imageUrl?: string;
  description: string;
  costPrice: number;
  sellingPrice: number;
  wholesalePrice: number;
  retailPrice: number;
  barcode: string;
  qrCode: string;
  sku: string;
  minimumStock: number;
  currentStock: number;
  unit: string; // e.g., Cups, Bottles, Pack, Kg
  expiryDate: string;
  manufacturingDate: string;
  batchNumber: string;
  supplierId: string;
  status: 'Active' | 'Inactive';
}

/**
 * Customer Types
 */
export type CustomerType = 
  | 'Retail'
  | 'Wholesale'
  | 'Super Market'
  | 'Supermarket'
  | 'Retail Shop' 
  | 'Wholesale Shop' 
  | 'Hotel' 
  | 'Restaurant' 
  | 'Distributor'
  | 'Shop'; // backwards compatibility

export interface Customer {
  id: string;
  name: string;
  customerCode: string;
  mobile: string;
  whatsApp: string;
  address: string;
  googleMapLocation?: string; // URL or coordinates
  creditLimit: number;
  outstandingBalance: number;
  dueAmount?: number;
  overdueDays?: number;
  isBlocked?: boolean;
  openingBalance?: number;
  area: string;
  routeId: string;
  deliveryDay: string; // e.g., Monday, Wednesday
  customerType: CustomerType;
  // Shop Discount System
  fixedDiscountPercent?: number; // Fixed Discount (%)
  fixedDiscountAmount?: number;  // Fixed Discount Amount
  specialProductPrices?: Record<string, number>; // productId -> specialPrice
  paymentDueDays?: number;       // Payment Due Days
}

export interface DiscountHistoryEntry {
  id: string;
  customerId: string;
  customerName: string;
  changedBy: string;
  date: string;
  time: string;
  oldValue: string;
  newValue: string;
}

/**
 * Return Management
 */
export type ReturnType = 'Customer Return' | 'Delivery Return' | 'Expired Product Return' | 'Damaged Product Return' | 'Supplier Return' | 'Exchange';
export type ReturnStatus = 'Pending Approval' | 'Approved' | 'Rejected';

export interface ProductReturn {
  id: string;
  returnNumber: string;
  invoiceNumber: string;
  customerId: string;
  productId: string;
  quantity: number;
  reason: string;
  returnType: ReturnType;
  returnDate: string;
  photoUpload?: string; // base64
  notes?: string;
  refundAmount: number;
  replacementQty: number;
  approvalStatus: ReturnStatus;
  approvedBy?: string;
  dateApproved?: string;
}

/**
 * Customer Ledger Entry
 */
export interface LedgerEntry {
  id: string;
  customerId: string;
  date: string;
  type: 'Opening Balance' | 'Invoice' | 'Payment' | 'Return' | 'Discount';
  referenceId: string; // Order ID, Return ID, etc.
  referenceNo: string; // Order Number, Return Number, Receipt Number
  description: string;
  debit: number;  // increases outstanding
  credit: number; // decreases outstanding
  runningBalance: number;
}

/**
 * Delivery Routes
 */
export interface DeliveryRoute {
  id: string;
  routeNameSi: string;
  routeNameEn: string;
  driverId: string; // User ID (Delivery Rider / driver)
  vehicleId: string;
  orderIds: string[];
  deliverySequence: string[]; // Ordered list of Customer IDs
  status: 'Pending' | 'Active' | 'Completed';
}

/**
 * Order Status
 */
export type OrderStatus = 'Pending' | 'Preparing' | 'Packed' | 'Out for Delivery' | 'Delivered' | 'Returned' | 'Cancelled';

export type PaymentMethod = 'Cash' | 'Card' | 'Bank Transfer' | 'Credit';

export interface OrderItem {
  productId: string;
  quantity: number;
  price: number;
  discount: number; // custom discount per item
}

export interface Order {
  id: string;
  orderNumber: string;
  customerId: string;
  orderDate: string;
  deliveryDate: string;
  items: OrderItem[];
  subtotal: number;
  discountType: 'Percentage' | 'Fixed';
  discountValue: number;
  tax: number;
  deliveryCharge: number;
  total: number;
  paymentMethod: PaymentMethod;
  paymentStatus: 'Paid' | 'Unpaid' | 'Partially Paid';
  status: OrderStatus;
  notes?: string;
  routeId?: string;
  riderId?: string;
  signatureProof?: string; // base64 or URL
  photoProof?: string; // base64 or URL
  createdBy: string; // User ID
  partialDeliveredQty?: Record<string, number>; // productId -> actual delivered qty if partial
  deliveryReturnReason?: string; // explanation for returns
}

/**
 * Stock Management Types
 */
export type StockTransactionType = 'Stock In' | 'Stock Out' | 'Damage' | 'Expired' | 'Return' | 'Adjustment' | 'Transfer';

export interface StockTransaction {
  id: string;
  productId: string;
  type: StockTransactionType;
  quantity: number;
  date: string;
  time?: string;
  batchNumber?: string;
  reason?: string;
  referenceId?: string; // e.g. Purchase Order ID or Order ID
  createdBy: string; // Name or ID
}

/**
 * Supplier Management
 */
export interface Supplier {
  id: string;
  name: string;
  contactName: string;
  phone: string;
  email: string;
  address: string;
  outstandingBalance: number;
}

export interface PurchaseOrder {
  id: string;
  poNumber: string;
  supplierId: string;
  date: string;
  items: {
    productId: string;
    quantity: number;
    costPrice: number;
  }[];
  total: number;
  status: 'Draft' | 'Sent' | 'Received' | 'Cancelled';
}

/**
 * Expense Management
 */
export type ExpenseCategory = 'Fuel' | 'Salary' | 'Electricity' | 'Water' | 'Transport' | 'Maintenance' | 'Office' | 'Other';

export interface Expense {
  id: string;
  category: ExpenseCategory;
  amount: number;
  date: string;
  description: string;
  referenceNo?: string;
  createdBy: string;
}

/**
 * Employee Management
 */
export interface Employee {
  id: string;
  userId?: string;
  name: string;
  nic: string;
  phone: string;
  address: string;
  designation: string;
  joinedDate: string;
  salary: number;
  commissionRate: number; // e.g., percentage for riders/reps
  status: 'Active' | 'Inactive';
}

/**
 * Vehicle Management
 */
export interface Vehicle {
  id: string;
  vehicleNumber: string;
  vehicleType: string; // e.g. Three-wheeler, Truck, Bike
  insuranceExpiry: string;
  licenseExpiry: string;
  lastServiceDate: string;
  status: 'Active' | 'Under Repair' | 'Inactive';
}

/**
 * Audit / Activity Log
 */
export interface AuditLog {
  id: string;
  timestamp: string;
  userId: string;
  username: string;
  action: string;
  details: string;
  ipAddress?: string;
  device?: string;
}

/**
 * Approval System
 */
export interface PendingApproval {
  id: string;
  type: 'Price Change' | 'Large Discount' | 'Product Return' | 'Stock Adjustment' | 'Invoice Cancellation' | 'Delete Operation';
  requestedBy: string;
  requestedAt: string;
  details: string;
  payload: any;
  status: 'Pending' | 'Approved' | 'Rejected';
  approvedBy?: string;
  actionedAt?: string;
}

