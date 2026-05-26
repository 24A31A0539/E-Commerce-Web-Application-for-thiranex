import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import API from '../services/api';
import ProductCard from '../components/ProductCard';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { Star, Heart, ShoppingBag, Truck, RotateCcw, AlertTriangle, ShieldCheck } from 'lucide-react';
import toast from 'react-hot-toast';

const ProductDetail = () => {
  const { id } = useParams();
  const { addToCart } = useCart();
  const { user, toggleWishlist } = useAuth();
  
  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [addingToCart, setAddingToCart] = useState(false);
  const [wishlistLoading, setWishlistLoading] = useState(false);

  // Review submission state
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    const fetchProductDetails = async () => {
      setLoading(true);
      try {
        const { data } = await API.get(`/products/${id}`);
        setProduct(data.product);
        setRelatedProducts(data.relatedProducts || []);
        setActiveImage(data.product.images?.[0] || '');
        setQuantity(1); // Reset qty on product change
      } catch (error) {
        console.error('Failed to load product details', error);
        toast.error('Failed to retrieve product details');
      } finally {
        setLoading(false);
      }
    };
    fetchProductDetails();
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          <div className="h-96 rounded-3xl skeleton"></div>
          <div className="space-y-6">
            <div className="h-8 w-2/3 skeleton"></div>
            <div className="h-4 w-1/3 skeleton"></div>
            <div className="h-6 w-1/4 skeleton"></div>
            <div className="h-24 w-full skeleton"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center space-y-4">
        <div className="mx-auto w-16 h-16 bg-rose-50 dark:bg-rose-950/20 text-rose-500 rounded-full flex items-center justify-center">
          <AlertTriangle size={28} />
        </div>
        <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100">Product not found</h3>
        <p className="text-sm text-slate-400">The product you are looking for does not exist or has been removed.</p>
        <Link to="/catalog" className="inline-block bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-6 py-3 rounded-xl shadow-sm text-sm">
          Return to Catalog
        </Link>
      </div>
    );
  }

  const isWishlisted = user?.wishlist?.some(
    (item) => (item._id || item) === product._id
  );

  const handleAddToCart = async () => {
    if (product.stock <= 0) return;
    setAddingToCart(true);
    const result = await addToCart(product, quantity);
    setAddingToCart(false);
    if (result.success) {
      toast.success(`${product.title} added to cart!`);
    } else {
      toast.error(result.error || 'Failed to add to cart');
    }
  };

  const handleWishlistToggle = async () => {
    if (!user) {
      toast.error('Please log in to add items to wishlist');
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

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      toast.error('Please log in to submit a review');
      return;
    }
    if (!reviewComment.trim()) {
      toast.error('Please write a comment');
      return;
    }

    setSubmittingReview(true);
    try {
      await API.post(`/products/${product._id}/reviews`, {
        rating: reviewRating,
        comment: reviewComment,
      });
      
      toast.success('Review submitted successfully!');
      setReviewComment('');
      setReviewRating(5);
      
      // Reload product details to show new review
      const { data } = await API.get(`/products/${product._id}`);
      setProduct(data.product);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to submit review');
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-16 animate-slide-up">
      
      {/* Product Presentation Details */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-12 items-start">
        
        {/* Images gallery layout */}
        <div className="space-y-4">
          <div className="aspect-square w-full bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden shadow-sm relative">
            <img
              src={activeImage}
              alt={product.title}
              className="absolute inset-0 w-full h-full object-cover"
            />
            {product.stock <= 0 && (
              <div className="absolute inset-0 bg-slate-950/60 flex items-center justify-center">
                <span className="text-white text-xs font-bold uppercase tracking-widest px-4 py-2 border-2 border-white rounded">
                  Out of Stock
                </span>
              </div>
            )}
          </div>

          {/* Sub thumbnails */}
          {product.images?.length > 1 && (
            <div className="flex gap-4">
              {product.images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveImage(img)}
                  className={`h-20 w-20 rounded-xl overflow-hidden border-2 bg-slate-100 dark:bg-slate-900 shadow-sm transition-all ${
                    activeImage === img ? 'border-indigo-600 scale-95 shadow' : 'border-transparent hover:scale-95'
                  }`}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Informational content details */}
        <div className="space-y-6">
          <div className="space-y-2">
            <div className="flex items-center space-x-2">
              <span className="text-xs font-bold bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 px-3 py-1 rounded-full uppercase tracking-wider">
                {product.category}
              </span>
              <span className={`text-xs font-semibold px-2 py-0.5 rounded ${
                product.stock > 0 ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/30 dark:text-emerald-400' : 'bg-rose-50 text-rose-600 dark:bg-rose-950/30 dark:text-rose-400'
              }`}>
                {product.stock > 0 ? `In Stock (${product.stock} left)` : 'Out of Stock'}
              </span>
            </div>
            
            <h1 className="text-3xl md:text-4xl font-black text-slate-900 dark:text-white leading-tight">
              {product.title}
            </h1>

            {/* Ratings summary */}
            <div className="flex items-center space-x-2">
              <div className="flex text-amber-400">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    size={16}
                    fill={i < Math.round(product.ratings) ? 'currentColor' : 'none'}
                    className="stroke-amber-400"
                  />
                ))}
              </div>
              <span className="text-sm font-bold text-slate-700 dark:text-slate-200">
                {product.ratings?.toFixed(1) || '0.0'}
              </span>
              <span className="text-sm text-slate-400 font-semibold">
                ({product.numReviews || 0} customer reviews)
              </span>
            </div>
          </div>

          <div className="text-2xl font-black text-slate-900 dark:text-white pb-4 border-b border-slate-200 dark:border-slate-800">
            ${product.price?.toFixed(2)}
          </div>

          {/* Description */}
          <div className="space-y-2">
            <h3 className="font-bold text-slate-800 dark:text-slate-200">Description</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
              {product.description}
            </p>
          </div>

          {/* Actions panel */}
          {product.stock > 0 && (
            <div className="flex items-center space-x-4 py-4 border-y border-slate-200 dark:border-slate-800">
              
              {/* Qty Selector */}
              <div className="flex items-center border border-slate-300 dark:border-slate-700 rounded-xl overflow-hidden bg-slate-50 dark:bg-slate-800">
                <button
                  onClick={() => setQuantity(prev => Math.max(prev - 1, 1))}
                  className="px-3 py-2 text-slate-500 hover:text-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 font-bold transition-colors"
                >
                  -
                </button>
                <span className="px-4 text-sm font-bold text-slate-800 dark:text-slate-100">{quantity}</span>
                <button
                  onClick={() => setQuantity(prev => Math.min(prev + 1, product.stock))}
                  className="px-3 py-2 text-slate-500 hover:text-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 font-bold transition-colors"
                >
                  +
                </button>
              </div>

              {/* Add to Cart button */}
              <button
                onClick={handleAddToCart}
                disabled={addingToCart}
                className="flex-1 bg-indigo-600 hover:bg-indigo-500 active:scale-[0.98] text-white font-bold py-3 px-6 rounded-xl flex items-center justify-center space-x-2 shadow-md transition-all"
              >
                {addingToCart ? (
                  <div className="h-5 w-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <>
                    <ShoppingBag size={18} />
                    <span>Add to Shopping Cart</span>
                  </>
                )}
              </button>

              {/* Wishlist toggle icon */}
              <button
                onClick={handleWishlistToggle}
                disabled={wishlistLoading}
                className={`p-3 border rounded-xl shadow-sm transition-all active:scale-[0.95] ${
                  isWishlisted
                    ? 'border-rose-200 bg-rose-50 text-rose-500 dark:border-rose-900/50 dark:bg-rose-950/20'
                    : 'border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-500'
                }`}
                aria-label="Toggle Wishlist"
              >
                <Heart size={18} fill={isWishlisted ? 'currentColor' : 'none'} className={wishlistLoading ? 'animate-pulse' : ''} />
              </button>

            </div>
          )}

          {/* Delivery & Security Indicators */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-semibold text-slate-600 dark:text-slate-400">
            <div className="flex items-center space-x-2">
              <Truck size={16} className="text-indigo-500" />
              <span>Complimentary shipping above $99.</span>
            </div>
            <div className="flex items-center space-x-2">
              <RotateCcw size={16} className="text-indigo-500" />
              <span>30 Days returns warranty policy.</span>
            </div>
            <div className="flex items-center space-x-2">
              <ShieldCheck size={16} className="text-indigo-500" />
              <span>Tested & verified authentic items.</span>
            </div>
          </div>

        </div>
      </section>

      {/* Reviews list & Write Review Form */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-12 border-t border-slate-200 dark:border-slate-800 pt-12">
        
        {/* Left: Reviews Feed */}
        <div className="lg:col-span-2 space-y-6">
          <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">
            Customer Reviews ({product.reviews?.length || 0})
          </h2>

          {product.reviews?.length === 0 ? (
            <div className="bg-slate-50 dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/50 rounded-2xl p-8 text-center text-slate-500 dark:text-slate-400 text-sm">
              There are no reviews for this product yet. Be the first to leave one!
            </div>
          ) : (
            <div className="space-y-4">
              {product.reviews.map((rev) => (
                <div
                  key={rev._id}
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-sm space-y-2"
                >
                  <div className="flex justify-between items-center">
                    <div>
                      <h4 className="font-bold text-slate-800 dark:text-slate-200 text-sm">{rev.name}</h4>
                      <span className="text-[10px] text-slate-400">
                        {new Date(rev.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <div className="flex text-amber-400">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          size={12}
                          fill={i < rev.rating ? 'currentColor' : 'none'}
                          className="stroke-amber-400"
                        />
                      ))}
                    </div>
                  </div>
                  <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed">
                    {rev.comment}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right: Submit Review form */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-sm h-fit space-y-4">
          <h3 className="font-bold text-slate-850 dark:text-slate-100 text-base">Write a Review</h3>

          {user ? (
            <form onSubmit={handleReviewSubmit} className="space-y-4">
              
              {/* Rating select */}
              <div>
                <label className="text-xs font-bold text-slate-400 block mb-1">Rating</label>
                <div className="flex items-center space-x-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setReviewRating(star)}
                      className="text-amber-400 transition-transform active:scale-90"
                    >
                      <Star
                        size={24}
                        fill={star <= reviewRating ? 'currentColor' : 'none'}
                        className="stroke-amber-400"
                      />
                    </button>
                  ))}
                </div>
              </div>

              {/* Comment text */}
              <div>
                <label className="text-xs font-bold text-slate-400 block mb-1">Comment</label>
                <textarea
                  rows="4"
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="Share your thoughts about this product..."
                  className="w-full p-3 text-sm border border-slate-350 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-800 dark:text-slate-100"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={submittingReview}
                className="w-full py-2.5 bg-indigo-650 hover:bg-indigo-600 text-white font-bold rounded-xl text-sm transition-all shadow-sm flex items-center justify-center"
              >
                {submittingReview ? (
                  <div className="h-5 w-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  'Submit Review'
                )}
              </button>

            </form>
          ) : (
            <div className="text-center p-4 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200/50 dark:border-slate-800 text-sm text-slate-500 dark:text-slate-400">
              <p className="mb-3">Please sign in to write a review for this product.</p>
              <Link to="/login" className="inline-block bg-slate-900 text-white dark:bg-white dark:text-slate-950 font-bold px-4 py-2 rounded-lg text-xs shadow hover:opacity-90">
                Sign In
              </Link>
            </div>
          )}

        </div>
      </section>

      {/* Related Products Section */}
      {relatedProducts.length > 0 && (
        <section className="space-y-6 pt-12 border-t border-slate-200 dark:border-slate-800">
          <h2 className="text-2xl font-black text-slate-900 dark:text-white">Related Products</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
            {relatedProducts.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        </section>
      )}

    </div>
  );
};

export default ProductDetail;
