'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '../../context/AuthContext';
import { Icon } from '../../components/Icons';
import { API_BASE, checkBackendHealth } from '../../lib/api';

export default function LoginPage() {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [backendHealth, setBackendHealth] = useState({ checking: true, ok: true, url: API_BASE });

  useEffect(() => {
    let isMounted = true;
    async function check() {
      const res = await checkBackendHealth();
      if (isMounted) {
        setBackendHealth({ checking: false, ok: res.ok, url: res.url, error: res.error });
      }
    }
    check();
    return () => { isMounted = false; };
  }, []);

  async function handleLogin(e) {
    e.preventDefault();
    if (!email || !password) {
      setError('Please enter your email and password');
      return;
    }
    setError('');
    setLoading(true);

    try {
      await login(email, password);
    } catch (err) {
      setError(err.message || 'Invalid email or password');
    } finally {
      setLoading(false);
    }
  }

  function fillDemo(demoEmail, demoPass) {
    setEmail(demoEmail);
    setPassword(demoPass);
    setError('');
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f8fafc] p-4 text-slate-800 select-none">
      <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl p-8 shadow-sm space-y-6">
        {/* Brand / Logo (Matches Dashboard Header) */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-200 mb-1">
            <Icon name="dashboard" className="w-6 h-6 text-emerald-600" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Sign In to <span className="text-emerald-700">LeadPro CRM</span>
          </h1>
          <p className="text-xs text-slate-500">
            Enter your credentials to access your organization dashboard
          </p>
        </div>

        {/* Backend Connectivity Banner if Offline */}
        {!backendHealth.checking && !backendHealth.ok && (
          <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-xs flex items-start gap-2">
            <span className="text-amber-600 font-bold">⚠️</span>
            <div>
              <p className="font-semibold">Backend Unreachable</p>
              <p className="text-[11px] text-amber-700">
                Cannot reach <code className="bg-amber-100 px-1 py-0.5 rounded">{backendHealth.url}</code>. Please make sure the backend server is running (<code className="bg-amber-100 px-1 py-0.5 rounded">npm start</code> in <code className="bg-amber-100 px-1 py-0.5 rounded">backend/</code>).
              </p>
            </div>
          </div>
        )}

        {/* Error Alert */}
        {error && (
          <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs font-semibold text-center">
            {error}
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Email Address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@leadpro.com"
              className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 border border-slate-300 text-slate-900 text-xs placeholder-slate-400 focus:outline-none focus:border-slate-900 focus:bg-white transition"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                Password
              </label>
              <span className="text-[11px] text-slate-400 hover:text-slate-600 cursor-pointer">
                Forgot?
              </span>
            </div>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 border border-slate-300 text-slate-900 text-xs placeholder-slate-400 focus:outline-none focus:border-slate-900 focus:bg-white transition"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 px-4 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs shadow-sm transition disabled:opacity-50 mt-2"
          >
            {loading ? 'Signing In...' : 'Sign In'}
          </button>
        </form>

        {/* Quick Demo Credentials (Only shown when NEXT_PUBLIC_DEMO_MODE=true) */}
        {process.env.NEXT_PUBLIC_DEMO_MODE === 'true' && (
          <div className="pt-4 border-t border-slate-100 space-y-2">
            <div className="text-[10px] uppercase font-bold text-slate-400 text-center tracking-wider">
              Quick Auto-Fill Demo
            </div>
            <div className="grid grid-cols-2 gap-2 text-[11px]">
              <button
                type="button"
                onClick={() => fillDemo('admin@leadpro.com', 'admin123')}
                className="px-3 py-2 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 text-left transition"
              >
                👑 <strong className="text-slate-900">Admin</strong>
                <div className="text-[9px] text-slate-500 font-mono">admin@leadpro.com</div>
              </button>
              <button
                type="button"
                onClick={() => fillDemo('leadmanager@leadpro.com', 'manager123')}
                className="px-3 py-2 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 text-left transition"
              >
                📊 <strong className="text-slate-900">Team Staff</strong>
                <div className="text-[9px] text-slate-500 font-mono">leadmanager@leadpro.com</div>
              </button>
            </div>
          </div>
        )}

        {/* Register Footer Link */}
        <div className="text-center text-xs text-slate-500 pt-1">
          Don&apos;t have an account?{' '}
          <Link href="/register" className="text-emerald-700 hover:underline font-bold">
            Register
          </Link>
        </div>

        {/* Backend API Connection Status Indicator */}
        <div className="pt-2 border-t border-slate-100 flex items-center justify-center gap-1.5 text-[11px] text-slate-400">
          <span className={`w-2 h-2 rounded-full ${backendHealth.checking ? 'bg-amber-400 animate-pulse' : backendHealth.ok ? 'bg-emerald-500' : 'bg-red-500'}`} />
          <span>API:</span>
          <span className="font-mono text-[10px] text-slate-600">{backendHealth.url}</span>
          <span className={`text-[10px] font-semibold ${backendHealth.ok ? 'text-emerald-600' : 'text-red-600'}`}>
            ({backendHealth.checking ? 'connecting...' : backendHealth.ok ? 'online' : 'offline'})
          </span>
        </div>
      </div>
    </div>
  );
}
