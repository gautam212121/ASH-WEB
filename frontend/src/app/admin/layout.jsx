'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../context/AuthContext';
import LoginPage from '../login/page';
import AdminConsolePinPrompt from '../../components/AdminConsolePinPrompt';
import { API_BASE } from '../../lib/api';

export default function AdminLayout({ children }) {
  const router = useRouter();
  const { user, loading, accessibleModules, can, logout } = useAuth();
  const [pinStatus, setPinStatus] = useState({ memberId: null, unlocked: false, error: '' });
  const consoleMemberId = user?.memberId || user?.id || null;

  const hasAdminConsoleAccess = Boolean(user) && (
    user.isOwner ||
    can('admin_access', 'view') ||
    accessibleModules.includes('admin_access')
  );

  useEffect(() => {
    let active = true;
    if (!consoleMemberId || !hasAdminConsoleAccess) return () => { active = false; };
    fetch(`${API_BASE}/api/auth/admin-console/status`, {
      credentials: 'include',
      cache: 'no-store'
    })
      .then(async response => {
        const result = await response.json().catch(() => ({}));
        if (!response.ok) {
          throw new Error(result.error || `Unable to check Admin Console PIN status (HTTP ${response.status})`);
        }
        return result;
      })
      .then(result => {
        if (active) setPinStatus({
          memberId: consoleMemberId,
          unlocked: Boolean(result.unlocked),
          error: ''
        });
      })
      .catch(error => {
        if (active) setPinStatus({
          memberId: consoleMemberId,
          unlocked: false,
          error: error.message || 'Unable to verify Admin Console access.'
        });
      });

    return () => { active = false; };
  }, [consoleMemberId, hasAdminConsoleAccess]);

  const checkingPin = hasAdminConsoleAccess && pinStatus.memberId !== consoleMemberId;
  const pinUnlocked = pinStatus.memberId === consoleMemberId && pinStatus.unlocked;
  const pinStatusError = pinStatus.memberId === consoleMemberId ? pinStatus.error : '';

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f8fafc] text-slate-600">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-3 border-slate-900 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm font-medium">Checking authentication...</p>
        </div>
      </div>
    );
  }

  // If user is not logged in, render the Login form directly on /admin
  if (!user) {
    return <LoginPage />;
  }

  // If logged in without Admin Console access, restrict /admin view
  if (!hasAdminConsoleAccess) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f8fafc] text-slate-800 p-4">
        <div className="max-w-md w-full bg-white border border-slate-200 rounded-2xl p-6 text-center space-y-4 shadow-sm">
          <div className="w-12 h-12 rounded-xl bg-amber-50 border border-amber-200 text-amber-600 flex items-center justify-center mx-auto text-xl">
            🔒
          </div>
          <h2 className="text-xl font-bold text-slate-900">Admin Console Access Required</h2>
          <p className="text-xs text-slate-500 leading-relaxed">
            You are logged in as <span className="text-slate-900 font-semibold">{user.name}</span> ({user.roleName || 'Team Member'}). Ask your Organization Owner to grant <span className="text-amber-700 font-mono text-[11px] bg-amber-50 px-1.5 py-0.5 rounded">admin_access.view</span> if you need Admin Console access.
          </p>
          <div className="pt-2 flex flex-col gap-2">
            <a
              href="/dashboard"
              className="w-full py-2.5 px-4 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition"
            >
              Go to Team Dashboard
            </a>
            <button
              type="button"
              onClick={logout}
              className="w-full py-2.5 px-4 bg-white hover:bg-red-50 text-red-600 border border-red-200 rounded-xl text-xs font-bold transition"
            >
              Logout &amp; Sign In as Admin
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (checkingPin) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f8fafc] text-slate-600">
        <p className="text-sm font-medium">Checking Admin Console TPIN access...</p>
      </div>
    );
  }

  if (pinStatusError) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f8fafc] p-4 text-slate-800">
        <div className="max-w-md rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm">
          <h2 className="text-lg font-bold text-slate-900">Admin Console unavailable</h2>
          <p role="alert" className="mt-2 text-xs text-red-600">{pinStatusError}</p>
          <div className="mt-4 flex items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-slate-800"
            >
              Try again
            </button>
            <button
              type="button"
              onClick={logout}
              className="rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-xs font-bold text-red-700 hover:bg-red-100"
            >
              Logout
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!pinUnlocked) {
    return (
      <>
        <div className="min-h-screen bg-[#f8fafc]" />
        <AdminConsolePinPrompt
          onSuccess={() => setPinStatus(previous => ({
            ...previous,
            memberId: consoleMemberId,
            unlocked: true,
            error: ''
          }))}
          onCancel={() => router.push('/dashboard')}
          onLogout={logout}
        />
      </>
    );
  }

  return <>{children}</>;
}
