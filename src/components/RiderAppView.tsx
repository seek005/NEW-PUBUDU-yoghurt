import React, { useEffect, useState, useRef } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { 
  Truck, Phone, MessageSquare, MapPin, CheckCircle, 
  XCircle, Camera, Signature, RefreshCw, ChevronLeft, Map, FileCheck2, ArrowRight
} from 'lucide-react';
import { Order, Customer } from '../types';

export const RiderAppView: React.FC = () => {
  const { t, language } = useLanguage();
  const [deliveries, setDeliveries] = useState<Order[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);

  // Selected Order for detail/fulfillment view
  const [activeOrder, setActiveOrder] = useState<Order | null>(null);
  
  // Signature Drawing State
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [signatureCaptured, setSignatureCaptured] = useState(false);
  
  // Camera simulation state
  const [proofPhoto, setProofPhoto] = useState<string | null>(null);
  const [deliveryNotes, setDeliveryNotes] = useState('');

  const fetchRiderData = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/rider/deliveries', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        setDeliveries(await res.json());
      }

      const cRes = await fetch('/api/customers');
      if (cRes.ok) {
        setCustomers(await cRes.json());
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRiderData();
  }, []);

  const handleSelectOrder = (order: Order) => {
    setActiveOrder(order);
    setProofPhoto(null);
    setSignatureCaptured(false);
    setDeliveryNotes(order.notes || '');
    // Delay initialization of canvas so element mounts
    setTimeout(() => {
      initCanvas();
    }, 100);
  };

  // Canvas Signature Capture pad implementation
  const initCanvas = () => {
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 2.5;
        ctx.lineCap = 'round';
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    }
  };

  const getEventCoordinates = (e: React.MouseEvent | React.TouchEvent | any) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    
    // Support mouse and touch
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    
    return {
      x: clientX - rect.left,
      y: clientY - rect.top
    };
  };

  const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault();
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { x, y } = getEventCoordinates(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
    setIsDrawing(true);
  };

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault();
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { x, y } = getEventCoordinates(e);
    ctx.lineTo(x, y);
    ctx.stroke();
    setSignatureCaptured(true);
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const clearSignature = () => {
    initCanvas();
    setSignatureCaptured(false);
  };

  // Simulated Instant delivery verification photos
  const handleSimulatePhoto = () => {
    const images = [
      'https://images.unsplash.com/photo-1571244856353-4f6603d7cd51?w=400&q=80', // box of milk
      'https://images.unsplash.com/photo-1488477181946-6428a0291777?w=400&q=80', // yoghurt delivery
      'https://images.unsplash.com/photo-1550583724-b2692b85b150?w=400&q=80'
    ];
    const pickedImage = images[Math.floor(Math.random() * images.length)];
    setProofPhoto(pickedImage);
  };

  const handleFulfillDelivery = async (status: 'Delivered' | 'Returned') => {
    if (!activeOrder) return;
    
    let base64Signature = '';
    const canvas = canvasRef.current;
    if (canvas && signatureCaptured) {
      base64Signature = canvas.toDataURL();
    }

    const payload = {
      status,
      signatureProof: base64Signature,
      photoProof: proofPhoto,
      notes: deliveryNotes
    };

    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/rider/deliveries/${activeOrder.id}/complete`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        setActiveOrder(null);
        fetchRiderData();
      }
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="max-w-md mx-auto bg-slate-50 min-h-[85vh] rounded-[40px] border-[12px] border-slate-900 shadow-2xl relative overflow-hidden flex flex-col justify-between font-sans">
      {/* Phone Camera / Status notch */}
      <div className="bg-slate-900 h-6 flex justify-between items-center px-6 text-white text-[10px] font-mono select-none">
        <span>09:41 AM</span>
        <div className="w-20 h-4 bg-slate-900 absolute left-1/2 -translate-x-1/2 rounded-b-xl" />
        <span className="flex items-center gap-1">📶🔋 100%</span>
      </div>

      {/* Rider view body */}
      <div className="flex-1 overflow-y-auto p-4 pb-20">
        {!activeOrder ? (
          // Deliveries List
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="font-bold text-gray-800 text-base">{language === 'si' ? 'අද දවසේ බෙදාහැරීම්' : "Today's Deliveries"}</h3>
                <p className="text-[11px] text-gray-400">NP Dispatch Center • Sri Lanka</p>
              </div>
              <button onClick={fetchRiderData} className="p-2 text-neutral-500 bg-white rounded-full border border-neutral-100 hover:bg-neutral-50 transition">
                <RefreshCw className="w-4 h-4" />
              </button>
            </div>

            {loading ? (
              <div className="flex justify-center py-20">
                <RefreshCw className="w-6 h-6 text-[#009245] animate-spin" />
              </div>
            ) : deliveries.length === 0 ? (
              <div className="bg-white p-8 rounded-3xl border border-neutral-100 text-center text-gray-400 text-xs">
                {language === 'si' ? 'අද සඳහා ඔබට පවරන ලද බෙදාහැරීම් නොමැත.' : 'No deliveries assigned to you today.'}
              </div>
            ) : (
              <div className="space-y-3">
                {deliveries.map((d) => {
                  const cust = customers.find(c => c.id === d.customerId);
                  const isCompleted = d.status === 'Delivered' || d.status === 'Returned';
                  return (
                    <div 
                      key={d.id}
                      onClick={() => handleSelectOrder(d)}
                      className="bg-white p-4 rounded-3xl border border-neutral-100 hover:border-[#009245] cursor-pointer transition flex justify-between items-center"
                    >
                      <div className="space-y-1 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-mono font-bold text-neutral-500">{d.orderNumber}</span>
                          <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
                            d.status === 'Delivered' ? 'bg-emerald-50 text-emerald-600' :
                            d.status === 'Out for Delivery' ? 'bg-blue-50 text-blue-600' : 'bg-amber-50 text-amber-600'
                          }`}>
                            {d.status}
                          </span>
                        </div>
                        <h4 className="font-bold text-xs text-gray-800">{cust?.name || 'Customer'}</h4>
                        <p className="text-[11px] text-gray-400 flex items-center gap-0.5">
                          <MapPin className="w-3.5 h-3.5" /> {cust?.area} • {cust?.address.substring(0, 20)}...
                        </p>
                      </div>
                      <ArrowRight className="w-4 h-4 text-gray-300" />
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        ) : (
          // Active Delivery Detail & Fulfillment
          <div className="space-y-4">
            <button 
              onClick={() => setActiveOrder(null)}
              className="flex items-center gap-1 text-xs text-[#009245] font-bold bg-white px-3 py-1.5 rounded-full border border-neutral-100 shadow-sm"
            >
              <ChevronLeft className="w-4 h-4" /> {language === 'si' ? 'ආපසු' : 'Back'}
            </button>

            {/* Customer Contact & Info Header */}
            <div className="bg-white p-4 rounded-3xl border border-neutral-100 space-y-3">
              <div>
                <span className="text-[10px] font-mono font-bold text-neutral-400">ORDER {activeOrder.orderNumber}</span>
                <h3 className="font-bold text-gray-800 text-sm mt-0.5">
                  {customers.find(c => c.id === activeOrder.customerId)?.name || 'Perera Retailers'}
                </h3>
                <p className="text-[11px] text-gray-500 mt-1">
                  📍 {customers.find(c => c.id === activeOrder.customerId)?.address}
                </p>
              </div>

              {/* Call/WhatsApp Triggers */}
              <div className="flex gap-2">
                <a 
                  href={`tel:${customers.find(c => c.id === activeOrder.customerId)?.mobile}`}
                  className="flex-1 py-2 bg-emerald-50 text-emerald-600 text-xs font-bold rounded-2xl flex items-center justify-center gap-1.5 transition"
                >
                  <Phone className="w-4 h-4" /> Call
                </a>
                <a 
                  href={`https://wa.me/${customers.find(c => c.id === activeOrder.customerId)?.whatsApp}`} target="_blank" rel="noreferrer"
                  className="flex-1 py-2 bg-blue-50 text-blue-600 text-xs font-bold rounded-2xl flex items-center justify-center gap-1.5 transition"
                >
                  <MessageSquare className="w-4 h-4" /> WhatsApp
                </a>
              </div>
            </div>

            {/* Order Items list */}
            <div className="bg-white p-4 rounded-3xl border border-neutral-100">
              <h4 className="font-bold text-xs text-gray-700 mb-2">{language === 'si' ? 'භාරදීමට ඇති ද්‍රව්‍ය' : 'Items to Deliver'}</h4>
              <div className="space-y-2">
                {activeOrder.items.map((item, index) => (
                  <div key={index} className="flex justify-between text-xs py-1 border-b border-neutral-50 last:border-0">
                    <span className="text-gray-600 font-medium">Product ID: {item.productId.substring(5)}</span>
                    <span className="font-bold text-gray-800">x{item.quantity}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Delivery Proof Upload Capture */}
            <div className="bg-white p-4 rounded-3xl border border-neutral-100 space-y-3">
              <h4 className="font-bold text-xs text-gray-700">{language === 'si' ? 'බෙදාහැරීමේ සාක්ෂි' : 'Delivery Verification'}</h4>
              
              {/* Photo proof */}
              <div className="flex flex-col items-center gap-2 p-4 bg-neutral-50 rounded-2xl border-2 border-dashed border-neutral-200">
                {proofPhoto ? (
                  <div className="relative w-full h-32 rounded-xl overflow-hidden">
                    <img src={proofPhoto} alt="Delivery proof" className="w-full h-full object-cover" />
                    <button onClick={() => setProofPhoto(null)} className="absolute top-2 right-2 bg-black/60 text-white rounded-full p-1.5 text-xs">×</button>
                  </div>
                ) : (
                  <button 
                    type="button"
                    onClick={handleSimulatePhoto}
                    className="flex flex-col items-center text-xs text-gray-500 font-bold hover:text-[#009245]"
                  >
                    <Camera className="w-8 h-8 mb-1 text-[#009245]" />
                    <span>{language === 'si' ? 'ඡායාරූප සාක්ෂි එක් කරන්න' : 'Simulate Camera Photo'}</span>
                  </button>
                )}
              </div>

              {/* Signature Capture Pad */}
              <div className="space-y-1">
                <span className="text-[11px] text-gray-500 font-bold block">{language === 'si' ? 'පාරිභෝගික අත්සන' : 'Customer Signature Pad'}</span>
                <div className="border border-neutral-200 rounded-2xl overflow-hidden bg-white">
                  <canvas 
                    ref={canvasRef}
                    width={320}
                    height={120}
                    onMouseDown={startDrawing}
                    onMouseMove={draw}
                    onMouseUp={stopDrawing}
                    onMouseLeave={stopDrawing}
                    onTouchStart={startDrawing}
                    onTouchMove={draw}
                    onTouchEnd={stopDrawing}
                    className="w-full h-24 bg-slate-50 cursor-crosshair"
                  />
                </div>
                <div className="flex justify-end">
                  <button type="button" onClick={clearSignature} className="text-[10px] text-rose-500 font-bold">
                    Clear Signature
                  </button>
                </div>
              </div>
            </div>

            {/* Note Area */}
            <div>
              <label className="text-[11px] text-gray-500 font-bold block mb-1">Rider / Delivery Notes</label>
              <textarea 
                value={deliveryNotes} onChange={(e) => setDeliveryNotes(e.target.value)}
                placeholder="Write any comments..."
                className="w-full p-3 bg-white border border-neutral-100 rounded-2xl text-xs focus:outline-none"
                rows={2}
              />
            </div>

            {/* Complete Buttons */}
            <div className="flex gap-2 pt-2">
              <button 
                onClick={() => handleFulfillDelivery('Returned')}
                className="flex-1 py-3 bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-bold rounded-2xl flex items-center justify-center gap-1 shadow-sm transition"
              >
                <XCircle className="w-4 h-4" /> Returned
              </button>
              <button 
                onClick={() => handleFulfillDelivery('Delivered')}
                className="flex-2 py-3 bg-[#009245] hover:bg-[#007a39] text-white text-xs font-bold rounded-2xl flex items-center justify-center gap-1 shadow-md transition"
              >
                <CheckCircle className="w-4 h-4" /> Delivered OK
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Floating Bottom bar simulated for smartphone App */}
      <div className="absolute bottom-0 left-0 right-0 bg-white h-14 border-t border-neutral-100 flex items-center justify-around text-gray-400">
        <button onClick={() => setActiveOrder(null)} className="flex flex-col items-center text-[9px] font-bold text-[#009245]">
          <Truck className="w-5 h-5" />
          <span>Deliveries</span>
        </button>
        <button onClick={fetchRiderData} className="flex flex-col items-center text-[9px] font-bold hover:text-gray-600">
          <RefreshCw className="w-5 h-5 animate-spin-slow" />
          <span>Sync</span>
        </button>
      </div>
    </div>
  );
};
