import React from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Check, ClipboardList, ShoppingBag } from 'lucide-react';

const OrderSuccess = () => {
  const [searchParams] = useSearchParams();
  const orderId = searchParams.get('id');

  return (
    <div className="max-w-md mx-auto px-4 py-16 text-center animate-slide-up space-y-8">
      
      {/* Visual Success Indicator */}
      <div className="relative mx-auto w-24 h-24 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-500 rounded-full flex items-center justify-center border border-emerald-100 dark:border-emerald-900/50 shadow-md">
        <div className="absolute inset-0 bg-emerald-500 rounded-full animate-ping opacity-15"></div>
        <Check size={48} className="stroke-[3]" />
      </div>

      <div className="space-y-3">
        <h1 className="text-3xl font-black text-slate-900 dark:text-white leading-none">Order Confirmed!</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
          Thank you for your purchase. Your transaction was authenticated, and your order has been registered in our system.
        </p>
      </div>

      {orderId && (
        <div className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 space-y-1 shadow-inner">
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Order ID</span>
          <span className="font-mono text-sm font-black text-slate-800 dark:text-slate-200">{orderId}</span>
        </div>
      )}

      <div className="flex flex-col space-y-3">
        <Link
          to={orderId ? `/orders/${orderId}` : '/orders'}
          className="w-full bg-indigo-650 hover:bg-indigo-600 text-white font-bold py-3.5 rounded-xl shadow-md transition-all active:scale-[0.98] flex items-center justify-center space-x-2 text-sm"
        >
          <ClipboardList size={16} />
          <span>Track Order Status</span>
        </Link>
        <Link
          to="/catalog"
          className="w-full border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-350 hover:bg-slate-50 dark:hover:bg-slate-850 font-bold py-3.5 rounded-xl transition-all active:scale-[0.98] flex items-center justify-center space-x-2 text-sm"
        >
          <ShoppingBag size={16} />
          <span>Continue Shopping</span>
        </Link>
      </div>

    </div>
  );
};

export default OrderSuccess;
