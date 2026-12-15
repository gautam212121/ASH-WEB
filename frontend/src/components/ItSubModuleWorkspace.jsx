'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { apiClient } from '../lib/api';
import {
  IT_SUB_MODULE_CONFIGS,
  parseItDescription,
  serializeItDescription
} from '../lib/itSubModules';

const STATUS_LABELS = {
  pending: 'Pending / Open',
  in_progress: 'In Progress',
  completed: 'Completed',
  blocked: 'Blocked'
};

const PROJECT_STATUS_LABELS = {
  planning: 'Planning',
  in_progress: 'In Progress',
  on_hold: 'On Hold',
  completed: 'Completed',
  cancelled: 'Cancelled'
};

function badgeClass(val) {
  const s = String(val || '').toLowerCase();
  if (s === 'completed' || s === 'approved') return 'bg-emerald-50 text-emerald-700 border-emerald-200';
  if (s === 'in_progress' || s === 'planning') return 'bg-blue-50 text-blue-700 border-blue-200';
  if (s === 'blocked' || s === 'critical' || s === 'cancelled') return 'bg-rose-50 text-rose-700 border-rose-200';
  if (s === 'high' || s === 'on_hold') return 'bg-amber-50 text-amber-800 border-amber-200';
  return 'bg-slate-100 text-slate-700 border-slate-200';
}

