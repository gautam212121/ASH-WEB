'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { apiClient, API_BASE } from '../lib/api';

export default function MetaConnectPanel({
  categories = [],
  teamMembers = [],
  canCreate = true,
  canEdit = true,
  canDelete = true,
  canSync = true,
  onLeadsChanged,
  onNotify
}) {
  const [connections, setConnections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [editingConn, setEditingConn] = useState(null);
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState(null);

  const [form, setForm] = useState({
    name: '',
    categoryId: '',
    defaultSubType: '',
    metaAppId: '',
    metaAppSecret: '',
    pageId: '',
    pageName: '',
    adAccountId: '',
    pixelId: '',
    whatsappPhoneId: '',
    accessToken: '',
    verifyToken: '',
    autoAssignMemberId: '',
    status: 'draft',
    formIds: [],
    fieldMapping: {}
  });

  const [newMapKey, setNewMapKey] = useState('');
  const [newMapTarget, setNewMapTarget] = useState('name');

  const loadConnections = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await apiClient('/api/meta-connections');
      setConnections(res.data || []);
    } catch (err) {
      setError(err.message || 'Failed to load Meta connections');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    apiClient('/api/meta-connections')
      .then(res => {
        if (active) {
          setConnections(res.data || []);
          setError('');
        }
      })
      .catch(err => {
        if (active) setError(err.message || 'Failed to load Meta connections');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, []);

  const webhookUrl = `${API_BASE}/api/webhooks/meta`;

  function openEdit(conn) {
    setIsAddingNew(false);
    setEditingConn(conn);
    setForm({
      name: conn.name || '',
      categoryId: conn.categoryId || '',
      defaultSubType: conn.defaultSubType || '',
      metaAppId: conn.metaAppId || '',
      metaAppSecret: '',
      pageId: conn.pageId || '',
      pageName: conn.pageName || '',
      adAccountId: conn.adAccountId || '',
      pixelId: conn.pixelId || '',
      whatsappPhoneId: conn.whatsappPhoneId || '',
      accessToken: '',
      verifyToken: conn.verifyToken || '',
      autoAssignMemberId: conn.autoAssignMemberId || '',
      status: conn.status || 'draft',
      formIds: Array.isArray(conn.formIds) && conn.formIds.length ? conn.formIds : [{ formId: '', formName: 'Primary Lead Form', subType: '' }],
      fieldMapping: { ...(conn.fieldMapping || {}) }
    });
  }

  function openAddNew() {
    const firstCat = categories[0] || null;
    setIsAddingNew(true);
    setEditingConn({ id: 'new', slotNumber: connections.length + 1 });
    setForm({
      name: `Meta ID #${connections.length + 1}`,
      categoryId: firstCat?.id || '',
      defaultSubType: firstCat?.subTypes?.[0]?.key || '',
      metaAppId: '',
      metaAppSecret: '',
      pageId: '',
      pageName: '',
      adAccountId: '',
      pixelId: '',
      whatsappPhoneId: '',
      accessToken: '',
      verifyToken: '',
      autoAssignMemberId: '',
      status: 'draft',
      formIds: [{ formId: '', formName: 'Lead Form', subType: '' }],
      fieldMapping: { full_name: 'name', phone_number: 'phone', email: 'email' }
    });
  }

  function addFormRow() {
    setForm(prev => ({
      ...prev,
      formIds: [...prev.formIds, { formId: '', formName: `Lead Form #${prev.formIds.length + 1}`, subType: '' }]
    }));
  }

  function updateFormRow(idx, field, val) {
    setForm(prev => ({
      ...prev,
      formIds: prev.formIds.map((row, i) => (i === idx ? { ...row, [field]: val } : row))
    }));
  }

  function removeFormRow(idx) {
    setForm(prev => ({
      ...prev,
      formIds: prev.formIds.filter((_, i) => i !== idx)
    }));
  }

  function addMappingRow() {
    const k = newMapKey.trim().toLowerCase();
    if (!k) return;
    setForm(prev => ({
      ...prev,
      fieldMapping: { ...prev.fieldMapping, [k]: newMapTarget }
    }));
    setNewMapKey('');
  }

  function removeMappingRow(key) {
    setForm(prev => {
      const next = { ...prev.fieldMapping };
      delete next[key];
      return { ...prev, fieldMapping: next };
    });
  }

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    try {
      if (isAddingNew) {
        await apiClient('/api/meta-connections', {
          method: 'POST',
          body: JSON.stringify(form)
        });
        onNotify?.(`Added Meta ID "${form.name}"`);
      } else {
        await apiClient(`/api/meta-connections/${editingConn.id}`, {
          method: 'PATCH',
          body: JSON.stringify(form)
        });
        onNotify?.(`Updated Meta ID "${form.name}"`);
      }
      setEditingConn(null);
      await loadConnections();
    } catch (err) {
      onNotify?.(err.message || 'Failed to save Meta configuration');
    } finally {
      setSaving(false);
    }
  }

  async function handleTest(conn) {
    setBusyId(conn.id);
    try {
      const res = await apiClient(`/api/meta-connections/${conn.id}/test`, { method: 'POST' });
      onNotify?.(res.message || 'Test completed');
      await loadConnections();
    } catch (err) {
      onNotify?.(err.message || 'Test failed');
    } finally {
      setBusyId(null);
    }
  }

  async function handleSimulateLead(conn) {
    setBusyId(conn.id);
    try {
      const res = await apiClient(`/api/meta-connections/${conn.id}/simulate-lead`, {
        method: 'POST',
        body: JSON.stringify({})
      });
      onNotify?.(res.created
        ? `Test Meta lead "${res.leadName}" created in ${conn.categoryName}!`
        : `Duplicate lead skipped (${res.leadName})`);
      await Promise.all([loadConnections(), onLeadsChanged?.()]);
    } catch (err) {
      onNotify?.(err.message || 'Simulation failed');
    } finally {
      setBusyId(null);
    }
  }

  async function handleSyncNow(conn) {
    setBusyId(conn.id);
    try {
      const res = await apiClient(`/api/meta-connections/${conn.id}/sync-now`, { method: 'POST' });
      onNotify?.(`Synced ${res.leadsCreated} new lead(s) out of ${res.leadsReceived}`);
      await Promise.all([loadConnections(), onLeadsChanged?.()]);
    } catch (err) {
      onNotify?.(err.message || 'Sync failed');
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(conn) {
    if (!window.confirm(`Remove "${conn.name}"?`)) return;
    try {
      await apiClient(`/api/meta-connections/${conn.id}`, { method: 'DELETE' });
      onNotify?.(`Removed ${conn.name}`);
      await loadConnections();
    } catch (err) {
      onNotify?.(err.message || 'Failed to remove Meta ID');
    }
  }

  const selectedCategoryObj = categories.find(c => c.id === form.categoryId) || null;
  const availableTargetFields = [
    { value: 'name', label: 'Lead Name' },
    { value: 'phone', label: 'Phone / Mobile' },
    { value: 'email', label: 'Email' },
    { value: 'company', label: 'Company / School' },
    { value: 'subType', label: 'Sub-Type' },
    ...(selectedCategoryObj?.fieldsSchema || []).map(f => ({
      value: `categoryData.${f.key}`,
      label: `Custom: ${f.label}`
    }))
  ];

  return (
    <div className="space-y-5">
      {/* Header + Add More Meta ID */}
      <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-slate-900">Meta Connect Hub ({connections.length})</h2>
          <p className="text-xs text-slate-500">
            Configure Meta Page IDs, Ad Accounts, App IDs, Form IDs & field mappings for your lead categories.
          </p>
        </div>
        {canCreate && (
          <button
            type="button"
            onClick={openAddNew}
            className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs shrink-0"
          >
            + Add Another Meta ID
          </button>
        )}
      </div>

      {/* Live Meta Webhook Endpoint Banner */}
      <div className="rounded-2xl bg-indigo-50/80 border border-indigo-200 p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="space-y-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-indigo-600 animate-pulse" />
            <span className="text-xs font-extrabold uppercase tracking-wider text-indigo-950">
              Live Meta Leadgen Webhook Callback URL
            </span>
          </div>
          <div className="font-mono text-xs bg-white border border-indigo-200 px-3 py-1.5 rounded-lg text-slate-800 break-all">
            {webhookUrl}
          </div>
          <p className="text-[11px] text-indigo-900/80">
            Paste this callback URL in Meta App Dashboard → Webhooks (`leadgen` field) with the Verify Token from any Meta ID card below.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            navigator.clipboard?.writeText(webhookUrl);
            onNotify?.('Meta Webhook URL copied!');
          }}
          className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shrink-0"
        >
          Copy Webhook URL
        </button>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold">
          {error}
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-64 rounded-2xl bg-white border border-slate-200 animate-pulse" />
          ))}
        </div>
      ) : connections.length === 0 ? (
        <div className="rounded-2xl bg-white border border-dashed border-slate-300 p-10 text-center space-y-3">
          <div className="text-sm font-bold text-slate-900">No Meta IDs configured yet</div>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Add a Meta ID connection whenever you want to route Facebook or Instagram Lead Ads into one of your categories.
          </p>
          {canCreate && (
            <button
              type="button"
              onClick={openAddNew}
              className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs"
            >
              + Add First Meta ID
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {connections.map(conn => (
            <div key={conn.id} className="rounded-2xl bg-white border border-slate-200 p-5 shadow-xs flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded bg-slate-900 text-white text-[10px] font-extrabold">
                        ID #{conn.slotNumber}
                      </span>
                      <span
                        className="px-2 py-0.5 rounded text-white text-[10px] font-bold"
                        style={{ backgroundColor: conn.categoryColor || '#64748b' }}
                      >
                        {conn.categoryName}
                      </span>
                    </div>
                    <h3 className="text-sm font-extrabold text-slate-900 mt-1.5 truncate">{conn.name}</h3>
                  </div>

                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border shrink-0 ${
                    conn.status === 'connected'
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : conn.status === 'error'
                        ? 'bg-rose-50 text-rose-700 border-rose-200'
                        : conn.status === 'paused'
                          ? 'bg-slate-100 text-slate-600 border-slate-200'
                          : 'bg-amber-50 text-amber-800 border-amber-200'
                  }`}>
                    {conn.status}
                  </span>
                </div>

                {/* Detailed IDs Summary */}
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1.5 text-[11px]">
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-500">Page ID:</span>
                    <span className="font-mono font-bold text-slate-800 truncate">{conn.pageId || 'Not set'}</span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-500">Meta App ID:</span>
                    <span className="font-mono font-semibold text-slate-800 truncate">{conn.metaAppId || 'Not set'}</span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-500">Ad Account ID:</span>
                    <span className="font-mono font-semibold text-slate-800 truncate">{conn.adAccountId || 'Not set'}</span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-500">Access Token:</span>
                    <span className="font-mono text-slate-700">{conn.hasAccessToken ? conn.accessTokenPreview : 'Not set'}</span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-500">Auto-Assign:</span>
                    <span className="font-semibold text-slate-800 truncate">{conn.autoAssignMemberName || 'Category Default'}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs px-1">
                  <span className="text-slate-500">
                    Forms: <strong className="text-slate-900">{(conn.formIds || []).filter(f => f.formId).length}/{(conn.formIds || []).length}</strong>
                  </span>
                  <span className="text-slate-500">
                    Synced Leads: <strong className="text-emerald-700">{conn.totalLeadsSynced || 0}</strong>
                  </span>
                </div>

                {conn.lastError && (
                  <div className="p-2 rounded-lg bg-rose-50 border border-rose-200 text-[11px] text-rose-700">
                    {conn.lastError}
                  </div>
                )}

                {/* Recent Sync Logs */}
                {Array.isArray(conn.recentLogs) && conn.recentLogs.length > 0 && (
                  <div className="space-y-1">
                    <div className="text-[10px] font-bold text-slate-400 uppercase">Latest Log</div>
                    <div className="text-[11px] p-2 rounded-lg bg-slate-50 border border-slate-100 text-slate-700 truncate" title={conn.recentLogs[0].message}>
                      {conn.recentLogs[0].message}
                    </div>
                  </div>
                )}
              </div>

              <div className="pt-3 border-t border-slate-100 flex flex-wrap gap-1.5">
                {canEdit && (
                  <button
                    type="button"
                    onClick={() => openEdit(conn)}
                    className="flex-1 px-3 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-[11px] font-bold"
                  >
                    Configure Details
                  </button>
                )}
                {canSync && (
                  <>
                    <button
                      type="button"
                      disabled={busyId === conn.id}
                      onClick={() => handleTest(conn)}
                      className="px-2.5 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-[11px] font-bold disabled:opacity-50"
                    >
                      Test
                    </button>
                    <button
                      type="button"
                      disabled={busyId === conn.id}
                      onClick={() => handleSimulateLead(conn)}
                      className="px-2.5 py-2 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-[11px] font-bold disabled:opacity-50"
                      title="Simulate a Meta Lead Ads submission into this category"
                    >
                      Simulate Lead
                    </button>
                    <button
                      type="button"
                      disabled={busyId === conn.id}
                      onClick={() => handleSyncNow(conn)}
                      className="px-2.5 py-2 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-[11px] font-bold disabled:opacity-50"
                    >
                      Sync Now
                    </button>
                  </>
                )}
                {canDelete && (
                  <button
                    type="button"
                    onClick={() => handleDelete(conn)}
                    className="px-2.5 py-2 rounded-lg text-rose-600 hover:bg-rose-50 text-[11px] font-bold"
                  >
                    Remove
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Detailed Configuration Modal */}
      {editingConn && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="w-full max-w-3xl bg-white rounded-2xl p-5 sm:p-6 shadow-2xl space-y-4 my-auto max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  {isAddingNew ? '+ Add New Meta ID Connection' : `Detailed Meta Setup — ${editingConn.name}`}
                </h3>
                <p className="text-xs text-slate-500">Enter Meta App, Page, Ad Account, Lead Form IDs, and Field Mappings</p>
              </div>
              <button type="button" onClick={() => setEditingConn(null)} className="text-slate-400 hover:text-slate-700 font-bold text-lg">×</button>
            </div>

            <form onSubmit={handleSave} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Connection Label *</label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Status</label>
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 font-semibold"
                  >
                    <option value="draft">Draft</option>
                    <option value="connected">Connected</option>
                    <option value="paused">Paused</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Mapped Lead Category *</label>
                  <select
                    value={form.categoryId}
                    onChange={(e) => {
                      const cat = categories.find(c => c.id === e.target.value);
                      setForm({
                        ...form,
                        categoryId: e.target.value,
                        defaultSubType: cat?.subTypes?.[0]?.key || ''
                      });
                    }}
                    className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 font-semibold"
                  >
                    <option value="">Select Category</option>
                    {categories.map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Default Sub-Type</label>
                  <select
                    value={form.defaultSubType}
                    onChange={(e) => setForm({ ...form, defaultSubType: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300"
                  >
                    <option value="">General</option>
                    {(selectedCategoryObj?.subTypes || []).map(st => (
                      <option key={st.key} value={st.key}>{st.label}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Auto-Assign To Employee</label>
                  <select
                    value={form.autoAssignMemberId}
                    onChange={(e) => setForm({ ...form, autoAssignMemberId: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300"
                  >
                    <option value="">Category Default / Owner</option>
                    {teamMembers.map(m => (
                      <option key={m.id} value={m.id}>{m.name} ({m.role})</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Meta Credentials Grid */}
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                <div className="text-[11px] font-extrabold uppercase text-slate-600">Meta IDs & API Credentials</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Facebook Page ID</label>
                    <input
                      type="text"
                      value={form.pageId}
                      onChange={(e) => setForm({ ...form, pageId: e.target.value })}
                      placeholder="e.g. 1045982341223"
                      className="w-full px-3 py-2 rounded-lg bg-white border border-slate-300 font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Page Name</label>
                    <input
                      type="text"
                      value={form.pageName}
                      onChange={(e) => setForm({ ...form, pageName: e.target.value })}
                      placeholder="Enter Facebook Page name"
                      className="w-full px-3 py-2 rounded-lg bg-white border border-slate-300"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Ad Account ID</label>
                    <input
                      type="text"
                      value={form.adAccountId}
                      onChange={(e) => setForm({ ...form, adAccountId: e.target.value })}
                      placeholder="act_123456789"
                      className="w-full px-3 py-2 rounded-lg bg-white border border-slate-300 font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Meta App ID</label>
                    <input
                      type="text"
                      value={form.metaAppId}
                      onChange={(e) => setForm({ ...form, metaAppId: e.target.value })}
                      placeholder="e.g. 98234798234"
                      className="w-full px-3 py-2 rounded-lg bg-white border border-slate-300 font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      Meta App Secret {editingConn.hasAppSecret && '(Leave blank to keep)'}
                    </label>
                    <input
                      type="password"
                      value={form.metaAppSecret}
                      onChange={(e) => setForm({ ...form, metaAppSecret: e.target.value })}
                      placeholder={editingConn.hasAppSecret ? editingConn.appSecretPreview : 'Enter App Secret'}
                      className="w-full px-3 py-2 rounded-lg bg-white border border-slate-300 font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Pixel / Dataset ID (Optional)</label>
                    <input
                      type="text"
                      value={form.pixelId}
                      onChange={(e) => setForm({ ...form, pixelId: e.target.value })}
                      placeholder="e.g. 7456123987"
                      className="w-full px-3 py-2 rounded-lg bg-white border border-slate-300 font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">WhatsApp Phone ID (Optional)</label>
                    <input
                      type="text"
                      value={form.whatsappPhoneId}
                      onChange={(e) => setForm({ ...form, whatsappPhoneId: e.target.value })}
                      placeholder="e.g. 1092837465"
                      className="w-full px-3 py-2 rounded-lg bg-white border border-slate-300 font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Webhook Verify Token</label>
                    <input
                      type="text"
                      value={form.verifyToken}
                      onChange={(e) => setForm({ ...form, verifyToken: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg bg-white border border-slate-300 font-mono"
                    />
                  </div>
                  <div className="sm:col-span-2 lg:col-span-3">
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      Long-Lived Page Access Token {editingConn.hasAccessToken && '(Leave blank to keep existing)'}
                    </label>
                    <input
                      type="password"
                      value={form.accessToken}
                      onChange={(e) => setForm({ ...form, accessToken: e.target.value })}
                      placeholder={editingConn.hasAccessToken ? editingConn.accessTokenPreview : 'EAAB...'}
                      className="w-full px-3 py-2 rounded-lg bg-white border border-slate-300 font-mono"
                    />
                  </div>
                </div>
              </div>

              {/* Multiple Lead Form IDs */}
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-extrabold uppercase text-slate-600">
                    Lead Form IDs (Route multiple forms per Meta ID)
                  </span>
                  <button type="button" onClick={addFormRow} className="px-2.5 py-1 rounded bg-slate-900 text-white text-[11px] font-bold">
                    + Add Form ID
                  </button>
                </div>
                <div className="space-y-2">
                  {form.formIds.map((row, idx) => (
                    <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                      <input
                        type="text"
                        value={row.formId}
                        onChange={(e) => updateFormRow(idx, 'formId', e.target.value)}
                        placeholder="Meta Form ID (e.g. 94857123049)"
                        className="sm:col-span-4 px-2.5 py-1.5 rounded-lg bg-white border border-slate-300 font-mono"
                      />
                      <input
                        type="text"
                        value={row.formName}
                        onChange={(e) => updateFormRow(idx, 'formName', e.target.value)}
                        placeholder="Form Label"
                        className="sm:col-span-4 px-2.5 py-1.5 rounded-lg bg-white border border-slate-300"
                      />
                      <select
                        value={row.subType}
                        onChange={(e) => updateFormRow(idx, 'subType', e.target.value)}
                        className="sm:col-span-3 px-2.5 py-1.5 rounded-lg bg-white border border-slate-300"
                      >
                        <option value="">Default Sub-Type</option>
                        {(selectedCategoryObj?.subTypes || []).map(st => (
                          <option key={st.key} value={st.key}>{st.label}</option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() => removeFormRow(idx)}
                        className="sm:col-span-1 text-rose-600 font-bold text-center"
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Field Mapping Builder */}
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
                <div className="text-[11px] font-extrabold uppercase text-slate-600">
                  Meta Form Field → CRM Field Mapping
                </div>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={newMapKey}
                    onChange={(e) => setNewMapKey(e.target.value)}
                    placeholder="Meta field key (e.g. full_name, phone_number)"
                    className="flex-1 px-3 py-1.5 rounded-lg bg-white border border-slate-300 font-mono"
                  />
                  <select
                    value={newMapTarget}
                    onChange={(e) => setNewMapTarget(e.target.value)}
                    className="flex-1 px-3 py-1.5 rounded-lg bg-white border border-slate-300"
                  >
                    {availableTargetFields.map(tf => (
                      <option key={tf.value} value={tf.value}>{tf.label}</option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={addMappingRow}
                    className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white font-bold"
                  >
                    + Map
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pt-1">
                  {Object.entries(form.fieldMapping || {}).map(([k, v]) => (
                    <div key={k} className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-white border border-slate-200">
                      <span className="truncate">
                        <code className="font-mono text-indigo-700 font-bold">{k}</code> → <span className="text-slate-700">{v}</span>
                      </span>
                      <button type="button" onClick={() => removeMappingRow(k)} className="text-rose-600 font-bold">×</button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button type="button" onClick={() => setEditingConn(null)} className="px-4 py-2 rounded-lg bg-slate-100 text-slate-700 font-semibold">
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="px-5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold disabled:opacity-50">
                  {saving ? 'Saving...' : 'Save Meta Configuration'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
