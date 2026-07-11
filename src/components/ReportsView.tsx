import React, { useEffect, useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { 
  BarChart3, RefreshCw, FileText, ArrowUpRight, 
  ArrowDownLeft, TrendingUp, DollarSign, PieChart, ShoppingBag 
} from 'lucide-react';
import { Order, Expense, Product } from '../types';

export const ReportsView: React.FC = () => {
  const { t, language } = useLanguage();
  const [orders, setOrders] = useState<Order[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchReports = async () => {
    setLoading(true);
    try {
      const oRes = await fetch('/api/orders');
      setOrders(await oRes.json());

      const eRes = await fetch('/api/expenses');
      setExpenses(await eRes.json());

      const pRes = await fetch('/api/products');
      setProducts(await pRes.json());
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const totalSalesSum = orders.reduce((sum, o) => sum + o.total, 0);
  const totalExpenseSum = expenses.reduce((sum, e) => sum + e.amount, 0);
  const grossProfit = totalSalesSum - totalExpenseSum;
  const netMargin = totalSalesSum > 0 ? (grossProfit / totalSalesSum) * 100 : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold text-gray-800 flex items-center">
            <BarChart3 className="w-5 h-5 mr-2 text-[#009245]" />
            {t('reports')}
          </h2>
          <p className="text-xs text-gray-500">{language === 'si' ? 'ලාභ අලාභ, විකුණුම් විශ්ලේෂණ සහ වියදම් ප්‍රස්තාර' : 'Profit lines, distribution channels and sales performance'}</p>
        </div>
        <button 
          onClick={fetchReports}
          className="p-2 text-gray-500 bg-white border border-neutral-100 hover:bg-neutral-50 rounded-xl transition"
        >
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <RefreshCw className="w-6 h-6 text-[#009245] animate-spin" />
        </div>
      ) : (
        <div className="space-y-6">
          {/* Bento Grid KPI stats */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            
            {/* Sales card */}
            <div className="bg-white p-5 rounded-3xl border border-neutral-100 flex flex-col justify-between shadow-sm">
              <div className="flex justify-between items-start">
                <span className="text-[11px] text-gray-400 font-bold uppercase tracking-wider">Gross Sales</span>
                <span className="p-1 bg-emerald-50 text-[#009245] rounded-lg"><ArrowUpRight className="w-4 h-4" /></span>
              </div>
              <div className="mt-4">
                <h3 className="text-lg font-bold text-slate-800">LKR {totalSalesSum.toLocaleString()}</h3>
                <p className="text-[10px] text-emerald-600 font-medium mt-0.5">+{orders.length} transactions placed</p>
              </div>
            </div>

            {/* Expenses card */}
            <div className="bg-white p-5 rounded-3xl border border-neutral-100 flex flex-col justify-between shadow-sm">
              <div className="flex justify-between items-start">
                <span className="text-[11px] text-gray-400 font-bold uppercase tracking-wider">Gross Expenses</span>
                <span className="p-1 bg-rose-50 text-rose-500 rounded-lg"><ArrowDownLeft className="w-4 h-4" /></span>
              </div>
              <div className="mt-4">
                <h3 className="text-lg font-bold text-slate-800">LKR {totalExpenseSum.toLocaleString()}</h3>
                <p className="text-[10px] text-rose-500 font-medium mt-0.5">Operating utilities & fuel</p>
              </div>
            </div>

            {/* Profits card */}
            <div className="bg-white p-5 rounded-3xl border border-neutral-100 flex flex-col justify-between shadow-sm">
              <div className="flex justify-between items-start">
                <span className="text-[11px] text-gray-400 font-bold uppercase tracking-wider">Net profit</span>
                <span className="p-1 bg-blue-50 text-blue-500 rounded-lg"><DollarSign className="w-4 h-4" /></span>
              </div>
              <div className="mt-4">
                <h3 className="text-lg font-bold text-slate-800">LKR {grossProfit.toLocaleString()}</h3>
                <p className="text-[10px] text-blue-500 font-medium mt-0.5">Surplus margins</p>
              </div>
            </div>

            {/* Profit margin ratio card */}
            <div className="bg-white p-5 rounded-3xl border border-neutral-100 flex flex-col justify-between shadow-sm">
              <div className="flex justify-between items-start">
                <span className="text-[11px] text-gray-400 font-bold uppercase tracking-wider">Net profit margin</span>
                <span className="p-1 bg-amber-50 text-amber-500 rounded-lg"><TrendingUp className="w-4 h-4" /></span>
              </div>
              <div className="mt-4">
                <h3 className="text-lg font-bold text-slate-800">{netMargin.toFixed(1)}%</h3>
                <p className="text-[10px] text-amber-500 font-medium mt-0.5">High efficiency ratio</p>
              </div>
            </div>

          </div>

          {/* Graphics grids */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Sales target and performance graph representation */}
            <div className="bg-white p-5 rounded-3xl border border-neutral-100 space-y-4">
              <div className="flex justify-between items-center">
                <h4 className="font-bold text-gray-800 text-xs uppercase tracking-wider">Weekly Sales Progress</h4>
                <span className="text-[10px] bg-[#009245]/10 text-[#009245] font-bold px-2 py-0.5 rounded-full">LKR Target: 2.5M</span>
              </div>

              {/* Graphic visual representing mock graph bar */}
              <div className="space-y-3 pt-2">
                <div>
                  <div className="flex justify-between text-[11px] text-gray-500 mb-1">
                    <span>Monday</span>
                    <span className="font-bold font-mono">LKR 45,000 (80%)</span>
                  </div>
                  <div className="w-full bg-neutral-100 h-2.5 rounded-full overflow-hidden">
                    <div className="bg-[#009245] h-full rounded-full" style={{ width: '80%' }} />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-[11px] text-gray-500 mb-1">
                    <span>Tuesday</span>
                    <span className="font-bold font-mono">LKR 65,000 (100%)</span>
                  </div>
                  <div className="w-full bg-neutral-100 h-2.5 rounded-full overflow-hidden">
                    <div className="bg-[#009245] h-full rounded-full" style={{ width: '100%' }} />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-[11px] text-gray-500 mb-1">
                    <span>Wednesday</span>
                    <span className="font-bold font-mono">LKR 30,000 (55%)</span>
                  </div>
                  <div className="w-full bg-neutral-100 h-2.5 rounded-full overflow-hidden">
                    <div className="bg-[#009245] h-full rounded-full" style={{ width: '55%' }} />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-[11px] text-gray-500 mb-1">
                    <span>Thursday</span>
                    <span className="font-bold font-mono">LKR 80,000 (120%)</span>
                  </div>
                  <div className="w-full bg-neutral-100 h-2.5 rounded-full overflow-hidden">
                    <div className="bg-emerald-500 h-full rounded-full" style={{ width: '100%' }} />
                  </div>
                </div>
              </div>
            </div>

            {/* Expensing shares */}
            <div className="bg-white p-5 rounded-3xl border border-neutral-100 space-y-4">
              <div className="flex justify-between items-center">
                <h4 className="font-bold text-gray-800 text-xs uppercase tracking-wider">Expense Line Allocations</h4>
                <PieChart className="w-4 h-4 text-[#009245]" />
              </div>

              <div className="space-y-3.5 pt-2">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 bg-red-500 rounded-full" />
                    <span className="text-gray-600">Fuel & Distribution</span>
                  </div>
                  <span className="font-bold font-mono text-gray-800">45%</span>
                </div>

                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 bg-amber-400 rounded-full" />
                    <span className="text-gray-600">Staff Salaries & Commissions</span>
                  </div>
                  <span className="font-bold font-mono text-gray-800">30%</span>
                </div>

                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 bg-blue-500 rounded-full" />
                    <span className="text-gray-600">Refrigeration Power (Electricity)</span>
                  </div>
                  <span className="font-bold font-mono text-gray-800">15%</span>
                </div>

                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 bg-emerald-400 rounded-full" />
                    <span className="text-gray-600">Office & General Maintenance</span>
                  </div>
                  <span className="font-bold font-mono text-gray-800">10%</span>
                </div>
              </div>
            </div>

          </div>
        </div>
      )}
    </div>
  );
};
