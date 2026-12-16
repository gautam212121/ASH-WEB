'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { apiClient } from '../lib/api';

const PRESET_COLORS = ['#2563eb', '#7c3aed', '#059669', '#d97706', '#e11d48', '#0891b2', '#4f46e5', '#111827'];

export default function LeadCategoriesPanel({
  categories = [],
  teamMembers = [],
  canCreate = true,
  canEdit = true,
  canDelete = true,
  onReloadCategories,
  onCategoriesChange,
  onOpenCategoryLeads,
  onNotify
}) {
  const [localCategories, setLocalCategories] = useState(categories);
  const [hasLoaded, setHasLoaded] = useState(false);
  const [loading, setLoading] = useState(categories.length === 0);
  const [loadError, setLoadError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const fetchLatestCategories = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    try {
      const res = await apiClient('/api/lead-categories?includeInactive=true&allForAdmin=true');
      const list = Array.isArray(res.data) ? res.data : [];
      setLocalCategories(list);
      setHasLoaded(true);
      onCategoriesChange?.(list.filter(c => c.isActive));
    } catch (err) {
      setLoadError(err.message || 'Failed to load lead categories');
    } finally {
      setLoading(false);
    }
  }, [onCategoriesChange]);

  useEffect(() => {
    let active = true;
    apiClient('/api/lead-categories?includeInactive=true&allForAdmin=true')
      .then(res => {
        if (!active) return;
        const list = Array.isArray(res.data) ? res.data : [];
        setLocalCategories(list);
        setHasLoaded(true);
        setLoadError('');
        onCategoriesChange?.(list.filter(c => c.isActive));
      })
      .catch(err => {
        if (active) setLoadError(err.message || 'Failed to load lead categories');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [onCategoriesChange]);

  const displayedCategories = hasLoaded ? localCategories : categories;

  const [form, setForm] = useState({
    name: '',
    description: '',
    color: '#059669',
    defaultAssigneeId: '',
    subTypes: [],
    fieldsSchema: []
  });

  const [newSubLabel, setNewSubLabel] = useState('');
  const [newField, setNewField] = useState({
    label: '',
    type: 'text',
    optionsText: '',
    required: false,
    appliesToSubType: ''
  });

  function openCreateModal() {
    setEditingId(null);
    setError('');
    setForm({
      name: '',
      description: '',
      color: '#0f766e',
      defaultAssigneeId: '',
      subTypes: [],
      fieldsSchema: []
    });
    setNewSubLabel('');
    setNewField({ label: '', type: 'text', optionsText: '', required: false, appliesToSubType: '' });
    setShowModal(true);
  }

  function openEditModal(cat) {
    setEditingId(cat.id);
    setError('');
    setForm({
      name: cat.name || '',
      description: cat.description || '',
      color: cat.color || '#059669',
      defaultAssigneeId: cat.defaultAssigneeId || '',
      subTypes: Array.isArray(cat.subTypes) ? [...cat.subTypes] : [],
      fieldsSchema: Array.isArray(cat.fieldsSchema) ? [...cat.fieldsSchema] : []
    });
    setNewSubLabel('');
    setNewField({ label: '', type: 'text', optionsText: '', required: false, appliesToSubType: '' });
    setShowModal(true);
  }

  function addSubType() {
    const label = newSubLabel.trim();
    if (!label) return;
    const key = label.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '');
    if (form.subTypes.some(s => s.key === key)) return;
    setForm(prev => ({
      ...prev,
      subTypes: [...prev.subTypes, { key, label }]
    }));
    setNewSubLabel('');
  }

  function removeSubType(key) {
    setForm(prev => ({
      ...prev,
      subTypes: prev.subTypes.filter(s => s.key !== key)
    }));
  }

  function addCustomField() {
    const label = newField.label.trim();
    if (!label) return;
    const key = label.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '');
    if (form.fieldsSchema.some(f => f.key === key)) return;
    const fieldObj = {
      key,
      label,
      type: newField.type,
      required: Boolean(newField.required),
      ...(newField.appliesToSubType ? { appliesToSubType: newField.appliesToSubType } : {})
    };
    if (newField.type === 'select') {
      fieldObj.options = newField.optionsText
        .split(',')
        .map(s => s.trim())
        .filter(Boolean);
    }
    setForm(prev => ({
      ...prev,
      fieldsSchema: [...prev.fieldsSchema, fieldObj]
    }));
    setNewField({ label: '', type: 'text', optionsText: '', required: false, appliesToSubType: '' });
  }

  function removeCustomField(key) {
    setForm(prev => ({
      ...prev,
      fieldsSchema: prev.fieldsSchema.filter(f => f.key !== key)
    }));
  }

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const payload = {
        name: form.name,
        description: form.description,
        color: form.color,
        defaultAssigneeId: form.defaultAssigneeId || null,
        subTypes: form.subTypes,
        fieldsSchema: form.fieldsSchema
      };
      if (editingId) {
        const res = await apiClient(`/api/lead-categories/${editingId}`, {
          method: 'PATCH',
          body: JSON.stringify(payload)
        });
        if (res.data) {
          setLocalCategories(prev => prev.map(c => (c.id === editingId ? res.data : c)));
        }
        onNotify?.(`Updated category "${form.name}"`);
      } else {
        const res = await apiClient('/api/lead-categories', {
          method: 'POST',
          body: JSON.stringify(payload)
        });
        if (res.data) {
          setLocalCategories(prev => [...prev, res.data]);
        }
        onNotify?.(`Added new lead category "${form.name}"`);
      }
      setShowModal(false);
      await fetchLatestCategories();
      onReloadCategories?.();
    } catch (err) {
      setError(err.message || 'Failed to save category');
    } finally {
      setSaving(false);
    }
  }

  async function handleToggleActive(cat) {
    try {
      await apiClient(`/api/lead-categories/${cat.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ isActive: !cat.isActive })
      });
      onNotify?.(`${cat.name} ${cat.isActive ? 'disabled' : 'enabled'}`);
      await fetchLatestCategories();
      onReloadCategories?.();
    } catch (err) {
      onNotify?.(err.message || 'Failed to update status');
    }
  }

  async function handleDelete(cat) {
    const confirmText = cat.leadCount > 0
      ? `Delete category "${cat.name}"? Its ${cat.leadCount} existing lead(s) will remain safe under All Leads.`
      : `Delete category "${cat.name}" permanently?`;
    if (!window.confirm(confirmText)) return;
    try {
      const res = await apiClient(`/api/lead-categories/${cat.id}`, { method: 'DELETE' });
      setLocalCategories(prev => prev.filter(c => c.id !== cat.id));
      onNotify?.(res.message || `Deleted "${cat.name}"`);
      await fetchLatestCategories();
      onReloadCategories?.();
    } catch (err) {
      onNotify?.(err.message || 'Failed to delete category');
    }
  }

  return (
    <div className="space-y-5">
      <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-slate-900">Lead Categories & Custom Form Builder ({displayedCategories.length})</h2>
          <p className="text-xs text-slate-500">
            Create and manage your own lead categories, sub-types, and dynamic custom form fields.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={fetchLatestCategories}
            className="px-3 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold shrink-0"
          >
            {loading ? 'Loading...' : '↻ Refresh'}
          </button>
          {canCreate && (
            <button
              type="button"
              onClick={openCreateModal}
              className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs shrink-0"
            >
              + Add More Category
            </button>
          )}
        </div>
      </div>

      {loadError && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center justify-between gap-3">
          <span className="font-semibold">{loadError}</span>
          <button type="button" onClick={fetchLatestCategories} className="px-3 py-1.5 rounded-lg bg-rose-600 text-white font-bold">
            Retry
          </button>
        </div>
      )}

      {loading && displayedCategories.length === 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-52 rounded-2xl bg-white border border-slate-200 animate-pulse" />
          ))}
        </div>
      ) : displayedCategories.length === 0 ? (
        <div className="rounded-2xl bg-white border border-dashed border-slate-300 p-10 text-center space-y-3">
          <div className="text-sm font-bold text-slate-900">No lead categories created yet</div>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Nothing is pre-created or hardcoded. Click the button below to create your own category with sub-types and custom form fields.
          </p>
          {canCreate && (
            <button
              type="button"
              onClick={openCreateModal}
              className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs"
            >
              + Create First Category
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {displayedCategories.map(cat => (
          <div key={cat.id} className="rounded-2xl bg-white border border-slate-200 p-5 shadow-xs flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className="w-3.5 h-9 rounded-full shrink-0"
                    style={{ backgroundColor: cat.color || '#059669' }}
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-extrabold text-slate-900 truncate">{cat.name}</h3>
                    </div>
                    <p className="text-[11px] text-slate-500 line-clamp-2 mt-0.5">{cat.description || 'Custom lead category'}</p>
                  </div>
                </div>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                  cat.isActive ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-slate-100 text-slate-500'
                }`}>
                  {cat.isActive ? 'Active' : 'Paused'}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="p-2 rounded-lg bg-slate-50 border border-slate-100">
                  <div className="text-sm font-extrabold text-slate-900">{cat.leadStats?.total || 0}</div>
                  <div className="text-[10px] text-slate-500">Leads</div>
                </div>
                <div className="p-2 rounded-lg bg-slate-50 border border-slate-100">
                  <div className="text-sm font-extrabold text-emerald-700">{cat.leadStats?.won || 0}</div>
                  <div className="text-[10px] text-slate-500">Won</div>
                </div>
                <div className="p-2 rounded-lg bg-slate-50 border border-slate-100">
                  <div className="text-sm font-extrabold text-indigo-700">{cat.metaConnectionCount || 0}</div>
                  <div className="text-[10px] text-slate-500">Meta IDs</div>
                </div>
              </div>

              {Array.isArray(cat.subTypes) && cat.subTypes.length > 0 && (
                <div className="space-y-1">
                  <div className="text-[10px] font-bold text-slate-400 uppercase">Sub-Types</div>
                  <div className="flex flex-wrap gap-1.5">
                    {cat.subTypes.map(st => (
                      <span key={st.key} className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[10px] font-semibold">
                        {st.label}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {Array.isArray(cat.fieldsSchema) && cat.fieldsSchema.length > 0 && (
                <div className="space-y-1">
                  <div className="text-[10px] font-bold text-slate-400 uppercase">Custom Fields ({cat.fieldsSchema.length})</div>
                  <div className="flex flex-wrap gap-1">
                    {cat.fieldsSchema.slice(0, 6).map(f => (
                      <span key={f.key} className="px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200 text-[10px] font-medium">
                        {f.label}
                      </span>
                    ))}
                    {cat.fieldsSchema.length > 6 && (
                      <span className="px-1.5 py-0.5 rounded bg-slate-50 text-slate-500 text-[10px]">
                        +{cat.fieldsSchema.length - 6} more
                      </span>
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100 text-xs">
              <button
                type="button"
                onClick={() => onOpenCategoryLeads?.(cat.id)}
                className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-bold text-[11px]"
              >
                View Leads →
              </button>
              <div className="flex items-center gap-1.5">
                {canEdit && (
                  <>
                    <button
                      type="button"
                      onClick={() => openEditModal(cat)}
                      className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-[11px]"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleActive(cat)}
                      className="px-2.5 py-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-800 font-bold text-[11px]"
                    >
                      {cat.isActive ? 'Pause' : 'Enable'}
                    </button>
                  </>
                )}
                {canDelete && (
                  <button
                    type="button"
                    onClick={() => handleDelete(cat)}
                    className="px-2 py-1.5 rounded-lg text-rose-600 hover:bg-rose-50 font-bold text-[11px]"
                  >
                    Delete
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
        </div>
      )}

      {/* Create / Edit Category Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="w-full max-w-2xl bg-white rounded-2xl p-5 sm:p-6 shadow-xl space-y-4 my-auto max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  {editingId ? `Edit Category: ${form.name}` : '+ Add New Lead Category'}
                </h3>
                <p className="text-xs text-slate-500">Define category details, sub-types, and dynamic lead form fields</p>
              </div>
              <button type="button" onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-700 font-bold text-lg">×</button>
            </div>

            {error && (
              <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
                {error}
              </div>
            )}

            <form onSubmit={handleSave} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Category Name *</label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Enter category name"
                    className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 text-slate-900 font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Default Auto-Assignee</label>
                  <select
                    value={form.defaultAssigneeId}
                    onChange={(e) => setForm({ ...form, defaultAssigneeId: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 text-slate-900"
                  >
                    <option value="">No default assignee</option>
                    {teamMembers.map(m => (
                      <option key={m.id} value={m.id}>{m.name} ({m.role})</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Description</label>
                <input
                  type="text"
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Short description of leads in this category"
                  className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 text-slate-900"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1.5">Theme Color</label>
                <div className="flex flex-wrap gap-2">
                  {PRESET_COLORS.map(c => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setForm({ ...form, color: c })}
                      className={`w-7 h-7 rounded-full border-2 transition ${form.color === c ? 'border-slate-900 scale-110' : 'border-transparent'}`}
                      style={{ backgroundColor: c }}
                    />
                  ))}
                </div>
              </div>

              {/* Sub-Types Builder */}
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
                <div className="text-[11px] font-extrabold uppercase text-slate-600">Sub-Types (Optional)</div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newSubLabel}
                    onChange={(e) => setNewSubLabel(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addSubType();
                      }
                    }}
                    placeholder="Enter sub-type name (optional)"
                    className="flex-1 px-3 py-2 rounded-lg bg-white border border-slate-300"
                  />
                  <button
                    type="button"
                    onClick={addSubType}
                    className="px-3.5 py-2 rounded-lg bg-slate-900 text-white font-bold"
                  >
                    + Add
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {form.subTypes.map(st => (
                    <span key={st.key} className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white border border-slate-200 font-semibold">
                      {st.label}
                      <button type="button" onClick={() => removeSubType(st.key)} className="text-rose-600 font-bold">×</button>
                    </span>
                  ))}
                </div>
              </div>

              {/* Custom Fields Builder */}
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                <div className="text-[11px] font-extrabold uppercase text-slate-600">Custom Lead Form Fields</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={newField.label}
                    onChange={(e) => setNewField({ ...newField, label: e.target.value })}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addCustomField();
                      }
                    }}
                    placeholder="Field label"
                    className="px-3 py-2 rounded-lg bg-white border border-slate-300"
                  />
                  <select
                    value={newField.type}
                    onChange={(e) => setNewField({ ...newField, type: e.target.value })}
                    className="px-3 py-2 rounded-lg bg-white border border-slate-300"
                  >
                    <option value="text">Text Input</option>
                    <option value="number">Number</option>
                    <option value="select">Dropdown (Select)</option>
                    <option value="date">Date</option>
                    <option value="textarea">Long Text</option>
                  </select>
                  {newField.type === 'select' && (
                    <input
                      type="text"
                      value={newField.optionsText}
                      onChange={(e) => setNewField({ ...newField, optionsText: e.target.value })}
                      placeholder="Options comma-separated (e.g. Option 1, Option 2)"
                      className="sm:col-span-2 px-3 py-2 rounded-lg bg-white border border-slate-300"
                    />
                  )}
                  {form.subTypes.length > 0 && (
                    <select
                      value={newField.appliesToSubType}
                      onChange={(e) => setNewField({ ...newField, appliesToSubType: e.target.value })}
                      className="px-3 py-2 rounded-lg bg-white border border-slate-300"
                    >
                      <option value="">Show for All Sub-Types</option>
                      {form.subTypes.map(st => (
                        <option key={st.key} value={st.key}>Only for {st.label}</option>
                      ))}
                    </select>
                  )}
                  <div className="flex items-center justify-between gap-2">
                    <label className="inline-flex items-center gap-1.5 font-semibold text-slate-700">
                      <input
                        type="checkbox"
                        checked={newField.required}
                        onChange={(e) => setNewField({ ...newField, required: e.target.checked })}
                      />
                      Required
                    </label>
                    <button
                      type="button"
                      onClick={addCustomField}
                      className="px-3.5 py-2 rounded-lg bg-emerald-600 text-white font-bold"
                    >
                      + Add Field
                    </button>
                  </div>
                </div>

                {form.fieldsSchema.length > 0 && (
                  <div className="space-y-1.5 pt-2 border-t border-slate-200">
                    {form.fieldsSchema.map(f => (
                      <div key={f.key} className="flex items-center justify-between gap-2 p-2 rounded-lg bg-white border border-slate-200">
                        <div className="truncate">
                          <strong className="text-slate-900">{f.label}</strong>
                          <span className="ml-2 text-[10px] text-slate-500 uppercase">{f.type}</span>
                          {f.appliesToSubType && (
                            <span className="ml-2 px-1.5 py-0.5 rounded bg-blue-50 text-blue-700 text-[10px] font-bold">
                              {f.appliesToSubType}
                            </span>
                          )}
                        </div>
                        <button type="button" onClick={() => removeCustomField(f.key)} className="text-rose-600 font-bold px-2">Remove</button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 rounded-lg bg-slate-100 text-slate-700 font-semibold">
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="px-5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-bold disabled:opacity-50">
                  {saving ? 'Saving...' : editingId ? 'Update Category' : 'Create Category'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
