import React, { useEffect, useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { 
  ShoppingBag, Search, ShoppingCart, User, Plus, Minus, 
  Trash2, DollarSign, Percent, Gift, Printer, Save, FileText, CheckCircle2 
} from 'lucide-react';
import { Product, Customer, PaymentMethod, OrderItem } from '../types';

interface CartItem {
  product: Product;
  quantity: number;
}

export const POSView: React.FC = () => {
  const { t, language } = useLanguage();
  const [products, setProducts] = useState<Product[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);

  // Cart State
  const [cart, setCart] = useState<CartItem[]>([]);
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>('');
  
  // Checkout Parameters
  const [discountType, setDiscountType] = useState<'Percentage' | 'Fixed'>('Fixed');
  const [discountValue, setDiscountValue] = useState<number>(0);
  const [deliveryCharge, setDeliveryCharge] = useState<number>(0);
  const [taxRate, setTaxRate] = useState<number>(0); // e.g. 0% by default
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Cash');

  // Barcode input simulator
  const [barcodeInput, setBarcodeInput] = useState('');
  const [productSearch, setProductSearch] = useState('');
  
  // Invoice state after order success
  const [activeReceipt, setActiveReceipt] = useState<any | null>(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const pRes = await fetch('/api/products');
      if (pRes.ok) setProducts(await pRes.ok ? await pRes.json() : []);

      const cRes = await fetch('/api/customers');
      if (cRes.ok) {
        const cData = await cRes.json();
        setCustomers(cData);
        if (cData.length > 0) setSelectedCustomerId(cData[0].id);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const addToCart = (product: Product) => {
    if (product.currentStock <= 0) {
      alert(language === 'si' ? 'මෙම නිෂ්පාදනය දැනට තොග නොමැත!' : 'This product is out of stock!');
      return;
    }

    const existingIdx = cart.findIndex(item => item.product.id === product.id);
    if (existingIdx !== -1) {
      const newCart = [...cart];
      if (newCart[existingIdx].quantity >= product.currentStock) {
        alert(language === 'si' ? 'තොගයේ ඇති ප්‍රමාණය ඉක්මවිය නොහැක!' : 'Cannot exceed available stock!');
        return;
      }
      newCart[existingIdx].quantity += 1;
      setCart(newCart);
    } else {
      setCart([...cart, { product, quantity: 1 }]);
    }
  };

  const updateQuantity = (productId: string, amount: number) => {
    const existingIdx = cart.findIndex(item => item.product.id === productId);
    if (existingIdx !== -1) {
      const newCart = [...cart];
      const newQty = newCart[existingIdx].quantity + amount;
      if (newQty <= 0) {
        newCart.splice(existingIdx, 1);
      } else {
        if (newQty > newCart[existingIdx].product.currentStock) {
          alert('Cannot exceed available stock');
          return;
        }
        newCart[existingIdx].quantity = newQty;
      }
      setCart(newCart);
    }
  };

  const removeFromCart = (productId: string) => {
    setCart(cart.filter(item => item.product.id !== productId));
  };

  // Simulating barcode trigger
  const handleBarcodeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const product = products.find(p => p.barcode === barcodeInput || p.sku === barcodeInput.toUpperCase());
    if (product) {
      addToCart(product);
      setBarcodeInput('');
    } else {
      alert(language === 'si' ? 'නිෂ්පාදනය හඳුනාගත නොහැකි විය.' : 'Product not found.');
    }
  };

  // Subtotal, Discount, tax and total calculations
  const subtotal = cart.reduce((sum, item) => sum + (item.product.retailPrice * item.quantity), 0);
  
  let calculatedDiscount = 0;
  if (discountType === 'Percentage') {
    calculatedDiscount = (subtotal * discountValue) / 100;
  } else {
    calculatedDiscount = discountValue;
  }

  const tax = ((subtotal - calculatedDiscount) * taxRate) / 100;
  const total = Math.max(0, (subtotal - calculatedDiscount) + tax + deliveryCharge);

  const handleCheckout = async () => {
    if (cart.length === 0) {
      alert(language === 'si' ? 'කරුණාකර ඇණවුමට භාණ්ඩ එක් කරන්න' : 'Please add items to cart first');
      return;
    }
    if (!selectedCustomerId) {
      alert(language === 'si' ? 'කරුණාකර පාරිභෝගිකයා තෝරන්න' : 'Please select customer');
      return;
    }

    const orderItems: OrderItem[] = cart.map(item => ({
      productId: item.product.id,
      quantity: item.quantity,
      price: item.product.retailPrice,
      discount: 0
    }));

    const payload = {
      customerId: selectedCustomerId,
      items: orderItems,
      subtotal,
      discountType,
      discountValue,
      tax,
      deliveryCharge,
      total,
      paymentMethod,
      paymentStatus: paymentMethod === 'Credit' ? 'Unpaid' : 'Paid',
      status: paymentMethod === 'Credit' ? 'Pending' : 'Delivered'
    };

    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        const orderResult = await res.json();
        const selectedCust = customers.find(c => c.id === selectedCustomerId);
        
        // Populate active thermal receipt display state
        setActiveReceipt({
          order: orderResult,
          customer: selectedCust,
          items: cart
        });
        
        setCart([]);
        setDiscountValue(0);
        setDeliveryCharge(0);
        alert(language === 'si' ? 'ඇණවුම සාර්ථකව සම්පූර්ණ කරන ලදී!' : 'Order completed successfully!');
      } else {
        const err = await res.json();
        alert(err.error || 'Failed to place order');
      }
    } catch (e) {
      console.error(e);
    }
  };

  const filteredProducts = products.filter(p => 
    p.nameSi.toLowerCase().includes(productSearch.toLowerCase()) ||
    p.nameEn.toLowerCase().includes(productSearch.toLowerCase()) ||
    p.sku.toLowerCase().includes(productSearch.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* POS Screen Header */}
      <div className="flex justify-between items-center border-b border-neutral-100 pb-3">
        <div>
          <h2 className="text-xl font-bold text-gray-800 flex items-center">
            <ShoppingBag className="w-5 h-5 mr-2 text-[#009245]" />
            {t('pos')}
          </h2>
          <p className="text-xs text-gray-500">{language === 'si' ? 'වේගවත් ඇණවුම් කවුන්ටරය' : 'Express order creation and POS billing screen'}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left Columns (8/12) - Touch Grid products catalog */}
        <div className="lg:col-span-7 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Search filter */}
            <div className="relative">
              <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
              <input 
                type="text" 
                placeholder={language === 'si' ? 'නිෂ්පාදන නම හෝ කේතය...' : 'Search products...'}
                value={productSearch}
                onChange={(e) => setProductSearch(e.target.value)}
                className="w-full pl-9 pr-4 py-2 bg-white border border-neutral-100 rounded-xl text-xs focus:outline-none focus:border-[#009245] transition"
              />
            </div>

            {/* Barcode Simulator input */}
            <form onSubmit={handleBarcodeSubmit} className="flex gap-2">
              <input 
                type="text"
                placeholder={language === 'si' ? 'බාර්කෝඩ් ස්කෑනර් ආදානය...' : 'Scan / Type SKU or Barcode...'}
                value={barcodeInput}
                onChange={(e) => setBarcodeInput(e.target.value)}
                className="flex-1 px-3 py-2 bg-neutral-100 border border-neutral-200 rounded-xl text-xs font-mono focus:outline-none focus:border-[#009245]"
              />
              <button type="submit" className="px-3 bg-neutral-800 text-white rounded-xl text-xs font-bold font-mono">
                Scan
              </button>
            </form>
          </div>

          {/* Grid list */}
          {loading ? (
            <div className="flex justify-center py-20">
              <div className="w-6 h-6 border-2 border-[#009245] border-t-transparent rounded-full animate-spin" />
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5 max-h-[60vh] overflow-y-auto pr-1">
              {filteredProducts.map(p => {
                const isOutOfStock = p.currentStock <= 0;
                return (
                  <div 
                    key={p.id}
                    onClick={() => !isOutOfStock && addToCart(p)}
                    className={`bg-white p-3.5 rounded-3xl border border-neutral-100 cursor-pointer hover:border-[#009245] hover:shadow-sm transition ${
                      isOutOfStock ? 'opacity-50 cursor-not-allowed bg-neutral-50' : ''
                    }`}
                  >
                    <div className="h-24 bg-neutral-50 rounded-2xl overflow-hidden mb-2">
                      <img src={p.imageUrl} alt={p.nameEn} className="w-full h-full object-cover" />
                    </div>
                    <div className="space-y-0.5">
                      <h4 className="font-bold text-gray-800 text-[11px] leading-tight line-clamp-1">
                        {language === 'si' ? p.nameSi : p.nameEn}
                      </h4>
                      <p className="text-[10px] text-gray-400 font-mono">{p.sku}</p>
                      <div className="flex justify-between items-center pt-1.5">
                        <span className="font-bold text-xs text-slate-800">LKR {p.retailPrice}</span>
                        <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${
                          isOutOfStock ? 'bg-rose-50 text-rose-600' : 'bg-emerald-50 text-emerald-600'
                        }`}>
                          {isOutOfStock ? 'OUT' : `${p.currentStock}`}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Columns (5/12) - Checkout POS Receipt & Parameters panel */}
        <div className="lg:col-span-5 bg-white p-5 rounded-3xl border border-neutral-100 flex flex-col justify-between space-y-4">
          <div className="space-y-4">
            {/* Customer select */}
            <div>
              <label className="text-[11px] text-gray-500 font-bold block mb-1">Customer Selection</label>
              <div className="relative">
                <User className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
                <select 
                  value={selectedCustomerId}
                  onChange={(e) => setSelectedCustomerId(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 bg-neutral-50 border border-neutral-100 rounded-xl text-xs text-gray-700 focus:outline-none"
                >
                  <option value="">-- Choose Store Customer --</option>
                  {customers.map(c => (
                    <option key={c.id} value={c.id}>{c.name} ({c.customerCode})</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Cart Listing */}
            <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
              <h3 className="font-bold text-xs text-gray-700 flex items-center">
                <ShoppingCart className="w-4 h-4 mr-1 text-[#009245]" />
                Cart Items ({cart.length})
              </h3>

              {cart.length === 0 ? (
                <p className="text-xs text-gray-400 text-center py-6">Cart is empty. Touch a product to add.</p>
              ) : (
                cart.map(item => (
                  <div key={item.product.id} className="flex justify-between items-center py-2 border-b border-neutral-50">
                    <div className="flex-1 min-w-0 pr-2">
                      <h4 className="text-xs font-bold text-gray-800 truncate">
                        {language === 'si' ? item.product.nameSi : item.product.nameEn}
                      </h4>
                      <p className="text-[10px] text-gray-400 font-mono">LKR {item.product.retailPrice} each</p>
                    </div>

                    <div className="flex items-center gap-2">
                      <button 
                        onClick={() => updateQuantity(item.product.id, -1)}
                        className="p-1 bg-neutral-50 rounded-lg hover:bg-neutral-100 text-gray-600"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="text-xs font-bold font-mono w-4 text-center">{item.quantity}</span>
                      <button 
                        onClick={() => updateQuantity(item.product.id, 1)}
                        className="p-1 bg-neutral-50 rounded-lg hover:bg-neutral-100 text-gray-600"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                      <button 
                        onClick={() => removeFromCart(item.product.id)}
                        className="p-1 text-rose-500 hover:bg-rose-50 rounded-lg"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Discount / Taxes Parameters */}
            <div className="bg-neutral-50 p-3 rounded-2xl space-y-2 text-xs">
              <div className="flex justify-between items-center">
                <span className="text-gray-500 font-medium">Discount Type</span>
                <div className="flex bg-neutral-200 p-0.5 rounded-lg text-[10px] font-bold">
                  <button 
                    onClick={() => { setDiscountType('Fixed'); setDiscountValue(0); }}
                    className={`px-2 py-1 rounded-md ${discountType === 'Fixed' ? 'bg-[#009245] text-white' : 'text-gray-600'}`}
                  >
                    LKR
                  </button>
                  <button 
                    onClick={() => { setDiscountType('Percentage'); setDiscountValue(0); }}
                    className={`px-2 py-1 rounded-md ${discountType === 'Percentage' ? 'bg-[#009245] text-white' : 'text-gray-600'}`}
                  >
                    %
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] text-gray-400 block mb-0.5">Value</label>
                  <input 
                    type="number" min="0"
                    value={discountValue}
                    onChange={(e) => setDiscountValue(Number(e.target.value))}
                    className="w-full px-2 py-1 bg-white border border-neutral-200 rounded-lg text-xs"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-gray-400 block mb-0.5">Delivery Charge (LKR)</label>
                  <input 
                    type="number" min="0"
                    value={deliveryCharge}
                    onChange={(e) => setDeliveryCharge(Number(e.target.value))}
                    className="w-full px-2 py-1 bg-white border border-neutral-200 rounded-lg text-xs"
                  />
                </div>
              </div>
            </div>

            {/* Payment Methods */}
            <div>
              <label className="text-[11px] text-gray-500 font-bold block mb-1">Payment Method</label>
              <div className="grid grid-cols-4 gap-1">
                {(['Cash', 'Card', 'Bank Transfer', 'Credit'] as PaymentMethod[]).map(m => {
                  const isSel = paymentMethod === m;
                  return (
                    <button 
                      key={m}
                      onClick={() => setPaymentMethod(m)}
                      className={`py-1.5 px-1 rounded-xl text-[10px] font-bold text-center border transition ${
                        isSel 
                          ? 'bg-[#009245] text-white border-[#009245]' 
                          : 'bg-white text-gray-600 border-neutral-200 hover:bg-neutral-50'
                      }`}
                    >
                      {m}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Pricing Totals & Checkout Trigger */}
          <div className="border-t border-neutral-100 pt-3 space-y-3">
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between text-gray-500">
                <span>Subtotal</span>
                <span className="font-mono">LKR {subtotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-gray-500">
                <span>Discount</span>
                <span className="font-mono text-rose-500">- LKR {calculatedDiscount.toLocaleString()}</span>
              </div>
              {deliveryCharge > 0 && (
                <div className="flex justify-between text-gray-500">
                  <span>Delivery Charge</span>
                  <span className="font-mono">+ LKR {deliveryCharge}</span>
                </div>
              )}
              <div className="flex justify-between text-gray-800 font-bold text-sm border-t border-dashed border-neutral-100 pt-1.5">
                <span>Total Bill (LKR)</span>
                <span className="font-mono text-emerald-600">LKR {total.toLocaleString()}</span>
              </div>
            </div>

            <button 
              onClick={handleCheckout}
              className="w-full py-3 bg-[#009245] hover:bg-[#007a39] text-white text-xs font-bold rounded-2xl shadow-md transition"
            >
              COMPLETE PAYMENT & PRINT RECEIPT
            </button>
          </div>
        </div>
      </div>

      {/* Modern Thermal Receipt 80mm Popup Modal */}
      {activeReceipt && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-sm shadow-2xl p-5 overflow-y-auto max-h-[90vh]">
            <div className="flex justify-between items-center border-b border-neutral-100 pb-3 mb-4">
              <span className="text-xs font-bold text-emerald-600 flex items-center gap-1">
                <CheckCircle2 className="w-4 h-4" /> Paid Successfully
              </span>
              <button onClick={() => setActiveReceipt(null)} className="text-gray-400 hover:text-gray-600 text-lg">×</button>
            </div>

            {/* Thermal Print Receipt Simulation (80mm) */}
            <div className="bg-neutral-50 p-5 rounded-2xl border border-dashed border-neutral-200 text-center font-mono text-xs text-gray-800 space-y-4">
              <div>
                <h3 className="font-bold text-sm uppercase tracking-wider text-[#009245]">NEW PUBUDU</h3>
                <p className="text-[10px] text-gray-500 mt-0.5">YOGHURT DELIVERY SERVICE</p>
                <p className="text-[10px] text-gray-400">Gampaha Road, Yakkala • 0771234567</p>
              </div>

              <div className="border-t border-b border-dashed border-neutral-300 py-2.5 text-left text-[10px] space-y-1">
                <p>INVOICE NO: {activeReceipt.order.orderNumber}</p>
                <p>DATE: {new Date(activeReceipt.order.orderDate).toLocaleString()}</p>
                <p>CUSTOMER: {activeReceipt.customer?.name}</p>
                <p>METHOD: {activeReceipt.order.paymentMethod}</p>
              </div>

              {/* Items Table */}
              <div className="space-y-1">
                <div className="flex justify-between font-bold text-[10px] border-b border-neutral-200 pb-1">
                  <span>ITEM</span>
                  <span>QTY</span>
                  <span>AMT</span>
                </div>
                {activeReceipt.items.map((item: any, idx: number) => (
                  <div key={idx} className="flex justify-between text-[10px] text-left">
                    <span className="truncate max-w-[150px]">{language === 'si' ? item.product.nameSi : item.product.nameEn}</span>
                    <span>{item.quantity}</span>
                    <span>LKR {item.product.retailPrice * item.quantity}</span>
                  </div>
                ))}
              </div>

              {/* Totals */}
              <div className="border-t border-dashed border-neutral-300 pt-2 text-right text-[10px] space-y-1">
                <p>SUBTOTAL: LKR {activeReceipt.order.subtotal.toLocaleString()}</p>
                <p>DISCOUNT: -LKR {activeReceipt.order.discountValue.toLocaleString()}</p>
                {activeReceipt.order.deliveryCharge > 0 && <p>DELIVERY: +LKR {activeReceipt.order.deliveryCharge}</p>}
                <p className="font-bold text-xs pt-1.5 border-t border-neutral-200">TOTAL: LKR {activeReceipt.order.total.toLocaleString()}</p>
              </div>

              <div className="flex flex-col items-center gap-2 pt-4">
                {/* Visual barcode indicator */}
                <div className="w-48 h-8 bg-slate-900 flex items-center justify-center text-white font-mono text-[9px] tracking-[6px] select-none rounded">
                  ||||||||||||||||||||||
                </div>
                <p className="text-[8px] text-gray-400">Thank you for your business! / ස්තූතියි!</p>
              </div>
            </div>

            <div className="flex gap-2 mt-4">
              <button 
                onClick={() => { window.print(); }}
                className="flex-1 py-2 bg-neutral-800 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1"
              >
                <Printer className="w-4 h-4" /> Print Thermal
              </button>
              <button 
                onClick={() => setActiveReceipt(null)}
                className="flex-1 py-2 bg-[#009245] text-white font-bold text-xs rounded-xl text-center"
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
