'use client';

import React from 'react';
import { useAuth } from '../../context/AuthContext';
import LoginPage from '../login/page';

export default function DashboardLayout({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-900 text-slate-300">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-3 border-emerald-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm font-medium">Checking authentication...</p>
        </div>
      </div>
    );
  }

  // If user is not logged in, render the Login form directly on /dashboard
  if (!user) {
    return <LoginPage />;
  }

  return <>{children}</>;
}
