import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import API from '../services/api';
import ProductCard from '../components/ProductCard';
import { useAuth } from '../context/AuthContext';
import { Filter, SlidersHorizontal, Search, Star, RefreshCw } from 'lucide-react';

const Catalog = () => {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  // Filter States
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState(searchParams.get('category') || 'All');
  const [minPrice, setMinPrice] = useState(searchParams.get('minPrice') || '');
  const [maxPrice, setMaxPrice] = useState(searchParams.get('maxPrice') || '');
  const [rating, setRating] = useState(searchParams.get('rating') || '');
  const [sort, setSort] = useState(searchParams.get('sort') || 'newest');
  const [page, setPage] = useState(Number(searchParams.get('page')) || 1);
  const [totalPages, setTotalPages] = useState(1);

  const wishlistOnly = searchParams.get('filter') === 'wishlist';

  // Synchronize URL Params with filter states
  useEffect(() => {
    setSearch(searchParams.get('search') || '');
    setCategory(searchParams.get('category') || 'All');
    setMinPrice(searchParams.get('minPrice') || '');
    setMaxPrice(searchParams.get('maxPrice') || '');
    setRating(searchParams.get('rating') || '');
    setSort(searchParams.get('sort') || 'newest');
    setPage(Number(searchParams.get('page')) || 1);
  }, [searchParams]);

  // Load products based on query states
  useEffect(() => {
    const loadProducts = async () => {
      setLoading(true);
      try {
        if (wishlistOnly) {
          // Fetch wishlist from user context or backend profiles
          if (user) {
            const { data } = await API.get('/auth/profile');
            setProducts(data.wishlist || []);
            setTotalPages(1);
          } else {
            setProducts([]);
          }
          setLoading(false);
          return;
        }

        const params = {
          search: searchParams.get('search') || undefined,
          category: searchParams.get('category') === 'All' ? undefined : searchParams.get('category'),
          minPrice: searchParams.get('minPrice') || undefined,
          maxPrice: searchParams.get('maxPrice') || undefined,
          rating: searchParams.get('rating') || undefined,
          sort: searchParams.get('sort') || 'newest',
          page: searchParams.get('page') || 1,
          limit: 8,
        };

        const { data } = await API.get('/products', { params });
        setProducts(data.products || []);
        setTotalPages(data.pages || 1);
        setCategories(data.categories || []);
      } catch (error) {
        console.error('Failed to load products', error);
      } finally {
        setLoading(false);
      }
    };

    loadProducts();
  }, [searchParams, wishlistOnly, user]);

  const applyFilters = () => {
    const params = {};
    if (search) params.search = search;
    if (category && category !== 'All') params.category = category;
    if (minPrice) params.minPrice = minPrice;
    if (maxPrice) params.maxPrice = maxPrice;
    if (rating) params.rating = rating;
    if (sort) params.sort = sort;
    params.page = '1'; // Reset page when filters apply
    setSearchParams(params);
    setShowMobileFilters(false);
  };

  const resetFilters = () => {
    setSearch('');
    setCategory('All');
    setMinPrice('');
    setMaxPrice('');
    setRating('');
    setSort('newest');
    setSearchParams({});
    setShowMobileFilters(false);
  };

  const handlePageChange = (newPage) => {
    if (newPage < 1 || newPage > totalPages) return;
    const currentParams = Object.fromEntries([...searchParams]);
    setSearchParams({ ...currentParams, page: newPage.toString() });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-slide-up">
      <div className="flex flex-col md:flex-row gap-8">
        
        {/* Sidebar Filters - Desktop */}
        <aside className="hidden md:block w-64 flex-shrink-0 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 h-fit shadow-sm sticky top-24">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-bold text-slate-800 dark:text-slate-100 flex items-center space-x-2">
              <Filter size={18} className="text-indigo-500" />
              <span>Filters</span>
            </h3>
            <button
              onClick={resetFilters}
              className="text-xs font-semibold text-slate-400 hover:text-indigo-600 transition-colors"
            >
              Reset All
            </button>
          </div>

          <div className="space-y-6">
            {/* Search Input */}
            <div>
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-2">Keyword</label>
              <div className="relative">
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search products..."
                  className="w-full pl-9 pr-3 py-2 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <Search size={14} className="absolute left-3 top-3 text-slate-400" />
              </div>
            </div>

            {/* Categories */}
            <div>
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-2">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="All">All Categories</option>
                {categories.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            {/* Price Limit */}
            <div>
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-2">Price Range ($)</label>
              <div className="flex items-center space-x-2">
                <input
                  type="number"
                  placeholder="Min"
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <span className="text-slate-400">-</span>
                <input
                  type="number"
                  placeholder="Max"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>

            {/* Ratings Filter */}
            <div>
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-2">Min Rating</label>
              <div className="space-y-2">
                {[4, 3, 2].map((stars) => (
                  <label key={stars} className="flex items-center space-x-2 text-sm text-slate-600 dark:text-slate-400 cursor-pointer">
                    <input
                      type="radio"
                      name="rating"
                      value={stars}
                      checked={Number(rating) === stars}
                      onChange={() => setRating(stars.toString())}
                      className="text-indigo-600 focus:ring-indigo-500"
                    />
                    <div className="flex text-amber-400">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} size={14} fill={i < stars ? 'currentColor' : 'none'} className="stroke-amber-400" />
                      ))}
                    </div>
                    <span>& Up</span>
                  </label>
                ))}
              </div>
            </div>

            <button
              onClick={applyFilters}
              className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-2 px-4 rounded-xl text-sm transition-all shadow-sm active:scale-95"
            >
              Apply Filters
            </button>
          </div>
        </aside>

        {/* Main Product Feed */}
        <main className="flex-1 space-y-6">
          {/* Header toolbar */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-2xl gap-4 shadow-sm">
            <div>
              <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">
                {wishlistOnly ? 'My Wishlist' : 'Product Catalog'}
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                {wishlistOnly
                  ? `Displaying ${products.length} saved item(s)`
                  : `Showing products ${products.length > 0 ? (page - 1) * 8 + 1 : 0} - ${Math.min(
                      page * 8,
                      page * 8 + products.length - 8
                    )}`
                }
              </p>
            </div>

            <div className="flex items-center space-x-3 self-end sm:self-auto">
              {!wishlistOnly && (
                <>
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Sort</label>
                  <select
                    value={sort}
                    onChange={(e) => {
                      setSort(e.target.value);
                      const currentParams = Object.fromEntries([...searchParams]);
                      setSearchParams({ ...currentParams, sort: e.target.value, page: '1' });
                    }}
                    className="px-3 py-1.5 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-indigo-500 font-semibold"
                  >
                    <option value="newest">Newest Arrivals</option>
                    <option value="priceAsc">Price: Low to High</option>
                    <option value="priceDesc">Price: High to Low</option>
                    <option value="topRated">Top Rated</option>
                  </select>
                </>
              )}

              {/* Mobile Filter Toggle */}
              <button
                onClick={() => setShowMobileFilters(true)}
                className="md:hidden p-2 border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-xl hover:bg-slate-100 transition-colors"
                aria-label="Open Filters"
              >
                <SlidersHorizontal size={18} />
              </button>
            </div>
          </div>

          {/* Product Grid */}
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="h-80 w-full rounded-2xl skeleton"></div>
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-16 text-center shadow-sm space-y-4">
              <div className="mx-auto w-16 h-16 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400">
                <Search size={28} />
              </div>
              <h3 className="text-lg font-bold text-slate-800 dark:text-slate-200">No products found</h3>
              <p className="text-sm text-slate-500 max-w-sm mx-auto">
                {wishlistOnly
                  ? 'Your wishlist is empty. Add products to your wishlist to view them here!'
                  : 'We couldn’t find any matches. Try modifying your price limits, category filters, or keyword queries.'}
              </p>
              <button
                onClick={resetFilters}
                className="inline-flex items-center space-x-1.5 bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-900 font-bold px-5 py-2.5 rounded-xl text-sm shadow transition-all"
              >
                <RefreshCw size={16} />
                <span>Reset Search</span>
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {products.map((product) => (
                  <ProductCard key={product._id} product={product} />
                ))}
              </div>

              {/* Pagination controls */}
              {!wishlistOnly && totalPages > 1 && (
                <div className="flex justify-center items-center space-x-2 pt-8">
                  <button
                    onClick={() => handlePageChange(page - 1)}
                    disabled={page === 1}
                    className={`px-4 py-2 text-xs font-bold rounded-xl border transition-all ${
                      page === 1
                        ? 'border-slate-200 dark:border-slate-800 text-slate-300 cursor-not-allowed'
                        : 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 active:scale-95'
                    }`}
                  >
                    Previous
                  </button>

                  <span className="text-xs text-slate-500 font-bold">
                    Page {page} of {totalPages}
                  </span>

                  <button
                    onClick={() => handlePageChange(page + 1)}
                    disabled={page === totalPages}
                    className={`px-4 py-2 text-xs font-bold rounded-xl border transition-all ${
                      page === totalPages
                        ? 'border-slate-200 dark:border-slate-800 text-slate-300 cursor-not-allowed'
                        : 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 active:scale-95'
                    }`}
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </main>
      </div>

      {/* Mobile Drawer Filter - Slide Over */}
      {showMobileFilters && (
        <div className="fixed inset-0 z-50 overflow-hidden md:hidden">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity" onClick={() => setShowMobileFilters(false)}></div>
          <div className="absolute inset-y-0 right-0 max-w-xs w-full bg-white dark:bg-slate-950 p-6 shadow-xl flex flex-col justify-between overflow-y-auto">
            <div>
              <div className="flex justify-between items-center mb-6">
                <h3 className="font-bold text-slate-800 dark:text-slate-100 flex items-center space-x-2">
                  <Filter size={18} className="text-indigo-500" />
                  <span>Filters</span>
                </h3>
                <button onClick={() => setShowMobileFilters(false)} className="text-slate-400 hover:text-slate-600 text-xs font-bold">Close</button>
              </div>

              <div className="space-y-6">
                {/* Search */}
                <div>
                  <label className="text-xs font-bold text-slate-400 uppercase mb-2 block">Keyword</label>
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-850 text-slate-800 dark:text-slate-100 focus:outline-none"
                  />
                </div>

                {/* Category */}
                <div>
                  <label className="text-xs font-bold text-slate-400 uppercase mb-2 block">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-850 text-slate-800 dark:text-slate-100 focus:outline-none"
                  >
                    <option value="All">All Categories</option>
                    {categories.map((cat) => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>

                {/* Price range */}
                <div>
                  <label className="text-xs font-bold text-slate-400 uppercase mb-2 block">Price Range ($)</label>
                  <div className="flex items-center space-x-2">
                    <input
                      type="number"
                      placeholder="Min"
                      value={minPrice}
                      onChange={(e) => setMinPrice(e.target.value)}
                      className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-850 text-slate-800 dark:text-slate-100 focus:outline-none"
                    />
                    <span className="text-slate-400">-</span>
                    <input
                      type="number"
                      placeholder="Max"
                      value={maxPrice}
                      onChange={(e) => setMaxPrice(e.target.value)}
                      className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-850 text-slate-800 dark:text-slate-100 focus:outline-none"
                    />
                  </div>
                </div>

                {/* Rating */}
                <div>
                  <label className="text-xs font-bold text-slate-400 uppercase mb-2 block">Min Rating</label>
                  <div className="space-y-2">
                    {[4, 3, 2].map((stars) => (
                      <label key={stars} className="flex items-center space-x-2 text-sm text-slate-600 dark:text-slate-400 cursor-pointer">
                        <input
                          type="radio"
                          name="mobileRating"
                          value={stars}
                          checked={Number(rating) === stars}
                          onChange={() => setRating(stars.toString())}
                          className="text-indigo-600"
                        />
                        <div className="flex text-amber-400">
                          {[...Array(5)].map((_, i) => (
                            <Star key={i} size={14} fill={i < stars ? 'currentColor' : 'none'} className="stroke-amber-400" />
                          ))}
                        </div>
                        <span>& Up</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-6 border-t border-slate-100 dark:border-slate-800 flex space-x-4">
              <button
                onClick={resetFilters}
                className="w-1/2 py-2 border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 font-bold rounded-xl text-sm"
              >
                Reset
              </button>
              <button
                onClick={applyFilters}
                className="w-1/2 py-2 bg-indigo-600 text-white font-bold rounded-xl text-sm"
              >
                Apply
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default Catalog;
