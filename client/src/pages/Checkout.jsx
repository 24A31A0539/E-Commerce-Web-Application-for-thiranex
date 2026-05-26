import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import API from '../services/api';
import { CreditCard, CheckCircle2, ChevronRight, Lock, MapPin, Truck } from 'lucide-react';
import toast from 'react-hot-toast';

const Checkout = () => {
  const { cartItems, getCartTotal, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [step, setStep] = useState(1); // 1 = Shipping, 2 = Payment & Review

  // Shipping Address Form
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [country, setCountry] = useState('United States');

  // Payment Options
  const [paymentMethod, setPaymentMethod] = useState('Card');
  const [processing, setProcessing] = useState(false);

  const subtotal = getCartTotal();
  const shippingFee = subtotal >= 99 ? 0 : 15.00;
  const total = subtotal + shippingFee;

  const handleShippingSubmit = (e) => {
    e.preventDefault();
    if (!address.trim() || !city.trim() || !postalCode.trim() || !country.trim()) {
      toast.error('Please enter a complete shipping address');
      return;
    }
    setStep(2);
  };

  const handlePlaceOrder = async () => {
    if (!user) {
      toast.error('Authentication expired. Please sign in again.');
      navigate('/login');
      return;
    }

    setProcessing(true);
    try {
      const orderData = {
        orderItems: cartItems.map((item) => ({
          product: item.product,
          title: item.title,
          quantity: item.quantity,
          price: item.price,
          image: item.image,
        })),
        shippingAddress: {
          address,
          city,
          postalCode,
          country,
        },
        paymentMethod,
        totalPrice: total,
      };

      const { data } = await API.post('/orders', orderData);
      
      // Complete Order locally
      await clearCart();
      toast.success('Order placed successfully!');
      
      // Navigate to success
      navigate(`/order-success?id=${data._id}`);
    } catch (error) {
      console.error('Checkout error:', error);
      toast.error(error.response?.data?.message || 'Checkout failed. Please try again.');
    } finally {
      setProcessing(false);
    }
  };

  if (cartItems.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center space-y-4">
        <h3 className="text-xl font-bold">Checkout is unavailable</h3>
        <p className="text-slate-400">Your basket is empty. Please add items to begin checking out.</p>
        <button onClick={() => navigate('/catalog')} className="bg-indigo-600 text-white px-6 py-2.5 rounded-xl font-bold">
          View Shop
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-slide-up space-y-8">
      {/* Checkout header progress tracker */}
      <div className="flex flex-col sm:flex-row justify-between items-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl gap-4 shadow-sm">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white">Secured Checkout</h1>
          <p className="text-xs text-slate-400 mt-0.5">Please fulfill shipping and payment parameters</p>
        </div>

        {/* Stepper Steps UI */}
        <div className="flex items-center space-x-2 text-xs font-bold uppercase tracking-wider text-slate-400">
          <span className={`px-3 py-1.5 rounded-full border ${step === 1 ? 'border-indigo-650 bg-indigo-50 text-indigo-650 dark:bg-indigo-950/20' : 'bg-emerald-50 text-emerald-500 border-emerald-250 dark:bg-emerald-950/20'}`}>
            1. Shipping
          </span>
          <ChevronRight size={14} />
          <span className={`px-3 py-1.5 rounded-full border ${step === 2 ? 'border-indigo-650 bg-indigo-50 text-indigo-650 dark:bg-indigo-950/20' : 'border-slate-200 dark:border-slate-800'}`}>
            2. Payment & Place
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* Left main form section */}
        <div className="lg:col-span-2 space-y-6">
          {step === 1 ? (
            /* STEP 1: Shipping Address Form */
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-3xl shadow-sm space-y-6">
              <h2 className="font-bold text-slate-850 dark:text-slate-100 text-lg flex items-center space-x-2 border-b border-slate-100 dark:border-slate-800 pb-3">
                <MapPin size={20} className="text-indigo-500" />
                <span>Shipping Address</span>
              </h2>

              <form onSubmit={handleShippingSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="sm:col-span-2">
                  <label className="text-xs font-bold text-slate-400 block mb-1.5">Street Address</label>
                  <input
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="123 Main St, Apt 4B"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-350 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                    required
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-400 block mb-1.5">City</label>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="San Francisco"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-350 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                    required
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-400 block mb-1.5">Postal Code</label>
                  <input
                    type="text"
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                    placeholder="94103"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-350 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                    required
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="text-xs font-bold text-slate-400 block mb-1.5">Country</label>
                  <select
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-350 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 focus:ring-2 focus:ring-indigo-500 focus:outline-none font-semibold"
                  >
                    <option value="United States">United States</option>
                    <option value="Canada">Canada</option>
                    <option value="United Kingdom">United Kingdom</option>
                    <option value="Germany">Germany</option>
                    <option value="India">India</option>
                  </select>
                </div>

                <div className="sm:col-span-2 pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end">
                  <button
                    type="submit"
                    className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3 px-8 rounded-xl shadow-md transition-all active:scale-[0.98]"
                  >
                    Continue to Payment
                  </button>
                </div>
              </form>
            </div>
          ) : (
            /* STEP 2: Payment Method & Order Validation */
            <div className="space-y-6">
              
              {/* Payment selector */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-3xl shadow-sm space-y-6">
                <h2 className="font-bold text-slate-850 dark:text-slate-100 text-lg flex items-center space-x-2 border-b border-slate-100 dark:border-slate-800 pb-3">
                  <CreditCard size={20} className="text-indigo-500" />
                  <span>Choose Payment Method</span>
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {[
                    { key: 'Card', label: 'Credit/Debit Card', desc: 'Secure card transaction' },
                    { key: 'PayPal', label: 'PayPal Checkout', desc: 'Instant wallet transfer' },
                    { key: 'COD', label: 'Cash on Delivery', desc: 'Pay when package arrives' },
                  ].map((method) => (
                    <label
                      key={method.key}
                      className={`border rounded-2xl p-4 flex flex-col justify-between cursor-pointer transition-all shadow-sm ${
                        paymentMethod === method.key
                          ? 'border-indigo-600 bg-indigo-50/30 dark:bg-indigo-950/20'
                          : 'border-slate-200 dark:border-slate-850 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                      }`}
                    >
                      <div className="flex justify-between items-start">
                        <input
                          type="radio"
                          name="paymentMethod"
                          value={method.key}
                          checked={paymentMethod === method.key}
                          onChange={() => setPaymentMethod(method.key)}
                          className="text-indigo-600 focus:ring-indigo-500"
                        />
                      </div>
                      <div className="mt-4">
                        <span className="text-sm font-bold text-slate-800 dark:text-slate-200 block">{method.label}</span>
                        <span className="text-[10px] text-slate-400 font-semibold">{method.desc}</span>
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              {/* Review details */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-3xl shadow-sm space-y-4">
                <h3 className="font-bold text-slate-800 dark:text-slate-200 text-sm">Delivery Destination Review</h3>
                <div className="text-xs leading-relaxed text-slate-500 dark:text-slate-400 font-semibold space-y-1 bg-slate-50 dark:bg-slate-850 p-4 rounded-xl border border-slate-200/50 dark:border-slate-800/50">
                  <p className="font-bold text-slate-700 dark:text-slate-350">{user?.name}</p>
                  <p>{address}</p>
                  <p>{city}, {postalCode}</p>
                  <p>{country}</p>
                  <button
                    onClick={() => setStep(1)}
                    className="text-indigo-650 hover:underline font-bold mt-2 text-xs block"
                  >
                    Edit Shipping Info
                  </button>
                </div>
              </div>

              {/* Security Banner */}
              <div className="flex items-center space-x-3 p-4 bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-2xl">
                <Lock className="text-indigo-500 flex-shrink-0" size={18} />
                <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                  We run order checks through 256-bit encryption. Real money is not processed during this mock transaction step.
                </span>
              </div>

            </div>
          )}
        </div>

        {/* Right order summary details */}
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-6">
            <h3 className="font-bold text-slate-850 dark:text-slate-100 text-base">Your Checkout Order</h3>

            {/* Cart products minified list */}
            <div className="max-h-60 overflow-y-auto pr-2 divide-y divide-slate-100 dark:divide-slate-800">
              {cartItems.map((item) => (
                <div key={item.product} className="flex justify-between items-center py-3 text-xs">
                  <div className="flex items-center space-x-2.5">
                    <div className="h-10 w-10 bg-slate-50 rounded overflow-hidden flex-shrink-0 border border-slate-100 dark:border-slate-850">
                      <img src={item.image} alt="" className="w-full h-full object-cover" />
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-800 dark:text-slate-200 line-clamp-1">{item.title}</h4>
                      <span className="text-[10px] text-slate-400 font-semibold">Qty: {item.quantity}</span>
                    </div>
                  </div>
                  <span className="font-bold text-slate-700 dark:text-slate-300">
                    ${(item.price * item.quantity).toFixed(2)}
                  </span>
                </div>
              ))}
            </div>

            {/* Calculation summary */}
            <div className="space-y-3.5 text-xs font-semibold text-slate-650 dark:text-slate-450 border-t border-slate-200 dark:border-slate-800 pt-4">
              <div className="flex justify-between">
                <span>Items Subtotal</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Shipping cost</span>
                {shippingFee === 0 ? (
                  <span className="text-emerald-500 font-bold uppercase text-[10px]">Free Shipping</span>
                ) : (
                  <span>${shippingFee.toFixed(2)}</span>
                )}
              </div>
              <div className="flex justify-between items-baseline font-black text-slate-900 dark:text-white pt-2 border-t border-slate-100 dark:border-slate-800">
                <span className="text-sm">Total Due</span>
                <span className="text-lg">${total.toFixed(2)}</span>
              </div>
            </div>

            {step === 2 && (
              <button
                onClick={handlePlaceOrder}
                disabled={processing}
                className="w-full bg-emerald-600 hover:bg-emerald-500 active:scale-[0.98] text-white font-bold py-3 px-6 rounded-xl flex items-center justify-center space-x-2 shadow-md transition-all shadow-emerald-600/10"
              >
                {processing ? (
                  <div className="h-5 w-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <>
                    <CheckCircle2 size={18} />
                    <span>Authorize Mock Payment & Place Order</span>
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
