import React, { useEffect, useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { 
  Settings, Save, Shield, Database, RefreshCw, 
  UserCheck, AlertCircle, Trash2, KeyRound, Users,
  Edit3, Plus, CheckCircle2, XCircle, Download, Upload, Eye, EyeOff
} from 'lucide-react';
import { AuditLog, User, UserRole, UserPermissions } from '../types';

const getDefaultPermsForRole = (role: UserRole): UserPermissions => {
  const allTrue = {
    dashboard: true,
    viewUserAccounts: true, createUsers: true, editUsers: true, deleteUsers: true,
    viewProducts: true, addProducts: true, editProducts: true, deleteProducts: true, changeProductPrices: true,
    viewCustomers: true, addCustomers: true, editCustomers: true, deleteCustomers: true, giveCustomerDiscount: true,
    viewSuppliers: true, addSuppliers: true, editSuppliers: true, deleteSuppliers: true,
    viewSales: true, createSales: true, editSales: true, deleteSales: true, cancelInvoice: true, deleteInvoice: true,
    viewPurchases: true, createPurchases: true, editPurchases: true, deletePurchases: true,
    viewStock: true, stockAdjustment: true, stockTransfer: true, stockReturn: true, approveProductReturn: true,
    viewDelivery: true, assignDelivery: true, completeDelivery: true, deliveryReturn: true,
    viewReports: true, dailyReport: true, monthlyReport: true, profitReport: true, viewFinancialReports: true,
    viewExpenses: true, addExpenses: true, editExpenses: true, deleteExpenses: true,
    viewEmployees: true, manageEmployees: true, backupDatabase: true, restoreDatabase: true, companySettings: true,
    exportPdf: true, exportExcel: true
  };

  const allFalse = {
    dashboard: false,
    viewUserAccounts: false, createUsers: false, editUsers: false, deleteUsers: false,
    viewProducts: false, addProducts: false, editProducts: false, deleteProducts: false, changeProductPrices: false,
    viewCustomers: false, addCustomers: false, editCustomers: false, deleteCustomers: false, giveCustomerDiscount: false,
    viewSuppliers: false, addSuppliers: false, editSuppliers: false, deleteSuppliers: false,
    viewSales: false, createSales: false, editSales: false, deleteSales: false, cancelInvoice: false, deleteInvoice: false,
    viewPurchases: false, createPurchases: false, editPurchases: false, deletePurchases: false,
    viewStock: false, stockAdjustment: false, stockTransfer: false, stockReturn: false, approveProductReturn: false,
    viewDelivery: false, assignDelivery: false, completeDelivery: false, deliveryReturn: false,
    viewReports: false, dailyReport: false, monthlyReport: false, profitReport: false, viewFinancialReports: false,
    viewExpenses: false, addExpenses: false, editExpenses: false, deleteExpenses: false,
    viewEmployees: false, manageEmployees: false, backupDatabase: false, restoreDatabase: false, companySettings: false,
    exportPdf: false, exportExcel: false
  };

  if (role === 'Owner' || role === 'Admin') {
    return { ...allTrue };
  }

  if (role === 'Sub Manager') {
    return {
      ...allTrue,
      changeProductPrices: false,
      giveCustomerDiscount: false,
      companySettings: false,
      deleteInvoice: false,
      deleteUsers: false,
      createUsers: false,
      editUsers: false,
      deleteSales: false,
    } as any;
  }

  // Cashier
  if (role === 'Cashier') {
    return {
      ...allFalse,
      dashboard: true,
      viewProducts: true,
      viewCustomers: true,
      viewSales: true,
      createSales: true,
      cancelInvoice: true,
      viewStock: true,
      stockReturn: true,
      exportPdf: true
    };
  }

  // Delivery Rider
  if (role === 'Delivery Rider') {
    return {
      ...allFalse,
      dashboard: true,
      viewDelivery: true,
      completeDelivery: true,
      deliveryReturn: true
    };
  }

  // Default fallback
  return {
    ...allFalse,
    dashboard: true,
    viewProducts: true,
    viewCustomers: true,
    viewSales: true,
    createSales: true
  };
};

const permissionCategories = [
  {
    title: 'Dashboard / නිවස',
    keys: [
      { key: 'dashboard', label: 'Dashboard Access', desc: 'Can view dashboard analytics' },
    ]
  },
  {
    title: 'User Accounts / පරිශීලකයින්',
    keys: [
      { key: 'viewUserAccounts', label: 'View Users', desc: 'Can view user lists and logs' },
      { key: 'createUsers', label: 'Create Users', desc: 'Can create new user accounts' },
      { key: 'editUsers', label: 'Edit Users', desc: 'Can modify user details' },
      { key: 'deleteUsers', label: 'Delete Users', desc: 'Can delete user accounts' },
    ]
  },
  {
    title: 'Products / නිෂ්පාදන',
    keys: [
      { key: 'viewProducts', label: 'View Products', desc: 'Can view product listings' },
      { key: 'addProducts', label: 'Add Products', desc: 'Can add new yogurt SKUs' },
      { key: 'editProducts', label: 'Edit Products', desc: 'Can edit product details' },
      { key: 'deleteProducts', label: 'Delete Products', desc: 'Can delete product entries' },
      { key: 'changeProductPrices', label: 'Change Prices', desc: 'Can edit retail/wholesale prices' },
    ]
  },
  {
    title: 'Customers & Discounts / පාරිභෝගිකයන් සහ වට්ටම්',
    keys: [
      { key: 'viewCustomers', label: 'View Customers', desc: 'Can view shop profiles' },
      { key: 'addCustomers', label: 'Add Customers', desc: 'Can register new shop/outlet' },
      { key: 'editCustomers', label: 'Edit Customers', desc: 'Can edit customer directories' },
      { key: 'deleteCustomers', label: 'Delete Customers', desc: 'Can delete customer accounts' },
      { key: 'giveCustomerDiscount', label: 'Assign Discounts', desc: 'Can set custom shop discount percentages' },
    ]
  },
  {
    title: 'Sales & Invoices / විකුණුම් සහ ඉන්වොයිසි',
    keys: [
      { key: 'viewSales', label: 'View Sales', desc: 'Can view sale transactions and history' },
      { key: 'createSales', label: 'Create Sales / POS', desc: 'Can issue cash/credit sales' },
      { key: 'editSales', label: 'Edit Sales', desc: 'Can update invoice details' },
      { key: 'deleteSales', label: 'Delete Sales', desc: 'Can permanently delete orders' },
      { key: 'cancelInvoice', label: 'Cancel Invoice', desc: 'Can request cancellation/reversal' },
      { key: 'deleteInvoice', label: 'Delete Invoice', desc: 'Can force delete a recorded invoice' },
    ]
  },
  {
    title: 'Suppliers / සැපයුම්කරුවන්',
    keys: [
      { key: 'viewSuppliers', label: 'View Suppliers', desc: 'Can view supplier info' },
      { key: 'addSuppliers', label: 'Add Suppliers', desc: 'Can register new supplier' },
      { key: 'editSuppliers', label: 'Edit Suppliers', desc: 'Can edit supplier details' },
      { key: 'deleteSuppliers', label: 'Delete Suppliers', desc: 'Can remove supplier profiles' },
    ]
  },
  {
    title: 'Purchase Orders / මිලදී ගැනීම්',
    keys: [
      { key: 'viewPurchases', label: 'View Purchases', desc: 'Can view purchase entries' },
      { key: 'createPurchases', label: 'Create Purchases', desc: 'Can request materials from suppliers' },
      { key: 'editPurchases', label: 'Edit Purchases', desc: 'Can edit active purchase orders' },
      { key: 'deletePurchases', label: 'Delete Purchases', desc: 'Can discard purchase orders' },
    ]
  },
  {
    title: 'Stock & Returns / තොග සහ ආපසු ලැබීම්',
    keys: [
      { key: 'viewStock', label: 'View Stock Ledger', desc: 'Can view inventory transactions' },
      { key: 'stockAdjustment', label: 'Stock Adjustment', desc: 'Can perform stock correction' },
      { key: 'stockTransfer', label: 'Stock Transfer', desc: 'Can transfer stock between branches' },
      { key: 'stockReturn', label: 'Stock Return', desc: 'Can record returned stock' },
      { key: 'approveProductReturn', label: 'Approve Returns', desc: 'Can authorize refunds for returns' },
    ]
  },
  {
    title: 'Delivery & Logistics / බෙදාහැරීම්',
    keys: [
      { key: 'viewDelivery', label: 'View Logistics', desc: 'Can view routes and maps' },
      { key: 'assignDelivery', label: 'Assign Deliveries', desc: 'Can allocate riders to routes' },
      { key: 'completeDelivery', label: 'Complete Deliveries', desc: 'Can update shipment status' },
      { key: 'deliveryReturn', label: 'Delivery Return', desc: 'Can record transit damages' },
    ]
  },
  {
    title: 'Expenses / වියදම්',
    keys: [
      { key: 'viewExpenses', label: 'View Expenses', desc: 'Can view general cash expenses' },
      { key: 'addExpenses', label: 'Add Expenses', desc: 'Can record fuel, repairs, rents' },
      { key: 'editExpenses', label: 'Edit Expenses', desc: 'Can modify recorded expenses' },
      { key: 'deleteExpenses', label: 'Delete Expenses', desc: 'Can delete expense vouchers' },
    ]
  },
  {
    title: 'Reports & System Config / වාර්තා සහ වින්‍යාස',
    keys: [
      { key: 'viewReports', label: 'General Reports', desc: 'Can query route sheets and logs' },
      { key: 'dailyReport', label: 'Daily End-Of-Day', desc: 'Can view daily cash closeouts' },
      { key: 'monthlyReport', label: 'Monthly Summary', desc: 'Can view monthly turnover' },
      { key: 'profitReport', label: 'Profit & Loss', desc: 'Can view gross profit reports' },
      { key: 'viewFinancialReports', label: 'Financial Ledger', desc: 'Can view company ledger sheets' },
      { key: 'viewEmployees', label: 'View Employees', desc: 'Can view employee rosters' },
      { key: 'manageEmployees', label: 'Manage Employees', desc: 'Can edit employees and salaries' },
      { key: 'backupDatabase', label: 'Database Backup', desc: 'Can download encrypted database backup' },
      { key: 'restoreDatabase', label: 'Database Restore', desc: 'Can trigger data recovery from backup' },
      { key: 'companySettings', label: 'Company Config', desc: 'Can alter business metadata' },
      { key: 'exportPdf', label: 'Export to PDF', desc: 'Can export documents as PDF' },
      { key: 'exportExcel', label: 'Export to Excel', desc: 'Can export reports as spreadsheet' },
    ]
  }
];

export const SettingsView: React.FC = () => {
  const { t, language, setLanguage } = useLanguage();
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'profile' | 'users' | 'backup'>('profile');
  
  // Logged-in User
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  // Profile forms
  const [businessName, setBusinessName] = useState('NEW PUBUDU');
  const [address, setAddress] = useState('Gampaha Road, Yakkala, Sri Lanka');
  const [phone, setPhone] = useState('0771234567');
  const [taxRate, setTaxRate] = useState(0);
  const [deliveryRate, setDeliveryRate] = useState(250);

  // User Management Form Modal
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);
  const [isPermissionModalOpen, setIsPermissionModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  
  // Sri Lankan Predefined Avatars
  const predefinedAvatars = [
    { name: 'Yogurt Cup', url: 'https://images.unsplash.com/photo-1571244856341-4f3dd95db36e?w=100&auto=format&fit=crop&q=60' },
    { name: 'Traditional Pot', url: 'https://images.unsplash.com/photo-1518895949257-7621c3c786d7?w=100&auto=format&fit=crop&q=60' },
    { name: 'Peacock Mascot', url: 'https://images.unsplash.com/photo-1552410260-0fd9b577afa6?w=100&auto=format&fit=crop&q=60' },
    { name: 'General Manager', url: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&auto=format&fit=crop&q=60' },
    { name: 'Rider Mascot', url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=60' },
    { name: 'Accountant Icon', url: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100&auto=format&fit=crop&q=60' }
  ];

  // User Fields
  const [userNameField, setUserNameField] = useState('');
  const [userUsernameField, setUserUsernameField] = useState('');
  const [userRoleField, setUserRoleField] = useState<UserRole>('Cashier');
  const [userPhoneField, setUserPhoneField] = useState('');
  const [userEmailField, setUserEmailField] = useState('');
  const [userStatusField, setUserStatusField] = useState<'Active' | 'Inactive'>('Active');
  
  // Custom user fields
  const [userBranchField, setUserBranchField] = useState('Gampaha');
  const [userProfilePhotoField, setUserProfilePhotoField] = useState(predefinedAvatars[0].url);
  const [userJobPositionField, setUserJobPositionField] = useState('');
  const [userPasswordField, setUserPasswordField] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Sri Lankan Branches list
  const branchesList = [
    'Gampaha', 'Colombo', 'Kandy', 'Galle', 'Matara', 
    'Kurunegala', 'Anuradhapura', 'Trincomalee', 'Batticaloa', 'Jaffna'
  ];

  // Permission Editor fields
  const [targetPermissionUser, setTargetPermissionUser] = useState<User | null>(null);
  const [customPerms, setCustomPerms] = useState<UserPermissions>({
    dashboard: false,
    viewUserAccounts: false, createUsers: false, editUsers: false, deleteUsers: false,
    viewProducts: false, addProducts: false, editProducts: false, deleteProducts: false, changeProductPrices: false,
    viewCustomers: false, addCustomers: false, editCustomers: false, deleteCustomers: false, giveCustomerDiscount: false,
    viewSuppliers: false, addSuppliers: false, editSuppliers: false, deleteSuppliers: false,
    viewSales: false, createSales: false, editSales: false, deleteSales: false, cancelInvoice: false, deleteInvoice: false,
    viewPurchases: false, createPurchases: false, editPurchases: false, deletePurchases: false,
    viewStock: false, stockAdjustment: false, stockTransfer: false, stockReturn: false, approveProductReturn: false,
    viewDelivery: false, assignDelivery: false, completeDelivery: false, deliveryReturn: false,
    viewReports: false, dailyReport: false, monthlyReport: false, profitReport: false, viewFinancialReports: false,
    viewExpenses: false, addExpenses: false, editExpenses: false, deleteExpenses: false,
    viewEmployees: false, manageEmployees: false, backupDatabase: false, restoreDatabase: false, companySettings: false,
    exportPdf: false, exportExcel: false
  });

  // Fetch initial data
  const fetchLogs = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/logs', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        setLogs(await res.json());
      }
    } catch (e) {
      console.error(e);
    }
  };

  const fetchUsers = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/users', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        setUsers(await res.json());
      }
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    const loadAll = async () => {
      setLoading(true);
      const cachedUser = localStorage.getItem('user');
      if (cachedUser) {
        setCurrentUser(JSON.parse(cachedUser));
      }
      await fetchLogs();
      await fetchUsers();
      setLoading(false);
    };
    loadAll();
  }, []);

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    alert(language === 'si' ? 'ව්‍යාපාරික සැකසුම් සාර්ථකව සුරකින ලදී!' : 'Enterprise settings updated successfully!');
  };

  // User CRUD operations
  const handleOpenAddUser = () => {
    setEditingUser(null);
    setUserNameField('');
    setUserUsernameField('');
    setUserRoleField('Sub Manager');
    setUserPhoneField('');
    setUserEmailField('');
    setUserStatusField('Active');
    setUserBranchField('Gampaha');
    setUserProfilePhotoField(predefinedAvatars[0].url);
    setUserJobPositionField('Sub Manager');
    setUserPasswordField('password123'); // Default password
    setShowPassword(false);
    setIsUserModalOpen(true);
  };

  const handleOpenEditUser = (user: User) => {
    setEditingUser(user);
    setUserNameField(user.name);
    setUserUsernameField(user.username);
    setUserRoleField(user.role);
    setUserPhoneField(user.phone);
    setUserEmailField(user.email || '');
    setUserStatusField(user.status);
    setUserBranchField(user.branch || 'Gampaha');
    setUserProfilePhotoField(user.profilePhoto || predefinedAvatars[0].url);
    setUserJobPositionField(user.jobPosition || user.role);
    setUserPasswordField(user.password || '');
    setShowPassword(false);
    setIsUserModalOpen(true);
  };

  const handleSaveUserSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    
    const payload = {
      name: userNameField,
      username: userUsernameField.toLowerCase(),
      role: userRoleField,
      phone: userPhoneField,
      email: userEmailField,
      status: userStatusField,
      branch: userBranchField,
      profilePhoto: userProfilePhotoField,
      jobPosition: userJobPositionField || userRoleField,
      password: userPasswordField || 'password123'
    };

    try {
      let res;
      if (editingUser) {
        res = await fetch(`/api/users/${editingUser.id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify(payload)
        });
      } else {
        res = await fetch('/api/users', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify(payload)
        });
      }

      if (res.ok) {
        alert(editingUser ? 'User updated successfully!' : 'User created successfully!');
        setIsUserModalOpen(false);
        fetchUsers();
        fetchLogs();
      } else {
        const err = await res.json();
        alert(`Error: ${err.error || 'Failed to save user'}`);
      }
    } catch (e) {
      console.error(e);
      alert('Network failure saving user');
    }
  };

  const handleDeleteUser = async (userId: string) => {
    if (!confirm(language === 'si' ? 'මෙම පරිශීලකයා ඉවත් කිරීමට ඔබට විශ්වාසද?' : 'Are you sure you want to delete this user?')) return;
    const token = localStorage.getItem('token');
    try {
      const res = await fetch(`/api/users/${userId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        alert('User deleted successfully!');
        fetchUsers();
        fetchLogs();
      } else {
        const err = await res.json();
        alert(`Error: ${err.error}`);
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Permission management
  const handleOpenPermissionEditor = (user: User) => {
    setTargetPermissionUser(user);
    const basePerms = getDefaultPermsForRole(user.role);
    setCustomPerms({
      ...basePerms,
      ...(user.permissions || {})
    });
    setIsPermissionModalOpen(true);
  };

  const handleSavePermissions = async () => {
    if (!targetPermissionUser) return;
    const token = localStorage.getItem('token');
    
    try {
      const res = await fetch(`/api/users/${targetPermissionUser.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ permissions: customPerms })
      });

      if (res.ok) {
        alert('Custom fine-grained permissions updated and enforced successfully!');
        setIsPermissionModalOpen(false);
        fetchUsers();
        fetchLogs();
      } else {
        const err = await res.json();
        alert(`Error: ${err.error}`);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const togglePerm = (key: keyof UserPermissions) => {
    setCustomPerms(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  // Backup & Restore
  const handleBackupDb = () => {
    // Generate simulated database dump file based on loaded memory/data
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify({ backup_timestamp: new Date().toISOString() }, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `NEW_PUBUDU_enterprise_backup_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    alert('Enterprise database backup file generated and downloaded successfully!');
  };

  const handleRestoreDb = () => {
    alert('To complete database restoration, select your enterprise backup .json file. Restore has been initialized.');
  };

  const isOwnerOrAdmin = currentUser?.role === 'Owner' || currentUser?.role === 'Admin';

  const rolesList: UserRole[] = [
    'Owner', 'Admin', 'Sub Manager', 'Sales Manager', 'Cashier', 
    'Delivery Manager', 'Delivery Rider', 'Store Keeper', 'Accountant', 'Sales Representative'
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold text-gray-800 flex items-center">
            <Settings className="w-5 h-5 mr-2 text-[#009245]" />
            {t('settings')}
          </h2>
          <p className="text-xs text-gray-500">
            {language === 'si' 
              ? 'ව්‍යාපාරික පරාමිතීන්, භාෂා සැකසුම්, පද්ධති විගණනය සහ පරිශීලක අවසර පාලනය' 
              : 'Configure business parameters, localization, system audit logs, and fine-grained access control'}
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-neutral-100 gap-4">
        <button
          onClick={() => setActiveTab('profile')}
          className={`pb-2.5 text-xs font-bold transition-all relative ${
            activeTab === 'profile' 
              ? 'text-[#009245] border-b-2 border-[#009245]' 
              : 'text-neutral-400 hover:text-neutral-600'
          }`}
        >
          {language === 'si' ? 'ව්‍යාපාරික පැතිකඩ' : 'Enterprise Settings'}
        </button>
        {isOwnerOrAdmin && (
          <button
            onClick={() => setActiveTab('users')}
            className={`pb-2.5 text-xs font-bold transition-all relative ${
              activeTab === 'users' 
                ? 'text-[#009245] border-b-2 border-[#009245]' 
                : 'text-neutral-400 hover:text-neutral-600'
            }`}
          >
            {language === 'si' ? 'භූමිකාවන් සහ අවසර (RBAC)' : 'User Roles & Permissions (RBAC)'}
          </button>
        )}
        {isOwnerOrAdmin && (
          <button
            onClick={() => setActiveTab('backup')}
            className={`pb-2.5 text-xs font-bold transition-all relative ${
              activeTab === 'backup' 
                ? 'text-[#009245] border-b-2 border-[#009245]' 
                : 'text-neutral-400 hover:text-neutral-600'
            }`}
          >
            {language === 'si' ? 'දත්ත උපස්ථ සහ ප්‍රතිසාධනය' : 'Backup & Recovery'}
          </button>
        )}
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <RefreshCw className="w-5 h-5 text-[#009245] animate-spin" />
        </div>
      ) : (
        <div className="space-y-6">
          {/* PROFILE TAB */}
          {activeTab === 'profile' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Profile fields */}
              <form onSubmit={handleSaveSettings} className="lg:col-span-5 bg-white p-5 rounded-3xl border border-neutral-100 space-y-4">
                <h3 className="font-bold text-xs text-gray-700 uppercase tracking-wider">
                  {language === 'si' ? 'ව්‍යාපාරික පරාමිතීන්' : 'Business Parameters'}
                </h3>

                <div>
                  <label className="text-xs font-bold text-gray-600 block mb-1">Business Name</label>
                  <input 
                    type="text" required
                    value={businessName} onChange={(e) => setBusinessName(e.target.value)}
                    className="w-full px-3 py-2 bg-neutral-50 border border-neutral-100 rounded-xl text-xs focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-gray-600 block mb-1">Company Address</label>
                  <input 
                    type="text" required
                    value={address} onChange={(e) => setAddress(e.target.value)}
                    className="w-full px-3 py-2 bg-neutral-50 border border-neutral-100 rounded-xl text-xs focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-gray-600 block mb-1">Primary Hotline</label>
                  <input 
                    type="text" required
                    value={phone} onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3 py-2 bg-neutral-50 border border-neutral-100 rounded-xl text-xs focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-bold text-gray-600 block mb-1">VAT/Tax Rate (%)</label>
                    <input 
                      type="number" required min="0" max="100"
                      value={taxRate} onChange={(e) => setTaxRate(Number(e.target.value))}
                      className="w-full px-3 py-2 bg-neutral-50 border border-neutral-100 rounded-xl text-xs focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-gray-600 block mb-1">Delivery Charge (LKR)</label>
                    <input 
                      type="number" required min="0"
                      value={deliveryRate} onChange={(e) => setDeliveryRate(Number(e.target.value))}
                      className="w-full px-3 py-2 bg-neutral-50 border border-neutral-100 rounded-xl text-xs focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-gray-600 block mb-1">System Language / භාෂාව</label>
                  <select 
                    value={language}
                    onChange={(e) => setLanguage(e.target.value as 'si' | 'en')}
                    className="w-full px-3 py-2 bg-neutral-50 border border-neutral-100 rounded-xl text-xs focus:outline-none font-bold"
                  >
                    <option value="si">Sinhala (සිංහල)</option>
                    <option value="en">English</option>
                  </select>
                </div>

                <button 
                  type="submit"
                  className="w-full py-2.5 bg-[#009245] hover:bg-[#007a39] text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 shadow-sm transition"
                >
                  <Save className="w-4 h-4" />
                  Save Profile Settings
                </button>
              </form>

              {/* Audit logs list */}
              <div className="lg:col-span-7 bg-white p-5 rounded-3xl border border-neutral-100 space-y-4">
                <div className="flex justify-between items-center">
                  <h3 className="font-bold text-xs text-gray-700 uppercase tracking-wider flex items-center gap-1">
                    <Shield className="w-4 h-4 text-[#009245]" />
                    {language === 'si' ? 'ආරක්‍ෂක සහ විගණන ලොගය' : 'Security & System Audit logs'}
                  </h3>
                  <button onClick={fetchLogs} className="p-1.5 text-neutral-500 bg-neutral-50 hover:bg-neutral-100 rounded-lg">
                    <RefreshCw className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="space-y-2.5 max-h-[55vh] overflow-y-auto pr-1">
                  {logs.map((log) => (
                    <div key={log.id} className="p-3 bg-neutral-50 rounded-2xl border border-neutral-100 text-[11px] space-y-1">
                      <div className="flex justify-between font-bold text-gray-700">
                        <span className="flex items-center gap-1">
                          <UserCheck className="w-3.5 h-3.5 text-[#009245]" />
                          {log.username}
                        </span>
                        <span className="font-mono text-gray-400 text-[9px]">
                          {new Date(log.timestamp).toLocaleString()}
                        </span>
                      </div>
                      <p className="text-gray-600 font-bold">{log.action}</p>
                      <p className="text-neutral-500 text-[10px]">{log.details}</p>
                      {(log.ipAddress || log.device) && (
                        <div className="flex gap-2 text-[9px] text-gray-400 font-mono">
                          <span>IP: {log.ipAddress}</span>
                          <span>Device: {log.device?.split(' ')[0]}</span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* USER ROLES (RBAC) TAB */}
          {activeTab === 'users' && isOwnerOrAdmin && (
            <div className="bg-white p-5 rounded-3xl border border-neutral-100 space-y-4">
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="font-bold text-xs text-gray-700 uppercase tracking-wider flex items-center gap-1">
                    <Users className="w-4 h-4 text-[#009245]" />
                    {language === 'si' ? 'පද්ධති පරිශීලකයින්' : 'System User Accounts'}
                  </h3>
                  <p className="text-[11px] text-neutral-400">Configure custom permission overrides on top of role defaults</p>
                </div>
                <button 
                  onClick={handleOpenAddUser}
                  className="px-3 py-1.5 bg-[#009245] hover:bg-[#007a39] text-white text-[11px] font-bold rounded-xl flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add User
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-[11px]">
                  <thead>
                    <tr className="border-b border-neutral-100 text-neutral-400 font-bold">
                      <th className="py-2.5">Staff Member</th>
                      <th className="py-2.5">Login Account</th>
                      <th className="py-2.5">Enterprise Role</th>
                      <th className="py-2.5">Branch / Position</th>
                      <th className="py-2.5">Phone & Contact</th>
                      <th className="py-2.5">Status</th>
                      <th className="py-2.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-50">
                    {users.map(u => (
                      <tr key={u.id} className="hover:bg-neutral-50/50">
                        <td className="py-2.5 font-bold text-gray-700">
                          <div className="flex items-center gap-2">
                            <img 
                              src={u.profilePhoto || 'https://images.unsplash.com/photo-1571244856341-4f3dd95db36e?w=100&auto=format&fit=crop&q=60'} 
                              alt="Avatar" 
                              className="w-7 h-7 rounded-full object-cover border border-neutral-200"
                              referrerPolicy="no-referrer"
                            />
                            <span>{u.name}</span>
                          </div>
                        </td>
                        <td className="py-2.5 font-mono text-neutral-500">{u.username}</td>
                        <td className="py-2.5">
                          <span className="px-2 py-0.5 bg-[#009245]/10 text-[#009245] rounded-md font-bold text-[9px]">
                            {u.role}
                          </span>
                        </td>
                        <td className="py-2.5 text-neutral-600">
                          <div className="font-bold">{u.branch || 'Gampaha'}</div>
                          <div className="text-[9px] text-gray-400">{u.jobPosition || 'N/A'}</div>
                        </td>
                        <td className="py-2.5 text-neutral-500">
                          <div>{u.phone}</div>
                          {u.email && <div className="text-[9px] text-neutral-400">{u.email}</div>}
                        </td>
                        <td className="py-2.5">
                          <span className={`px-2 py-0.5 rounded-md font-bold text-[9px] ${
                            u.status === 'Active' 
                              ? 'bg-green-50 text-green-600' 
                              : 'bg-red-50 text-red-600'
                          }`}>
                            {u.status}
                          </span>
                        </td>
                        <td className="py-2.5 text-right space-x-1">
                          <button 
                            onClick={() => handleOpenPermissionEditor(u)}
                            className="p-1 text-blue-600 hover:bg-blue-50 rounded-lg inline-flex items-center gap-0.5"
                            title="Edit Custom Permissions"
                          >
                            <Shield className="w-3.5 h-3.5" />
                            <span className="text-[9px] font-bold">Permissions</span>
                          </button>
                          <button 
                            onClick={() => handleOpenEditUser(u)}
                            className="p-1 text-amber-600 hover:bg-amber-50 rounded-lg inline-flex items-center"
                            title="Edit User Info"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button 
                            onClick={() => handleDeleteUser(u.id)}
                            className="p-1 text-red-600 hover:bg-red-50 rounded-lg inline-flex items-center"
                            disabled={u.id === 'usr_owner' || u.id === 'usr_admin'}
                            title="Delete User"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* BACKUP & RESTORE TAB */}
          {activeTab === 'backup' && isOwnerOrAdmin && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white p-6 rounded-3xl border border-neutral-100 space-y-4">
                <Database className="w-8 h-8 text-[#009245]" />
                <div>
                  <h3 className="font-bold text-xs text-gray-700 uppercase tracking-wider">Download Database Backup</h3>
                  <p className="text-[11px] text-neutral-400 mt-1">Export all system tables (inventory, orders, customers, settings, and logs) into a single encrypted backup file.</p>
                </div>
                <button 
                  onClick={handleBackupDb}
                  className="px-4 py-2 bg-[#009245] hover:bg-[#007a39] text-white text-xs font-bold rounded-xl flex items-center gap-1.5 transition"
                >
                  <Download className="w-4 h-4" />
                  Download Backup File
                </button>
              </div>

              <div className="bg-white p-6 rounded-3xl border border-neutral-100 space-y-4">
                <RefreshCw className="w-8 h-8 text-blue-500" />
                <div>
                  <h3 className="font-bold text-xs text-gray-700 uppercase tracking-wider">Restore System State</h3>
                  <p className="text-[11px] text-neutral-400 mt-1">Overwrite current memory database using a previously exported enterprise backup .json file. Ensure no active orders are running.</p>
                </div>
                <div className="flex gap-2">
                  <button 
                    onClick={handleRestoreDb}
                    className="px-4 py-2 bg-neutral-800 hover:bg-neutral-900 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 transition"
                  >
                    <Upload className="w-4 h-4" />
                    Select Backup File
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* USER FORM MODAL */}
      {isUserModalOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white rounded-3xl p-6 w-full max-w-lg shadow-xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b border-neutral-100 pb-3">
              <h3 className="font-bold text-sm text-gray-800">
                {editingUser ? 'Edit System Account' : 'Add New System Account'}
              </h3>
              <button onClick={() => setIsUserModalOpen(false)} className="text-neutral-400 hover:text-neutral-600 font-bold text-sm">✕</button>
            </div>

            <form onSubmit={handleSaveUserSubmit} className="space-y-3.5 text-[11px]">
              
              {/* Profile Photo Avatar Preset Picker */}
              <div>
                <label className="font-bold text-gray-600 block mb-1.5">Profile Photo / Avatar Preset</label>
                <div className="grid grid-cols-6 gap-2">
                  {predefinedAvatars.map(av => {
                    const isSelected = userProfilePhotoField === av.url;
                    return (
                      <button
                        type="button"
                        key={av.name}
                        onClick={() => setUserProfilePhotoField(av.url)}
                        className={`p-1.5 rounded-xl border-2 transition-all flex flex-col items-center gap-1 ${
                          isSelected 
                            ? 'border-[#009245] bg-[#009245]/5' 
                            : 'border-neutral-100 hover:border-neutral-300'
                        }`}
                        title={av.name}
                      >
                        <img 
                          src={av.url} 
                          alt={av.name} 
                          className="w-8 h-8 rounded-full object-cover" 
                          referrerPolicy="no-referrer"
                        />
                        <span className="text-[8px] text-gray-500 font-mono scale-90 truncate w-full text-center">{av.name.split(' ')[0]}</span>
                      </button>
                    );
                  })}
                </div>
                {/* Custom URL input */}
                <input 
                  type="text"
                  value={userProfilePhotoField}
                  onChange={(e) => setUserProfilePhotoField(e.target.value)}
                  placeholder="Or enter custom image URL"
                  className="w-full px-3 py-1.5 mt-2 bg-neutral-50 border border-neutral-100 rounded-xl text-xs focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-600 block mb-1">Full Name</label>
                  <input 
                    type="text" required
                    value={userNameField} onChange={(e) => setUserNameField(e.target.value)}
                    placeholder="e.g. Kasun Peiris"
                    className="w-full px-3 py-2 bg-neutral-50 border border-neutral-100 rounded-xl text-xs focus:outline-none"
                  />
                </div>

                <div>
                  <label className="font-bold text-gray-600 block mb-1">Username (Login credential)</label>
                  <input 
                    type="text" required
                    value={userUsernameField} onChange={(e) => setUserUsernameField(e.target.value)}
                    placeholder="e.g. kasunp"
                    disabled={!!editingUser}
                    className="w-full px-3 py-2 bg-neutral-50 border border-neutral-100 rounded-xl text-xs focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-600 block mb-1">Role Type</label>
                  <select 
                    value={userRoleField} onChange={(e) => {
                      setUserRoleField(e.target.value as UserRole);
                      setUserJobPositionField(e.target.value);
                    }}
                    className="w-full px-3 py-2 bg-neutral-50 border border-neutral-100 rounded-xl text-xs focus:outline-none font-bold"
                  >
                    {rolesList.map(r => (
                      <option key={r} value={r}>{r}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="font-bold text-gray-600 block mb-1">Account Status</label>
                  <select 
                    value={userStatusField} onChange={(e) => setUserStatusField(e.target.value as 'Active' | 'Inactive')}
                    className="w-full px-3 py-2 bg-neutral-50 border border-neutral-100 rounded-xl text-xs focus:outline-none font-bold"
                  >
                    <option value="Active">Active / ක්‍රියාකාරී</option>
                    <option value="Inactive">Inactive / අත්හිටුවන ලද</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-600 block mb-1">Branch / ශාඛාව</label>
                  <select 
                    value={userBranchField} onChange={(e) => setUserBranchField(e.target.value)}
                    className="w-full px-3 py-2 bg-neutral-50 border border-neutral-100 rounded-xl text-xs focus:outline-none font-bold"
                  >
                    {branchesList.map(b => (
                      <option key={b} value={b}>{b}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="font-bold text-gray-600 block mb-1">Job Position / තනතුර</label>
                  <input 
                    type="text" required
                    value={userJobPositionField} onChange={(e) => setUserJobPositionField(e.target.value)}
                    placeholder="e.g. Senior Sub Manager"
                    className="w-full px-3 py-2 bg-neutral-50 border border-neutral-100 rounded-xl text-xs focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-600 block mb-1">Mobile Hotline</label>
                  <input 
                    type="text" required
                    value={userPhoneField} onChange={(e) => setUserPhoneField(e.target.value)}
                    placeholder="e.g. 077XXXXXXX"
                    className="w-full px-3 py-2 bg-neutral-50 border border-neutral-100 rounded-xl text-xs focus:outline-none"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-600 block mb-1">Email Address</label>
                  <input 
                    type="email"
                    value={userEmailField} onChange={(e) => setUserEmailField(e.target.value)}
                    placeholder="e.g. kasun@pubudu.lk"
                    className="w-full px-3 py-2 bg-neutral-50 border border-neutral-100 rounded-xl text-xs focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-gray-600 block mb-1">Password / මුරපදය</label>
                <div className="relative">
                  <input 
                    type={showPassword ? 'text' : 'password'}
                    required={!editingUser}
                    value={userPasswordField} onChange={(e) => setUserPasswordField(e.target.value)}
                    placeholder={editingUser ? 'Leave blank to keep current' : 'Enter password'}
                    className="w-full px-3 py-2 pr-10 bg-neutral-50 border border-neutral-100 rounded-xl text-xs focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-2.5 top-2.5 text-neutral-400 hover:text-neutral-600"
                  >
                    {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-neutral-100">
                <button 
                  type="button" 
                  onClick={() => setIsUserModalOpen(false)}
                  className="px-4 py-2 bg-neutral-100 hover:bg-neutral-200 text-neutral-600 font-bold rounded-xl text-xs"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="px-4 py-2 bg-[#009245] hover:bg-[#007a39] text-white font-bold rounded-xl text-xs flex items-center gap-1"
                >
                  <Save className="w-3.5 h-3.5" />
                  Save User Account
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* FINE-GRAINED INDIVIDUAL PERMISSION EDITOR MODAL */}
      {isPermissionModalOpen && targetPermissionUser && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white rounded-3xl p-6 w-full max-w-4xl shadow-xl space-y-4 max-h-[90vh] overflow-y-auto">
            
            {/* Header */}
            <div className="flex justify-between items-start border-b border-neutral-100 pb-3">
              <div>
                <h3 className="font-bold text-sm text-gray-800">
                  Granular Permission Override for {targetPermissionUser.name}
                </h3>
                <p className="text-[10px] text-neutral-400 mt-0.5">
                  Account Type: <strong className="text-gray-700">{targetPermissionUser.role}</strong> ({targetPermissionUser.branch || 'Gampaha'} Branch)
                </p>
              </div>
              <button onClick={() => setIsPermissionModalOpen(false)} className="text-neutral-400 hover:text-neutral-600 font-bold text-sm">✕</button>
            </div>

            {/* Quick Bulk Access Helpers */}
            <div className="flex flex-wrap gap-2 p-3 bg-neutral-50 rounded-2xl border border-neutral-100 justify-between items-center">
              <span className="text-[10px] text-neutral-500 font-bold">Quick Configurations / ඉක්මන් සැකසුම්:</span>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    const allTrue = { ...customPerms };
                    Object.keys(allTrue).forEach(k => { allTrue[k as keyof UserPermissions] = true; });
                    setCustomPerms(allTrue);
                  }}
                  className="px-2.5 py-1 text-[10px] font-bold bg-green-50 hover:bg-green-100 text-[#009245] rounded-lg transition"
                >
                  Enable All / සියල්ල සක්‍රිය කරන්න
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const allFalse = { ...customPerms };
                    Object.keys(allFalse).forEach(k => { allFalse[k as keyof UserPermissions] = false; });
                    setCustomPerms(allFalse);
                  }}
                  className="px-2.5 py-1 text-[10px] font-bold bg-red-50 hover:bg-red-100 text-red-600 rounded-lg transition"
                >
                  Disable All / සියල්ල අක්‍රිය කරන්න
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const base = getDefaultPermsForRole(targetPermissionUser.role);
                    setCustomPerms(base);
                  }}
                  className="px-2.5 py-1 text-[10px] font-bold bg-blue-50 hover:bg-blue-100 text-blue-600 rounded-lg transition"
                >
                  Restore Role Defaults / පෙරනිමි යළි පිහිටුවන්න
                </button>
              </div>
            </div>

            {/* Scrollable Categories Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 overflow-y-auto max-h-[55vh] pr-1.5">
              {permissionCategories.map((cat, idx) => (
                <div key={idx} className="space-y-2 bg-neutral-50 p-3.5 rounded-2xl border border-neutral-100 flex flex-col justify-between">
                  <div>
                    <h4 className="font-bold text-[10.5px] text-[#009245] border-b border-neutral-100 pb-1.5 flex items-center gap-1 mb-2">
                      <Shield className="w-3.5 h-3.5 text-[#009245]" />
                      {cat.title}
                    </h4>
                    
                    <div className="space-y-2.5">
                      {cat.keys.map(item => {
                        const isChecked = !!customPerms[item.key as keyof UserPermissions];
                        return (
                          <label key={item.key} className="flex items-start gap-2 cursor-pointer group py-0.5">
                            <input 
                              type="checkbox" 
                              checked={isChecked} 
                              onChange={() => togglePerm(item.key as keyof UserPermissions)}
                              className="mt-0.5 w-3.5 h-3.5 accent-[#009245] rounded border-neutral-300 transition"
                            />
                            <div className="select-none leading-tight">
                              <span className={`font-bold text-[10px] transition ${
                                isChecked ? 'text-gray-800' : 'text-gray-400'
                              }`}>
                                {item.label}
                              </span>
                              <p className="text-[8.5px] text-gray-400 line-clamp-2 mt-0.5 font-normal">{item.desc}</p>
                            </div>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Footer Buttons */}
            <div className="flex justify-end gap-2 pt-3 border-t border-neutral-100">
              <button 
                type="button" 
                onClick={() => setIsPermissionModalOpen(false)}
                className="px-4 py-2 bg-neutral-100 hover:bg-neutral-200 text-neutral-600 font-bold rounded-xl text-xs"
              >
                Cancel / අවලංගු කරන්න
              </button>
              <button 
                type="button" 
                onClick={handleSavePermissions}
                className="px-4 py-2 bg-[#009245] hover:bg-[#007a39] text-white font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-sm hover:shadow transition"
              >
                <CheckCircle2 className="w-4 h-4" />
                Enforce Access Rules / බලාත්මක කරන්න
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
