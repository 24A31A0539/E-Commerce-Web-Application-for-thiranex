import React, { useEffect, useState } from 'react';
import API from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Shield, ShieldAlert, Trash2, Calendar, UserCheck } from 'lucide-react';
import toast from 'react-hot-toast';

const AdminUsers = () => {
  const { user: loggedInUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadUsers = async () => {
    setLoading(true);
    try {
      const { data } = await API.get('/admin/users');
      setUsers(data || []);
    } catch (error) {
      console.error('Failed to load users', error);
      toast.error('Failed to retrieve all users list');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const handleToggleRole = async (userId, currentRole) => {
    const nextRole = currentRole === 'admin' ? 'user' : 'admin';
    
    if (userId === loggedInUser._id) {
      toast.error('You cannot change your own admin role');
      return;
    }

    if (!window.confirm(`Are you sure you want to change this user role to ${nextRole}?`)) return;

    try {
      await API.put(`/admin/users/${userId}/role`, { role: nextRole });
      toast.success(`User role upgraded/degraded to ${nextRole}`);
      loadUsers();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Role change failed');
    }
  };

  const handleDeleteUser = async (userId) => {
    if (userId === loggedInUser._id) {
      toast.error('You cannot delete your own admin account');
      return;
    }

    if (!window.confirm('Are you sure you want to permanently delete this user? All their carts will be cleared.')) return;

    try {
      await API.delete(`/admin/users/${userId}`);
      toast.success('User deleted successfully');
      loadUsers();
    } catch (error) {
      toast.error(error.response?.data?.message || 'User deletion failed');
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Title */}
      <div className="pb-4 border-b border-slate-200 dark:border-slate-800">
        <h2 className="text-xl font-bold text-slate-850 dark:text-slate-100">User Configuration ({users.length})</h2>
        <p className="text-xs text-slate-400">Escalate administrative roles and terminate accounts</p>
      </div>

      {/* Table */}
      {loading ? (
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-16 rounded-xl skeleton"></div>
          ))}
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-850 text-slate-455 uppercase font-bold border-b border-slate-100 dark:border-slate-800 text-[10px] tracking-wider">
                  <th className="py-4 px-6">Name & Email</th>
                  <th className="py-4 px-6">Joined Date</th>
                  <th className="py-4 px-6">Role</th>
                  <th className="py-4 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-350">
                {users.map((u) => (
                  <tr key={u._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors">
                    {/* User info */}
                    <td className="py-4 px-6">
                      <div className="flex items-center space-x-3">
                        <div className="h-9 w-9 bg-indigo-50 dark:bg-indigo-950/20 text-indigo-650 dark:text-indigo-400 font-black rounded-xl flex items-center justify-center border border-indigo-100 dark:border-indigo-900/50">
                          {u.name.split(' ').map((n) => n[0]).join('')}
                        </div>
                        <div>
                          <div className="font-bold text-slate-900 dark:text-white flex items-center space-x-1.5">
                            <span>{u.name}</span>
                            {u._id === loggedInUser._id && (
                              <span className="bg-slate-100 dark:bg-slate-800 text-slate-400 text-[8px] font-bold px-1.5 py-0.5 rounded uppercase">
                                You
                              </span>
                            )}
                          </div>
                          <span className="text-[10px] text-slate-400">{u.email}</span>
                        </div>
                      </div>
                    </td>

                    {/* Joined date */}
                    <td className="py-4 px-6">
                      <span className="flex items-center space-x-1.5 text-slate-500 dark:text-slate-400">
                        <Calendar size={13} className="text-slate-400" />
                        <span>{new Date(u.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}</span>
                      </span>
                    </td>

                    {/* Role badge */}
                    <td className="py-4 px-6">
                      {u.role === 'admin' ? (
                        <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded bg-indigo-50 text-indigo-650 dark:bg-indigo-950/20 dark:text-indigo-400 font-bold uppercase text-[9px] border border-indigo-100 dark:border-indigo-900/30">
                          <Shield size={10} />
                          <span>Admin</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded bg-slate-50 text-slate-500 dark:bg-slate-800 dark:text-slate-455 font-bold uppercase text-[9px]">
                          <span>User</span>
                        </span>
                      )}
                    </td>

                    {/* Actions */}
                    <td className="py-4 px-6 text-right">
                      <div className="flex justify-end space-x-2">
                        {u._id !== loggedInUser._id ? (
                          <>
                            <button
                              onClick={() => handleToggleRole(u._id, u.role)}
                              className={`p-1.5 border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 text-[10px] font-bold flex items-center space-x-1 ${
                                u.role === 'admin' ? 'text-rose-500' : 'text-emerald-500'
                              }`}
                              title={u.role === 'admin' ? 'Demote User' : 'Promote User'}
                            >
                              {u.role === 'admin' ? <ShieldAlert size={12} /> : <UserCheck size={12} />}
                              <span>{u.role === 'admin' ? 'Demote' : 'Promote'}</span>
                            </button>
                            <button
                              onClick={() => handleDeleteUser(u._id)}
                              className="p-1.5 border border-slate-200 dark:border-slate-750 rounded-lg hover:bg-rose-50 hover:text-rose-500 dark:hover:bg-rose-950/20 text-slate-400"
                              title="Delete user"
                            >
                              <Trash2 size={12} />
                            </button>
                          </>
                        ) : (
                          <span className="text-[10px] text-slate-400 italic pr-3 font-medium">No actions available</span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

    </div>
  );
};

export default AdminUsers;
