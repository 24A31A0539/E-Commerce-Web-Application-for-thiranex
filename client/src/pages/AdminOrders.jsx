import React, { useEffect, useState } from 'react';
import API from '../services/api';
import { Eye, Trash2, X, ClipboardList, Package } from 'lucide-react';
import toast from 'react-hot-toast';

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  // Inspector Modal States
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  
  // Status update states
  const [newStatus, setNewStatus] = useState('');
  const [updateNote, setUpdateNote] = useState('');
  const [savingStatus, setSavingStatus] = useState(false);

  const loadOrders = async () => {
    setLoading(true);
    try {
      const { data } = await API.get('/orders');
      setOrders(data || []);
    } catch (error) {
      console.error('Failed to load orders', error);
      toast.error('Failed to retrieve all orders list');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const openInspector = (order) => {
    setSelectedOrder(order);
    setNewStatus(order.orderStatus);
    setUpdateNote('');
    setModalOpen(true);
  };

  const handleUpdateStatus = async (e) => {
    e.preventDefault();
    if (!selectedOrder) return;

    setSavingStatus(true);
    try {
      const { data } = await API.put(`/orders/${selectedOrder._id}/status`, {
        status: newStatus,
        note: updateNote.trim() || undefined,
      });
      
      toast.success(`Order status updated to ${newStatus}!`);
      setModalOpen(false);
      loadOrders();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Status change failed');
    } finally {
      setSavingStatus(false);
    }
  };

  const handleDeleteOrder = async (id) => {
    if (!window.confirm('Are you sure you want to delete this order?')) return;
    try {
      await API.delete(`/orders/${id}`);
      toast.success('Order deleted successfully');
      setModalOpen(false);
      loadOrders();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Deletion failed');
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Pending':
        return 'bg-amber-50 text-amber-600 dark:bg-amber-950/20 dark:text-amber-400 border-amber-250/50 dark:border-amber-900/50';
      case 'Processing':
        return 'bg-blue-50 text-blue-650 dark:bg-blue-950/20 dark:text-blue-400 border-blue-200/50 dark:border-blue-900/50';
      case 'Shipped':
        return 'bg-indigo-50 text-indigo-650 dark:bg-indigo-950/20 dark:text-indigo-400 border-indigo-200/50 dark:border-indigo-900/50';
      case 'Delivered':
        return 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/20 dark:text-emerald-400 border-emerald-250 dark:border-emerald-900/50';
      case 'Cancelled':
        return 'bg-rose-50 text-rose-500 dark:bg-rose-950/20 dark:text-rose-400 border-rose-250/50 dark:border-rose-900/50';
      default:
        return 'bg-slate-50 text-slate-500';
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Title */}
      <div className="pb-4 border-b border-slate-200 dark:border-slate-800">
        <h2 className="text-xl font-bold text-slate-850 dark:text-slate-100">Orders Management ({orders.length})</h2>
        <p className="text-xs text-slate-400">Track shipments, adjust statuses, and delete records</p>
      </div>

      {/* Main orders table */}
      {loading ? (
        <div className="space-y-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-16 rounded-xl skeleton"></div>
          ))}
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-850 text-slate-455 uppercase font-bold border-b border-slate-100 dark:border-slate-800 text-[10px] tracking-wider">
                  <th className="py-4 px-6">Order ID</th>
                  <th className="py-4 px-6">Customer</th>
                  <th className="py-4 px-6">Date</th>
                  <th className="py-4 px-6">Total Total</th>
                  <th className="py-4 px-6">Status</th>
                  <th className="py-4 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-350">
                {orders.map((o) => (
                  <tr key={o._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors">
                    {/* ID */}
                    <td className="py-4 px-6 font-mono font-bold text-indigo-650 dark:text-indigo-400">
                      #{o._id.substring(18).toUpperCase()}
                    </td>

                    {/* Customer */}
                    <td className="py-4 px-6">
                      <div className="font-bold text-slate-900 dark:text-white">{o.user?.name || 'Deleted Account'}</div>
                      <span className="text-[10px] text-slate-400">{o.shippingAddress?.city}, {o.shippingAddress?.country}</span>
                    </td>

                    {/* Date */}
                    <td className="py-4 px-6">
                      {new Date(o.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                    </td>

                    {/* Amount */}
                    <td className="py-4 px-6 font-black text-slate-900 dark:text-white">
                      ${o.totalAmount?.toFixed(2)}
                    </td>

                    {/* Status */}
                    <td className="py-4 px-6">
                      <span className={`px-2.5 py-0.5 rounded-full border text-[9px] font-bold ${getStatusBadge(o.orderStatus)}`}>
                        {o.orderStatus}
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="py-4 px-6 text-right">
                      <div className="flex justify-end space-x-2">
                        <button
                          onClick={() => openInspector(o)}
                          className="p-1.5 border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-indigo-500 font-bold text-[10px] flex items-center space-x-1"
                        >
                          <Eye size={12} />
                          <span>Inspect</span>
                        </button>
                        <button
                          onClick={() => handleDeleteOrder(o._id)}
                          className="p-1.5 border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-rose-50 hover:text-rose-500 dark:hover:bg-rose-950/20 text-slate-400"
                        >
                          <Trash2 size={12} />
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

      {/* Inspector Modal */}
      {modalOpen && selectedOrder && (
        <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4">
          {/* Overlay */}
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setModalOpen(false)}></div>

          {/* Modal Container */}
          <div className="relative bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl w-full max-w-2xl p-6 shadow-2xl space-y-6 animate-fade-in text-slate-800 dark:text-slate-100 max-h-[90vh] overflow-y-auto">
            
            <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-3">
              <div>
                <h3 className="font-bold text-lg">Order Details Inspector</h3>
                <span className="text-[10px] text-slate-400 font-mono">ID: {selectedOrder._id}</span>
              </div>
              <button onClick={() => setModalOpen(false)} className="text-slate-450 hover:text-slate-655">
                <X size={20} />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Product items lists */}
              <div className="space-y-4">
                <h4 className="font-bold text-xs uppercase tracking-wider text-slate-400 flex items-center space-x-1">
                  <Package size={14} className="text-indigo-500" />
                  <span>Purchased Items</span>
                </h4>
                
                <div className="space-y-3 max-h-56 overflow-y-auto pr-2 divide-y divide-slate-100 dark:divide-slate-800">
                  {selectedOrder.products?.map((p) => (
                    <div key={p._id} className="flex justify-between items-center py-2 text-xs font-semibold">
                      <div className="flex items-center space-x-2">
                        <div className="h-9 w-9 bg-slate-50 border border-slate-100 dark:border-slate-850 rounded overflow-hidden flex-shrink-0">
                          <img src={p.image} alt="" className="w-full h-full object-cover" />
                        </div>
                        <div>
                          <p className="font-bold text-slate-800 dark:text-slate-200 line-clamp-1 max-w-[120px]">{p.title}</p>
                          <span className="text-[10px] text-slate-400 block">${p.price.toFixed(2)} &times; {p.quantity}</span>
                        </div>
                      </div>
                      <span className="font-bold text-slate-700 dark:text-slate-350">
                        ${(p.price * p.quantity).toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Summarized totals */}
                <div className="bg-slate-50 dark:bg-slate-850 p-4 border border-slate-200/50 dark:border-slate-800 rounded-2xl text-xs space-y-1.5 font-semibold text-slate-550 dark:text-slate-400">
                  <div className="flex justify-between">
                    <span>Shipping address</span>
                    <span className="text-slate-750 dark:text-slate-350">
                      {selectedOrder.shippingAddress?.address}, {selectedOrder.shippingAddress?.city}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Payment mode</span>
                    <span className="text-slate-750 dark:text-slate-350">{selectedOrder.paymentMethod}</span>
                  </div>
                  <div className="flex justify-between text-slate-900 dark:text-white font-black border-t border-slate-200 dark:border-slate-750 pt-2 mt-2">
                    <span>Total Bill</span>
                    <span>${selectedOrder.totalAmount?.toFixed(2)}</span>
                  </div>
                </div>
              </div>

              {/* Status Update Form */}
              <div className="bg-slate-50 dark:bg-slate-850 p-5 rounded-3xl border border-slate-250/50 dark:border-slate-800 h-fit space-y-4">
                <h4 className="font-bold text-xs uppercase tracking-wider text-slate-400 flex items-center space-x-1">
                  <ClipboardList size={14} className="text-indigo-500" />
                  <span>Update Order Status</span>
                </h4>

                <form onSubmit={handleUpdateStatus} className="space-y-4 text-xs font-semibold">
                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Status Code</label>
                    <select
                      value={newStatus}
                      onChange={(e) => setNewStatus(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 focus:outline-none"
                    >
                      <option value="Pending">Pending</option>
                      <option value="Processing">Processing</option>
                      <option value="Shipped">Shipped</option>
                      <option value="Delivered">Delivered</option>
                      <option value="Cancelled">Cancelled</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Status Note (Optional)</label>
                    <textarea
                      rows="3"
                      value={updateNote}
                      onChange={(e) => setUpdateNote(e.target.value)}
                      placeholder="e.g. Package dispatched via FedEx"
                      className="w-full p-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 focus:outline-none"
                    />
                  </div>

                  <div className="pt-2 border-t border-slate-200 dark:border-slate-750 flex space-x-2">
                    <button
                      type="button"
                      onClick={() => handleDeleteOrder(selectedOrder._id)}
                      className="w-1/3 py-2 border border-rose-300 hover:bg-rose-50 text-rose-500 font-bold rounded-xl active:scale-95 transition-all"
                    >
                      Delete
                    </button>
                    <button
                      type="submit"
                      disabled={savingStatus}
                      className="w-2/3 py-2 bg-indigo-650 hover:bg-indigo-600 text-white font-bold rounded-xl shadow-sm flex items-center justify-center"
                    >
                      {savingStatus ? (
                        <div className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      ) : (
                        'Save Updates'
                      )}
                    </button>
                  </div>
                </form>
              </div>

            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default AdminOrders;
