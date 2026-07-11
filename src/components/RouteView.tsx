import React, { useEffect, useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { 
  Map, Navigation, Plus, User, Truck, Clipboard, 
  MapPin, CheckCircle2, ArrowRight, RefreshCw, Star, Play
} from 'lucide-react';
import { DeliveryRoute, Vehicle, User as UserType, Customer } from '../types';

export const RouteView: React.FC = () => {
  const { t, language } = useLanguage();
  const [routes, setRoutes] = useState<DeliveryRoute[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [riders, setRiders] = useState<UserType[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);

  // Active Route Selected for Map View
  const [activeRouteId, setActiveRouteId] = useState<string>('route_gampaha');

  // Modal forms
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [routeNameSi, setRouteNameSi] = useState('');
  const [routeNameEn, setRouteNameEn] = useState('');
  const [driverId, setDriverId] = useState('');
  const [vehicleId, setVehicleId] = useState('');
  const [selectedCustIds, setSelectedCustIds] = useState<string[]>([]);

  const fetchRouteData = async () => {
    setLoading(true);
    try {
      const rRes = await fetch('/api/routes');
      const routesData = await rRes.json();
      setRoutes(routesData);

      const vRes = await fetch('/api/vehicles');
      if (vRes.ok) setVehicles(await vRes.json());

      const cRes = await fetch('/api/customers');
      if (cRes.ok) setCustomers(await cRes.json());

      // Fetch users with Delivery Rider role
      const usersRes = await fetch('/api/logs', { // can look up users or just get riders
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      // Set mock riders for dropdown if users API is simple
      setRiders([
        { id: 'usr_rider1', username: 'rider1', name: 'Kasun Fernando', role: 'Delivery Rider', phone: '0774567890', status: 'Active' },
        { id: 'usr_rider2', username: 'rider2', name: 'Sunil Shantha', role: 'Delivery Rider', phone: '0775678901', status: 'Active' }
      ]);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRouteData();
  }, []);

  const handleCreateRoute = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      routeNameSi,
      routeNameEn,
      driverId,
      vehicleId,
      deliverySequence: selectedCustIds,
      orderIds: [],
      status: 'Pending'
    };

    try {
      const res = await fetch('/api/routes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        setIsModalOpen(false);
        fetchRouteData();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const activeRoute = routes.find(r => r.id === activeRouteId);
  const assignedRider = riders.find(ri => ri.id === activeRoute?.driverId);
  const assignedVehicle = vehicles.find(v => v.id === activeRoute?.vehicleId);

  // Toggle customer in route sequence creator
  const toggleCustSelection = (id: string) => {
    if (selectedCustIds.includes(id)) {
      setSelectedCustIds(selectedCustIds.filter(cid => cid !== id));
    } else {
      setSelectedCustIds([...selectedCustIds, id]);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold text-gray-800 flex items-center">
            <Navigation className="w-5 h-5 mr-2 text-[#009245]" />
            {t('routes')}
          </h2>
          <p className="text-xs text-gray-500">
            {language === 'si' ? 'බෙදාහැරීම් සිතියම්කරණය, රියදුරන් සහ වාහන වෙන්කිරීම' : 'Live routing, fleet assignment, sequence setup'}
          </p>
        </div>
        <button 
          onClick={() => {
            setRouteNameSi('');
            setRouteNameEn('');
            setDriverId(riders[0]?.id || '');
            setVehicleId(vehicles[0]?.id || '');
            setSelectedCustIds([]);
            setIsModalOpen(true);
          }}
          className="flex items-center gap-1.5 px-4 py-2 bg-[#009245] hover:bg-[#007a39] text-xs text-white font-bold rounded-xl shadow-sm transition"
        >
          <Plus className="w-4 h-4" />
          {language === 'si' ? 'නව මාර්ගයක් සකසන්න' : 'Create Delivery Route'}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Side: Route Lists */}
        <div className="space-y-4">
          <h3 className="text-sm font-bold text-gray-700">{language === 'si' ? 'ක්‍රියාකාරී මාර්ග' : 'Active Delivery Lines'}</h3>
          {loading ? (
            <div className="flex justify-center py-10">
              <RefreshCw className="w-6 h-6 text-[#009245] animate-spin" />
            </div>
          ) : (
            routes.map(r => {
              const isActive = r.id === activeRouteId;
              const rRider = riders.find(rd => rd.id === r.driverId);
              return (
                <div 
                  key={r.id}
                  onClick={() => setActiveRouteId(r.id)}
                  className={`p-4 rounded-3xl border text-left cursor-pointer transition ${
                    isActive 
                      ? 'bg-emerald-50/60 border-[#009245] shadow-sm' 
                      : 'bg-white border-neutral-100 hover:bg-neutral-50'
                  }`}
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-bold text-sm text-gray-800">
                        {language === 'si' ? r.routeNameSi : r.routeNameEn}
                      </h4>
                      <p className="text-[11px] text-gray-400 mt-0.5">ID: {r.id}</p>
                    </div>
                    <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
                      r.status === 'Active' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                    }`}>
                      {r.status}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 mt-4 text-[11px] text-gray-600">
                    <div className="flex items-center gap-1">
                      <User className="w-3.5 h-3.5 text-gray-400" />
                      <span>{rRider?.name || 'Unassigned Rider'}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Truck className="w-3.5 h-3.5 text-gray-400" />
                      <span>{r.vehicleId ? vehicles.find(v => v.id === r.vehicleId)?.vehicleNumber : 'No Vehicle'}</span>
                    </div>
                  </div>

                  <div className="mt-3 pt-3 border-t border-dashed border-neutral-200 flex justify-between items-center text-[10px]">
                    <span className="text-gray-500 font-medium">
                      {r.deliverySequence.length} {language === 'si' ? 'පාරිභෝගික ස්ථාන' : 'delivery points'}
                    </span>
                    <Play className="w-3 h-3 text-[#009245]" />
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Center/Right: Route Sequence Details & Interactive GPS Vector Map */}
        <div className="lg:col-span-2 space-y-6">
          {activeRoute ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-white p-5 rounded-3xl border border-neutral-100">
              {/* Sequence Detail Timeline */}
              <div className="space-y-4">
                <div>
                  <h4 className="font-bold text-gray-800 text-sm">
                    {language === 'si' ? `${activeRoute.routeNameSi} අනුපිළිවෙල` : `${activeRoute.routeNameEn} Sequence Flow`}
                  </h4>
                  <p className="text-xs text-gray-400 mt-0.5">{language === 'si' ? 'පළමු ස්ථානයේ සිට අවසන් ස්ථානය දක්වා ගමන් මඟ' : 'Sequence of stores to deliver to in order'}</p>
                </div>

                <div className="space-y-4 relative pl-4 border-l-2 border-dashed border-[#009245]/20">
                  {activeRoute.deliverySequence.map((custId, index) => {
                    const cust = customers.find(c => c.id === custId);
                    if (!cust) return null;
                    return (
                      <div key={custId} className="relative flex items-start gap-3">
                        <div className="absolute -left-[23px] top-0.5 bg-white border-2 border-[#009245] text-[#009245] w-4.5 h-4.5 rounded-full flex items-center justify-center text-[10px] font-bold">
                          {index + 1}
                        </div>
                        <div className="flex-1 bg-neutral-50 p-3 rounded-2xl">
                          <div className="flex justify-between items-start">
                            <span className="font-bold text-xs text-gray-800">{cust.name}</span>
                            <span className="text-[9px] bg-neutral-200 text-neutral-600 px-1.5 py-0.5 rounded-full font-mono">{cust.customerCode}</span>
                          </div>
                          <p className="text-[11px] text-gray-500 mt-1">{cust.address}</p>
                          <p className="text-[10px] text-gray-400 mt-0.5">📞 {cust.mobile} | {cust.area}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Styled Interactive GPS Vector Map Container */}
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <h4 className="font-bold text-gray-800 text-sm flex items-center gap-1">
                    <Map className="w-4 h-4 text-[#009245]" />
                    {language === 'si' ? 'ජී.පී.එස්. සජීවී සිතියම' : 'Interactive Dispatch Map'}
                  </h4>
                  <span className="bg-red-50 text-red-500 text-[10px] font-bold px-2 py-0.5 rounded-full animate-pulse flex items-center gap-1">
                    ● {language === 'si' ? 'සජීවී' : 'LIVE'}
                  </span>
                </div>

                {/* Stylized Simulated GPS SVG Canvas Grid */}
                <div className="h-64 bg-slate-900 rounded-3xl relative border border-slate-800 overflow-hidden shadow-inner flex items-center justify-center">
                  {/* Grid Lines */}
                  <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:20px_20px] opacity-25" />
                  
                  {/* Central Hub (Factory / Depot) */}
                  <div className="absolute left-[15%] top-[50%] z-10 flex flex-col items-center">
                    <div className="w-6 h-6 bg-[#009245] border-2 border-white rounded-xl shadow-lg flex items-center justify-center">
                      <Star className="w-3.5 h-3.5 text-white" />
                    </div>
                    <span className="text-[8px] font-bold text-white bg-slate-900/80 px-1.5 py-0.5 rounded mt-1 shadow-sm uppercase tracking-wider">NP DEPOT</span>
                  </div>

                  {/* Render Lines (Routes path) */}
                  <svg className="absolute inset-0 w-full h-full pointer-events-none">
                    <path 
                      d="M 50 128 L 120 70 L 220 110 L 260 180" 
                      fill="none" 
                      stroke="#009245" 
                      strokeWidth="3" 
                      strokeDasharray="6,4" 
                      className="animate-[dash_10s_linear_infinite]"
                    />
                  </svg>

                  {/* Delivery Stop Pins */}
                  <div className="absolute left-[35%] top-[25%] flex flex-col items-center">
                    <div className="w-5 h-5 bg-amber-400 text-slate-900 rounded-full flex items-center justify-center text-[10px] font-bold shadow-md border border-white">1</div>
                    <span className="text-[8px] text-white bg-slate-950 px-1.5 py-0.5 rounded mt-0.5 shadow">Stop A</span>
                  </div>

                  <div className="absolute left-[65%] top-[40%] flex flex-col items-center">
                    <div className="w-5 h-5 bg-amber-400 text-slate-900 rounded-full flex items-center justify-center text-[10px] font-bold shadow-md border border-white">2</div>
                    <span className="text-[8px] text-white bg-slate-950 px-1.5 py-0.5 rounded mt-0.5 shadow">Stop B</span>
                  </div>

                  {/* Rider Truck Moving representation */}
                  <div className="absolute left-[50%] top-[33%] z-20 flex flex-col items-center animate-bounce">
                    <div className="p-1 bg-[#009245] rounded-lg border border-white text-white shadow-lg">
                      <Truck className="w-4 h-4" />
                    </div>
                    <span className="text-[8px] font-bold text-emerald-400 bg-slate-950 px-1 py-0.5 rounded mt-0.5">LH-4521</span>
                  </div>

                  {/* Navigation stats overlay */}
                  <div className="absolute bottom-3 left-3 right-3 bg-slate-950/80 backdrop-blur-md p-2 rounded-2xl border border-slate-800 text-[10px] text-gray-300 flex justify-between">
                    <div>
                      <p className="text-gray-500 uppercase text-[8px] tracking-wider">{language === 'si' ? 'ක්‍රියාකාරී රියදුරා' : 'Rider'}</p>
                      <p className="font-bold text-white">{assignedRider?.name || 'Kasun Fernando'}</p>
                    </div>
                    <div>
                      <p className="text-gray-500 uppercase text-[8px] tracking-wider">{language === 'si' ? 'වාහනය' : 'Vehicle'}</p>
                      <p className="font-bold text-white">{assignedVehicle?.vehicleNumber || 'WP LH-4521'}</p>
                    </div>
                    <div>
                      <p className="text-gray-500 uppercase text-[8px] tracking-wider">{language === 'si' ? 'මාර්ග දිග' : 'Est. Distance'}</p>
                      <p className="font-bold text-white">14.8 KM</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white p-12 rounded-3xl border border-neutral-100 flex items-center justify-center text-gray-400 text-xs">
              Select or create a route to view live details and GPS dispatch mapping.
            </div>
          )}
        </div>
      </div>

      {/* Add Route Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-xl shadow-xl border border-neutral-100 max-h-[90vh] overflow-y-auto p-6">
            <div className="flex justify-between items-center border-b border-neutral-100 pb-4 mb-4">
              <h3 className="font-bold text-base text-gray-800">
                {language === 'si' ? 'නව බෙදාහැරීම් මාර්ගයක් සකසන්න' : 'Setup New Delivery Route'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600 text-lg">×</button>
            </div>

            <form onSubmit={handleCreateRoute} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-gray-600 block mb-1">Route Name (Sinhala) *</label>
                  <input 
                    type="text" required
                    value={routeNameSi} onChange={(e) => setRouteNameSi(e.target.value)}
                    placeholder="උදා: මිනුවන්ගොඩ - කොටුගොඩ"
                    className="w-full px-3 py-2 bg-neutral-50 border border-neutral-100 rounded-xl text-xs focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-600 block mb-1">Route Name (English) *</label>
                  <input 
                    type="text" required
                    value={routeNameEn} onChange={(e) => setRouteNameEn(e.target.value)}
                    placeholder="e.g. Minuwangoda - Kotugoda"
                    className="w-full px-3 py-2 bg-neutral-50 border border-neutral-100 rounded-xl text-xs focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-gray-600 block mb-1">Assign Driver / Rider *</label>
                  <select 
                    value={driverId} onChange={(e) => setDriverId(e.target.value)}
                    className="w-full px-3 py-2 bg-neutral-50 border border-neutral-100 rounded-xl text-xs focus:outline-none"
                  >
                    {riders.map(r => (
                      <option key={r.id} value={r.id}>{r.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-gray-600 block mb-1">Assign Fleet Vehicle *</label>
                  <select 
                    value={vehicleId} onChange={(e) => setVehicleId(e.target.value)}
                    className="w-full px-3 py-2 bg-neutral-50 border border-neutral-100 rounded-xl text-xs focus:outline-none"
                  >
                    {vehicles.map(v => (
                      <option key={v.id} value={v.id}>{v.vehicleNumber} ({v.vehicleType})</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Select Customers to Order Sequence */}
              <div>
                <label className="text-xs font-bold text-gray-600 block mb-2">
                  {language === 'si' ? 'මාර්ගයේ පාරිභෝගිකයින් තෝරන්න (ක්‍රමවත් අනුපිළිවෙල)' : 'Select Customers for Route Sequence'}
                </label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-48 overflow-y-auto border border-neutral-100 p-3 rounded-2xl">
                  {customers.map(c => {
                    const isSelected = selectedCustIds.includes(c.id);
                    return (
                      <div 
                        key={c.id} 
                        onClick={() => toggleCustSelection(c.id)}
                        className={`flex items-center gap-2 p-2 rounded-xl text-xs cursor-pointer border ${
                          isSelected 
                            ? 'bg-emerald-50/50 border-[#009245]/30 text-gray-800' 
                            : 'border-transparent text-gray-600 hover:bg-neutral-50'
                        }`}
                      >
                        <div className={`w-4.5 h-4.5 rounded border flex items-center justify-center ${
                          isSelected ? 'bg-[#009245] border-[#009245] text-white' : 'border-neutral-300'
                        }`}>
                          {isSelected && <CheckCircle2 className="w-3.5 h-3.5" />}
                        </div>
                        <div>
                          <p className="font-bold">{c.name}</p>
                          <p className="text-[10px] text-gray-400">{c.area} • {c.customerCode}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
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
                  Setup Route
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
