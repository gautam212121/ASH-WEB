'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { authFetch } from '@/lib/api';
import { DEFAULT_PERMISSION_TREE } from '@/lib/permissionTree';
import { useAuth } from '@/context/AuthContext';

const backendFetch = (path, options = {}) => authFetch(path, options);

const MODULE_ICONS = {
  master_command: '👑',
  crm_leads: '🎯',
  crm_calls: '📞',
  crm_campaigns: '📣',
  crm_operations: '📋',
  finance_accounts: '💰',
  admin_console: '🏛️',
  system_configuration: '🛠️'
};

function getModuleIcon(mod) {
  if (MODULE_ICONS[mod?.id]) return MODULE_ICONS[mod.id];
  const label = String(mod?.label || '').toLowerCase();
  if (label.includes('it')) return '💻';
  if (label.includes('marketing')) return '📣';
  if (label.includes('sales')) return '📈';
  if (label.includes('management')) return '🏢';
  if (label.includes('finance')) return '💳';
  if (label.includes('hr')) return '🧑‍💼';
  if (label.includes('employee')) return '👤';
  return '📦';
}

// Columns matching Layer 2 header: View, Create, Edit, Delete, Approve/Special
const MATRIX_COLUMNS = [
  {
    key: 'view',
    short: 'V',
    label: 'View',
    headerText: 'text-blue-600',
    pillBg: 'bg-blue-50 text-blue-600 border-blue-200 hover:bg-blue-100',
    boxChecked: 'bg-blue-50 border-blue-200 text-blue-600',
    boxUnchecked: 'bg-slate-50 border-slate-200 text-slate-300 hover:border-blue-300'
  },
  {
    key: 'create',
    short: 'C',
    label: 'Create',
    headerText: 'text-emerald-600',
    pillBg: 'bg-emerald-50 text-emerald-600 border-emerald-200 hover:bg-emerald-100',
    boxChecked: 'bg-emerald-50 border-emerald-200 text-emerald-600',
    boxUnchecked: 'bg-slate-50 border-slate-200 text-slate-300 hover:border-emerald-300'
  },
  {
    key: 'edit',
    short: 'E',
    label: 'Edit',
    headerText: 'text-amber-600',
    pillBg: 'bg-amber-50 text-amber-600 border-amber-200 hover:bg-amber-100',
    boxChecked: 'bg-amber-50 border-amber-200 text-amber-600',
    boxUnchecked: 'bg-slate-50 border-slate-200 text-slate-300 hover:border-amber-300'
  },
  {
    key: 'delete',
    short: 'D',
    label: 'Delete',
    headerText: 'text-rose-600',
    pillBg: 'bg-rose-50 text-rose-600 border-rose-200 hover:bg-rose-100',
    boxChecked: 'bg-rose-50 border-rose-200 text-rose-600',
    boxUnchecked: 'bg-slate-50 border-slate-200 text-slate-300 hover:border-rose-300'
  },
  {
    key: 'special',
    short: 'A',
    label: 'Approve',
    headerText: 'text-purple-600',
    pillBg: 'bg-purple-50 text-purple-600 border-purple-200 hover:bg-purple-100',
    boxChecked: 'bg-purple-50 border-purple-200 text-purple-600',
    boxUnchecked: 'bg-slate-50 border-slate-200 text-slate-300 hover:border-purple-300'
  }
];

function resolveActionForColumn(subModule, colKey) {
  const actions = subModule.actions || [];
  if (colKey === 'edit') {
    if (actions.includes('edit')) return 'edit';
    if (actions.includes('update')) return 'update';
    return null;
  }
  if (colKey !== 'special') {
    return actions.includes(colKey) ? colKey : null;
  }
  if (subModule.specialAction && actions.includes(subModule.specialAction)) {
    return subModule.specialAction;
  }
  const priority = ['approve', 'assign', 'export', 'import', 'manage', 'invite'];
  for (const act of priority) {
    if (actions.includes(act)) return act;
  }
  return null;
}

function getAllModuleActionKeys(mod) {
  return (mod.subModules || []).flatMap(sub =>
    (sub.actions || []).map(act => `${sub.id}.${act}`)
  );
}

