import React, { useEffect, useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { 
  Users, Truck, Plus, RefreshCw, Phone, 
  MapPin, ShieldCheck, Wrench, Calendar, CreditCard 
} from 'lucide-react';
import { Employee, Vehicle } from '../types';

export const EmployeeVehicleView: React.FC = () => {
  const { t, language } = useLanguage();
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal forms
  const [isEmpModalOpen, setIsEmpModalOpen] = useState(false);
  const [isVehModalOpen, setIsVehModalOpen] = useState(false);

  // Employee fields
  const [empName, setEmpName] = useState('');
  const [empNic, setEmpNic] = useState('');
  const [empPhone, setEmpPhone] = useState('');
  const [empAddress, setEmpAddress] = useState('');
  const [empDesignation, setEmpDesignation] = useState('Delivery Rider');
  const [empSalary, setEmpSalary] = useState(45000);

  // Vehicle fields
  const [vehNo, setVehNo] = useState('');
  const [vehType, setVehType] = useState('Freezer Truck');
  const [insExpiry, setInsExpiry] = useState('');
  const [licExpiry, setLicExpiry] = useState('');
  const [serviceDate, setServiceDate] = useState('');

  const fetchHRAndLogistics = async () => {
    setLoading(true);
    try {
      const eRes = await fetch('/api/employees');
      setEmployees(await eRes.json());

      const vRes = await fetch('/api/vehicles');
      setVehicles(await vRes.json());
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHRAndLogistics();
  }, []);

  const handleCreateEmployee = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      name: empName,
      nic: empNic,
      phone: empPhone,
      address: empAddress,
      designation: empDesignation,
      joinedDate: new Date().toISOString().split('T')[0],
      salary: Number(empSalary),
      commissionRate: empDesignation === 'Delivery Rider' ? 2 : 0,
      status: 'Active'
    };

    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/employees', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        setIsEmpModalOpen(false);
        setEmpName('');
        setEmpNic('');
        setEmpPhone('');
        fetchHRAndLogistics();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleCreateVehicle = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      vehicleNumber: vehNo,
      vehicleType: vehType,
      insuranceExpiry: insExpiry,
      licenseExpiry: licExpiry,
      lastServiceDate: serviceDate,
      status: 'Active'
    };

    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/vehicles', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        setIsVehModalOpen(false);
        setVehNo('');
        fetchHRAndLogistics();
      }
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="space-y-8">
      
      {/* SECTION 1: Fleet logistics Management */}
      <div className="space-y-4">
        <div className="flex justify-between items-center border-b border-neutral-100 pb-2">
          <div>
            <h3 className="text-base font-bold text-gray-800 flex items-center">
              <Truck className="w-5 h-5 mr-2 text-[#009245]" />
              {language === 'si' ? 'බෙදාහැරීම් රථගෙය' : 'Fleet & Vehicles'}
            </h3>
            <p className="text-[11px] text-gray-500">Logistics refrigeration fleet registry</p>
          </div>
          <button 
            onClick={() => setIsVehModalOpen(true)}
            className="px-3.5 py-1.5 bg-neutral-800 hover:bg-neutral-900 text-white font-bold text-xs rounded-xl"
          >
            + Register Fleet Vehicle
          </button>
        </div>

        {loading ? (
          <div className="flex justify-center py-10">
            <RefreshCw className="w-5 h-5 text-[#009245] animate-spin" />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {vehicles.map(v => (
              <div key={v.id} className="bg-white p-5 rounded-3xl border border-neutral-100 flex justify-between items-start shadow-sm">
                <div className="space-y-2">
                  <div>
                    <span className="text-[10px] font-bold font-mono bg-neutral-100 text-neutral-600 px-2 py-0.5 rounded">
                      {v.vehicleNumber}
                    </span>
                    <h4 className="font-bold text-sm text-gray-800 mt-1">{v.vehicleType}</h4>
                  </div>

                  <div className="space-y-1 text-xs text-gray-500">
                    <p className="flex items-center gap-1"><ShieldCheck className="w-4.5 h-4.5 text-emerald-500" /> Insurance Exp: {v.insuranceExpiry}</p>
                    <p className="flex items-center gap-1"><Calendar className="w-4.5 h-4.5 text-blue-400" /> License Exp: {v.licenseExpiry}</p>
                    <p className="flex items-center gap-1"><Wrench className="w-4.5 h-4.5 text-amber-500" /> Last Service: {v.lastServiceDate}</p>
                  </div>
                </div>

                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                  v.status === 'Active' ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'
                }`}>
                  {v.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* SECTION 2: Employee CRM management */}
      <div className="space-y-4">
        <div className="flex justify-between items-center border-b border-neutral-100 pb-2">
          <div>
            <h3 className="text-base font-bold text-gray-800 flex items-center">
              <Users className="w-5 h-5 mr-2 text-[#009245]" />
              {language === 'si' ? 'සේවක මණ්ඩලය' : 'Staff & Employees'}
            </h3>
            <p className="text-[11px] text-gray-500">Distribution personnel and payroll control</p>
          </div>
          <button 
            onClick={() => setIsEmpModalOpen(true)}
            className="px-3.5 py-1.5 bg-[#009245] hover:bg-[#007a39] text-white font-bold text-xs rounded-xl"
          >
            + Onboard Employee
          </button>
        </div>

        {loading ? (
          <div className="flex justify-center py-10">
            <RefreshCw className="w-5 h-5 text-[#009245] animate-spin" />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {employees.map(emp => (
              <div key={emp.id} className="bg-white p-5 rounded-3xl border border-neutral-100 space-y-4 shadow-sm">
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="font-bold text-sm text-gray-800">{emp.name}</h4>
                    <p className="text-xs text-gray-400 mt-0.5">{emp.designation}</p>
                  </div>
                  <span className="text-[10px] bg-neutral-100 text-neutral-600 px-2 py-0.5 rounded font-bold">{emp.status}</span>
                </div>

                <div className="space-y-2 text-xs text-gray-500 border-t border-b border-neutral-50 py-3">
                  <p className="flex items-center gap-1.5"><Phone className="w-4 h-4 text-gray-400" /> {emp.phone}</p>
                  <p className="flex items-center gap-1.5"><CreditCard className="w-4 h-4 text-gray-400" /> NIC: {emp.nic}</p>
                  <p className="flex items-center gap-1.5"><MapPin className="w-4 h-4 text-gray-400" /> Address: {emp.address}</p>
                </div>

                <div className="flex justify-between text-xs font-bold text-gray-700">
                  <span>Salary Rate:</span>
                  <span>LKR {emp.salary.toLocaleString()} {emp.commissionRate > 0 && `(+${emp.commissionRate}% comm.)`}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Employee Modal */}
      {isEmpModalOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-md shadow-xl border border-neutral-100 p-6">
            <div className="flex justify-between items-center border-b border-neutral-100 pb-3 mb-4">
              <h3 className="font-bold text-gray-800 text-sm">Add New Employee</h3>
              <button onClick={() => setIsEmpModalOpen(false)} className="text-gray-400 hover:text-gray-600 text-lg">×</button>
            </div>

            <form onSubmit={handleCreateEmployee} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-gray-600 block mb-1">Full Name *</label>
                <input 
                  type="text" required
                  value={empName} onChange={(e) => setEmpName(e.target.value)}
                  placeholder="e.g. Kasun Perera"
                  className="w-full px-3 py-2 bg-neutral-50 border border-neutral-100 rounded-xl text-xs focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-gray-600 block mb-1">NIC Card Number *</label>
                  <input 
                    type="text" required
                    value={empNic} onChange={(e) => setEmpNic(e.target.value)}
                    placeholder="NIC number"
                    className="w-full px-3 py-2 bg-neutral-50 border border-neutral-100 rounded-xl text-xs focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-600 block mb-1">Mobile Phone *</label>
                  <input 
                    type="text" required
                    value={empPhone} onChange={(e) => setEmpPhone(e.target.value)}
                    placeholder="Mobile number"
                    className="w-full px-3 py-2 bg-neutral-50 border border-neutral-100 rounded-xl text-xs focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-gray-600 block mb-1">Designation *</label>
                  <select 
                    value={empDesignation} onChange={(e) => setEmpDesignation(e.target.value)}
                    className="w-full px-3 py-2 bg-neutral-50 border border-neutral-100 rounded-xl text-xs focus:outline-none"
                  >
                    <option value="Delivery Rider">Delivery Rider</option>
                    <option value="Cashier">Cashier</option>
                    <option value="Manager">Manager</option>
                    <option value="Sales Representative">Sales Representative</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-600 block mb-1">Monthly Salary *</label>
                  <input 
                    type="number" required min="1"
                    value={empSalary} onChange={(e) => setEmpSalary(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-neutral-50 border border-neutral-100 rounded-xl text-xs focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-gray-600 block mb-1">Physical Address *</label>
                <textarea 
                  required
                  value={empAddress} onChange={(e) => setEmpAddress(e.target.value)}
                  placeholder="Physical home address"
                  className="w-full p-3 bg-neutral-50 border border-neutral-100 rounded-xl text-xs focus:outline-none"
                  rows={2}
                />
              </div>

              <div className="flex justify-end gap-2 pt-4 border-t border-neutral-100">
                <button 
                  type="button" 
                  onClick={() => setIsEmpModalOpen(false)}
                  className="px-4 py-2 border border-neutral-200 text-xs rounded-xl"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="px-5 py-2 bg-[#009245] text-xs text-white font-bold rounded-xl"
                >
                  Save Employee
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Vehicle Modal */}
      {isVehModalOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-md shadow-xl border border-neutral-100 p-6">
            <div className="flex justify-between items-center border-b border-neutral-100 pb-3 mb-4">
              <h3 className="font-bold text-gray-800 text-sm">Add Fleet Vehicle</h3>
              <button onClick={() => setIsVehModalOpen(false)} className="text-gray-400 hover:text-gray-600 text-lg">×</button>
            </div>

            <form onSubmit={handleCreateVehicle} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-gray-600 block mb-1">Vehicle Plate Number *</label>
                  <input 
                    type="text" required
                    placeholder="e.g. WP LH-4521"
                    value={vehNo} onChange={(e) => setVehNo(e.target.value)}
                    className="w-full px-3 py-2 bg-neutral-50 border border-neutral-100 rounded-xl text-xs focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-600 block mb-1">Vehicle Model/Type *</label>
                  <input 
                    type="text" required
                    placeholder="e.g. Tata Ace Freezer"
                    value={vehType} onChange={(e) => setVehType(e.target.value)}
                    className="w-full px-3 py-2 bg-neutral-50 border border-neutral-100 rounded-xl text-xs focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="text-xs font-bold text-gray-600 block mb-1">Insurance Exp *</label>
                  <input 
                    type="date" required
                    value={insExpiry} onChange={(e) => setInsExpiry(e.target.value)}
                    className="w-full px-2 py-1.5 bg-neutral-50 border border-neutral-100 rounded-xl text-[10px] text-gray-600"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-600 block mb-1">License Exp *</label>
                  <input 
                    type="date" required
                    value={licExpiry} onChange={(e) => setLicExpiry(e.target.value)}
                    className="w-full px-2 py-1.5 bg-neutral-50 border border-neutral-100 rounded-xl text-[10px] text-gray-600"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-600 block mb-1">Last Service *</label>
                  <input 
                    type="date" required
                    value={serviceDate} onChange={(e) => setServiceDate(e.target.value)}
                    className="w-full px-2 py-1.5 bg-neutral-50 border border-neutral-100 rounded-xl text-[10px] text-gray-600"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-4 border-t border-neutral-100">
                <button 
                  type="button" 
                  onClick={() => setIsVehModalOpen(false)}
                  className="px-4 py-2 border border-neutral-200 text-xs rounded-xl"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="px-5 py-2 bg-neutral-800 text-xs text-white font-bold rounded-xl"
                >
                  Save Vehicle
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
