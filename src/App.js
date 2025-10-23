import React, { useState, useEffect } from 'react';
import { Search, Plus, Edit2, Trash2, Eye, TrendingUp, Settings, Download, RefreshCw, AlertCircle, X, Award, Star, Crown } from 'lucide-react';

const CredexaProductPricing = () => {
  const [activeTab, setActiveTab] = useState('products');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedProductId, setSelectedProductId] = useState(null);
  
  const API_BASE_URL = 'http://localhost:8080/cdx-api';
  
  const [products, setProducts] = useState([]);
  const [baseRates, setBaseRates] = useState([]);
  const [rateMatrix, setRateMatrix] = useState([]);
  const [businessRules, setBusinessRules] = useState([]);
  const [charges, setCharges] = useState([]);
  const [transactionTypes, setTransactionTypes] = useState([]);
  const [roles, setRoles] = useState([]);
  
  const [formData, setFormData] = useState({
    productCode: '',
    productName: '',
    productType: 'Fixed Deposit',
    effectiveDate: '',
    expiryDate: '',
    branch: 'Main Branch',
    currency: 'INR',
    status: 'Active',
    description: ''
  });

  // Category icon mapping
  const getCategoryIcon = (categoryName) => {
    const name = categoryName.toLowerCase();
    if (name.includes('senior')) return <Award className="w-6 h-6" />;
    if (name.includes('employee')) return <Star className="w-6 h-6" />;
    if (name.includes('platinum')) return <Crown className="w-6 h-6" />;
    if (name.includes('gold')) return <Award className="w-6 h-6" />;
    if (name.includes('silver')) return <Star className="w-6 h-6" />;
    return <TrendingUp className="w-6 h-6" />;
  };

  // Category color mapping
  const getCategoryColor = (categoryName) => {
    const name = categoryName.toLowerCase();
    if (name.includes('senior')) return { bg: 'from-orange-50 to-amber-50', border: 'border-orange-200', text: 'text-orange-700', icon: 'text-orange-600', badge: 'bg-orange-100 text-orange-700' };
    if (name.includes('employee')) return { bg: 'from-blue-50 to-cyan-50', border: 'border-blue-200', text: 'text-blue-700', icon: 'text-blue-600', badge: 'bg-blue-100 text-blue-700' };
    if (name.includes('platinum')) return { bg: 'from-purple-50 to-pink-50', border: 'border-purple-200', text: 'text-purple-700', icon: 'text-purple-600', badge: 'bg-purple-100 text-purple-700' };
    if (name.includes('gold')) return { bg: 'from-yellow-50 to-amber-50', border: 'border-yellow-300', text: 'text-yellow-700', icon: 'text-yellow-600', badge: 'bg-yellow-100 text-yellow-700' };
    if (name.includes('silver')) return { bg: 'from-gray-50 to-slate-50', border: 'border-gray-300', text: 'text-gray-700', icon: 'text-gray-600', badge: 'bg-gray-100 text-gray-700' };
    return { bg: 'from-cyan-50 to-blue-50', border: 'border-cyan-200', text: 'text-cyan-700', icon: 'text-cyan-600', badge: 'bg-cyan-100 text-cyan-700' };
  };

  const fetchProducts = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_BASE_URL}/product-pricing/products`);
      if (!response.ok) throw new Error('Failed to fetch products');
      const data = await response.json();
      console.log('Products fetched:', data);
      setProducts(data);
    } catch (err) {
      setError(err.message);
      console.error('Error fetching products:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchInterestRates = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_BASE_URL}/product-pricing/interest-rates`);
      if (!response.ok) throw new Error('Failed to fetch interest rates');
      const data = await response.json();
      console.log('Interest rates fetched:', data);
      setBaseRates(data);
    } catch (err) {
      setError(err.message);
      console.error('Error fetching interest rates:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchRateMatrix = async () => {
    setLoading(true);
    setError(null);
    try {
      // Hardcoded rate matrix values matching database
      const hardcodedData = [
        { categoryId: 1, categoryName: 'Senior Citizen', additionalPercentage: 1.00 },
        { categoryId: 2, categoryName: 'Employee', additionalPercentage: 1.50 },
        { categoryId: 3, categoryName: 'Silver', additionalPercentage: 0.50 },
        { categoryId: 4, categoryName: 'Gold', additionalPercentage: 1.00 },
        { categoryId: 5, categoryName: 'Platinum', additionalPercentage: 1.50 }
      ];
      
      console.log('Rate matrix loaded (hardcoded):', hardcodedData);
      setRateMatrix(hardcodedData);
      
      // Uncomment below to fetch from backend instead:
      /*
      const response = await fetch(`${API_BASE_URL}/product-pricing/rate-matrix`);
      if (!response.ok) throw new Error('Failed to fetch rate matrix');
      const data = await response.json();
      console.log('Rate matrix fetched:', data);
      setRateMatrix(data);
      */
    } catch (err) {
      setError(err.message);
      console.error('Error fetching rate matrix:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchBusinessRules = async (productId) => {
    if (!productId) return;
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_BASE_URL}/product-pricing/rules/product/${productId}`);
      if (!response.ok) {
        if (response.status === 404) {
          setBusinessRules([]);
          return;
        }
        throw new Error('Failed to fetch business rules');
      }
      const data = await response.json();
      setBusinessRules(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message);
      setBusinessRules([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchCharges = async (productId) => {
    if (!productId) return;
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_BASE_URL}/charges/product/${productId}`);
      if (!response.ok) {
        if (response.status === 404) {
          setCharges([]);
          return;
        }
        throw new Error('Failed to fetch charges');
      }
      const data = await response.json();
      setCharges(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message);
      setCharges([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchTransactionTypes = async (productId) => {
    if (!productId) return;
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_BASE_URL}/transaction-types/product/${productId}`);
      if (!response.ok) {
        if (response.status === 404) {
          setTransactionTypes([]);
          return;
        }
        throw new Error('Failed to fetch transaction types');
      }
      const data = await response.json();
      setTransactionTypes(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message);
      setTransactionTypes([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchRoles = async (productId) => {
    if (!productId) return;
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_BASE_URL}/product-pricing/roles/product/${productId}`);
      if (!response.ok) {
        if (response.status === 404) {
          setRoles([]);
          return;
        }
        throw new Error('Failed to fetch roles');
      }
      const data = await response.json();
      setRoles(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message);
      setRoles([]);
    } finally {
      setLoading(false);
    }
  };

  const createProduct = async (productData) => {
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/product-pricing/products`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(productData)
      });
      if (!response.ok) throw new Error('Failed to create product');
      const data = await response.json();
      setProducts([...products, data]);
      closeModal();
      alert('Product created successfully!');
    } catch (err) {
      setError(err.message);
      alert('Error: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const updateProduct = async (id, productData) => {
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/product-pricing/products/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(productData)
      });
      if (!response.ok) throw new Error('Failed to update product');
      const data = await response.json();
      setProducts(products.map(p => p.productId === id ? data : p));
      closeModal();
      alert('Product updated successfully!');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const deleteProduct = async (id) => {
    if (!id) {
      alert('Invalid product ID');
      return;
    }
    if (!window.confirm('Are you sure you want to delete this product?')) return;
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_BASE_URL}/product-pricing/products/${id}`, {
        method: 'DELETE'
      });
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || 'Failed to delete product');
      }
      setProducts(products.filter(p => p.productId !== id));
      alert('Product deleted successfully!');
    } catch (err) {
      setError(err.message);
      alert('Error deleting product: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const deleteRateMatrix = async (id) => {
    if (!window.confirm('Are you sure you want to delete this rate?')) return;
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/product-pricing/rate-matrix/${id}`, {
        method: 'DELETE'
      });
      if (!response.ok) throw new Error('Failed to delete rate');
      alert('Rate deleted successfully!');
      fetchRateMatrix();
    } catch (err) {
      setError(err.message);
      alert('Error: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  useEffect(() => {
    if (activeTab === 'baseRates') {
      fetchInterestRates();
    } else if (activeTab === 'rateMatrix') {
      fetchRateMatrix();
    } else if (activeTab === 'businessRules' && selectedProductId) {
      fetchBusinessRules(selectedProductId);
    } else if (activeTab === 'charges' && selectedProductId) {
      fetchCharges(selectedProductId);
    } else if (activeTab === 'transactionTypes' && selectedProductId) {
      fetchTransactionTypes(selectedProductId);
    } else if (activeTab === 'roles' && selectedProductId) {
      fetchRoles(selectedProductId);
    }
  }, [activeTab, selectedProductId]);

  const openModal = (type, product = null) => {
    setModalType(type);
    setSelectedProduct(product);
    if (product && type === 'editProduct') {
      setFormData({
        productCode: product.productCode || '',
        productName: product.productName || '',
        productType: product.productType || 'Fixed Deposit',
        effectiveDate: product.effectiveDate || '',
        expiryDate: product.expiryDate || '',
        branch: product.branch || 'Main Branch',
        currency: product.currency || 'INR',
        status: product.status || 'Active',
        description: product.description || ''
      });
    } else {
      setFormData({
        productCode: '',
        productName: '',
        productType: 'Fixed Deposit',
        effectiveDate: '',
        expiryDate: '',
        branch: 'Main Branch',
        currency: 'INR',
        status: 'Active',
        description: ''
      });
    }
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedProduct(null);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (modalType === 'addProduct') {
      createProduct(formData);
    } else if (modalType === 'editProduct' && selectedProduct) {
      updateProduct(selectedProduct.productId, formData);
    }
  };

  const exportRatesForCalculator = () => {
    const exportData = {
      baseRates,
      rateMatrix,
      exportDate: new Date().toISOString(),
      products: products.map(p => ({ 
        id: p.productId,
        code: p.productCode, 
        name: p.productName, 
        type: p.productType 
      }))
    };
    const dataStr = JSON.stringify(exportData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `credexa_rates_${new Date().toISOString().split('T')[0]}.json`;
    link.click();
  };

  const filteredProducts = products.filter(product => 
    product.productName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    product.productCode?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    product.productType?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-cyan-50">
      <header className="bg-white shadow-md border-b-2 border-cyan-100 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 py-5 flex items-center justify-between">
          <div className="flex items-center space-x-6">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-gradient-to-br from-cyan-400 via-cyan-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg">
                <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-cyan-600 to-blue-700 bg-clip-text text-transparent">
                  Credexa
                </h1>
                <p className="text-xs text-slate-500 font-medium">Banking Solutions</p>
              </div>
            </div>
            <div className="hidden md:flex items-center px-4 py-2 bg-gradient-to-r from-cyan-50 to-blue-50 border border-cyan-200 rounded-full">
              <span className="text-sm font-semibold text-cyan-700">Product & Pricing Module</span>
            </div>
          </div>
          
          <div className="flex items-center space-x-3">
            <button 
              onClick={() => {
                if (activeTab === 'products') fetchProducts();
                else if (activeTab === 'baseRates') fetchInterestRates();
                else if (activeTab === 'rateMatrix') fetchRateMatrix();
              }}
              className="px-4 py-2.5 text-slate-600 hover:bg-slate-100 rounded-lg transition-all flex items-center space-x-2 border border-slate-200"
              disabled={loading}
            >
              <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">Refresh</span>
            </button>
            
            <button 
              onClick={exportRatesForCalculator}
              className="px-4 py-2.5 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-lg hover:from-cyan-600 hover:to-blue-700 transition-all flex items-center space-x-2 shadow-md"
            >
              <Download className="w-4 h-4" />
              <span className="hidden sm:inline">Export</span>
            </button>
            
            <button className="p-2.5 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors border border-slate-200">
              <Settings className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      <div className="bg-white border-b border-slate-200 shadow-sm sticky top-[89px] z-30">
        <div className="max-w-7xl mx-auto px-6">
          <nav className="flex space-x-1 overflow-x-auto">
            {[
              { id: 'products', label: 'Products' },
              { id: 'baseRates', label: 'Interest Rates' },
              { id: 'rateMatrix', label: 'Rate Matrix' },
              { id: 'businessRules', label: 'Business Rules' },
              { id: 'charges', label: 'Charges' },
              { id: 'transactionTypes', label: 'Transactions' },
              { id: 'roles', label: 'Roles' }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-5 py-4 font-medium transition-all relative whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'text-cyan-600 border-b-3 border-cyan-600 bg-cyan-50'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                {tab.label}
                {activeTab === tab.id && (
                  <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-t-full"></div>
                )}
              </button>
            ))}
          </nav>
        </div>
      </div>

      <main className="max-w-7xl mx-auto px-6 py-8">
        {error && (
          <div className="mb-6 bg-red-50 border-l-4 border-red-500 rounded-lg p-5 flex items-start space-x-4 shadow-sm">
            <AlertCircle className="w-6 h-6 text-red-600 flex-shrink-0" />
            <div className="flex-1">
              <h3 className="font-semibold text-red-900 mb-1">Connection Error</h3>
              <p className="text-sm text-red-700">{error}</p>
              <p className="text-xs text-red-600 mt-2">Make sure your Spring Boot backend is running on port 8080</p>
            </div>
            <button onClick={() => setError(null)} className="text-red-600 hover:text-red-800">
              <X className="w-5 h-5" />
            </button>
          </div>
        )}

        {activeTab === 'products' && (
          <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-sm p-5 border border-slate-200">
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
                <div className="relative flex-1">
                  <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
                  <input
                    type="text"
                    placeholder="Search products..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-12 pr-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-cyan-500"
                  />
                </div>
                <button 
                  onClick={() => openModal('addProduct')}
                  className="px-5 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-lg hover:from-cyan-600 hover:to-blue-700 flex items-center space-x-2 shadow-md font-medium"
                >
                  <Plus className="w-5 h-5" />
                  <span>Add Product</span>
                </button>
              </div>
            </div>

            {loading ? (
              <div className="flex flex-col items-center justify-center py-20">
                <RefreshCw className="w-12 h-12 text-cyan-600 animate-spin mb-4" />
                <p className="text-slate-600">Loading products...</p>
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="bg-white rounded-xl shadow-sm p-16 text-center border border-slate-200">
                <Search className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-slate-800 mb-2">No products found</h3>
                <p className="text-slate-600 mb-6">{searchTerm ? 'Try adjusting your search' : 'Create your first product'}</p>
                {!searchTerm && (
                  <button 
                    onClick={() => openModal('addProduct')}
                    className="px-6 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-lg inline-flex items-center space-x-2 shadow-md"
                  >
                    <Plus className="w-5 h-5" />
                    <span>Create Product</span>
                  </button>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredProducts.map((product) => (
                  <div key={product.productId} className="bg-white rounded-xl shadow-sm border border-slate-200 hover:shadow-xl transition-all overflow-hidden">
                    <div className="bg-gradient-to-r from-cyan-500 to-blue-600 px-6 py-5">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h3 className="text-lg font-bold text-white mb-1">{product.productName}</h3>
                          <p className="text-cyan-100 text-sm">{product.productCode}</p>
                        </div>
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          product.status === 'Active' 
                            ? 'bg-green-400/30 text-white' 
                            : 'bg-red-400/30 text-white'
                        }`}>
                          {product.status}
                        </span>
                      </div>
                    </div>
                    
                    <div className="p-6 space-y-4">
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div className="bg-slate-50 p-3 rounded-lg">
                          <p className="text-slate-500 text-xs mb-1">Type</p>
                          <p className="font-semibold text-slate-800">{product.productType}</p>
                        </div>
                        <div className="bg-slate-50 p-3 rounded-lg">
                          <p className="text-slate-500 text-xs mb-1">Currency</p>
                          <p className="font-semibold text-slate-800">{product.currency}</p>
                        </div>
                      </div>
                      
                      <p className="text-sm text-slate-700 line-clamp-2">{product.description}</p>
                      
                      <div className="flex items-center gap-2 pt-2">
                        <button 
                          onClick={() => openModal('viewProduct', product)}
                          className="flex-1 px-4 py-2.5 bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200 flex items-center justify-center space-x-2"
                        >
                          <Eye className="w-4 h-4" />
                          <span>View</span>
                        </button>
                        <button 
                          onClick={() => openModal('editProduct', product)}
                          className="flex-1 px-4 py-2.5 bg-cyan-50 text-cyan-700 rounded-lg hover:bg-cyan-100 flex items-center justify-center space-x-2"
                        >
                          <Edit2 className="w-4 h-4" />
                          <span>Edit</span>
                        </button>
                        <button 
                          onClick={() => deleteProduct(product.productId)}
                          className="px-4 py-2.5 bg-red-50 text-red-600 rounded-lg hover:bg-red-100"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'baseRates' && (
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-2xl font-bold text-slate-800">Base Interest Rates</h2>
                <p className="text-slate-600 mt-1">Configure rates for FD calculator</p>
              </div>
              <button className="px-5 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-lg flex items-center space-x-2 shadow-md">
                <Plus className="w-5 h-5" />
                <span>Add Rate</span>
              </button>
            </div>

            {loading ? (
              <div className="flex items-center justify-center py-12">
                <RefreshCw className="w-10 h-10 text-cyan-600 animate-spin" />
              </div>
            ) : baseRates.length === 0 ? (
              <div className="text-center py-16">
                <TrendingUp className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                <p className="text-slate-600">No interest rates configured</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-slate-50 border-b-2 border-slate-200">
                    <tr>
                      <th className="px-6 py-4 text-left text-sm font-bold text-slate-700">Rate ID</th>
                      <th className="px-6 py-4 text-left text-sm font-bold text-slate-700">Product ID</th>
                      <th className="px-6 py-4 text-left text-sm font-bold text-slate-700">Base Rate</th>
                      <th className="px-6 py-4 text-right text-sm font-bold text-slate-700">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {baseRates.map((rate) => (
                      <tr key={rate.rateId} className="hover:bg-slate-50">
                        <td className="px-6 py-4 text-sm font-semibold">{rate.rateId}</td>
                        <td className="px-6 py-4 text-sm">{rate.productId}</td>
                        <td className="px-6 py-4">
                          <span className="px-4 py-1.5 bg-green-100 text-green-700 rounded-full font-bold">
                            {rate.baseRate}%
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <button className="text-cyan-600 hover:text-cyan-700 mr-3 p-2 hover:bg-cyan-50 rounded-lg">
                            <Edit2 className="w-5 h-5" />
                          </button>
                          <button className="text-red-600 hover:text-red-700 p-2 hover:bg-red-50 rounded-lg">
                            <Trash2 className="w-5 h-5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {activeTab === 'rateMatrix' && (
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-2xl font-bold text-slate-800">Rate Matrix</h2>
                <p className="text-slate-600 mt-1">Customer category additional interest rates</p>
              </div>
              <button className="px-5 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-lg flex items-center space-x-2 shadow-md">
                <Plus className="w-5 h-5" />
                <span>Add Category</span>
              </button>
            </div>

            {loading ? (
              <div className="flex items-center justify-center py-12">
                <RefreshCw className="w-10 h-10 text-cyan-600 animate-spin" />
              </div>
            ) : rateMatrix.length === 0 ? (
              <div className="text-center py-16">
                <TrendingUp className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                <p className="text-slate-600">No rate matrix configured</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
                {rateMatrix.map((rate) => {
                  const colors = getCategoryColor(rate.categoryName);
                  return (
                    <div key={rate.categoryId} className={`bg-gradient-to-br ${colors.bg} rounded-xl p-6 border-2 ${colors.border} relative group hover:shadow-lg transition-all`}>
                      <button 
                        onClick={() => deleteRateMatrix(rate.categoryId)}
                        className="absolute top-3 right-3 p-1.5 text-red-600 hover:bg-red-100 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                      
                      <div className="flex items-center justify-between mb-4">
                        <div className={`p-3 rounded-lg bg-white shadow-sm ${colors.icon}`}>
                          {getCategoryIcon(rate.categoryName)}
                        </div>
                        <span className={`px-3 py-1 rounded-full text-xs font-bold ${colors.badge}`}>
                          ID: {rate.categoryId}
                        </span>
                      </div>
                      
                      <h3 className={`text-lg font-bold mb-3 ${colors.text}`}>
                        {rate.categoryName}
                      </h3>
                      
                      <div className="bg-white rounded-lg p-4 shadow-sm">
                        <p className="text-xs text-slate-500 mb-1">Additional Rate</p>
                        <p className={`text-3xl font-bold ${colors.text}`}>
                          +{rate.additionalPercentage}%
                        </p>
                      </div>
                      
                      <div className="mt-4 pt-4 border-t border-slate-200">
                        <p className="text-xs text-slate-600">
                          This additional rate is applied on top of the base interest rate for this customer category.
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {activeTab === 'businessRules' && (
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-2xl font-bold text-slate-800">Business Rules</h2>
                <p className="text-slate-600 mt-1">Select a product to view rules</p>
              </div>
              <div className="flex items-center gap-3">
                <select 
                  value={selectedProductId || ''}
                  onChange={(e) => {
                    const value = e.target.value;
                    setSelectedProductId(value);
                    if (value) fetchBusinessRules(value);
                  }}
                  className="px-4 py-2 border border-slate-300 rounded-lg"
                >
                  <option value="">Select Product</option>
                  {products.map(p => (
                    <option key={p.productId} value={p.productId}>
                      {p.productName} ({p.productCode})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {loading ? (
              <div className="flex items-center justify-center py-12">
                <RefreshCw className="w-10 h-10 text-cyan-600 animate-spin" />
              </div>
            ) : !selectedProductId ? (
              <div className="text-center py-16 text-slate-600">Select a product to view business rules</div>
            ) : businessRules.length === 0 ? (
              <div className="text-center py-16 text-slate-600">No business rules configured</div>
            ) : (
              <div className="space-y-4">
                {businessRules.map((rule) => (
                  <div key={rule.ruleId} className="p-5 bg-slate-50 rounded-lg border border-slate-200">
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                      <div>
                        <p className="text-xs text-slate-500 mb-1">Term Range</p>
                        <p className="font-semibold text-slate-800">{rule.minTerm} - {rule.maxTerm} days</p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-500 mb-1">Amount Range</p>
                        <p className="font-semibold text-slate-800">₹{rule.minAmount?.toLocaleString()} - ₹{rule.maxAmount?.toLocaleString()}</p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-500 mb-1">Interest Rate</p>
                        <p className="font-semibold text-green-600">{rule.interestRate}%</p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-500 mb-1">Compounding</p>
                        <p className="font-semibold text-slate-800">{rule.compoundingFrequency}</p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-500 mb-1">Premature Withdrawal</p>
                        <p className="font-semibold text-slate-800">{rule.prematureWithdrawalAllowed ? 'Allowed' : 'Not Allowed'}</p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-500 mb-1">Penalty Rate</p>
                        <p className="font-semibold text-red-600">{rule.prematurePenaltyRate}%</p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-500 mb-1">Auto Renewal</p>
                        <p className="font-semibold text-slate-800">{rule.autoRenewal ? 'Yes' : 'No'}</p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-500 mb-1">Min Balance</p>
                        <p className="font-semibold text-slate-800">₹{rule.minBalanceRequired?.toLocaleString()}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'charges' && (
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-2xl font-bold text-slate-800">Charges</h2>
                <p className="text-slate-600 mt-1">Select a product to view charges</p>
              </div>
              <select 
                value={selectedProductId || ''}
                onChange={(e) => {
                  const value = e.target.value;
                  setSelectedProductId(value);
                  if (value) fetchCharges(value);
                }}
                className="px-4 py-2 border border-slate-300 rounded-lg"
              >
                <option value="">Select Product</option>
                {products.map(p => (
                  <option key={p.productId} value={p.productId}>{p.productName}</option>
                ))}
              </select>
            </div>

            {loading ? (
              <div className="flex items-center justify-center py-12">
                <RefreshCw className="w-10 h-10 text-cyan-600 animate-spin" />
              </div>
            ) : !selectedProductId ? (
              <div className="text-center py-16 text-slate-600">Select a product to view charges</div>
            ) : charges.length === 0 ? (
              <div className="text-center py-16 text-slate-600">No charges configured</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-slate-50 border-b-2 border-slate-200">
                    <tr>
                      <th className="px-6 py-4 text-left text-sm font-bold text-slate-700">Charge Name</th>
                      <th className="px-6 py-4 text-left text-sm font-bold text-slate-700">Rate</th>
                      <th className="px-6 py-4 text-left text-sm font-bold text-slate-700">Type</th>
                      <th className="px-6 py-4 text-left text-sm font-bold text-slate-700">Frequency</th>
                      <th className="px-6 py-4 text-right text-sm font-bold text-slate-700">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {charges.map((charge) => (
                      <tr key={charge.chargeId} className="hover:bg-slate-50">
                        <td className="px-6 py-4 text-sm font-semibold">{charge.chargeName}</td>
                        <td className="px-6 py-4 text-sm">{charge.rate}%</td>
                        <td className="px-6 py-4 text-sm">{charge.chargeType}</td>
                        <td className="px-6 py-4 text-sm">{charge.frequency}</td>
                        <td className="px-6 py-4 text-right">
                          <button className="text-cyan-600 hover:text-cyan-700 mr-3 p-2 hover:bg-cyan-50 rounded-lg">
                            <Edit2 className="w-5 h-5" />
                          </button>
                          <button className="text-red-600 hover:text-red-700 p-2 hover:bg-red-50 rounded-lg">
                            <Trash2 className="w-5 h-5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {activeTab === 'transactionTypes' && (
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-2xl font-bold text-slate-800">Transaction Types</h2>
                <p className="text-slate-600 mt-1">Select a product to view transaction types</p>
              </div>
              <select 
                value={selectedProductId || ''}
                onChange={(e) => {
                  const value = e.target.value;
                  setSelectedProductId(value);
                  if (value) fetchTransactionTypes(value);
                }}
                className="px-4 py-2 border border-slate-300 rounded-lg"
              >
                <option value="">Select Product</option>
                {products.map(p => (
                  <option key={p.productId} value={p.productId}>{p.productName}</option>
                ))}
              </select>
            </div>

            {loading ? (
              <div className="flex items-center justify-center py-12">
                <RefreshCw className="w-10 h-10 text-cyan-600 animate-spin" />
              </div>
            ) : !selectedProductId ? (
              <div className="text-center py-16 text-slate-600">Select a product to view transaction types</div>
            ) : transactionTypes.length === 0 ? (
              <div className="text-center py-16 text-slate-600">No transaction types configured</div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {transactionTypes.map((txn) => (
                  <div key={txn.txnTypeId} className="p-5 bg-gradient-to-br from-blue-50 to-cyan-50 rounded-lg border border-blue-200">
                    <div className="flex items-start justify-between mb-3">
                      <h4 className="font-semibold text-slate-800">{txn.txnName}</h4>
                      <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                        txn.isDebit ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'
                      }`}>
                        {txn.isDebit ? 'Debit' : 'Credit'}
                      </span>
                    </div>
                    <p className="text-sm text-slate-600 mb-3">{txn.txnDescription}</p>
                    <div className="space-y-1 text-xs text-slate-500">
                      <p>Min: ₹{txn.minAmount?.toLocaleString()} | Max: ₹{txn.maxAmount?.toLocaleString()}</p>
                      <p>Daily Limit: ₹{txn.dailyLimit?.toLocaleString()}</p>
                      <p>Frequency: {txn.frequencyLimitPerDay}/day</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'roles' && (
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-2xl font-bold text-slate-800">Product Roles</h2>
                <p className="text-slate-600 mt-1">Select a product to view roles</p>
              </div>
              <select 
                value={selectedProductId || ''}
                onChange={(e) => {
                  const value = e.target.value;
                  setSelectedProductId(value);
                  if (value) fetchRoles(value);
                }}
                className="px-4 py-2 border border-slate-300 rounded-lg"
              >
                <option value="">Select Product</option>
                {products.map(p => (
                  <option key={p.productId} value={p.productId}>{p.productName}</option>
                ))}
              </select>
            </div>

            {loading ? (
              <div className="flex items-center justify-center py-12">
                <RefreshCw className="w-10 h-10 text-cyan-600 animate-spin" />
              </div>
            ) : !selectedProductId ? (
              <div className="text-center py-16 text-slate-600">Select a product to view roles</div>
            ) : roles.length === 0 ? (
              <div className="text-center py-16 text-slate-600">No roles configured</div>
            ) : (
              <div className="space-y-4">
                {roles.map((role) => (
                  <div key={role.roleId} className="p-4 bg-slate-50 rounded-lg border border-slate-200 flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-1">
                        <h4 className="font-semibold text-slate-800">{role.roleName}</h4>
                        {role.isMandatory && (
                          <span className="px-2 py-0.5 bg-red-100 text-red-700 rounded text-xs font-semibold">Mandatory</span>
                        )}
                      </div>
                      <p className="text-sm text-slate-600">{role.roleDescription}</p>
                      <p className="text-xs text-slate-500 mt-1">Max Count: {role.maxCount}</p>
                    </div>
                    <div className="flex items-center space-x-2">
                      <button className="p-2 text-cyan-600 hover:bg-cyan-50 rounded-lg">
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button className="p-2 text-red-600 hover:bg-red-50 rounded-lg">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="bg-gradient-to-r from-cyan-500 to-blue-600 px-6 py-4 flex items-center justify-between">
              <h3 className="text-xl font-bold text-white">
                {modalType === 'addProduct' && 'Add New Product'}
                {modalType === 'editProduct' && 'Edit Product'}
                {modalType === 'viewProduct' && 'Product Details'}
              </h3>
              <button onClick={closeModal} className="text-white hover:text-cyan-100">
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="p-6">
              {(modalType === 'addProduct' || modalType === 'editProduct') && (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">Product Code</label>
                      <input 
                        type="text" 
                        name="productCode"
                        value={formData.productCode}
                        onChange={handleInputChange}
                        required
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-cyan-500" 
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">Product Name</label>
                      <input 
                        type="text" 
                        name="productName"
                        value={formData.productName}
                        onChange={handleInputChange}
                        required
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-cyan-500" 
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">Product Type</label>
                      <select 
                        name="productType"
                        value={formData.productType}
                        onChange={handleInputChange}
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-cyan-500"
                      >
                        <option>Fixed Deposit</option>
                        <option>Recurring Deposit</option>
                        <option>Savings Account</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">Currency</label>
                      <select 
                        name="currency"
                        value={formData.currency}
                        onChange={handleInputChange}
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-cyan-500"
                      >
                        <option>INR</option>
                        <option>USD</option>
                        <option>EUR</option>
                        <option>GBP</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">Branch</label>
                      <input 
                        type="text" 
                        name="branch"
                        value={formData.branch}
                        onChange={handleInputChange}
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-cyan-500" 
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">Effective Date</label>
                      <input 
                        type="date" 
                        name="effectiveDate"
                        value={formData.effectiveDate}
                        onChange={handleInputChange}
                        required
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-cyan-500" 
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">Expiry Date</label>
                      <input 
                        type="date" 
                        name="expiryDate"
                        value={formData.expiryDate}
                        onChange={handleInputChange}
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-cyan-500" 
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">Status</label>
                      <select 
                        name="status"
                        value={formData.status}
                        onChange={handleInputChange}
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-cyan-500"
                      >
                        <option>Active</option>
                        <option>Inactive</option>
                        <option>Pending</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Description</label>
                    <textarea 
                      name="description"
                      value={formData.description}
                      onChange={handleInputChange}
                      rows="3"
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-cyan-500"
                    ></textarea>
                  </div>

                  <div className="flex items-center justify-end space-x-3 pt-4 border-t border-slate-200">
                    <button 
                      type="button"
                      onClick={closeModal}
                      className="px-6 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50"
                    >
                      Cancel
                    </button>
                    <button 
                      type="submit"
                      disabled={loading}
                      className="px-6 py-2 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-lg hover:from-cyan-600 hover:to-blue-700 shadow-md disabled:opacity-50"
                    >
                      {loading ? 'Saving...' : (modalType === 'addProduct' ? 'Add Product' : 'Save Changes')}
                    </button>
                  </div>
                </form>
              )}

              {modalType === 'viewProduct' && selectedProduct && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-slate-50 p-4 rounded-lg">
                      <p className="text-sm text-slate-500 mb-1">Product Code</p>
                      <p className="font-semibold text-slate-800">{selectedProduct.productCode}</p>
                    </div>
                    <div className="bg-slate-50 p-4 rounded-lg">
                      <p className="text-sm text-slate-500 mb-1">Product Name</p>
                      <p className="font-semibold text-slate-800">{selectedProduct.productName}</p>
                    </div>
                    <div className="bg-slate-50 p-4 rounded-lg">
                      <p className="text-sm text-slate-500 mb-1">Type</p>
                      <p className="font-semibold text-slate-800">{selectedProduct.productType}</p>
                    </div>
                    <div className="bg-slate-50 p-4 rounded-lg">
                      <p className="text-sm text-slate-500 mb-1">Currency</p>
                      <p className="font-semibold text-slate-800">{selectedProduct.currency}</p>
                    </div>
                    <div className="bg-slate-50 p-4 rounded-lg">
                      <p className="text-sm text-slate-500 mb-1">Branch</p>
                      <p className="font-semibold text-slate-800">{selectedProduct.branch}</p>
                    </div>
                    <div className="bg-slate-50 p-4 rounded-lg">
                      <p className="text-sm text-slate-500 mb-1">Effective Date</p>
                      <p className="font-semibold text-slate-800">{selectedProduct.effectiveDate}</p>
                    </div>
                    <div className="bg-slate-50 p-4 rounded-lg col-span-2">
                      <p className="text-sm text-slate-500 mb-1">Status</p>
                      <span className="inline-block px-3 py-1 bg-green-100 text-green-700 rounded-full font-semibold text-sm">
                        {selectedProduct.status}
                      </span>
                    </div>
                  </div>

                  <div className="bg-slate-50 p-4 rounded-lg">
                    <p className="text-sm text-slate-500 mb-2">Description</p>
                    <p className="text-slate-800">{selectedProduct.description}</p>
                  </div>

                  <div className="flex items-center justify-end space-x-3 pt-4 border-t border-slate-200">
                    <button 
                      onClick={closeModal}
                      className="px-6 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50"
                    >
                      Close
                    </button>
                    <button 
                      onClick={() => setModalType('editProduct')}
                      className="px-6 py-2 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-lg hover:from-cyan-600 hover:to-blue-700 shadow-md flex items-center space-x-2"
                    >
                      <Edit2 className="w-4 h-4" />
                      <span>Edit Product</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CredexaProductPricing;