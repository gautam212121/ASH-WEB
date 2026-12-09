'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  Building2,
  FolderTree,
  Briefcase,
  Search,
  Plus,
  Pencil,
  Trash2,
  ChevronDown,
  ChevronRight,
  Landmark,
  X
} from 'lucide-react';
import { API_BASE } from '@/lib/api';

const backendFetch = (path, options = {}) =>
  fetch(`${API_BASE}${path}`, {
    ...options,
    credentials: 'include',
    headers: {
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...options.headers
    }
  });

const COLOR_PALETTE = [
  { label: 'Red', value: '#ef4444' },
  { label: 'Orange', value: '#f97316' },
  { label: 'Blue', value: '#3b82f6' },
  { label: 'Emerald', value: '#10b981' },
  { label: 'Purple', value: '#8b5cf6' },
  { label: 'Cyan', value: '#06b6d4' },
  { label: 'Pink', value: '#ec4899' }
];

const LEVEL_OPTIONS = ['', 'L1', 'L2', 'L3', 'L4', 'L5', 'L6', 'L7'];

export default function DepartmentMasterPanel({ onNotify, onReloadAll }) {
  const [treeData, setTreeData] = useState({
    departments: [],
    unassignedDesignations: [],
    companies: [],
    stats: { departmentsCount: 0, subDepartmentsCount: 0, designationsCount: 0 }
  });
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCompany, setSelectedCompany] = useState('All');

  // Expanded state by node id
  const [expandedDepts, setExpandedDepts] = useState({});
  const [expandedSubs, setExpandedSubs] = useState({});

  // Modal state
  const [deptModal, setDeptModal] = useState(null); // { mode: 'add'|'edit', data }
  const [subModal, setSubModal] = useState(null); // { mode: 'add'|'edit', data }
  const [desigModal, setDesigModal] = useState(null); // { mode: 'add'|'edit', data }
  const [deleteTarget, setDeleteTarget] = useState(null); // { type: 'department'|'sub'|'designation', item }
  const [saving, setSaving] = useState(false);

  async function fetchTree() {
    setLoading(true);
    try {
      const res = await backendFetch('/api/department-master/tree');
      const json = await res.json();
      if (json.success && json.data) {
        setTreeData(json.data);
        // Auto-expand all departments & sub-departments on initial load if none set yet
        setExpandedDepts(prev => {
          if (Object.keys(prev).length > 0) return prev;
          const next = {};
          for (const d of json.data.departments) next[d.id] = true;
          return next;
        });
        setExpandedSubs(prev => {
          if (Object.keys(prev).length > 0) return prev;
          const next = {};
          for (const d of json.data.departments) {
            for (const s of d.subDepartments) next[s.id] = true;
          }
          return next;
        });
      }
    } catch {
      onNotify?.('Failed to load Department Master tree from MySQL');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    backendFetch('/api/department-master/tree')
      .then(r => r.json())
      .then(json => {
        if (!active || !json?.success || !json.data) return;
        setTreeData(json.data);
        const deptsMap = {};
        const subsMap = {};
        for (const d of json.data.departments) {
          deptsMap[d.id] = true;
          for (const s of d.subDepartments) subsMap[s.id] = true;
        }
        setExpandedDepts(deptsMap);
        setExpandedSubs(subsMap);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  // Filtered hierarchy tree based on Company pill & Search query
  const filteredView = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const depts = treeData.departments
      .filter(d => selectedCompany === 'All' || (d.companyTag || '') === selectedCompany)
      .map(dept => {
        const deptMatches =
          !q ||
          dept.name.toLowerCase().includes(q) ||
          (dept.code || '').toLowerCase().includes(q);

        const matchingSubs = dept.subDepartments
          .map(sub => {
            const subMatches =
              !q ||
              deptMatches ||
              sub.name.toLowerCase().includes(q) ||
              (sub.code || '').toLowerCase().includes(q);

            const matchingDesigs = sub.designations.filter(desig => {
              if (!q || subMatches) return true;
              return (
                desig.name.toLowerCase().includes(q) ||
                (desig.code || '').toLowerCase().includes(q) ||
                (desig.level || '').toLowerCase().includes(q) ||
                (desig.tagLabel || '').toLowerCase().includes(q)
              );
            });

            if (subMatches || matchingDesigs.length > 0) {
              return { ...sub, designations: matchingDesigs };
            }
            return null;
          })
          .filter(Boolean);

        const matchingDirectDesigs = (dept.directDesignations || []).filter(desig => {
          if (!q || deptMatches) return true;
          return (
            desig.name.toLowerCase().includes(q) ||
            (desig.code || '').toLowerCase().includes(q) ||
            (desig.level || '').toLowerCase().includes(q)
          );
        });

        if (deptMatches || matchingSubs.length > 0 || matchingDirectDesigs.length > 0) {
          return {
            ...dept,
            subDepartments: matchingSubs,
            directDesignations: matchingDirectDesigs
          };
        }
        return null;
      })
      .filter(Boolean);

    const unassigned = (treeData.unassignedDesignations || []).filter(desig => {
      if (!q) return true;
      return (
        desig.name.toLowerCase().includes(q) ||
        (desig.code || '').toLowerCase().includes(q) ||
        (desig.level || '').toLowerCase().includes(q)
      );
    });

    let subCount = 0;
    let desigCount = unassigned.length;
    for (const d of depts) {
      subCount += d.subDepartments.length;
      desigCount += (d.directDesignations || []).length;
      for (const s of d.subDepartments) {
        desigCount += s.designations.length;
      }
    }

    return {
      departments: depts,
      unassignedDesignations: unassigned,
      stats: {
        departmentsCount: depts.length,
        subDepartmentsCount: subCount,
        designationsCount: desigCount
      }
    };
  }, [treeData, searchQuery, selectedCompany]);

  // All sub-departments flattened for Designation modal dropdown
  const allSubDepartments = useMemo(() => {
    const list = [];
    for (const d of treeData.departments) {
      for (const s of d.subDepartments) {
        list.push({ id: s.id, name: s.name, departmentName: d.name, departmentId: d.id });
      }
    }
    return list;
  }, [treeData.departments]);

  function handleExpandAll() {
    const dMap = {};
    const sMap = {};
    for (const d of treeData.departments) {
      dMap[d.id] = true;
      for (const s of d.subDepartments) sMap[s.id] = true;
    }
    setExpandedDepts(dMap);
    setExpandedSubs(sMap);
  }

  function handleCollapseAll() {
    setExpandedDepts({});
    setExpandedSubs({});
  }

  // ==============================================================
  // SAVE HANDLERS (MySQL via Backend API)
  // ==============================================================
  async function handleSaveDepartment(e) {
    e.preventDefault();
    if (!deptModal?.data?.name?.trim()) return;
    setSaving(true);
    try {
      const isAdd = deptModal.mode === 'add';
      const url = isAdd ? '/api/departments' : `/api/departments/${deptModal.data.id}`;
      const res = await backendFetch(url, {
        method: isAdd ? 'POST' : 'PATCH',
        body: JSON.stringify({
          name: deptModal.data.name.trim(),
          code: deptModal.data.code?.trim() || '',
          color: deptModal.data.color || '#f97316',
          companyTag: deptModal.data.companyTag?.trim() || '',
          description: deptModal.data.description?.trim() || ''
        })
      });
      const json = await res.json();
      if (json.success) {
        if (isAdd && json.data?.id) {
          setExpandedDepts(prev => ({ ...prev, [json.data.id]: true }));
        }
        setDeptModal(null);
        onNotify?.(`Department ${isAdd ? 'created' : 'updated'} in MySQL!`);
        await fetchTree();
        onReloadAll?.();
      } else {
        onNotify?.(json.error || 'Failed to save department');
      }
    } catch {
      onNotify?.('Network error saving department');
    } finally {
      setSaving(false);
    }
  }

  async function handleSaveSubDepartment(e) {
    e.preventDefault();
    if (!subModal?.data?.name?.trim() || !subModal?.data?.departmentId) return;
    setSaving(true);
    try {
      const isAdd = subModal.mode === 'add';
      const url = isAdd ? '/api/sub-departments' : `/api/sub-departments/${subModal.data.id}`;
      const res = await backendFetch(url, {
        method: isAdd ? 'POST' : 'PATCH',
        body: JSON.stringify({
          departmentId: subModal.data.departmentId,
          name: subModal.data.name.trim(),
          code: subModal.data.code?.trim() || '',
          description: subModal.data.description?.trim() || ''
        })
      });
      const json = await res.json();
      if (json.success) {
        setExpandedDepts(prev => ({ ...prev, [subModal.data.departmentId]: true }));
        if (isAdd && json.data?.id) {
          setExpandedSubs(prev => ({ ...prev, [json.data.id]: true }));
        }
        setSubModal(null);
        onNotify?.(`Sub-Department ${isAdd ? 'created' : 'updated'} in MySQL!`);
        await fetchTree();
        onReloadAll?.();
      } else {
        onNotify?.(json.error || 'Failed to save sub-department');
      }
    } catch {
      onNotify?.('Network error saving sub-department');
    } finally {
      setSaving(false);
    }
  }

  async function handleSaveDesignation(e) {
    e.preventDefault();
    if (!desigModal?.data?.name?.trim()) return;
    setSaving(true);
    try {
      const isAdd = desigModal.mode === 'add';
      const url = isAdd ? '/api/designations' : `/api/designations/${desigModal.data.id}`;
      const res = await backendFetch(url, {
        method: isAdd ? 'POST' : 'PATCH',
        body: JSON.stringify({
          subDepartmentId: desigModal.data.subDepartmentId || null,
          departmentId: desigModal.data.departmentId || null,
          name: desigModal.data.name.trim(),
          code: desigModal.data.code?.trim() || '',
          level: desigModal.data.level?.trim() || '',
          tagLabel: desigModal.data.tagLabel?.trim() || '',
          description: desigModal.data.description?.trim() || ''
        })
      });
      const json = await res.json();
      if (json.success) {
        if (desigModal.data.subDepartmentId) {
          setExpandedSubs(prev => ({ ...prev, [desigModal.data.subDepartmentId]: true }));
        }
        setDesigModal(null);
        onNotify?.(`Designation ${isAdd ? 'created' : 'updated'} in MySQL!`);
        await fetchTree();
        onReloadAll?.();
      } else {
        onNotify?.(json.error || 'Failed to save designation');
      }
    } catch {
      onNotify?.('Network error saving designation');
    } finally {
      setSaving(false);
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setSaving(true);
    try {
      const endpointMap = {
        department: `/api/departments/${deleteTarget.item.id}`,
        sub: `/api/sub-departments/${deleteTarget.item.id}`,
        designation: `/api/designations/${deleteTarget.item.id}`
      };
      const res = await backendFetch(endpointMap[deleteTarget.type], { method: 'DELETE' });
      const json = await res.json();
      if (json.success) {
        setDeleteTarget(null);
        onNotify?.(json.message || 'Deleted from MySQL!');
        await fetchTree();
        onReloadAll?.();
      } else {
        onNotify?.(json.error || 'Failed to delete');
      }
    } catch {
      onNotify?.('Network error deleting item');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-5">
      {/* 1. Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-700 shrink-0 mt-0.5">
            <Landmark className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">
              Department Master
            </h2>
            <p className="text-xs text-slate-500 font-medium mt-0.5">
              Department → Sub-Department → Designation hierarchy
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Dynamic Company Tag Filter (Only shown if companies exist on departments) */}
          {treeData.companies.length > 0 && (
            <div className="flex items-center gap-1.5 bg-white border border-slate-200 rounded-xl px-2.5 py-1.5 shadow-2xs">
              <span className="text-[11px] font-semibold text-slate-400 mr-1">Company:</span>
              <button
                type="button"
                onClick={() => setSelectedCompany('All')}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition ${
                  selectedCompany === 'All'
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                All
              </button>
              {treeData.companies.map(comp => (
                <button
                  key={comp}
                  type="button"
                  onClick={() => setSelectedCompany(comp)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition ${
                    selectedCompany === comp
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {comp}
                </button>
              ))}
            </div>
          )}

          <button
            type="button"
            onClick={() =>
              setDeptModal({
                mode: 'add',
                data: {
                  name: '',
                  code: '',
                  color: COLOR_PALETTE[treeData.departments.length % COLOR_PALETTE.length].value,
                  companyTag: selectedCompany !== 'All' ? selectedCompany : '',
                  description: ''
                }
              })
            }
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold shadow-sm transition cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Department</span>
          </button>
        </div>
      </div>

      {/* 2. Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-rose-50 border border-rose-100 text-rose-500 flex items-center justify-center shrink-0">
            <Building2 className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs font-semibold text-slate-500">Departments</div>
            <div className="text-2xl font-extrabold text-slate-900 leading-tight mt-0.5">
              {filteredView.stats.departmentsCount}
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-blue-50 border border-blue-100 text-blue-500 flex items-center justify-center shrink-0">
            <FolderTree className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs font-semibold text-slate-500">Sub-Departments</div>
            <div className="text-2xl font-extrabold text-slate-900 leading-tight mt-0.5">
              {filteredView.stats.subDepartmentsCount}
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-emerald-50 border border-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
            <Briefcase className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs font-semibold text-slate-500">Designations</div>
            <div className="text-2xl font-extrabold text-slate-900 leading-tight mt-0.5">
              {filteredView.stats.designationsCount}
            </div>
          </div>
        </div>
      </div>

      {/* 3. Search & Expand/Collapse Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search department, sub-department, designation..."
            className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-white border border-slate-200 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-orange-400 shadow-2xs"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleExpandAll}
            className="px-3.5 py-2.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-700 shadow-2xs transition cursor-pointer"
          >
            Expand All
          </button>
          <button
            type="button"
            onClick={handleCollapseAll}
            className="px-3.5 py-2.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-700 shadow-2xs transition cursor-pointer"
          >
            Collapse All
          </button>
        </div>
      </div>

      {/* 4. Dynamic Hierarchy Tree Card */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 sm:p-5 space-y-3">
        {loading ? (
          <div className="py-12 text-center text-xs text-slate-500">
            Loading dynamic hierarchy from MySQL...
          </div>
        ) : filteredView.departments.length === 0 && filteredView.unassignedDesignations.length === 0 ? (
          <div className="py-12 text-center space-y-3">
            <div className="text-sm font-bold text-slate-800">
              {searchQuery ? 'No matching departments, sub-departments, or designations found.' : 'No departments configured yet.'}
            </div>
            <p className="text-xs text-slate-500">
              Click &ldquo;+ Add Department&rdquo; to start building your organization hierarchy in MySQL.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredView.departments.map(dept => {
              const isDeptExpanded = searchQuery.trim() ? true : !!expandedDepts[dept.id];
              const totalDeptDesigs =
                (dept.directDesignations?.length || 0) +
                dept.subDepartments.reduce((sum, s) => sum + s.designations.length, 0);

              return (
                <div
                  key={dept.id}
                  className="rounded-xl border border-slate-100 bg-white pl-3 sm:pl-4 pr-2 sm:pr-3 py-2.5 transition"
                  style={{ borderLeftWidth: '3px', borderLeftColor: dept.color || '#f97316' }}
                >
                  {/* Level 1: Department Row */}
                  <div className="flex flex-wrap items-center justify-between gap-2 py-1">
                    <button
                      type="button"
                      onClick={() => setExpandedDepts(prev => ({ ...prev, [dept.id]: !prev[dept.id] }))}
                      className="flex items-center gap-2.5 text-left group cursor-pointer focus:outline-none"
                    >
                      <span className="text-slate-400 group-hover:text-slate-700 transition">
                        {isDeptExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                      </span>
                      <span
                        className="w-6 h-6 rounded-lg flex items-center justify-center shrink-0"
                        style={{ backgroundColor: `${dept.color || '#f97316'}15`, color: dept.color || '#f97316' }}
                      >
                        <Building2 className="w-3.5 h-3.5" />
                      </span>
                      <span className="text-sm font-bold text-slate-900">{dept.name}</span>
                      {dept.companyTag && (
                        <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[10px] font-semibold">
                          {dept.companyTag}
                        </span>
                      )}
                    </button>

                    <div className="flex items-center gap-2.5 ml-auto">
                      <span
                        className="px-2.5 py-0.5 rounded-full text-[11px] font-bold border"
                        style={{
                          backgroundColor: `${dept.color || '#f97316'}12`,
                          color: dept.color || '#f97316',
                          borderColor: `${dept.color || '#f97316'}30`
                        }}
                      >
                        {dept.code}
                      </span>
                      <span className="text-[11px] font-medium text-slate-400 tabular-nums">
                        {dept.subDepartments.length} sub · {totalDeptDesigs} desig
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          title={`Add Sub-Department under ${dept.name}`}
                          onClick={() =>
                            setSubModal({
                              mode: 'add',
                              data: { departmentId: dept.id, name: '', code: '', description: '' }
                            })
                          }
                          className="p-1.5 rounded-lg text-emerald-600 hover:bg-emerald-50 transition cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          title={`Edit ${dept.name}`}
                          onClick={() =>
                            setDeptModal({
                              mode: 'edit',
                              data: {
                                id: dept.id,
                                name: dept.name,
                                code: dept.code,
                                color: dept.color || '#f97316',
                                companyTag: dept.companyTag || '',
                                description: dept.description || ''
                              }
                            })
                          }
                          className="p-1.5 rounded-lg text-amber-500 hover:bg-amber-50 transition cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          title={`Delete ${dept.name}`}
                          onClick={() => setDeleteTarget({ type: 'department', item: dept })}
                          className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 transition cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Level 2: Sub-Departments */}
                  {isDeptExpanded && (
                    <div className="mt-1.5 ml-5 sm:ml-7 pl-3 border-l border-slate-200 space-y-1.5">
                      {dept.subDepartments.length === 0 && (dept.directDesignations?.length || 0) === 0 ? (
                        <div className="py-2 pl-2 flex items-center justify-between text-xs text-slate-400">
                          <span>No sub-departments yet.</span>
                          <button
                            type="button"
                            onClick={() =>
                              setSubModal({
                                mode: 'add',
                                data: { departmentId: dept.id, name: '', code: '', description: '' }
                              })
                            }
                            className="text-emerald-600 hover:underline font-semibold cursor-pointer"
                          >
                            + Add Sub-Department
                          </button>
                        </div>
                      ) : (
                        <>
                          {dept.subDepartments.map(sub => {
                            const isSubExpanded = searchQuery.trim() ? true : !!expandedSubs[sub.id];
                            return (
                              <div key={sub.id} className="py-1">
                                <div className="flex flex-wrap items-center justify-between gap-2 py-1 px-2 rounded-lg hover:bg-slate-50 transition">
                                  <button
                                    type="button"
                                    onClick={() => setExpandedSubs(prev => ({ ...prev, [sub.id]: !prev[sub.id] }))}
                                    className="flex items-center gap-2 text-left group cursor-pointer focus:outline-none"
                                  >
                                    <span className="text-slate-400 group-hover:text-slate-700">
                                      {isSubExpanded ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
                                    </span>
                                    <span className="w-5 h-5 rounded-md bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                                      <FolderTree className="w-3.5 h-3.5" />
                                    </span>
                                    <span className="text-xs sm:text-[13px] font-bold text-slate-800">{sub.name}</span>
                                  </button>

                                  <div className="flex items-center gap-2.5 ml-auto">
                                    <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200/70 text-[10px] font-bold">
                                      {sub.code}
                                    </span>
                                    <span className="text-[11px] text-slate-400 font-medium tabular-nums">
                                      {sub.designations.length} {sub.designations.length === 1 ? 'designation' : 'designations'}
                                    </span>
                                    <div className="flex items-center gap-1">
                                      <button
                                        type="button"
                                        title={`Add Designation under ${sub.name}`}
                                        onClick={() =>
                                          setDesigModal({
                                            mode: 'add',
                                            data: {
                                              departmentId: dept.id,
                                              subDepartmentId: sub.id,
                                              name: '',
                                              code: '',
                                              level: '',
                                              tagLabel: '',
                                              description: ''
                                            }
                                          })
                                        }
                                        className="p-1.5 rounded-lg text-emerald-600 hover:bg-emerald-50 transition cursor-pointer"
                                      >
                                        <Plus className="w-3.5 h-3.5" />
                                      </button>
                                      <button
                                        type="button"
                                        title={`Edit ${sub.name}`}
                                        onClick={() =>
                                          setSubModal({
                                            mode: 'edit',
                                            data: {
                                              id: sub.id,
                                              departmentId: sub.departmentId,
                                              name: sub.name,
                                              code: sub.code,
                                              description: sub.description || ''
                                            }
                                          })
                                        }
                                        className="p-1.5 rounded-lg text-amber-500 hover:bg-amber-50 transition cursor-pointer"
                                      >
                                        <Pencil className="w-3.5 h-3.5" />
                                      </button>
                                      <button
                                        type="button"
                                        title={`Delete ${sub.name}`}
                                        onClick={() => setDeleteTarget({ type: 'sub', item: sub })}
                                        className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 transition cursor-pointer"
                                      >
                                        <Trash2 className="w-3.5 h-3.5" />
                                      </button>
                                    </div>
                                  </div>
                                </div>

                                {/* Level 3: Designations */}
                                {isSubExpanded && (
                                  <div className="mt-1 ml-6 sm:ml-8 pl-3 border-l border-slate-200/80 space-y-1">
                                    {sub.designations.length === 0 ? (
                                      <div className="py-1.5 pl-2 flex items-center justify-between text-[11px] text-slate-400">
                                        <span>No designations yet.</span>
                                        <button
                                          type="button"
                                          onClick={() =>
                                            setDesigModal({
                                              mode: 'add',
                                              data: {
                                                departmentId: dept.id,
                                                subDepartmentId: sub.id,
                                                name: '',
                                                code: '',
                                                level: '',
                                                tagLabel: '',
                                                description: ''
                                              }
                                            })
                                          }
                                          className="text-emerald-600 hover:underline font-semibold cursor-pointer"
                                        >
                                          + Add Designation
                                        </button>
                                      </div>
                                    ) : (
                                      sub.designations.map(desig => (
                                        <div
                                          key={desig.id}
                                          className="flex flex-wrap items-center justify-between gap-2 py-1.5 px-2.5 rounded-lg hover:bg-slate-50/90 transition"
                                        >
                                          <div className="flex items-center gap-2">
                                            <span className="w-5 h-5 rounded-md bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                                              <Briefcase className="w-3 h-3" />
                                            </span>
                                            <span className="text-xs font-medium text-slate-800">{desig.name}</span>
                                          </div>

                                          <div className="flex items-center gap-2 ml-auto">
                                            <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/70 text-[10px] font-bold">
                                              {desig.code}
                                            </span>
                                            {desig.level && (
                                              <span className="px-2 py-0.5 rounded-full bg-purple-50 text-purple-700 border border-purple-200/70 text-[10px] font-bold">
                                                {desig.level}
                                              </span>
                                            )}
                                            {desig.tagLabel && (
                                              <span className="px-2.5 py-0.5 rounded-full bg-sky-50 text-sky-700 border border-sky-200/80 text-[10px] font-semibold">
                                                {desig.tagLabel}
                                              </span>
                                            )}
                                            <div className="flex items-center gap-1">
                                              <button
                                                type="button"
                                                title={`Edit ${desig.name}`}
                                                onClick={() =>
                                                  setDesigModal({
                                                    mode: 'edit',
                                                    data: {
                                                      id: desig.id,
                                                      departmentId: desig.departmentId || dept.id,
                                                      subDepartmentId: desig.subDepartmentId || sub.id,
                                                      name: desig.name,
                                                      code: desig.code,
                                                      level: desig.level || '',
                                                      tagLabel: desig.tagLabel || '',
                                                      description: desig.description || ''
                                                    }
                                                  })
                                                }
                                                className="p-1 rounded-lg text-amber-500 hover:bg-amber-50 transition cursor-pointer"
                                              >
                                                <Pencil className="w-3.5 h-3.5" />
                                              </button>
                                              <button
                                                type="button"
                                                title={`Delete ${desig.name}`}
                                                onClick={() => setDeleteTarget({ type: 'designation', item: desig })}
                                                className="p-1 rounded-lg text-rose-500 hover:bg-rose-50 transition cursor-pointer"
                                              >
                                                <Trash2 className="w-3.5 h-3.5" />
                                              </button>
                                            </div>
                                          </div>
                                        </div>
                                      ))
                                    )}
                                  </div>
                                )}
                              </div>
                            );
                          })}

                          {/* Direct designations under department without a sub-department */}
                          {(dept.directDesignations || []).map(desig => (
                            <div
                              key={desig.id}
                              className="flex flex-wrap items-center justify-between gap-2 py-1.5 px-2.5 rounded-lg hover:bg-slate-50 transition"
                            >
                              <div className="flex items-center gap-2">
                                <span className="w-5 h-5 rounded-md bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                                  <Briefcase className="w-3 h-3" />
                                </span>
                                <span className="text-xs font-medium text-slate-800">{desig.name}</span>
                              </div>
                              <div className="flex items-center gap-2 ml-auto">
                                <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/70 text-[10px] font-bold">
                                  {desig.code}
                                </span>
                                {desig.level && (
                                  <span className="px-2 py-0.5 rounded-full bg-purple-50 text-purple-700 border border-purple-200/70 text-[10px] font-bold">
                                    {desig.level}
                                  </span>
                                )}
                                <button
                                  type="button"
                                  onClick={() =>
                                    setDesigModal({
                                      mode: 'edit',
                                      data: {
                                        id: desig.id,
                                        departmentId: dept.id,
                                        subDepartmentId: '',
                                        name: desig.name,
                                        code: desig.code,
                                        level: desig.level || '',
                                        tagLabel: desig.tagLabel || '',
                                        description: desig.description || ''
                                      }
                                    })
                                  }
                                  className="p-1 rounded-lg text-amber-500 hover:bg-amber-50 transition cursor-pointer"
                                >
                                  <Pencil className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setDeleteTarget({ type: 'designation', item: desig })}
                                  className="p-1 rounded-lg text-rose-500 hover:bg-rose-50 transition cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          ))}
                        </>
                      )}
                    </div>
                  )}
                </div>
              );
            })}

            {/* Unassigned Designations Section (if any standalone designations exist) */}
            {filteredView.unassignedDesignations.length > 0 && (
              <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/50 p-3.5 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Briefcase className="w-4 h-4 text-slate-500" />
                    <span className="text-xs font-bold text-slate-700">
                      Unassigned Designations ({filteredView.unassignedDesignations.length})
                    </span>
                  </div>
                  <span className="text-[11px] text-slate-500">Click Edit to assign to a Sub-Department</span>
                </div>
                <div className="space-y-1 pl-4">
                  {filteredView.unassignedDesignations.map(desig => (
                    <div key={desig.id} className="flex items-center justify-between py-1 px-2 rounded-lg bg-white border border-slate-200/70">
                      <span className="text-xs font-medium text-slate-800">{desig.name}</span>
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-bold">
                          {desig.code}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setDesigModal({
                              mode: 'edit',
                              data: {
                                id: desig.id,
                                departmentId: '',
                                subDepartmentId: allSubDepartments[0]?.id || '',
                                name: desig.name,
                                code: desig.code,
                                level: desig.level || '',
                                tagLabel: desig.tagLabel || '',
                                description: desig.description || ''
                              }
                            })
                          }
                          className="p-1 rounded-lg text-amber-500 hover:bg-amber-50 cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget({ type: 'designation', item: desig })}
                          className="p-1 rounded-lg text-rose-500 hover:bg-rose-50 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* ============================================================ */}
      {/* MODAL 1: ADD / EDIT DEPARTMENT                               */}
      {/* ============================================================ */}
      {deptModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="w-full max-w-md bg-white rounded-2xl p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="font-bold text-slate-900 text-sm">
                {deptModal.mode === 'add' ? '+ Add Department' : `Edit Department: ${deptModal.data.name}`}
              </h3>
              <button type="button" onClick={() => setDeptModal(null)} className="text-slate-400 hover:text-slate-600 font-bold">
                ×
              </button>
            </div>
            <form onSubmit={handleSaveDepartment} className="space-y-3 text-xs">
              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-2">
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Department Name *</label>
                  <input
                    type="text"
                    required
                    value={deptModal.data.name}
                    onChange={e => setDeptModal({ ...deptModal, data: { ...deptModal.data, name: e.target.value } })}
                    placeholder="e.g. Production, Management"
                    className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Code</label>
                  <input
                    type="text"
                    value={deptModal.data.code}
                    onChange={e => setDeptModal({ ...deptModal, data: { ...deptModal.data, code: e.target.value.toUpperCase() } })}
                    placeholder="e.g. PROD"
                    maxLength={12}
                    className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 text-slate-900 font-mono uppercase"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1.5">Accent Color</label>
                <div className="flex items-center gap-2">
                  {COLOR_PALETTE.map(c => (
                    <button
                      key={c.value}
                      type="button"
                      onClick={() => setDeptModal({ ...deptModal, data: { ...deptModal.data, color: c.value } })}
                      className={`w-7 h-7 rounded-full border-2 transition cursor-pointer ${
                        deptModal.data.color === c.value ? 'border-slate-900 scale-110' : 'border-transparent'
                      }`}
                      style={{ backgroundColor: c.value }}
                      title={c.label}
                    />
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Company / Unit (Optional)</label>
                <input
                  type="text"
                  value={deptModal.data.companyTag}
                  onChange={e => setDeptModal({ ...deptModal, data: { ...deptModal.data, companyTag: e.target.value } })}
                  placeholder="e.g. LeadPro HQ, Branch 2"
                  className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 text-slate-900"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Description</label>
                <input
                  type="text"
                  value={deptModal.data.description}
                  onChange={e => setDeptModal({ ...deptModal, data: { ...deptModal.data, description: e.target.value } })}
                  placeholder="Short description..."
                  className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 text-slate-900"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button type="button" onClick={() => setDeptModal(null)} className="px-3.5 py-2 rounded-lg bg-slate-100 text-slate-700 font-semibold">
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="px-4 py-2 rounded-lg bg-orange-500 hover:bg-orange-600 text-white font-bold disabled:opacity-50">
                  {saving ? 'Saving...' : 'Save Department'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* MODAL 2: ADD / EDIT SUB-DEPARTMENT                           */}
      {/* ============================================================ */}
      {subModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="w-full max-w-md bg-white rounded-2xl p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="font-bold text-slate-900 text-sm">
                {subModal.mode === 'add' ? '+ Add Sub-Department' : `Edit Sub-Department: ${subModal.data.name}`}
              </h3>
              <button type="button" onClick={() => setSubModal(null)} className="text-slate-400 hover:text-slate-600 font-bold">
                ×
              </button>
            </div>
            <form onSubmit={handleSaveSubDepartment} className="space-y-3 text-xs">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Parent Department *</label>
                <select
                  required
                  value={subModal.data.departmentId}
                  onChange={e => setSubModal({ ...subModal, data: { ...subModal.data, departmentId: e.target.value } })}
                  className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 text-slate-900 font-semibold"
                >
                  {treeData.departments.map(d => (
                    <option key={d.id} value={d.id}>
                      {d.name} ({d.code})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-2">
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Sub-Department Name *</label>
                  <input
                    type="text"
                    required
                    value={subModal.data.name}
                    onChange={e => setSubModal({ ...subModal, data: { ...subModal.data, name: e.target.value } })}
                    placeholder="e.g. Printing, Lamination, Inside Sales"
                    className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Code</label>
                  <input
                    type="text"
                    value={subModal.data.code}
                    onChange={e => setSubModal({ ...subModal, data: { ...subModal.data, code: e.target.value.toUpperCase() } })}
                    placeholder="e.g. PRINT"
                    maxLength={12}
                    className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 text-slate-900 font-mono uppercase"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Description</label>
                <input
                  type="text"
                  value={subModal.data.description}
                  onChange={e => setSubModal({ ...subModal, data: { ...subModal.data, description: e.target.value } })}
                  placeholder="Optional description..."
                  className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 text-slate-900"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button type="button" onClick={() => setSubModal(null)} className="px-3.5 py-2 rounded-lg bg-slate-100 text-slate-700 font-semibold">
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold disabled:opacity-50">
                  {saving ? 'Saving...' : 'Save Sub-Department'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* MODAL 3: ADD / EDIT DESIGNATION                              */}
      {/* ============================================================ */}
      {desigModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="w-full max-w-md bg-white rounded-2xl p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="font-bold text-slate-900 text-sm">
                {desigModal.mode === 'add' ? '+ Add Designation' : `Edit Designation: ${desigModal.data.name}`}
              </h3>
              <button type="button" onClick={() => setDesigModal(null)} className="text-slate-400 hover:text-slate-600 font-bold">
                ×
              </button>
            </div>
            <form onSubmit={handleSaveDesignation} className="space-y-3 text-xs">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Sub-Department *</label>
                <select
                  required
                  value={desigModal.data.subDepartmentId || ''}
                  onChange={e => {
                    const sub = allSubDepartments.find(s => s.id === e.target.value);
                    setDesigModal({
                      ...desigModal,
                      data: {
                        ...desigModal.data,
                        subDepartmentId: e.target.value,
                        departmentId: sub?.departmentId || desigModal.data.departmentId
                      }
                    });
                  }}
                  className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 text-slate-900 font-semibold"
                >
                  <option value="">Select Sub-Department...</option>
                  {allSubDepartments.map(s => (
                    <option key={s.id} value={s.id}>
                      {s.departmentName} → {s.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-2">
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Designation Name *</label>
                  <input
                    type="text"
                    required
                    value={desigModal.data.name}
                    onChange={e => setDesigModal({ ...desigModal, data: { ...desigModal.data, name: e.target.value } })}
                    placeholder="e.g. General Manager, HOD (EA)"
                    className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Code</label>
                  <input
                    type="text"
                    value={desigModal.data.code}
                    onChange={e => setDesigModal({ ...desigModal, data: { ...desigModal.data, code: e.target.value.toUpperCase() } })}
                    placeholder="e.g. HDE"
                    maxLength={20}
                    className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 text-slate-900 font-mono uppercase"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Level Badge</label>
                  <select
                    value={desigModal.data.level}
                    onChange={e => setDesigModal({ ...desigModal, data: { ...desigModal.data, level: e.target.value } })}
                    className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 text-slate-900 font-semibold"
                  >
                    {LEVEL_OPTIONS.map(lvl => (
                      <option key={lvl || 'none'} value={lvl}>
                        {lvl || 'None'}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Tag / Pill (Optional)</label>
                  <input
                    type="text"
                    value={desigModal.data.tagLabel}
                    onChange={e => setDesigModal({ ...desigModal, data: { ...desigModal.data, tagLabel: e.target.value } })}
                    placeholder="e.g. Org Head, 9 products"
                    maxLength={40}
                    className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 text-slate-900"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button type="button" onClick={() => setDesigModal(null)} className="px-3.5 py-2 rounded-lg bg-slate-100 text-slate-700 font-semibold">
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold disabled:opacity-50">
                  {saving ? 'Saving...' : 'Save Designation'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* MODAL 4: DELETE CONFIRMATION                                 */}
      {/* ============================================================ */}
      {deleteTarget && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="w-full max-w-sm bg-white rounded-2xl p-6 shadow-xl space-y-4">
            <h3 className="font-bold text-slate-900 text-sm">
              Delete {deleteTarget.type === 'department' ? 'Department' : deleteTarget.type === 'sub' ? 'Sub-Department' : 'Designation'}?
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Are you sure you want to delete <span className="font-bold text-slate-900">&ldquo;{deleteTarget.item.name}&rdquo;</span>?
              {deleteTarget.type !== 'designation' && ' All nested items inside this branch will also be removed from MySQL.'}
            </p>
            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button type="button" onClick={() => setDeleteTarget(null)} className="px-3.5 py-2 rounded-lg bg-slate-100 text-slate-700 font-semibold text-xs">
                Cancel
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={handleConfirmDelete}
                className="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs disabled:opacity-50"
              >
                {saving ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
