'use client';

import React, { useMemo, useState } from 'react';
import { apiClient } from '../lib/api';

export default function TeamManagementPanel({
  teamMembers = [],
  customRoles = [],
  departments = [],
  designations = [],
  categories = [],
  canCreate = true,
  canEdit = true,
  canDelete = true,
  canAssignRoles = true,
  onReloadAll,
  onOpenRoleMatrix,
  onNotify
}) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const [showModal, setShowModal] = useState(false);
  const [editingMember, setEditingMember] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    departmentId: '',
    designationId: '',
    roleName: '',
    salary: '',
    joiningDate: '',
    isActive: true,
    categoryScope: 'all',
    selectedCategories: {}
  });

  const filteredMembers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return teamMembers.filter(m => {
      if (statusFilter === 'active' && !m.isActive) return false;
      if (statusFilter === 'inactive' && m.isActive) return false;
      if (!q) return true;
      return (
        String(m.name || '').toLowerCase().includes(q) ||
        String(m.email || '').toLowerCase().includes(q) ||
        String(m.role || '').toLowerCase().includes(q) ||
        String(m.department || '').toLowerCase().includes(q) ||
        String(m.employeeCode || '').toLowerCase().includes(q)
      );
    });
  }, [teamMembers, search, statusFilter]);

  function openCreate() {
    setEditingMember(null);
    setError('');
    setForm({
      name: '',
      email: '',
      phone: '',
      password: '',
      departmentId: '',
      designationId: '',
      roleName: customRoles[0]?.name || '',
      salary: '',
      joiningDate: '',
      isActive: true,
      categoryScope: 'all',
      selectedCategories: {}
    });
    setShowModal(true);
  }

  function openEdit(member) {
    setEditingMember(member);
    setError('');
    const catMap = {};
    for (const ca of member.categoryAccesses || []) {
      catMap[ca.categoryId] = {
        enabled: ca.canView !== false,
        canEdit: ca.canEdit !== false,
        canAssign: Boolean(ca.canAssign),
        scope: ca.scope === 'all' ? 'all' : 'assigned'
      };
    }
    setForm({
      name: member.name || '',
      email: member.email || '',
      phone: member.phone || '',
      password: '',
      departmentId: member.departmentId || '',
      designationId: member.designationId || '',
      roleName: member.role && member.role !== 'Owner' && member.role !== 'Unassigned' ? member.role : (customRoles[0]?.name || ''),
      salary: member.salary ?? '',
      joiningDate: member.joiningDate || '',
      isActive: member.isActive !== false,
      categoryScope: member.categoryScope || 'all',
      selectedCategories: catMap
    });
    setShowModal(true);
  }

  function toggleCategoryAccess(catId) {
    setForm(prev => {
      const current = prev.selectedCategories[catId];
      const nextMap = { ...prev.selectedCategories };
      if (current?.enabled) {
        delete nextMap[catId];
      } else {
        nextMap[catId] = { enabled: true, canEdit: true, canAssign: false, scope: 'assigned' };
      }
      return { ...prev, selectedCategories: nextMap };
    });
  }

  function updateCategoryAccessField(catId, key, val) {
    setForm(prev => ({
      ...prev,
      selectedCategories: {
        ...prev.selectedCategories,
        [catId]: {
          ...(prev.selectedCategories[catId] || { enabled: true, canEdit: true, canAssign: false, scope: 'assigned' }),
          [key]: val
        }
      }
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const categoryAccesses = form.categoryScope === 'selected'
        ? Object.entries(form.selectedCategories)
            .filter(([, cfg]) => cfg.enabled)
            .map(([categoryId, cfg]) => ({
              categoryId,
              canView: true,
              canEdit: cfg.canEdit !== false,
              canAssign: Boolean(cfg.canAssign),
              scope: cfg.scope === 'all' ? 'all' : 'assigned'
            }))
        : [];

      const payload = {
        name: form.name,
        email: form.email,
        phone: form.phone,
        ...(form.password ? { password: form.password } : {}),
        ...(form.departmentId && form.designationId
          ? { departmentId: form.departmentId, designationId: form.designationId }
          : { roleName: form.roleName }),
        salary: form.salary,
        joiningDate: form.joiningDate,
        isActive: form.isActive,
        categoryScope: form.categoryScope,
        categoryAccesses
      };

      if (editingMember) {
        await apiClient(`/api/members/${editingMember.id}`, {
          method: 'PATCH',
          body: JSON.stringify(payload)
        });
        onNotify?.(`Updated employee account for "${form.name}"`);
      } else {
        await apiClient('/api/members', {
          method: 'POST',
          body: JSON.stringify(payload)
        });
        onNotify?.(`Created employee account for "${form.name}"`);
      }

      setShowModal(false);
      await onReloadAll?.();
    } catch (err) {
      setError(err.message || 'Failed to save employee account');
    } finally {
      setSaving(false);
    }
  }

  async function handleQuickRoleChange(memberId, roleName) {
    try {
      await apiClient(`/api/members/${memberId}/role`, {
        method: 'PATCH',
        body: JSON.stringify({ roleName })
      });
      onNotify?.(`Role updated to "${roleName}"`);
      await onReloadAll?.();
    } catch (err) {
      onNotify?.(err.message || 'Failed to change role');
    }
  }

  async function handleToggleStatus(member) {
    try {
      const next = !member.isActive;
      await apiClient(`/api/members/${member.id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ isActive: next })
      });
      onNotify?.(`${member.name} ${next ? 'activated' : 'deactivated'}`);
      await onReloadAll?.();
    } catch (err) {
      onNotify?.(err.message || 'Failed to update status');
    }
  }

  async function handleDelete(member) {
    if (!window.confirm(`Remove employee "${member.name}"?`)) return;
    try {
      const res = await apiClient(`/api/members/${member.id}`, { method: 'DELETE' });
      onNotify?.(res.message || `Removed ${member.name}`);
      await onReloadAll?.();
    } catch (err) {
      onNotify?.(err.message || 'Failed to delete employee');
    }
  }

  return (
    <div className="space-y-5">
      {/* Header Toolbar */}
      <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-900">Company Team & Employee Accounts ({teamMembers.length})</h2>
            <p className="text-xs text-slate-500">
              Create and edit internal employee accounts, assign roles, reset passwords, toggle access, and restrict categories.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {onReloadAll && (
              <button
                type="button"
                onClick={onReloadAll}
                className="px-3 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold"
              >
                ↻ Refresh
              </button>
            )}
            {onOpenRoleMatrix && (
              <button
                type="button"
                onClick={onOpenRoleMatrix}
                className="px-3.5 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold"
              >
                Roles & Permissions
              </button>
            )}
            {canCreate && (
              <button
                type="button"
                onClick={openCreate}
                className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs"
              >
                + Add Employee Account
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, email, role, code, department..."
            className="sm:col-span-2 px-3.5 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-900"
          />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-800"
          >
            <option value="all">All Statuses</option>
            <option value="active">Active Only</option>
            <option value="inactive">Deactivated Only</option>
          </select>
        </div>
      </div>

      {/* Mobile Cards (< md) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 md:hidden">
        {filteredMembers.map(member => (
          <div key={member.id} className="p-4 rounded-xl bg-white border border-slate-200 shadow-2xs space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="text-sm font-bold text-slate-900 truncate">{member.name}</div>
                <div className="text-xs text-slate-500 truncate">{member.email}</div>
                {member.employeeCode && <div className="text-[10px] font-mono text-slate-400">{member.employeeCode}</div>}
              </div>
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                member.isActive ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-rose-50 text-rose-700 border border-rose-200'
              }`}>
                {member.isActive ? 'Active' : 'Inactive'}
              </span>
            </div>

            <div className="flex flex-wrap gap-1.5 text-[10px]">
              <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-800 font-bold">{member.role}</span>
              <span className="px-2 py-0.5 rounded bg-slate-50 border border-slate-200 text-slate-600">{member.department}</span>
              <span className="px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 font-semibold">
                {member.categoryScope === 'selected'
                  ? `${member.categoryAccesses?.length || 0} Categor${member.categoryAccesses?.length === 1 ? 'y' : 'ies'}`
                  : 'All Categories'}
              </span>
            </div>

            {!member.isOwner && (
              <div className="flex flex-wrap gap-1.5 pt-2 border-t border-slate-100">
                {canEdit && (
                  <>
                    <button
                      type="button"
                      onClick={() => openEdit(member)}
                      className="flex-1 px-3 py-1.5 rounded-lg bg-slate-900 text-white text-[11px] font-bold"
                    >
                      Edit Account
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleStatus(member)}
                      className="px-2.5 py-1.5 rounded-lg bg-amber-50 text-amber-800 text-[11px] font-bold"
                    >
                      {member.isActive ? 'Pause' : 'Enable'}
                    </button>
                  </>
                )}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Desktop Table (md+) */}
      <div className="hidden md:block rounded-2xl bg-white border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold">
              <tr>
                <th className="py-3 px-4">Employee</th>
                <th className="py-3 px-4">Department & Designation</th>
                <th className="py-3 px-4">Assigned Role</th>
                <th className="py-3 px-4">Category Access</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredMembers.map(member => (
                <tr key={member.id} className="hover:bg-slate-50/70">
                  <td className="py-3 px-4">
                    <div className="font-bold text-slate-900">{member.name}</div>
                    <div className="text-[11px] text-slate-500">{member.email}{member.phone ? ` · ${member.phone}` : ''}</div>
                    {member.employeeCode && <div className="text-[10px] font-mono text-slate-400">{member.employeeCode}</div>}
                  </td>
                  <td className="py-3 px-4 text-slate-700">
                    <div className="font-semibold">{member.department || 'Operations'}</div>
                    <div className="text-[11px] text-slate-500">{member.designation || '—'}</div>
                  </td>
                  <td className="py-3 px-4">
                    {member.isOwner ? (
                      <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 font-bold text-[10px]">
                        Owner
                      </span>
                    ) : canAssignRoles ? (
                      <select
                        value={member.role}
                        onChange={(e) => handleQuickRoleChange(member.id, e.target.value)}
                        className="px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-300 text-xs font-semibold text-slate-800"
                      >
                        {customRoles.map(r => (
                          <option key={r.id} value={r.name}>{r.name}</option>
                        ))}
                      </select>
                    ) : (
                      <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 font-bold text-[10px]">
                        {member.role}
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-4">
                    {member.isOwner || member.categoryScope !== 'selected' ? (
                      <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 text-[10px] font-bold">
                        All Categories
                      </span>
                    ) : (
                      <div className="flex flex-wrap gap-1">
                        {(member.categoryAccesses || []).map(ca => (
                          <span
                            key={ca.categoryId}
                            className="px-2 py-0.5 rounded text-white text-[10px] font-bold"
                            style={{ backgroundColor: ca.categoryColor || '#475569' }}
                          >
                            {ca.categoryName}
                          </span>
                        ))}
                        {(!member.categoryAccesses || member.categoryAccesses.length === 0) && (
                          <span className="text-[10px] text-rose-600 font-semibold">None selected</span>
                        )}
                      </div>
                    )}
                  </td>
                  <td className="py-3 px-4">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      member.isActive ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-rose-50 text-rose-700 border border-rose-200'
                    }`}>
                      {member.isActive ? 'Active' : 'Deactivated'}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right space-x-1.5 whitespace-nowrap">
                    {canEdit && (
                      <button
                        type="button"
                        onClick={() => openEdit(member)}
                        className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-[11px]"
                      >
                        Edit
                      </button>
                    )}
                    {!member.isOwner && canEdit && (
                      <button
                        type="button"
                        onClick={() => handleToggleStatus(member)}
                        className="px-2.5 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-800 font-bold text-[11px]"
                      >
                        {member.isActive ? 'Deactivate' : 'Activate'}
                      </button>
                    )}
                    {!member.isOwner && canDelete && (
                      <button
                        type="button"
                        onClick={() => handleDelete(member)}
                        className="px-2 py-1 rounded-lg text-rose-600 hover:bg-rose-50 font-bold text-[11px]"
                      >
                        Delete
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create / Edit Employee Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="w-full max-w-2xl bg-white rounded-2xl p-5 sm:p-6 shadow-2xl space-y-4 my-auto max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  {editingMember ? `Edit Employee Account: ${editingMember.name}` : '+ Create New Employee Account'}
                </h3>
                <p className="text-xs text-slate-500">Manage profile, role/department assignment, password, and category permissions</p>
              </div>
              <button type="button" onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-700 font-bold text-lg">×</button>
            </div>

            {error && (
              <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Email Address *</label>
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Phone Number</label>
                  <input
                    type="tel"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="+91 98765 43210"
                    className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    {editingMember ? 'Reset Password (Optional, min 8 chars)' : 'Password (min 8 chars) *'}
                  </label>
                  <input
                    type="password"
                    required={!editingMember}
                    minLength={form.password ? 8 : undefined}
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    placeholder={editingMember ? 'Leave blank to keep unchanged' : '••••••••'}
                    className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300"
                  />
                </div>
              </div>

              {!editingMember?.isOwner && (
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                  <div className="text-[11px] font-extrabold uppercase text-slate-600">Role & Department Assignment</div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">Department</label>
                      <select
                        value={form.departmentId}
                        onChange={(e) => setForm({ ...form, departmentId: e.target.value, designationId: '' })}
                        className="w-full px-3 py-2 rounded-lg bg-white border border-slate-300 font-semibold"
                      >
                        <option value="">Use Direct Role Below</option>
                        {departments.map(d => (
                          <option key={d.id} value={d.id}>{d.name}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">Designation</label>
                      <select
                        value={form.designationId}
                        disabled={!form.departmentId}
                        onChange={(e) => setForm({ ...form, designationId: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg bg-white border border-slate-300 font-semibold disabled:opacity-50"
                      >
                        <option value="">Select Designation</option>
                        {designations.filter(d => d.departmentId === form.departmentId).map(d => (
                          <option key={d.id} value={d.id}>
                            {d.subDepartmentName ? `${d.subDepartmentName} / ${d.name}` : d.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {!form.departmentId && (
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">Direct Role</label>
                      <select
                        value={form.roleName}
                        onChange={(e) => setForm({ ...form, roleName: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg bg-white border border-slate-300 font-semibold"
                      >
                        {customRoles.map(r => (
                          <option key={r.id} value={r.name}>{r.name}</option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>
              )}

              {/* Category Scope Assignment */}
              {!editingMember?.isOwner && (
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <div className="text-[11px] font-extrabold uppercase text-slate-600">Lead Category Access Scope</div>
                      <div className="text-[11px] text-slate-500">Control which business categories this employee can work on</div>
                    </div>
                    <select
                      value={form.categoryScope}
                      onChange={(e) => setForm({ ...form, categoryScope: e.target.value })}
                      className="px-3 py-1.5 rounded-lg bg-white border border-slate-300 font-bold"
                    >
                      <option value="all">All Categories</option>
                      <option value="selected">Selected Categories Only</option>
                    </select>
                  </div>

                  {form.categoryScope === 'selected' && (
                    <div className="space-y-2">
                      {categories.map(cat => {
                        const cfg = form.selectedCategories[cat.id];
                        const enabled = Boolean(cfg?.enabled);
                        return (
                          <div key={cat.id} className="p-2.5 rounded-lg bg-white border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                            <label className="inline-flex items-center gap-2 font-bold text-slate-800 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={enabled}
                                onChange={() => toggleCategoryAccess(cat.id)}
                              />
                              <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: cat.color || '#059669' }} />
                              <span>{cat.name}</span>
                            </label>

                            {enabled && (
                              <div className="flex flex-wrap items-center gap-3 text-[11px]">
                                <label className="inline-flex items-center gap-1">
                                  <input
                                    type="checkbox"
                                    checked={cfg.canEdit !== false}
                                    onChange={(e) => updateCategoryAccessField(cat.id, 'canEdit', e.target.checked)}
                                  />
                                  Edit
                                </label>
                                <select
                                  value={cfg.scope || 'assigned'}
                                  onChange={(e) => updateCategoryAccessField(cat.id, 'scope', e.target.value)}
                                  className="px-2 py-1 rounded border border-slate-200 bg-slate-50 font-semibold"
                                >
                                  <option value="assigned">Assigned Leads Only</option>
                                  <option value="all">All {cat.name} Leads</option>
                                </select>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Monthly Salary (INR, Optional)</label>
                  <input
                    type="number"
                    min="0"
                    value={form.salary}
                    onChange={(e) => setForm({ ...form, salary: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Joining Date</label>
                  <input
                    type="date"
                    value={form.joiningDate}
                    onChange={(e) => setForm({ ...form, joiningDate: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 rounded-lg bg-slate-100 text-slate-700 font-semibold">
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="px-5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold disabled:opacity-50">
                  {saving ? 'Saving...' : editingMember ? 'Save Employee Changes' : 'Create Employee'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
