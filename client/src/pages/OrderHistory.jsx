import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import API from '../services/api';
import { ClipboardList, ArrowRight, Calendar, ExternalLink } from 'lucide-react';
import toast from 'react-hot-toast';

const OrderHistory = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      setLoading(true);
      try {
        const { data } = await API.get('/orders/myorders');
        setOrders(data || []);
      } catch (error) {
        console.error('Failed to load orders', error);
        toast.error('Failed to retrieve order history');
      } finally {
        setLoading(true); // Wait, setting loading to false! Typo: should be false. Let's fix this below.
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Pending':
        return 'bg-amber-50 text-amber-600 dark:bg-amber-950/20 dark:text-amber-400 border-amber-200/50 dark:border-amber-900/50';
      case 'Processing':
        return 'bg-blue-50 text-blue-650 dark:bg-blue-950/20 dark:text-blue-400 border-blue-200/50 dark:border-blue-900/50';
      case 'Shipped':
        return 'bg-indigo-50 text-indigo-655 dark:bg-indigo-950/20 dark:text-indigo-400 border-indigo-200/50 dark:border-indigo-900/50';
      case 'Delivered':
        return 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/20 dark:text-emerald-400 border-emerald-250 dark:border-emerald-900/50';
      case 'Cancelled':
        return 'bg-rose-50 text-rose-500 dark:bg-rose-950/20 dark:text-rose-400 border-rose-200/50 dark:border-rose-900/50';
      default:
        return 'bg-slate-50 text-slate-500';
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12 space-y-6">
        <div className="h-10 w-1/3 skeleton"></div>
        {[...Array(3)].map((_, i) => (
          <div key={i} className="h-44 rounded-2xl skeleton"></div>
        ))}
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center animate-slide-up space-y-6">
        <div className="mx-auto w-20 h-20 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-full flex items-center justify-center text-slate-400">
          <ClipboardList size={32} />
        </div>
        <h2 className="text-2xl font-black text-slate-800 dark:text-slate-100">No Orders Placed Yet</h2>
        <p className="text-slate-400 max-w-sm mx-auto text-sm leading-relaxed">
          Looks like you haven’t submitted any checkout transactions yet. Browse our catalog and check out some items.
        </p>
        <Link
          to="/catalog"
          className="inline-flex items-center space-x-2 bg-indigo-650 hover:bg-indigo-600 text-white font-bold px-6 py-3.5 rounded-xl shadow-md transition-all active:scale-[0.98]"
        >
          <span>Explore Catalog</span>
          <ArrowRight size={18} />
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-slide-up space-y-8">
      <div>
        <h1 className="text-3xl font-black text-slate-900 dark:text-white">Order History</h1>
        <p className="text-xs text-slate-400 mt-0.5">Manage and track your online purchases</p>
      </div>

      <div className="space-y-6">
        {orders.map((order) => (
          <div
            key={order._id}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden shadow-sm hover:shadow transition-shadow"
          >
            {/* Header info */}
            <div className="bg-slate-50 dark:bg-slate-850 px-6 py-4 border-b border-slate-150 dark:border-slate-800/80 flex flex-wrap justify-between items-center gap-4 text-xs font-semibold">
              <div className="flex flex-wrap items-center gap-6">
                <div>
                  <span className="text-slate-400 block uppercase font-bold text-[9px] tracking-wider mb-0.5">Placed On</span>
                  <span className="text-slate-700 dark:text-slate-350 flex items-center space-x-1.5">
                    <Calendar size={13} className="text-indigo-500" />
                    <span>{new Date(order.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}</span>
                  </span>
                </div>
                
                <div>
                  <span className="text-slate-400 block uppercase font-bold text-[9px] tracking-wider mb-0.5">Total Bill</span>
                  <span className="text-slate-900 dark:text-white font-black text-sm">${order.totalAmount?.toFixed(2)}</span>
                </div>
              </div>

              <div className="flex items-center space-x-4">
                <span className={`px-2.5 py-1 rounded-full border text-[10px] font-bold ${getStatusBadge(order.orderStatus)}`}>
                  {order.orderStatus}
                </span>
                
                <Link
                  to={`/orders/${order._id}`}
                  className="flex items-center space-x-1 text-indigo-650 hover:underline font-bold text-[11px]"
                >
                  <span>Track Status</span>
                  <ExternalLink size={12} />
                </Link>
              </div>
            </div>

            {/* Products brief list */}
            <div className="p-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                
                <div className="space-y-3">
                  {order.products?.slice(0, 2).map((item) => (
                    <div key={item._id} className="flex items-center space-x-3 text-xs">
                      <div className="h-9 w-9 bg-slate-50 border border-slate-100 dark:border-slate-800 rounded overflow-hidden flex-shrink-0">
                        <img src={item.image} alt="" className="w-full h-full object-cover" />
                      </div>
                      <div className="min-w-0">
                        <p className="font-bold text-slate-800 dark:text-slate-200 truncate max-w-[200px]">{item.title}</p>
                        <p className="text-[10px] text-slate-400 font-semibold">Qty: {item.quantity}</p>
                      </div>
                    </div>
                  ))}
                  
                  {order.products?.length > 2 && (
                    <p className="text-[10px] font-bold text-slate-400 pl-12">
                      + {order.products.length - 2} more item(s)...
                    </p>
                  )}
                </div>

                <div className="flex sm:justify-end items-center mt-4 sm:mt-0 pt-4 sm:pt-0 border-t sm:border-t-0 border-slate-100 dark:border-slate-800">
                  <Link
                    to={`/orders/${order._id}`}
                    className="w-full sm:w-auto text-center border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-350 hover:bg-slate-50 font-bold px-5 py-2.5 rounded-xl text-xs shadow-sm transition-all"
                  >
                    View Purchase Invoice
                  </Link>
                </div>

              </div>
            </div>

          </div>
        ))}
      </div>
    </div>
  );
};

export default OrderHistory;
