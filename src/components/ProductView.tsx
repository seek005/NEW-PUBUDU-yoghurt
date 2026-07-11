import React, { useEffect, useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { 
  Plus, Edit3, Trash2, Search, Filter, Download, 
  Package, DollarSign, Calendar, Eye, EyeOff, Check 
} from 'lucide-react';
import { ProductCategory, Product, Supplier } from '../types';

export const ProductView: React.FC = () => {
  const { t, language } = useLanguage();
  const [products, setProducts] = useState<Product[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Search & Filter State
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  
  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Form Fields
  const [nameSi, setNameSi] = useState('');
  const [nameEn, setNameEn] = useState('');
  const [category, setCategory] = useState<ProductCategory>('Yoghurt');
  const [imageUrl, setImageUrl] = useState('');
  const [description, setDescription] = useState('');
  const [costPrice, setCostPrice] = useState(0);
  const [sellingPrice, setSellingPrice] = useState(0);
  const [wholesalePrice, setWholesalePrice] = useState(0);
  const [retailPrice, setRetailPrice] = useState(0);
  const [sku, setSku] = useState('');
  const [barcode, setBarcode] = useState('');
  const [currentStock, setCurrentStock] = useState(0);
  const [minimumStock, setMinimumStock] = useState(10);
  const [unit, setUnit] = useState('Cups');
  const [expiryDate, setExpiryDate] = useState('');
  const [mfgDate, setMfgDate] = useState('');
  const [batchNo, setBatchNo] = useState('');
  const [supplierId, setSupplierId] = useState('');
  const [status, setStatus] = useState<'Active' | 'Inactive'>('Active');

  const categories: ProductCategory[] = [
    'Yoghurt', 'Curd', 'Flavoured Milk', 'Ice Cream', 'Fresh Milk', 'Butter', 'Cheese', 'Drinks'
  ];

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/products');
      const data = await res.json();
      setProducts(data);

      const supRes = await fetch('/api/suppliers');
      if (supRes.ok) {
        const sups = await supRes.json();
        setSuppliers(sups);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleOpenAddModal = () => {
    setEditingProduct(null);
    setNameSi('');
    setNameEn('');
    setCategory('Yoghurt');
    setImageUrl('');
    setDescription('');
    setCostPrice(0);
    setSellingPrice(0);
    setWholesalePrice(0);
    setRetailPrice(0);
    setSku(`NP-${Math.random().toString(36).substring(2, 6).toUpperCase()}`);
    setBarcode(Math.floor(100000000000 + Math.random() * 900000000000).toString());
    setCurrentStock(100);
    setMinimumStock(20);
    setUnit('Cups');
    setExpiryDate('');
    setMfgDate('');
    setBatchNo(`B-YOG-${Math.floor(10 + Math.random() * 90)}`);
    setSupplierId(suppliers[0]?.id || '');
    setStatus('Active');
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (product: Product) => {
    setEditingProduct(product);
    setNameSi(product.nameSi);
    setNameEn(product.nameEn);
    setCategory(product.category);
    setImageUrl(product.imageUrl || '');
    setDescription(product.description);
    setCostPrice(product.costPrice);
    setSellingPrice(product.sellingPrice);
    setWholesalePrice(product.wholesalePrice);
    setRetailPrice(product.retailPrice);
    setSku(product.sku);
    setBarcode(product.barcode);
    setCurrentStock(product.currentStock);
    setMinimumStock(product.minimumStock);
    setUnit(product.unit);
    setExpiryDate(product.expiryDate);
    setMfgDate(product.manufacturingDate);
    setBatchNo(product.batchNumber);
    setSupplierId(product.supplierId);
    setStatus(product.status);
    setIsModalOpen(true);
  };

  const handleDeleteProduct = async (id: string) => {
    if (!confirm(language === 'si' ? 'ඔබට මෙම නිෂ්පාදනය මකා දැමීමට අවශ්‍ය බව ස්ථිරද?' : 'Are you sure you want to delete this product?')) {
      return;
    }
    try {
      const res = await fetch(`/api/products/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      if (res.ok) {
        fetchProducts();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      nameSi,
      nameEn,
      category,
      imageUrl: imageUrl || 'https://images.unsplash.com/photo-1571244856353-4f6603d7cd51?w=500',
      description,
      costPrice,
      sellingPrice,
      wholesalePrice,
      retailPrice,
      sku,
      barcode,
      qrCode: `qr_${sku.toLowerCase()}`,
      currentStock,
      minimumStock,
      unit,
      expiryDate,
      manufacturingDate: mfgDate,
      batchNumber: batchNo,
      supplierId,
      status
    };

    const url = editingProduct ? `/api/products/${editingProduct.id}` : '/api/products';
    const method = editingProduct ? 'PUT' : 'POST';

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
        fetchProducts();
      } else {
        const err = await res.json();
        alert(err.error || 'Failed to save product');
      }
    } catch (e) {
      console.error(e);
    }
  };

  // CSV Export Simulation
  const handleExportCSV = () => {
    const headers = 'SKU,Sinhala Name,English Name,Category,Cost,Selling,Stock,Unit\n';
    const rows = products.map(p => `"${p.sku}","${p.nameSi}","${p.nameEn}","${p.category}",${p.costPrice},${p.sellingPrice},${p.currentStock},"${p.unit}"`).join('\n');
    const blob = new Blob([headers + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `NewPubudu_Products_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const filteredProducts = products.filter(p => {
    const matchesSearch = 
      p.nameSi.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.nameEn.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.barcode.includes(searchTerm);
    const matchesCategory = selectedCategory === 'All' || p.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="space-y-6">
      {/* Top action header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-800 flex items-center">
            <Package className="w-5 h-5 mr-2 text-[#009245]" />
            {t('products')} ({filteredProducts.length})
          </h2>
          <p className="text-xs text-gray-500">{language === 'si' ? 'නිෂ්පාදන සහ තොග නාමාවලිය' : 'Product catalog & stock monitoring'}</p>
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

      {/* Filter and Search Bar */}
      <div className="bg-white/80 backdrop-blur-md p-4 rounded-2xl border border-neutral-100 flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-2.5 w-4.5 h-4.5 text-gray-400" />
          <input 
            type="text" 
            placeholder={language === 'si' ? 'නම, SKU හෝ බාර්කෝඩ් මඟින් සොයන්න...' : 'Search by Name, SKU, or Barcode...'}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-neutral-50 border border-neutral-100 rounded-xl text-xs focus:outline-none focus:border-[#009245] transition"
          />
        </div>
        <div className="flex gap-2">
          <select 
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-3 py-2 bg-neutral-50 border border-neutral-100 rounded-xl text-xs focus:outline-none text-gray-600"
          >
            <option value="All">{language === 'si' ? 'සියලුම ප්‍රභේද' : 'All Categories'}</option>
            {categories.map((c, i) => (
              <option key={i} value={c}>{c}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Grid of Products */}
      {loading ? (
        <div className="flex justify-center py-24">
          <div className="w-8 h-8 border-4 border-[#009245]/20 border-t-[#009245] rounded-full animate-spin" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredProducts.map((p) => {
            const isLowStock = p.currentStock <= p.minimumStock;
            return (
              <div key={p.id} className="bg-white rounded-3xl overflow-hidden border border-neutral-100 hover:shadow-md transition duration-300 flex flex-col justify-between">
                <div>
                  <div className="relative h-44 bg-neutral-50 flex items-center justify-center overflow-hidden">
                    <img 
                      src={p.imageUrl} 
                      alt={p.nameEn}
                      className="object-cover w-full h-full"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1571244856353-4f6603d7cd51?w=500';
                      }}
                    />
                    <div className="absolute top-3 right-3 bg-white/95 backdrop-blur px-2.5 py-1 rounded-full text-[10px] font-bold text-gray-700 shadow-sm">
                      {p.category}
                    </div>
                  </div>
                  
                  <div className="p-5">
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="font-bold text-gray-800 text-sm leading-tight">{p.nameSi}</h4>
                        <p className="text-xs text-gray-400 mt-0.5">{p.nameEn}</p>
                      </div>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        p.status === 'Active' ? 'bg-emerald-50 text-emerald-600' : 'bg-neutral-100 text-neutral-500'
                      }`}>
                        {p.status}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 mt-3 text-[10px] text-gray-500 font-mono">
                      <span>SKU: {p.sku}</span>
                      <span>•</span>
                      <span>Bar: {p.barcode}</span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 mt-4 bg-neutral-50 p-2.5 rounded-2xl text-xs">
                      <div>
                        <span className="text-gray-400 text-[10px] block">{t('wholesalePrice')}</span>
                        <span className="font-bold text-gray-700">LKR {p.wholesalePrice}</span>
                      </div>
                      <div>
                        <span className="text-gray-400 text-[10px] block">{t('retailPrice')}</span>
                        <span className="font-bold text-gray-700">LKR {p.retailPrice}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="px-5 pb-5 pt-2 border-t border-neutral-50 flex items-center justify-between">
                  <div>
                    <span className="text-gray-400 text-[10px] block">{t('currentStock')}</span>
                    <span className={`font-bold text-sm ${isLowStock ? 'text-rose-500' : 'text-gray-800'}`}>
                      {p.currentStock} {p.unit}
                    </span>
                    {isLowStock && <span className="text-[9px] text-rose-500 block">⚠️ low stock</span>}
                  </div>
                  
                  <div className="flex items-center gap-1">
                    <button 
                      onClick={() => handleOpenEditModal(p)}
                      className="p-2 text-gray-500 hover:text-[#009245] hover:bg-[#009245]/5 rounded-xl transition"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={() => handleDeleteProduct(p.id)}
                      className="p-2 text-gray-500 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add / Edit Product Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl w-full max-w-2xl shadow-xl border border-neutral-100 max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-neutral-100 flex justify-between items-center">
              <h3 className="font-bold text-base text-gray-800">
                {editingProduct 
                  ? (language === 'si' ? 'නිෂ්පාදනය සංස්කරණය' : 'Edit Product') 
                  : (language === 'si' ? 'නව නිෂ්පාදනයක් එක් කිරීම' : 'Add New Product')
                }
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600 text-lg">×</button>
            </div>

            <form onSubmit={handleSaveProduct} className="p-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-gray-600 block mb-1">{t('nameSi')} *</label>
                  <input 
                    type="text" required
                    value={nameSi} onChange={(e) => setNameSi(e.target.value)}
                    placeholder="උදා: ස්ට්‍රෝබෙරි යෝගට්"
                    className="w-full px-3 py-2 bg-neutral-50 border border-neutral-100 rounded-xl text-xs focus:outline-none focus:border-[#009245]"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-600 block mb-1">{t('nameEn')} *</label>
                  <input 
                    type="text" required
                    value={nameEn} onChange={(e) => setNameEn(e.target.value)}
                    placeholder="e.g. Strawberry Yoghurt"
                    className="w-full px-3 py-2 bg-neutral-50 border border-neutral-100 rounded-xl text-xs focus:outline-none focus:border-[#009245]"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-gray-600 block mb-1">{t('category')} *</label>
                  <select 
                    value={category} onChange={(e) => setCategory(e.target.value as ProductCategory)}
                    className="w-full px-3 py-2 bg-neutral-50 border border-neutral-100 rounded-xl text-xs focus:outline-none"
                  >
                    {categories.map((cat, i) => (
                      <option key={i} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-gray-600 block mb-1">{t('unit')} *</label>
                  <input 
                    type="text" required
                    value={unit} onChange={(e) => setUnit(e.target.value)}
                    placeholder="e.g. Cups, Clay Pots, Packets"
                    className="w-full px-3 py-2 bg-neutral-50 border border-neutral-100 rounded-xl text-xs focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-gray-600 block mb-1">Image URL (Unsplash or direct)</label>
                  <input 
                    type="text"
                    value={imageUrl} onChange={(e) => setImageUrl(e.target.value)}
                    placeholder="https://images.unsplash.com/..."
                    className="w-full px-3 py-2 bg-neutral-50 border border-neutral-100 rounded-xl text-xs focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-gray-600 block mb-1">{t('sku')}</label>
                  <input 
                    type="text" required
                    value={sku} onChange={(e) => setSku(e.target.value)}
                    className="w-full px-3 py-2 bg-neutral-100 border border-neutral-200 rounded-xl text-xs text-gray-500 font-mono"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-gray-600 block mb-1">{t('costPrice')} (LKR) *</label>
                  <input 
                    type="number" required min="0" step="0.01"
                    value={costPrice} onChange={(e) => setCostPrice(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-neutral-50 border border-neutral-100 rounded-xl text-xs focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-gray-600 block mb-1">{t('sellingPrice')} (LKR) *</label>
                  <input 
                    type="number" required min="0" step="0.01"
                    value={sellingPrice} onChange={(e) => setSellingPrice(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-neutral-50 border border-neutral-100 rounded-xl text-xs focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-gray-600 block mb-1">{t('wholesalePrice')} (LKR) *</label>
                  <input 
                    type="number" required min="0" step="0.01"
                    value={wholesalePrice} onChange={(e) => setWholesalePrice(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-neutral-50 border border-neutral-100 rounded-xl text-xs focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-gray-600 block mb-1">{t('retailPrice')} (LKR) *</label>
                  <input 
                    type="number" required min="0" step="0.01"
                    value={retailPrice} onChange={(e) => setRetailPrice(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-neutral-50 border border-neutral-100 rounded-xl text-xs focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-gray-600 block mb-1">{t('currentStock')} *</label>
                  <input 
                    type="number" required min="0"
                    value={currentStock} onChange={(e) => setCurrentStock(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-neutral-50 border border-neutral-100 rounded-xl text-xs focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-gray-600 block mb-1">{t('minimumStock')} *</label>
                  <input 
                    type="number" required min="0"
                    value={minimumStock} onChange={(e) => setMinimumStock(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-neutral-50 border border-neutral-100 rounded-xl text-xs focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-gray-600 block mb-1">{t('mfdDate')}</label>
                  <input 
                    type="date"
                    value={mfgDate} onChange={(e) => setMfgDate(e.target.value)}
                    className="w-full px-3 py-2 bg-neutral-50 border border-neutral-100 rounded-xl text-xs text-gray-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-gray-600 block mb-1">{t('expiryDate')}</label>
                  <input 
                    type="date"
                    value={expiryDate} onChange={(e) => setExpiryDate(e.target.value)}
                    className="w-full px-3 py-2 bg-neutral-50 border border-neutral-100 rounded-xl text-xs text-gray-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-gray-600 block mb-1">{t('batchNumber')}</label>
                  <input 
                    type="text"
                    value={batchNo} onChange={(e) => setBatchNo(e.target.value)}
                    className="w-full px-3 py-2 bg-neutral-50 border border-neutral-100 rounded-xl text-xs focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-gray-600 block mb-1">{t('supplier')}</label>
                  <select 
                    value={supplierId} onChange={(e) => setSupplierId(e.target.value)}
                    className="w-full px-3 py-2 bg-neutral-50 border border-neutral-100 rounded-xl text-xs focus:outline-none"
                  >
                    {suppliers.map((s, idx) => (
                      <option key={idx} value={s.id}>{s.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-gray-600 block mb-1">Description</label>
                <textarea 
                  value={description} onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3 py-2 bg-neutral-50 border border-neutral-100 rounded-xl text-xs focus:outline-none"
                  rows={2}
                />
              </div>

              <div className="flex justify-end gap-2 pt-4 border-t border-neutral-100">
                <button 
                  type="button" 
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 border border-neutral-200 hover:bg-neutral-50 text-xs rounded-xl transition"
                >
                  {t('cancel')}
                </button>
                <button 
                  type="submit"
                  className="px-5 py-2 bg-[#009245] hover:bg-[#007a39] text-xs text-white font-bold rounded-xl transition"
                >
                  {t('save')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
