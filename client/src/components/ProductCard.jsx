import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Star, ShoppingCart } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const ProductCard = ({ product }) => {
  const { addToCart } = useCart();
  const { user, toggleWishlist } = useAuth();
  const [adding, setAdding] = useState(false);
  const [wishlistLoading, setWishlistLoading] = useState(false);

  const isWishlisted = user?.wishlist?.some(
    (id) => (id._id || id) === product._id
  );

  const handleAddToCart = async (e) => {
    e.preventDefault(); // Prevent navigating to detail page on clicking button
    if (product.stock <= 0) {
      toast.error('Out of stock');
      return;
    }
    setAdding(true);
    const result = await addToCart(product, 1);
    setAdding(false);
    if (result.success) {
      toast.success(`${product.title} added to cart!`);
    } else {
      toast.error(result.error || 'Failed to add to cart');
    }
  };

  const handleWishlistToggle = async (e) => {
    e.preventDefault(); // Prevent navigation
    if (!user) {
      toast.error('Please log in to use the wishlist');
      return;
    }
    setWishlistLoading(true);
    const result = await toggleWishlist(product._id);
    setWishlistLoading(false);
    if (result.success) {
      toast.success(result.message);
    } else {
      toast.error(result.error);
    }
  };

  return (
    <div className="group relative bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col h-full">
      {/* Product Image */}
      <Link to={`/products/${product._id}`} className="relative block pt-[100%] overflow-hidden bg-slate-100 dark:bg-slate-800">
        <img
          src={product.images?.[0] || 'https://via.placeholder.com/300'}
          alt={product.title}
          className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
          loading="lazy"
        />

        {/* Category tag */}
        <span className="absolute top-3 left-3 bg-white/90 dark:bg-slate-900/95 backdrop-blur-sm text-slate-800 dark:text-slate-200 text-[10px] font-bold tracking-wider uppercase px-2.5 py-1 rounded-full shadow-sm">
          {product.category}
        </span>

        {/* Wishlist Button */}
        <button
          onClick={handleWishlistToggle}
          disabled={wishlistLoading}
          className={`absolute top-3 right-3 p-2 rounded-full shadow-md backdrop-blur-sm transition-all active:scale-95 ${
            isWishlisted
              ? 'bg-rose-50 dark:bg-rose-950 text-rose-500'
              : 'bg-white/80 dark:bg-slate-900/80 text-slate-600 dark:text-slate-400 hover:text-rose-500 dark:hover:text-rose-400'
          }`}
          aria-label="Add to Wishlist"
        >
          <Heart size={16} fill={isWishlisted ? 'currentColor' : 'none'} className={wishlistLoading ? 'animate-pulse' : ''} />
        </button>

        {/* Out of Stock Banner */}
        {product.stock <= 0 && (
          <div className="absolute inset-0 bg-slate-950/60 flex items-center justify-center">
            <span className="text-white text-xs font-bold uppercase tracking-widest px-4 py-2 border-2 border-white rounded">
              Out of Stock
            </span>
          </div>
        )}
      </Link>

      {/* Details */}
      <div className="p-4 flex-1 flex flex-col">
        <div className="flex justify-between items-start mb-1">
          <Link to={`/products/${product._id}`} className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
            <h3 className="font-bold text-slate-800 dark:text-slate-100 line-clamp-1 text-sm md:text-base">
              {product.title}
            </h3>
          </Link>
        </div>

        {/* Ratings display */}
        <div className="flex items-center space-x-1.5 mb-2">
          <div className="flex text-amber-400">
            {[...Array(5)].map((_, i) => (
              <Star
                key={i}
                size={14}
                fill={i < Math.round(product.ratings || 0) ? 'currentColor' : 'none'}
                className="stroke-amber-400"
              />
            ))}
          </div>
          <span className="text-xs text-slate-500 dark:text-slate-400 font-semibold">
            {product.ratings?.toFixed(1) || '0.0'} ({product.numReviews || 0})
          </span>
        </div>

        {/* Description Snippet */}
        <p className="text-slate-500 dark:text-slate-400 text-xs line-clamp-2 mb-4 flex-1">
          {product.description}
        </p>

        <div className="flex justify-between items-center mt-auto pt-2 border-t border-slate-100 dark:border-slate-800">
          <div>
            <span className="text-xs text-slate-400 block">Price</span>
            <span className="text-base md:text-lg font-black text-slate-900 dark:text-white">
              ${product.price?.toFixed(2)}
            </span>
          </div>

          <button
            onClick={handleAddToCart}
            disabled={adding || product.stock <= 0}
            className={`flex items-center space-x-1 px-4 py-2 rounded-xl text-xs font-bold transition-all active:scale-[0.97] ${
              product.stock <= 0
                ? 'bg-slate-100 dark:bg-slate-800 text-slate-400 cursor-not-allowed'
                : 'bg-indigo-600 text-white hover:bg-indigo-500 hover:shadow-md'
            }`}
          >
            {adding ? (
              <div className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            ) : (
              <>
                <ShoppingCart size={14} />
                <span>Add</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
