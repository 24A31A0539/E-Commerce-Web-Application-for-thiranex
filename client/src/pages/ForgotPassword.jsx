import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { KeyRound, Mail, ArrowLeft, CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';

const ForgotPassword = () => {
  const { forgotPassword, loading } = useAuth();
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [msg, setMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim()) {
      toast.error('Please enter your email address');
      return;
    }

    const result = await forgotPassword(email.trim());
    if (result.success) {
      setSubmitted(true);
      setMsg(result.message);
      toast.success('Simulation recovery link triggered!');
    } else {
      toast.error(result.error);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16 animate-slide-up">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 shadow-md space-y-6">
        
        {/* State 1: Submitted Success */}
        {submitted ? (
          <div className="text-center space-y-4 py-4 animate-fade-in">
            <div className="h-16 w-16 rounded-full bg-emerald-50 dark:bg-emerald-950/30 text-emerald-500 flex items-center justify-center mx-auto border border-emerald-100 dark:border-emerald-900/50">
              <CheckCircle2 size={36} />
            </div>
            <div className="space-y-1">
              <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">Recovery Triggered</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {msg}
              </p>
            </div>
            <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
              <Link
                to="/login"
                className="w-full bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-950 font-bold py-3 rounded-xl text-sm transition-all flex items-center justify-center space-x-2"
              >
                <ArrowLeft size={16} />
                <span>Return to Sign In</span>
              </Link>
            </div>
          </div>
        ) : (
          /* State 2: Input Email Form */
          <>
            <div className="text-center space-y-2">
              <div className="h-12 w-12 rounded-2xl bg-indigo-50 dark:bg-indigo-950/20 text-indigo-600 flex items-center justify-center mx-auto border border-indigo-100 dark:border-indigo-950/50">
                <KeyRound size={24} />
              </div>
              <h1 className="text-2xl font-black text-slate-900 dark:text-white pt-2">Recover Password</h1>
              <p className="text-xs text-slate-400">We will verify your email and trigger simulated reset links</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-400 block mb-1.5">Registered Email</label>
                <div className="relative">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-350 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    required
                  />
                  <Mail size={16} className="absolute left-3 top-3.5 text-slate-400" />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-indigo-650 hover:bg-indigo-600 text-white font-bold py-3.5 rounded-xl text-sm transition-all shadow-md flex items-center justify-center"
              >
                {loading ? (
                  <div className="h-5 w-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  'Send Reset Instructions'
                )}
              </button>
            </form>

            <div className="pt-2 text-center">
              <Link
                to="/login"
                className="inline-flex items-center space-x-1 text-xs text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400 font-bold"
              >
                <ArrowLeft size={12} />
                <span>Back to Sign In</span>
              </Link>
            </div>
          </>
        )}

      </div>
    </div>
  );
};

export default ForgotPassword;
