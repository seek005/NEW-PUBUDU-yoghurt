import fs from 'fs';
import path from 'path';
import { 
  User, Product, Customer, DeliveryRoute, Order, StockTransaction, 
  Supplier, PurchaseOrder, Expense, Employee, Vehicle, AuditLog,
  UserRole, UserPermissions, ProductReturn, LedgerEntry, PendingApproval, DiscountHistoryEntry
} from '../src/types';

export function getDefaultPermissionsForRole(role: UserRole): UserPermissions {
  const isOwnerOrAdmin = role === 'Owner' || role === 'Admin';
  const isSubManager = role === 'Sub Manager';
  const isSalesManager = role === 'Sales Manager';
  const isCashier = role === 'Cashier';
  const isDeliveryManager = role === 'Delivery Manager';
  const isDeliveryRider = role === 'Delivery Rider';
  const isStoreKeeper = role === 'Store Keeper';
  const isAccountant = role === 'Accountant';
  const isSalesRepresentative = role === 'Sales Representative';

  return {
    dashboard: true,

    // Sales
    viewSales: isOwnerOrAdmin || isSubManager || isSalesManager || isCashier || isAccountant || isSalesRepresentative,
    createSales: isOwnerOrAdmin || isSubManager || isSalesManager || isCashier || isSalesRepresentative,
    editSales: isOwnerOrAdmin || isSubManager || isSalesManager,
    deleteSales: isOwnerOrAdmin,

    // Products
    viewProducts: true,
    addProducts: isOwnerOrAdmin || isSubManager,
    editProducts: isOwnerOrAdmin || isSubManager,
    deleteProducts: isOwnerOrAdmin,

    // Customers
    viewCustomers: !isDeliveryRider,
    addCustomers: isOwnerOrAdmin || isSubManager || isSalesManager || isSalesRepresentative || isCashier,
    editCustomers: isOwnerOrAdmin || isSubManager || isSalesManager,
    deleteCustomers: isOwnerOrAdmin,

    // Suppliers
    viewSuppliers: isOwnerOrAdmin || isSubManager || isStoreKeeper || isAccountant,
    addSuppliers: isOwnerOrAdmin || isSubManager || isStoreKeeper,
    editSuppliers: isOwnerOrAdmin || isSubManager || isStoreKeeper,
    deleteSuppliers: isOwnerOrAdmin,

    // Purchases
    viewPurchases: isOwnerOrAdmin || isSubManager || isStoreKeeper || isAccountant,
    createPurchases: isOwnerOrAdmin || isSubManager || isStoreKeeper,
    editPurchases: isOwnerOrAdmin || isSubManager,
    deletePurchases: isOwnerOrAdmin,

    // Stock
    viewStock: !isDeliveryRider,
    stockAdjustment: isOwnerOrAdmin || isSubManager || isStoreKeeper,
    stockTransfer: isOwnerOrAdmin || isSubManager || isStoreKeeper,
    stockReturn: isOwnerOrAdmin || isSubManager || isStoreKeeper || isDeliveryManager,

    // Delivery
    viewDelivery: true,
    assignDelivery: isOwnerOrAdmin || isSubManager || isDeliveryManager,
    completeDelivery: isOwnerOrAdmin || isSubManager || isDeliveryManager || isDeliveryRider,
    deliveryReturn: isOwnerOrAdmin || isSubManager || isDeliveryManager || isDeliveryRider,

    // Reports
    viewReports: isOwnerOrAdmin || isSubManager || isSalesManager || isAccountant,
    dailyReport: isOwnerOrAdmin || isSubManager || isSalesManager || isAccountant,
    monthlyReport: isOwnerOrAdmin || isSubManager || isAccountant,
    profitReport: isOwnerOrAdmin,

    // Expenses
    viewExpenses: isOwnerOrAdmin || isSubManager || isAccountant,
    addExpenses: isOwnerOrAdmin || isSubManager || isAccountant || isCashier || isSalesManager,
    editExpenses: isOwnerOrAdmin || isSubManager || isAccountant,
    deleteExpenses: isOwnerOrAdmin,

    // Employees
    viewEmployees: isOwnerOrAdmin || isSubManager || isAccountant,
    manageEmployees: isOwnerOrAdmin || isSubManager,

    // User Accounts
    viewUserAccounts: isOwnerOrAdmin,
    createUsers: isOwnerOrAdmin,
    editUsers: isOwnerOrAdmin,
    deleteUsers: isOwnerOrAdmin,

    // Backup & Restore
    backupDatabase: isOwnerOrAdmin,
    restoreDatabase: isOwnerOrAdmin,

    // Company settings
    companySettings: isOwnerOrAdmin,

    // Special/Overriding actions
    changeProductPrices: isOwnerOrAdmin,
    giveCustomerDiscount: isOwnerOrAdmin,
    approveProductReturn: isOwnerOrAdmin || isSubManager || isDeliveryManager,
    cancelInvoice: isOwnerOrAdmin || isSubManager,
    deleteInvoice: isOwnerOrAdmin,
    viewFinancialReports: isOwnerOrAdmin || isAccountant,
    exportPdf: !isDeliveryRider,
    exportExcel: isOwnerOrAdmin || isSubManager || isAccountant
  };
}

