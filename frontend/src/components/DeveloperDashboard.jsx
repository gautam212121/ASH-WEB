'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { API_BASE } from '@/lib/api';

async function loadOverview() {
  const response = await fetch(`${API_BASE}/api/developer/overview`, { credentials: 'include' });
  const json = await response.json().catch(() => null);
  if (!response.ok || !json?.success) {
    throw new Error(json?.error || `Unable to load developer inventory (${response.status})`);
  }
  return json.data;
}

const EMPTY_MODULES = [];

function formatDate(value) {
  if (!value) return '—';
  return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value));
}

export default function DeveloperDashboard({ canCreateWorkItems = false, canEditWorkItems = false }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [workItemForm, setWorkItemForm] = useState({
    type: 'task',
    title: '',
    description: '',
    priority: 'medium',
    moduleId: ''
  });
  const [savingWorkItem, setSavingWorkItem] = useState(false);
  const [workItemError, setWorkItemError] = useState('');

  useEffect(() => {
    let active = true;
    loadOverview()
      .then(result => {
        if (active) setData(result);
      })
      .catch(loadError => {
        if (active) setError(loadError.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const modules = data?.modules ?? EMPTY_MODULES;
  const filteredModules = useMemo(() => {
    const term = search.trim().toLowerCase();
    return modules.filter(module => {
      const matchesDepartment = departmentFilter === 'all' ||
        module.assignments.some(assignment => assignment.departmentId === departmentFilter);
      const matchesStatus = statusFilter === 'all' || module.status === statusFilter;
      const matchesSearch = !term ||
        `${module.name} ${module.description || ''} ${module.key} ${module.assignments.map(assignment => assignment.departmentName).join(' ')}`.toLowerCase().includes(term);
      return matchesDepartment && matchesStatus && matchesSearch;
    });
  }, [departmentFilter, modules, search, statusFilter]);

  if (loading) {
    return <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">Loading system inventory…</div>;
  }

  if (error) {
    return <div role="alert" className="rounded-2xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-800">{error}</div>;
  }

  const departments = data?.departments || [];
  const designations = data?.designations || [];
  const activeCount = modules.filter(module => module.status === 'active').length;
  const revisions = data?.revisions || [];
  const workItems = data?.workItems || [];

  async function submitWorkItem(event) {
    event.preventDefault();
    setSavingWorkItem(true);
    setWorkItemError('');
    try {
      const response = await fetch(`${API_BASE}/api/developer/work-items`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(workItemForm)
      });
      const json = await response.json().catch(() => null);
      if (!response.ok || !json?.success) throw new Error(json?.error || 'Failed to create development item.');
      setData(previous => ({
        ...previous,
        workItems: [{ ...json.data, creator: 'You' }, ...(previous.workItems || [])]
      }));
      setWorkItemForm({ type: 'task', title: '', description: '', priority: 'medium', moduleId: '' });
    } catch (submitError) {
      setWorkItemError(submitError.message);
    } finally {
      setSavingWorkItem(false);
    }
  }

  async function updateWorkItem(item, changes) {
    setWorkItemError('');
    try {
      const response = await fetch(`${API_BASE}/api/developer/work-items/${item.id}`, {
        method: 'PATCH',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(changes)
      });
      const json = await response.json().catch(() => null);
      if (!response.ok || !json?.success) throw new Error(json?.error || 'Failed to update development item.');
      setData(previous => ({
        ...previous,
        workItems: previous.workItems.map(existing =>
          existing.id === item.id ? { ...json.data, creator: item.creator } : existing
        )
      }));
    } catch (updateError) {
      setWorkItemError(updateError.message);
    }
  }

  return (
    <div className="space-y-5">
      <header className="rounded-2xl border border-slate-200 bg-gradient-to-br from-slate-950 to-slate-800 p-6 text-white shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-cyan-300">Engineering · Read-only inventory</p>
            <h2 className="mt-2 text-2xl font-bold">Developer System Dashboard</h2>
            <p className="mt-2 max-w-2xl text-sm text-slate-300">
              Department structure, module configuration, role grants, and technical change history in one place.
            </p>
          </div>
          <span className="w-fit rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1.5 text-xs font-semibold text-emerald-200">
            Sensitive business records excluded
          </span>
        </div>
      </header>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[
          ['Departments', departments.length],
          ['Sub-departments', departments.reduce((total, department) => total + department.subDepartments.length, 0)],
          ['Designations', designations.length],
          ['Active modules', activeCount]
        ].map(([label, value]) => (
          <article key={label} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="text-xs font-semibold text-slate-500">{label}</p>
            <p className="mt-2 text-2xl font-bold text-slate-900">{value}</p>
          </article>
        ))}
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-4 flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Module catalog &amp; technical configuration</h3>
            <p className="mt-1 text-xs text-slate-500">New and updated catalog entries appear here from the database.</p>
          </div>
          <div className="grid gap-2 sm:grid-cols-3">
            <input value={search} onChange={event => setSearch(event.target.value)} placeholder="Search modules..." className="rounded-lg border border-slate-300 px-3 py-2 text-xs" />
            <select value={departmentFilter} onChange={event => setDepartmentFilter(event.target.value)} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs">
              <option value="all">All departments</option>
              {departments.map(department => <option key={department.id} value={department.id}>{department.name}</option>)}
            </select>
            <select value={statusFilter} onChange={event => setStatusFilter(event.target.value)} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs">
              <option value="all">All statuses</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
              <option value="deleted">Deleted</option>
            </select>
          </div>
        </div>

        {filteredModules.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500">No modules match these filters.</div>
        ) : (
          <div className="grid gap-3 lg:grid-cols-2">
            {filteredModules.map(module => (
              <article key={module.id} className="rounded-xl border border-slate-200 p-4 transition hover:border-blue-200">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h4 className="font-semibold text-slate-900">{module.name}</h4>
                    <p className="mt-1 text-xs leading-5 text-slate-500">{module.description || 'No description supplied.'}</p>
                  </div>
                  <span className={`shrink-0 rounded-full px-2 py-1 text-[10px] font-bold uppercase ${module.status === 'active' ? 'bg-emerald-50 text-emerald-700' : module.status === 'deleted' ? 'bg-rose-50 text-rose-700' : 'bg-slate-100 text-slate-600'}`}>
                    {module.status}
                  </span>
                </div>
                <dl className="mt-3 grid gap-x-4 gap-y-2 border-t border-slate-100 pt-3 text-xs sm:grid-cols-2">
                  <div><dt className="text-slate-400">Key</dt><dd className="mt-0.5 break-all font-mono text-slate-700">{module.key}</dd></div>
                  <div><dt className="text-slate-400">Created</dt><dd className="mt-0.5 text-slate-700">{formatDate(module.createdAt)}</dd></div>
                  <div><dt className="text-slate-400">Last updated</dt><dd className="mt-0.5 text-slate-700">{formatDate(module.updatedAt)}</dd></div>
                  <div><dt className="text-slate-400">Assigned department / designation</dt><dd className="mt-0.5 text-slate-700">{module.assignments.map(assignment => `${assignment.departmentName}${assignment.subDepartmentName ? ` / ${assignment.subDepartmentName}` : ''}${assignment.designationName ? ` / ${assignment.designationName}` : ''}`).join(', ') || 'Unassigned'}</dd></div>
                </dl>
                <div className="mt-3">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Configured permissions</p>
                  <div className="mt-1.5 flex flex-wrap gap-1">
                    {module.actions.map(action => <span key={action} className="rounded bg-blue-50 px-2 py-1 text-[10px] font-semibold capitalize text-blue-700">{action}</span>)}
                  </div>
                </div>
                <details className="mt-3 border-t border-slate-100 pt-3">
                  <summary className="cursor-pointer text-xs font-semibold text-slate-600">Dependencies &amp; technical metadata</summary>
                  <div className="mt-2 space-y-2 text-xs">
                    <p><span className="font-semibold text-slate-500">Dependencies:</span> <span className="text-slate-700">{module.dependencies.join(', ') || 'None listed'}</span></p>
                    <p><span className="font-semibold text-slate-500">UI route:</span> <span className="font-mono text-slate-700">{module.route || 'Not configured'}</span></p>
                    <p><span className="font-semibold text-slate-500">API:</span> <span className="text-slate-700">{module.apiInfo ? `${module.apiInfo.method || ''} ${module.apiInfo.path || ''} ${module.apiInfo.description || ''}` : 'Not configured'}</span></p>
                    <p><span className="font-semibold text-slate-500">Database:</span> <span className="text-slate-700">{module.databaseInfo ? `${module.databaseInfo.tables.join(', ') || 'No tables listed'}${module.databaseInfo.description ? ` — ${module.databaseInfo.description}` : ''}` : 'Not configured'}</span></p>
                  </div>
                </details>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Development work queue</h3>
            <p className="mt-1 text-xs text-slate-500">Track technical tasks, bugs, feature requests, and implementation requirements.</p>
          </div>
          <div className="flex flex-wrap gap-2 text-[11px]">
            <span className="rounded-full bg-amber-50 px-2.5 py-1 font-semibold text-amber-800">{workItems.filter(item => item.status === 'pending' || item.status === 'in_progress').length} pending</span>
            <span className="rounded-full bg-emerald-50 px-2.5 py-1 font-semibold text-emerald-800">{workItems.filter(item => item.status === 'completed').length} completed</span>
            <span className="rounded-full bg-rose-50 px-2.5 py-1 font-semibold text-rose-800">{workItems.filter(item => item.type === 'bug').length} bugs</span>
            <span className="rounded-full bg-blue-50 px-2.5 py-1 font-semibold text-blue-800">{workItems.filter(item => item.type === 'feature_request').length} feature requests</span>
          </div>
        </div>

        {canCreateWorkItems && (
          <form onSubmit={submitWorkItem} className="grid gap-2 rounded-xl border border-slate-100 bg-slate-50 p-3 md:grid-cols-2 xl:grid-cols-5">
            <select value={workItemForm.type} onChange={event => setWorkItemForm(previous => ({ ...previous, type: event.target.value }))} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs">
              <option value="task">Development task</option>
              <option value="bug">Bug report</option>
              <option value="feature_request">Feature request</option>
              <option value="technical_requirement">Technical requirement</option>
            </select>
            <input required minLength={3} maxLength={160} value={workItemForm.title} onChange={event => setWorkItemForm(previous => ({ ...previous, title: event.target.value }))} placeholder="Title" className="rounded-lg border border-slate-300 px-3 py-2 text-xs xl:col-span-2" />
            <select value={workItemForm.priority} onChange={event => setWorkItemForm(previous => ({ ...previous, priority: event.target.value }))} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs">
              {['low', 'medium', 'high', 'critical'].map(priority => <option key={priority} value={priority}>{priority}</option>)}
            </select>
            <button type="submit" disabled={savingWorkItem} className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-bold text-white disabled:opacity-50">
              {savingWorkItem ? 'Adding…' : 'Add work item'}
            </button>
            <textarea maxLength={4000} value={workItemForm.description} onChange={event => setWorkItemForm(previous => ({ ...previous, description: event.target.value }))} placeholder="Technical details / acceptance criteria" className="min-h-16 rounded-lg border border-slate-300 px-3 py-2 text-xs md:col-span-2 xl:col-span-3" />
            <select value={workItemForm.moduleId} onChange={event => setWorkItemForm(previous => ({ ...previous, moduleId: event.target.value }))} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs">
              <option value="">No linked module</option>
              {modules.filter(module => module.status === 'active').map(module => <option key={module.id} value={module.id}>{module.name}</option>)}
            </select>
          </form>
        )}

        {workItemError && <p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800">{workItemError}</p>}
        {workItems.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 p-6 text-center text-xs text-slate-500">No development work items have been created.</div>
        ) : (
          <div className="space-y-2">
            {workItems.map(item => (
              <article key={item.id} className="flex flex-col gap-3 rounded-xl border border-slate-100 p-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`rounded px-2 py-0.5 text-[10px] font-bold uppercase ${item.type === 'bug' ? 'bg-rose-50 text-rose-700' : item.type === 'feature_request' ? 'bg-blue-50 text-blue-700' : item.type === 'technical_requirement' ? 'bg-purple-50 text-purple-700' : 'bg-slate-100 text-slate-600'}`}>{item.type.replaceAll('_', ' ')}</span>
                    <h4 className="text-sm font-semibold text-slate-800">{item.title}</h4>
                    <span className="text-[10px] uppercase text-slate-400">{item.priority}</span>
                  </div>
                  {item.description && <p className="mt-1 text-xs text-slate-500">{item.description}</p>}
                  <p className="mt-1 text-[10px] text-slate-400">
                    {item.module?.name ? `${item.module.name} · ` : ''}Created by {item.creator || 'System'} · {formatDate(item.createdAt)}
                  </p>
                </div>
                {canEditWorkItems ? (
                  <select value={item.status} onChange={event => updateWorkItem(item, { status: event.target.value })} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold capitalize text-slate-700">
                    {['pending', 'in_progress', 'completed', 'blocked'].map(status => <option key={status} value={status}>{status.replaceAll('_', ' ')}</option>)}
                  </select>
                ) : (
                  <span className="rounded-full bg-slate-100 px-3 py-1 text-[10px] font-bold uppercase text-slate-600">{item.status.replaceAll('_', ' ')}</span>
                )}
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="grid gap-5 xl:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="text-sm font-bold text-slate-900">Department hierarchy</h3>
          <div className="mt-3 space-y-2">
            {departments.map(department => (
              <details key={department.id} className="rounded-xl border border-slate-100 bg-slate-50/60 px-3 py-2">
                <summary className="cursor-pointer text-sm font-semibold text-slate-800">
                  {department.name}<span className="ml-2 text-xs font-normal text-slate-500">{department.subDepartments.length} sub-departments · {department.designations.length} designations</span>
                </summary>
                <div className="mt-2 space-y-2 pl-3">
                  {department.subDepartments.map(subDepartment => (
                    <div key={subDepartment.id} className="border-l-2 border-blue-100 pl-3">
                      <p className="text-xs font-semibold text-slate-700">{subDepartment.name}</p>
                      <p className="mt-1 text-[11px] text-slate-500">{subDepartment.designations.map(item => item.name).join(', ') || 'No designations'}</p>
                    </div>
                  ))}
                  {department.designations.length > 0 && (
                    <p className="text-[11px] text-slate-500">Department-level: {department.designations.map(item => item.name).join(', ')}</p>
                  )}
                  {department.subDepartments.length === 0 && department.designations.length === 0 && <p className="text-xs text-slate-500">No sub-departments or designations yet.</p>}
                </div>
              </details>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Module change history</h3>
              <p className="mt-1 text-xs text-slate-500">Create, update, delete, and actor timestamps.</p>
            </div>
            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-bold text-slate-600">{revisions.length} events</span>
          </div>
          <div className="mt-3 max-h-[440px] space-y-2 overflow-y-auto">
            {revisions.length === 0 ? (
              <p className="rounded-xl bg-slate-50 p-4 text-xs text-slate-500">No module changes have been recorded yet.</p>
            ) : revisions.map(revision => (
              <article key={revision.id} className="rounded-xl border border-slate-100 p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-slate-800">{revision.moduleName} <span className="font-normal text-slate-500">was {revision.action}</span></p>
                  <time className="text-[10px] text-slate-400">{formatDate(revision.createdAt)}</time>
                </div>
                <p className="mt-1 text-[11px] text-slate-500">By {revision.actor}</p>
                {revision.after?.status && <p className="mt-1 text-[11px] text-slate-500">Status: {revision.after.status}</p>}
              </article>
            ))}
          </div>
          <div className="mt-5 border-t border-slate-100 pt-4">
            <h4 className="text-xs font-bold text-slate-800">Development activity</h4>
            <div className="mt-2 max-h-52 space-y-2 overflow-y-auto">
              {(data?.activityEvents || []).length === 0 ? (
                <p className="rounded-xl bg-slate-50 p-3 text-xs text-slate-500">No technical activity recorded yet.</p>
              ) : data.activityEvents.map(event => (
                <div key={event.id} className="rounded-lg bg-slate-50 px-3 py-2">
                  <p className="text-xs font-semibold text-slate-700">{event.details?.title || event.details?.moduleName || event.action}</p>
                  <p className="mt-0.5 text-[10px] text-slate-500">{event.action.replaceAll('_', ' ')} · {event.actor} · {formatDate(event.createdAt)}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <aside className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-5 text-amber-900">
        Developer inventory is restricted to system structure, module configuration, permission metadata, and technical change history. It does not include salaries, private HR documents, or financial transactions. Those require separate Admin-granted permissions and APIs.
      </aside>
    </div>
  );
}
