import React, { useEffect, useState } from 'react';
import API from '../services/api';
import { Plus, Edit, Trash2, X, AlertTriangle, Eye } from 'lucide-react';
import toast from 'react-hot-toast';

const AdminProducts = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal States
  const [modalOpen, setModalOpen] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [currentId, setCurrentId] = useState(null);

  // Form Fields
  const [title, setTitle] = useState('');
  const [price, setPrice] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [stock, setStock] = useState('');
  const [imageUrl, setImageUrl] = useState('');

  const loadProducts = async () => {
    setLoading(true);
    try {
      const { data } = await API.get('/products?limit=100'); // Load all products for list
      setProducts(data.products || []);
    } catch (error) {
      console.error('Failed to load products', error);
      toast.error('Failed to load products list');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const openAddModal = () => {
    setEditMode(false);
    setCurrentId(null);
    setTitle('');
    setPrice('');
    setDescription('');
    setCategory('');
    setStock('');
    setImageUrl('');
    setModalOpen(true);
  };

  const openEditModal = (product) => {
    setEditMode(true);
    setCurrentId(product._id);
    setTitle(product.title);
    setPrice(product.price);
    setDescription(product.description);
    setCategory(product.category);
    setStock(product.stock);
    setImageUrl(product.images?.[0] || '');
    setModalOpen(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;
    try {
      await API.delete(`/products/${id}`);
      toast.success('Product deleted successfully');
      loadProducts();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Deletion failed');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !price || !description.trim() || !category.trim() || stock === '') {
      toast.error('Please enter all required fields');
      return;
    }

    const payload = {
      title: title.trim(),
      price: Number(price),
      description: description.trim(),
      category: category.trim(),
      stock: Number(stock),
      images: imageUrl.trim() ? [imageUrl.trim()] : ['https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80'],
    };

    try {
      if (editMode) {
        await API.put(`/products/${currentId}`, payload);
        toast.success('Product updated successfully!');
      } else {
        await API.post('/products', payload);
        toast.success('Product created successfully!');
      }
      setModalOpen(false);
      loadProducts();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Operation failed');
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Title Bar */}
      <div className="flex justify-between items-center pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h2 className="text-xl font-bold text-slate-850 dark:text-slate-100">Products Catalog ({products.length})</h2>
          <p className="text-xs text-slate-400">Add, edit, or delete items from catalog lists</p>
        </div>
        <button
          onClick={openAddModal}
          className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-4 py-2 rounded-xl text-xs flex items-center space-x-1 shadow transition-all active:scale-[0.98]"
        >
          <Plus size={16} />
          <span>Add Product</span>
        </button>
      </div>

      {/* Main product grid/table */}
      {loading ? (
        <div className="space-y-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-16 rounded-xl skeleton"></div>
          ))}
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-850 text-slate-450 uppercase font-bold border-b border-slate-100 dark:border-slate-800 text-[10px] tracking-wider">
                  <th className="py-4 px-6">Product Info</th>
                  <th className="py-4 px-6">Category</th>
                  <th className="py-4 px-6">Price</th>
                  <th className="py-4 px-6">Stock Status</th>
                  <th className="py-4 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-350">
                {products.map((p) => (
                  <tr key={p._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors">
                    {/* Info */}
                    <td className="py-4 px-6">
                      <div className="flex items-center space-x-3">
                        <div className="h-10 w-10 rounded-lg bg-slate-100 dark:bg-slate-850 overflow-hidden flex-shrink-0 border border-slate-100 dark:border-slate-800">
                          <img src={p.images?.[0]} alt="" className="h-full w-full object-cover" />
                        </div>
                        <div className="min-w-0">
                          <h4 className="font-bold text-slate-900 dark:text-white truncate max-w-[200px]">{p.title}</h4>
                          <span className="text-[10px] text-slate-400 font-mono block">ID: {p._id.substring(12)}...</span>
                        </div>
                      </div>
                    </td>

                    {/* Category */}
                    <td className="py-4 px-6 font-semibold">{p.category}</td>

                    {/* Price */}
                    <td className="py-4 px-6 font-black text-slate-900 dark:text-white">${p.price.toFixed(2)}</td>

                    {/* Stock status */}
                    <td className="py-4 px-6">
                      {p.stock <= 0 ? (
                        <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded bg-rose-50 text-rose-550 dark:bg-rose-950/20 dark:text-rose-455 font-bold uppercase text-[9px]">
                          Out of stock
                        </span>
                      ) : p.stock < 5 ? (
                        <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded bg-amber-50 text-amber-600 dark:bg-amber-950/20 dark:text-amber-400 font-bold uppercase text-[9px]">
                          <AlertTriangle size={10} />
                          <span>Low Stock ({p.stock})</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded bg-emerald-50 text-emerald-600 dark:bg-emerald-950/20 dark:text-emerald-400 font-bold uppercase text-[9px]">
                          In Stock ({p.stock})
                        </span>
                      )}
                    </td>

                    {/* Actions */}
                    <td className="py-4 px-6 text-right">
                      <div className="flex justify-end space-x-2">
                        <Link
                          to={`/products/${p._id}`}
                          className="p-1.5 border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500"
                          title="View product"
                        >
                          <Eye size={14} />
                        </Link>
                        <button
                          onClick={() => openEditModal(p)}
                          className="p-1.5 border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-indigo-500"
                          title="Edit product"
                        >
                          <Edit size={14} />
                        </button>
                        <button
                          onClick={() => handleDelete(p._id)}
                          className="p-1.5 border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-rose-50 hover:text-rose-500 dark:hover:bg-rose-950/20 text-slate-400"
                          title="Delete product"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* CRUD Add/Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4">
          {/* Overlay */}
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setModalOpen(false)}></div>
          
          {/* Modal Card */}
          <div className="relative bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl w-full max-w-lg p-6 shadow-2xl space-y-6 animate-fade-in text-slate-800 dark:text-slate-100">
            <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="font-bold text-lg">{editMode ? 'Edit Product Parameters' : 'Add New Catalog Entry'}</h3>
              <button onClick={() => setModalOpen(false)} className="text-slate-450 hover:text-slate-650">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              
              {/* Title */}
              <div>
                <label className="text-xs font-bold text-slate-400 block mb-1">Product Title *</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. AeroSound Pro Wireless"
                  className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-350 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 focus:outline-none"
                  required
                />
              </div>

              {/* Price & Stock */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-400 block mb-1">Price ($) *</label>
                  <input
                    type="number"
                    step="0.01"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    placeholder="99.99"
                    className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-350 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-400 block mb-1">Stock Level *</label>
                  <input
                    type="number"
                    value={stock}
                    onChange={(e) => setStock(e.target.value)}
                    placeholder="10"
                    className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-355 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:outline-none"
                    required
                  />
                </div>
              </div>

              {/* Category & ImageUrl */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-400 block mb-1">Category *</label>
                  <input
                    type="text"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    placeholder="Electronics"
                    className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-350 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-400 block mb-1">Image URL</label>
                  <input
                    type="text"
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    placeholder="https://images.unsplash..."
                    className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-350 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:outline-none"
                  />
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="text-xs font-bold text-slate-400 block mb-1">Product Description *</label>
                <textarea
                  rows="3"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Enter detailed description..."
                  className="w-full p-3.5 text-xs rounded-xl border border-slate-350 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:outline-none"
                  required
                />
              </div>

              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="py-2.5 px-5 border border-slate-300 dark:border-slate-700 rounded-xl text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="py-2.5 px-6 bg-indigo-650 hover:bg-indigo-600 text-white font-bold rounded-xl text-xs"
                >
                  {editMode ? 'Save Changes' : 'Create Product'}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default AdminProducts;
