import React, { useEffect, useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { 
  Users, Search, Plus, Edit3, Trash2, MapPin, 
  Phone, MessageSquare, ShieldAlert, CreditCard, ExternalLink, Download,
  FileText, BadgePercent, CheckCircle2, Clock, ListChecks, RefreshCw
} from 'lucide-react';
import { Customer, CustomerType, DeliveryRoute, LedgerEntry, DiscountHistoryEntry, Product } from '../types';

export const CustomerView: React.FC = () => {
  const { t, language } = useLanguage();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [routes, setRoutes] = useState<DeliveryRoute[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  // Current Logged In User for role checking
  const [currentUser, setCurrentUser] = useState<any>(null);

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState<string>('All');
  const [selectedRoute, setSelectedRoute] = useState<string>('All');

  // Add / Edit Customer Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);

  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [mobile, setMobile] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [address, setAddress] = useState('');
  const [gmap, setGmap] = useState('');
  const [creditLimit, setCreditLimit] = useState(0);
  const [outstanding, setOutstanding] = useState(0);
  const [area, setArea] = useState('');
  const [routeId, setRouteId] = useState('');
  const [deliveryDay, setDeliveryDay] = useState('Monday');
  const [customerType, setCustomerType] = useState<CustomerType>('Shop');

  // LEDGER MODAL
  const [isLedgerModalOpen, setIsLedgerModalOpen] = useState(false);
  const [selectedLedgerCustomer, setSelectedLedgerCustomer] = useState<Customer | null>(null);
  const [ledgerEntries, setLedgerEntries] = useState<LedgerEntry[]>([]);
  const [ledgerLoading, setLedgerLoading] = useState(false);

  // RECORD PAYMENT FORM FIELDS
  const [payAmount, setPayAmount] = useState<number>(0);
  const [payMethod, setPayMethod] = useState<'Cash' | 'Card' | 'Bank Transfer'>('Cash');
  const [payReceipt, setPayReceipt] = useState('');
  const [payNotes, setPayNotes] = useState('');

  // DISCOUNTS & TERMS MODAL
  const [isDiscountModalOpen, setIsDiscountModalOpen] = useState(false);
  const [selectedDiscountCustomer, setSelectedDiscountCustomer] = useState<Customer | null>(null);
  const [discountHistory, setDiscountHistory] = useState<DiscountHistoryEntry[]>([]);
  const [discountHistoryLoading, setDiscountHistoryLoading] = useState(false);

  // DISCOUNT FORM FIELDS
  const [discPercent, setDiscPercent] = useState<number>(0);
  const [discAmount, setDiscAmount] = useState<number>(0);
  const [discLimit, setDiscLimit] = useState<number>(50000);
  const [discDueDays, setDiscDueDays] = useState<number>(30);
  const [discType, setDiscType] = useState<CustomerType>('Shop');

  const customerTypes: CustomerType[] = [
    'Retail', 'Wholesale', 'Hotel', 'Restaurant', 'Super Market', 'Shop', 'Retail Shop', 'Wholesale Shop', 'Supermarket', 'Distributor'
  ];

  const daysOfWeek = [
    'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'
  ];

  const fetchCustomersAndRoutes = async () => {
    setLoading(true);
    const uStr = localStorage.getItem('user');
    if (uStr) {
      setCurrentUser(JSON.parse(uStr));
    }

    try {
      const res = await fetch('/api/customers');
      const data = await res.json();
      setCustomers(data);

      const rRes = await fetch('/api/routes');
      if (rRes.ok) {
        setRoutes(await rRes.json());
      }

      const pRes = await fetch('/api/products');
      if (pRes.ok) {
        setProducts(await pRes.json());
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomersAndRoutes();
  }, []);

  const handleOpenAddModal = () => {
    setEditingCustomer(null);
    setName('');
    setCode(`NP-CUST-${100 + customers.length + 1}`);
    setMobile('');
    setWhatsapp('');
    setAddress('');
    setGmap('');
    setCreditLimit(50000);
    setOutstanding(0);
    setArea('');
    setRouteId(routes[0]?.id || '');
    setDeliveryDay('Monday');
    setCustomerType('Shop');
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (c: Customer) => {
    setEditingCustomer(c);
    setName(c.name);
    setCode(c.customerCode);
    setMobile(c.mobile);
    setWhatsapp(c.whatsApp);
    setAddress(c.address);
    setGmap(c.googleMapLocation || '');
    setCreditLimit(c.creditLimit);
    setOutstanding(c.outstandingBalance);
    setArea(c.area);
    setRouteId(c.routeId);
    setDeliveryDay(c.deliveryDay);
    setCustomerType(c.customerType);
    setIsModalOpen(true);
  };

  const handleDeleteCustomer = async (id: string) => {
    if (!confirm(language === 'si' ? 'ඔබට මෙම පාරිභෝගිකයාව මකා දැමීමට අවශ්‍ය බව ස්ථිරද?' : 'Are you sure you want to delete this customer?')) {
      return;
    }
    try {
      const res = await fetch(`/api/customers/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      if (res.ok) {
        fetchCustomersAndRoutes();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleSaveCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      name,
      customerCode: code,
      mobile,
      whatsApp: whatsapp || mobile,
      address,
      googleMapLocation: gmap,
      creditLimit: Number(creditLimit),
      outstandingBalance: Number(outstanding),
      area,
      routeId,
      deliveryDay,
      customerType
    };

    const url = editingCustomer ? `/api/customers/${editingCustomer.id}` : '/api/customers';
    const method = editingCustomer ? 'PUT' : 'POST';

    try {
      const res = await fetch(url, {
        method,
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        setIsModalOpen(false);
        fetchCustomersAndRoutes();
      } else {
        const err = await res.json();
        alert(err.error || 'Failed to save customer');
      }
    } catch (e) {
      console.error(e);
    }
  };

  // FETCH LEDGER
  const handleOpenLedger = async (c: Customer) => {
    setSelectedLedgerCustomer(c);
    setLedgerLoading(true);
    setIsLedgerModalOpen(true);
    setPayAmount(0);
    setPayNotes('');
    setPayReceipt('');

    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/customers/${c.id}/ledger`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setLedgerEntries(data.entries);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLedgerLoading(false);
    }
  };

  // RECORD CREDIT PAYMENT SUBMIT
  const handleRecordPaymentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedLedgerCustomer) return;
    if (payAmount <= 0) {
      alert('Payment amount must be greater than zero');
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/customers/${selectedLedgerCustomer.id}/payments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          amount: payAmount,
          paymentMethod: payMethod,
          referenceNo: payReceipt,
          notes: payNotes
        })
      });

      if (res.ok) {
        alert('Credit payment recorded and customer outstanding balance reduced successfully!');
        // Refresh the ledger
        handleOpenLedger(selectedLedgerCustomer);
        fetchCustomersAndRoutes();
      } else {
        const err = await res.json();
        alert(`Error: ${err.error}`);
      }
    } catch (e) {
      console.error(e);
    }
  };

  // FETCH DISCOUNTS
  const handleOpenDiscounts = async (c: Customer) => {
    setSelectedDiscountCustomer(c);
    setDiscPercent(c.fixedDiscountPercent || 0);
    setDiscAmount(c.fixedDiscountAmount || 0);
    setDiscLimit(c.creditLimit);
    setDiscDueDays(c.paymentDueDays || 30);
    setDiscType(c.customerType);
    setDiscountHistoryLoading(true);
    setIsDiscountModalOpen(true);

    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/customers/${c.id}/discount-history`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        setDiscountHistory(await res.json());
      }
    } catch (e) {
      console.error(e);
    } finally {
      setDiscountHistoryLoading(false);
    }
  };

  // RECORD DISCOUNT UPDATE
  const handleSaveDiscountsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDiscountCustomer) return;

    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/customers/${selectedDiscountCustomer.id}/discount`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          fixedDiscountPercent: discPercent,
          fixedDiscountAmount: discAmount,
          creditLimit: discLimit,
          paymentDueDays: discDueDays,
          customerType: discType
        })
      });

      if (res.ok) {
        alert('Enterprise shop terms, discount rates, and credit limits updated successfully!');
        setIsDiscountModalOpen(false);
        fetchCustomersAndRoutes();
      } else {
        const err = await res.json();
        alert(`Error: ${err.error}`);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleExportCSV = () => {
    const headers = 'Code,Name,Type,Mobile,Outstanding,Limit,Area,Route,Day\n';
    const rows = customers.map(c => `"${c.customerCode}","${c.name}","${c.customerType}","${c.mobile}",${c.outstandingBalance},${c.creditLimit},"${c.area}","${c.routeId}","${c.deliveryDay}"`).join('\n');
    const blob = new Blob([headers + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `NewPubudu_Customers_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const filteredCustomers = customers.filter(c => {
    const matchesSearch = 
      c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.customerCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.mobile.includes(searchTerm) ||
      c.area.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = selectedType === 'All' || c.customerType === selectedType;
    const matchesRoute = selectedRoute === 'All' || c.routeId === selectedRoute;
    return matchesSearch && matchesType && matchesRoute;
  });

  const isOwnerOrAdmin = currentUser?.role === 'Owner' || currentUser?.role === 'Admin';

  return (
    <div className="space-y-6">
      {/* Action header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-800 flex items-center">
            <Users className="w-5 h-5 mr-2 text-[#009245]" />
            {t('customers')} ({filteredCustomers.length})
          </h2>
          <p className="text-xs text-gray-500">
            {language === 'si' ? 'ව්‍යාපාරික පාරිභෝගික දත්ත ගොනුව සහ ණය ශේෂ පාලනය' : 'B2B client listings & outstanding control'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={handleExportCSV}
            className="flex items-center gap-1.5 px-4 py-2 border border-neutral-200 text-xs text-gray-600 rounded-xl bg-white hover:bg-neutral-50 transition"
          >
            <Download className="w-4 h-4" />
            {t('export')}
          </button>
          <button 
            onClick={handleOpenAddModal}
            className="flex items-center gap-1.5 px-4 py-2 bg-[#009245] hover:bg-[#007a39] text-xs text-white font-bold rounded-xl shadow-sm transition"
          >
            <Plus className="w-4 h-4" />
            {t('add')}
          </button>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="bg-white/80 backdrop-blur-md p-4 rounded-2xl border border-neutral-100 flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-2.5 w-4.5 h-4.5 text-gray-400" />
          <input 
            type="text" 
            placeholder={language === 'si' ? 'නම, කේතය, දුරකථනය හෝ ප්‍රදේශය මඟින් සොයන්න...' : 'Search by Name, Code, Phone, Area...'}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-neutral-50 border border-neutral-100 rounded-xl text-xs focus:outline-none focus:border-[#009245] transition"
          />
        </div>
        <div className="flex gap-2 flex-wrap">
          <select 
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            className="px-3 py-2 bg-neutral-50 border border-neutral-100 rounded-xl text-xs focus:outline-none text-gray-600"
          >
            <option value="All">{language === 'si' ? 'සියලුම පාරිභෝගික වර්ග' : 'All Customer Types'}</option>
            {customerTypes.map((type, i) => (
              <option key={i} value={type}>{type}</option>
            ))}
          </select>
          <select 
            value={selectedRoute}
            onChange={(e) => setSelectedRoute(e.target.value)}
            className="px-3 py-2 bg-neutral-50 border border-neutral-100 rounded-xl text-xs focus:outline-none text-gray-600"
          >
            <option value="All">{language === 'si' ? 'සියලුම බෙදාහැරීම් මාර්ග' : 'All Routes'}</option>
            {routes.map((r, i) => (
              <option key={i} value={r.id}>{language === 'si' ? r.routeNameSi : r.routeNameEn}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Customer Lists / Cards Grid */}
      {loading ? (
        <div className="flex justify-center py-24">
          <div className="w-8 h-8 border-4 border-[#009245]/20 border-t-[#009245] rounded-full animate-spin" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCustomers.map((c) => {
            const hasExceededCredit = c.outstandingBalance > c.creditLimit;
            const currentRoute = routes.find(r => r.id === c.routeId);
            return (
              <div key={c.id} className="bg-white rounded-3xl p-5 border border-neutral-100 hover:shadow-md transition duration-300 flex flex-col justify-between space-y-4">
                <div>
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="text-[10px] font-mono font-bold bg-neutral-100 text-neutral-600 px-2.5 py-0.5 rounded-full">
                        {c.customerCode}
                      </span>
                      <h4 className="font-bold text-gray-800 text-sm mt-1.5">{c.name}</h4>
                    </div>
                    <span className="text-[10px] font-bold px-2.5 py-1 rounded-xl bg-[#009245]/10 text-[#009245]">
                      {c.customerType}
                    </span>
                  </div>

                  <div className="space-y-1.5 mt-4 text-xs text-gray-600">
                    <p className="flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5 text-gray-400" /> {c.mobile}
                    </p>
                    <p className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-gray-400" /> {c.address}
                    </p>
                    <p className="text-[11px] text-gray-400">
                      {language === 'si' ? `ප්‍රදේශය: ${c.area} | බෙදාහැරීමේ දිනය: ${c.deliveryDay}` : `Area: ${c.area} | Day: ${c.deliveryDay}`}
                    </p>
                    {currentRoute && (
                      <p className="text-[11px] text-[#009245] font-semibold">
                        📍 {language === 'si' ? currentRoute.routeNameSi : currentRoute.routeNameEn}
                      </p>
                    )}
                  </div>
                </div>

                <div className="space-y-2 border-t border-neutral-50 pt-4">
                  {/* Credit Limit & Balance Progress bar */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px]">
                      <span className="text-gray-400">{language === 'si' ? 'හිඟ ණය ශේෂය' : 'Outstanding'}</span>
                      <span className={hasExceededCredit ? 'text-rose-600 font-bold' : 'text-gray-700 font-bold'}>
                        LKR {c.outstandingBalance.toLocaleString()} / {c.creditLimit.toLocaleString()}
                      </span>
                    </div>
                    <div className="w-full bg-neutral-100 h-1.5 rounded-full overflow-hidden">
                      <div 
                        className={`h-full rounded-full ${hasExceededCredit ? 'bg-rose-500' : 'bg-[#009245]'}`}
                        style={{ width: `${Math.min(100, (c.outstandingBalance / c.creditLimit) * 100)}%` }}
                      />
                    </div>
                    {hasExceededCredit && (
                      <span className="text-[9px] text-rose-500 font-bold flex items-center gap-0.5 animate-pulse">
                        <ShieldAlert className="w-3 h-3" /> {language === 'si' ? 'ණය සීමාව ඉක්මවා ඇත!' : 'Credit limit exceeded!'}
                      </span>
                    )}
                  </div>

                  {/* Actions buttons */}
                  <div className="flex items-center justify-between gap-1 pt-2">
                    <div className="flex items-center gap-1">
                      <a 
                        href={`https://wa.me/${c.whatsApp}`} target="_blank" rel="noreferrer"
                        className="p-1.5 text-emerald-600 bg-emerald-50 hover:bg-emerald-100 rounded-xl transition"
                        title="WhatsApp Contact"
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                      </a>
                      {c.googleMapLocation && (
                        <a 
                          href={c.googleMapLocation} target="_blank" rel="noreferrer"
                          className="p-1.5 text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-xl transition"
                          title="Google Map Location"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                      
                      {/* LEDGER ACTION */}
                      <button 
                        onClick={() => handleOpenLedger(c)}
                        className="p-1.5 text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-xl transition flex items-center gap-0.5 text-[10px] font-bold"
                        title="Customer Ledger and Payments"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        <span>Ledger</span>
                      </button>

                      {/* DISCOUNTS ACTION */}
                      {isOwnerOrAdmin && (
                        <button 
                          onClick={() => handleOpenDiscounts(c)}
                          className="p-1.5 text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded-xl transition flex items-center gap-0.5 text-[10px] font-bold"
                          title="Assigned Discounts & Price Overrides"
                        >
                          <BadgePercent className="w-3.5 h-3.5" />
                          <span>Discounts</span>
                        </button>
                      )}
                    </div>

                    <div className="flex items-center gap-0.5">
                      <button 
                        onClick={() => handleOpenEditModal(c)}
                        className="p-1.5 text-gray-500 hover:text-[#009245] hover:bg-neutral-50 rounded-xl transition"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button 
                        onClick={() => handleDeleteCustomer(c.id)}
                        className="p-1.5 text-gray-500 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add / Edit Customer Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl w-full max-w-2xl shadow-xl border border-neutral-100 max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-neutral-100 flex justify-between items-center">
              <h3 className="font-bold text-base text-gray-800">
                {editingCustomer 
                  ? (language === 'si' ? 'පාරිභෝගිකයා සංස්කරණය' : 'Edit Customer') 
                  : (language === 'si' ? 'නව පාරිභෝගිකයෙකු ඇතුළත් කිරීම' : 'Add New Customer')
                }
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600 text-lg">×</button>
            </div>

            <form onSubmit={handleSaveCustomer} className="p-6 space-y-4 text-[11px]">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="font-bold text-gray-600 block mb-1">{t('customerName')} *</label>
                  <input 
                    type="text" required
                    value={name} onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Perera Stores"
                    className="w-full px-3 py-2 bg-neutral-50 border border-neutral-100 rounded-xl text-xs focus:outline-none focus:border-[#009245]"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-600 block mb-1">{t('customerCode')}</label>
                  <input 
                    type="text" required readOnly
                    value={code}
                    className="w-full px-3 py-2 bg-neutral-100 border border-neutral-200 rounded-xl text-xs text-gray-500 font-mono animate-pulse"
                  />
                </div>

                <div>
                  <label className="font-bold text-gray-600 block mb-1">{t('mobile')} *</label>
                  <input 
                    type="text" required
                    value={mobile} onChange={(e) => setMobile(e.target.value)}
                    placeholder="e.g. 0771234567"
                    className="w-full px-3 py-2 bg-neutral-50 border border-neutral-100 rounded-xl text-xs focus:outline-none"
                  />
                </div>

                <div>
                  <label className="font-bold text-gray-600 block mb-1">WhatsApp</label>
                  <input 
                    type="text"
                    value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)}
                    placeholder="e.g. 0771234567"
                    className="w-full px-3 py-2 bg-neutral-50 border border-neutral-100 rounded-xl text-xs focus:outline-none"
                  />
                </div>

                <div>
                  <label className="font-bold text-gray-600 block mb-1">{t('customerType')} *</label>
                  <select 
                    value={customerType} onChange={(e) => setCustomerType(e.target.value as CustomerType)}
                    className="w-full px-3 py-2 bg-neutral-50 border border-neutral-100 rounded-xl text-xs focus:outline-none font-bold"
                  >
                    {customerTypes.map((type, i) => (
                      <option key={i} value={type}>{type}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="font-bold text-gray-600 block mb-1">{t('route')} *</label>
                  <select 
                    value={routeId} onChange={(e) => setRouteId(e.target.value)}
                    className="w-full px-3 py-2 bg-neutral-50 border border-neutral-100 rounded-xl text-xs focus:outline-none font-bold"
                  >
                    {routes.map((r, i) => (
                      <option key={i} value={r.id}>{language === 'si' ? r.routeNameSi : r.routeNameEn}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="font-bold text-gray-600 block mb-1">{t('deliveryDay')} *</label>
                  <select 
                    value={deliveryDay} onChange={(e) => setDeliveryDay(e.target.value)}
                    className="w-full px-3 py-2 bg-neutral-50 border border-neutral-100 rounded-xl text-xs focus:outline-none font-bold"
                  >
                    {daysOfWeek.map((day, i) => (
                      <option key={i} value={day}>{day}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="font-bold text-gray-600 block mb-1">Area / City *</label>
                  <input 
                    type="text" required
                    value={area} onChange={(e) => setArea(e.target.value)}
                    placeholder="e.g. Yakkala"
                    className="w-full px-3 py-2 bg-neutral-50 border border-neutral-100 rounded-xl text-xs focus:outline-none"
                  />
                </div>

                <div>
                  <label className="font-bold text-gray-600 block mb-1">{t('creditLimit')} (LKR) *</label>
                  <input 
                    type="number" required min="0"
                    value={creditLimit} onChange={(e) => setCreditLimit(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-neutral-50 border border-neutral-100 rounded-xl text-xs focus:outline-none"
                  />
                </div>

                <div>
                  <label className="font-bold text-gray-600 block mb-1">Current Outstanding (LKR)</label>
                  <input 
                    type="number" min="0"
                    value={outstanding} onChange={(e) => setOutstanding(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-neutral-50 border border-neutral-100 rounded-xl text-xs focus:outline-none"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="font-bold text-gray-600 block mb-1">Google Map Location URL</label>
                  <input 
                    type="text"
                    value={gmap} onChange={(e) => setGmap(e.target.value)}
                    placeholder="https://maps.google.com/?q=..."
                    className="w-full px-3 py-2 bg-neutral-50 border border-neutral-100 rounded-xl text-xs focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-gray-600 block mb-1">{t('address')} *</label>
                <textarea 
                  required
                  value={address} onChange={(e) => setAddress(e.target.value)}
                  placeholder="e.g. No. 24, Kandy Road, Yakkala"
                  className="w-full px-3 py-2 bg-neutral-50 border border-neutral-100 rounded-xl text-xs focus:outline-none"
                  rows={2}
                />
              </div>

              <div className="flex justify-end gap-2 pt-4 border-t border-neutral-100">
                <button 
                  type="button" 
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 border border-neutral-200 hover:bg-neutral-50 font-bold text-xs rounded-xl"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="px-5 py-2 bg-[#009245] hover:bg-[#007a39] font-bold text-xs text-white rounded-xl"
                >
                  Save Customer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* LEDGER & CREDIT PAYMENTS MODAL */}
      {isLedgerModalOpen && selectedLedgerCustomer && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-4xl shadow-xl border border-neutral-100 p-6 max-h-[92vh] overflow-y-auto space-y-5">
            <div className="flex justify-between items-center border-b border-neutral-50 pb-3">
              <div>
                <h3 className="font-bold text-sm text-gray-800">
                  Customer Ledger and Balance Tracking
                </h3>
                <p className="text-[10px] text-neutral-400 mt-0.5">{selectedLedgerCustomer.name} • {selectedLedgerCustomer.customerCode}</p>
              </div>
              <button onClick={() => setIsLedgerModalOpen(false)} className="text-gray-400 hover:text-gray-600 text-lg">✕</button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              
              {/* Payment Recording Form */}
              <form onSubmit={handleRecordPaymentSubmit} className="lg:col-span-4 bg-neutral-50 p-4 rounded-2xl border border-neutral-100 space-y-3.5 text-[11px]">
                <h4 className="font-bold text-xs text-neutral-700 flex items-center gap-1">
                  <CreditCard className="w-4 h-4 text-emerald-600" />
                  Record Custom Payment Receipt
                </h4>

                <div>
                  <label className="font-bold text-gray-600 block mb-1">Receipt Number / Reference</label>
                  <input 
                    type="text"
                    value={payReceipt} onChange={(e) => setPayReceipt(e.target.value)}
                    placeholder="e.g. REC-58479"
                    className="w-full px-3 py-2 bg-white border border-neutral-100 rounded-xl text-xs focus:outline-none"
                  />
                </div>

                <div>
                  <label className="font-bold text-gray-600 block mb-1">Amount to pay (LKR) *</label>
                  <input 
                    type="number" required min="1"
                    value={payAmount} onChange={(e) => setPayAmount(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-white border border-neutral-100 rounded-xl text-xs focus:outline-none font-bold text-emerald-700"
                  />
                </div>

                <div>
                  <label className="font-bold text-gray-600 block mb-1">Payment Channel *</label>
                  <select 
                    value={payMethod} onChange={(e) => setPayMethod(e.target.value as any)}
                    className="w-full px-3 py-2 bg-white border border-neutral-100 rounded-xl text-xs focus:outline-none font-bold"
                  >
                    <option value="Cash">Cash Receipt</option>
                    <option value="Card">Visa/Mastercard Card</option>
                    <option value="Bank Transfer">Bank Slip Transfer</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold text-gray-600 block mb-1">Internal Notes</label>
                  <textarea 
                    value={payNotes} onChange={(e) => setPayNotes(e.target.value)}
                    placeholder="Note down bank branches or physical check numbers"
                    className="w-full p-2.5 bg-white border border-neutral-100 rounded-xl text-xs focus:outline-none"
                    rows={2}
                  />
                </div>

                <button 
                  type="submit"
                  className="w-full py-2 bg-[#009245] hover:bg-[#007a39] text-white font-bold rounded-xl flex items-center justify-center gap-1 transition"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Apply & Reduce Balance
                </button>
              </form>

              {/* Ledger Table */}
              <div className="lg:col-span-8 space-y-3 text-[11px]">
                <h4 className="font-bold text-xs text-neutral-700 flex items-center gap-1">
                  <ListChecks className="w-4 h-4 text-[#009245]" />
                  Outstanding Account Statement (Ledger)
                </h4>

                {ledgerLoading ? (
                  <div className="flex justify-center py-16">
                    <RefreshCw className="w-5 h-5 text-[#009245] animate-spin" />
                  </div>
                ) : (
                  <div className="border border-neutral-100 rounded-2xl overflow-hidden max-h-[50vh] overflow-y-auto">
                    <table className="w-full text-left">
                      <thead>
                        <tr className="bg-neutral-50 text-neutral-500 font-bold border-b border-neutral-100">
                          <th className="p-2.5">Date</th>
                          <th className="p-2.5">Type</th>
                          <th className="p-2.5">Ref No</th>
                          <th className="p-2.5">Description</th>
                          <th className="p-2.5 text-right">Debit (+)</th>
                          <th className="p-2.5 text-right">Credit (-)</th>
                          <th className="p-2.5 text-right">Running Outstanding</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-neutral-50 text-[10px]">
                        {ledgerEntries.map((l) => (
                          <tr key={l.id} className="hover:bg-neutral-50/50">
                            <td className="p-2.5 font-mono text-neutral-400">{l.date}</td>
                            <td className="p-2.5">
                              <span className={`px-2 py-0.5 rounded-md font-bold text-[9px] ${
                                l.type === 'Invoice' ? 'bg-red-50 text-red-600' :
                                l.type === 'Payment' ? 'bg-emerald-50 text-emerald-600' :
                                l.type === 'Return' ? 'bg-blue-50 text-blue-600' : 'bg-neutral-100 text-neutral-600'
                              }`}>
                                {l.type}
                              </span>
                            </td>
                            <td className="p-2.5 font-bold font-mono text-neutral-700">{l.referenceNo}</td>
                            <td className="p-2.5 text-neutral-500 max-w-[150px] truncate" title={l.description}>{l.description}</td>
                            <td className="p-2.5 text-right font-mono font-bold text-red-500">{l.debit > 0 ? `LKR ${l.debit.toLocaleString()}` : '-'}</td>
                            <td className="p-2.5 text-right font-mono font-bold text-emerald-600">{l.credit > 0 ? `LKR ${l.credit.toLocaleString()}` : '-'}</td>
                            <td className="p-2.5 text-right font-mono font-bold text-gray-800">LKR {l.runningBalance.toLocaleString()}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

            </div>

            <div className="flex justify-end pt-3 border-t border-neutral-50">
              <button 
                type="button" 
                onClick={() => setIsLedgerModalOpen(false)}
                className="px-4 py-2 bg-neutral-100 hover:bg-neutral-200 text-neutral-600 font-bold text-xs rounded-xl"
              >
                Close Statement
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SHOP DISCOUNTS & TERMS MODAL */}
      {isDiscountModalOpen && selectedDiscountCustomer && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-3xl shadow-xl border border-neutral-100 p-6 max-h-[92vh] overflow-y-auto space-y-5">
            <div className="flex justify-between items-center border-b border-neutral-50 pb-3">
              <div>
                <h3 className="font-bold text-sm text-gray-800 flex items-center gap-1">
                  <BadgePercent className="w-5 h-5 text-[#009245]" />
                  Assigned Shop Discounts & Credit Limits
                </h3>
                <p className="text-[10px] text-neutral-400 mt-0.5">{selectedDiscountCustomer.name} • {selectedDiscountCustomer.customerCode}</p>
              </div>
              <button onClick={() => setIsDiscountModalOpen(false)} className="text-gray-400 hover:text-gray-600 text-lg">✕</button>
            </div>

            <form onSubmit={handleSaveDiscountsSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-5 text-[11px]">
              
              {/* Discount inputs */}
              <div className="bg-neutral-50 p-4 rounded-2xl border border-neutral-100 space-y-4">
                <h4 className="font-bold text-xs text-neutral-700">Set Shop Special Terms</h4>
                
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="font-bold text-gray-600 block mb-1">Fixed Discount (%)</label>
                    <input 
                      type="number" min="0" max="100" step="0.1"
                      value={discPercent} onChange={(e) => setDiscPercent(Number(e.target.value))}
                      className="w-full px-3 py-2 bg-white border border-neutral-100 rounded-xl text-xs focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-gray-600 block mb-1">Fixed Discount (LKR)</label>
                    <input 
                      type="number" min="0" step="1"
                      value={discAmount} onChange={(e) => setDiscAmount(Number(e.target.value))}
                      className="w-full px-3 py-2 bg-white border border-neutral-100 rounded-xl text-xs focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="font-bold text-gray-600 block mb-1">Credit Limit (LKR)</label>
                    <input 
                      type="number" min="0"
                      value={discLimit} onChange={(e) => setDiscLimit(Number(e.target.value))}
                      className="w-full px-3 py-2 bg-white border border-neutral-100 rounded-xl text-xs focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-gray-600 block mb-1">Payment Due Limit</label>
                    <select 
                      value={discDueDays} onChange={(e) => setDiscDueDays(Number(e.target.value))}
                      className="w-full px-3 py-2 bg-white border border-neutral-100 rounded-xl text-xs focus:outline-none font-bold"
                    >
                      <option value="7">7 Days</option>
                      <option value="15">15 Days</option>
                      <option value="30">30 Days</option>
                      <option value="45">45 Days</option>
                      <option value="60">60 Days</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="font-bold text-gray-600 block mb-1">Classification Category</label>
                  <select 
                    value={discType} onChange={(e) => setDiscType(e.target.value as CustomerType)}
                    className="w-full px-3 py-2 bg-white border border-neutral-100 rounded-xl text-xs focus:outline-none font-bold"
                  >
                    {customerTypes.map((t, idx) => (
                      <option key={idx} value={t}>{t}</option>
                    ))}
                  </select>
                </div>

                <button 
                  type="submit"
                  className="w-full py-2.5 bg-[#009245] hover:bg-[#007a39] text-white font-bold rounded-xl transition"
                >
                  Apply Financial Adjustments
                </button>
              </div>

              {/* Discount History / Logs */}
              <div className="space-y-3">
                <h4 className="font-bold text-xs text-neutral-700">Discount & Terms Audit Trail</h4>
                {discountHistoryLoading ? (
                  <div className="flex justify-center py-10">
                    <RefreshCw className="w-5 h-5 text-[#009245] animate-spin" />
                  </div>
                ) : (
                  <div className="space-y-2 max-h-[40vh] overflow-y-auto pr-1">
                    {discountHistory.map((h) => (
                      <div key={h.id} className="p-3 bg-neutral-50 rounded-xl border border-neutral-100 space-y-1">
                        <div className="flex justify-between font-bold text-neutral-700 text-[10px]">
                          <span>By: {h.changedBy}</span>
                          <span className="font-mono text-neutral-400">{h.date} {h.time}</span>
                        </div>
                        <p className="text-[10px] text-neutral-500">
                          <span className="text-red-500 line-through">{h.oldValue}</span> → <span className="text-emerald-600 font-bold">{h.newValue}</span>
                        </p>
                      </div>
                    ))}
                    {discountHistory.length === 0 && (
                      <p className="text-center py-10 text-neutral-400">No discount modification records exist.</p>
                    )}
                  </div>
                )}
              </div>

            </form>

            <div className="flex justify-end pt-3 border-t border-neutral-50">
              <button 
                type="button" 
                onClick={() => setIsDiscountModalOpen(false)}
                className="px-4 py-2 bg-neutral-100 hover:bg-neutral-200 text-neutral-600 font-bold text-xs rounded-xl"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
