import React, { useState, useEffect } from 'react';
import { LanguageProvider, useLanguage } from './context/LanguageContext';
import { 
  TrendingUp, ShoppingBag, Truck, Users, Clipboard, Navigation, 
  Boxes, Building2, Receipt, Users2, BarChart3, Settings, LogOut, 
  Menu, X, Bell, User, Globe, ChevronRight 
} from 'lucide-react';

// Modular view components
import { DashboardView } from './components/DashboardView';
import { ProductView } from './components/ProductView';
import { CustomerView } from './components/CustomerView';
import { POSView } from './components/POSView';
import { OrdersView } from './components/OrdersView';
import { RouteView } from './components/RouteView';
import { RiderAppView } from './components/RiderAppView';
import { StockView } from './components/StockView';
import { SupplierView } from './components/SupplierView';
import { ExpenseView } from './components/ExpenseView';
import { EmployeeVehicleView } from './components/EmployeeVehicleView';
import { ReportsView } from './components/ReportsView';
import { SettingsView } from './components/SettingsView';

import { UserPermissions } from './types';

type AppView = 
  | 'dashboard' 
  | 'products' 
  | 'customers' 
  | 'pos' 
  | 'orders' 
  | 'routes' 
  | 'riderApp' 
  | 'stock' 
  | 'suppliers' 
  | 'expenses' 
  | 'employees' 
  | 'reports' 
  | 'settings';

interface UserPayload {
  id: string;
  username: string;
  name: string;
  role: string;
  branch?: string;
  jobPosition?: string;
  profilePhoto?: string;
  status?: string;
  permissions?: UserPermissions;
}

const viewPermissionMap: Record<AppView, keyof UserPermissions | null> = {
  dashboard: 'dashboard',
  pos: 'createSales',
  orders: 'viewSales',
  products: 'viewProducts',
  customers: 'viewCustomers',
  routes: 'viewDelivery',
  riderApp: 'completeDelivery',
  stock: 'viewStock',
  suppliers: 'viewSuppliers',
  expenses: 'viewExpenses',
  employees: 'viewEmployees',
  reports: 'viewReports',
  settings: 'companySettings'
};

function hasViewPermission(view: AppView, user: UserPayload): boolean {
  if (!user) return false;
  if (user.role === 'Owner' || user.role === 'Admin') return true;
  
  const permKey = viewPermissionMap[view];
  if (!permKey) return true;
  
  if (view === 'settings') {
    return !!(
      user.permissions?.companySettings ||
      user.permissions?.viewUserAccounts ||
      user.permissions?.createUsers ||
      user.permissions?.editUsers ||
      user.permissions?.deleteUsers ||
      user.permissions?.backupDatabase ||
      user.permissions?.restoreDatabase
    );
  }

  return !!user.permissions?.[permKey];
}

