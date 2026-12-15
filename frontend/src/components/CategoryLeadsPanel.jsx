'use client';

import React, { useMemo, useState } from 'react';
import { apiClient } from '../lib/api';

const STATUS_OPTIONS = ['New', 'Contacted', 'Qualified', 'Negotiation', 'Won', 'Lost'];

function formatINR(value) {
  return `₹ ${Number(value || 0).toLocaleString('en-IN')}`;
}

function getStatusBadgeClass(status) {
  const s = String(status || '').toLowerCase();
  if (s === 'won') return 'bg-emerald-50 text-emerald-700 border-emerald-200';
  if (s === 'qualified') return 'bg-purple-50 text-purple-700 border-purple-200';
  if (s === 'negotiation') return 'bg-amber-50 text-amber-700 border-amber-200';
  if (s === 'contacted') return 'bg-blue-50 text-blue-700 border-blue-200';
  if (s === 'lost') return 'bg-rose-50 text-rose-700 border-rose-200';
  return 'bg-sky-50 text-sky-700 border-sky-200';
}

export default function CategoryLeadsPanel({
  leads = [],
  categories = [],
  teamMembers = [],
  selectedCategoryId = 'all',
  onSelectCategoryId,
  canCreate = true,
  canEdit = true,
  canDelete = true,
  canAssign = true,
  onReloadLeads,
  onNotify,
  onOpenDialer,
  onManageCategories
}) {
  const [subTypeFilter, setSubTypeFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [assigneeFilter, setAssigneeFilter] = useState('all');

  const [showAddModal, setShowAddModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [leadForm, setLeadForm] = useState({
    name: '',
    phone: '',
    email: '',
    company: '',
    value: '',
    source: 'Manual Entry',
    status: 'New',
    categoryId: '',
    subType: '',
    assignedMemberId: '',
    nextFollowUpAt: '',
    notes: '',
    categoryData: {}
  });

  // Detail Drawer state
  const [activeLead, setActiveLead] = useState(null);
  const [timeline, setTimeline] = useState({ calls: [], activities: [] });
  const [loadingTimeline, setLoadingTimeline] = useState(false);
  const [editForm, setEditForm] = useState(null);
  const [savingEdit, setSavingEdit] = useState(false);

  const activeCategoryObj = useMemo(
    () => categories.find(c => c.id === selectedCategoryId) || null,
    [categories, selectedCategoryId]
  );

  const filteredLeads = useMemo(() => {
    const q = search.trim().toLowerCase();
    return leads.filter(lead => {
      if (selectedCategoryId !== 'all' && lead.categoryId !== selectedCategoryId) return false;
      if (subTypeFilter !== 'all' && String(lead.subType || '').toLowerCase() !== subTypeFilter) return false;
      if (statusFilter !== 'All' && String(lead.status || '').toLowerCase() !== statusFilter.toLowerCase()) return false;
      if (assigneeFilter === 'unassigned' && lead.assignedMemberId) return false;
      if (assigneeFilter !== 'all' && assigneeFilter !== 'unassigned' && lead.assignedMemberId !== assigneeFilter) return false;

      if (!q) return true;
      const catValues = Object.values(lead.categoryData || {}).join(' ').toLowerCase();
      return (
        String(lead.name || '').toLowerCase().includes(q) ||
        String(lead.phone || '').toLowerCase().includes(q) ||
        String(lead.email || '').toLowerCase().includes(q) ||
        String(lead.company || '').toLowerCase().includes(q) ||
        catValues.includes(q)
      );
    });
  }, [leads, selectedCategoryId, subTypeFilter, statusFilter, assigneeFilter, search]);

  function openAddModal() {
    const defaultCat = activeCategoryObj || categories[0] || null;
    const defaultSub = defaultCat?.subTypes?.[0]?.key || '';
    setFormError('');
    setLeadForm({
      name: '',
      phone: '',
      email: '',
      company: '',
      value: '',
      source: 'Manual Entry',
      status: 'New',
      categoryId: defaultCat?.id || '',
      subType: defaultSub,
      assignedMemberId: defaultCat?.defaultAssigneeId || '',
      nextFollowUpAt: '',
      notes: '',
      categoryData: {}
    });
    setShowAddModal(true);
  }

  function handleFormCategoryChange(newCatId) {
    const cat = categories.find(c => c.id === newCatId);
    setLeadForm(prev => ({
      ...prev,
      categoryId: newCatId,
      subType: cat?.subTypes?.[0]?.key || '',
      assignedMemberId: prev.assignedMemberId || cat?.defaultAssigneeId || '',
      categoryData: {}
    }));
  }

  async function handleCreateLead(e) {
    e.preventDefault();
    setSaving(true);
    setFormError('');
    try {
      await apiClient('/api/leads', {
        method: 'POST',
        body: JSON.stringify({
          ...leadForm,
          value: leadForm.value ? Number(leadForm.value) : 0
        })
      });
      setShowAddModal(false);
      onNotify?.(`Lead "${leadForm.name}" created successfully!`);
      await onReloadLeads?.();
    } catch (err) {
      setFormError(err.message || 'Failed to create lead');
    } finally {
      setSaving(false);
    }
  }

  async function handleQuickStatusChange(lead, nextStatus) {
    try {
      await apiClient(`/api/leads/${lead.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status: nextStatus.toLowerCase() })
      });
      onNotify?.(`Updated ${lead.name} to ${nextStatus}`);
      await onReloadLeads?.();
    } catch (err) {
      onNotify?.(err.message || 'Failed to update status');
    }
  }

  async function handleDeleteLead(lead) {
    if (!window.confirm(`Delete lead "${lead.name}"?`)) return;
    try {
      await apiClient(`/api/leads/${lead.id}`, { method: 'DELETE' });
      if (activeLead?.id === lead.id) setActiveLead(null);
      onNotify?.(`Lead "${lead.name}" deleted`);
      await onReloadLeads?.();
    } catch (err) {
      onNotify?.(err.message || 'Failed to delete lead');
    }
  }

  async function openLeadDrawer(lead) {
    setActiveLead(lead);
    setEditForm({
      name: lead.name || '',
      phone: lead.phone || '',
      email: lead.email || '',
      company: lead.company || '',
      value: lead.value ?? 0,
      status: lead.status || 'New',
      categoryId: lead.categoryId || '',
      subType: lead.subType || '',
      assignedMemberId: lead.assignedMemberId || '',
      nextFollowUpAt: lead.nextFollowUpAt ? lead.nextFollowUpAt.slice(0, 16) : '',
      notes: lead.notes || '',
      categoryData: { ...(lead.categoryData || {}) }
    });
    setLoadingTimeline(true);
    try {
      const res = await apiClient(`/api/leads/${lead.id}/timeline`);
      setTimeline({
        calls: res.data?.calls || [],
        activities: res.data?.activities || []
      });
    } catch {
      setTimeline({ calls: [], activities: [] });
    } finally {
      setLoadingTimeline(false);
    }
  }

  async function handleSaveEdit(e) {
    e.preventDefault();
    if (!activeLead || !editForm) return;
    setSavingEdit(true);
    try {
      const res = await apiClient(`/api/leads/${activeLead.id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          ...editForm,
          status: editForm.status.toLowerCase(),
          value: Number(editForm.value || 0),
          nextFollowUpAt: editForm.nextFollowUpAt || null
        })
      });
      setActiveLead(res.data || activeLead);
      onNotify?.(`Updated "${editForm.name}"`);
      await onReloadLeads?.();
    } catch (err) {
      onNotify?.(err.message || 'Failed to update lead');
    } finally {
      setSavingEdit(false);
    }
  }

  function renderDynamicFields(categoryIdValue, subTypeValue, dataValue, onChangeData) {
    const cat = categories.find(c => c.id === categoryIdValue);
    if (!cat || !Array.isArray(cat.fieldsSchema) || cat.fieldsSchema.length === 0) return null;

    const visibleFields = cat.fieldsSchema.filter(f => {
      if (!f.appliesToSubType) return true;
      if (!subTypeValue) return true;
      return f.appliesToSubType === subTypeValue;
    });

    if (visibleFields.length === 0) return null;

    return (
      <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-600">
            {cat.name} Details {subTypeValue ? `(${subTypeValue})` : ''}
          </span>
          <span className="text-[10px] text-slate-400">Dynamic Category Fields</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {visibleFields.map(field => {
            const val = dataValue?.[field.key] ?? '';
            return (
              <div key={field.key} className={field.type === 'textarea' ? 'sm:col-span-2' : ''}>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  {field.label}{field.required ? ' *' : ''}
                </label>
                {field.type === 'select' ? (
                  <select
                    required={Boolean(field.required)}
                    value={val}
                    onChange={(e) => onChangeData({ ...dataValue, [field.key]: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-white border border-slate-300 text-xs text-slate-900"
                  >
                    <option value="">Select {field.label}</option>
                    {(field.options || []).map(opt => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </select>
                ) : field.type === 'textarea' ? (
                  <textarea
                    rows={2}
                    required={Boolean(field.required)}
                    value={val}
                    placeholder={field.placeholder || ''}
                    onChange={(e) => onChangeData({ ...dataValue, [field.key]: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-white border border-slate-300 text-xs text-slate-900"
                  />
                ) : (
                  <input
                    type={field.type === 'number' ? 'number' : field.type === 'date' ? 'date' : 'text'}
                    required={Boolean(field.required)}
                    value={val}
                    placeholder={field.placeholder || ''}
                    onChange={(e) => onChangeData({ ...dataValue, [field.key]: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-white border border-slate-300 text-xs text-slate-900"
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Category Pill Strip */}
      <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-xs space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              {activeCategoryObj ? `${activeCategoryObj.name} Leads` : 'All Leads Across Categories'} ({filteredLeads.length})
            </h2>
            <p className="text-xs text-slate-500">
              {activeCategoryObj?.description || 'Filter and manage leads across your dynamic categories.'}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {onReloadLeads && (
              <button
                type="button"
                onClick={onReloadLeads}
                className="px-3 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition"
              >
                ↻ Refresh
              </button>
            )}
            {onManageCategories && (
              <button
                type="button"
                onClick={onManageCategories}
                className="px-3 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition"
              >
                + More Categories
              </button>
            )}
            {canCreate && (
              <button
                type="button"
                onClick={openAddModal}
                className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs transition"
              >
                + Add New Lead
              </button>
            )}
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <button
            type="button"
            onClick={() => {
              onSelectCategoryId?.('all');
              setSubTypeFilter('all');
            }}
            className={`px-3 py-1.5 rounded-full text-xs font-bold border transition ${
              selectedCategoryId === 'all'
                ? 'bg-slate-900 text-white border-slate-900'
                : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
            }`}
          >
            All Categories ({leads.length})
          </button>

          {categories.map(cat => {
            const count = leads.filter(l => l.categoryId === cat.id).length;
            const isSelected = selectedCategoryId === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  onSelectCategoryId?.(cat.id);
                  setSubTypeFilter('all');
                }}
                className={`px-3 py-1.5 rounded-full text-xs font-bold border inline-flex items-center gap-1.5 transition ${
                  isSelected
                    ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-slate-400'
                }`}
              >
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: cat.color || '#059669' }} />
                <span>{cat.name}</span>
                <span className={`px-1.5 py-0.2 rounded-full text-[10px] ${isSelected ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'}`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Sub-Type Pills */}
        {activeCategoryObj && Array.isArray(activeCategoryObj.subTypes) && activeCategoryObj.subTypes.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Sub-Type:</span>
            <button
              type="button"
              onClick={() => setSubTypeFilter('all')}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition ${
                subTypeFilter === 'all' ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              All {activeCategoryObj.name}
            </button>
            {activeCategoryObj.subTypes.map(st => (
              <button
                key={st.key}
                type="button"
                onClick={() => setSubTypeFilter(st.key)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition ${
                  subTypeFilter === st.key ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {st.label}
              </button>
            ))}
          </div>
        )}

        {/* Search & Filters */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 pt-2">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, phone, email, company, or custom fields..."
            className="sm:col-span-2 px-3.5 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-slate-900"
          />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-800 font-semibold"
          >
            <option value="All">All Statuses</option>
            {STATUS_OPTIONS.map(s => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
          <select
            value={assigneeFilter}
            onChange={(e) => setAssigneeFilter(e.target.value)}
            className="px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-800 font-semibold"
          >
            <option value="all">All Team Assignees</option>
            <option value="unassigned">Unassigned Only</option>
            {teamMembers.map(m => (
              <option key={m.id} value={m.id}>{m.name}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Empty State */}
      {filteredLeads.length === 0 ? (
        <div className="p-10 text-center bg-white border border-slate-200 rounded-2xl space-y-2">
          <div className="text-sm font-bold text-slate-800">No leads match this filter</div>
          <p className="text-xs text-slate-500">Add a lead manually or connect a Meta Lead Form for automatic capture.</p>
          {canCreate && (
            <button
              type="button"
              onClick={openAddModal}
              className="mt-2 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
            >
              + Add New Lead
            </button>
          )}
        </div>
      ) : (
        <>
          {/* Mobile & Tablet Cards (< md) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 md:hidden">
            {filteredLeads.map(lead => {
              const catDataEntries = Object.entries(lead.categoryData || {}).filter(([k, v]) => k !== 'metaRawFields' && v);
              return (
                <div key={lead.id} className="p-4 rounded-xl bg-white border border-slate-200 shadow-2xs space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <button
                        type="button"
                        onClick={() => openLeadDrawer(lead)}
                        className="text-sm font-bold text-slate-900 hover:text-emerald-700 text-left truncate block"
                      >
                        {lead.name}
                      </button>
                      <div className="text-xs text-slate-500">{lead.phone}</div>
                    </div>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${getStatusBadgeClass(lead.status)}`}>
                      {lead.status}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-1.5 text-[10px]">
                    <span
                      className="px-2 py-0.5 rounded-md text-white font-bold"
                      style={{ backgroundColor: lead.categoryColor || '#64748b' }}
                    >
                      {lead.categoryName}
                    </span>
                    {lead.subType && (
                      <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-bold uppercase">
                        {lead.subType}
                      </span>
                    )}
                    <span className="px-2 py-0.5 rounded-md bg-slate-50 border border-slate-200 text-slate-600 font-semibold">
                      {lead.source}
                    </span>
                  </div>

                  {catDataEntries.length > 0 && (
                    <div className="text-[11px] text-slate-600 bg-slate-50 p-2 rounded-lg space-y-0.5">
                      {catDataEntries.slice(0, 3).map(([k, v]) => (
                        <div key={k} className="truncate">
                          <span className="font-semibold text-slate-500">{k}:</span> {String(v)}
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
                    <span className="font-bold text-slate-900">{formatINR(lead.value)}</span>
                    <div className="flex items-center gap-2">
                      {onOpenDialer && (
                        <button
                          type="button"
                          onClick={() => onOpenDialer(lead.phone)}
                          className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 font-bold text-[11px]"
                        >
                          Call
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => openLeadDrawer(lead)}
                        className="px-2.5 py-1 rounded-lg bg-slate-900 text-white font-bold text-[11px]"
                      >
                        Details
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Desktop Table (md+) */}
          <div className="hidden md:block rounded-2xl bg-white border border-slate-200 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold">
                  <tr>
                    <th className="py-3 px-4">Lead & Contact</th>
                    <th className="py-3 px-4">Category & Sub-Type</th>
                    <th className="py-3 px-4">Key Details</th>
                    <th className="py-3 px-4">Assignee</th>
                    <th className="py-3 px-4">Value</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredLeads.map(lead => {
                    const catHighlights = Object.entries(lead.categoryData || {})
                      .filter(([k, v]) => k !== 'metaRawFields' && v)
                      .slice(0, 2);
                    return (
                      <tr key={lead.id} className="hover:bg-slate-50/70 transition">
                        <td className="py-3 px-4">
                          <button
                            type="button"
                            onClick={() => openLeadDrawer(lead)}
                            className="font-bold text-slate-900 hover:text-emerald-700 text-left block"
                          >
                            {lead.name}
                          </button>
                          <div className="text-[11px] text-slate-500">{lead.phone}{lead.email ? ` · ${lead.email}` : ''}</div>
                          <div className="text-[10px] text-slate-400">{lead.source}</div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span
                              className="px-2 py-0.5 rounded-md text-white text-[10px] font-bold"
                              style={{ backgroundColor: lead.categoryColor || '#64748b' }}
                            >
                              {lead.categoryName}
                            </span>
                            {lead.subType && (
                              <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[10px] font-bold uppercase">
                                {lead.subType}
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="py-3 px-4 max-w-[220px]">
                          {catHighlights.length > 0 ? (
                            <div className="space-y-0.5 text-[11px] text-slate-600">
                              {catHighlights.map(([k, v]) => (
                                <div key={k} className="truncate">
                                  <span className="text-slate-400">{k}:</span> <strong>{String(v)}</strong>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <span className="text-slate-400">{lead.company || '—'}</span>
                          )}
                        </td>
                        <td className="py-3 px-4 text-slate-700 font-medium">{lead.assignedTo}</td>
                        <td className="py-3 px-4 font-bold text-slate-900">{formatINR(lead.value)}</td>
                        <td className="py-3 px-4">
                          {canEdit ? (
                            <select
                              value={lead.status}
                              onChange={(e) => handleQuickStatusChange(lead, e.target.value)}
                              className={`px-2 py-1 rounded-lg border text-[11px] font-bold ${getStatusBadgeClass(lead.status)}`}
                            >
                              {STATUS_OPTIONS.map(s => (
                                <option key={s} value={s}>{s}</option>
                              ))}
                            </select>
                          ) : (
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${getStatusBadgeClass(lead.status)}`}>
                              {lead.status}
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-4 text-right space-x-1.5 whitespace-nowrap">
                          {onOpenDialer && (
                            <button
                              type="button"
                              onClick={() => onOpenDialer(lead.phone)}
                              className="px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold text-[11px]"
                            >
                              Call
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => openLeadDrawer(lead)}
                            className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-[11px]"
                          >
                            View / Edit
                          </button>
                          {canDelete && (
                            <button
                              type="button"
                              onClick={() => handleDeleteLead(lead)}
                              className="px-2 py-1 rounded-lg text-rose-600 hover:bg-rose-50 font-bold text-[11px]"
                            >
                              Delete
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* Add Lead Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="w-full max-w-2xl bg-white rounded-2xl p-5 sm:p-6 shadow-xl space-y-4 my-auto max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-sm font-bold text-slate-900">+ Add New Categorized Lead</h3>
                <p className="text-xs text-slate-500">Select a category and sub-type to fill its dynamic form fields</p>
              </div>
              <button type="button" onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-700 font-bold text-lg">×</button>
            </div>

            {formError && (
              <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
                {formError}
              </div>
            )}

            <form onSubmit={handleCreateLead} className="space-y-3.5 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Lead Category {categories.length > 0 ? '*' : '(Optional)'}
                  </label>
                  <select
                    required={categories.length > 0}
                    value={leadForm.categoryId}
                    onChange={(e) => handleFormCategoryChange(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 text-slate-900 font-semibold"
                  >
                    <option value="">{categories.length > 0 ? 'Select Category' : 'No categories created yet'}</option>
                    {categories.map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Sub-Type</label>
                  <select
                    value={leadForm.subType}
                    onChange={(e) => setLeadForm({ ...leadForm, subType: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 text-slate-900 font-semibold"
                  >
                    <option value="">General / Default</option>
                    {(categories.find(c => c.id === leadForm.categoryId)?.subTypes || []).map(st => (
                      <option key={st.key} value={st.key}>{st.label}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={leadForm.name}
                    onChange={(e) => setLeadForm({ ...leadForm, name: e.target.value })}
                    placeholder="e.g. Aarav Sharma"
                    className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Phone Number *</label>
                  <input
                    type="tel"
                    required
                    value={leadForm.phone}
                    onChange={(e) => setLeadForm({ ...leadForm, phone: e.target.value })}
                    placeholder="+91 98765 43210"
                    className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Email Address</label>
                  <input
                    type="email"
                    value={leadForm.email}
                    onChange={(e) => setLeadForm({ ...leadForm, email: e.target.value })}
                    placeholder="client@example.com"
                    className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Company / School / Store</label>
                  <input
                    type="text"
                    value={leadForm.company}
                    onChange={(e) => setLeadForm({ ...leadForm, company: e.target.value })}
                    placeholder="Optional"
                    className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 text-slate-900"
                  />
                </div>
              </div>

              {renderDynamicFields(
                leadForm.categoryId,
                leadForm.subType,
                leadForm.categoryData,
                (nextData) => setLeadForm({ ...leadForm, categoryData: nextData })
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Est. Value (INR)</label>
                  <input
                    type="number"
                    min="0"
                    value={leadForm.value}
                    onChange={(e) => setLeadForm({ ...leadForm, value: e.target.value })}
                    placeholder="25000"
                    className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Lead Source</label>
                  <select
                    value={leadForm.source}
                    onChange={(e) => setLeadForm({ ...leadForm, source: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 text-slate-900"
                  >
                    <option>Manual Entry</option>
                    <option>Meta Ads</option>
                    <option>Website Form</option>
                    <option>WhatsApp</option>
                    <option>Referral</option>
                  </select>
                </div>
                {canAssign && (
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Assign Employee</label>
                    <select
                      value={leadForm.assignedMemberId}
                      onChange={(e) => setLeadForm({ ...leadForm, assignedMemberId: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 text-slate-900"
                    >
                      <option value="">Auto / Self</option>
                      {teamMembers.map(m => (
                        <option key={m.id} value={m.id}>{m.name} ({m.role})</option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Notes</label>
                <textarea
                  rows={2}
                  value={leadForm.notes}
                  onChange={(e) => setLeadForm({ ...leadForm, notes: e.target.value })}
                  placeholder="Conversation notes or requirements..."
                  className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 text-slate-900"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-lg bg-slate-100 text-slate-700 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold disabled:opacity-50"
                >
                  {saving ? 'Saving...' : 'Create Lead'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Slide-Over Lead Detail & Timeline Drawer */}
      {activeLead && editForm && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs z-50 flex justify-end">
          <div className="w-full max-w-xl bg-white h-full overflow-y-auto p-5 sm:p-6 shadow-2xl space-y-5">
            <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-200">
              <div>
                <h3 className="text-base font-extrabold text-slate-900">{activeLead.name}</h3>
                <p className="text-xs text-slate-500">{activeLead.phone} · {activeLead.categoryName}</p>
              </div>
              <button
                type="button"
                onClick={() => setActiveLead(null)}
                className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs"
              >
                Close ✕
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-3.5 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Category</label>
                  <select
                    value={editForm.categoryId}
                    onChange={(e) => {
                      const cat = categories.find(c => c.id === e.target.value);
                      setEditForm({
                        ...editForm,
                        categoryId: e.target.value,
                        subType: cat?.subTypes?.[0]?.key || ''
                      });
                    }}
                    className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 font-semibold"
                  >
                    <option value="">Uncategorized</option>
                    {categories.map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Sub-Type</label>
                  <select
                    value={editForm.subType}
                    onChange={(e) => setEditForm({ ...editForm, subType: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 font-semibold"
                  >
                    <option value="">General</option>
                    {(categories.find(c => c.id === editForm.categoryId)?.subTypes || []).map(st => (
                      <option key={st.key} value={st.key}>{st.label}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Status</label>
                  <select
                    value={editForm.status}
                    onChange={(e) => setEditForm({ ...editForm, status: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 font-bold"
                  >
                    {STATUS_OPTIONS.map(s => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Assigned Employee</label>
                  <select
                    disabled={!canAssign}
                    value={editForm.assignedMemberId}
                    onChange={(e) => setEditForm({ ...editForm, assignedMemberId: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 font-semibold disabled:opacity-60"
                  >
                    <option value="">Unassigned</option>
                    {teamMembers.map(m => (
                      <option key={m.id} value={m.id}>{m.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Est. Value (INR)</label>
                  <input
                    type="number"
                    min="0"
                    value={editForm.value}
                    onChange={(e) => setEditForm({ ...editForm, value: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Next Follow-Up</label>
                  <input
                    type="datetime-local"
                    value={editForm.nextFollowUpAt}
                    onChange={(e) => setEditForm({ ...editForm, nextFollowUpAt: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300"
                  />
                </div>
              </div>

              {renderDynamicFields(
                editForm.categoryId,
                editForm.subType,
                editForm.categoryData,
                (nextData) => setEditForm({ ...editForm, categoryData: nextData })
              )}

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Notes</label>
                <textarea
                  rows={3}
                  value={editForm.notes}
                  onChange={(e) => setEditForm({ ...editForm, notes: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300"
                />
              </div>

              {canEdit && (
                <div className="flex justify-end gap-2">
                  <button
                    type="submit"
                    disabled={savingEdit}
                    className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-bold disabled:opacity-50"
                  >
                    {savingEdit ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              )}
            </form>

            {/* Activity & Call Timeline */}
            <div className="pt-4 border-t border-slate-200 space-y-3">
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                Calls & Activity Timeline
              </h4>
              {loadingTimeline ? (
                <div className="text-xs text-slate-400">Loading timeline...</div>
              ) : (
                <div className="space-y-2">
                  {timeline.calls.map(c => (
                    <div key={c.id} className="p-2.5 rounded-lg bg-blue-50/70 border border-blue-200 text-xs">
                      <div className="font-bold text-blue-950">📞 Call by {c.callerName} — {c.outcome || 'Logged'}</div>
                      {c.notes && <div className="text-blue-800 mt-0.5">{c.notes}</div>}
                    </div>
                  ))}
                  {timeline.activities.map(a => (
                    <div key={a.id} className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-xs flex justify-between gap-2">
                      <span className="text-slate-700">{a.message}</span>
                      <span className="text-[10px] text-slate-400 shrink-0">{a.actorName}</span>
                    </div>
                  ))}
                  {timeline.calls.length === 0 && timeline.activities.length === 0 && (
                    <div className="text-xs text-slate-400">No calls or updates recorded yet.</div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
