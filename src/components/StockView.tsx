import React, { useEffect, useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { 
  Boxes, Plus, Search, Filter, RefreshCw, 
  ArrowUpRight, ArrowDownLeft, AlertCircle, FileSpreadsheet,
  CheckCircle, XCircle, ShieldAlert, Clipboard, UserCheck, Undo2
} from 'lucide-react';
import { Product, StockTransaction, StockTransactionType, ProductReturn, PendingApproval, Customer } from '../types';

export const StockView: React.FC = () => {
  const { t, language } = useLanguage();
  const [products, setProducts] = useState<Product[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [transactions, setTransactions] = useState<StockTransaction[]>([]);
  const [returns, setReturns] = useState<ProductReturn[]>([]);
  const [approvals, setApprovals] = useState<PendingApproval[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Tab control
  const [activeTab, setActiveTab] = useState<'stock' | 'returns' | 'approvals'>('stock');

  // Current Logged In User for role checking
  const [currentUser, setCurrentUser] = useState<any>(null);

  // STOCK ADJUSTMENT MODAL
  const [isStockModalOpen, setIsStockModalOpen] = useState(false);
  const [productId, setProductId] = useState('');
  const [type, setType] = useState<StockTransactionType>('Stock In');
  const [quantity, setQuantity] = useState<number>(0);
  const [batchNumber, setBatchNumber] = useState('');
  const [reason, setReason] = useState('');

  // RETURN SUBMIT MODAL
  const [isReturnModalOpen, setIsReturnModalOpen] = useState(false);
  const [retProductId, setRetProductId] = useState('');
  const [retCustomerId, setRetCustomerId] = useState('');
  const [retType, setRetType] = useState<ProductReturn['returnType']>('Customer Return');
  const [retQty, setRetQty] = useState<number>(0);
  const [retRefund, setRetRefund] = useState<number>(0);
  const [retReplQty, setRetReplQty] = useState<number>(0);
  const [retReason, setRetReason] = useState('');

  const transactionTypes: StockTransactionType[] = [
    'Stock In', 'Stock Out', 'Damage', 'Expired', 'Return', 'Adjustment'
  ];

  const returnTypes: ProductReturn['returnType'][] = [
    'Customer Return', 'Delivery Return', 'Expired Product Return', 'Damaged Product Return', 'Supplier Return', 'Exchange'
  ];

  const fetchAllData = async () => {
    setLoading(true);
    const token = localStorage.getItem('token');
    const uStr = localStorage.getItem('user');
    if (uStr) {
      setCurrentUser(JSON.parse(uStr));
    }

    try {
      // Products
      const pRes = await fetch('/api/products');
      const pData = await pRes.json();
      setProducts(pData);
      if (pData.length > 0) {
        setProductId(pData[0].id);
        setRetProductId(pData[0].id);
      }

      // Customers
      const cRes = await fetch('/api/customers');
      const cData = await cRes.json();
      setCustomers(cData);
      if (cData.length > 0) {
        setRetCustomerId(cData[0].id);
      }

      // Transactions
      const tRes = await fetch('/api/stock/transactions');
      setTransactions(await tRes.json());

      // Returns
      const retRes = await fetch('/api/returns', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (retRes.ok) {
        setReturns(await retRes.json());
      }

      // Approvals
      const appRes = await fetch('/api/approvals', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (appRes.ok) {
        setApprovals(await appRes.json());
      }

    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, []);

  const handleCreateAdjustmentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (quantity <= 0) {
      alert('Quantity must be greater than zero');
      return;
    }

    const payload = {
      productId,
      type,
      quantity,
      batchNumber,
      reason
    };

    try {
      const token = localStorage.getItem('token');
      // If user is Cashier / Rep, adjustments require approval.
      const isLowPrivilege = currentUser?.role === 'Cashier' || currentUser?.role === 'Sales Representative' || currentUser?.role === 'Delivery Rider';
      
      if (isLowPrivilege) {
        // Submit for approval
        const prod = products.find(p => p.id === productId);
        const appPayload = {
          type: 'Stock Adjustment',
          details: `Adjustment of ${quantity} units on product ${prod ? prod.nameEn : productId} (${type}). Reason: ${reason}`,
          payload: { ...payload }
        };

        const res = await fetch('/api/approvals', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify(appPayload)
        });

        if (res.ok) {
          alert('Stock adjustment submitted to Owners/Admins for approval!');
          setIsStockModalOpen(false);
          fetchAllData();
        }
      } else {
        // Process directly
        const res = await fetch('/api/stock/transactions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify(payload)
        });
        if (res.ok) {
          setIsStockModalOpen(false);
          setQuantity(0);
          setReason('');
          setBatchNumber('');
          fetchAllData();
        }
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleCreateReturnSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (retQty <= 0) {
      alert('Return quantity must be greater than zero');
      return;
    }

    const payload = {
      productId: retProductId,
      customerId: retCustomerId,
      returnType: retType,
      quantity: retQty,
      refundAmount: retRefund,
      replacementQty: retReplQty,
      reason: retReason
    };

    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/returns', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        const retData = await res.json();
        if (retData.approvalStatus === 'Approved') {
          alert('Return logged and stock updated successfully!');
        } else {
          alert('Return submitted. Pending Owner/Admin approval!');
        }
        setIsReturnModalOpen(false);
        setRetQty(0);
        setRetRefund(0);
        setRetReplQty(0);
        setRetReason('');
        fetchAllData();
      } else {
        alert('Failed to log return');
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleResolveApproval = async (id: string, status: 'Approved' | 'Rejected') => {
    const token = localStorage.getItem('token');
    try {
      const res = await fetch(`/api/approvals/${id}/resolve`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status })
      });

      if (res.ok) {
        alert(`Request ${status} successfully!`);
        fetchAllData();
      } else {
        const err = await res.json();
        alert(`Error: ${err.error}`);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const isOwnerOrAdmin = currentUser?.role === 'Owner' || currentUser?.role === 'Admin';

  return (
    <div className="space-y-6">
      {/* Action Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold text-gray-800 flex items-center">
            <Boxes className="w-5 h-5 mr-2 text-[#009245]" />
            {t('stock')}
          </h2>
          <p className="text-xs text-gray-500">
            {language === 'si' 
              ? 'නිෂ්පාදන තොග ශේෂයන්, ආපසු පැමිණි යෝගට් වාර්තා සහ කළමනාකාර අනුමැතියන්' 
              : 'Yogurt inventory levels, return management module and administrative approvals queue'}
          </p>
        </div>
        
        <div className="flex items-center gap-2">
          <button 
            onClick={() => setIsReturnModalOpen(true)}
            className="px-3.5 py-2 border border-neutral-200 text-neutral-600 bg-white hover:bg-neutral-50 text-xs font-bold rounded-xl transition"
          >
            Log Product Return
          </button>
          <button 
            onClick={() => setIsStockModalOpen(true)}
            className="px-4 py-2 bg-[#009245] hover:bg-[#007a39] text-xs text-white font-bold rounded-xl shadow-sm transition"
          >
            Record Stock Adjustment
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-neutral-100 gap-4">
        <button
          onClick={() => setActiveTab('stock')}
          className={`pb-2.5 text-xs font-bold transition-all relative ${
            activeTab === 'stock' 
              ? 'text-[#009245] border-b-2 border-[#009245]' 
              : 'text-neutral-400 hover:text-neutral-600'
          }`}
        >
          {language === 'si' ? 'ගබඩා තොග සහ ගනුදෙනු' : 'Warehouse Stock & Logs'}
        </button>
        <button
          onClick={() => setActiveTab('returns')}
          className={`pb-2.5 text-xs font-bold transition-all relative ${
            activeTab === 'returns' 
              ? 'text-[#009245] border-b-2 border-[#009245]' 
              : 'text-neutral-400 hover:text-neutral-600'
          }`}
        >
          {language === 'si' ? 'ආපසු පැමිණි භාණ්ඩ' : 'Product Returns Module'}
        </button>
        {isOwnerOrAdmin && (
          <button
            onClick={() => setActiveTab('approvals')}
            className={`pb-2.5 text-xs font-bold transition-all relative flex items-center gap-1.5 ${
              activeTab === 'approvals' 
                ? 'text-[#009245] border-b-2 border-[#009245]' 
                : 'text-neutral-400 hover:text-neutral-600'
            }`}
          >
            {language === 'si' ? 'අනුමැතියන්' : 'Approvals Overrides'}
            {approvals.filter(a => a.status === 'Pending').length > 0 && (
              <span className="bg-rose-500 text-white font-bold rounded-full w-4 h-4 inline-flex items-center justify-center text-[9px] animate-pulse">
                {approvals.filter(a => a.status === 'Pending').length}
              </span>
            )}
          </button>
        )}
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <RefreshCw className="w-6 h-6 text-[#009245] animate-spin" />
        </div>
      ) : (
        <div className="space-y-6">
          
          {/* TAB 1: STOCK INVENTORY LEVELS & TRANSACTION HISTORY */}
          {activeTab === 'stock' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Left Col: Stock levels cards */}
              <div className="lg:col-span-1 space-y-4">
                <h3 className="text-sm font-bold text-gray-700">Live Cold Storage Stock</h3>
                <div className="space-y-2.5 max-h-[60vh] overflow-y-auto pr-1">
                  {products.map(p => {
                    const isLow = p.currentStock <= p.minimumStock;
                    return (
                      <div key={p.id} className="bg-white p-3.5 rounded-2xl border border-neutral-100 flex justify-between items-center">
                        <div>
                          <h4 className="font-bold text-xs text-gray-800">{language === 'si' ? p.nameSi : p.nameEn}</h4>
                          <p className="text-[10px] text-gray-400 font-mono">SKU: {p.sku}</p>
                        </div>
                        <div className="text-right">
                          <span className={`font-bold text-xs block ${isLow ? 'text-rose-500' : 'text-[#009245]'}`}>
                            {p.currentStock} {p.unit}
                          </span>
                          {isLow && <span className="text-[9px] bg-rose-50 text-rose-500 px-1.5 py-0.5 rounded font-bold">Low</span>}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Right Col: Stock logs */}
              <div className="lg:col-span-2 space-y-4">
                <h3 className="text-sm font-bold text-gray-700">Stock Transaction History</h3>
                <div className="bg-white/80 rounded-3xl border border-neutral-100 overflow-hidden shadow-sm">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="bg-neutral-50 border-b border-neutral-100 text-gray-500 font-bold">
                          <th className="p-3">Product</th>
                          <th className="p-3">Type</th>
                          <th className="p-3 text-center">Qty</th>
                          <th className="p-3">Batch</th>
                          <th className="p-3">Reason / Details</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-neutral-50">
                        {transactions.map((tx, idx) => {
                          const dbProd = products.find(p => p.id === tx.productId);
                          const isAddition = ['Stock In', 'Return', 'Adjustment'].includes(tx.type);
                          return (
                            <tr key={idx} className="hover:bg-neutral-50/40">
                              <td className="p-3 font-bold text-gray-800">
                                {dbProd ? (language === 'si' ? dbProd.nameSi : dbProd.nameEn) : tx.productId}
                              </td>
                              <td className="p-3">
                                <span className={`flex items-center gap-1 text-[10px] font-bold ${
                                  isAddition ? 'text-emerald-600' : 'text-rose-600'
                                }`}>
                                  {isAddition ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownLeft className="w-3 h-3" />}
                                  {tx.type}
                                </span>
                              </td>
                              <td className="p-3 text-center font-bold font-mono">
                                {isAddition ? '+' : '-'}{tx.quantity}
                              </td>
                              <td className="p-3 text-gray-500 font-mono">{tx.batchNumber || '-'}</td>
                              <td className="p-3 text-gray-500 italic max-w-[150px] truncate">{tx.reason || 'None'}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: PRODUCT RETURNS TRACKING (Enterprise Returns System) */}
          {activeTab === 'returns' && (
            <div className="bg-white p-5 rounded-3xl border border-neutral-100 space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-sm font-bold text-gray-800 flex items-center gap-1">
                  <Undo2 className="w-4 h-4 text-emerald-600" />
                  Product Returns Register (Customer / Driver / Supplier)
                </h3>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-[11px]">
                  <thead>
                    <tr className="border-b border-neutral-100 text-neutral-400 font-bold">
                      <th className="py-2.5">Return No</th>
                      <th className="py-2.5">Type</th>
                      <th className="py-2.5">Product</th>
                      <th className="py-2.5">Shop / Customer</th>
                      <th className="py-2.5 text-center">Qty</th>
                      <th className="py-2.5">Refund (LKR)</th>
                      <th className="py-2.5">Status</th>
                      <th className="py-2.5">Approved By</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-50">
                    {returns.map(r => {
                      const prod = products.find(p => p.id === r.productId);
                      const cust = customers.find(c => c.id === r.customerId);
                      return (
                        <tr key={r.id} className="hover:bg-neutral-50/50">
                          <td className="py-2.5 font-bold font-mono text-gray-700">{r.returnNumber}</td>
                          <td className="py-2.5">
                            <span className="px-2 py-0.5 bg-neutral-100 text-neutral-600 rounded-md font-bold text-[10px]">
                              {r.returnType}
                            </span>
                          </td>
                          <td className="py-2.5 font-bold">{prod ? prod.nameEn : 'Unknown Product'}</td>
                          <td className="py-2.5">{cust ? cust.name : 'N/A (Warehouse)'}</td>
                          <td className="py-2.5 text-center font-bold font-mono">{r.quantity}</td>
                          <td className="py-2.5 font-bold">LKR {r.refundAmount?.toLocaleString()}</td>
                          <td className="py-2.5">
                            <span className={`px-2 py-0.5 rounded-md font-bold text-[9px] ${
                              r.approvalStatus === 'Approved' 
                                ? 'bg-green-50 text-green-600' 
                                : 'bg-amber-50 text-amber-600'
                            }`}>
                              {r.approvalStatus}
                            </span>
                          </td>
                          <td className="py-2.5 text-neutral-500 font-medium">{r.approvedBy || '-'}</td>
                        </tr>
                      );
                    })}
                    {returns.length === 0 && (
                      <tr>
                        <td colSpan={8} className="py-8 text-center text-neutral-400">
                          No product returns have been recorded yet.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 3: ADMIN APPROVALS QUEUE */}
          {activeTab === 'approvals' && isOwnerOrAdmin && (
            <div className="bg-white p-5 rounded-3xl border border-neutral-100 space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-sm font-bold text-gray-800 flex items-center gap-1.5">
                  <ShieldAlert className="w-4 h-4 text-rose-500" />
                  Owners & Admins Overrides and Approvals Queue
                </h3>
              </div>

              <div className="space-y-3">
                {approvals.map(app => (
                  <div key={app.id} className="p-4 rounded-2xl bg-neutral-50 border border-neutral-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 text-[11px]">
                    <div className="space-y-1">
                      <div className="flex items-center gap-1.5">
                        <span className="px-2.5 py-0.5 bg-rose-50 text-rose-600 font-bold rounded-md text-[9px] uppercase tracking-wider">
                          {app.type}
                        </span>
                        <span className="text-neutral-400 font-mono">{new Date(app.requestedAt).toLocaleString()}</span>
                      </div>
                      <p className="font-bold text-gray-800">{app.details}</p>
                      <p className="text-[10px] text-neutral-500">Requested By: <span className="font-bold text-neutral-700">{app.requestedBy}</span></p>
                      {app.approvedBy && (
                        <p className="text-[9px] text-emerald-600 font-bold">
                          Resolved: {app.status} by {app.approvedBy} at {app.actionedAt && new Date(app.actionedAt).toLocaleString()}
                        </p>
                      )}
                    </div>

                    <div className="flex gap-1.5">
                      {app.status === 'Pending' ? (
                        <>
                          <button 
                            onClick={() => handleResolveApproval(app.id, 'Approved')}
                            className="px-3.5 py-1.5 bg-[#009245] hover:bg-[#007a39] text-white font-bold rounded-xl flex items-center gap-1 shadow-sm"
                          >
                            <CheckCircle className="w-3.5 h-3.5" />
                            Approve
                          </button>
                          <button 
                            onClick={() => handleResolveApproval(app.id, 'Rejected')}
                            className="px-3.5 py-1.5 bg-neutral-200 hover:bg-neutral-300 text-neutral-700 font-bold rounded-xl flex items-center gap-1"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            Reject
                          </button>
                        </>
                      ) : (
                        <span className={`px-3 py-1 font-bold rounded-lg text-[10px] ${
                          app.status === 'Approved' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                        }`}>
                          {app.status}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
                {approvals.length === 0 && (
                  <div className="py-12 text-center text-neutral-400">
                    No approval override overrides are currently requested.
                  </div>
                )}
              </div>
            </div>
          )}

        </div>
      )}

      {/* STOCK ADJUSTMENT FORM MODAL */}
      {isStockModalOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-md shadow-xl border border-neutral-100 p-6">
            <div className="flex justify-between items-center border-b border-neutral-100 pb-3 mb-4">
              <h3 className="font-bold text-gray-800 text-xs">Create Stock Transaction</h3>
              <button onClick={() => setIsStockModalOpen(false)} className="text-gray-400 hover:text-gray-600 text-lg">×</button>
            </div>

            <form onSubmit={handleCreateAdjustmentSubmit} className="space-y-4 text-[11px]">
              <div>
                <label className="text-xs font-bold text-gray-600 block mb-1">Select Product *</label>
                <select 
                  value={productId} onChange={(e) => setProductId(e.target.value)}
                  className="w-full px-3 py-2 bg-neutral-50 border border-neutral-100 rounded-xl text-xs focus:outline-none font-bold"
                >
                  {products.map(p => (
                    <option key={p.id} value={p.id}>{language === 'si' ? p.nameSi : p.nameEn} ({p.sku})</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-gray-600 block mb-1">Adjustment Type *</label>
                  <select 
                    value={type} onChange={(e) => setType(e.target.value as StockTransactionType)}
                    className="w-full px-3 py-2 bg-neutral-50 border border-neutral-100 rounded-xl text-xs focus:outline-none font-bold"
                  >
                    {transactionTypes.map((t, idx) => (
                      <option key={idx} value={t}>{t}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-600 block mb-1">Quantity *</label>
                  <input 
                    type="number" required min="1"
                    value={quantity} onChange={(e) => setQuantity(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-neutral-50 border border-neutral-100 rounded-xl text-xs focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-gray-600 block mb-1">Batch Number</label>
                <input 
                  type="text"
                  placeholder="e.g. B-YOG-88"
                  value={batchNumber} onChange={(e) => setBatchNumber(e.target.value)}
                  className="w-full px-3 py-2 bg-neutral-50 border border-neutral-100 rounded-xl text-xs focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-gray-600 block mb-1">Reason / Adjustments note</label>
                <textarea 
                  value={reason} onChange={(e) => setReason(e.target.value)}
                  placeholder="Describe reason: damage, periodic physical counts, expired batch"
                  className="w-full p-3 bg-neutral-50 border border-neutral-100 rounded-xl text-xs focus:outline-none"
                  rows={2.5}
                />
              </div>

              <div className="flex justify-end gap-2 pt-4 border-t border-neutral-100">
                <button 
                  type="button" 
                  onClick={() => setIsStockModalOpen(false)}
                  className="px-4 py-2 bg-neutral-100 hover:bg-neutral-200 text-neutral-600 font-bold rounded-xl"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="px-5 py-2 bg-[#009245] hover:bg-[#007a39] text-white font-bold rounded-xl"
                >
                  {currentUser?.role === 'Cashier' || currentUser?.role === 'Sales Representative' ? 'Submit For Approval' : 'Enforce Adjustment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* PRODUCT RETURN FORM MODAL */}
      {isReturnModalOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-lg shadow-xl border border-neutral-100 p-6">
            <div className="flex justify-between items-center border-b border-neutral-100 pb-3 mb-4">
              <h3 className="font-bold text-gray-800 text-sm">Log Product Return / spoilage</h3>
              <button onClick={() => setIsReturnModalOpen(false)} className="text-gray-400 hover:text-gray-600 text-lg">×</button>
            </div>

            <form onSubmit={handleCreateReturnSubmit} className="space-y-3.5 text-[11px]">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-600 block mb-1">Return Category *</label>
                  <select 
                    value={retType} onChange={(e) => setRetType(e.target.value as any)}
                    className="w-full px-3 py-2 bg-neutral-50 border border-neutral-100 rounded-xl text-xs focus:outline-none font-bold"
                  >
                    {returnTypes.map((t, idx) => (
                      <option key={idx} value={t}>{t}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="font-bold text-gray-600 block mb-1">Select Product *</label>
                  <select 
                    value={retProductId} onChange={(e) => setRetProductId(e.target.value)}
                    className="w-full px-3 py-2 bg-neutral-50 border border-neutral-100 rounded-xl text-xs focus:outline-none font-bold"
                  >
                    {products.map(p => (
                      <option key={p.id} value={p.id}>{p.nameEn} ({p.sku})</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="font-bold text-gray-600 block mb-1">Select Shop / Customer</label>
                <select 
                  value={retCustomerId} onChange={(e) => setRetCustomerId(e.target.value)}
                  className="w-full px-3 py-2 bg-neutral-50 border border-neutral-100 rounded-xl text-xs focus:outline-none font-bold"
                >
                  <option value="">No customer associated (Direct spoil/warehouse)</option>
                  {customers.map(c => (
                    <option key={c.id} value={c.id}>{c.name} ({c.customerType})</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="font-bold text-gray-600 block mb-1">Quantity *</label>
                  <input 
                    type="number" required min="1"
                    value={retQty} onChange={(e) => setRetQty(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-neutral-50 border border-neutral-100 rounded-xl text-xs focus:outline-none"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-600 block mb-1">Replacement Qty</label>
                  <input 
                    type="number" required min="0"
                    value={retReplQty} onChange={(e) => setRetReplQty(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-neutral-50 border border-neutral-100 rounded-xl text-xs focus:outline-none"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-600 block mb-1">Refund Credit (LKR)</label>
                  <input 
                    type="number" required min="0"
                    value={retRefund} onChange={(e) => setRetRefund(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-neutral-50 border border-neutral-100 rounded-xl text-xs focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-gray-600 block mb-1">Reason / Condition *</label>
                <textarea 
                  required
                  value={retReason} onChange={(e) => setRetReason(e.target.value)}
                  placeholder="e.g. Expired batch returning from Gampaha distributor, damaged cup seals"
                  className="w-full p-3 bg-neutral-50 border border-neutral-100 rounded-xl text-xs focus:outline-none"
                  rows={2}
                />
              </div>

              <div className="flex justify-end gap-2 pt-4 border-t border-neutral-100">
                <button 
                  type="button" 
                  onClick={() => setIsReturnModalOpen(false)}
                  className="px-4 py-2 bg-neutral-100 hover:bg-neutral-200 text-neutral-600 font-bold rounded-xl"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="px-5 py-2 bg-[#009245] hover:bg-[#007a39] text-white font-bold rounded-xl"
                >
                  {isOwnerOrAdmin ? 'Approve & Log Return' : 'Submit Return For Approval'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