// Password is 'password123' or 'admin'
const INITIAL_USERS: User[] = [
  { id: 'usr_owner', username: 'owner', name: 'Mr. Pubudu Karunaratne', role: 'Owner', phone: '0777890123', email: 'owner@newpubudu.com', status: 'Active', permissions: getDefaultPermissionsForRole('Owner') },
  { id: 'usr_admin', username: 'admin', name: 'Admin Pubudu', role: 'Admin', phone: '0771234567', email: 'admin@newpubudu.com', status: 'Active', permissions: getDefaultPermissionsForRole('Admin') },
  { id: 'usr_submanager', username: 'submanager', name: 'Naveen Fernando', role: 'Sub Manager', phone: '0778889990', email: 'naveen@newpubudu.com', status: 'Active', permissions: getDefaultPermissionsForRole('Sub Manager') },
  { id: 'usr_manager', username: 'manager', name: 'Nuwan Perera', role: 'Sub Manager', phone: '0772345678', email: 'manager@newpubudu.com', status: 'Active', permissions: getDefaultPermissionsForRole('Sub Manager') }, // map manager to Sub Manager for backward compatibility
  { id: 'usr_salesmanager', username: 'salesmanager', name: 'Rohan Silva', role: 'Sales Manager', phone: '0776543210', email: 'rohan@newpubudu.com', status: 'Active', permissions: getDefaultPermissionsForRole('Sales Manager') },
  { id: 'usr_cashier', username: 'cashier', name: 'Dilini Silva', role: 'Cashier', phone: '0773456789', email: 'cashier@newpubudu.com', status: 'Active', permissions: getDefaultPermissionsForRole('Cashier') },
  { id: 'usr_deliverymanager', username: 'deliverymanager', name: 'Upul Priyantha', role: 'Delivery Manager', phone: '0779998887', email: 'upul@newpubudu.com', status: 'Active', permissions: getDefaultPermissionsForRole('Delivery Manager') },
  { id: 'usr_rider1', username: 'rider1', name: 'Kasun Fernando', role: 'Delivery Rider', phone: '0774567890', email: 'kasun@newpubudu.com', status: 'Active', permissions: getDefaultPermissionsForRole('Delivery Rider') },
  { id: 'usr_rider2', username: 'rider2', name: 'Sunil Shantha', role: 'Delivery Rider', phone: '0775678901', email: 'sunil@newpubudu.com', status: 'Active', permissions: getDefaultPermissionsForRole('Delivery Rider') },
  { id: 'usr_storekeeper', username: 'storekeeper', name: 'Devinda Perera', role: 'Store Keeper', phone: '0771112223', email: 'devinda@newpubudu.com', status: 'Active', permissions: getDefaultPermissionsForRole('Store Keeper') },
  { id: 'usr_accountant', username: 'accountant', name: 'Kumara Jayasuriya', role: 'Accountant', phone: '0774445556', email: 'accountant@newpubudu.com', status: 'Active', permissions: getDefaultPermissionsForRole('Accountant') },
  { id: 'usr_sales', username: 'sales', name: 'Amila Rajapakse', role: 'Sales Representative', phone: '0776789012', email: 'amila@newpubudu.com', status: 'Active', permissions: getDefaultPermissionsForRole('Sales Representative') }
];