const AppContent: React.FC = () => {
  const { t, language, setLanguage } = useLanguage();
  const [user, setUser] = useState<UserPayload | null>(null);
  const [token, setToken] = useState<string | null>(null);

  // Login inputs
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);

  // Layout State
  const [activeView, setActiveView] = useState<AppView>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(true);

  useEffect(() => {
    const storedToken = localStorage.getItem('token');
    if (storedToken) {
      setToken(storedToken);
      fetchUser(storedToken);
    }
  }, []);

  const fetchUser = async (authToken: string) => {
    try {
      const res = await fetch('/api/auth/me', {
        headers: { 'Authorization': `Bearer ${authToken}` }
      });
      if (res.ok) {
        const data = await res.json();
        setUser(data.user);
      } else {
        handleLogout();
      }
    } catch (e) {
      console.error(e);
      handleLogout();
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setLoginLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });

      if (res.ok) {
        const data = await res.json();
        localStorage.setItem('token', data.token);
        setToken(data.token);
        setUser(data.user);
      } else {
        const err = await res.json();
        setLoginError(err.error || 'Login failed. Please check credentials.');
      }
    } catch (e) {
      setLoginError('Could not connect to the authentication server.');
    } finally {
      setLoginLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
  };

  // Nav Links setup with bilingual labels
  const navItems: { view: AppView; icon: any; labelKey: string }[] = [
    { view: 'dashboard', icon: TrendingUp, labelKey: 'dashboard' },
    { view: 'pos', icon: ShoppingBag, labelKey: 'pos' },
    { view: 'orders', icon: Clipboard, labelKey: 'orders' },
    { view: 'products', icon: Boxes, labelKey: 'products' },
    { view: 'customers', icon: Users, labelKey: 'customers' },
    { view: 'routes', icon: Navigation, labelKey: 'routes' },
    { view: 'riderApp', icon: Truck, labelKey: 'riderApp' },
    { view: 'stock', icon: Boxes, labelKey: 'stock' },
    { view: 'suppliers', icon: Building2, labelKey: 'suppliers' },
    { view: 'expenses', icon: Receipt, labelKey: 'expenses' },
    { view: 'employees', icon: Users2, labelKey: 'employees' },
    { view: 'reports', icon: BarChart3, labelKey: 'reports' },
    { view: 'settings', icon: Settings, labelKey: 'settings' }
  ];

  // Secure Login screen
  if (!token || !user) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row relative overflow-hidden font-sans">
        {/* Subtle decorative circles */}
        <div className="absolute top-[-10%] right-[-10%] w-[50vw] h-[50vw] bg-[#009245]/5 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[40vw] h-[40vw] bg-amber-400/5 rounded-full blur-3xl pointer-events-none" />

        {/* Hero banner block */}
        <div className="flex-1 bg-[#009245] flex flex-col justify-between p-8 md:p-12 text-white relative">
          <div className="flex justify-between items-center">
            <span className="font-bold tracking-widest text-sm text-emerald-100 uppercase">Sri Lanka Distribution</span>
            <div className="flex gap-1 bg-white/10 p-0.5 rounded-xl text-xs font-bold">
              <button onClick={() => setLanguage('si')} className={`px-2.5 py-1 rounded-lg ${language === 'si' ? 'bg-white text-slate-800' : 'text-white'}`}>සිංහල</button>
              <button onClick={() => setLanguage('en')} className={`px-2.5 py-1 rounded-lg ${language === 'en' ? 'bg-white text-slate-800' : 'text-white'}`}>EN</button>
            </div>
          </div>

          <div className="my-auto space-y-4 max-w-md">
            <h1 className="text-4xl md:text-5xl font-black tracking-tight leading-tight">
              NEW PUBUDU
            </h1>
            <p className="text-sm md:text-base text-emerald-50 font-medium">
              {language === 'si' 
                ? 'ශ්‍රී ලංකාවේ ප්‍රමුඛතම යෝගට් බෙදාහැරීමේ සහ කළමනාකරණ පද්ධතිය. ඔබගේ ව්‍යාපාරයේ සියලු කටයුතු එකම තැනකින්.' 
                : 'Sri Lanka’s premier yoghurt delivery & supply enterprise hub. Modern tools to dispatch, track, and build B2B loyalty.'}
            </p>
          </div>

          <div className="text-[11px] text-emerald-100/60 font-medium">
            © 2026 New Pubudu Dairies. All rights reserved.
          </div>
        </div>

        {/* Form panel */}
        <div className="flex-1 flex items-center justify-center p-8 md:p-12 bg-white">
          <div className="w-full max-w-sm space-y-6">
            <div>
              <h2 className="text-xl font-bold text-gray-800">{language === 'si' ? 'පද්ධතියට ඇතුළු වන්න' : 'Access Enterprise Portal'}</h2>
              <p className="text-xs text-gray-400 mt-1">{language === 'si' ? 'කරුණාකර ඔබගේ විස්තර ඇතුළත් කරන්න' : 'Enter credentials to authorize your session'}</p>
            </div>

            {/* Informational notification */}
            <div className="p-3 bg-neutral-50 rounded-2xl border border-neutral-100 text-[11px] text-gray-500 space-y-1">
              <p className="font-bold text-gray-700">📌 Demo Credentials:</p>
              <p>Username: <code className="bg-neutral-200 px-1 py-0.5 rounded text-gray-800">admin</code></p>
              <p>Password: <code className="bg-neutral-200 px-1 py-0.5 rounded text-gray-800">password123</code></p>
            </div>

            {loginError && (
              <div className="p-3 bg-rose-50 text-rose-600 rounded-xl text-xs font-bold border border-rose-100">
                ⚠️ {loginError}
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-gray-600 block mb-1">Username / පරිශීලක නාමය</label>
                <input 
                  type="text" required
                  placeholder="admin"
                  value={username} onChange={(e) => setUsername(e.target.value)}
                  className="w-full px-4 py-2.5 bg-neutral-50 border border-neutral-100 rounded-xl text-xs focus:outline-none focus:border-[#009245]"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-gray-600 block mb-1">Password / මුරපදය</label>
                <input 
                  type="password" required
                  placeholder="password123"
                  value={password} onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-2.5 bg-neutral-50 border border-neutral-100 rounded-xl text-xs focus:outline-none focus:border-[#009245]"
                />
              </div>

              <button 
                type="submit" disabled={loginLoading}
                className="w-full py-3 bg-[#009245] hover:bg-[#007a39] text-white text-xs font-bold rounded-xl transition shadow-md disabled:opacity-50"
              >
                {loginLoading ? 'AUTHORIZING...' : (language === 'si' ? 'පද්ධතියට ඇතුළු වන්න' : 'SECURE SIGN IN')}
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  // Active View router mapping
  const renderActiveView = () => {
    if (user && !hasViewPermission(activeView, user)) {
      return (
        <div className="flex flex-col items-center justify-center min-h-[50vh] p-8 text-center max-w-md mx-auto space-y-4">
          <div className="w-16 h-16 bg-rose-50 text-rose-500 rounded-2xl flex items-center justify-center shadow-sm">
            <X className="w-8 h-8" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-gray-800">නිවේදනයයි / Access Denied</h3>
            <p className="text-xs text-gray-500 mt-2 leading-relaxed">
              {language === 'si'
                ? 'මෙම මොඩියුලය වෙත පිවිසීමට ඔබට අවසර නොමැත. කරුණාකර ප්‍රධාන කළමනාකරු සම්බන්ධ කරගන්න.'
                : 'You do not have individual permission enabled to view this workspace area. Contact system administrator.'}
            </p>
          </div>
        </div>
      );
    }

    switch (activeView) {
      case 'dashboard':
        return <DashboardView userRole={user.role} />;
      case 'products':
        return <ProductView />;
      case 'customers':
        return <CustomerView />;
      case 'pos':
        return <POSView />;
      case 'orders':
        return <OrdersView />;
      case 'routes':
        return <RouteView />;
      case 'riderApp':
        return <RiderAppView />;
      case 'stock':
        return <StockView />;
      case 'suppliers':
        return <SupplierView />;
      case 'expenses':
        return <ExpenseView />;
      case 'employees':
        return <EmployeeVehicleView />;
      case 'reports':
        return <ReportsView />;
      case 'settings':
        return <SettingsView />;
      default:
        return <DashboardView userRole={user.role} />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex font-sans">
      
      {/* SIDEBAR: Desktop static, mobile floating drawer */}
      <aside className={`fixed inset-y-0 left-0 z-40 w-64 bg-slate-900 text-slate-300 flex flex-col justify-between transform transition-transform duration-300 md:relative md:transform-none ${
        sidebarOpen ? 'translate-x-0' : '-translate-x-full'
      }`}>
        {/* Branding header */}
        <div className="p-5 border-b border-slate-800 flex justify-between items-center">
          <div>
            <h2 className="text-white font-black text-sm tracking-widest uppercase">NEW PUBUDU</h2>
            <p className="text-[10px] text-[#009245] font-bold tracking-wider">DAIRY ERP PLATFORM</p>
          </div>
          <button onClick={() => setSidebarOpen(false)} className="md:hidden text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Menu Items */}
        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
          {navItems
            .filter(item => hasViewPermission(item.view, user))
            .map(item => {
              const isAct = activeView === item.view;
              const IconComponent = item.icon;
              return (
                <button 
                  key={item.view}
                  onClick={() => {
                    setActiveView(item.view);
                    // Auto close on small screens
                    if (window.innerWidth < 768) setSidebarOpen(false);
                  }}
                  className={`w-full flex items-center justify-between p-2.5 rounded-xl text-xs font-bold transition ${
                    isAct 
                      ? 'bg-[#009245] text-white' 
                      : 'hover:bg-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <IconComponent className="w-4 h-4" />
                    <span>{t(item.labelKey)}</span>
                  </div>
                  <ChevronRight className={`w-3.5 h-3.5 opacity-40 transition-transform ${isAct ? 'rotate-90' : ''}`} />
                </button>
              );
            })}
        </nav>

        {/* Footer actions / logout */}
        <div className="p-4 border-t border-slate-800 space-y-3 bg-slate-950/20">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-[#009245]/20 text-[#009245] rounded-full flex items-center justify-center font-bold text-xs uppercase">
              {user.name.substring(0, 2)}
            </div>
            <div className="truncate flex-1">
              <p className="text-xs text-white font-bold truncate">{user.name}</p>
              <p className="text-[10px] text-slate-500 font-mono capitalize">{user.role}</p>
            </div>
          </div>

          <button 
            onClick={handleLogout}
            className="w-full py-2 bg-slate-800 hover:bg-rose-950/20 hover:text-rose-400 text-slate-400 text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 transition"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main viewport Container */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        
        {/* Top-bar Navigation details */}
        <header className="bg-white border-b border-neutral-100 h-16 flex justify-between items-center px-4 md:px-6 relative z-10 shadow-sm">
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-1.5 bg-neutral-100 text-slate-700 hover:bg-neutral-200 rounded-lg"
            >
              <Menu className="w-5 h-5" />
            </button>
            <span className="hidden sm:inline-block text-xs font-bold text-gray-400 font-mono">
              / {activeView.toUpperCase()}
            </span>
          </div>

          {/* Languages switch + notifications */}
          <div className="flex items-center gap-4">
            
            {/* Language switches */}
            <div className="flex bg-neutral-100 p-0.5 rounded-xl text-xs font-bold border">
              <button 
                onClick={() => setLanguage('si')} 
                className={`px-3 py-1 rounded-lg transition ${language === 'si' ? 'bg-white text-slate-800 shadow-sm' : 'text-gray-500'}`}
              >
                සිංහල
              </button>
              <button 
                onClick={() => setLanguage('en')} 
                className={`px-3 py-1 rounded-lg transition ${language === 'en' ? 'bg-white text-slate-800 shadow-sm' : 'text-gray-500'}`}
              >
                EN
              </button>
            </div>

            {/* Notification alert */}
            <button className="p-2 text-slate-600 hover:bg-neutral-100 rounded-full relative">
              <Bell className="w-5 h-5" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-amber-500 rounded-full animate-ping" />
            </button>

          </div>
        </header>

        {/* View body */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6 pb-20">
          <div className="max-w-7xl mx-auto">
            {renderActiveView()}
          </div>
        </main>
      </div>
    </div>
  );
};

export default function App() {
  return (
    <LanguageProvider>
      <AppContent />
    </LanguageProvider>
  );
}
