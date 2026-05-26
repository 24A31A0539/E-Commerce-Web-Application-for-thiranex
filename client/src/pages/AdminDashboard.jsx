import React, { useEffect, useState } from 'react';
import API from '../services/api';
import AdminProducts from './AdminProducts';
import AdminOrders from './AdminOrders';
import AdminUsers from './AdminUsers';
import {
  LayoutDashboard,
  Package,
  ClipboardList,
  Users,
  DollarSign,
  TrendingUp,
  Clock,
  ArrowRight,
  ChevronRight,
  Menu,
  X,
} from 'lucide-react';
import toast from 'react-hot-toast';

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('overview'); // overview, products, orders, users
  const [stats, setStats] = useState(null);
  const [recentOrders, setRecentOrders] = useState([]);
  const [salesByCategory, setSalesByCategory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const { data } = await API.get('/orders/stats/dashboard');
      setStats(data.stats);
      setRecentOrders(data.recentOrders || []);
      setSalesByCategory(data.salesByCategory || []);
    } catch (error) {
      console.error('Failed to load dashboard statistics', error);
      toast.error('Failed to load dashboard metrics');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'overview') {
      fetchDashboardData();
    }
  }, [activeTab]);

  const menuItems = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'products', label: 'Products', icon: Package },
    { id: 'orders', label: 'Orders', icon: ClipboardList },
    { id: 'users', label: 'Users', icon: Users },
  ];

  const renderActiveTabContent = () => {
    switch (activeTab) {
      case 'products':
        return <AdminProducts />;
      case 'orders':
        return <AdminOrders />;
      case 'users':
        return <AdminUsers />;
      case 'overview':
      default:
        return renderOverview();
    }
  };

  const renderOverview = () => {
    if (loading) {
      return (
        <div className="space-y-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-28 rounded-2xl skeleton"></div>
            ))}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 h-80 rounded-2xl skeleton"></div>
            <div className="h-80 rounded-2xl skeleton"></div>
          </div>
        </div>
      );
    }

    // Find highest category revenue for charting proportions
    const maxRevenue = salesByCategory.reduce((max, cat) => Math.max(max, cat.revenue), 1);

    return (
      <div className="space-y-8">
        
        {/* KPI Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          
          {/* Revenue */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-sm flex items-center space-x-4">
            <div className="p-3.5 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-450 rounded-xl">
              <DollarSign size={24} />
            </div>
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Net Revenue</span>
              <span className="text-xl font-black text-slate-900 dark:text-white mt-0.5 block">
                ${stats?.totalRevenue?.toFixed(2) || '0.00'}
              </span>
            </div>
          </div>

          {/* Orders */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-sm flex items-center space-x-4">
            <div className="p-3.5 bg-indigo-50 dark:bg-indigo-950/20 text-indigo-650 dark:text-indigo-400 rounded-xl">
              <ClipboardList size={24} />
            </div>
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Total Sales</span>
              <span className="text-xl font-black text-slate-900 dark:text-white mt-0.5 block">
                {stats?.totalOrders || 0}
              </span>
            </div>
          </div>

          {/* Products */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-sm flex items-center space-x-4">
            <div className="p-3.5 bg-sky-50 dark:bg-sky-950/20 text-sky-600 dark:text-sky-450 rounded-xl">
              <Package size={24} />
            </div>
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Products List</span>
              <span className="text-xl font-black text-slate-900 dark:text-white mt-0.5 block">
                {stats?.totalProducts || 0}
              </span>
            </div>
          </div>

          {/* Users */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-sm flex items-center space-x-4">
            <div className="p-3.5 bg-amber-50 dark:bg-amber-950/20 text-amber-650 dark:text-amber-450 rounded-xl">
              <Users size={24} />
            </div>
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Total Clients</span>
              <span className="text-xl font-black text-slate-900 dark:text-white mt-0.5 block">
                {stats?.totalUsers || 0}
              </span>
            </div>
          </div>

        </div>

        {/* Dashboard visuals details */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Recent Orders table */}
          <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-4">
            <div className="flex justify-between items-center pb-2 border-b border-slate-100 dark:border-slate-800">
              <h3 className="font-bold text-slate-800 dark:text-slate-200 text-sm flex items-center space-x-1.5">
                <Clock size={16} className="text-indigo-500" />
                <span>Recent Checkout Activities</span>
              </h3>
              <button
                onClick={() => setActiveTab('orders')}
                className="text-xs font-bold text-indigo-650 hover:underline flex items-center space-x-0.5"
              >
                <span>View All</span>
                <ChevronRight size={14} />
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-[11px] font-semibold text-slate-650 dark:text-slate-400">
                <thead>
                  <tr className="text-slate-400 border-b border-slate-100 dark:border-slate-800 uppercase font-bold text-[9px] tracking-wider">
                    <th className="py-2.5">ID</th>
                    <th className="py-2.5">Customer</th>
                    <th className="py-2.5">Total</th>
                    <th className="py-2.5">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {recentOrders.map((order) => (
                    <tr key={order._id}>
                      <td className="py-3 font-mono font-bold text-indigo-600 dark:text-indigo-400">
                        #{order._id.substring(18).toUpperCase()}
                      </td>
                      <td className="py-3 font-bold text-slate-850 dark:text-slate-200">{order.user?.name || 'Deleted'}</td>
                      <td className="py-3 font-black text-slate-900 dark:text-white">${order.totalAmount?.toFixed(2)}</td>
                      <td className="py-3">
                        <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                          order.orderStatus === 'Delivered'
                            ? 'bg-emerald-50 text-emerald-650 dark:bg-emerald-950/20'
                            : order.orderStatus === 'Cancelled'
                            ? 'bg-rose-50 text-rose-500 dark:bg-rose-950/20'
                            : 'bg-amber-50 text-amber-600 dark:bg-amber-950/20'
                        }`}>
                          {order.orderStatus}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Revenue by category (CSS chart mockup) */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-4">
            <h3 className="font-bold text-slate-800 dark:text-slate-200 text-sm flex items-center space-x-1.5 pb-2 border-b border-slate-100 dark:border-slate-800">
              <TrendingUp size={16} className="text-indigo-500" />
              <span>Sales by Category</span>
            </h3>

            {salesByCategory.length === 0 ? (
              <div className="text-center py-12 text-slate-400 text-xs font-semibold">
                No revenue records captured.
              </div>
            ) : (
              <div className="space-y-4 pt-2">
                {salesByCategory.map((cat) => {
                  const percent = Math.max(Math.round((cat.revenue / maxRevenue) * 100), 8);
                  return (
                    <div key={cat._id} className="space-y-1.5">
                      <div className="flex justify-between items-baseline text-xs font-bold">
                        <span className="text-slate-800 dark:text-slate-350">{cat._id}</span>
                        <span className="text-slate-950 dark:text-white">${cat.revenue?.toFixed(2)}</span>
                      </div>
                      
                      {/* CSS progress bar */}
                      <div className="h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                        <div
                          style={{ width: `${percent}%` }}
                          className="h-full bg-gradient-to-r from-indigo-500 to-violet-650 rounded-full transition-all duration-500"
                        ></div>
                      </div>
                      <span className="text-[9px] text-slate-400 block font-semibold">{cat.itemsSold} item(s) sold</span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

        </div>

      </div>
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-slide-up flex flex-col md:flex-row gap-8 min-h-[70vh]">
      
      {/* Mobile Sidebar Toggle bar */}
      <div className="md:hidden flex justify-between items-center p-4 bg-white dark:bg-slate-900 border border-slate-250 dark:border-slate-800 rounded-2xl shadow-sm">
        <span className="font-bold text-slate-850 dark:text-slate-205">Dashboard Menu</span>
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="p-2 text-slate-500 hover:text-slate-700 bg-slate-50 dark:bg-slate-800 border rounded-xl"
        >
          {sidebarOpen ? <X size={18} /> : <Menu size={18} />}
        </button>
      </div>

      {/* Admin Sidebar Navigation Panel - Desktop */}
      <aside className="hidden md:block w-56 flex-shrink-0 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-4 h-fit shadow-sm sticky top-24">
        <ul className="space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <li key={item.id}>
                <button
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center space-x-2.5 px-4 py-3 rounded-2xl text-xs font-bold transition-all ${
                    active
                      ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/10'
                      : 'text-slate-550 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/40'
                  }`}
                >
                  <Icon size={16} />
                  <span>{item.label}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </aside>

      {/* Admin Sidebar Navigation Drawer - Mobile */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs" onClick={() => setSidebarOpen(false)}></div>
          
          <aside className="relative z-10 w-64 bg-white dark:bg-slate-950 p-6 flex flex-col shadow-2xl h-full">
            <div className="flex justify-between items-center mb-8 pb-4 border-b">
              <span className="font-extrabold text-indigo-650">Admin Panel</span>
              <button onClick={() => setSidebarOpen(false)}>
                <X size={20} className="text-slate-400" />
              </button>
            </div>

            <ul className="space-y-2">
              {menuItems.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <li key={item.id}>
                    <button
                      onClick={() => {
                        setActiveTab(item.id);
                        setSidebarOpen(false);
                      }}
                      className={`w-full flex items-center space-x-2.5 px-4 py-3 rounded-2xl text-xs font-bold transition-all ${
                        active
                          ? 'bg-indigo-600 text-white shadow'
                          : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-850'
                      }`}
                    >
                      <Icon size={16} />
                      <span>{item.label}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </aside>
        </div>
      )}

      {/* Main Panel Content Feed */}
      <section className="flex-1 min-w-0 bg-slate-100/30 dark:bg-slate-900/20 md:border-l md:border-slate-200/50 md:dark:border-slate-800/50 md:pl-8">
        {renderActiveTabContent()}
      </section>

    </div>
  );
};

export default AdminDashboard;
