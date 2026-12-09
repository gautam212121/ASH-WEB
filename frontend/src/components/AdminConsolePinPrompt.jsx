'use client';

import React, { useRef, useState } from 'react';
import { API_BASE } from '../lib/api';

export default function AdminConsolePinPrompt({ onSuccess, onCancel, onLogout }) {
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const inputRef = useRef(null);

  async function verifyPin(value) {
    setError('');
    setSubmitting(true);

    try {
      const response = await fetch(`${API_BASE}/api/auth/admin-console/unlock`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin: value })
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(result.error || `PIN verification failed (HTTP ${response.status})`);
      }

      setPin('');
      onSuccess();
    } catch (requestError) {
      setError(requestError.message || 'Unable to verify PIN. Please try again.');
      setPin('');
      requestAnimationFrame(() => inputRef.current?.focus());
    } finally {
      setSubmitting(false);
    }
  }

  function handlePinChange(event) {
    const value = event.target.value.replace(/\D/g, '').slice(0, 4);
    setPin(value);
    setError('');
    if (value.length === 4 && !submitting) verifyPin(value);
  }

  function handleFormSubmit(event) {
    event.preventDefault();
    if (pin.length === 4 && !submitting) {
      verifyPin(pin);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-[1px] p-4">
      <div className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
        <div className="mb-5 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 border border-emerald-200 text-xl">
            🛡️
          </div>
          <h2 className="text-lg font-bold text-slate-900">Admin Console Login</h2>
          <p className="mt-1 text-xs text-slate-500">Enter your 4-digit TPIN to unlock the Admin Console.</p>
        </div>

        {error && (
          <p role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
            {error}
          </p>
        )}

        <form onSubmit={handleFormSubmit} className="space-y-3">
          <label htmlFor="admin-console-pin" className="block text-xs font-bold uppercase tracking-wide text-slate-600">
            Enter 4-digit TPIN
          </label>
          <input
            ref={inputRef}
            id="admin-console-pin"
            type="password"
            inputMode="numeric"
            autoComplete="one-time-code"
            pattern="[0-9]{4}"
            maxLength={4}
            required
            autoFocus
            value={pin}
            onChange={handlePinChange}
            disabled={submitting}
            placeholder="••••"
            className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3.5 py-3 text-center text-lg font-bold tracking-[0.4em] text-slate-900 outline-none focus:border-slate-900 focus:bg-white"
          />
          <button
            type="submit"
            disabled={submitting || pin.length !== 4}
            className="w-full rounded-lg bg-slate-900 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-slate-800 disabled:bg-slate-200 disabled:text-slate-400"
          >
            {submitting ? 'Verifying TPIN...' : 'Verify TPIN & Enter Console'}
          </button>
        </form>

        {(onCancel || onLogout) && (
          <div className="mt-3 flex items-center gap-2">
            {onCancel && (
              <button
                type="button"
                onClick={onCancel}
                className="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 hover:text-slate-900"
              >
                Cancel
              </button>
            )}
            {onLogout && (
              <button
                type="button"
                onClick={onLogout}
                className="flex-1 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 transition hover:bg-red-100"
              >
                Logout
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