function downloadCsv(filename, headers, rows) {
  const escape = v => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const csv = [headers.map(escape).join(','), ...rows.map(r => r.map(escape).join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export default function ItSubModuleWorkspace({
  config,
  subModule,
  teamMembers = [],
  canCreate = true,
  canEdit = true,
  canDelete = true,
  canExport = true,
  onNavigateItModule,
  onNotify
}) {
  const moduleKey = subModule?.id || config.key;
  const headers = useMemo(() => ({ 'x-it-module-key': moduleKey }), [moduleKey]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [dashGroup, setDashGroup] = useState('all');

  // Shared state
  const [overview, setOverview] = useState(null);
  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [items, setItems] = useState([]);
  const [performanceRows, setPerformanceRows] = useState([]);
  const [pingResult, setPingResult] = useState(null);
  const [pinging, setPinging] = useState(false);

  // Modal state for Work Items / Projects / Tasks
  const [showItemModal, setShowItemModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [itemForm, setItemForm] = useState({
    title: '',
    status: 'pending',
    priority: 'medium',
    moduleId: '',
    notes: '',
    meta: {}
  });

  const [showProjectModal, setShowProjectModal] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [projectForm, setProjectForm] = useState({
    name: '',
    description: '',
    status: 'planning',
    priority: 'medium',
    startDate: '',
    endDate: '',
    budget: ''
  });

  const [showTaskModal, setShowTaskModal] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [taskForm, setTaskForm] = useState({
    title: '',
    projectId: '',
    assignedToId: '',
    status: 'pending',
    priority: 'medium',
    dueDate: '',
    description: ''
  });

  const [assignForm, setAssignForm] = useState({
    projectId: '',
    memberId: '',
    role: 'Full-Stack Developer'
  });

  const [saving, setSaving] = useState(false);
  const [modalError, setModalError] = useState('');

  const fetchWorkspaceData = useCallback(async () => {
    if (config.mode === 'dashboard' || config.mode === 'reports') {
      const [ovRes, projRes, taskRes, itemRes] = await Promise.all([
        apiClient('/api/it/overview', { headers }),
        apiClient('/api/it/projects', { headers }),
        apiClient('/api/it/tasks', { headers }),
        apiClient(config.mode === 'reports' ? '/api/it/items?type=dev_report' : '/api/it/items', { headers })
      ]);
      return {
        overview: ovRes.data || null,
        projects: projRes.data || [],
        tasks: taskRes.data || [],
        items: itemRes.data || []
      };
    }
    if (config.mode === 'projects' || config.mode === 'project_assignments') {
      const [projRes, ovRes] = await Promise.all([
        apiClient('/api/it/projects', { headers }),
        apiClient('/api/it/overview', { headers })
      ]);
      return { projects: projRes.data || [], overview: ovRes.data || null };
    }
    if (config.mode === 'tasks') {
      const [taskRes, projRes, ovRes] = await Promise.all([
        apiClient('/api/it/tasks', { headers }),
        apiClient('/api/it/projects', { headers }),
        apiClient('/api/it/overview', { headers })
      ]);
      return { tasks: taskRes.data || [], projects: projRes.data || [], overview: ovRes.data || null };
    }
    if (config.mode === 'performance') {
      const perfRes = await apiClient('/api/it/performance', { headers });
      return { performanceRows: perfRes.data || [] };
    }
    const [itemRes, ovRes] = await Promise.all([
      apiClient(`/api/it/items?type=${encodeURIComponent(config.itemType || 'task')}`, { headers }),
      apiClient('/api/it/overview', { headers })
    ]);
    return { items: itemRes.data || [], overview: ovRes.data || null };
  }, [config.itemType, config.mode, headers]);

  const loadWorkspaceData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchWorkspaceData();
      if (data.overview !== undefined) setOverview(data.overview);
      if (data.projects !== undefined) setProjects(data.projects);
      if (data.tasks !== undefined) setTasks(data.tasks);
      if (data.items !== undefined) setItems(data.items);
      if (data.performanceRows !== undefined) setPerformanceRows(data.performanceRows);
    } catch (err) {
      setError(err.message || `Failed to load ${config.name}`);
    } finally {
      setLoading(false);
    }
  }, [config.name, fetchWorkspaceData]);

  useEffect(() => {
    let active = true;
    fetchWorkspaceData()
      .then(data => {
        if (!active) return;
        setError('');
        if (data.overview !== undefined) setOverview(data.overview);
        if (data.projects !== undefined) setProjects(data.projects);
        if (data.tasks !== undefined) setTasks(data.tasks);
        if (data.items !== undefined) setItems(data.items);
        if (data.performanceRows !== undefined) setPerformanceRows(data.performanceRows);
      })
      .catch(err => {
        if (active) setError(err.message || `Failed to load ${config.name}`);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [config.name, fetchWorkspaceData]);

  const effectiveTeamMembers = overview?.teamMembers?.length ? overview.teamMembers : teamMembers;

  const itModulesList = overview?.itModules || [];
  const metaFields = config.metaFields || [];

  // ========================================================
  // WORK ITEMS HANDLERS
  // ========================================================
  function openCreateItem() {
    setEditingItem(null);
    setModalError('');
    setItemForm({
      title: '',
      status: 'pending',
      priority: 'medium',
      moduleId: subModule?.moduleId || '',
      notes: '',
      meta: {}
    });
    setShowItemModal(true);
  }

  function openEditItem(item) {
    const parsed = parseItDescription(item.description, metaFields);
    setEditingItem(item);
    setModalError('');
    setItemForm({
      title: item.title || '',
      status: item.status || 'pending',
      priority: item.priority || 'medium',
      moduleId: item.moduleId || '',
      notes: parsed.notes,
      meta: parsed.meta
    });
    setShowItemModal(true);
  }

  async function saveWorkItem(e) {
    e.preventDefault();
    setSaving(true);
    setModalError('');
    try {
      const description = serializeItDescription(itemForm.notes, itemForm.meta, metaFields);
      const itemType = config.mode === 'reports' ? 'dev_report' : (config.itemType || 'task');
      if (editingItem) {
        await apiClient(`/api/it/items/${editingItem.id}`, {
          method: 'PATCH',
          headers,
          body: {
            title: itemForm.title,
            status: itemForm.status,
            priority: itemForm.priority,
            moduleId: itemForm.moduleId || null,
            description
          }
        });
        onNotify?.(`Updated "${itemForm.title}"`);
      } else {
        await apiClient('/api/it/items', {
          method: 'POST',
          headers,
          body: {
            type: itemType,
            title: itemForm.title,
            status: itemForm.status,
            priority: itemForm.priority,
            moduleId: itemForm.moduleId || null,
            description
          }
        });
        onNotify?.(`Created "${itemForm.title}"`);
      }
      setShowItemModal(false);
      await loadWorkspaceData();
    } catch (err) {
      setModalError(err.message || 'Failed to save item');
    } finally {
      setSaving(false);
    }
  }

  async function quickUpdateItemStatus(item, nextStatus) {
    try {
      await apiClient(`/api/it/items/${item.id}`, {
        method: 'PATCH',
        headers,
        body: { status: nextStatus }
      });
      onNotify?.(`Updated "${item.title}" to ${STATUS_LABELS[nextStatus] || nextStatus}`);
      await loadWorkspaceData();
    } catch (err) {
      onNotify?.(err.message || 'Failed to update status');
    }
  }

  async function deleteWorkItem(item) {
    if (!window.confirm(`Delete "${item.title}"?`)) return;
    try {
      await apiClient(`/api/it/items/${item.id}`, { method: 'DELETE', headers });
      onNotify?.(`Deleted "${item.title}"`);
      await loadWorkspaceData();
    } catch (err) {
      onNotify?.(err.message || 'Failed to delete item');
    }
  }

  // ========================================================
  // PROJECT & ASSIGNMENT HANDLERS
  // ========================================================
  function openCreateProject() {
    setEditingProject(null);
    setModalError('');
    setProjectForm({
      name: '',
      description: '',
      status: 'planning',
      priority: 'medium',
      startDate: '',
      endDate: '',
      budget: ''
    });
    setShowProjectModal(true);
  }

  function openEditProject(proj) {
    setEditingProject(proj);
    setModalError('');
    setProjectForm({
      name: proj.name || '',
      description: proj.description || '',
      status: proj.status || 'planning',
      priority: proj.priority || 'medium',
      startDate: proj.startDate || '',
      endDate: proj.endDate || '',
      budget: proj.budget ?? ''
    });
    setShowProjectModal(true);
  }

  async function saveProject(e) {
    e.preventDefault();
    setSaving(true);
    setModalError('');
    try {
      if (editingProject) {
        await apiClient(`/api/it/projects/${editingProject.id}`, {
          method: 'PATCH',
          headers,
          body: projectForm
        });
        onNotify?.(`Updated project "${projectForm.name}"`);
      } else {
        await apiClient('/api/it/projects', {
          method: 'POST',
          headers,
          body: projectForm
        });
        onNotify?.(`Created project "${projectForm.name}"`);
      }
      setShowProjectModal(false);
      await loadWorkspaceData();
    } catch (err) {
      setModalError(err.message || 'Failed to save project');
    } finally {
      setSaving(false);
    }
  }

  async function deleteProject(proj) {
    if (!window.confirm(`Delete project "${proj.name}"?`)) return;
    try {
      await apiClient(`/api/it/projects/${proj.id}`, { method: 'DELETE', headers });
      onNotify?.(`Deleted project "${proj.name}"`);
      await loadWorkspaceData();
    } catch (err) {
      onNotify?.(err.message || 'Failed to delete project');
    }
  }

  async function handleAssignMember(e) {
    e.preventDefault();
    if (!assignForm.projectId || !assignForm.memberId) return;
    setSaving(true);
    try {
      await apiClient(`/api/it/projects/${assignForm.projectId}/assignments`, {
        method: 'POST',
        headers,
        body: { memberId: assignForm.memberId, role: assignForm.role }
      });
      onNotify?.('Member assigned to project');
      setAssignForm(prev => ({ ...prev, memberId: '' }));
      await loadWorkspaceData();
    } catch (err) {
      onNotify?.(err.message || 'Failed to assign member');
    } finally {
      setSaving(false);
    }
  }

  async function handleRemoveAssignment(projectId, memberId) {
    try {
      await apiClient(`/api/it/projects/${projectId}/assignments/${memberId}`, {
        method: 'DELETE',
        headers
      });
      onNotify?.('Removed member from project');
      await loadWorkspaceData();
    } catch (err) {
      onNotify?.(err.message || 'Failed to remove assignment');
    }
  }

  // ========================================================
  // TASK HANDLERS
  // ========================================================
  function openCreateTask() {
    setEditingTask(null);
    setModalError('');
    setTaskForm({
      title: '',
      projectId: projects[0]?.id || '',
      assignedToId: '',
      status: 'pending',
      priority: 'medium',
      dueDate: '',
      description: ''
    });
    setShowTaskModal(true);
  }

  function openEditTask(task) {
    setEditingTask(task);
    setModalError('');
    setTaskForm({
      title: task.title || '',
      projectId: task.projectId || '',
      assignedToId: task.assignedToId || '',
      status: task.status || 'pending',
      priority: task.priority || 'medium',
      dueDate: task.dueDate || '',
      description: task.description || ''
    });
    setShowTaskModal(true);
  }

  async function saveTask(e) {
    e.preventDefault();
    setSaving(true);
    setModalError('');
    try {
      if (editingTask) {
        await apiClient(`/api/it/tasks/${editingTask.id}`, {
          method: 'PATCH',
          headers,
          body: taskForm
        });
        onNotify?.(`Updated task "${taskForm.title}"`);
      } else {
        await apiClient('/api/it/tasks', {
          method: 'POST',
          headers,
          body: taskForm
        });
        onNotify?.(`Created task "${taskForm.title}"`);
      }
      setShowTaskModal(false);
      await loadWorkspaceData();
    } catch (err) {
      setModalError(err.message || 'Failed to save task');
    } finally {
      setSaving(false);
    }
  }

  async function deleteTask(task) {
    if (!window.confirm(`Delete task "${task.title}"?`)) return;
    try {
      await apiClient(`/api/it/tasks/${task.id}`, { method: 'DELETE', headers });
      onNotify?.(`Deleted task "${task.title}"`);
      await loadWorkspaceData();
    } catch (err) {
      onNotify?.(err.message || 'Failed to delete task');
    }
  }

  // ========================================================
  // HEALTH PING HANDLER
  // ========================================================
  async function runHealthPing(url = '') {
    setPinging(true);
    try {
      const res = await apiClient('/api/it/health-ping', {
        method: 'POST',
        headers,
        body: { url }
      });
      setPingResult(res);
    } catch (err) {
      setPingResult({ reachable: false, target: url || 'Database', error: err.message });
    } finally {
      setPinging(false);
    }
  }

  // ========================================================
  // FILTERED LISTS
  // ========================================================
  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter(item => {
      if (statusFilter !== 'all' && item.status !== statusFilter) return false;
      if (!q) return true;
      return (
        String(item.title || '').toLowerCase().includes(q) ||
        String(item.description || '').toLowerCase().includes(q) ||
        String(item.moduleName || '').toLowerCase().includes(q)
      );
    });
  }, [items, search, statusFilter]);

  const filteredProjects = useMemo(() => {
    const q = search.trim().toLowerCase();
    return projects.filter(p => {
      if (statusFilter !== 'all' && p.status !== statusFilter) return false;
      if (!q) return true;
      return (
        String(p.name || '').toLowerCase().includes(q) ||
        String(p.description || '').toLowerCase().includes(q)
      );
    });
  }, [projects, search, statusFilter]);

  const filteredTasks = useMemo(() => {
    const q = search.trim().toLowerCase();
    return tasks.filter(t => {
      if (statusFilter !== 'all' && t.status !== statusFilter) return false;
      if (!q) return true;
      return (
        String(t.title || '').toLowerCase().includes(q) ||
        String(t.projectName || '').toLowerCase().includes(q) ||
        String(t.assigneeName || '').toLowerCase().includes(q)
      );
    });
  }, [tasks, search, statusFilter]);

  const filteredPerf = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return performanceRows;
    return performanceRows.filter(r =>
      String(r.name || '').toLowerCase().includes(q) ||
      String(r.department || '').toLowerCase().includes(q) ||
      String(r.designation || '').toLowerCase().includes(q)
    );
  }, [performanceRows, search]);

  return (
    <div className="space-y-5">
      {/* Header Banner */}
      <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="text-[10px] font-extrabold uppercase tracking-wider text-blue-700">IT Department Module</div>
          <h2 className="text-lg font-extrabold text-slate-900 mt-0.5">{config.name}</h2>
          <p className="text-xs text-slate-500 mt-0.5">{config.subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={loadWorkspaceData}
            className="px-3 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold"
          >
            {loading ? 'Loading...' : '↻ Refresh'}
          </button>

          {config.enableHealthPing && (
            <button
              type="button"
              disabled={pinging}
              onClick={() => runHealthPing('')}
              className="px-3 py-2 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold disabled:opacity-50"
            >
              {pinging ? 'Pinging...' : '⚡ DB Health Ping'}
            </button>
          )}

          {config.mode === 'projects' && canCreate && (
            <button
              type="button"
              onClick={openCreateProject}
              className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs"
            >
              + New Project
            </button>
          )}

          {config.mode === 'tasks' && canCreate && (
            <button
              type="button"
              onClick={openCreateTask}
              className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs"
            >
              + New Task
            </button>
          )}

          {(config.mode === 'work_items' || config.mode === 'reports') && canCreate && (
            <button
              type="button"
              onClick={openCreateItem}
              className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs"
            >
              + Add {config.singular || 'Report'}
            </button>
          )}

          {canExport && config.mode !== 'dashboard' && config.mode !== 'project_assignments' && (
            <button
              type="button"
              onClick={() => {
                if (config.mode === 'projects') {
                  downloadCsv('it-projects.csv', ['Name', 'Status', 'Priority', 'Start', 'End', 'Tasks'], filteredProjects.map(p => [p.name, p.status, p.priority, p.startDate, p.endDate, p.taskCount]));
                } else if (config.mode === 'tasks') {
                  downloadCsv('it-tasks.csv', ['Title', 'Project', 'Assignee', 'Priority', 'Status', 'Due Date'], filteredTasks.map(t => [t.title, t.projectName, t.assigneeName, t.priority, t.status, t.dueDate]));
                } else if (config.mode === 'performance') {
                  downloadCsv('it-developer-performance.csv', ['Name', 'Department', 'Projects', 'Tasks Assigned', 'Tasks Completed', 'Completion %', 'Work Items Completed'], filteredPerf.map(r => [r.name, r.department, r.projectsAssigned, r.tasksAssigned, r.tasksCompleted, `${r.taskCompletionRate}%`, r.workItemsCompleted]));
                } else {
                  downloadCsv(`${moduleKey}.csv`, ['Title', 'Status', 'Priority', 'Module', 'Details', 'Updated'], filteredItems.map(i => [i.title, i.status, i.priority, i.moduleName, i.description, i.updatedAt]));
                }
              }}
              className="px-3 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold"
            >
              Export CSV
            </button>
          )}
        </div>
      </div>

      {error && (
        <div role="alert" className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold">
          {error}
        </div>
      )}

      {pingResult && (
        <div className={`p-3.5 rounded-xl border text-xs flex items-center justify-between gap-2 ${
          pingResult.reachable ? 'bg-emerald-50 border-emerald-200 text-emerald-900' : 'bg-rose-50 border-rose-200 text-rose-900'
        }`}>
          <div>
            <strong>{pingResult.target}</strong>:{' '}
            {pingResult.reachable
              ? `Reachable (HTTP ${pingResult.statusCode}, ${pingResult.latencyMs}ms)`
              : `Unreachable (${pingResult.error || `HTTP ${pingResult.statusCode}`})`}
          </div>
          <button type="button" onClick={() => setPingResult(null)} className="font-bold px-2">×</button>
        </div>
      )}

      {/* ==================================================== */}
      {/* MODE 1: IT DASHBOARD                                 */}
      {/* ==================================================== */}
      {config.mode === 'dashboard' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs">
              <div className="text-[11px] font-bold uppercase text-slate-500">Projects</div>
              <div className="text-2xl font-extrabold text-slate-900 mt-1">{overview?.projectCounts?.total || 0}</div>
              <div className="text-[11px] text-blue-700 font-semibold mt-1">
                {overview?.projectCounts?.active || 0} active · {overview?.projectCounts?.completed || 0} completed
              </div>
            </div>
            <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs">
              <div className="text-[11px] font-bold uppercase text-slate-500">Engineering Tasks</div>
              <div className="text-2xl font-extrabold text-slate-900 mt-1">{overview?.taskCounts?.total || 0}</div>
              <div className="text-[11px] text-emerald-700 font-semibold mt-1">
                {overview?.taskCounts?.completed || 0} done · {overview?.taskCounts?.pending || 0} open
              </div>
            </div>
            <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs">
              <div className="text-[11px] font-bold uppercase text-slate-500">Open Bugs & Issues</div>
              <div className="text-2xl font-extrabold text-rose-700 mt-1">
                {((overview?.workItemsByType?.bug?.pending || 0) + (overview?.workItemsByType?.bug?.in_progress || 0) +
                  (overview?.workItemsByType?.issue?.pending || 0) + (overview?.workItemsByType?.issue?.in_progress || 0))}
              </div>
              <div className="text-[11px] text-slate-500 mt-1">
                {(overview?.workItemsByType?.bug?.total || 0)} bugs · {(overview?.workItemsByType?.issue?.total || 0)} issues
              </div>
            </div>
            <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs">
              <div className="text-[11px] font-bold uppercase text-slate-500">Deployments & Releases</div>
              <div className="text-2xl font-extrabold text-indigo-700 mt-1">
                {(overview?.workItemsByType?.deployment?.total || 0) + (overview?.workItemsByType?.release?.total || 0)}
              </div>
              <div className="text-[11px] text-slate-500 mt-1">
                {overview?.workItemsTotal || 0} total IT records
              </div>
            </div>
          </div>

          <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-slate-900">All IT Sub-Modules Short Dashboard ({IT_SUB_MODULE_CONFIGS.length - 1})</h3>
                <p className="text-[11px] text-slate-500">Live Open / Done / Blocked counts across every IT sub-module. Click any card to open.</p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { key: 'all', label: 'All' },
                  { key: 'delivery', label: 'Delivery' },
                  { key: 'code_qa', label: 'Code & QA' },
                  { key: 'infra_docs', label: 'Infra & Docs' },
                  { key: 'reports', label: 'Reports' }
                ].map(grp => (
                  <button
                    key={grp.key}
                    type="button"
                    onClick={() => setDashGroup(grp.key)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition ${
                      dashGroup === grp.key
                        ? 'bg-slate-900 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {grp.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
              {IT_SUB_MODULE_CONFIGS
                .filter(c => c.key !== 'seed_it_it_dashboard')
                .filter(c => dashGroup === 'all' || c.group === dashGroup)
                .map(cfg => {
                  let total = 0;
                  let openCount = 0;
                  let doneCount = 0;
                  let blockedCount = 0;
                  let badgeLabel = 'items';

                  if (cfg.mode === 'projects') {
                    total = overview?.projectCounts?.total || 0;
                    openCount = overview?.projectCounts?.active || 0;
                    doneCount = overview?.projectCounts?.completed || 0;
                    blockedCount = overview?.projectCounts?.onHold || 0;
                    badgeLabel = 'projects';
                  } else if (cfg.mode === 'project_assignments') {
                    total = overview?.projectCounts?.assignments || 0;
                    openCount = overview?.projectCounts?.active || 0;
                    doneCount = overview?.projectCounts?.completed || 0;
                    badgeLabel = 'assigned';
                  } else if (cfg.mode === 'tasks') {
                    total = overview?.taskCounts?.total || 0;
                    openCount = (overview?.taskCounts?.pending || 0) + (overview?.taskCounts?.inProgress || 0);
                    doneCount = overview?.taskCounts?.completed || 0;
                    blockedCount = overview?.taskCounts?.blocked || 0;
                    badgeLabel = 'tasks';
                  } else if (cfg.mode === 'reports') {
                    total = overview?.workItemsTotal || 0;
                    openCount = Object.keys(overview?.workItemsByType || {}).length;
                    doneCount = (overview?.taskCounts?.completed || 0) + (overview?.projectCounts?.completed || 0);
                    badgeLabel = 'tracked';
                  } else if (cfg.mode === 'performance') {
                    total = overview?.teamMembers?.length || 0;
                    doneCount = overview?.taskCounts?.completed || 0;
                    openCount = overview?.taskCounts?.pending || 0;
                    badgeLabel = 'staff';
                  } else if (cfg.itemType) {
                    const bucket = overview?.workItemsByType?.[cfg.itemType] || {};
                    total = bucket.total || 0;
                    openCount = (bucket.pending || 0) + (bucket.in_progress || 0);
                    doneCount = bucket.completed || 0;
                    blockedCount = bucket.blocked || 0;
                  }

                  const pct = total > 0 ? Math.round((doneCount / total) * 100) : 0;
                  const matchedCatalog = itModulesList.find(m => m.key === cfg.key || m.name.toLowerCase() === cfg.name.toLowerCase());
                  return (
                    <button
                      key={cfg.key}
                      type="button"
                      onClick={() => onNavigateItModule?.(matchedCatalog ? `module_${matchedCatalog.id}` : cfg.key, cfg)}
                      className="p-3.5 rounded-xl border border-slate-200 hover:border-blue-400 hover:bg-blue-50/30 text-left transition flex flex-col justify-between space-y-2.5"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-extrabold text-slate-900 truncate">{cfg.name}</span>
                          <span className="px-2 py-0.5 rounded-md bg-slate-900 text-white text-[10px] font-extrabold shrink-0">
                            {total} {badgeLabel}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500 line-clamp-1">{cfg.subtitle}</p>
                      </div>

                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-bold">
                          <span className="px-1.5 py-0.5 rounded bg-blue-50 text-blue-700">Open: {openCount}</span>
                          <span className="px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700">Done: {doneCount}</span>
                          {blockedCount > 0 && (
                            <span className="px-1.5 py-0.5 rounded bg-rose-50 text-rose-700">Blocked: {blockedCount}</span>
                          )}
                          <span className="ml-auto text-slate-400">Open →</span>
                        </div>
                        <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
                          <div className="h-full rounded-full bg-emerald-500 transition-all" style={{ width: `${total > 0 ? Math.max(pct, doneCount > 0 ? 6 : 0) : 0}%` }} />
                        </div>
                      </div>
                    </button>
                  );
                })}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-xs space-y-3">
              <h3 className="text-sm font-bold text-slate-900">Recent Engineering Activity</h3>
              <div className="space-y-2 max-h-72 overflow-y-auto">
                {(overview?.recentActivity || []).length === 0 ? (
                  <div className="text-xs text-slate-400 py-6 text-center">No IT activity logged yet.</div>
                ) : (overview?.recentActivity || []).map(act => (
                  <div key={act.id} className="p-2.5 rounded-lg bg-slate-50 border border-slate-100 text-xs flex justify-between gap-2">
                    <span className="font-medium text-slate-800">{act.message}</span>
                    <span className="text-[10px] text-slate-500 shrink-0">{act.actorName}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-xs space-y-3">
              <h3 className="text-sm font-bold text-slate-900">Recent IT Work Items</h3>
              <div className="space-y-2 max-h-72 overflow-y-auto">
                {(overview?.recentWorkItems || []).length === 0 ? (
                  <div className="text-xs text-slate-400 py-6 text-center">No IT work items created yet.</div>
                ) : (overview?.recentWorkItems || []).map(wi => (
                  <div key={wi.id} className="p-2.5 rounded-lg bg-slate-50 border border-slate-100 text-xs flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="font-bold text-slate-900 truncate">{wi.title}</div>
                      <div className="text-[10px] text-slate-500 uppercase">{wi.type}</div>
                    </div>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${badgeClass(wi.status)}`}>
                      {wi.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================================================== */}
      {/* MODE 2: PROJECT MANAGEMENT                           */}
      {/* ==================================================== */}
      {config.mode === 'projects' && (
        <div className="space-y-4">
          <div className="rounded-xl bg-white border border-slate-200 p-4 flex flex-wrap gap-2.5 items-center justify-between">
            <input
              type="search"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search projects..."
              className="flex-1 min-w-[200px] px-3.5 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs"
            />
            <select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
              className="px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs font-semibold"
            >
              <option value="all">All Statuses</option>
              {Object.entries(PROJECT_STATUS_LABELS).map(([k, v]) => (
                <option key={k} value={k}>{v}</option>
              ))}
            </select>
          </div>

          <div className="rounded-2xl bg-white border border-slate-200 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs min-w-[800px]">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold">
                  <tr>
                    <th className="py-3 px-4">Project</th>
                    <th className="py-3 px-4">Team</th>
                    <th className="py-3 px-4">Timeline</th>
                    <th className="py-3 px-4">Priority</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {loading ? (
                    <tr><td colSpan={6} className="py-8 text-center text-slate-400">Loading projects...</td></tr>
                  ) : filteredProjects.length === 0 ? (
                    <tr><td colSpan={6} className="py-8 text-center text-slate-400">No projects created yet.</td></tr>
                  ) : filteredProjects.map(proj => (
                    <tr key={proj.id} className="hover:bg-slate-50/70">
                      <td className="py-3 px-4">
                        <div className="font-bold text-slate-900">{proj.name}</div>
                        {proj.description && <div className="text-[11px] text-slate-500 line-clamp-1">{proj.description}</div>}
                        <div className="text-[10px] text-slate-400 mt-0.5">{proj.taskCount} tasks</div>
                      </td>
                      <td className="py-3 px-4">
                        {proj.assignments.length === 0 ? (
                          <span className="text-slate-400">Unassigned</span>
                        ) : (
                          <div className="flex flex-wrap gap-1">
                            {proj.assignments.map(a => (
                              <span key={a.id} className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-[10px] font-semibold">
                                {a.name}
                              </span>
                            ))}
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-4 text-slate-600 whitespace-nowrap">
                        {proj.startDate || '—'} → {proj.endDate || '—'}
                      </td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border uppercase ${badgeClass(proj.priority)}`}>
                          {proj.priority}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${badgeClass(proj.status)}`}>
                          {PROJECT_STATUS_LABELS[proj.status] || proj.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right space-x-1.5 whitespace-nowrap">
                        {canEdit && (
                          <button type="button" onClick={() => openEditProject(proj)} className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 font-bold text-slate-800">
                            Edit
                          </button>
                        )}
                        {canDelete && (
                          <button type="button" onClick={() => deleteProject(proj)} className="px-2.5 py-1 rounded-lg text-rose-600 hover:bg-rose-50 font-bold">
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
        </div>
      )}

      {/* ==================================================== */}
      {/* MODE 3: PROJECT ASSIGNMENT                           */}
      {/* ==================================================== */}
      {config.mode === 'project_assignments' && (
        <div className="space-y-4">
          {canEdit && (
            <form onSubmit={handleAssignMember} className="rounded-2xl bg-white border border-slate-200 p-5 shadow-xs grid grid-cols-1 sm:grid-cols-4 gap-3 items-end text-xs">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Select Project *</label>
                <select
                  required
                  value={assignForm.projectId}
                  onChange={e => setAssignForm(f => ({ ...f, projectId: e.target.value }))}
                  className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 font-semibold"
                >
                  <option value="">Choose project</option>
                  {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Assign Team Member *</label>
                <select
                  required
                  value={assignForm.memberId}
                  onChange={e => setAssignForm(f => ({ ...f, memberId: e.target.value }))}
                  className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 font-semibold"
                >
                  <option value="">Choose team member</option>
                  {effectiveTeamMembers.map(m => (
                    <option key={m.id} value={m.id}>{m.name} {m.designation ? `(${m.designation})` : ''}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Project Role</label>
                <input
                  type="text"
                  value={assignForm.role}
                  onChange={e => setAssignForm(f => ({ ...f, role: e.target.value }))}
                  placeholder="Tech Lead / Developer / QA"
                  className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300"
                />
              </div>
              <button type="submit" disabled={saving} className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold disabled:opacity-50">
                {saving ? 'Assigning...' : '+ Assign to Project'}
              </button>
            </form>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {projects.length === 0 ? (
              <div className="md:col-span-2 p-8 rounded-2xl bg-white border border-dashed border-slate-300 text-center text-xs text-slate-500">
                No projects exist yet. Create a project in Project Management first.
              </div>
            ) : projects.map(proj => (
              <div key={proj.id} className="rounded-2xl bg-white border border-slate-200 p-5 shadow-xs space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-extrabold text-slate-900">{proj.name}</h3>
                    <p className="text-[11px] text-slate-500">{proj.assignments.length} assigned member(s)</p>
                  </div>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${badgeClass(proj.status)}`}>
                    {PROJECT_STATUS_LABELS[proj.status] || proj.status}
                  </span>
                </div>

                {proj.assignments.length === 0 ? (
                  <div className="p-3 rounded-lg bg-slate-50 text-xs text-slate-400">No members assigned yet.</div>
                ) : (
                  <div className="space-y-1.5">
                    {proj.assignments.map(a => (
                      <div key={a.id} className="flex items-center justify-between gap-2 p-2.5 rounded-lg bg-slate-50 border border-slate-100 text-xs">
                        <div>
                          <span className="font-bold text-slate-900">{a.name}</span>
                          <span className="ml-2 px-1.5 py-0.5 rounded bg-blue-50 text-blue-700 text-[10px] font-bold">{a.role}</span>
                        </div>
                        {canDelete && (
                          <button
                            type="button"
                            onClick={() => handleRemoveAssignment(proj.id, a.memberId)}
                            className="text-rose-600 hover:underline font-bold text-[11px]"
                          >
                            Remove
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ==================================================== */}
      {/* MODE 4: TASK MANAGEMENT                              */}
      {/* ==================================================== */}
      {config.mode === 'tasks' && (
        <div className="space-y-4">
          <div className="rounded-xl bg-white border border-slate-200 p-4 flex flex-wrap gap-2.5 items-center justify-between">
            <input
              type="search"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search tasks, projects, assignees..."
              className="flex-1 min-w-[200px] px-3.5 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs"
            />
            <select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
              className="px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs font-semibold"
            >
              <option value="all">All Statuses</option>
              {Object.entries(STATUS_LABELS).map(([k, v]) => (
                <option key={k} value={k}>{v}</option>
              ))}
            </select>
          </div>

          <div className="rounded-2xl bg-white border border-slate-200 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs min-w-[800px]">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold">
                  <tr>
                    <th className="py-3 px-4">Task</th>
                    <th className="py-3 px-4">Project</th>
                    <th className="py-3 px-4">Assignee</th>
                    <th className="py-3 px-4">Priority</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {loading ? (
                    <tr><td colSpan={6} className="py-8 text-center text-slate-400">Loading tasks...</td></tr>
                  ) : filteredTasks.length === 0 ? (
                    <tr><td colSpan={6} className="py-8 text-center text-slate-400">No tasks found.</td></tr>
                  ) : filteredTasks.map(task => (
                    <tr key={task.id} className="hover:bg-slate-50/70">
                      <td className="py-3 px-4">
                        <div className="font-bold text-slate-900">{task.title}</div>
                        {task.description && <div className="text-[11px] text-slate-500 line-clamp-1">{task.description}</div>}
                        {task.dueDate && <div className="text-[10px] text-slate-400">Due: {task.dueDate.replace('T', ' ')}</div>}
                      </td>
                      <td className="py-3 px-4 text-slate-700 font-medium">{task.projectName || '—'}</td>
                      <td className="py-3 px-4 text-slate-700">{task.assigneeName}</td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border uppercase ${badgeClass(task.priority)}`}>
                          {task.priority}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${badgeClass(task.status)}`}>
                          {STATUS_LABELS[task.status] || task.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right space-x-1.5 whitespace-nowrap">
                        {canEdit && (
                          <button type="button" onClick={() => openEditTask(task)} className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 font-bold text-slate-800">
                            Edit
                          </button>
                        )}
                        {canDelete && (
                          <button type="button" onClick={() => deleteTask(task)} className="px-2.5 py-1 rounded-lg text-rose-600 hover:bg-rose-50 font-bold">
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
        </div>
      )}

      {/* ==================================================== */}
      {/* MODE 5: DEVELOPMENT REPORTS                          */}
      {/* ==================================================== */}
      {config.mode === 'reports' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="p-4 rounded-xl bg-white border border-slate-200">
              <div className="text-[11px] font-bold uppercase text-slate-500">Total Projects</div>
              <div className="text-2xl font-extrabold text-slate-900 mt-1">{overview?.projectCounts?.total || 0}</div>
            </div>
            <div className="p-4 rounded-xl bg-white border border-slate-200">
              <div className="text-[11px] font-bold uppercase text-slate-500">Task Completion</div>
              <div className="text-2xl font-extrabold text-emerald-700 mt-1">
                {overview?.taskCounts?.total ? Math.round((overview.taskCounts.completed / overview.taskCounts.total) * 100) : 0}%
              </div>
            </div>
            <div className="p-4 rounded-xl bg-white border border-slate-200">
              <div className="text-[11px] font-bold uppercase text-slate-500">Total Bugs Logged</div>
              <div className="text-2xl font-extrabold text-rose-700 mt-1">{overview?.workItemsByType?.bug?.total || 0}</div>
            </div>
            <div className="p-4 rounded-xl bg-white border border-slate-200">
              <div className="text-[11px] font-bold uppercase text-slate-500">Releases & Deploys</div>
              <div className="text-2xl font-extrabold text-indigo-700 mt-1">
                {(overview?.workItemsByType?.release?.total || 0) + (overview?.workItemsByType?.deployment?.total || 0)}
              </div>
            </div>
          </div>

          <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-xs space-y-3">
            <h3 className="text-sm font-bold text-slate-900">Breakdown by Engineering Workstream</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold">
                  <tr>
                    <th className="py-2.5 px-3">Workstream</th>
                    <th className="py-2.5 px-3 text-center">Total</th>
                    <th className="py-2.5 px-3 text-center">Pending</th>
                    <th className="py-2.5 px-3 text-center">In Progress</th>
                    <th className="py-2.5 px-3 text-center">Completed</th>
                    <th className="py-2.5 px-3 text-center">Blocked</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {Object.entries(overview?.workItemsByType || {}).length === 0 ? (
                    <tr><td colSpan={6} className="py-6 text-center text-slate-400">No engineering records logged yet.</td></tr>
                  ) : Object.entries(overview?.workItemsByType || {}).map(([typeKey, counts]) => (
                    <tr key={typeKey}>
                      <td className="py-2.5 px-3 font-bold text-slate-900 uppercase">{typeKey.replace(/_/g, ' ')}</td>
                      <td className="py-2.5 px-3 text-center font-bold">{counts.total}</td>
                      <td className="py-2.5 px-3 text-center">{counts.pending}</td>
                      <td className="py-2.5 px-3 text-center text-blue-700 font-semibold">{counts.in_progress}</td>
                      <td className="py-2.5 px-3 text-center text-emerald-700 font-semibold">{counts.completed}</td>
                      <td className="py-2.5 px-3 text-center text-rose-700 font-semibold">{counts.blocked}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ==================================================== */}
      {/* MODE 6: DEVELOPER PERFORMANCE                        */}
      {/* ==================================================== */}
      {config.mode === 'performance' && (
        <div className="space-y-4">
          <div className="rounded-xl bg-white border border-slate-200 p-4 flex items-center justify-between gap-3">
            <input
              type="search"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search team member, department, designation..."
              className="flex-1 max-w-md px-3.5 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs"
            />
            <span className="text-[11px] text-slate-500">Sensitive HR/salary fields excluded</span>
          </div>

          <div className="rounded-2xl bg-white border border-slate-200 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs min-w-[750px]">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold">
                  <tr>
                    <th className="py-3 px-4">Team Member</th>
                    <th className="py-3 px-4">Department / Designation</th>
                    <th className="py-3 px-4 text-center">Projects</th>
                    <th className="py-3 px-4 text-center">Tasks Done / Total</th>
                    <th className="py-3 px-4 text-center">Task Rate</th>
                    <th className="py-3 px-4 text-center">Work Items Done</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {loading ? (
                    <tr><td colSpan={6} className="py-8 text-center text-slate-400">Loading performance metrics...</td></tr>
                  ) : filteredPerf.length === 0 ? (
                    <tr><td colSpan={6} className="py-8 text-center text-slate-400">No members found.</td></tr>
                  ) : filteredPerf.map(row => (
                    <tr key={row.memberId} className="hover:bg-slate-50/70">
                      <td className="py-3 px-4 font-bold text-slate-900">{row.name}</td>
                      <td className="py-3 px-4 text-slate-600">{row.department || '—'} · {row.designation || row.role}</td>
                      <td className="py-3 px-4 text-center font-bold">{row.projectsAssigned}</td>
                      <td className="py-3 px-4 text-center">{row.tasksCompleted} / {row.tasksAssigned}</td>
                      <td className="py-3 px-4 text-center">
                        <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-bold text-[10px]">
                          {row.taskCompletionRate}%
                        </span>
                      </td>
                      <td className="py-3 px-4 text-center font-bold text-blue-700">{row.workItemsCompleted}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ==================================================== */}
      {/* MODE 7: WORK ITEMS (All 17 specialized IT modules + saved dev reports) */}
      {/* ==================================================== */}
      {(config.mode === 'work_items' || config.mode === 'reports') && (
        <div className="space-y-4">
          {/* Catalog Metadata Inventory for API Documentation & Database Management */}
          {config.showCatalogMeta && itModulesList.some(m => (config.showCatalogMeta === 'api' ? m.apiInfo : m.databaseInfo)) && (
            <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-2.5">
              <div className="text-xs font-extrabold uppercase tracking-wider text-slate-600">
                {config.showCatalogMeta === 'api' ? 'Module Catalog API Endpoints' : 'Module Catalog Database Tables'}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {itModulesList
                  .filter(m => (config.showCatalogMeta === 'api' ? m.apiInfo?.path : m.databaseInfo?.tables?.length))
                  .map(m => (
                    <div key={m.id} className="p-3 rounded-xl bg-white border border-slate-200 text-xs">
                      <div className="font-bold text-slate-900">{m.name}</div>
                      {config.showCatalogMeta === 'api' ? (
                        <div className="font-mono text-[11px] text-blue-700 mt-1">
                          {m.apiInfo.method || 'GET'} {m.apiInfo.path}
                        </div>
                      ) : (
                        <div className="flex flex-wrap gap-1 mt-1">
                          {(m.databaseInfo.tables || []).map(t => (
                            <span key={t} className="px-1.5 py-0.5 rounded bg-slate-100 font-mono text-[10px]">{t}</span>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
              </div>
            </div>
          )}

          <div className="rounded-xl bg-white border border-slate-200 p-4 flex flex-wrap gap-2.5 items-center justify-between">
            <input
              type="search"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder={`Search ${config.name.toLowerCase()}...`}
              className="flex-1 min-w-[200px] px-3.5 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs"
            />
            <select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
              className="px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs font-semibold"
            >
              <option value="all">All Statuses</option>
              {Object.entries(STATUS_LABELS).map(([k, v]) => (
                <option key={k} value={k}>{v}</option>
              ))}
            </select>
          </div>

          <div className="rounded-2xl bg-white border border-slate-200 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs min-w-[820px]">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold">
                  <tr>
                    <th className="py-3 px-4">{config.singular || 'Item'}</th>
                    <th className="py-3 px-4">Details</th>
                    <th className="py-3 px-4">Linked Module</th>
                    <th className="py-3 px-4">Priority</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {loading ? (
                    <tr><td colSpan={6} className="py-8 text-center text-slate-400">Loading records...</td></tr>
                  ) : filteredItems.length === 0 ? (
                    <tr><td colSpan={6} className="py-8 text-center text-slate-400">No {config.name.toLowerCase()} records created yet.</td></tr>
                  ) : filteredItems.map(item => {
                    const parsed = parseItDescription(item.description, metaFields);
                    const pingUrl = parsed.meta?.url || '';
                    return (
                      <tr key={item.id} className="hover:bg-slate-50/70">
                        <td className="py-3 px-4">
                          <div className="font-bold text-slate-900">{item.title}</div>
                          <div className="text-[10px] text-slate-400">By {item.creatorName}</div>
                        </td>
                        <td className="py-3 px-4 max-w-xs">
                          {parsed.notes && <div className="text-slate-700 line-clamp-2">{parsed.notes}</div>}
                          {Object.entries(parsed.meta).length > 0 && (
                            <div className="flex flex-wrap gap-1 mt-1">
                              {Object.entries(parsed.meta).map(([k, v]) => {
                                const lbl = metaFields.find(f => f.key === k)?.label || k;
                                return (
                                  <span key={k} className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 text-[10px]">
                                    <strong>{lbl}:</strong> {v}
                                  </span>
                                );
                              })}
                            </div>
                          )}
                        </td>
                        <td className="py-3 px-4 text-slate-600">{item.moduleName || 'General IT'}</td>
                        <td className="py-3 px-4">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border uppercase ${badgeClass(item.priority)}`}>
                            {item.priority}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          {canEdit ? (
                            <select
                              value={item.status}
                              onChange={e => quickUpdateItemStatus(item, e.target.value)}
                              className={`px-2 py-1 rounded-lg border text-[11px] font-bold ${badgeClass(item.status)}`}
                            >
                              {Object.entries(STATUS_LABELS).map(([k, v]) => (
                                <option key={k} value={k}>{v}</option>
                              ))}
                            </select>
                          ) : (
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${badgeClass(item.status)}`}>
                              {STATUS_LABELS[item.status] || item.status}
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-4 text-right space-x-1.5 whitespace-nowrap">
                          {config.enableHealthPing && /^https?:\/\//i.test(pingUrl) && (
                            <button
                              type="button"
                              onClick={() => runHealthPing(pingUrl)}
                              className="px-2.5 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold"
                            >
                              Ping
                            </button>
                          )}
                          {canEdit && (
                            <button type="button" onClick={() => openEditItem(item)} className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 font-bold text-slate-800">
                              Edit
                            </button>
                          )}
                          {canDelete && (
                            <button type="button" onClick={() => deleteWorkItem(item)} className="px-2.5 py-1 rounded-lg text-rose-600 hover:bg-rose-50 font-bold">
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
        </div>
      )}

      {/* ==================================================== */}
      {/* MODAL: WORK ITEM CREATE / EDIT                       */}
      {/* ==================================================== */}
      {showItemModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-2xl bg-white rounded-2xl p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-sm font-bold text-slate-900">
                {editingItem ? `Edit ${config.singular || 'Item'}` : `Add ${config.singular || 'Item'}`}
              </h3>
              <button type="button" onClick={() => setShowItemModal(false)} className="text-lg font-bold text-slate-400">×</button>
            </div>
            {modalError && <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">{modalError}</div>}
            <form onSubmit={saveWorkItem} className="space-y-3 text-xs">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Title *</label>
                <input
                  required
                  minLength={2}
                  value={itemForm.title}
                  onChange={e => setItemForm(f => ({ ...f, title: e.target.value }))}
                  placeholder={`Enter ${config.singular || 'item'} title`}
                  className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Status</label>
                  <select
                    value={itemForm.status}
                    onChange={e => setItemForm(f => ({ ...f, status: e.target.value }))}
                    className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300"
                  >
                    {Object.entries(STATUS_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Priority</label>
                  <select
                    value={itemForm.priority}
                    onChange={e => setItemForm(f => ({ ...f, priority: e.target.value }))}
                    className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="critical">Critical</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Linked Module</label>
                  <select
                    value={itemForm.moduleId}
                    onChange={e => setItemForm(f => ({ ...f, moduleId: e.target.value }))}
                    className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300"
                  >
                    <option value="">General IT</option>
                    {itModulesList.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
                  </select>
                </div>
              </div>

              {metaFields.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200">
                  {metaFields.map(field => (
                    <div key={field.key} className={metaFields.length % 2 === 1 && field === metaFields[metaFields.length - 1] ? 'sm:col-span-2' : ''}>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">{field.label}</label>
                      <input
                        type="text"
                        value={itemForm.meta?.[field.key] || ''}
                        onChange={e => setItemForm(f => ({ ...f, meta: { ...f.meta, [field.key]: e.target.value } }))}
                        placeholder={field.placeholder || ''}
                        className="w-full px-3 py-2 rounded-lg bg-white border border-slate-300"
                      />
                    </div>
                  ))}
                </div>
              )}

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Notes / Description</label>
                <textarea
                  rows={3}
                  value={itemForm.notes}
                  onChange={e => setItemForm(f => ({ ...f, notes: e.target.value }))}
                  className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button type="button" onClick={() => setShowItemModal(false)} className="px-4 py-2 rounded-lg bg-slate-100 text-slate-700 font-semibold">Cancel</button>
                <button type="submit" disabled={saving} className="px-5 py-2 rounded-lg bg-emerald-600 text-white font-bold disabled:opacity-50">
                  {saving ? 'Saving...' : editingItem ? 'Save Changes' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================================================== */}
      {/* MODAL: PROJECT CREATE / EDIT                         */}
      {/* ==================================================== */}
      {showProjectModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-xl bg-white rounded-2xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-sm font-bold text-slate-900">{editingProject ? 'Edit Project' : 'Create Project'}</h3>
              <button type="button" onClick={() => setShowProjectModal(false)} className="text-lg font-bold text-slate-400">×</button>
            </div>
            {modalError && <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">{modalError}</div>}
            <form onSubmit={saveProject} className="space-y-3 text-xs">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Project Name *</label>
                <input required minLength={2} value={projectForm.name} onChange={e => setProjectForm(f => ({ ...f, name: e.target.value }))} className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Status</label>
                  <select value={projectForm.status} onChange={e => setProjectForm(f => ({ ...f, status: e.target.value }))} className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300">
                    {Object.entries(PROJECT_STATUS_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Priority</label>
                  <select value={projectForm.priority} onChange={e => setProjectForm(f => ({ ...f, priority: e.target.value }))} className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300">
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="critical">Critical</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Start Date</label>
                  <input type="date" value={projectForm.startDate} onChange={e => setProjectForm(f => ({ ...f, startDate: e.target.value }))} className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300" />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Target End Date</label>
                  <input type="date" value={projectForm.endDate} onChange={e => setProjectForm(f => ({ ...f, endDate: e.target.value }))} className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300" />
                </div>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Description</label>
                <textarea rows={3} value={projectForm.description} onChange={e => setProjectForm(f => ({ ...f, description: e.target.value }))} className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300" />
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button type="button" onClick={() => setShowProjectModal(false)} className="px-4 py-2 rounded-lg bg-slate-100 text-slate-700 font-semibold">Cancel</button>
                <button type="submit" disabled={saving} className="px-5 py-2 rounded-lg bg-emerald-600 text-white font-bold disabled:opacity-50">
                  {saving ? 'Saving...' : editingProject ? 'Save Project' : 'Create Project'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================================================== */}
      {/* MODAL: TASK CREATE / EDIT                            */}
      {/* ==================================================== */}
      {showTaskModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-xl bg-white rounded-2xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-sm font-bold text-slate-900">{editingTask ? 'Edit Task' : 'Create Task'}</h3>
              <button type="button" onClick={() => setShowTaskModal(false)} className="text-lg font-bold text-slate-400">×</button>
            </div>
            {modalError && <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">{modalError}</div>}
            <form onSubmit={saveTask} className="space-y-3 text-xs">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Task Title *</label>
                <input required minLength={2} value={taskForm.title} onChange={e => setTaskForm(f => ({ ...f, title: e.target.value }))} className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Project</label>
                  <select value={taskForm.projectId} onChange={e => setTaskForm(f => ({ ...f, projectId: e.target.value }))} className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300">
                    <option value="">No project</option>
                    {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Assignee</label>
                  <select value={taskForm.assignedToId} onChange={e => setTaskForm(f => ({ ...f, assignedToId: e.target.value }))} className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300">
                    <option value="">Myself</option>
                    {effectiveTeamMembers.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Status</label>
                  <select value={taskForm.status} onChange={e => setTaskForm(f => ({ ...f, status: e.target.value }))} className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300">
                    {Object.entries(STATUS_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Priority</label>
                  <select value={taskForm.priority} onChange={e => setTaskForm(f => ({ ...f, priority: e.target.value }))} className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300">
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="critical">Critical</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Due Date</label>
                <input type="datetime-local" value={taskForm.dueDate} onChange={e => setTaskForm(f => ({ ...f, dueDate: e.target.value }))} className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300" />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Description</label>
                <textarea rows={3} value={taskForm.description} onChange={e => setTaskForm(f => ({ ...f, description: e.target.value }))} className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300" />
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button type="button" onClick={() => setShowTaskModal(false)} className="px-4 py-2 rounded-lg bg-slate-100 text-slate-700 font-semibold">Cancel</button>
                <button type="submit" disabled={saving} className="px-5 py-2 rounded-lg bg-emerald-600 text-white font-bold disabled:opacity-50">
                  {saving ? 'Saving...' : editingTask ? 'Save Task' : 'Create Task'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
