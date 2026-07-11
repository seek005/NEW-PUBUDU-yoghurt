import React, { useEffect, useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { 
  Clipboard, Search, Filter, Eye, RefreshCw, 
  MapPin, Calendar, Clock, DollarSign, Printer, ArrowRight 
} from 'lucide-react';
import { Order, OrderStatus, Customer, Product } from '../types';

export const OrdersView: React.FC = () => {
  const { t, language } = useLanguage();
  const [orders, setOrders] = useState<Order[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  // Search and status tabs
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState<OrderStatus | 'All'>('All');

  // Active Selected Invoice Modal
  const [selectedInvoice, setSelectedInvoice] = useState<any | null>(null);

  const statuses: (OrderStatus | 'All')[] = [
    'All', 'Pending', 'Preparing', 'Packed', 'Out for Delivery', 'Delivered', 'Returned', 'Cancelled'
  ];

  const fetchOrdersData = async () => {
    setLoading(true);
    try {
      const oRes = await fetch('/api/orders');
      setOrders(await oRes.json());

      const cRes = await fetch('/api/customers');
      setCustomers(await cRes.json());

      const pRes = await fetch('/api/products');
      setProducts(await pRes.json());
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrdersData();
  }, []);

  const handleUpdateStatus = async (orderId: string, newStatus: OrderStatus) => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/orders/${orderId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status: newStatus })
      });
      if (res.ok) {
        fetchOrdersData();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleViewInvoice = (order: Order) => {
    const customer = customers.find(c => c.id === order.customerId);
    setSelectedInvoice({
      order,
      customer
    });
  };

  const filteredOrders = orders.filter(o => {
    const customer = customers.find(c => c.id === o.customerId);
    const matchesSearch = 
      o.orderNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      customer?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      o.paymentMethod.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesTab = activeTab === 'All' || o.status === activeTab;
    return matchesSearch && matchesTab;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold text-gray-800 flex items-center">
            <Clipboard className="w-5 h-5 mr-2 text-[#009245]" />
            {t('orders')}
          </h2>
          <p className="text-xs text-gray-500">{language === 'si' ? 'සියලුම ඇණවුම් කළමනාකරණය සහ අධීක්ෂණය' : 'Track pending, preparing, and dispatched shipments'}</p>
        </div>
        <button 
          onClick={fetchOrdersData}
          className="p-2 text-gray-500 bg-white border border-neutral-100 hover:bg-neutral-50 rounded-xl transition"
        >
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-1.5 overflow-x-auto pb-2 border-b border-neutral-100">
        {statuses.map(st => {
          const count = st === 'All' ? orders.length : orders.filter(o => o.status === st).length;
          return (
            <button
              key={st}
              onClick={() => setActiveTab(st)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition ${
                activeTab === st 
                  ? 'bg-[#009245] text-white' 
                  : 'bg-white text-gray-600 border border-neutral-100 hover:bg-neutral-50'
              }`}
            >
              {st === 'All' ? (language === 'si' ? 'සියල්ල' : 'All') : st} ({count})
            </button>
          );
        })}
      </div>

      {/* Search Bar */}
      <div className="bg-white/80 p-3.5 rounded-2xl border border-neutral-100">
        <input 
          type="text" 
          placeholder={language === 'si' ? 'ඇණවුම් අංකය, පාරිභෝගිකයාගේ නම මඟින් සොයන්න...' : 'Search by Order Number or Customer Name...'}
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full px-4 py-2 bg-neutral-50 border border-neutral-100 rounded-xl text-xs focus:outline-none"
        />
      </div>

      {/* Orders list table */}
      {loading ? (
        <div className="flex justify-center py-20">
          <div className="w-8 h-8 border-4 border-[#009245]/20 border-t-[#009245] rounded-full animate-spin" />
        </div>
      ) : (
        <div className="bg-white/80 backdrop-blur rounded-3xl border border-neutral-100 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-neutral-50/50 border-b border-neutral-100 text-gray-500 font-bold">
                  <th className="p-4">{language === 'si' ? 'ඇණවුම් අංකය' : 'Order No'}</th>
                  <th className="p-4">{t('customerName')}</th>
                  <th className="p-4">{language === 'si' ? 'දිනය' : 'Date'}</th>
                  <th className="p-4">{language === 'si' ? 'මුළු මුදල' : 'Total'}</th>
                  <th className="p-4">{language === 'si' ? 'ගෙවීමේ ක්‍රමය' : 'Payment'}</th>
                  <th className="p-4">{t('status')}</th>
                  <th className="p-4 text-center">{language === 'si' ? 'ක්‍රියාකාරකම්' : 'Actions'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-50">
                {filteredOrders.map(o => {
                  const customer = customers.find(c => c.id === o.customerId);
                  return (
                    <tr key={o.id} className="hover:bg-neutral-50/40 transition">
                      <td className="p-4 font-mono font-bold text-gray-800">{o.orderNumber}</td>
                      <td className="p-4">
                        <div>
                          <p className="font-bold text-gray-800">{customer?.name}</p>
                          <p className="text-[10px] text-gray-400">📍 {customer?.area}</p>
                        </div>
                      </td>
                      <td className="p-4 text-gray-500">{new Date(o.orderDate).toLocaleDateString()}</td>
                      <td className="p-4 font-bold text-gray-800">LKR {o.total.toLocaleString()}</td>
                      <td className="p-4">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          o.paymentStatus === 'Paid' ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'
                        }`}>
                          {o.paymentMethod} ({o.paymentStatus})
                        </span>
                      </td>
                      <td className="p-4">
                        <select
                          value={o.status}
                          onChange={(e) => handleUpdateStatus(o.id, e.target.value as OrderStatus)}
                          className="px-2 py-1 bg-neutral-100 border-0 rounded-lg text-[10px] font-bold text-gray-700"
                        >
                          {statuses.filter(s => s !== 'All').map(st => (
                            <option key={st} value={st}>{st}</option>
                          ))}
                        </select>
                      </td>
                      <td className="p-4 text-center">
                        <button 
                          onClick={() => handleViewInvoice(o)}
                          className="px-3 py-1 bg-[#009245]/10 hover:bg-[#009245]/20 text-[#009245] rounded-lg text-[11px] font-bold transition"
                        >
                          Invoice
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Full modern A4 Invoice Preview Modal */}
      {selectedInvoice && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-2xl shadow-2xl p-6 overflow-y-auto max-h-[90vh]">
            <div className="flex justify-between items-center border-b border-neutral-100 pb-3 mb-6">
              <h3 className="font-bold text-gray-800 text-sm">Invoice {selectedInvoice.order.orderNumber}</h3>
              <button onClick={() => setSelectedInvoice(null)} className="text-gray-400 hover:text-gray-600 text-lg">×</button>
            </div>

            {/* Printable A4 Area */}
            <div className="p-6 border border-neutral-100 rounded-3xl font-sans text-xs text-gray-800 space-y-6" id="printable-a4">
              <div className="flex justify-between items-start">
                <div>
                  <h2 className="text-lg font-bold text-[#009245] uppercase tracking-wider">NEW PUBUDU</h2>
                  <p className="text-gray-500 font-medium">Sri Lankan Dairy Distribution Hub</p>
                  <p className="text-gray-400 mt-1">Yakkala Road, Gampaha • 0771234567</p>
                  <p className="text-gray-400">newpubudu@gmail.com</p>
                </div>
                <div className="text-right">
                  <h3 className="text-base font-bold text-neutral-800 uppercase tracking-widest">INVOICE</h3>
                  <p className="font-mono mt-1 text-gray-500">INV: {selectedInvoice.order.orderNumber}</p>
                  <p className="text-gray-400">Date: {new Date(selectedInvoice.order.orderDate).toLocaleDateString()}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-6 bg-neutral-50 p-4 rounded-2xl">
                <div>
                  <p className="text-gray-400 font-bold uppercase text-[9px] tracking-wider">BILL TO</p>
                  <p className="font-bold text-gray-800 mt-1">{selectedInvoice.customer?.name}</p>
                  <p className="text-gray-500">{selectedInvoice.customer?.address}</p>
                  <p className="text-gray-400 mt-0.5">Mobile: {selectedInvoice.customer?.mobile}</p>
                </div>
                <div className="text-right">
                  <p className="text-gray-400 font-bold uppercase text-[9px] tracking-wider">DELIVERY & PAYMENT</p>
                  <p className="font-bold text-gray-800 mt-1">Status: {selectedInvoice.order.status}</p>
                  <p className="text-gray-500">Payment Terms: {selectedInvoice.order.paymentMethod}</p>
                  <p className="text-gray-400 mt-0.5">Condition: {selectedInvoice.order.paymentStatus}</p>
                </div>
              </div>

              {/* Items Table */}
              <div className="space-y-2">
                <div className="grid grid-cols-12 font-bold bg-neutral-100 p-2.5 rounded-lg text-[10px] text-gray-500">
                  <div className="col-span-6">DESCRIPTION</div>
                  <div className="col-span-2 text-center">UNIT PRICE</div>
                  <div className="col-span-2 text-center">QTY</div>
                  <div className="col-span-2 text-right">TOTAL</div>
                </div>

                {selectedInvoice.order.items.map((item: any, idx: number) => {
                  const dbProd = products.find(p => p.id === item.productId);
                  return (
                    <div key={idx} className="grid grid-cols-12 p-2.5 border-b border-neutral-100 text-gray-700">
                      <div className="col-span-6 font-medium">
                        {dbProd ? (language === 'si' ? dbProd.nameSi : dbProd.nameEn) : `Product ID: ${item.productId}`}
                      </div>
                      <div className="col-span-2 text-center">LKR {item.price}</div>
                      <div className="col-span-2 text-center font-bold">{item.quantity}</div>
                      <div className="col-span-2 text-right font-bold">LKR {item.price * item.quantity}</div>
                    </div>
                  );
                })}
              </div>

              {/* Summary prices block */}
              <div className="flex justify-end pt-4">
                <div className="w-1/2 space-y-1.5 text-right font-medium">
                  <div className="flex justify-between">
                    <span className="text-gray-400">Subtotal:</span>
                    <span>LKR {selectedInvoice.order.subtotal.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Discount:</span>
                    <span className="text-rose-500">- LKR {selectedInvoice.order.discountValue.toLocaleString()}</span>
                  </div>
                  {selectedInvoice.order.deliveryCharge > 0 && (
                    <div className="flex justify-between">
                      <span className="text-gray-400">Delivery:</span>
                      <span>+ LKR {selectedInvoice.order.deliveryCharge}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-sm font-bold text-neutral-800 border-t border-neutral-200 pt-2">
                    <span>Grand Total:</span>
                    <span className="text-[#009245]">LKR {selectedInvoice.order.total.toLocaleString()}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex gap-2 justify-end mt-6">
              <button 
                onClick={() => window.print()}
                className="px-4 py-2 border border-neutral-200 text-xs rounded-xl flex items-center gap-1.5"
              >
                <Printer className="w-4 h-4" /> Print PDF / Invoice
              </button>
              <button 
                onClick={() => setSelectedInvoice(null)}
                className="px-5 py-2 bg-[#009245] text-white text-xs font-bold rounded-xl"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