const INITIAL_SUPPLIERS: Supplier[] = [
  { id: 'sup_milco', name: 'Milco Private Limited', contactName: 'Nimal Jayasinghe', phone: '0112581452', email: 'info@milco.lk', address: 'Narahenpita, Colombo 05', outstandingBalance: 125000.00 },
  { id: 'sup_richlife', name: 'Richlife Dairies', contactName: 'Saman Kumara', phone: '0112456789', email: 'sales@richlife.lk', address: 'Pannipitiya, Sri Lanka', outstandingBalance: 45000.00 }
];

const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'prod_yoghurt_vanilla',
    nameSi: 'වැනිලා යෝගට්',
    nameEn: 'Vanilla Yoghurt',
    category: 'Yoghurt',
    imageUrl: 'https://images.unsplash.com/photo-1571244856353-4f6603d7cd51?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3',
    description: 'Fresh vanilla yoghurt cup made from 100% fresh milk.',
    costPrice: 45.00,
    sellingPrice: 60.00,
    wholesalePrice: 52.00,
    retailPrice: 60.00,
    barcode: '4796001230010',
    qrCode: 'qr_vanilla_yog',
    sku: 'NP-YOG-01',
    minimumStock: 100,
    currentStock: 2500,
    unit: 'Cups',
    expiryDate: '2026-08-15',
    manufacturingDate: '2026-07-10',
    batchNumber: 'B-YOG-88',
    supplierId: 'sup_milco',
    status: 'Active'
  },
  {
    id: 'prod_yoghurt_mango',
    nameSi: 'අඹ යෝගට්',
    nameEn: 'Mango Yoghurt',
    category: 'Yoghurt',
    imageUrl: 'https://images.unsplash.com/photo-1563227812-0ea4c22e6cc8?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3',
    description: 'Sweet and tangy mango flavored yoghurt.',
    costPrice: 50.00,
    sellingPrice: 65.00,
    wholesalePrice: 57.00,
    retailPrice: 65.00,
    barcode: '4796001230027',
    qrCode: 'qr_mango_yog',
    sku: 'NP-YOG-02',
    minimumStock: 50,
    currentStock: 1200,
    unit: 'Cups',
    expiryDate: '2026-08-15',
    manufacturingDate: '2026-07-10',
    batchNumber: 'B-YOG-89',
    supplierId: 'sup_milco',
    status: 'Active'
  },
  {
    id: 'prod_curd_pot',
    nameSi: 'මුදවපු කිරි හට්ටිය',
    nameEn: 'Curd Clay Pot',
    category: 'Curd',
    imageUrl: 'https://images.unsplash.com/photo-1488477181946-6428a0291777?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3',
    description: 'Traditional Sri Lankan curd in a clay pot.',
    costPrice: 280.00,
    sellingPrice: 380.00,
    wholesalePrice: 330.00,
    retailPrice: 380.00,
    barcode: '4796001230034',
    qrCode: 'qr_curd_pot',
    sku: 'NP-CRD-01',
    minimumStock: 20,
    currentStock: 15, // trigger low stock alert
    unit: 'Clay Pots',
    expiryDate: '2026-08-30',
    manufacturingDate: '2026-07-09',
    batchNumber: 'B-CRD-12',
    supplierId: 'sup_richlife',
    status: 'Active'
  },
  {
    id: 'prod_flav_chocolate',
    nameSi: 'චොකලට් රස කළ කිරි',
    nameEn: 'Chocolate Flavoured Milk',
    category: 'Flavoured Milk',
    imageUrl: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3',
    description: 'Delicious premium chocolate flavoured milk bottle.',
    costPrice: 70.00,
    sellingPrice: 90.00,
    wholesalePrice: 80.00,
    retailPrice: 90.00,
    barcode: '4796001230041',
    qrCode: 'qr_flav_choc',
    sku: 'NP-FM-01',
    minimumStock: 50,
    currentStock: 450,
    unit: 'Bottles',
    expiryDate: '2026-10-10',
    manufacturingDate: '2026-07-10',
    batchNumber: 'B-FM-05',
    supplierId: 'sup_milco',
    status: 'Active'
  },
  {
    id: 'prod_fresh_milk_1l',
    nameSi: 'නැවුම් කිරි ලීටරය',
    nameEn: 'Fresh Milk 1L',
    category: 'Fresh Milk',
    imageUrl: 'https://images.unsplash.com/photo-1563636619-e9143da7973b?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3',
    description: 'Pure pasteurized fresh milk packet (1 Liter).',
    costPrice: 200.00,
    sellingPrice: 260.00,
    wholesalePrice: 230.00,
    retailPrice: 260.00,
    barcode: '4796001230058',
    qrCode: 'qr_fresh_1l',
    sku: 'NP-MILK-01',
    minimumStock: 30,
    currentStock: 200,
    unit: 'Packets',
    expiryDate: '2026-07-20',
    manufacturingDate: '2026-07-10',
    batchNumber: 'B-MILK-42',
    supplierId: 'sup_richlife',
    status: 'Active'
  }
];

