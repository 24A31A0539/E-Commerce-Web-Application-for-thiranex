import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import API from '../services/api';
import ProductCard from '../components/ProductCard';
import { ArrowRight, ShieldCheck, Truck, RotateCcw, Star, Quote } from 'lucide-react';

const Home = () => {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        const { data } = await API.get('/products?limit=4');
        setFeaturedProducts(data.products || []);
      } catch (error) {
        console.error('Failed to load featured products', error);
      } finally {
        setLoading(false);
      }
    };
    fetchFeatured();
  }, []);

  const categories = [
    { name: 'Electronics', count: '12+ Items', img: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&auto=format&fit=crop&q=80' },
    { name: 'Fashion', count: '30+ Items', img: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=500&auto=format&fit=crop&q=80' },
    { name: 'Home & Living', count: '15+ Items', img: 'https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?w=500&auto=format&fit=crop&q=80' },
    { name: 'Fitness', count: '8+ Items', img: 'https://images.unsplash.com/photo-1638536532686-d610adfc8e5c?w=500&auto=format&fit=crop&q=80' },
  ];

  const testimonials = [
    { name: 'Sarah Connor', role: 'Verified Buyer', text: 'The Chronos Smartwatch exceeded my expectations. Fast delivery and premium packaging.', rating: 5 },
    { name: 'Marcus Aurelius', role: 'Loyal Customer', text: 'Unbelievable customer support. When my address was wrong, they corrected it immediately. Highly recommend.', rating: 5 },
    { name: 'Diana Prince', role: 'Fitness Trainer', text: 'The adjustable dumbbells are perfect. Extremely space-saving and robust construction.', rating: 5 },
  ];

  return (
    <div className="space-y-16 pb-16 animate-slide-up">
      
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-slate-900 text-white rounded-3xl mx-4 lg:mx-8 mt-6">
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-900 to-indigo-950 opacity-90 z-0"></div>
        <div className="absolute -right-40 -top-40 w-96 h-96 bg-indigo-500 rounded-full blur-[100px] opacity-25"></div>
        
        <div className="relative z-10 max-w-7xl mx-auto px-6 py-20 md:py-28 lg:px-12 grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          <div className="space-y-6 text-left">
            <span className="inline-block bg-indigo-500/20 text-indigo-300 font-bold text-xs uppercase tracking-widest px-3 py-1.5 rounded-full">
              Exclusive Summer Launch
            </span>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-black tracking-tight leading-none">
              Elevate Your <br />
              <span className="bg-gradient-to-r from-indigo-400 via-violet-400 to-pink-400 bg-clip-text text-transparent">
                Digital Lifestyle
              </span>
            </h1>
            <p className="text-slate-300 text-base md:text-lg max-w-md leading-relaxed">
              Explore the latest in high-performance electronics, organic apparel wear, and ergonomic wellness designs.
            </p>
            <div className="pt-4 flex flex-wrap gap-4">
              <Link
                to="/catalog"
                className="inline-flex items-center space-x-2 bg-indigo-600 hover:bg-indigo-500 text-white px-6 py-3.5 rounded-xl font-bold transition-all transform hover:translate-x-1 active:scale-[0.98] shadow-lg shadow-indigo-600/30"
              >
                <span>Shop Catalog</span>
                <ArrowRight size={18} />
              </Link>
              <Link
                to="/catalog?sort=topRated"
                className="bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white px-6 py-3.5 rounded-xl font-bold transition-all active:scale-[0.98]"
              >
                View Top Rated
              </Link>
            </div>
          </div>

          <div className="hidden md:block relative">
            <img
              src="https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80"
              alt="Exclusive Sound Pro"
              className="w-full max-w-sm mx-auto rounded-3xl shadow-2xl border border-white/10 rotate-2 transform hover:-rotate-1 transition-transform duration-500"
            />
          </div>
        </div>
      </section>

      {/* Core Values Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="flex items-center space-x-4 p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm">
            <div className="p-3 bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 rounded-xl">
              <Truck size={24} />
            </div>
            <div>
              <h3 className="font-bold text-slate-800 dark:text-slate-200">Express Delivery</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Complimentary shipping on all orders over $99.</p>
            </div>
          </div>
          <div className="flex items-center space-x-4 p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm">
            <div className="p-3 bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 rounded-xl">
              <ShieldCheck size={24} />
            </div>
            <div>
              <h3 className="font-bold text-slate-800 dark:text-slate-200">Secure Payments</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Fully SSL encrypted transaction processing.</p>
            </div>
          </div>
          <div className="flex items-center space-x-4 p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm">
            <div className="p-3 bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 rounded-xl">
              <RotateCcw size={24} />
            </div>
            <div>
              <h3 className="font-bold text-slate-800 dark:text-slate-200">Hassle-Free Returns</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">30-day money-back window guarantee.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="text-center md:text-left">
          <h2 className="text-2xl md:text-3xl font-black text-slate-900 dark:text-white">Shop by Category</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Discover premium, hand-picked collection listings.</p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {categories.map((cat) => (
            <Link
              key={cat.name}
              to={`/catalog?category=${encodeURIComponent(cat.name)}`}
              className="group relative h-48 rounded-2xl overflow-hidden shadow-sm border border-slate-200 dark:border-slate-800 block"
            >
              <img
                src={cat.img}
                alt={cat.name}
                className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent z-10"></div>
              
              <div className="absolute bottom-4 left-4 z-20 space-y-0.5">
                <h3 className="text-white font-extrabold text-lg">{cat.name}</h3>
                <span className="text-[10px] text-slate-300 font-semibold tracking-wider uppercase">
                  {cat.count}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Offers banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-r from-violet-600 to-indigo-700 rounded-3xl p-8 md:p-12 text-white shadow-xl flex flex-col md:flex-row justify-between items-center relative overflow-hidden">
          <div className="absolute -left-16 -bottom-16 w-48 h-48 bg-white/10 rounded-full blur-2xl"></div>
          
          <div className="space-y-4 text-center md:text-left z-10">
            <h2 className="text-3xl font-black tracking-tight leading-tight">Get 15% OFF Your First Purchase!</h2>
            <p className="text-indigo-100 text-sm max-w-md leading-relaxed">
              Join our membership program today. Receive newsletters, stock arrival alerts, and exclusive members-only coupon codes.
            </p>
          </div>
          
          <div className="mt-6 md:mt-0 z-10">
            <Link
              to="/register"
              className="bg-white text-indigo-700 hover:bg-slate-100 font-bold px-8 py-3.5 rounded-xl shadow-md transition-all active:scale-[0.98] inline-block"
            >
              Create Account
            </Link>
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="text-center md:text-left">
            <h2 className="text-2xl md:text-3xl font-black text-slate-900 dark:text-white">Featured Products</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Our latest, top-performing catalog additions.</p>
          </div>
          <Link
            to="/catalog"
            className="flex items-center space-x-1.5 text-indigo-600 dark:text-indigo-400 font-bold text-sm hover:underline"
          >
            <span>Explore All Products</span>
            <ArrowRight size={16} />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-80 w-full rounded-2xl skeleton"></div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
            {featuredProducts.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* Testimonials */}
      <section className="bg-slate-100 dark:bg-slate-900/40 py-16 transition-colors border-y border-slate-200/50 dark:border-slate-800/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="text-center space-y-2">
            <h2 className="text-2xl md:text-3xl font-black text-slate-900 dark:text-white">Customer Reviews</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">Read verified testimonials from our active community.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((t, idx) => (
              <div
                key={idx}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-sm flex flex-col justify-between"
              >
                <div className="space-y-4">
                  <div className="flex text-amber-400">
                    {[...Array(t.rating)].map((_, i) => (
                      <Star key={i} size={16} fill="currentColor" className="stroke-none" />
                    ))}
                  </div>
                  <div className="relative text-slate-600 dark:text-slate-300 text-sm leading-relaxed italic">
                    <Quote className="absolute -top-3 -left-3 h-6 w-6 text-slate-200 dark:text-slate-800 z-0" />
                    <p className="relative z-10 pl-3">{t.text}</p>
                  </div>
                </div>

                <div className="mt-6 flex items-center space-x-3 pt-4 border-t border-slate-100 dark:border-slate-800">
                  <div className="h-10 w-10 bg-indigo-100 text-indigo-600 font-bold rounded-full flex items-center justify-center">
                    {t.name.split(' ').map(n => n[0]).join('')}
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-slate-800 dark:text-slate-200">{t.name}</h4>
                    <span className="text-xs text-slate-400">{t.role}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

    </div>
  );
};

export default Home;
