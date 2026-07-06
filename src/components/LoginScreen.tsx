import React, { useState } from 'react';
import { LogIn, Store, ShieldCheck } from 'lucide-react';
import { STORE_DETAILS } from '../constants';

interface LoginScreenProps {
  onLoginSuccess: () => void;
  showToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({ onLoginSuccess, showToast }) => {
  const [username, setUsername] = useState('sridhar');
  const [password, setPassword] = useState('sridhar@1975');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (username.trim().toLowerCase() === 'sridhar' && password === 'sridhar@1975') {
      showToast('Welcome back, Sridhar!', 'info');
      onLoginSuccess();
    } else {
      showToast('Invalid User ID or Password. Try sridhar / sridhar@1975', 'error');
    }
  };

  const handleQuickLogin = () => {
    setUsername('sridhar');
    setPassword('sridhar@1975');
    showToast('Welcome back, Sridhar!', 'info');
    onLoginSuccess();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-gradient-to-br from-[#3e1e0a] via-[#5e2f0d] to-[#1e0f05] p-4">
      {/* Decorative ambient lighting */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,rgba(254,242,230,0.1)_0%,transparent_60%)] pointer-events-none" />
      
      <div className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl p-8 border border-amber-900/10 transition-all">
        <div className="text-center mb-6">
          <div className="w-16 h-16 mx-auto mb-3 bg-amber-50 text-[#8B4513] rounded-full flex items-center justify-center border-2 border-[#8B4513]/20 shadow-inner">
            <Store className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-bold text-[#8B4513] tracking-tight">
            {STORE_DETAILS.NAME}
          </h2>
          <p className="text-sm text-gray-500 mt-0.5">
            {STORE_DETAILS.SUBTITLE}
          </p>
          <div className="mt-2 inline-flex items-center gap-1.5 px-3 py-1 bg-amber-50 text-amber-800 rounded-full text-xs font-semibold border border-amber-200">
            <ShieldCheck className="w-3.5 h-3.5" />
            Authorized GST Billing Portal
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
              User ID
            </label>
            <input
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter User ID"
              className="w-full px-3.5 py-2.5 rounded-lg border border-gray-300 focus:border-[#8B4513] focus:ring-2 focus:ring-[#8B4513]/20 outline-none text-sm font-medium transition-all"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter Password"
              className="w-full px-3.5 py-2.5 rounded-lg border border-gray-300 focus:border-[#8B4513] focus:ring-2 focus:ring-[#8B4513]/20 outline-none text-sm font-medium transition-all"
            />
          </div>

          <button
            type="submit"
            className="w-full py-3 bg-[#8B4513] hover:bg-[#5e2f0d] text-white rounded-lg font-bold text-sm transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2 pt-3"
          >
            <LogIn className="w-4 h-4" />
            Login to Dashboard
          </button>
        </form>

        <div className="mt-6 pt-5 border-t border-gray-100 text-center">
          <p className="text-xs text-gray-400 mb-2">
            Demo Credentials: <span className="font-mono text-gray-600">sridhar</span> / <span className="font-mono text-gray-600">sridhar@1975</span>
          </p>
          <button
            type="button"
            onClick={handleQuickLogin}
            className="text-xs font-semibold text-[#8B4513] hover:underline bg-amber-50 hover:bg-amber-100 px-3 py-1.5 rounded border border-amber-200 transition-colors"
          >
            One-Click Quick Login
          </button>
        </div>
      </div>
    </div>
  );
};