const INITIAL_VEHICLES: Vehicle[] = [
  { id: 'veh_1', vehicleNumber: 'WP LH-4521', vehicleType: 'Tata Ace Freezer Truck', insuranceExpiry: '2027-01-15', licenseExpiry: '2027-01-15', lastServiceDate: '2026-06-10', status: 'Active' },
  { id: 'veh_2', vehicleNumber: 'WP EP-8895', vehicleType: 'Bajaj RE Three Wheeler', insuranceExpiry: '2026-12-20', licenseExpiry: '2026-12-20', lastServiceDate: '2026-07-01', status: 'Active' }
];

const INITIAL_ROUTES: DeliveryRoute[] = [
  { id: 'route_gampaha', routeNameSi: 'ගම්පහ - යක්කල', routeNameEn: 'Gampaha - Yakkala', driverId: 'usr_rider1', vehicleId: 'veh_1', orderIds: ['ord_001', 'ord_002'], deliverySequence: ['cust_royal_hotel', 'cust_perera_stores'], status: 'Active' },
  { id: 'route_kadawatha', routeNameSi: 'කඩවත - කිරිල්ලවල', routeNameEn: 'Kadawatha - Kirillawala', driverId: 'usr_rider2', vehicleId: 'veh_2', orderIds: [], deliverySequence: ['cust_nilwala_super'], status: 'Pending' }
];

const INITIAL_CUSTOMERS: Customer[] = [
  { id: 'cust_perera_stores', name: 'Perera Retailers', customerCode: 'NP-CUST-101', mobile: '0711112222', whatsApp: '0711112222', address: 'No. 24, Kandy Road, Yakkala', googleMapLocation: 'https://maps.google.com/?q=7.0911,80.0381', creditLimit: 50000.00, outstandingBalance: 12500.00, area: 'Yakkala', routeId: 'route_gampaha', deliveryDay: 'Monday', customerType: 'Shop' },
  { id: 'cust_royal_hotel', name: 'Royal Regency Hotel', customerCode: 'NP-CUST-102', mobile: '0713334444', whatsApp: '0713334444', address: 'No. 112, Colombo Road, Gampaha', googleMapLocation: 'https://maps.google.com/?q=7.0873,80.0104', creditLimit: 150000.00, outstandingBalance: 45000.00, area: 'Gampaha', routeId: 'route_gampaha', deliveryDay: 'Monday', customerType: 'Hotel' },
  { id: 'cust_nilwala_super', name: 'Nilwala Supermarket', customerCode: 'NP-CUST-103', mobile: '0715556666', whatsApp: '', address: 'No. 45, Court Road, Kadawatha', googleMapLocation: '', creditLimit: 200000.00, outstandingBalance: 0.00, area: 'Kadawatha', routeId: 'route_kadawatha', deliveryDay: 'Tuesday', customerType: 'Super Market' }
];

