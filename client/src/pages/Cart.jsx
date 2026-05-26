import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { Trash2, ShoppingBag, ArrowLeft, ArrowRight, Info } from 'lucide-react';
import toast from 'react-hot-toast';

const Cart = () => {
  const {
    cartItems,
    updateQuantity,
    removeFromCart,
    clearCart,
    getCartTotal,
  } = useCart();
  const navigate = useNavigate();

  const subtotal = getCartTotal();
  const shippingFee = subtotal >= 99 || subtotal === 0 ? 0 : 15.00;
  const total = subtotal + shippingFee;

  const handleCheckoutClick = () => {
    if (cartItems.length === 0) {
      toast.error('Your cart is empty');
      return;
    }
    // Navigate to checkout flow
    navigate('/checkout');
  };

  const handleQtyChange = (productId, quantity, stock) => {
    const qty = Number(quantity);
    if (qty > stock) {
      toast.error(`Only ${stock} items available in stock`);
      return;
    }
    updateQuantity(productId, qty);
  };

  if (cartItems.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center animate-slide-up space-y-6">
        <div className="mx-auto w-20 h-20 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-full flex items-center justify-center text-slate-400">
          <ShoppingBag size={32} />
        </div>
        <h2 className="text-2xl font-black text-slate-800 dark:text-slate-100">Your Cart is Empty</h2>
        <p className="text-slate-400 max-w-sm mx-auto text-sm leading-relaxed">
          Looks like you haven’t added any items to your shopping cart yet. Explore our catalog to find premium gear.
        </p>
        <Link
          to="/catalog"
          className="inline-flex items-center space-x-2 bg-indigo-655 hover:bg-indigo-600 text-white font-bold px-6 py-3.5 rounded-xl shadow-md transition-all active:scale-[0.98]"
        >
          <ArrowLeft size={18} />
          <span>Continue Shopping</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-slide-up space-y-8">
      <div className="border-b border-slate-200 dark:border-slate-800 pb-4 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-black text-slate-900 dark:text-white">Shopping Cart</h1>
          <p className="text-xs text-slate-400 mt-0.5">Manage and review items in your checkout basket</p>
        </div>
        <button
          onClick={() => {
            clearCart();
            toast.success('Shopping cart cleared');
          }}
          className="text-xs font-semibold text-rose-500 hover:underline hover:text-rose-600"
        >
          Clear Cart
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        
        {/* Left: Cart Items List */}
        <div className="lg:col-span-2 space-y-4">
          {cartItems.map((item) => (
            <div
              key={item.product}
              className="flex items-center space-x-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-2xl shadow-sm hover:shadow transition-shadow"
            >
              
              {/* Product Thumbnail */}
              <Link to={`/products/${item.product}`} className="h-20 w-20 flex-shrink-0 bg-slate-100 rounded-xl overflow-hidden relative">
                <img
                  src={item.image || 'https://via.placeholder.com/150'}
                  alt={item.title}
                  className="w-full h-full object-cover"
                />
              </Link>

              {/* Title & category */}
              <div className="flex-1 min-w-0">
                <Link to={`/products/${item.product}`} className="hover:text-indigo-600 transition-colors">
                  <h4 className="font-bold text-slate-800 dark:text-slate-100 truncate text-sm sm:text-base">
                    {item.title}
                  </h4>
                </Link>
                <span className="text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 px-2 py-0.5 rounded uppercase font-bold tracking-wider mt-1 inline-block">
                  {item.category}
                </span>
                
                <div className="text-xs text-slate-400 font-semibold mt-2 sm:hidden flex justify-between items-center">
                  <span>${item.price.toFixed(2)} each</span>
                  <span className="font-bold text-slate-700 dark:text-slate-300">${(item.price * item.quantity).toFixed(2)}</span>
                </div>
              </div>

              {/* Qty & Price controls (Visible on sm & up) */}
              <div className="hidden sm:flex items-center space-x-8">
                
                {/* Quantity adjustments */}
                <div className="flex items-center border border-slate-350 dark:border-slate-700 rounded-xl overflow-hidden bg-slate-50 dark:bg-slate-800">
                  <button
                    onClick={() => handleQtyChange(item.product, item.quantity - 1, item.stock)}
                    disabled={item.quantity <= 1}
                    className="px-2.5 py-1.5 text-slate-550 hover:bg-slate-100 dark:hover:bg-slate-700 font-bold transition-all disabled:opacity-50"
                  >
                    -
                  </button>
                  <span className="px-3 text-xs font-bold text-slate-800 dark:text-slate-100">{item.quantity}</span>
                  <button
                    onClick={() => handleQtyChange(item.product, item.quantity + 1, item.stock)}
                    disabled={item.quantity >= item.stock}
                    className="px-2.5 py-1.5 text-slate-550 hover:bg-slate-100 dark:hover:bg-slate-700 font-bold transition-all disabled:opacity-50"
                  >
                    +
                  </button>
                </div>

                <div className="text-right w-24">
                  <span className="text-xs text-slate-400 block font-semibold">Subtotal</span>
                  <span className="font-extrabold text-slate-800 dark:text-slate-100 text-sm">
                    ${(item.price * item.quantity).toFixed(2)}
                  </span>
                </div>

              </div>

              {/* Delete item button */}
              <button
                onClick={() => {
                  removeFromCart(item.product);
                  toast.success('Item removed from cart');
                }}
                className="p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-400 hover:text-rose-500 hover:border-rose-100 hover:bg-rose-50 dark:hover:bg-rose-950/20 transition-all active:scale-95"
                aria-label="Remove item"
              >
                <Trash2 size={16} />
              </button>

            </div>
          ))}

          {/* Quick back link */}
          <Link
            to="/catalog"
            className="inline-flex items-center space-x-1 text-sm text-indigo-650 hover:underline font-bold"
          >
            <ArrowLeft size={14} />
            <span>Continue Shopping</span>
          </Link>
        </div>

        {/* Right: Checkout Pricing Card */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-6">
          <h3 className="font-bold text-slate-850 dark:text-slate-100 text-lg">Order Summary</h3>

          <div className="space-y-3.5 text-sm font-semibold text-slate-650 dark:text-slate-400 pb-4 border-b border-slate-200 dark:border-slate-800">
            <div className="flex justify-between">
              <span>Items Total</span>
              <span className="text-slate-800 dark:text-slate-200">${subtotal.toFixed(2)}</span>
            </div>
            
            <div className="flex justify-between">
              <span>Shipping Fee</span>
              {shippingFee === 0 ? (
                <span className="text-emerald-500 font-bold uppercase text-xs">Free Shipping</span>
              ) : (
                <span className="text-slate-800 dark:text-slate-200">${shippingFee.toFixed(2)}</span>
              )}
            </div>

            {shippingFee > 0 && (
              <div className="bg-indigo-50 dark:bg-indigo-950/20 text-indigo-600 dark:text-indigo-400 text-xs p-3 rounded-xl flex items-start space-x-1.5 font-medium border border-indigo-100 dark:border-indigo-950/50">
                <Info size={14} className="mt-0.5 flex-shrink-0" />
                <span>Add ${(99.00 - subtotal).toFixed(2)} more to qualify for complimentary free shipping!</span>
              </div>
            )}
          </div>

          <div className="flex justify-between items-baseline font-black text-slate-900 dark:text-white">
            <span className="text-base">Order Total</span>
            <span className="text-xl md:text-2xl">${total.toFixed(2)}</span>
          </div>

          <button
            onClick={handleCheckoutClick}
            className="w-full bg-indigo-600 hover:bg-indigo-500 active:scale-[0.98] text-white font-bold py-3.5 px-6 rounded-xl flex items-center justify-center space-x-2 shadow-md transition-all shadow-indigo-600/20"
          >
            <span>Proceed to Checkout</span>
            <ArrowRight size={18} />
          </button>
        </div>

      </div>
    </div>
  );
};

export default Cart;
