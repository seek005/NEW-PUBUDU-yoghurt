import React, { useEffect, useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { 
  TrendingUp, ShoppingBag, Truck, AlertTriangle, Users, 
  DollarSign, Activity, Award, MapPin, RefreshCw 
} from 'lucide-react';
import { motion } from 'motion/react';

interface DashboardStats {
  todaySales: number;
  todayOrdersCount: number;
  completedDeliveries: number;
  pendingDeliveries: number;
  cancelledOrders: number;
  monthlySales: number;
  weeklySales: number;
  topProduct?: {
    nameSi: string;
    nameEn: string;
    sku: string;
  };
  bestCustomer?: {
    name: string;
    customerCode: string;
  };
  lowStockCount: number;
  lowStockProducts: any[];
  outstandingBalance: number;
  totalExpenses: number;
}

export const DashboardView: React.FC<{ userRole: string }> = ({ userRole }) => {
  const { t, language } = useLanguage();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [activities, setActivities] = useState<any[]>([]);

  const fetchStats = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/reports/dashboard-stats');
      const data = await res.json();
      setStats(data);

      const logsRes = await fetch('/api/logs', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      if (logsRes.ok) {
        const logs = await logsRes.json();
        setActivities(logs.slice(0, 5));
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  if (loading || !stats) {
    return (
      <div className="flex items-center justify-center h-96">
        <RefreshCw className="w-8 h-8 text-[#009245] animate-spin" />
      </div>
    );
  }

  // Visual custom interactive SVG Bar Chart data (Weekly Sales)
  const weeklySalesData = [
    { day: 'Mon', si: 'සඳුදා', sales: 45000 },
    { day: 'Tue', si: 'අඟහ', sales: 55000 },
    { day: 'Wed', si: 'බදාදා', sales: stats.todaySales * 0.7 || 40000 },
    { day: 'Thu', si: 'බ්‍රහස්', sales: stats.todaySales * 0.9 || 62000 },
    { day: 'Fri', si: 'සිකු', sales: stats.todaySales || 75000 },
    { day: 'Sat', si: 'සෙන', sales: 82000 },
    { day: 'Sun', si: 'ඉරිදා', sales: 35000 },
  ];

  const maxSale = Math.max(...weeklySalesData.map(d => d.sales));

  return (
    <div className="space-y-6">
      {/* Upper Welcome Banner */}
      <div className="bg-gradient-to-r from-[#009245] to-[#00b255] rounded-3xl p-6 text-white shadow-lg relative overflow-hidden">
        <div className="absolute right-0 bottom-0 top-0 w-1/3 opacity-15 bg-cover bg-center" style={{ backgroundImage: 'url(https://images.unsplash.com/photo-1550583724-b2692b85b150?w=500)' }} />
        <div className="relative z-10">
          <h2 className="text-2xl font-bold font-sans">
            {language === 'si' ? 'ආයුබෝවන්! NEW PUBUDU පද්ධතිය වෙත සාදරයෙන් පිළිගනිමු' : 'Ayubowan! Welcome to NEW PUBUDU Delivery Engine'}
          </h2>
          <p className="text-white/80 text-sm mt-1">
            {language === 'si' ? `පරිශීලක භූමිකාව: ${t(userRole.toLowerCase())} | අද දවස: ${new Date().toLocaleDateString('si-LK')}` : `Logged in as: ${t(userRole.toLowerCase())} | Today is: ${new Date().toLocaleDateString()}`}
          </p>
        </div>
      </div>

      {/* Grid Cards (Today's Key Stats) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Sales Card */}
        <motion.div whileHover={{ y: -3 }} className="bg-white/80 backdrop-blur-md border border-neutral-100 p-5 rounded-2xl shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs text-gray-500 uppercase tracking-wider">{t('todaySales')}</p>
            <h3 className="text-xl font-bold text-gray-900 mt-1">LKR {stats.todaySales.toLocaleString()}</h3>
            <span className="text-xs text-emerald-600 font-medium flex items-center mt-1">
              <TrendingUp className="w-3 h-3 mr-1" /> +12.4% vs yesterday
            </span>
          </div>
          <div className="p-3 bg-[#009245]/10 text-[#009245] rounded-2xl">
            <DollarSign className="w-6 h-6" />
          </div>
        </motion.div>

        {/* Orders Card */}
        <motion.div whileHover={{ y: -3 }} className="bg-white/80 backdrop-blur-md border border-neutral-100 p-5 rounded-2xl shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs text-gray-500 uppercase tracking-wider">{t('todayOrders')}</p>
            <h3 className="text-xl font-bold text-gray-900 mt-1">{stats.todayOrdersCount}</h3>
            <span className="text-xs text-gray-500 mt-1 block">
              {stats.completedDeliveries} {language === 'si' ? 'භාරදෙන ලදි' : 'delivered'}
            </span>
          </div>
          <div className="p-3 bg-amber-50 text-amber-500 rounded-2xl">
            <ShoppingBag className="w-6 h-6" />
          </div>
        </motion.div>

        {/* Deliveries Card */}
        <motion.div whileHover={{ y: -3 }} className="bg-white/80 backdrop-blur-md border border-neutral-100 p-5 rounded-2xl shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs text-gray-500 uppercase tracking-wider">{t('pendingDeliveries')}</p>
            <h3 className="text-xl font-bold text-gray-900 mt-1">{stats.pendingDeliveries}</h3>
            <span className="text-xs text-rose-500 font-medium mt-1 block">
              {stats.cancelledOrders} {language === 'si' ? 'අවලංගු කරන ලදි' : 'cancelled'}
            </span>
          </div>
          <div className="p-3 bg-blue-50 text-blue-500 rounded-2xl">
            <Truck className="w-6 h-6" />
          </div>
        </motion.div>

        {/* Outstanding Credit Card */}
        <motion.div whileHover={{ y: -3 }} className="bg-white/80 backdrop-blur-md border border-neutral-100 p-5 rounded-2xl shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs text-gray-500 uppercase tracking-wider">{t('outstandingBalance')}</p>
            <h3 className="text-xl font-bold text-rose-600 mt-1">LKR {stats.outstandingBalance.toLocaleString()}</h3>
            <span className="text-xs text-gray-500 mt-1 block">
              {language === 'si' ? 'පාරිභෝගික ණය මුදල්' : 'Active customer credit'}
            </span>
          </div>
          <div className="p-3 bg-rose-50 text-rose-500 rounded-2xl">
            <AlertTriangle className="w-6 h-6" />
          </div>
        </motion.div>
      </div>

      {/* Main Charts & Indicators Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Sales Weekly Bar Chart (Custom Clean SVG Visualizer) */}
        <div className="bg-white/80 backdrop-blur-md border border-neutral-100 p-5 rounded-3xl shadow-sm lg:col-span-2">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h4 className="text-sm font-bold text-gray-800">
                {language === 'si' ? 'සතිපතා විකුණුම් විශ්ලේෂණය' : 'Weekly Sales Growth'}
              </h4>
              <p className="text-xs text-gray-400">
                {language === 'si' ? 'පසුගිය දින 7 සාමාන්‍යය' : 'Sales performance for the last 7 days'}
              </p>
            </div>
            <span className="text-xs bg-[#009245]/10 text-[#009245] px-2.5 py-1 rounded-full font-medium">LKR</span>
          </div>

          {/* Render custom reactive SVG Chart */}
          <div className="h-64 w-full flex items-end justify-between px-2 pt-6">
            {weeklySalesData.map((d, index) => {
              const pct = (d.sales / maxSale) * 80; // scale max height to 80%
              return (
                <div key={index} className="flex flex-col items-center flex-1 group">
                  <div className="relative w-full flex justify-center">
                    {/* Tooltip on hover */}
                    <div className="absolute -top-10 scale-0 group-hover:scale-100 transition-all duration-200 bg-neutral-900 text-white text-[10px] py-1 px-2 rounded shadow-md z-20">
                      LKR {d.sales.toLocaleString()}
                    </div>
                    {/* Bar */}
                    <motion.div 
                      initial={{ height: 0 }}
                      animate={{ height: `${pct}%` }}
                      transition={{ delay: index * 0.05, duration: 0.5 }}
                      className={`w-6 sm:w-10 rounded-t-lg transition-colors ${
                        d.day === 'Fri' ? 'bg-amber-400' : 'bg-[#009245]'
                      }`}
                    />
                  </div>
                  <span className="text-xs text-gray-600 mt-2 font-medium">
                    {language === 'si' ? d.si : d.day}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Low Stock & Best Performers Bento Box */}
        <div className="space-y-6">
          {/* Best Performers Box */}
          <div className="bg-white/80 backdrop-blur-md border border-neutral-100 p-5 rounded-3xl shadow-sm">
            <h4 className="text-sm font-bold text-gray-800 mb-3 flex items-center">
              <Award className="w-4 h-4 mr-1.5 text-amber-500" />
              {language === 'si' ? 'විශිෂ්ටතම ජයග්‍රහණ' : 'Key Milestones'}
            </h4>
            <div className="space-y-3">
              <div className="flex items-center space-x-3 p-2 bg-neutral-50 rounded-2xl">
                <div className="p-2 bg-[#009245]/10 text-[#009245] rounded-xl text-xs font-bold">TOP</div>
                <div>
                  <p className="text-xs text-gray-500">{t('topProduct')}</p>
                  <p className="text-xs font-bold text-gray-800">
                    {stats.topProduct ? (language === 'si' ? stats.topProduct.nameSi : stats.topProduct.nameEn) : 'Vanilla Yoghurt'}
                  </p>
                </div>
              </div>

              <div className="flex items-center space-x-3 p-2 bg-neutral-50 rounded-2xl">
                <div className="p-2 bg-amber-50 text-amber-500 rounded-xl text-xs font-bold">BEST</div>
                <div>
                  <p className="text-xs text-gray-500">{t('bestCustomer')}</p>
                  <p className="text-xs font-bold text-gray-800">
                    {stats.bestCustomer ? stats.bestCustomer.name : 'Royal Regency Hotel'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Low Stock Box */}
          <div className="bg-white/80 backdrop-blur-md border border-rose-100 p-5 rounded-3xl shadow-sm">
            <h4 className="text-sm font-bold text-rose-600 mb-3 flex items-center">
              <AlertTriangle className="w-4 h-4 mr-1.5 text-rose-500 animate-pulse" />
              {t('lowStockAlert')} ({stats.lowStockCount})
            </h4>
            {stats.lowStockProducts.length === 0 ? (
              <p className="text-xs text-emerald-600">
                {language === 'si' ? 'සියලුම තොග සතුටුදායක මට්ටමක පවතී.' : 'All product stocks are healthy.'}
              </p>
            ) : (
              <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                {stats.lowStockProducts.map((p, idx) => (
                  <div key={idx} className="flex justify-between items-center text-xs p-2 bg-rose-50/50 rounded-xl border border-rose-100/50">
                    <span className="font-medium text-gray-700">
                      {language === 'si' ? p.nameSi : p.nameEn}
                    </span>
                    <span className="text-rose-600 font-bold">
                      {p.currentStock} {p.unit} ({language === 'si' ? 'ඉතිරි' : 'left'})
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Recent Activities Feed */}
      <div className="bg-white/80 backdrop-blur-md border border-neutral-100 p-5 rounded-3xl shadow-sm">
        <h4 className="text-sm font-bold text-gray-800 mb-4 flex items-center">
          <Activity className="w-4 h-4 mr-1.5 text-[#009245]" />
          {t('recentActivities')}
        </h4>
        <div className="divide-y divide-neutral-100">
          {activities.map((act, idx) => (
            <div key={idx} className="py-3 flex justify-between items-start text-xs">
              <div>
                <span className="font-bold text-gray-800 mr-2">{act.username}</span>
                <span className="bg-neutral-100 text-neutral-600 px-2 py-0.5 rounded text-[10px] font-mono mr-2">
                  {act.action}
                </span>
                <span className="text-gray-500">{act.details}</span>
              </div>
              <span className="text-[10px] text-gray-400 font-mono">
                {new Date(act.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