const INITIAL_ORDERS: Order[] = [
  {
    id: 'ord_001',
    orderNumber: 'NP-ORD-5001',
    customerId: 'cust_perera_stores',
    orderDate: '2026-07-10T09:30:00.000Z',
    deliveryDate: '2026-07-11',
    items: [
      { productId: 'prod_yoghurt_vanilla', quantity: 200, price: 60.00, discount: 2.00 },
      { productId: 'prod_flav_chocolate', quantity: 50, price: 90.00, discount: 0.00 }
    ],
    subtotal: 16500.00,
    discountType: 'Fixed',
    discountValue: 400.00,
    tax: 0.00,
    deliveryCharge: 150.00,
    total: 16250.00,
    paymentMethod: 'Cash',
    paymentStatus: 'Paid',
    status: 'Delivered',
    notes: 'Please deliver before 10 AM',
    routeId: 'route_gampaha',
    riderId: 'usr_rider1',
    signatureProof: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAQAAAAEACAYAAABccqhmAA...',
    photoProof: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=500&auto=format&fit=crop&q=60',
    createdBy: 'usr_cashier'
  },
  {
    id: 'ord_002',
    orderNumber: 'NP-ORD-5002',
    customerId: 'cust_royal_hotel',
    orderDate: '2026-07-10T11:45:00.000Z',
    deliveryDate: '2026-07-11',
    items: [
      { productId: 'prod_curd_pot', quantity: 30, price: 380.00, discount: 10.00 },
      { productId: 'prod_yoghurt_mango', quantity: 150, price: 65.00, discount: 0.00 }
    ],
    subtotal: 21150.00,
    discountType: 'Percentage',
    discountValue: 5, // 5% discount
    tax: 0.00,
    deliveryCharge: 300.00,
    total: 20392.50,
    paymentMethod: 'Credit',
    paymentStatus: 'Unpaid',
    status: 'Out for Delivery',
    notes: 'Hand over to storekeeper Saranath',
    routeId: 'route_gampaha',
    riderId: 'usr_rider1',
    createdBy: 'usr_cashier'
  },
  {
    id: 'ord_003',
    orderNumber: 'NP-ORD-5003',
    customerId: 'cust_nilwala_super',
    orderDate: '2026-07-10T12:00:00.000Z',
    deliveryDate: '2026-07-12',
    items: [
      { productId: 'prod_yoghurt_vanilla', quantity: 500, price: 60.00, discount: 5.00 },
      { productId: 'prod_fresh_milk_1l', quantity: 100, price: 260.00, discount: 0.00 }
    ],
    subtotal: 53500.00,
    discountType: 'Fixed',
    discountValue: 1500.00,
    tax: 0.00,
    deliveryCharge: 500.00,
    total: 52500.00,
    paymentMethod: 'Bank Transfer',
    paymentStatus: 'Unpaid',
    status: 'Preparing',
    notes: 'High priority order',
    routeId: 'route_kadawatha',
    riderId: 'usr_rider2',
    createdBy: 'usr_manager'
  }
];

const INITIAL_EXPENSES: Expense[] = [
  { id: 'exp_1', category: 'Fuel', amount: 4500.00, date: '2026-07-09', description: 'Fuel for Gampaha freezer truck (WP LH-4521)', referenceNo: 'C-88941', createdBy: 'usr_manager' },
  { id: 'exp_2', category: 'Electricity', amount: 18500.00, date: '2026-07-05', description: 'Electricity bill for cold storage unit', referenceNo: 'E-55122', createdBy: 'usr_manager' },
  { id: 'exp_3', category: 'Salary', amount: 45000.00, date: '2026-07-01', description: 'Monthly salary advance - kasun Fernando', referenceNo: 'S-1011', createdBy: 'usr_admin' }
];

