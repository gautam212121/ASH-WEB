'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { API_BASE } from '@/lib/api';
import { Icon } from './Icons';

const ACTION_OPTIONS = ['view', 'create', 'edit', 'update', 'delete', 'approve', 'export'];

const emptyAssignment = () => ({ departmentId: '', subDepartmentId: '', designationId: '' });
const emptyForm = () => ({
  name: '',
  description: '',
  icon: 'grid',
  route: '',
  actions: ['view'],
  dependencies: '',
  apiMethod: '',
  apiPath: '',
  apiDescription: '',
  databaseTables: '',
  databaseDescription: '',
  assignments: [emptyAssignment()]
});

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    credentials: 'include',
    headers: {
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...options.headers
    }
  });
  const json = await response.json().catch(() => null);
  if (!response.ok || !json?.success) {
    throw new Error(json?.error || `Request failed (${response.status})`);
  }
  return json;
}

export default function ModuleCatalogPanel({ onNotify, canAssignModules = false }) {
  const [modules, setModules] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let isMounted = true;
    Promise.all([
      request('/api/modules'),
      request('/api/department-master/tree')
    ])
      .then(([moduleResponse, hierarchyResponse]) => {
        if (!isMounted) return;
        setModules(moduleResponse.data);
        setDepartments(hierarchyResponse.data.departments || []);
      })
      .catch(loadError => {
        if (isMounted) setError(loadError.message);
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const filteredModules = useMemo(() => {
    const term = search.trim().toLowerCase();
    return modules.filter(module =>
      !term || `${module.name} ${module.description || ''} ${module.key}`.toLowerCase().includes(term)
    );
  }, [modules, search]);

  function updateForm(field, value) {
    setForm(previous => ({ ...previous, [field]: value }));
  }

  function updateAssignment(index, field, value) {
    setForm(previous => ({
      ...previous,
      assignments: previous.assignments.map((assignment, assignmentIndex) =>
        assignmentIndex === index
          ? {
              ...assignment,
              [field]: value,
              ...(field === 'departmentId' ? { subDepartmentId: '', designationId: '' } : {}),
              ...(field === 'subDepartmentId' ? { designationId: '' } : {})
            }
          : assignment
      )
    }));
  }

  function toggleAction(action) {
    setForm(previous => {
      const actions = new Set(previous.actions);
      if (actions.has(action)) actions.delete(action);
      else actions.add(action);
      return { ...previous, actions: Array.from(actions) };
    });
  }

  function startEdit(module) {
    setEditingId(module.id);
    setForm({
      name: module.name,
      description: module.description || '',
      icon: module.icon || 'grid',
      route: module.route || '',
      actions: module.actions || ['view'],
      dependencies: (module.dependencies || []).join(', '),
      apiMethod: module.apiInfo?.method || '',
      apiPath: module.apiInfo?.path || '',
      apiDescription: module.apiInfo?.description || '',
      databaseTables: (module.databaseInfo?.tables || []).join(', '),
      databaseDescription: module.databaseInfo?.description || '',
      assignments: module.assignments.length
        ? module.assignments.map(assignment => ({
            departmentId: assignment.departmentId,
            subDepartmentId: assignment.subDepartmentId || '',
            designationId: assignment.designationId || ''
          }))
        : [emptyAssignment()]
    });
    setError('');
  }

  function resetForm() {
    setEditingId('');
    setForm(emptyForm());
    setError('');
  }

  async function saveModule(event) {
    event.preventDefault();
    setSaving(true);
    setError('');
    const assignments = form.assignments.filter(assignment => assignment.departmentId);
    const payload = {
      name: form.name,
      description: form.description,
      icon: form.icon,
      route: form.route,
      actions: form.actions,
      dependencies: form.dependencies.split(',').map(value => value.trim()).filter(Boolean),
      ...(canAssignModules ? { assignments } : {}),
      apiInfo: form.apiMethod || form.apiPath || form.apiDescription
        ? { method: form.apiMethod, path: form.apiPath, description: form.apiDescription }
        : null,
      databaseInfo: form.databaseTables || form.databaseDescription
        ? {
            tables: form.databaseTables.split(',').map(value => value.trim()).filter(Boolean),
            description: form.databaseDescription
          }
        : null
    };

    try {
      const json = await request(editingId ? `/api/modules/${editingId}` : '/api/modules', {
        method: editingId ? 'PUT' : 'POST',
        body: JSON.stringify(payload)
      });
      setModules(previous => {
        const index = previous.findIndex(module => module.id === json.data.id);
        if (index < 0) return [json.data, ...previous];
        return previous.map(module => module.id === json.data.id ? json.data : module);
      });
      onNotify?.(editingId ? 'Module updated.' : 'Module created.');
      resetForm();
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setSaving(false);
    }
  }

  async function setStatus(module, status) {
    try {
      const json = await request(`/api/modules/${module.id}`, {
        method: 'PUT',
        body: JSON.stringify({ status })
      });
      setModules(previous => previous.map(item => item.id === module.id ? json.data : item));
      onNotify?.(`Module ${status === 'active' ? 'enabled' : 'disabled'}.`);
    } catch (statusError) {
      setError(statusError.message);
    }
  }

  async function deleteModule(module) {
    if (!window.confirm(`Delete "${module.name}"? Its audit history will be retained.`)) return;
    try {
      const json = await request(`/api/modules/${module.id}`, { method: 'DELETE' });
      setModules(previous => previous.map(item => item.id === module.id ? json.data : item));
      if (editingId === module.id) resetForm();
      onNotify?.('Module deleted and retained in history.');
    } catch (deleteError) {
      setError(deleteError.message);
    }
  }

  return (
    <div className="space-y-5">
      <header className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-blue-700">System configuration</p>
            <h2 className="mt-1 text-xl font-bold text-slate-900">Dynamic Module Catalog</h2>
            <p className="mt-1 max-w-3xl text-sm text-slate-500">
              Create modules as database records, assign them to departments/designations, and configure their available actions.
            </p>
          </div>
          <span className="rounded-full bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700">
            {modules.filter(module => module.status === 'active').length} active
          </span>
        </div>
      </header>

      {error && (
        <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
          {error}
        </div>
      )}

      <form onSubmit={saveModule} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3">
          <div>
            <h3 className="text-sm font-bold text-slate-900">{editingId ? 'Update module' : 'Create module'}</h3>
            <p className="mt-1 text-xs text-slate-500">Changes update the permission tree and relevant dashboards from the database.</p>
          </div>
          {editingId && (
            <button type="button" onClick={resetForm} className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50">
              Cancel edit
            </button>
          )}
        </div>

        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          <label className="text-xs font-semibold text-slate-700">
            Module name
            <input required minLength={2} maxLength={100} value={form.name} onChange={event => updateForm('name', event.target.value)} className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-normal outline-none focus:border-blue-500" />
          </label>
          <label className="text-xs font-semibold text-slate-700">
            Icon key
            <input maxLength={32} value={form.icon} onChange={event => updateForm('icon', event.target.value)} className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-normal outline-none focus:border-blue-500" />
          </label>
          <label className="text-xs font-semibold text-slate-700 xl:col-span-2">
            Description
            <input maxLength={1000} value={form.description} onChange={event => updateForm('description', event.target.value)} className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-normal outline-none focus:border-blue-500" />
          </label>
        </div>

        <div>
          <div className="mb-2 text-xs font-semibold text-slate-700">Available permission actions</div>
          <div className="flex flex-wrap gap-2">
            {ACTION_OPTIONS.map(action => (
              <label key={action} className={`inline-flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold capitalize ${form.actions.includes(action) ? 'border-blue-200 bg-blue-50 text-blue-800' : 'border-slate-200 text-slate-500'}`}>
                <input type="checkbox" checked={form.actions.includes(action)} onChange={() => toggleAction(action)} className="accent-blue-600" />
                {action}
              </label>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <div className="text-xs font-semibold text-slate-700">Department, sub-department &amp; designation assignments</div>
            {canAssignModules && (
              <button type="button" onClick={() => updateForm('assignments', [...form.assignments, emptyAssignment()])} className="rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-700 hover:bg-blue-100">
                + Add assignment
              </button>
            )}
          </div>
          {!canAssignModules && <p className="text-[11px] text-amber-700">Your role can manage module details but cannot change department assignments.</p>}
          {form.assignments.map((assignment, index) => {
            const department = departments.find(item => item.id === assignment.departmentId);
            const subDepartments = department?.subDepartments || [];
            const availableDesignations = (department?.directDesignations || [])
              .concat(subDepartments.flatMap(subDepartment => subDepartment.designations || []))
              .filter(designation =>
                (!assignment.subDepartmentId || designation.subDepartmentId === assignment.subDepartmentId) &&
                (!assignment.subDepartmentId || designation.departmentId === assignment.departmentId)
              );
            return (
              <div key={index} className="grid gap-2 rounded-xl border border-slate-100 bg-slate-50/70 p-3 md:grid-cols-3">
                <select aria-label="Assigned department" value={assignment.departmentId} disabled={!canAssignModules} onChange={event => updateAssignment(index, 'departmentId', event.target.value)} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs disabled:bg-slate-100">
                  <option value="">Select department</option>
                  {departments.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
                </select>
                <select aria-label="Assigned sub-department" value={assignment.subDepartmentId} onChange={event => updateAssignment(index, 'subDepartmentId', event.target.value)} disabled={!department || !canAssignModules} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs disabled:bg-slate-100">
                  <option value="">All sub-departments</option>
                  {subDepartments.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
                </select>
                <div className="flex gap-2">
                  <select aria-label="Assigned designation" value={assignment.designationId} onChange={event => updateAssignment(index, 'designationId', event.target.value)} disabled={!department || !canAssignModules} className="min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs disabled:bg-slate-100">
                    <option value="">All designations</option>
                    {availableDesignations.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
                  </select>
                  {canAssignModules && form.assignments.length > 1 && (
                    <button type="button" onClick={() => updateForm('assignments', form.assignments.filter((_, assignmentIndex) => assignmentIndex !== index))} aria-label="Remove assignment" className="rounded-lg border border-rose-200 px-2.5 text-rose-600 hover:bg-rose-50">
                      ×
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <details className="rounded-xl border border-slate-200 p-3">
          <summary className="cursor-pointer text-xs font-semibold text-slate-700">Technical metadata (optional)</summary>
          <div className="mt-3 grid gap-3 md:grid-cols-2">
            <label className="text-xs font-semibold text-slate-700">
              UI route
              <input value={form.route} onChange={event => updateForm('route', event.target.value)} placeholder="/dashboard/module" className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs font-normal" />
            </label>
            <label className="text-xs font-semibold text-slate-700">
              Dependencies (comma-separated)
              <input value={form.dependencies} onChange={event => updateForm('dependencies', event.target.value)} className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs font-normal" />
            </label>
            <label className="text-xs font-semibold text-slate-700">
              API method
              <select value={form.apiMethod} onChange={event => updateForm('apiMethod', event.target.value)} className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs">
                <option value="">Not configured</option>
                {['GET', 'POST', 'PUT', 'PATCH', 'DELETE'].map(method => <option key={method} value={method}>{method}</option>)}
              </select>
            </label>
            <label className="text-xs font-semibold text-slate-700">
              API path
              <input value={form.apiPath} onChange={event => updateForm('apiPath', event.target.value)} placeholder="/api/example" className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs font-normal" />
            </label>
            <label className="text-xs font-semibold text-slate-700 md:col-span-2">
              API description
              <input value={form.apiDescription} onChange={event => updateForm('apiDescription', event.target.value)} className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs font-normal" />
            </label>
            <label className="text-xs font-semibold text-slate-700">
              Database tables (comma-separated)
              <input value={form.databaseTables} onChange={event => updateForm('databaseTables', event.target.value)} className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs font-normal" />
            </label>
            <label className="text-xs font-semibold text-slate-700">
              Database notes
              <input value={form.databaseDescription} onChange={event => updateForm('databaseDescription', event.target.value)} className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs font-normal" />
            </label>
          </div>
          <p className="mt-2 text-[11px] text-slate-500">Enter metadata only—never store API keys, passwords, tokens, or other secrets here.</p>
        </details>

        <div className="flex justify-end gap-2">
          {editingId && <button type="button" onClick={resetForm} className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-600">Cancel</button>}
          <button type="submit" disabled={saving || form.actions.length === 0} className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-bold text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-50">
            {saving ? 'Saving...' : editingId ? 'Save changes' : 'Create module'}
          </button>
        </div>
      </form>

      <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Module registry</h3>
            <p className="mt-1 text-xs text-slate-500">Inactive and deleted records remain visible here for auditability.</p>
          </div>
          <input value={search} onChange={event => setSearch(event.target.value)} placeholder="Search module catalog..." className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs sm:max-w-xs" />
        </div>
        {loading ? (
          <div className="py-8 text-center text-sm text-slate-500">Loading modules…</div>
        ) : filteredModules.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500">No modules match this search.</div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filteredModules.map(module => (
              <article key={module.id} className="flex flex-col gap-3 py-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="flex min-w-0 gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700"><Icon name={module.icon} className="h-5 w-5" /></span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="text-sm font-bold text-slate-900">{module.name}</h4>
                      <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${module.status === 'active' ? 'bg-emerald-50 text-emerald-700' : module.status === 'deleted' ? 'bg-rose-50 text-rose-700' : 'bg-slate-100 text-slate-600'}`}>{module.status}</span>
                    </div>
                    <p className="mt-1 text-xs text-slate-500">{module.description || 'No description'}</p>
                    <p className="mt-1 text-[11px] text-slate-400">
                      {module.assignments.map(assignment => `${assignment.departmentName}${assignment.subDepartmentName ? ` / ${assignment.subDepartmentName}` : ''}${assignment.designationName ? ` / ${assignment.designationName}` : ''}`).join(' · ') || 'Unassigned'}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1">
                      {module.actions.map(action => <span key={action} className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-semibold capitalize text-slate-600">{action}</span>)}
                    </div>
                  </div>
                </div>
                <div className="flex shrink-0 flex-wrap gap-2">
                  {module.status !== 'deleted' && (
                    <>
                      <button type="button" onClick={() => startEdit(module)} className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50">Edit</button>
                      <button type="button" onClick={() => setStatus(module, module.status === 'active' ? 'inactive' : 'active')} className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50">{module.status === 'active' ? 'Disable' : 'Enable'}</button>
                      <button type="button" onClick={() => deleteModule(module)} className="rounded-lg border border-rose-200 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-50">Delete</button>
                    </>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
