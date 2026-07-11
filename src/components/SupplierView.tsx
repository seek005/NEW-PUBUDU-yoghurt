import React, { useEffect, useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { 
  Building2, Plus, Search, DollarSign, 
  RefreshCw, Phone, Mail, MapPin, Contact2 
} from 'lucide-react';
import { Supplier } from '../types';

export const SupplierView: React.FC = () => {
  const { t, language } = useLanguage();
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [loading, setLoading] = useState(true);

  // Form Fields
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [contactName, setContactName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [outstanding, setOutstanding] = useState(0);

  const fetchSuppliers = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/suppliers');
      setSuppliers(await res.json());
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSuppliers();
  }, []);

  const handleCreateSupplier = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      name,
      contactName,
      phone,
      email,
      address,
      outstandingBalance: outstanding
    };

    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/suppliers', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        setIsModalOpen(false);
        setName('');
        setContactName('');
        setPhone('');
        setAddress('');
        setOutstanding(0);
        fetchSuppliers();
      }
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold text-gray-800 flex items-center">
            <Building2 className="w-5 h-5 mr-2 text-[#009245]" />
            {t('suppliers')}
          </h2>
          <p className="text-xs text-gray-500">{language === 'si' ? 'කිරි සහ අමුද්‍රව්‍ය සැපයුම්කරුවන්ගේ ලේඛනය' : 'B2B supply ledger, invoices and payment trail'}</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-1.5 px-4 py-2 bg-[#009245] hover:bg-[#007a39] text-xs text-white font-bold rounded-xl shadow-sm transition"
        >
          <Plus className="w-4 h-4" />
          {language === 'si' ? 'නව සැපයුම්කරුවෙක්' : 'Add Supplier'}
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <RefreshCw className="w-6 h-6 text-[#009245] animate-spin" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {suppliers.map(sup => (
            <div key={sup.id} className="bg-white p-5 rounded-3xl border border-neutral-100 space-y-4 shadow-sm hover:shadow-md transition">
              <div className="flex justify-between items-start">
                <div>
                  <h4 className="font-bold text-sm text-gray-800">{sup.name}</h4>
                  <p className="text-[10px] text-gray-400 font-mono">ID: {sup.id}</p>
                </div>
                <div className="p-1.5 bg-[#009245]/10 text-[#009245] rounded-xl">
                  <Building2 className="w-4.5 h-4.5" />
                </div>
              </div>

              <div className="space-y-2 text-xs text-gray-600 border-t border-b border-neutral-50 py-3">
                <p className="flex items-center gap-1.5"><Contact2 className="w-4 h-4 text-gray-400" /> {sup.contactName}</p>
                <p className="flex items-center gap-1.5"><Phone className="w-4 h-4 text-gray-400" /> {sup.phone}</p>
                <p className="flex items-center gap-1.5"><Mail className="w-4 h-4 text-gray-400" /> {sup.email || 'No email'}</p>
                <p className="flex items-center gap-1.5"><MapPin className="w-4 h-4 text-gray-400" /> {sup.address}</p>
              </div>

              <div className="flex justify-between items-center bg-rose-50/50 p-3 rounded-2xl border border-rose-100/50 text-xs">
                <span className="text-gray-500 font-medium">Outstanding Bal:</span>
                <span className="font-bold text-rose-600">LKR {sup.outstandingBalance.toLocaleString()}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Supplier Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-md shadow-xl border border-neutral-100 p-6">
            <div className="flex justify-between items-center border-b border-neutral-100 pb-3 mb-4">
              <h3 className="font-bold text-gray-800 text-sm">Add Dairy Supplier</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600 text-lg">×</button>
            </div>

            <form onSubmit={handleCreateSupplier} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-gray-600 block mb-1">Company / Supplier Name *</label>
                <input 
                  type="text" required
                  value={name} onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Richlife Dairies"
                  className="w-full px-3 py-2 bg-neutral-50 border border-neutral-100 rounded-xl text-xs focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-gray-600 block mb-1">Contact Person Name *</label>
                <input 
                  type="text" required
                  value={contactName} onChange={(e) => setContactName(e.target.value)}
                  placeholder="e.g. Saman Kumara"
                  className="w-full px-3 py-2 bg-neutral-50 border border-neutral-100 rounded-xl text-xs focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-gray-600 block mb-1">Contact Phone *</label>
                  <input 
                    type="text" required
                    value={phone} onChange={(e) => setPhone(e.target.value)}
                    placeholder="e.g. 0112456789"
                    className="w-full px-3 py-2 bg-neutral-50 border border-neutral-100 rounded-xl text-xs focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-600 block mb-1">Email Address</label>
                  <input 
                    type="email"
                    value={email} onChange={(e) => setEmail(e.target.value)}
                    placeholder="e.g. sales@richlife.lk"
                    className="w-full px-3 py-2 bg-neutral-50 border border-neutral-100 rounded-xl text-xs focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-gray-600 block mb-1">Outstanding Balance (LKR)</label>
                <input 
                  type="number" min="0"
                  value={outstanding} onChange={(e) => setOutstanding(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-neutral-50 border border-neutral-100 rounded-xl text-xs focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-gray-600 block mb-1">Office / Depot Address *</label>
                <textarea 
                  required
                  value={address} onChange={(e) => setAddress(e.target.value)}
                  placeholder="Office address"
                  className="w-full p-3 bg-neutral-50 border border-neutral-100 rounded-xl text-xs focus:outline-none"
                  rows={2}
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
                  Save Supplier
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
