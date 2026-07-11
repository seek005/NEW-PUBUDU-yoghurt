import React, { useEffect, useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { 
  Receipt, Plus, DollarSign, Calendar, FileText, 
  Trash2, RefreshCw, BarChart3, TrendingDown 
} from 'lucide-react';
import { Expense, ExpenseCategory } from '../types';

export const ExpenseView: React.FC = () => {
  const { t, language } = useLanguage();
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);

  // Form Fields
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [category, setCategory] = useState<ExpenseCategory>('Fuel');
  const [amount, setAmount] = useState(0);
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [description, setDescription] = useState('');
  const [refNo, setRefNo] = useState('');

  const expenseCategories: ExpenseCategory[] = [
    'Fuel', 'Salary', 'Electricity', 'Water', 'Transport', 'Maintenance', 'Office', 'Other'
  ];

  const fetchExpenses = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/expenses');
      setExpenses(await res.json());
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExpenses();
  }, []);

  const handleCreateExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    if (amount <= 0) {
      alert('Amount must be greater than zero');
      return;
    }

    const payload = {
      category,
      amount: Number(amount),
      date,
      description,
      referenceNo: refNo
    };

    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/expenses', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        setIsModalOpen(false);
        setAmount(0);
        setDescription('');
        setRefNo('');
        fetchExpenses();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const totalExpenseSum = expenses.reduce((sum, e) => sum + e.amount, 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold text-gray-800 flex items-center">
            <Receipt className="w-5 h-5 mr-2 text-[#009245]" />
            {t('expenses')}
          </h2>
          <p className="text-xs text-gray-500">{language === 'si' ? 'ව්‍යාපාරික මෙහෙයුම් වියදම් ලේඛනය' : 'Fleet fuels, utility grids, and operational expenses'}</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-1.5 px-4 py-2 bg-[#009245] hover:bg-[#007a39] text-xs text-white font-bold rounded-xl shadow-sm transition"
        >
          <Plus className="w-4 h-4" />
          {language === 'si' ? 'වියදමක් එක් කරන්න' : 'Add Expense'}
        </button>
      </div>

      {/* Expense Stats overview card */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-[#009245]/5 border border-[#009245]/10 p-5 rounded-3xl flex items-center justify-between">
          <div>
            <p className="text-xs text-gray-500 uppercase tracking-wider">Total Expenses This Month</p>
            <h3 className="text-xl font-bold text-slate-800 mt-1">LKR {totalExpenseSum.toLocaleString()}</h3>
          </div>
          <div className="p-3 bg-[#009245]/10 text-[#009245] rounded-2xl">
            <TrendingDown className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-amber-50 border border-amber-100 p-5 rounded-3xl flex items-center justify-between">
          <div>
            <p className="text-xs text-gray-500 uppercase tracking-wider">Primary Expense category</p>
            <h3 className="text-xl font-bold text-slate-800 mt-1">Fuel & Logistics</h3>
          </div>
          <div className="p-3 bg-amber-100 text-amber-500 rounded-2xl">
            <BarChart3 className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Expense Ledger Feed */}
      {loading ? (
        <div className="flex justify-center py-20">
          <RefreshCw className="w-6 h-6 text-[#009245] animate-spin" />
        </div>
      ) : (
        <div className="bg-white/80 rounded-3xl border border-neutral-100 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-neutral-50 border-b border-neutral-100 text-gray-500 font-bold">
                  <th className="p-4">Category</th>
                  <th className="p-4">Amount</th>
                  <th className="p-4">Date</th>
                  <th className="p-4">Reference / Voucher No</th>
                  <th className="p-4">Description</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-50">
                {expenses.map((e, idx) => (
                  <tr key={idx} className="hover:bg-neutral-50/40">
                    <td className="p-4 font-bold text-gray-800">
                      <span className="bg-neutral-100 text-gray-700 px-2.5 py-1 rounded-full text-[10px] font-bold">
                        {e.category}
                      </span>
                    </td>
                    <td className="p-4 font-bold text-rose-600">LKR {e.amount.toLocaleString()}</td>
                    <td className="p-4 text-gray-500">{new Date(e.date).toLocaleDateString()}</td>
                    <td className="p-4 text-gray-500 font-mono">{e.referenceNo || '-'}</td>
                    <td className="p-4 text-gray-500 italic max-w-xs truncate">{e.description}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Expense Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-md shadow-xl border border-neutral-100 p-6">
            <div className="flex justify-between items-center border-b border-neutral-100 pb-3 mb-4">
              <h3 className="font-bold text-gray-800 text-sm">Add Business Expense</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600 text-lg">×</button>
            </div>

            <form onSubmit={handleCreateExpense} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-gray-600 block mb-1">Category *</label>
                  <select 
                    value={category} onChange={(e) => setCategory(e.target.value as ExpenseCategory)}
                    className="w-full px-3 py-2 bg-neutral-50 border border-neutral-100 rounded-xl text-xs focus:outline-none"
                  >
                    {expenseCategories.map((c, idx) => (
                      <option key={idx} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-600 block mb-1">Amount (LKR) *</label>
                  <input 
                    type="number" required min="1" step="0.01"
                    value={amount} onChange={(e) => setAmount(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-neutral-50 border border-neutral-100 rounded-xl text-xs focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-gray-600 block mb-1">Date *</label>
                  <input 
                    type="date" required
                    value={date} onChange={(e) => setDate(e.target.value)}
                    className="w-full px-3 py-2 bg-neutral-50 border border-neutral-100 rounded-xl text-xs text-gray-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-600 block mb-1">Voucher / Slip No</label>
                  <input 
                    type="text"
                    placeholder="e.g. V-8841"
                    value={refNo} onChange={(e) => setRefNo(e.target.value)}
                    className="w-full px-3 py-2 bg-neutral-50 border border-neutral-100 rounded-xl text-xs focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-gray-600 block mb-1">Expense Description *</label>
                <textarea 
                  required
                  value={description} onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe expense details (e.g. Fuel for WP LH-4521)"
                  className="w-full p-3 bg-neutral-50 border border-neutral-100 rounded-xl text-xs focus:outline-none"
                  rows={2.5}
                />
              </div>

              <div className="flex justify-end gap-2 pt-4 border-t border-neutral-100">
                <button 
                  type="button" 
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 border border-neutral-200 text-xs rounded-xl"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="px-5 py-2 bg-[#009245] text-xs text-white font-bold rounded-xl"
                >
                  Save Expense
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