function QuickAddInline({ label, endpoint, createFields = {}, onCreated, onNotify }) {
  const [open, setOpen] = useState(false);
  const [nameInput, setNameInput] = useState('');
  const [busy, setBusy] = useState(false);

  async function handleAdd(e) {
    e.preventDefault();
    const clean = nameInput.trim();
    if (clean.length < 2) return;
    setBusy(true);
    try {
      const res = await backendFetch(endpoint, {
        method: 'POST',
        body: JSON.stringify({ name: clean, ...createFields })
      });
      const json = await res.json();
      if (json.success && json.data) {
        onCreated(json.data);
        setNameInput('');
        setOpen(false);
        onNotify?.(`${label} "${json.data.name}" added to MySQL!`);
      } else {
        onNotify?.(json.error || `Failed to add ${label}`);
      }
    } catch {
      onNotify?.(`Network error adding ${label}`);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="inline-flex items-center gap-1">
      <button
        type="button"
        onClick={() => setOpen(v => !v)}
        title={`Add new ${label}`}
        className="w-7 h-7 rounded-lg border border-slate-200 bg-slate-50 hover:bg-orange-50 hover:border-orange-300 text-slate-600 hover:text-orange-600 text-xs font-bold flex items-center justify-center transition"
      >
        +
      </button>
      {open && (
        <form onSubmit={handleAdd} className="inline-flex items-center gap-1 ml-1">
          <input
            type="text"
            required
            value={nameInput}
            onChange={e => setNameInput(e.target.value)}
            placeholder={`New ${label}`}
            className="w-28 px-2 py-1 rounded-lg border border-slate-300 bg-white text-xs text-slate-900 focus:outline-none focus:border-orange-500"
          />
          <button
            type="submit"
            disabled={busy}
            className="px-2 py-1 rounded-lg bg-orange-500 hover:bg-orange-600 text-white text-[11px] font-bold disabled:opacity-50"
          >
            Add
          </button>
        </form>
      )}
    </div>
  );
}

export default function RolesPermissionsPanel({
  customRoles,
  setCustomRoles,
  departments = [],
  setDepartments,
  designations = [],
  setDesignations,
  teamMembers,
  setTeamMembers,
  onNotify,
  onReloadAll
}) {
  const { refreshPermissions } = useAuth();
  const [tree, setTree] = useState(DEFAULT_PERMISSION_TREE);
  const [backendOutdated, setBackendOutdated] = useState(false);

  // Main Sub-tabs: 'configure' | 'matrix'
  const [subTab, setSubTab] = useState('configure');
  // Mode: 'role_based' | 'employee_override'
  const [accessMode, setAccessMode] = useState('role_based');

  const [expandedModules, setExpandedModules] = useState({
    crm_leads: true,
    crm_calls: true,
    admin_console: true
  });

  // Department + Designation -> Auto-Role state
  const [selectedDeptId, setSelectedDeptId] = useState('');
  const [selectedDesigId, setSelectedDesigId] = useState('');
  const [comboSelectionActive, setComboSelectionActive] = useState(true);
  const [comboDraftPermissions, setComboDraftPermissions] = useState(new Set());
  const [comboDirty, setComboDirty] = useState(false);
  const [comboTemplateRoleId, setComboTemplateRoleId] = useState('');
  const comboInitialized = useRef(false);

  const [permissionSearch, setPermissionSearch] = useState('');
  const [permissionDepartmentFilter, setPermissionDepartmentFilter] = useState('all');

  const effectiveDeptId = selectedDeptId || departments[0]?.id || '';
  const departmentDesignations = designations.filter(d => d.departmentId === effectiveDeptId);
  const effectiveDesigId = departmentDesignations.some(d => d.id === selectedDesigId)
    ? selectedDesigId
    : departmentDesignations[0]?.id || '';
  const [resolvingCombo, setResolvingCombo] = useState(false);

  const previewDept = departments.find(d => d.id === effectiveDeptId);
  const previewDesig = departmentDesignations.find(d => d.id === effectiveDesigId);
  const previewRoleName =
    previewDept && previewDesig ? `${previewDept.name} ${previewDesig.name}`.trim() : '';
  const existingComboRole = customRoles.find(
    r =>
      (r.departmentId === effectiveDeptId && r.designationId === effectiveDesigId) ||
      (previewRoleName && r.name.toLowerCase() === previewRoleName.toLowerCase())
  );

  // Direct Role configuration state
  const [selectedRoleId, setSelectedRoleId] = useState('');
  const effectiveRoleId = selectedRoleId || existingComboRole?.id || customRoles[0]?.id || '';
  const activeRole = customRoles.find(r => r.id === effectiveRoleId);
  const [editedRolePerms, setEditedRolePerms] = useState(null);
  const draftRolePerms = comboSelectionActive
    ? comboDraftPermissions
    : editedRolePerms ?? new Set(activeRole?.permissions || []);
  const roleDirty = comboSelectionActive ? comboDirty : editedRolePerms !== null;
  const [savingRole, setSavingRole] = useState(false);

  // Employee override state
  const nonOwnerMembers = teamMembers.filter(m => !m.isOwner);
  const [selectedMemberId, setSelectedMemberId] = useState('');
  const effectiveMemberId = selectedMemberId || nonOwnerMembers[0]?.id || '';
  const activeMember = nonOwnerMembers.find(m => m.id === effectiveMemberId);
  const [memberRoleName, setMemberRoleName] = useState('');
  const [memberRolePerms, setMemberRolePerms] = useState(new Set());
  const [memberOverrides, setMemberOverrides] = useState({});
  const [overrideDirty, setOverrideDirty] = useState(false);
  const [savingOverride, setSavingOverride] = useState(false);

  // Per-row Department + Designation draft for Team Table
  const [memberComboDrafts, setMemberComboDrafts] = useState({});

  const loadPermissionTree = useCallback(() => {
    return backendFetch('/api/permissions/tree')
      .then(async r => {
        if (!r.ok) {
          setBackendOutdated(true);
          return null;
        }
        return r.json();
      })
      .then(json => {
        if (json?.tree?.length) {
          setTree(json.tree);
          setBackendOutdated(false);
        }
      })
      .catch(() => {
        setBackendOutdated(true);
      });
  }, []);

  useEffect(() => {
    let active = true;
    backendFetch('/api/permissions/tree')
      .then(async r => {
        if (!r.ok) {
          if (active) setBackendOutdated(true);
          return null;
        }
        return r.json();
      })
      .then(json => {
        if (active && json?.tree?.length) {
          setTree(json.tree);
          setBackendOutdated(false);
        }
      })
      .catch(() => {
        if (active) setBackendOutdated(true);
      });
    return () => {
      active = false;
    };
  }, [customRoles.length, departments.length]);

  useEffect(() => {
    if (accessMode !== 'employee_override' || !effectiveMemberId) return;
    let active = true;
    backendFetch(`/api/members/${effectiveMemberId}/permissions`)
      .then(r => r.json())
      .then(json => {
        if (!active || !json?.success || !json.data) return;
        setMemberRoleName(json.data.roleName || 'Unassigned');
        setMemberRolePerms(new Set(json.data.rolePermissions || []));
        setMemberOverrides(json.data.overrides || {});
        setOverrideDirty(false);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [accessMode, effectiveMemberId]);

  const loadComboState = useCallback((departmentId, designationId = '') => {
    setComboSelectionActive(Boolean(departmentId));
    setSelectedRoleId('');
    setEditedRolePerms(null);
    setComboDirty(false);
    setComboTemplateRoleId('');
    const dept = departments.find(d => d.id === departmentId);
    const desig = designations.find(d => d.id === designationId);
    const comboName = dept && desig ? `${dept.name} ${desig.name}`.trim().toLowerCase() : '';
    const role = customRoles.find(
      c =>
        (c.departmentId === departmentId && c.designationId === designationId) ||
        (comboName && c.name.toLowerCase() === comboName)
    );
    setComboDraftPermissions(new Set(role?.permissions || []));
  }, [customRoles, departments, designations]);

  useEffect(() => {
    if (comboInitialized.current || !effectiveDeptId || !effectiveDesigId) return;
    comboInitialized.current = true;
    const timer = setTimeout(() => loadComboState(effectiveDeptId, effectiveDesigId), 0);
    return () => clearTimeout(timer);
  }, [effectiveDeptId, effectiveDesigId, loadComboState]);

  function selectDirectRole(role) {
    setAccessMode('role_based');
    setComboSelectionActive(false);
    setSelectedRoleId(role.id);
    setEditedRolePerms(null);
  }

  function handleReset() {
    if (accessMode === 'employee_override') {
      setOverrideDirty(false);
      if (effectiveMemberId) {
        backendFetch(`/api/members/${effectiveMemberId}/permissions`)
          .then(r => r.json())
          .then(json => {
            if (json?.success && json.data) {
              setMemberOverrides(json.data.overrides || {});
            }
          })
          .catch(() => {});
      }
      return;
    }
    if (comboSelectionActive) {
      loadComboState(effectiveDeptId, effectiveDesigId);
    } else {
      setEditedRolePerms(null);
    }
  }

  async function handleSaveChanges() {
    if (accessMode === 'employee_override') {
      await saveEmployeeOverrides();
    } else if (comboSelectionActive) {
      await handleResolveComboRole();
    } else {
      await saveRolePermissions();
    }
  }

  function toggleModuleExpand(modId) {
    setExpandedModules(prev => ({ ...prev, [modId]: !prev[modId] }));
  }

  function expandAll(open) {
    const next = {};
    for (const mod of visiblePermissionTree) next[mod.id] = open;
    setExpandedModules(next);
  }

  // Layer 1 & Layer 2 effective permission helpers
  function isPermActive(permKey) {
    if (accessMode === 'role_based') {
      return draftRolePerms.has(permKey);
    }
    if (permKey in memberOverrides) return memberOverrides[permKey] === true;
    return memberRolePerms.has(permKey);
  }

  function isModuleVisibleLayer1(mod) {
    const keys = getAllModuleActionKeys(mod);
    return keys.some(k => isPermActive(k));
  }

  function toggleModuleLayer1(mod) {
    const allKeys = getAllModuleActionKeys(mod);
    const currentlyOn = isModuleVisibleLayer1(mod);
    const viewKeys = mod.subModules
      .filter(s => (s.actions || []).includes('view'))
      .map(s => `${s.id}.view`);
    const targetKeysOn = viewKeys.length ? viewKeys : allKeys;

    if (accessMode === 'role_based') {
      const updatePerms = comboSelectionActive ? setComboDraftPermissions : setEditedRolePerms;
      updatePerms(prev => {
        const next = new Set(comboSelectionActive ? prev : prev ?? (activeRole?.permissions || []));
        if (currentlyOn) {
          for (const k of allKeys) next.delete(k);
        } else {
          for (const k of targetKeysOn) next.add(k);
        }
        return next;
      });
      if (comboSelectionActive) setComboDirty(true);
      if (!currentlyOn) setExpandedModules(prev => ({ ...prev, [mod.id]: true }));
    } else {
      setMemberOverrides(prev => {
        const next = { ...prev };
        if (currentlyOn) {
          for (const k of allKeys) next[k] = false;
        } else {
          for (const k of targetKeysOn) next[k] = true;
        }
        return next;
      });
      setOverrideDirty(true);
    }
  }

  function setAllLayer1(enable) {
    const allKeys = visiblePermissionTree.flatMap(getAllModuleActionKeys);
    if (accessMode === 'role_based') {
      if (comboSelectionActive) {
        setComboDraftPermissions(enable ? new Set(allKeys) : new Set());
        setComboDirty(true);
      } else {
        setEditedRolePerms(enable ? new Set(allKeys) : new Set());
      }
    } else {
      const next = {};
      for (const k of allKeys) {
        if (enable && !memberRolePerms.has(k)) next[k] = true;
        if (!enable && memberRolePerms.has(k)) next[k] = false;
      }
      setMemberOverrides(next);
      setOverrideDirty(true);
    }
  }

  function toggleRolePerm(permKey) {
    if (comboSelectionActive) {
      setComboDraftPermissions(prev => {
        const next = new Set(prev);
        if (next.has(permKey)) next.delete(permKey);
        else next.add(permKey);
        return next;
      });
      setComboDirty(true);
      return;
    }
    setEditedRolePerms(prev => {
      const next = new Set(prev ?? (activeRole?.permissions || []));
      if (next.has(permKey)) next.delete(permKey);
      else next.add(permKey);
      return next;
    });
  }

  function toggleWholeSubModule(sub) {
    const keys = (sub.actions || []).map(a => `${sub.id}.${a}`);
    if (!keys.length) return;
    if (accessMode === 'role_based') {
      const allActive = keys.every(k => draftRolePerms.has(k));
      const updatePerms = comboSelectionActive ? setComboDraftPermissions : setEditedRolePerms;
      updatePerms(prev => {
        const next = new Set(comboSelectionActive ? prev : prev ?? (activeRole?.permissions || []));
        for (const k of keys) {
          if (allActive) next.delete(k);
          else next.add(k);
        }
        return next;
      });
      if (comboSelectionActive) setComboDirty(true);
    } else {
      const allActive = keys.every(k => isPermActive(k));
      setMemberOverrides(prev => {
        const next = { ...prev };
        for (const k of keys) next[k] = !allActive;
        return next;
      });
      setOverrideDirty(true);
    }
  }

  function toggleWholeModuleColumn(mod, colKey) {
    const keys = mod.subModules
      .map(sub => {
        const act = resolveActionForColumn(sub, colKey);
        return act ? `${sub.id}.${act}` : null;
      })
      .filter(Boolean);
    if (!keys.length) return;

    if (accessMode === 'role_based') {
      const allActive = keys.every(k => draftRolePerms.has(k));
      const updatePerms = comboSelectionActive ? setComboDraftPermissions : setEditedRolePerms;
      updatePerms(prev => {
        const next = new Set(comboSelectionActive ? prev : prev ?? (activeRole?.permissions || []));
        for (const k of keys) {
          if (allActive) next.delete(k);
          else next.add(k);
        }
        return next;
      });
      if (comboSelectionActive) setComboDirty(true);
    } else {
      const allActive = keys.every(k => isPermActive(k));
      setMemberOverrides(prev => {
        const next = { ...prev };
        for (const k of keys) next[k] = !allActive;
        return next;
      });
      setOverrideDirty(true);
    }
  }

  function cycleEmployeeOverride(permKey) {
    const inherited = memberRolePerms.has(permKey);
    const hasOverride = permKey in memberOverrides;
    setMemberOverrides(prev => {
      const next = { ...prev };
      if (!hasOverride) next[permKey] = !inherited;
      else if (next[permKey] === !inherited) next[permKey] = inherited;
      else delete next[permKey];
      return next;
    });
    setOverrideDirty(true);
  }

  async function handleResolveComboRole() {
    if (!effectiveDeptId || !effectiveDesigId) return;
    setResolvingCombo(true);
    try {
      const res = await backendFetch('/api/roles/resolve-combo', {
        method: 'POST',
        body: JSON.stringify({
          departmentId: effectiveDeptId,
          designationId: effectiveDesigId,
          copyFromRoleId: comboTemplateRoleId || undefined
        })
      });
      const json = await res.json();
      if (json.success && json.data) {
        const role = json.data;
        const saveRes = await backendFetch(`/api/roles/${role.id}/permissions`, {
          method: 'PUT',
          body: JSON.stringify({ permissions: Array.from(comboDraftPermissions) })
        });
        const saveJson = await saveRes.json();
        if (!saveJson.success) {
          onNotify?.(saveJson.error || 'Role resolved, but saving permissions failed');
          return;
        }
        const savedRole = {
          ...role,
          permissions: saveJson.data.permissions,
          modules: saveJson.data.modules
        };
        setCustomRoles(prev => {
          const exists = prev.some(r => r.id === savedRole.id);
          return exists ? prev.map(r => (r.id === savedRole.id ? savedRole : r)) : [...prev, savedRole];
        });
        setComboDraftPermissions(new Set(savedRole.permissions));
        setComboDirty(false);
        setComboTemplateRoleId('');
        onNotify?.(`Permissions saved for "${savedRole.name}" in MySQL!`);
        refreshPermissions();
      } else {
        onNotify?.(json.error || 'Failed to save department permissions');
      }
    } catch {
      onNotify?.('Network error saving department permissions');
    } finally {
      setResolvingCombo(false);
    }
  }

  async function saveRolePermissions() {
    if (!effectiveRoleId) return;
    setSavingRole(true);
    try {
      const res = await backendFetch(`/api/roles/${effectiveRoleId}/permissions`, {
        method: 'PUT',
        body: JSON.stringify({ permissions: Array.from(draftRolePerms) })
      });
      const json = await res.json();
      if (json.success) {
        setCustomRoles(prev =>
          prev.map(r =>
            r.id === effectiveRoleId
              ? { ...r, permissions: json.data.permissions, modules: json.data.modules }
              : r
          )
        );
        setEditedRolePerms(null);
        onNotify?.(`Permissions saved for "${activeRole?.name}" in MySQL!`);
        refreshPermissions();
      } else {
        onNotify?.(json.error || 'Failed to save permissions');
      }
    } catch {
      onNotify?.('Network error saving role permissions');
    } finally {
      setSavingRole(false);
    }
  }

  async function saveEmployeeOverrides() {
    if (!effectiveMemberId) return;
    setSavingOverride(true);
    try {
      const res = await backendFetch(`/api/members/${effectiveMemberId}/permissions`, {
        method: 'PUT',
        body: JSON.stringify({ overrides: memberOverrides })
      });
      const json = await res.json();
      if (json.success) {
        setTeamMembers(prev =>
          prev.map(m => (m.id === effectiveMemberId ? { ...m, overrideCount: json.overrideCount } : m))
        );
        setOverrideDirty(false);
        onNotify?.('Individual employee overrides saved to MySQL!');
        refreshPermissions();
      } else {
        onNotify?.(json.error || 'Failed to save employee overrides');
      }
    } catch {
      onNotify?.('Network error saving employee overrides');
    } finally {
      setSavingOverride(false);
    }
  }

  async function handleAssignMemberCombo(memberId, deptId, desigId) {
    if (!deptId || !desigId) return;
    try {
      const res = await backendFetch('/api/roles/resolve-combo', {
        method: 'POST',
        body: JSON.stringify({ departmentId: deptId, designationId: desigId, memberId })
      });
      const json = await res.json();
      if (json.success && json.data) {
        onNotify?.(`Assigned role "${json.data.name}" in MySQL!`);
        onReloadAll?.();
      } else {
        onNotify?.(json.error || 'Failed to assign role');
      }
    } catch {
      onNotify?.('Network error assigning combo role');
    }
  }

  async function handleAssignMemberRole(memberId, roleName) {
    try {
      const res = await backendFetch(`/api/members/${memberId}/role`, {
        method: 'PATCH',
        body: JSON.stringify({ roleName })
      });
      const json = await res.json();
      if (json.success) {
        setTeamMembers(prev => prev.map(m => (m.id === memberId ? { ...m, role: roleName } : m)));
        onNotify?.(`Assigned role "${roleName}" in MySQL!`);
        onReloadAll?.();
      } else {
        onNotify?.(json.error || 'Failed to assign role');
      }
    } catch {
      onNotify?.('Failed to assign role');
    }
  }

  const permissionScopeTree =
    permissionDepartmentFilter === 'selected_dept' && effectiveDeptId
      ? tree
          .filter(mod => mod.id !== 'catalog_unassigned' && (!mod.departmentId || mod.departmentId === effectiveDeptId))
          .map(mod =>
            mod.departmentId
              ? {
                  ...mod,
                  subModules: mod.subModules.filter(sub =>
                    sub.moduleAssignments?.some(
                      assignment =>
                        assignment.departmentId === effectiveDeptId &&
                        (!assignment.subDepartmentId || assignment.subDepartmentId === previewDesig?.subDepartmentId) &&
                        (!assignment.designationId || assignment.designationId === effectiveDesigId)
                    )
                  )
                }
              : mod
          )
      : tree;

  const searchTerm = permissionSearch.trim().toLowerCase();
  const visiblePermissionTree = permissionScopeTree
    .filter(mod => {
      if (permissionDepartmentFilter === 'all' || permissionDepartmentFilter === 'selected_dept') return true;
      if (permissionDepartmentFilter === 'core') return !mod.departmentId;
      if (permissionDepartmentFilter === 'unassigned') return mod.id === 'catalog_unassigned';
      return mod.departmentId === permissionDepartmentFilter;
    })
    .map(mod => {
      if (!searchTerm) return mod;
      const moduleMatches = `${mod.label} ${mod.description || ''}`.toLowerCase().includes(searchTerm);
      const subModules = moduleMatches
        ? mod.subModules
        : mod.subModules.filter(sub =>
            `${sub.label} ${sub.description || ''}`.toLowerCase().includes(searchTerm)
          );
      return { ...mod, subModules };
    })
    .filter(mod => mod.subModules.length > 0);

  const isDirty = accessMode === 'employee_override' ? overrideDirty : roleDirty;
  const isSaving = savingRole || resolvingCombo || savingOverride;
  const matrixModules = visiblePermissionTree;

  return (
    <div className="space-y-5">
      {backendOutdated && (
        <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs">
          <strong>Backend Server Restart Required:</strong> Port 5001 par purana backend process chal raha hai. Naye APIs activate karne ke liye{' '}
          <code className="bg-amber-100 px-1.5 py-0.5 rounded font-mono">backend/</code> server restart karein.
        </div>
      )}

      {/* 1. PERMISSION CONTROL CENTER TOP HEADER */}
      <div className="bg-white rounded-2xl border border-slate-200 px-6 py-4 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-[11px] font-semibold text-slate-500">
            <span className="inline-flex items-center justify-center w-5 h-5 rounded-md bg-slate-100 text-slate-700">🛡️</span>
            <span>Permissions</span>
            <span className="text-slate-300">·</span>
            <span>Admin Console · TPIN Protected</span>
          </div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <span>🔐</span>
            <span>Permission Control Center</span>
          </h2>
          <p className="text-xs text-slate-500">
            Module visibility + View/Create/Edit/Delete/Approve per sub-module
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Role vs Employee Override Switch */}
          <div className="inline-flex items-center p-1 bg-slate-100 rounded-xl border border-slate-200 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setAccessMode('role_based')}
              className={`px-3 py-1.5 rounded-lg transition ${
                accessMode === 'role_based' ? 'bg-white text-slate-900 shadow-xs font-bold' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              By Role
            </button>
            <button
              type="button"
              onClick={() => setAccessMode('employee_override')}
              className={`px-3 py-1.5 rounded-lg transition ${
                accessMode === 'employee_override' ? 'bg-white text-slate-900 shadow-xs font-bold' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Employee Override
            </button>
          </div>

          <button
            type="button"
            disabled={!isDirty || isSaving}
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 text-xs font-semibold text-slate-700 transition"
          >
            <span>↻</span>
            <span>Reset</span>
          </button>

          <button
            type="button"
            disabled={(!isDirty && !(comboSelectionActive && !existingComboRole)) || isSaving}
            onClick={handleSaveChanges}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold shadow-xs transition ${
              isDirty || (comboSelectionActive && !existingComboRole)
                ? 'bg-orange-500 hover:bg-orange-600 text-white'
                : 'bg-slate-100 text-slate-400 border border-slate-200'
            }`}
          >
            <span>💾</span>
            <span>{isSaving ? 'Saving...' : isDirty ? 'Save Changes *' : 'Save Changes'}</span>
          </button>
        </div>
      </div>

      {/* 2. DEPARTMENT + DESIGNATION + COPY FROM SELECTOR BAR */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
        {accessMode === 'role_based' ? (
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="flex flex-wrap items-end gap-3">
              {/* Department Dropdown */}
              <div>
                <label className="block text-[11px] font-semibold text-slate-500 mb-1">Department</label>
                <div className="flex items-center gap-1.5">
                  <select
                    value={effectiveDeptId}
                    onChange={e => {
                      const deptId = e.target.value;
                      setSelectedDeptId(deptId);
                      const firstDesig = designations.find(d => d.departmentId === deptId);
                      setSelectedDesigId(firstDesig?.id || '');
                      loadComboState(deptId, firstDesig?.id || '');
                    }}
                    className="min-w-[165px] px-3 py-2 rounded-xl bg-white border border-slate-300 text-xs font-semibold text-slate-900 focus:outline-none focus:border-orange-500"
                  >
                    {departments.map(d => (
                      <option key={d.id} value={d.id}>{d.name}</option>
                    ))}
                  </select>
                  <QuickAddInline
                    label="Department"
                    endpoint="/api/departments"
                    onCreated={item => {
                      setDepartments?.(prev => [...prev, item].sort((a, b) => a.name.localeCompare(b.name)));
                      setSelectedDeptId(item.id);
                      setSelectedDesigId('');
                      loadComboState(item.id);
                    }}
                    onNotify={onNotify}
                  />
                </div>
              </div>

              {/* Designation Dropdown */}
              <div>
                <label className="block text-[11px] font-semibold text-slate-500 mb-1">Designation</label>
                <div className="flex items-center gap-1.5">
                  <select
                    value={effectiveDesigId}
                    onChange={e => {
                      const desigId = e.target.value;
                      setSelectedDesigId(desigId);
                      loadComboState(effectiveDeptId, desigId);
                    }}
                    className="min-w-[175px] px-3 py-2 rounded-xl bg-white border border-slate-300 text-xs font-semibold text-slate-900 focus:outline-none focus:border-orange-500"
                  >
                    {departmentDesignations.length === 0 ? (
                      <option value="">No designation</option>
                    ) : (
                      departmentDesignations.map(d => (
                        <option key={d.id} value={d.id}>
                          {d.name}{d.level ? ` (${d.level})` : ''}
                        </option>
                      ))
                    )}
                  </select>
                  <QuickAddInline
                    label="Designation"
                    endpoint="/api/designations"
                    createFields={{ departmentId: effectiveDeptId }}
                    onCreated={item => {
                      setDesignations?.(prev => [...prev, item].sort((a, b) => a.name.localeCompare(b.name)));
                      setSelectedDesigId(item.id);
                      loadComboState(effectiveDeptId, item.id);
                    }}
                    onNotify={onNotify}
                  />
                </div>
              </div>

              {/* Active Level / Role Badge Pill */}
              {comboSelectionActive && previewRoleName ? (
                <div className="pb-1">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs font-bold">
                    {previewDesig?.level ? `${previewDesig.level} — ` : ''}
                    {previewRoleName}
                    {!existingComboRole && <span className="text-[10px] font-semibold text-blue-700 ml-1">(New)</span>}
                  </span>
                </div>
              ) : activeRole ? (
                <div className="pb-1">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs font-bold">
                    Role: {activeRole.name}
                  </span>
                </div>
              ) : null}

              {/* Or Pick Direct Standalone Role */}
              <div>
                <label className="block text-[11px] font-semibold text-slate-500 mb-1">Or Direct Role</label>
                <select
                  value={comboSelectionActive ? '' : effectiveRoleId}
                  onChange={e => {
                    const role = customRoles.find(r => r.id === e.target.value);
                    if (role) selectDirectRole(role);
                  }}
                  className="min-w-[160px] px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-700 focus:outline-none focus:border-orange-500"
                >
                  <option value="">Pick standalone role...</option>
                  {customRoles.map(role => (
                    <option key={role.id} value={role.id}>
                      {role.name} ({(role.permissions || []).length})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Right: Copy From Existing Role */}
            <div>
              <label className="block text-[11px] font-semibold text-slate-500 mb-1">Copy permissions from</label>
              <select
                value={comboTemplateRoleId}
                onChange={e => {
                  const roleId = e.target.value;
                  setComboTemplateRoleId(roleId);
                  if (!roleId) return;
                  const template = customRoles.find(r => r.id === roleId);
                  const cloned = new Set(template?.permissions || []);
                  if (comboSelectionActive) {
                    setComboDraftPermissions(cloned);
                    setComboDirty(true);
                  } else {
                    setEditedRolePerms(cloned);
                  }
                  onNotify?.(`Copied ${cloned.size} permissions from "${template?.name}". Click Save Changes to apply.`);
                }}
                className="min-w-[170px] px-3 py-2 rounded-xl bg-white border border-slate-300 text-xs font-semibold text-slate-700 focus:outline-none focus:border-orange-500"
              >
                <option value="">📋 Copy from...</option>
                {customRoles.map(role => (
                  <option key={role.id} value={role.id}>
                    {role.name} ({(role.permissions || []).length} rights)
                  </option>
                ))}
              </select>
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-500 mb-1">Select Employee</label>
                <select
                  value={effectiveMemberId}
                  onChange={e => setSelectedMemberId(e.target.value)}
                  className="min-w-[260px] px-3 py-2 rounded-xl bg-white border border-slate-300 text-xs font-bold text-slate-900"
                >
                  {nonOwnerMembers.map(m => (
                    <option key={m.id} value={m.id}>
                      {m.name} ({m.role}) — {m.email}
                    </option>
                  ))}
                </select>
              </div>
              {activeMember && (
                <div className="pt-4 flex items-center gap-2 text-xs">
                  <span className="px-3 py-1 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 font-bold">
                    Base: {memberRoleName || activeMember.role}
                  </span>
                  <span className="px-3 py-1 rounded-xl bg-purple-50 border border-purple-200 text-purple-700 font-bold">
                    {Object.keys(memberOverrides).length} overrides
                  </span>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* 3. SUB-VIEW PILL TABS: Configure Permissions | Permission Matrix */}
      <div className="flex items-center gap-2.5">
        <button
          type="button"
          onClick={() => setSubTab('configure')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition ${
            subTab === 'configure'
              ? 'bg-orange-500 text-white shadow-xs'
              : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
          }`}
        >
          <span>⚙️</span>
          <span>Configure Permissions</span>
        </button>

        <button
          type="button"
          onClick={() => setSubTab('matrix')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition ${
            subTab === 'matrix'
              ? 'bg-orange-500 text-white shadow-xs'
              : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
          }`}
        >
          <span>📊</span>
          <span>Permission Matrix</span>
        </button>
      </div>

      {subTab === 'configure' ? (
        <>
          {/* 4. LAYER 1 — MODULE VISIBILITY CARD */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="text-base">🛡️</span>
                <h3 className="text-sm font-bold text-slate-900">Layer 1 — Module Visibility</h3>
                <span className="text-xs text-slate-400">(Kaun sa tab dikhega)</span>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setAllLayer1(true)}
                  className="px-3 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-700 text-[11px] font-bold transition"
                >
                  All On
                </button>
                <button
                  type="button"
                  onClick={() => setAllLayer1(false)}
                  className="px-3 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 text-[11px] font-bold transition"
                >
                  All Off
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2.5">
              {visiblePermissionTree.map(mod => {
                const isOn = isModuleVisibleLayer1(mod);
                const icon = getModuleIcon(mod);
                return (
                  <button
                    key={mod.id}
                    type="button"
                    title={mod.label}
                    onClick={() => toggleModuleLayer1(mod)}
                    className={`flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl border text-left transition ${
                      isOn
                        ? 'bg-amber-50/45 border-amber-300 text-slate-900 shadow-2xs hover:bg-amber-50'
                        : 'bg-slate-50 border-slate-200 text-slate-500 hover:border-slate-300 hover:text-slate-700'
                    }`}
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <span className={`text-sm shrink-0 ${isOn ? '' : 'grayscale opacity-70'}`}>{icon}</span>
                      <span className="text-xs font-semibold truncate">{mod.label}</span>
                      <span className="text-[10px] font-bold text-slate-400 shrink-0">({mod.subModules.length})</span>
                    </span>
                    {isOn && (
                      <span className="w-4 h-4 rounded bg-emerald-600 text-white text-[10px] font-bold flex items-center justify-center shrink-0">
                        ✓
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 5. LAYER 2 — SUBCATEGORY & ITEM PERMISSIONS CARD */}
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
            <div className="px-5 py-4 border-b border-slate-200 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-base">👥</span>
                <h3 className="text-sm font-bold text-slate-900">Layer 2 — Subcategory &amp; Item Permissions</h3>
                <span className="text-xs text-slate-400">(V/C/E/D/A per subcategory &amp; individual item)</span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="search"
                  value={permissionSearch}
                  onChange={e => setPermissionSearch(e.target.value)}
                  placeholder="Search modules..."
                  className="px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 text-xs text-slate-800 focus:outline-none focus:border-orange-500 focus:bg-white w-44"
                />
                <select
                  value={permissionDepartmentFilter}
                  onChange={e => setPermissionDepartmentFilter(e.target.value)}
                  className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 focus:outline-none focus:border-orange-500"
                >
                  <option value="all">All Navbar Modules ({tree.length})</option>
                  <option value="core">Core CRM &amp; Admin</option>
                  {effectiveDeptId && (
                    <option value="selected_dept">Assigned to {previewDept?.name || 'Selected Dept'}</option>
                  )}
                  {[...new Map(tree.filter(mod => mod.departmentId).map(mod => [mod.departmentId, mod.label])).entries()]
                    .map(([departmentId, label]) => (
                      <option key={departmentId} value={departmentId}>{label}</option>
                    ))}
                  {tree.some(mod => mod.id === 'catalog_unassigned') && (
                    <option value="unassigned">Unassigned Modules</option>
                  )}
                </select>
                <button
                  type="button"
                  onClick={loadPermissionTree}
                  className="px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-slate-600 hover:text-slate-900 text-[11px] font-semibold"
                >
                  ↻ Sync
                </button>
                <button
                  type="button"
                  onClick={() => expandAll(true)}
                  className="px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-slate-600 hover:text-slate-900 text-[11px] font-semibold"
                >
                  Expand All
                </button>
                <button
                  type="button"
                  onClick={() => expandAll(false)}
                  className="px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-slate-600 hover:text-slate-900 text-[11px] font-semibold"
                >
                  Collapse All
                </button>
              </div>
            </div>

            <div className="p-4 space-y-3 bg-slate-50/40">
              {visiblePermissionTree.map(mod => {
                const isExpanded = !!expandedModules[mod.id];
                const modKeys = getAllModuleActionKeys(mod);
                const activeCount = modKeys.filter(isPermActive).length;
                const icon = getModuleIcon(mod);

                return (
                  <div key={mod.id} className="rounded-xl border border-slate-200 bg-white overflow-hidden">
                    {/* Module Header */}
                    <div className="px-4 py-3 flex flex-wrap items-center justify-between gap-3 hover:bg-slate-50/60 transition">
                      <button
                        type="button"
                        onClick={() => toggleModuleExpand(mod.id)}
                        className="flex items-center gap-2.5 text-left"
                      >
                        <span className="text-slate-400 text-xs font-bold w-4">{isExpanded ? '▾' : '▸'}</span>
                        <span className="text-base">{icon}</span>
                        <span className="text-sm font-bold text-slate-900">{mod.label}</span>
                        <span className="px-2.5 py-0.5 rounded-full bg-orange-50 text-orange-700 border border-orange-200 text-[11px] font-semibold">
                          {mod.subModules.length} sub-modules · {activeCount} active
                        </span>
                      </button>

                      {/* Right Quick V C E D A Pills */}
                      <div className="flex items-center gap-1.5">
                        {MATRIX_COLUMNS.map(col => {
                          const hasAny = mod.subModules.some(s => resolveActionForColumn(s, col.key));
                          if (!hasAny) return <span key={col.key} className="w-7 h-7" />;
                          return (
                            <button
                              key={col.key}
                              type="button"
                              onClick={() => toggleWholeModuleColumn(mod, col.key)}
                              title={`Toggle all ${col.label} in ${mod.label}`}
                              className={`w-7 h-7 rounded-lg border text-[11px] font-bold flex items-center justify-center transition ${col.pillBg}`}
                            >
                              {col.short}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Expanded Subcategory / Item Grid */}
                    {isExpanded && (
                      <div className="border-t border-slate-100">
                        <div className="overflow-x-auto">
                          <div className="min-w-[740px]">
                            <div className="grid grid-cols-12 items-center px-5 py-2.5 bg-slate-50/70 border-b border-slate-100 text-[11px] font-bold">
                              <div className="col-span-5 text-slate-500">Subcategory / Item</div>
                              {MATRIX_COLUMNS.map(col => (
                                <div key={col.key} className={`col-span-1 text-center ${col.headerText}`}>
                                  {col.label}
                                </div>
                              ))}
                              <div className="col-span-2 text-center text-orange-600">Scope</div>
                            </div>

                            <div className="divide-y divide-slate-100">
                              {mod.subModules.map(sub => {
                                const rowKeys = (sub.actions || []).map(a => `${sub.id}.${a}`);
                                const rowActiveCount = rowKeys.filter(isPermActive).length;
                                const allRowActive = rowKeys.length > 0 && rowActiveCount === rowKeys.length;
                                const scopeText = allRowActive ? 'All' : rowActiveCount > 0 ? 'Custom' : 'Off';

                                return (
                                  <div
                                    key={sub.id}
                                    className="grid grid-cols-12 items-center px-5 py-2.5 hover:bg-slate-50/70 transition"
                                  >
                                    <div className="col-span-5 pr-3">
                                      <div className="text-xs font-semibold text-slate-800">{sub.label}</div>
                                      <div className="text-[11px] text-slate-400 truncate">{sub.description}</div>
                                    </div>

                                    {MATRIX_COLUMNS.map(col => {
                                      const act = resolveActionForColumn(sub, col.key);
                                      if (!act) {
                                        return (
                                          <div key={col.key} className="col-span-1 flex justify-center">
                                            <span className="w-7 h-7 rounded-lg border border-slate-100 bg-slate-50/50 text-slate-300 text-xs flex items-center justify-center">
                                              —
                                            </span>
                                          </div>
                                        );
                                      }

                                      const permKey = `${sub.id}.${act}`;
                                      if (accessMode === 'role_based') {
                                        const checked = draftRolePerms.has(permKey);
                                        return (
                                          <div key={col.key} className="col-span-1 flex flex-col items-center justify-center">
                                            <button
                                              type="button"
                                              onClick={() => toggleRolePerm(permKey)}
                                              title={`${sub.label}: ${act}`}
                                              className={`w-7 h-7 rounded-lg border text-xs font-bold flex items-center justify-center transition ${
                                                checked ? col.boxChecked : col.boxUnchecked
                                              }`}
                                            >
                                              {checked ? '✓' : ''}
                                            </button>
                                            {col.key === 'special' && act !== 'approve' && (
                                              <span className="text-[9px] text-purple-600 font-semibold leading-none mt-0.5 capitalize">
                                                {sub.specialLabel || act}
                                              </span>
                                            )}
                                          </div>
                                        );
                                      }

                                      const inherited = memberRolePerms.has(permKey);
                                      const hasOverride = permKey in memberOverrides;
                                      const overrideVal = memberOverrides[permKey];
                                      const effective = hasOverride ? overrideVal : inherited;

                                      let cls = col.boxUnchecked;
                                      let sym = '';
                                      if (hasOverride && overrideVal === true) {
                                        cls = 'bg-emerald-600 border-emerald-600 text-white';
                                        sym = '+';
                                      } else if (hasOverride && overrideVal === false) {
                                        cls = 'bg-rose-600 border-rose-600 text-white';
                                        sym = '−';
                                      } else if (effective) {
                                        cls = col.boxChecked;
                                        sym = '✓';
                                      }

                                      return (
                                        <div key={col.key} className="col-span-1 flex justify-center">
                                          <button
                                            type="button"
                                            onClick={() => cycleEmployeeOverride(permKey)}
                                            title={`${sub.label} (${act}) — click to cycle`}
                                            className={`w-7 h-7 rounded-lg border text-xs font-bold flex items-center justify-center transition ${cls}`}
                                          >
                                            {sym}
                                          </button>
                                        </div>
                                      );
                                    })}

                                    <div className="col-span-2 flex justify-center">
                                      <button
                                        type="button"
                                        onClick={() => toggleWholeSubModule(sub)}
                                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full border text-[11px] font-semibold transition ${
                                          allRowActive
                                            ? 'bg-slate-100 border-slate-300 text-slate-800'
                                            : rowActiveCount > 0
                                            ? 'bg-amber-50 border-amber-200 text-amber-800'
                                            : 'bg-white border-slate-200 text-slate-400 hover:text-slate-700'
                                        }`}
                                      >
                                        <span>{allRowActive ? '👁️ All' : rowActiveCount > 0 ? `⚡ ${scopeText}` : '👤 Self / Off'}</span>
                                      </button>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </>
      ) : (
        /* 6. PERMISSION MATRIX COMPARISON TAB */
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Organization Permission Matrix</h3>
              <p className="text-xs text-slate-500">Compare module access across all roles and click Edit to configure.</p>
            </div>
            <span className="text-xs font-semibold text-slate-500">{customRoles.length} Roles</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <tr>
                  <th className="px-4 py-3 font-bold">Role</th>
                  {matrixModules.map(mod => (
                    <th key={mod.id} className="px-3 py-3 text-center font-semibold">
                      {mod.label.split(' ')[0]}
                    </th>
                  ))}
                  <th className="px-4 py-3 text-right font-bold">Rights</th>
                  <th className="px-4 py-3 text-right font-bold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {customRoles.map(role => {
                  const roleSet = new Set(role.permissions || []);
                  return (
                    <tr key={role.id} className="hover:bg-slate-50/60">
                      <td className="px-4 py-3 font-bold text-slate-900">{role.name}</td>
                      {matrixModules.map(mod => {
                        const keys = getAllModuleActionKeys(mod);
                        const count = keys.filter(k => roleSet.has(k)).length;
                        return (
                          <td key={mod.id} className="px-3 py-3 text-center">
                            {count === 0 ? (
                              <span className="text-slate-300">—</span>
                            ) : count === keys.length ? (
                              <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold">
                                Full
                              </span>
                            ) : (
                              <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 text-[10px] font-bold">
                                {count}/{keys.length}
                              </span>
                            )}
                          </td>
                        );
                      })}
                      <td className="px-4 py-3 text-right font-mono text-slate-600">{roleSet.size}</td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => {
                            selectDirectRole(role);
                            setSubTab('configure');
                          }}
                          className="px-2.5 py-1 rounded-lg bg-orange-50 hover:bg-orange-100 text-orange-700 border border-orange-200 text-[11px] font-bold"
                        >
                          Edit
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 7. TEAM MEMBERS & ROLE ASSIGNMENT TABLE */}
      <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-4">
        <div>
          <h3 className="text-sm font-bold text-slate-900">Team Members &amp; Role Assignment</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Assign Department + Designation or an existing role directly, or open Employee Override.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 font-semibold">
                <th className="pb-3">Employee</th>
                <th className="pb-3">Current Role</th>
                <th className="pb-3">Department</th>
                <th className="pb-3">Designation</th>
                <th className="pb-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {teamMembers.map(member => {
                const matchedDept = departments.find(d => d.name.toLowerCase() === (member.department || '').toLowerCase());
                const matchedDesig = designations.find(d => d.name.toLowerCase() === (member.designation || '').toLowerCase());
                const draft = memberComboDrafts[member.id] || {
                  deptId: matchedDept?.id || '',
                  desigId: matchedDesig?.id || ''
                };

                return (
                  <tr key={member.id} className="hover:bg-slate-50/70 transition">
                    <td className="py-3">
                      <div className="font-semibold text-slate-900">{member.name}</div>
                      <div className="text-[10px] text-slate-500">{member.email}</div>
                    </td>
                    <td className="py-3">
                      <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 font-bold text-[10px]">
                        {member.role}
                      </span>
                      {member.overrideCount > 0 && (
                        <span className="ml-1.5 px-2 py-0.5 rounded-full bg-purple-50 text-purple-700 border border-purple-200 font-bold text-[10px]">
                          +{member.overrideCount} override
                        </span>
                      )}
                    </td>
                    <td className="py-3 pr-2">
                      {member.isOwner ? (
                        <span className="text-slate-400">{member.department}</span>
                      ) : (
                        <select
                          value={draft.deptId}
                          onChange={e =>
                            setMemberComboDrafts(prev => ({
                              ...prev,
                              [member.id]: { ...draft, deptId: e.target.value }
                            }))
                          }
                          className="px-2 py-1.5 rounded-lg bg-slate-50 border border-slate-300 text-xs font-medium text-slate-800"
                        >
                          <option value="">Dept...</option>
                          {departments.map(d => (
                            <option key={d.id} value={d.id}>{d.name}</option>
                          ))}
                        </select>
                      )}
                    </td>
                    <td className="py-3 pr-2">
                      {member.isOwner ? (
                        <span className="text-slate-400">{member.designation}</span>
                      ) : (
                        <select
                          value={draft.desigId}
                          onChange={e =>
                            setMemberComboDrafts(prev => ({
                              ...prev,
                              [member.id]: { ...draft, desigId: e.target.value }
                            }))
                          }
                          className="px-2 py-1.5 rounded-lg bg-slate-50 border border-slate-300 text-xs font-medium text-slate-800"
                        >
                          <option value="">Designation...</option>
                          {designations.map(d => (
                            <option key={d.id} value={d.id}>{d.name}</option>
                          ))}
                        </select>
                      )}
                    </td>
                    <td className="py-3 text-right">
                      {member.isOwner ? (
                        <span className="text-[11px] font-semibold text-slate-400">Locked (Owner)</span>
                      ) : (
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={!draft.deptId || !draft.desigId}
                            onClick={() => handleAssignMemberCombo(member.id, draft.deptId, draft.desigId)}
                            className="px-2.5 py-1.5 rounded-lg bg-orange-500 hover:bg-orange-600 disabled:bg-slate-100 disabled:text-slate-400 text-white text-[11px] font-bold transition"
                          >
                            Assign
                          </button>
                          <select
                            value={member.role}
                            onChange={e => handleAssignMemberRole(member.id, e.target.value)}
                            className="px-2 py-1.5 rounded-lg bg-slate-50 border border-slate-300 text-[11px] font-semibold text-slate-700"
                          >
                            {customRoles.map(r => (
                              <option key={r.id} value={r.name}>{r.name}</option>
                            ))}
                          </select>
                          <button
                            type="button"
                            onClick={() => {
                              setAccessMode('employee_override');
                              setSelectedMemberId(member.id);
                              setSubTab('configure');
                            }}
                            className="px-2.5 py-1.5 rounded-lg bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200 text-[11px] font-bold"
                          >
                            Override
                          </button>
                        </div>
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
  );
}
