import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import API from '../services/api';
import OrderTimeline from '../components/OrderTimeline';
import { ArrowLeft, Clock, ShieldCheck, Mail, MapPin, Printer } from 'lucide-react';
import toast from 'react-hot-toast';

const OrderDetails = () => {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrderDetails = async () => {
      setLoading(true);
      try {
        const { data } = await API.get(`/orders/${id}`);
        setOrder(data);
      } catch (error) {
        console.error('Failed to load order details', error);
        toast.error('Failed to load order tracking data');
      } finally {
        setLoading(false);
      }
    };
    fetchOrderDetails();
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12 space-y-8">
        <div className="h-20 rounded-2xl skeleton"></div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2 h-96 rounded-2xl skeleton"></div>
          <div className="h-60 rounded-2xl skeleton"></div>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center space-y-4">
        <h3 className="text-xl font-bold">Order tracking details unavailable</h3>
        <p className="text-slate-400">Please verify your order number and try again.</p>
        <Link to="/orders" className="inline-block bg-indigo-650 text-white px-5 py-2.5 rounded-xl font-bold">
          View My Orders
        </Link>
      </div>
    );
  }

  // Determine status color badge
  const getStatusBadge = (status) => {
    switch (status) {
      case 'Pending':
        return 'bg-amber-50 text-amber-600 dark:bg-amber-950/20 dark:text-amber-400 border-amber-200/50 dark:border-amber-900/50';
      case 'Processing':
        return 'bg-blue-50 text-blue-650 dark:bg-blue-950/20 dark:text-blue-400 border-blue-200/50 dark:border-blue-900/50';
      case 'Shipped':
        return 'bg-indigo-50 text-indigo-650 dark:bg-indigo-950/20 dark:text-indigo-400 border-indigo-200/50 dark:border-indigo-900/50';
      case 'Delivered':
        return 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/20 dark:text-emerald-400 border-emerald-250 dark:border-emerald-900/50';
      case 'Cancelled':
        return 'bg-rose-50 text-rose-500 dark:bg-rose-950/20 dark:text-rose-400 border-rose-200/50 dark:border-rose-900/50';
      default:
        return 'bg-slate-50 text-slate-500';
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-slide-up space-y-8">
      
      {/* Back button and page title */}
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
        <div className="space-y-1">
          <Link to="/orders" className="flex items-center space-x-1 text-xs text-indigo-650 hover:underline font-bold">
            <ArrowLeft size={14} />
            <span>My Orders</span>
          </Link>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <h1 className="text-2xl font-black text-slate-900 dark:text-white">Track Order</h1>
            <span className={`px-3 py-1 text-xs font-bold rounded-full border ${getStatusBadge(order.orderStatus)}`}>
              {order.orderStatus}
            </span>
          </div>
          <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider font-mono">
            ID: {order._id}
          </p>
        </div>

        {/* Print simulation button */}
        <button
          onClick={() => window.print()}
          className="flex items-center justify-center space-x-2 border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 px-4 py-2 rounded-xl text-xs font-bold hover:bg-slate-50 transition-colors shadow-sm self-start sm:self-auto"
        >
          <Printer size={14} />
          <span>Print Receipt</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
        
        {/* Left column: Products and Tracking timeline */}
        <div className="md:col-span-2 space-y-8">
          
          {/* Tracking timeline panel */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-3xl shadow-sm space-y-6">
            <h3 className="font-bold text-slate-800 dark:text-slate-100 text-base pb-3 border-b border-slate-100 dark:border-slate-800 flex items-center space-x-2">
              <Clock size={18} className="text-indigo-500" />
              <span>Shipment Progress</span>
            </h3>
            
            <div className="px-2">
              <OrderTimeline orderStatus={order.orderStatus} statusHistory={order.statusHistory} />
            </div>
          </div>

          {/* Products summary list */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-3xl shadow-sm space-y-4">
            <h3 className="font-bold text-slate-850 dark:text-slate-100 text-base pb-3 border-b border-slate-100 dark:border-slate-800">
              Purchased Items
            </h3>
            
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {order.products?.map((item) => (
                <div key={item._id} className="flex justify-between items-center py-4 text-sm">
                  <div className="flex items-center space-x-4">
                    <div className="h-12 w-12 bg-slate-50 border border-slate-150 dark:border-slate-800 rounded-lg overflow-hidden flex-shrink-0">
                      <img src={item.image} alt="" className="w-full h-full object-cover" />
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-800 dark:text-slate-100 max-w-xs truncate">{item.title}</h4>
                      <span className="text-[10px] text-slate-450 font-bold block">
                        ${item.price.toFixed(2)} &times; {item.quantity}
                      </span>
                    </div>
                  </div>
                  <span className="font-bold text-slate-800 dark:text-slate-200">
                    ${(item.price * item.quantity).toFixed(2)}
                  </span>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Right column: Address & Payment Summary Details */}
        <div className="space-y-6">
          
          {/* Shipping Address detail */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-3xl shadow-sm space-y-4">
            <h3 className="font-bold text-slate-800 dark:text-slate-200 text-sm flex items-center space-x-2">
              <MapPin size={16} className="text-indigo-500" />
              <span>Shipping Address</span>
            </h3>
            
            <div className="text-xs text-slate-500 dark:text-slate-400 font-semibold space-y-1">
              <p className="font-bold text-slate-700 dark:text-slate-350">{order.user?.name}</p>
              <p className="flex items-center space-x-1.5 pt-1">
                <Mail size={12} className="text-slate-400" />
                <span>{order.user?.email}</span>
              </p>
              <div className="border-t border-slate-100 dark:border-slate-850 pt-2 mt-2">
                <p>{order.shippingAddress?.address}</p>
                <p>{order.shippingAddress?.city}, {order.shippingAddress?.postalCode}</p>
                <p>{order.shippingAddress?.country}</p>
              </div>
            </div>
          </div>

          {/* Payment summary details */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-3xl shadow-sm space-y-4">
            <h3 className="font-bold text-slate-800 dark:text-slate-200 text-sm flex items-center space-x-2">
              <ShieldCheck size={16} className="text-indigo-500" />
              <span>Billing Summary</span>
            </h3>
            
            <div className="text-xs text-slate-550 dark:text-slate-400 font-semibold space-y-3">
              <div className="flex justify-between">
                <span>Method</span>
                <span className="font-bold text-slate-700 dark:text-slate-300">{order.paymentMethod}</span>
              </div>
              <div className="flex justify-between">
                <span>Tx Reference</span>
                <span className="font-mono text-slate-700 dark:text-slate-300 truncate max-w-[120px]">{order.paymentResult?.id || 'N/A'}</span>
              </div>

              <div className="border-t border-slate-100 dark:border-slate-850 pt-3 flex justify-between items-baseline font-black text-slate-950 dark:text-white">
                <span className="text-xs">Paid Amount</span>
                <span className="text-base">${order.totalAmount?.toFixed(2)}</span>
              </div>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};

export default OrderDetails;