const INITIAL_EMPLOYEES: Employee[] = [
  { id: 'emp_1', name: 'Kasun Fernando', nic: '199512345678', phone: '0774567890', address: '12/A, Yakkala Road, Gampaha', designation: 'Delivery Rider', joinedDate: '2024-02-01', salary: 55000, commissionRate: 2.0, status: 'Active' },
  { id: 'emp_2', name: 'Dilini Silva', nic: '199854321098', phone: '0773456789', address: 'No. 4, Temple Road, Kadawatha', designation: 'Cashier', joinedDate: '2025-05-15', salary: 45000, commissionRate: 0.0, status: 'Active' }
];

const INITIAL_AUDIT: AuditLog[] = [
  { id: 'log_1', timestamp: '2026-07-10T08:00:00.000Z', userId: 'usr_admin', username: 'admin', action: 'Login', details: 'Admin logged in successfully.' },
  { id: 'log_2', timestamp: '2026-07-10T09:35:00.000Z', userId: 'usr_cashier', username: 'cashier', action: 'Create Order', details: 'Created Order NP-ORD-5001' }
];

interface DatabaseSchema {
  users: User[];
  products: Product[];
  customers: Customer[];
  routes: DeliveryRoute[];
  orders: Order[];
  stockTransactions: StockTransaction[];
  purchaseOrders: PurchaseOrder[];
  suppliers: Supplier[];
  expenses: Expense[];
  employees: Employee[];
  vehicles: Vehicle[];
  auditLogs: AuditLog[];
  productReturns: ProductReturn[];
  ledgerEntries: LedgerEntry[];
  pendingApprovals: PendingApproval[];
  discountHistory: DiscountHistoryEntry[];
}

const DB_FILE = path.join(process.cwd(), 'src', 'db.json');

class DatabaseStore {
  private db: DatabaseSchema;

  constructor() {
    this.db = {
      users: INITIAL_USERS,
      products: INITIAL_PRODUCTS,
      customers: INITIAL_CUSTOMERS,
      routes: INITIAL_ROUTES,
      orders: INITIAL_ORDERS,
      stockTransactions: [],
      purchaseOrders: [],
      suppliers: INITIAL_SUPPLIERS,
      expenses: INITIAL_EXPENSES,
      employees: INITIAL_EMPLOYEES,
      vehicles: INITIAL_VEHICLES,
      auditLogs: INITIAL_AUDIT,
      productReturns: [],
      ledgerEntries: [],
      pendingApprovals: [],
      discountHistory: []
    };
    this.load();
  }

  private load() {
    try {
      if (fs.existsSync(DB_FILE)) {
        const fileContent = fs.readFileSync(DB_FILE, 'utf-8');
        const loadedData = JSON.parse(fileContent);
        // Merge to ensure structure is valid
        this.db = { ...this.db, ...loadedData };
      } else {
        this.save();
      }
    } catch (e) {
      console.error('Error loading DB file, using defaults', e);
      this.save();
    }
  }

  private save() {
    try {
      const dir = path.dirname(DB_FILE);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      fs.writeFileSync(DB_FILE, JSON.stringify(this.db, null, 2), 'utf-8');
    } catch (e) {
      console.error('Error saving DB file', e);
    }
  }

  // Generic getter/setters
  public getCollection<K extends keyof DatabaseSchema>(key: K): DatabaseSchema[K] {
    this.load();
    return this.db[key];
  }

  public saveCollection<K extends keyof DatabaseSchema>(key: K, data: DatabaseSchema[K]) {
    this.db[key] = data;
    this.save();
  }

  public logActivity(userId: string, username: string, action: string, details: string, ipAddress?: string, device?: string) {
    const log: AuditLog = {
      id: `log_${Date.now()}`,
      timestamp: new Date().toISOString(),
      userId,
      username,
      action,
      details,
      ipAddress: ipAddress || '192.168.1.10',
      device: device || 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/120.0.0.0'
    };
    const logs = this.getCollection('auditLogs');
    logs.unshift(log); // newest first
    this.saveCollection('auditLogs', logs.slice(0, 1000)); // keep max 1000 logs
  }
}

export const dbStore = new DatabaseStore();
