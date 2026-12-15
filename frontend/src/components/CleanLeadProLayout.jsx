'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuth } from '../context/AuthContext';
import { Icon } from './Icons';
import { getPermittedMenuItems } from '../lib/leadproModules';
import { API_BASE, authFetch } from '../lib/api';
import AdminConsolePinPrompt from './AdminConsolePinPrompt';
import WebsiteContentPanel from './WebsiteContentPanel';
import RolesPermissionsPanel from './RolesPermissionsPanel';
import DepartmentMasterPanel from './DepartmentMasterPanel';
import EmployeeRecordsPanel from './EmployeeRecordsPanel';
import ModuleCatalogPanel from './ModuleCatalogPanel';
import DeveloperDashboard from './DeveloperDashboard';
import MasterOverviewPanel from './MasterOverviewPanel';
import CategoryLeadsPanel from './CategoryLeadsPanel';
import LeadCategoriesPanel from './LeadCategoriesPanel';
import MetaConnectPanel from './MetaConnectPanel';
import TeamManagementPanel from './TeamManagementPanel';
import ItSubModuleWorkspace from './ItSubModuleWorkspace';
import { IT_SUB_MODULE_CONFIGS, resolveItSubModuleConfig } from '../lib/itSubModules';

const backendFetch = (path, options = {}) => authFetch(path, options);

export function CleanLeadProLayout({ initialTab = 'dashboard' } = {}) {
  const router = useRouter();
  const pathname = usePathname();
  const isAdminRoute = pathname?.startsWith('/admin');
  const { user, isOwner, permissions, accessibleModules, dynamicModules, permissionTree, can, login, logout } = useAuth();

  // Active Menu Tab
  const [activeTab, setActiveTab] = useState(initialTab);
  const [expandedMenuGroups, setExpandedMenuGroups] = useState({});
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [leadCategories, setLeadCategories] = useState([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState('all');
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showAdminPinPrompt, setShowAdminPinPrompt] = useState(false);
  const [adminConsoleExpiresAt, setAdminConsoleExpiresAt] = useState(null);
  const [tpinRemainingSec, setTpinRemainingSec] = useState(0);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [switchEmail, setSwitchEmail] = useState('');
  const [switchPassword, setSwitchPassword] = useState('');
  const [switchError, setSwitchError] = useState('');
  const [switchLoading, setSwitchLoading] = useState(false);
  const hasAdminConsoleAccess =
    isOwner ||
    can('admin_access', 'view') ||
    accessibleModules.includes('admin_access');
  const [notification, setNotification] = useState('');
  const [apiErrors, setApiErrors] = useState([]);
  const [connectionStatus, setConnectionStatus] = useState('healthy'); // 'healthy' | 'warning' | 'disconnected'
  const [isRetrying, setIsRetrying] = useState(false);

  // ----------------------------------------------------
  // 1. STATE BACKED DIRECTLY BY FASTIFY + MYSQL BACKEND
  // ----------------------------------------------------
  const [leads, setLeads] = useState([]);
  const [campaigns, setCampaigns] = useState([]);
  const [callLogs, setCallLogs] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [customRoles, setCustomRoles] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [designations, setDesignations] = useState([]);
  const [teamMembers, setTeamMembers] = useState([]);
  const [integrations, setIntegrations] = useState([]);
  const [activityLogs, setActivityLogs] = useState([]);
  const [itOverview, setItOverview] = useState(null);

  // Form states
  const [newCampaignName, setNewCampaignName] = useState('');
  const [newCampaignType, setNewCampaignType] = useState('Email');
  const [newCampaignBudget, setNewCampaignBudget] = useState('');

  const [dialerLeadId, setDialerLeadId] = useState('');
  const [dialerNumber, setDialerNumber] = useState('');
  const [isCalling, setIsCalling] = useState(false);
  const [callTimer, setCallTimer] = useState(0);
  const [callOutcome, setCallOutcome] = useState('Interested - Send Proposal');
  const [callNotes, setCallNotes] = useState('');

  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskDue, setNewTaskDue] = useState('');
  const [newTaskPriority, setNewTaskPriority] = useState('High');
  const [newTaskAssignee, setNewTaskAssignee] = useState('');

  const [msgChannel, setMsgChannel] = useState('WhatsApp');
  const [selectedLeadForMsg, setSelectedLeadForMsg] = useState('');
  const [msgBody, setMsgBody] = useState('');
  const [msgHistory, setMsgHistory] = useState([]);

  const [automations, setAutomations] = useState([]);
  const [showNewAutoForm, setShowNewAutoForm] = useState(false);
  const [newAutoForm, setNewAutoForm] = useState({ name: '', trigger: '', action: '' });

  const [landingForms, setLandingForms] = useState([]);
  const [showNewFormCreator, setShowNewFormCreator] = useState(false);
  const [newLandingForm, setNewLandingForm] = useState({ title: '', categorySlug: '', sourceTag: '', path: '/contact' });

  const [testingApiId, setTestingApiId] = useState('');

  const [showAddApiModal, setShowAddApiModal] = useState(false);
  const [newApiForm, setNewApiForm] = useState({
    name: '',
    category: 'Lead Inbound Webhook',
    key: '',
    endpoint: '',
    mode: 'Live Production'
  });

  const [orgSettings, setOrgSettings] = useState({
    companyName: '',
    gstin: '',
    email: '',
    phone: '',
    currency: 'INR (₹)',
    autoLeadAssign: true,
    callRecording: true
  });

  // Call timer interval
  useEffect(() => {
    if (!isCalling) return;
    const interval = setInterval(() => setCallTimer(t => t + 1), 1000);
    return () => clearInterval(interval);
  }, [isCalling]);

  // ----------------------------------------------------
  // 2. FETCH ALL MODULE DATA FROM BACKEND API WITH ERROR TRACKING
  // ----------------------------------------------------
  async function loadBackendData() {
    try {
      setIsRetrying(true);
      const errors = [];
      let attemptedCount = 0;

      async function fetchModule(name, path) {
        attemptedCount += 1;
        for (let attempt = 1; attempt <= 2; attempt += 1) {
          try {
            const res = await backendFetch(`${path}`, {});
            const json = await res.json().catch(() => null);
            if (!res.ok) {
              if (attempt === 1 && [502, 503, 504].includes(res.status)) {
                await new Promise(r => setTimeout(r, 1000));
                continue;
              }
              const message = json?.error || `HTTP ${res.status} error from ${path}`;
              errors.push({ module: name, path, status: res.status, message });
              return { success: false, data: null };
            }
            return { success: true, data: json?.data !== undefined ? json.data : json };
          } catch {
            if (attempt === 1) {
              await new Promise(r => setTimeout(r, 1000));
              continue;
            }
            errors.push({
              module: name,
              path,
              status: 0,
              message: `Cannot connect to ${API_BASE}${path}. Backend server is offline or unreachable.`
            });
            return { success: false, data: null };
          }
        }
        return { success: false, data: null };
      }

      // Batch 1: Core Lead & Team Data
      const [catRes, ldRes, mbrRes, rlsRes] = await Promise.all([
        fetchModule('Lead Categories', '/api/lead-categories'),
        (isOwner || can('leads', 'view')) ? fetchModule('Leads', '/api/leads?limit=200') : Promise.resolve({ success: true, data: null }),
        (isOwner || can('team', 'view') || can('leads', 'assign')) ? fetchModule('Members', '/api/members') : Promise.resolve({ success: true, data: null }),
        (isOwner || can('roles', 'view')) ? fetchModule('Roles', '/api/roles') : Promise.resolve({ success: true, data: null })
      ]);

      // Batch 2: Operations & Hierarchy
      const [cmpRes, tskRes, clRes, deptRes, desigRes] = await Promise.all([
        (isOwner || can('campaigns', 'view')) ? fetchModule('Campaigns', '/api/campaigns') : Promise.resolve({ success: true, data: null }),
        (isOwner || can('tasks', 'view')) ? fetchModule('Tasks', '/api/tasks') : Promise.resolve({ success: true, data: null }),
        (isOwner || can('calls', 'view')) ? fetchModule('Calls', '/api/calls') : Promise.resolve({ success: true, data: null }),
        (isOwner || can('team', 'view') || can('roles', 'view')) ? fetchModule('Departments', '/api/departments') : Promise.resolve({ success: true, data: null }),
        (isOwner || can('team', 'view') || can('roles', 'view')) ? fetchModule('Designations', '/api/designations') : Promise.resolve({ success: true, data: null })
      ]);

      // Batch 3: Settings, Integrations, Operations & Logs
      const [intRes, actRes, setRes, autoRes, frmRes, msgRes] = await Promise.all([
        (isOwner || can('integrations', 'view')) ? fetchModule('Integrations', '/api/integrations') : Promise.resolve({ success: true, data: null }),
        (isOwner || can('activity_logs', 'view')) ? fetchModule('Activity Logs', '/api/activity-logs') : Promise.resolve({ success: true, data: null }),
        (isOwner || can('settings', 'view')) ? fetchModule('Settings', '/api/settings') : Promise.resolve({ success: true, data: null }),
        (isOwner || can('campaigns', 'view')) ? fetchModule('Automations', '/api/automations') : Promise.resolve({ success: true, data: null }),
        (isOwner || can('leads', 'view')) ? fetchModule('Landing Forms', '/api/landing-forms') : Promise.resolve({ success: true, data: null }),
        (isOwner || can('campaigns', 'view')) ? fetchModule('Messages', '/api/messages') : Promise.resolve({ success: true, data: null })
      ]);

      if (ldRes.success && ldRes.data) setLeads(ldRes.data);
      if (catRes.success && catRes.data) setLeadCategories(catRes.data);
      if (cmpRes.success && cmpRes.data) setCampaigns(cmpRes.data);
      if (tskRes.success && tskRes.data) setTasks(tskRes.data);
      if (clRes.success && clRes.data) setCallLogs(clRes.data);
      if (rlsRes.success && rlsRes.data) {
        setCustomRoles(rlsRes.data);
      }
      if (deptRes.success && deptRes.data) {
        setDepartments(deptRes.data);
      }
      if (desigRes.success && desigRes.data) {
        setDesignations(desigRes.data);
      }
      if (mbrRes.success && mbrRes.data) {
        setTeamMembers(mbrRes.data);
      }
      if (intRes.success && intRes.data) setIntegrations(intRes.data);
      if (actRes.success && actRes.data) setActivityLogs(actRes.data);
      if (setRes.success && setRes.data) setOrgSettings(setRes.data);
      if (autoRes.success && autoRes.data) setAutomations(autoRes.data);
      if (frmRes.success && frmRes.data) setLandingForms(frmRes.data);
      if (msgRes.success && msgRes.data) setMsgHistory(msgRes.data);

      const hasItPerm = isOwner ||
        can('developer_dashboard', 'view') ||
        can('projects', 'view') ||
        Array.from(permissions || []).some(p => String(p).startsWith('seed_it_'));
      if (hasItPerm) {
        backendFetch('/api/it/overview')
          .then(r => (r.ok ? r.json() : null))
          .then(j => {
            if (j?.success && j.data) setItOverview(j.data);
          })
          .catch(() => {});
      }

      if (errors.length > 0) {
        setApiErrors(errors);
        const allFailed = attemptedCount > 0 && errors.length >= attemptedCount;
        setConnectionStatus(allFailed ? 'disconnected' : 'warning');
      } else {
        setApiErrors([]);
        setConnectionStatus('healthy');
      }
    } catch (err) {
      console.error('Fatal data loader failure:', err);
      setConnectionStatus('disconnected');
    } finally {
      setIsRetrying(false);
    }
  }

  useEffect(() => {
    if (!user) return;
    const timer = setTimeout(() => {
      loadBackendData();
    }, 0);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, isOwner, permissions]);

  const visibleMenuItems = getPermittedMenuItems(
    user,
    accessibleModules,
    dynamicModules,
    permissionTree,
    permissions
  );
  const sidebarSubModules = visibleMenuItems
    .filter(item => item.isCategory)
    .flatMap(item => item.children || []);
  const activeMenuItem = sidebarSubModules.find(item => item.id === activeTab || item.targetTab === activeTab);
  const DIRECT_TABS = new Set(['master', 'dashboard', 'all_leads', 'lead_categories', 'meta_connect', 'team', 'roles_permissions', 'analytics']);
  const selectedTab = activeTab === 'master' && (isOwner || can('master', 'view') || can('master_overview', 'view'))
    ? 'master'
    : activeTab === 'dashboard'
      ? 'dashboard'
      : activeMenuItem?.targetTab || (DIRECT_TABS.has(activeTab) ? activeTab : 'dashboard');
  const activeDynamicModule = dynamicModules.find(module => `module_${module.id}` === selectedTab);
  const activePermissionSubModule = activeMenuItem &&
    (activeMenuItem.targetTab.startsWith('permission_') ||
      (activeMenuItem.subModule.moduleId && !activeDynamicModule))
    ? activeMenuItem.subModule
    : null;
  const activeItSubModule = activeDynamicModule || activePermissionSubModule;
  const activeItConfig = resolveItSubModuleConfig(activeItSubModule);
  const itDashboardChild = sidebarSubModules.find(
    item => item.subModule?.id === 'seed_it_it_dashboard' || item.name?.toLowerCase() === 'it dashboard'
  );
  const hasItDashboardAccess = Boolean(itDashboardChild) || isOwner || can('developer_dashboard', 'view');
  const activeItSubKey = activeItSubModule?.key || activeItSubModule?.id || activeItConfig?.key || '';
  const canItAction = (action, fallbackMod) =>
    isOwner ||
    can(activeItSubKey, action) ||
    (action === 'edit' && can(activeItSubKey, 'update')) ||
    (fallbackMod ? can(fallbackMod, action) : false);
  const dashboardModules = sidebarSubModules;
  const hasDashboardModule = moduleId => isOwner ||
    dashboardModules.some(item => item.id === moduleId || item.targetTab === moduleId);
  const dashboardMetrics = [
    hasDashboardModule('all_leads') && {
      label: 'Total Leads',
      value: leads.length,
      moduleId: 'all_leads'
    },
    hasDashboardModule('campaigns') && {
      label: 'Active Campaigns',
      value: campaigns.filter(campaign => String(campaign.status).toLowerCase() === 'active').length,
      moduleId: 'campaigns'
    },
    hasDashboardModule('call_mgmt') && {
      label: 'Call Records',
      value: callLogs.length,
      moduleId: 'call_mgmt'
    },
    hasDashboardModule('followups_tasks') && {
      label: 'Open Tasks',
      value: tasks.filter(task => !task.completed && String(task.status).toLowerCase() !== 'completed').length,
      moduleId: 'followups_tasks'
    }
  ].filter(Boolean);
  const roleContext = [user?.department, user?.designation].filter(Boolean).join(' / ');

  // ----------------------------------------------------
  // 3. BACKEND API MUTATION HANDLERS
  // ----------------------------------------------------

  // B. Campaigns
  async function handleCreateCampaign(e) {
    e.preventDefault();
    if (!newCampaignName.trim()) return;

    try {
      const res = await backendFetch(`/api/campaigns`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: newCampaignName.trim(),
          type: newCampaignType,
          budget: newCampaignBudget
        })
      });
      const data = await res.json();
      if (data.success && data.data) {
        setCampaigns(prev => [data.data, ...prev]);
        setNewCampaignName('');
        setNewCampaignBudget('');
        triggerNotify(`Campaign "${data.data.name}" saved to database!`);
      } else {
        triggerNotify(data.error || 'Failed to launch campaign');
      }
    } catch (err) {
      triggerNotify('Failed to launch campaign');
    }
  }

  async function handleToggleCampaignStatus(id) {
    try {
      const res = await backendFetch(`/api/campaigns/${id}/toggle`, {
        method: 'PATCH',
      });
      const data = await res.json();
      if (data.success) {
        setCampaigns(prev => prev.map(c => c.id === id ? { ...c, status: data.status } : c));
        triggerNotify(`Campaign status updated to ${data.status} in MySQL`);
      }
    } catch (err) {
      triggerNotify('Failed to toggle campaign');
    }
  }

  // C. Calling
  function handleStartCall() {
    if (!dialerNumber.trim()) {
      triggerNotify('Please enter or select a target phone number first');
      return;
    }
    setCallTimer(0);
    setIsCalling(true);
    triggerNotify(`Calling ${dialerNumber}...`);
  }

  async function handleEndCall() {
    const elapsed = callTimer || 60;
    setIsCalling(false);
    setCallTimer(0);

    try {
      const res = await backendFetch(`/api/calls`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          leadId: dialerLeadId || undefined,
          phoneNumber: dialerNumber.trim(),
          outcome: callOutcome,
          duration: elapsed,
          notes: callNotes
        })
      });
      const data = await res.json();
      if (data.success && data.data) {
        setCallLogs(prev => [data.data, ...prev]);
        triggerNotify(`Call logged: ${callOutcome} (${data.data.duration})`);
        setCallNotes('');
      } else {
        triggerNotify(data.error || 'Failed to log call');
      }
    } catch (err) {
      triggerNotify('Failed to save call to database');
    }
  }

  // D. Tasks & Follow-ups
  async function handleAddTask(e) {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;

    try {
      const res = await backendFetch(`/api/tasks`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: newTaskTitle.trim(),
          priority: newTaskPriority,
          dueDate: newTaskDue || null,
          assignedToId: newTaskAssignee || null
        })
      });
      const data = await res.json();
      if (data.success && data.data) {
        setTasks(prev => [data.data, ...prev]);
        setNewTaskTitle('');
        setNewTaskDue('');
        setNewTaskAssignee('');
        triggerNotify(`Task "${data.data.title}" saved!`);
      } else {
        triggerNotify(data.error || 'Failed to save task');
      }
    } catch (err) {
      triggerNotify('Failed to save task to backend');
    }
  }

  async function handleToggleTask(id) {
    try {
      const res = await backendFetch(`/api/tasks/${id}/toggle`, {
        method: 'PATCH',
      });
      const data = await res.json();
      if (data.success) {
        setTasks(prev => prev.map(t => t.id === id ? { ...t, completed: data.completed } : t));
      }
    } catch (err) {
      triggerNotify('Failed to toggle task');
    }
  }

  // F. APIs & Integrations
  async function handleSaveNewApi(e) {
    e.preventDefault();
    if (!newApiForm.name) return;

    try {
      const res = await backendFetch(`/api/integrations`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(newApiForm)
      });
      const data = await res.json();
      if (data.success && data.data) {
        setIntegrations(prev => [data.data, ...prev]);
        setShowAddApiModal(false);
        setNewApiForm({ name: '', category: 'Lead Inbound Webhook', key: '', endpoint: '', mode: 'Live Production' });
        triggerNotify(`API "${data.data.name}" connected and saved to MySQL database!`);
      }
    } catch (err) {
      triggerNotify('Failed to connect API');
    }
  }

  async function handleDeleteApi(id) {
    try {
      const res = await backendFetch(`/api/integrations/${id}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (data.success) {
        setIntegrations(prev => prev.filter(i => i.id !== id));
        triggerNotify('Integration removed from MySQL database');
      }
    } catch (err) {
      triggerNotify('Failed to delete integration');
    }
  }

  // G. Settings
  async function handleSaveSettings(e) {
    e.preventDefault();
    try {
      const res = await backendFetch(`/api/settings`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(orgSettings)
      });
      const data = await res.json();
      if (data.success) {
        triggerNotify('Organization settings saved to MySQL database!');
      }
    } catch (err) {
      triggerNotify('Failed to save settings');
    }
  }

  // H. WhatsApp / Email Message Send (DB Persisted)
  async function handleSendMessage(e) {
    e.preventDefault();
    if (!msgBody.trim()) return;
    const targetLeadId = selectedLeadForMsg || leads[0]?.id || '';
    if (!targetLeadId) {
      triggerNotify('Select or create a lead first before logging outreach.');
      return;
    }

    try {
      const res = await backendFetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          channel: msgChannel,
          leadId: targetLeadId,
          body: msgBody.trim()
        })
      });
      const data = await res.json();
      if (data.success && data.data) {
        setMsgHistory(prev => [data.data, ...prev]);
        triggerNotify(`${msgChannel} outreach logged for ${data.data.to}`);
        setMsgBody('');
      } else {
        triggerNotify(data.error || 'Failed to save message');
      }
    } catch {
      triggerNotify('Failed to send message to backend');
    }
  }

  async function handleToggleAutomation(id) {
    try {
      const res = await backendFetch(`/api/automations/${id}/toggle`, { method: 'PATCH' });
      const data = await res.json();
      if (data.success) {
        setAutomations(prev => prev.map(a => a.id === id ? { ...a, active: data.active } : a));
        triggerNotify('Automation workflow updated');
      } else {
        triggerNotify(data.error || 'Failed to update automation');
      }
    } catch {
      triggerNotify('Failed to update automation');
    }
  }

  async function handleCreateAutomation(e) {
    e.preventDefault();
    if (!newAutoForm.name.trim() || !newAutoForm.trigger.trim() || !newAutoForm.action.trim()) return;
    try {
      const res = await backendFetch('/api/automations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newAutoForm)
      });
      const data = await res.json();
      if (data.success && data.data) {
        setAutomations(prev => [...prev, data.data]);
        setNewAutoForm({ name: '', trigger: '', action: '' });
        setShowNewAutoForm(false);
        triggerNotify(`Automation rule "${data.data.name}" saved`);
      } else {
        triggerNotify(data.error || 'Failed to create automation');
      }
    } catch {
      triggerNotify('Failed to create automation');
    }
  }

  async function handleDeleteAutomation(id) {
    try {
      const res = await backendFetch(`/api/automations/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        setAutomations(prev => prev.filter(a => a.id !== id));
        triggerNotify('Automation rule deleted');
      } else {
        triggerNotify(data.error || 'Failed to delete automation');
      }
    } catch {
      triggerNotify('Failed to delete automation');
    }
  }

  async function handleCreateLandingForm(e) {
    e.preventDefault();
    if (!newLandingForm.title.trim()) return;
    try {
      const res = await backendFetch('/api/landing-forms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newLandingForm)
      });
      const data = await res.json();
      if (data.success && data.data) {
        setLandingForms(prev => [...prev, data.data]);
        setNewLandingForm({ title: '', categorySlug: '', sourceTag: '', path: '/contact' });
        setShowNewFormCreator(false);
        triggerNotify(`Form "${data.data.title}" saved`);
      } else {
        triggerNotify(data.error || 'Failed to create form');
      }
    } catch {
      triggerNotify('Failed to create form');
    }
  }

  async function handleDeleteLandingForm(id) {
    try {
      const res = await backendFetch(`/api/landing-forms/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        setLandingForms(prev => prev.filter(f => f.id !== id));
        triggerNotify('Landing form deleted');
      } else {
        triggerNotify(data.error || 'Failed to delete form');
      }
    } catch {
      triggerNotify('Failed to delete form');
    }
  }

  async function handleTestIntegration(item) {
    setTestingApiId(item.id);
    try {
      const res = await backendFetch(`/api/integrations/${item.id}/test`, { method: 'POST' });
      const data = await res.json();
      if (data.success && data.data) {
        setIntegrations(prev => prev.map(i => i.id === item.id ? { ...i, status: data.data.status || i.status } : i));
        triggerNotify(`${item.name}: ${data.data.message || `HTTP ${data.data.statusCode || 200} (${data.data.latencyMs || 0}ms)`}`);
      } else {
        triggerNotify(data.error || `Ping test failed for ${item.name}`);
      }
    } catch {
      triggerNotify(`Failed to test ${item.name}`);
    } finally {
      setTestingApiId('');
    }
  }

  async function handleCopyText(text, successMsg) {
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard) {
        await navigator.clipboard.writeText(text);
      }
      triggerNotify(successMsg);
    } catch {
      triggerNotify(successMsg);
    }
  }

  function handleExportActivityCsv() {
    if (!activityLogs.length) {
      triggerNotify('No activity logs to export');
      return;
    }
    const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const rows = [
      ['Employee', 'Action', 'Details', 'Module', 'Timestamp'],
      ...activityLogs.map(l => [l.employee, l.action, l.details, l.module, l.time])
    ];
    const csv = rows.map(r => r.map(esc).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `crm-activity-logs-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    triggerNotify(`Exported ${activityLogs.length} audit log records`);
  }

  function triggerNotify(msg) {
    setNotification(msg);
    setTimeout(() => setNotification(''), 4500);
  }

  const activeAdminExpiresAt = (user && hasAdminConsoleAccess) ? adminConsoleExpiresAt : null;

  useEffect(() => {
    let active = true;
    if (!user || !hasAdminConsoleAccess) {
      return () => { active = false; };
    }
    backendFetch('/api/auth/admin-console/status')
      .then(res => (res.ok ? res.json() : null))
      .then(data => {
        if (!active) return;
        if (data?.unlocked && data?.expiresAt) {
          setAdminConsoleExpiresAt(Number(data.expiresAt));
        } else {
          setAdminConsoleExpiresAt(null);
        }
      })
      .catch(() => {
        if (active) setAdminConsoleExpiresAt(null);
      });
    return () => { active = false; };
  }, [user, hasAdminConsoleAccess, isAdminRoute]);

  useEffect(() => {
    if (!activeAdminExpiresAt) {
      return undefined;
    }
    function syncRemaining() {
      const diff = Math.max(0, Math.floor((activeAdminExpiresAt - Date.now()) / 1000));
      setTpinRemainingSec(diff);
    }
    const immediateTimer = setTimeout(syncRemaining, 0);
    const timer = setInterval(syncRemaining, 1000);
    return () => {
      clearTimeout(immediateTimer);
      clearInterval(timer);
    };
  }, [activeAdminExpiresAt]);

  const displayTpinRemaining = activeAdminExpiresAt ? tpinRemainingSec : 0;

  async function handleExitAdminConsole() {
    try {
      await backendFetch('/api/auth/admin-console/lock', { method: 'POST' });
    } catch {
      // Ignore lock errors
    }
    setAdminConsoleExpiresAt(null);
    router.push('/dashboard');
  }

  async function handleSwitchLoginSubmit(e) {
    e.preventDefault();
    if (!switchEmail || !switchPassword) {
      setSwitchError('Please enter email and password');
      return;
    }
    setSwitchError('');
    setSwitchLoading(true);
    try {
      await login(switchEmail, switchPassword);
      setShowLoginModal(false);
      setSwitchEmail('');
      setSwitchPassword('');
    } catch (err) {
      setSwitchError(err.message || 'Invalid email or password');
    } finally {
      setSwitchLoading(false);
    }
  }

  const formatCountdown = (sec) => {
    const mins = Math.floor(sec / 60);
    const secs = sec % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  function navigateToTab(tabId) {
    setActiveTab(tabId);
    setMobileSidebarOpen(false);
  }

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-800 flex antialiased">
      {/* Mobile Sidebar Backdrop */}
      {mobileSidebarOpen && (
        <div
          onClick={() => setMobileSidebarOpen(false)}
          className="fixed inset-0 bg-black/40 z-30 lg:hidden"
        />
      )}

      {/* ======================================================== */}
      {/* 1. RESPONSIVE SIDEBAR (DRAWER ON MOBILE, FIXED ON LG+)   */}
      {/* ======================================================== */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-white border-r border-slate-200 flex flex-col shrink-0 shadow-sm transform transition-transform duration-200 lg:static lg:translate-x-0 ${
          mobileSidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="h-16 px-4 border-b border-slate-100 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-7 h-7 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold shrink-0">
              <Icon name="master" className="w-4 h-4 text-emerald-600" />
            </div>
            <span className="font-bold text-slate-900 text-sm tracking-tight truncate">
              {orgSettings?.companyName || 'LeadPro CRM'}
            </span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold tracking-wide ${
              isOwner ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-blue-50 text-blue-700 border border-blue-200'
            }`}>
              {isOwner ? 'Owner' : (user?.roleName || 'Staff')}
            </span>
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(false)}
              className="lg:hidden p-1 rounded-lg text-slate-500 hover:bg-slate-100"
              aria-label="Close sidebar"
            >
              <Icon name="close" className="w-4 h-4" />
            </button>
          </div>
        </div>

        <nav className="flex-1 p-3 overflow-y-auto space-y-1 scrollbar-thin">
          {visibleMenuItems.map(item => {
            if (item.isCategory) {
              const isExpanded = Boolean(expandedMenuGroups[item.id]);
              return (
                <div key={item.id}>
                  <button
                    type="button"
                    aria-expanded={isExpanded}
                    onClick={() => setExpandedMenuGroups(previous => ({
                      ...previous,
                      [item.id]: !previous[item.id]
                    }))}
                    className="w-full flex items-center justify-between gap-2 pt-3 pb-1 px-3 text-left text-[11px] font-bold text-slate-400 uppercase tracking-wider hover:text-slate-700"
                  >
                    <span className="truncate">{item.name}</span>
                    <span aria-hidden="true" className="text-sm">{isExpanded ? '−' : '+'}</span>
                  </button>
                  {isExpanded && (item.children || []).map(child => {
                    const isChildActive = activeTab === child.id || activeTab === child.targetTab;
                    return (
                      <button
                        key={child.id}
                        type="button"
                        onClick={() => navigateToTab(child.targetTab)}
                        className={`w-full flex items-center gap-3 px-3 py-2 ml-1 rounded-lg text-xs font-medium transition-all text-left ${
                          isChildActive
                            ? 'bg-slate-900 text-white font-semibold shadow-sm'
                            : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                        }`}
                      >
                        <Icon name={child.icon} className={`w-4 h-4 shrink-0 ${isChildActive ? 'text-white' : 'text-slate-400'}`} />
                        <span className="truncate">{child.name}</span>
                      </button>
                    );
                  })}
                </div>
              );
            }

            const isActive = selectedTab === item.id;

            return (
              <button
                key={item.id}
                onClick={() => navigateToTab(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-all text-left ${
                  isActive
                    ? 'bg-slate-900 text-white font-semibold shadow-sm'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                <Icon name={item.icon} className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                <span className="truncate">{item.name}</span>
              </button>
            );
          })}

          {/* Dynamic Category Quick Links */}
          {leadCategories.length > 0 && (isOwner || can('leads', 'view')) && (
            <div className="pt-3 mt-2 border-t border-slate-100 space-y-1">
              <div className="px-3 pb-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                Lead Categories
              </div>
              {leadCategories.map(cat => {
                const isCatActive = selectedTab === 'all_leads' && selectedCategoryId === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => {
                      setSelectedCategoryId(cat.id);
                      navigateToTab('all_leads');
                    }}
                    className={`w-full flex items-center justify-between gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition text-left ${
                      isCatActive ? 'bg-emerald-50 text-emerald-800 font-bold' : 'text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: cat.color || '#059669' }} />
                      <span className="truncate">{cat.name}</span>
                    </span>
                    <span className="text-[10px] font-bold text-slate-400">{cat.leadStats?.total || 0}</span>
                  </button>
                );
              })}
            </div>
          )}
        </nav>

        <div className="p-3 pb-12 lg:pb-3 border-t border-slate-100 bg-slate-50/60">
          <div className="relative flex items-center justify-between gap-2 px-1 py-1">
            <button
              type="button"
              onClick={() => setShowProfileMenu(open => !open)}
              aria-expanded={showProfileMenu}
              className="min-w-0 flex-1 overflow-hidden rounded-lg px-1 py-1 text-left hover:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-300"
            >
              <div className="text-xs font-bold text-slate-900 truncate">{user?.name || 'Ajeet Kumar'}</div>
              <div className="text-[10px] text-slate-500 truncate">{user?.email}</div>
            </button>
            <button onClick={logout} title="Logout" className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition">
              <Icon name="logout" className="w-4 h-4" />
            </button>
            {showProfileMenu && (
              <div className="absolute bottom-full left-0 right-0 z-20 mb-2 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg space-y-1">
                <button
                  type="button"
                  onClick={() => {
                    setShowProfileMenu(false);
                    setShowAdminPinPrompt(true);
                  }}
                  className="w-full rounded-lg px-3 py-2 text-left text-xs font-semibold text-slate-800 hover:bg-slate-50 transition"
                >
                  <span className="mr-2">🔐</span>
                  Admin Console Login
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowProfileMenu(false);
                    setSwitchError('');
                    setShowLoginModal(true);
                  }}
                  className="w-full rounded-lg px-3 py-2 text-left text-xs font-semibold text-slate-800 hover:bg-slate-50 transition"
                >
                  <span className="mr-2">🔑</span>
                  Login / Switch Account
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowProfileMenu(false);
                    logout();
                  }}
                  className="w-full rounded-lg px-3 py-2 text-left text-xs font-semibold text-red-600 hover:bg-red-50 transition"
                >
                  <span className="mr-2">🚪</span>
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* ======================================================== */}
      {/* 2. MAIN CONTENT AREA                                     */}
      {/* ======================================================== */}
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        <header className="min-h-16 bg-white border-b border-slate-200 px-4 sm:px-6 lg:px-8 py-2 flex flex-wrap items-center justify-between gap-2 sticky top-0 z-10">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100"
              aria-label="Open menu"
            >
              <Icon name="menu" className="w-4 h-4" />
            </button>
            <h1 className="text-sm sm:text-base font-bold text-slate-900 capitalize truncate">
              {selectedTab === 'master'
                ? 'Master Overview'
                : selectedTab === 'lead_categories'
                  ? 'Lead Categories'
                  : selectedTab === 'meta_connect'
                    ? 'Meta Connect (3+ IDs)'
                    : activeMenuItem?.name || visibleMenuItems.find(m => m.id === selectedTab)?.name || 'Dashboard'}
            </h1>
            <span className="hidden sm:inline text-slate-300">/</span>
            <span className="hidden sm:inline text-xs text-slate-500 font-medium truncate">
              {isOwner
                ? 'Internal Company Admin'
                : `${roleContext ? `${roleContext} · ` : ''}Role: ${user?.roleName || 'Assigned Scope'}`}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Real-time Backend Connection Status Badge */}
            <div
              className={`hidden xl:flex items-center gap-1.5 text-[11px] px-2.5 py-1 rounded border transition ${
                connectionStatus === 'healthy'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : connectionStatus === 'warning'
                  ? 'bg-amber-50 border-amber-200 text-amber-800'
                  : 'bg-red-50 border-red-200 text-red-800'
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  connectionStatus === 'healthy'
                    ? 'bg-emerald-500'
                    : connectionStatus === 'warning'
                    ? 'bg-amber-500'
                    : 'bg-red-500 animate-pulse'
                }`}
              />
              <span className="font-mono text-[10px] text-slate-600">{API_BASE}</span>
              <span className="font-semibold text-[10px]">
                ({connectionStatus === 'healthy' ? 'online' : connectionStatus === 'warning' ? 'partial' : 'offline'})
              </span>
            </div>

            <div className="text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 border border-slate-200">
              {isOwner
                ? '👑 Owner Privileges'
                : hasAdminConsoleAccess
                ? '🛡️ Admin Console Access'
                : dashboardModules.length >= 12
                ? '🔓 Full Modules'
                : '🔒 Scoped Access'}
            </div>

            {isAdminRoute && displayTpinRemaining > 0 ? (
              <div className="flex items-center gap-1.5">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-bold">
                  <span>🛡️ TPIN Verified</span>
                  <span className="font-mono text-emerald-800">{formatCountdown(displayTpinRemaining)}</span>
                </span>
                <button
                  type="button"
                  onClick={handleExitAdminConsole}
                  className="px-2.5 py-1 rounded-lg bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 text-[11px] font-bold transition"
                >
                  Exit Console
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setShowAdminPinPrompt(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold shadow-xs transition"
              >
                <span>🔐</span>
                <span>Admin Console Login</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                setSwitchError('');
                setShowLoginModal(true);
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 text-xs font-semibold transition"
            >
              <span>🔑</span>
              <span>Login</span>
            </button>

            <button
              type="button"
              onClick={logout}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 text-xs font-bold transition"
            >
              <Icon name="logout" className="w-3.5 h-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </header>

        <main className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl w-full mx-auto">
          {/* 1. Global Notification Banner */}
          {notification && (
            <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs font-semibold flex items-center justify-between shadow-sm">
              <div className="flex items-center gap-2">
                <span>✓</span>
                <span>{notification}</span>
              </div>
              <button onClick={() => setNotification('')} className="text-emerald-700 hover:text-emerald-950 font-bold">×</button>
            </div>
          )}

          {/* 2. Prominent API Connection Failure / Offline Banner */}
          {apiErrors.length > 0 && (
            <div className="p-4 rounded-xl bg-amber-50/90 border border-amber-300 text-amber-900 shadow-sm space-y-2.5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <span className="text-amber-600 text-lg leading-none mt-0.5">⚠️</span>
                  <div>
                    <h4 className="text-xs font-bold text-amber-950">
                      {connectionStatus === 'disconnected' ? 'Backend Server Disconnected' : 'API Synchronization Incomplete'}
                    </h4>
                    <p className="text-[11px] text-amber-800 mt-0.5">
                      {connectionStatus === 'disconnected'
                        ? `Could not connect to the LeadPro backend at ${API_BASE}. Make sure the backend server is running ("npm start" on port 5001).`
                        : `${apiErrors.length} module endpoint(s) failed to respond. Some CRM metrics or tables may not reflect current database data.`}
                    </p>
                  </div>
                </div>
                <button
                  onClick={loadBackendData}
                  disabled={isRetrying}
                  className="px-3.5 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs shadow-xs transition disabled:opacity-50 self-start sm:self-auto shrink-0 flex items-center gap-1.5 cursor-pointer"
                >
                  <span className={isRetrying ? 'animate-spin' : ''}>🔄</span>
                  <span>{isRetrying ? 'Retrying...' : 'Retry Connection'}</span>
                </button>
              </div>

              <div className="pt-2 border-t border-amber-200/60 flex flex-wrap gap-2 text-[10px]">
                {apiErrors.map((err, i) => (
                  <span key={i} className="px-2 py-0.5 rounded bg-amber-100/80 text-amber-900 font-mono">
                    <strong>{err.module}</strong> ({err.path}): {err.message}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* ==================================================== */}
          {/* 0. MODULE: MASTER COMMAND OVERVIEW                   */}
          {/* ==================================================== */}
          {selectedTab === 'master' && (
            <MasterOverviewPanel
              onNavigateCategory={(catId) => {
                setSelectedCategoryId(catId);
                setActiveTab('all_leads');
              }}
              onNavigateTab={(tabId) => setActiveTab(tabId)}
            />
          )}

          {/* ==================================================== */}
          {/* 1. MODULE: DASHBOARD                                 */}
          {/* ==================================================== */}
          {selectedTab === 'dashboard' && (
            <div className="space-y-6">
              {(isOwner || can('master', 'view') || can('master_overview', 'view')) && (
                <section className="rounded-2xl bg-gradient-to-r from-slate-900 to-emerald-950 text-white p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-300">Command Center</div>
                    <h3 className="text-base font-extrabold">Master Overview — All Categories, Flowcharts & Charts</h3>
                    <p className="text-xs text-slate-300 mt-0.5">
                      See live category lead flows, Meta ID sync status, and team execution metrics.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab('master')}
                    className="px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-extrabold shrink-0"
                  >
                    Open Master Module →
                  </button>
                </section>
              )}

              {hasItDashboardAccess && itOverview && (
                <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <div className="text-[10px] font-extrabold uppercase tracking-wider text-blue-700">IT Department · Short Overview</div>
                      <h3 className="text-base font-extrabold text-slate-900">IT All-Modules Snapshot ({IT_SUB_MODULE_CONFIGS.length} Modules)</h3>
                      <p className="text-xs text-slate-500">Quick live counts across IT delivery, bugs, code reviews, deployments & support.</p>
                    </div>
                    {itDashboardChild && (
                      <button
                        type="button"
                        onClick={() => navigateToTab(itDashboardChild.targetTab)}
                        className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-extrabold shrink-0"
                      >
                        Open IT Dashboard →
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                      <div className="text-[10px] font-bold uppercase text-slate-500">Projects</div>
                      <div className="text-xl font-extrabold text-slate-900 mt-0.5">{itOverview.projectCounts?.total || 0}</div>
                      <div className="text-[10px] text-blue-700 font-semibold">{itOverview.projectCounts?.active || 0} active</div>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                      <div className="text-[10px] font-bold uppercase text-slate-500">Tasks</div>
                      <div className="text-xl font-extrabold text-slate-900 mt-0.5">{itOverview.taskCounts?.total || 0}</div>
                      <div className="text-[10px] text-emerald-700 font-semibold">{itOverview.taskCounts?.completed || 0} done</div>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                      <div className="text-[10px] font-bold uppercase text-slate-500">Bugs & Issues</div>
                      <div className="text-xl font-extrabold text-rose-700 mt-0.5">
                        {(itOverview.workItemsByType?.bug?.total || 0) + (itOverview.workItemsByType?.issue?.total || 0)}
                      </div>
                      <div className="text-[10px] text-rose-600 font-semibold">
                        {(itOverview.workItemsByType?.bug?.pending || 0) + (itOverview.workItemsByType?.issue?.pending || 0)} open
                      </div>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                      <div className="text-[10px] font-bold uppercase text-slate-500">Deploys & Releases</div>
                      <div className="text-xl font-extrabold text-indigo-700 mt-0.5">
                        {(itOverview.workItemsByType?.deployment?.total || 0) + (itOverview.workItemsByType?.release?.total || 0)}
                      </div>
                      <div className="text-[10px] text-slate-500 font-semibold">{itOverview.workItemsTotal || 0} total IT items</div>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {IT_SUB_MODULE_CONFIGS.filter(c => c.key !== 'seed_it_it_dashboard').map(cfg => {
                      let count = 0;
                      if (cfg.mode === 'projects') count = itOverview.projectCounts?.total || 0;
                      else if (cfg.mode === 'project_assignments') count = itOverview.projectCounts?.assignments || 0;
                      else if (cfg.mode === 'tasks') count = itOverview.taskCounts?.total || 0;
                      else if (cfg.mode === 'reports') count = itOverview.workItemsTotal || 0;
                      else if (cfg.mode === 'performance') count = itOverview.teamMembers?.length || 0;
                      else if (cfg.itemType) count = itOverview.workItemsByType?.[cfg.itemType]?.total || 0;

                      const child = sidebarSubModules.find(
                        item => item.subModule?.id === cfg.key || item.name?.toLowerCase() === cfg.name.toLowerCase()
                      );
                      return (
                        <button
                          key={cfg.key}
                          type="button"
                          disabled={!child}
                          onClick={() => child && navigateToTab(child.targetTab)}
                          className="px-2.5 py-1 rounded-lg bg-slate-50 hover:bg-blue-50 border border-slate-200 hover:border-blue-300 text-[11px] font-semibold text-slate-700 inline-flex items-center gap-1.5 disabled:opacity-60"
                        >
                          <span>{cfg.name}</span>
                          <span className="px-1.5 py-0.2 rounded bg-white border border-slate-200 text-[10px] font-bold text-slate-900">
                            {count}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </section>
              )}
              <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">
                      {user?.department ? `${user.department} Dashboard` : 'Department Dashboard'}
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                      Modules and live summaries are based on your current permission grants.
                    </p>
                  </div>
                  <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                    {dashboardModules.length} accessible modules
                  </span>
                </div>
              </section>

              {dashboardMetrics.length > 0 && (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                  {dashboardMetrics.map(metric => (
                    <button
                      type="button"
                      key={metric.moduleId}
                      onClick={() => setActiveTab(metric.moduleId)}
                      className="rounded-xl border border-slate-200 bg-white p-5 text-left shadow-sm transition hover:border-blue-300 hover:shadow"
                    >
                      <div className="text-xs font-bold uppercase text-slate-500">{metric.label}</div>
                      <div className="mt-2 text-3xl font-extrabold text-slate-900">{metric.value}</div>
                      <div className="mt-1 text-xs font-medium text-blue-700">Open module →</div>
                    </button>
                  ))}
                </div>
              )}

              <section>
                <h2 className="mb-3 text-sm font-bold text-slate-800">Available modules</h2>
                {dashboardModules.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
                    No modules are assigned yet. Ask an organization admin to grant access for your designation.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
                    {dashboardModules.map(module => (
                      <button
                        type="button"
                        key={module.id}
                        onClick={() => setActiveTab(module.id)}
                        className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 text-left shadow-sm transition hover:border-blue-300 hover:shadow"
                      >
                        <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-blue-700">
                          <Icon name={module.icon} className="h-5 w-5" />
                        </span>
                        <span className="font-semibold text-slate-800">{module.name}</span>
                        <span className="ml-auto text-slate-400">→</span>
                      </button>
                    ))}
                  </div>
                )}
              </section>

              {hasDashboardModule('all_leads') && (
                <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="mb-3 flex items-center justify-between">
                    <h2 className="text-sm font-bold text-slate-900">Recent leads</h2>
                    <button type="button" onClick={() => setActiveTab('all_leads')} className="text-xs font-bold text-blue-700 hover:underline">
                      View all →
                    </button>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-slate-200 text-slate-500">
                          <th className="pb-2">Name</th>
                          <th className="pb-2">Company</th>
                          <th className="pb-2">Value</th>
                          <th className="pb-2">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {leads.slice(0, 5).map(lead => (
                          <tr key={lead.id}>
                            <td className="py-2 font-semibold text-slate-900">{lead.name}</td>
                            <td className="py-2 text-slate-600">{lead.company || '—'}</td>
                            <td className="py-2 text-slate-700">₹ {Number(lead.value || 0).toLocaleString('en-IN')}</td>
                            <td className="py-2 text-slate-600">{lead.status}</td>
                          </tr>
                        ))}
                        {leads.length === 0 && (
                          <tr><td colSpan={4} className="py-5 text-center text-slate-500">No leads available.</td></tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </section>
              )}
            </div>
          )}

          {/* ==================================================== */}
          {/* 2. MODULE: ALL LEADS & CATEGORIES (CRM)              */}
          {/* ==================================================== */}
          {selectedTab === 'all_leads' && (
            <CategoryLeadsPanel
              leads={leads}
              categories={leadCategories}
              teamMembers={teamMembers}
              selectedCategoryId={selectedCategoryId}
              onSelectCategoryId={setSelectedCategoryId}
              canCreate={isOwner || can('leads_list', 'create') || can('leads', 'create')}
              canEdit={isOwner || can('leads_list', 'edit') || can('leads', 'edit')}
              canDelete={isOwner || can('leads_list', 'delete') || can('leads', 'delete')}
              canAssign={isOwner || can('leads_assign', 'assign') || can('leads', 'assign')}
              onReloadLeads={loadBackendData}
              onNotify={triggerNotify}
              onOpenDialer={(phone) => {
                setDialerNumber(phone || '');
                setActiveTab('call_mgmt');
              }}
              onManageCategories={(isOwner || can('lead_categories', 'view') || can('leads_categories', 'view'))
                ? () => setActiveTab('lead_categories')
                : null}
            />
          )}

          {selectedTab === 'lead_categories' && (
            <LeadCategoriesPanel
              categories={leadCategories}
              teamMembers={teamMembers}
              canCreate={isOwner || can('lead_categories', 'create') || can('leads_categories', 'create')}
              canEdit={isOwner || can('lead_categories', 'edit') || can('leads_categories', 'edit')}
              canDelete={isOwner || can('lead_categories', 'delete') || can('leads_categories', 'delete')}
              onReloadCategories={loadBackendData}
              onCategoriesChange={setLeadCategories}
              onOpenCategoryLeads={(catId) => {
                setSelectedCategoryId(catId);
                setActiveTab('all_leads');
              }}
              onNotify={triggerNotify}
            />
          )}

          {selectedTab === 'meta_connect' && (
            <MetaConnectPanel
              categories={leadCategories}
              teamMembers={teamMembers}
              canCreate={isOwner || can('meta_connect', 'create') || can('meta_connections', 'create')}
              canEdit={isOwner || can('meta_connect', 'edit') || can('meta_connections', 'edit')}
              canDelete={isOwner || can('meta_connect', 'delete') || can('meta_connections', 'delete')}
              canSync={isOwner || can('meta_connect', 'sync') || can('meta_connections', 'sync')}
              onLeadsChanged={loadBackendData}
              onNotify={triggerNotify}
            />
          )}

          {/* ==================================================== */}
          {/* 3. MODULE: CAMPAIGN MANAGEMENT                       */}
          {/* ==================================================== */}
          {selectedTab === 'campaigns' && (
            <div className="space-y-6">
              {/* Create Campaign Card */}
              <div className="p-6 rounded-xl bg-white border border-slate-200 shadow-sm space-y-4">
                <h2 className="text-base font-bold text-slate-900">+ Launch Marketing Campaign</h2>
                <form onSubmit={handleCreateCampaign} className="grid grid-cols-1 sm:grid-cols-5 gap-3 items-end">
                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Campaign Name</label>
                    <input
                      type="text"
                      required
                      value={newCampaignName}
                      onChange={(e) => setNewCampaignName(e.target.value)}
                      placeholder="Enter campaign name"
                      className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Channel / Type</label>
                    <select
                      value={newCampaignType}
                      onChange={(e) => setNewCampaignType(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 text-xs"
                    >
                      <option>Email</option>
                      <option>WhatsApp</option>
                      <option>Meta Ads</option>
                      <option>Google Ads</option>
                      <option>SMS</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Budget (₹)</label>
                    <input
                      type="number"
                      min="0"
                      value={newCampaignBudget}
                      onChange={(e) => setNewCampaignBudget(e.target.value)}
                      placeholder="e.g. 10000"
                      className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 text-xs"
                    />
                  </div>
                  <button type="submit" className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs shadow-sm">
                    Launch Campaign
                  </button>
                </form>
              </div>

              {/* Campaigns List Table */}
              <div className="p-6 rounded-xl bg-white border border-slate-200 shadow-sm space-y-4">
                <h3 className="text-sm font-bold text-slate-900">Active & Historical Campaigns</h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 text-slate-500 font-semibold">
                        <th className="pb-3">Campaign Name</th>
                        <th className="pb-3">Type</th>
                        <th className="pb-3">Budget</th>
                        <th className="pb-3">Leads Captured</th>
                        <th className="pb-3">Won Deals</th>
                        <th className="pb-3">Conversion</th>
                        <th className="pb-3">Status</th>
                        <th className="pb-3 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {campaigns.length > 0 ? (
                        campaigns.map(c => (
                          <tr key={c.id}>
                            <td className="py-3 font-bold text-slate-900">{c.name}</td>
                            <td className="py-3"><span className="px-2 py-0.5 rounded bg-slate-100 font-semibold text-[10px]">{c.type}</span></td>
                            <td className="py-3 text-slate-700 font-semibold">{c.budgetFormatted || '₹ 0'}</td>
                            <td className="py-3 font-bold text-slate-900">{c.leadsGenerated ?? 0} Leads</td>
                            <td className="py-3 font-semibold text-emerald-700">{c.wonLeads ?? 0}</td>
                            <td className="py-3 font-semibold text-slate-700">{c.conversionRate || '0.0%'}</td>
                            <td className="py-3">
                              <span className={`px-2 py-0.5 rounded font-bold text-[10px] ${c.status === 'Active' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                                {c.status}
                              </span>
                            </td>
                            <td className="py-3 text-right">
                              <button
                                onClick={() => handleToggleCampaignStatus(c.id)}
                                className="px-2.5 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold"
                              >
                                {c.status === 'Active' ? 'Pause' : 'Resume'}
                              </button>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={8} className="py-6 text-center text-slate-400">No campaigns created yet. Launch your first campaign above.</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ==================================================== */}
          {/* 4. MODULE: LANDING PAGES & FORMS                     */}
          {/* ==================================================== */}
          {selectedTab === 'landing_pages' && (
            <div className="p-6 rounded-xl bg-white border border-slate-200 shadow-sm space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-bold text-slate-900">Lead Capture Forms & Landing Pages</h2>
                  <p className="text-xs text-slate-500">Real DB-tracked forms feeding directly into {API_BASE}/api/leads/public</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={() => handleCopyText(
                      `<form action="${API_BASE}/api/leads/public" method="POST">\n  <input name="name" placeholder="Full Name" required />\n  <input name="phone" placeholder="Phone" required />\n  <input name="email" placeholder="Email" />\n  <input type="hidden" name="source" value="Landing Page Form" />\n  <button type="submit">Submit</button>\n</form>`,
                      'Live public lead form HTML copied to clipboard!'
                    )}
                    className="px-3.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs"
                  >
                    Copy Embed Code
                  </button>
                  <button
                    onClick={() => setShowNewFormCreator(v => !v)}
                    className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs"
                  >
                    {showNewFormCreator ? 'Cancel' : '+ Add Capture Form'}
                  </button>
                </div>
              </div>

              {showNewFormCreator && (
                <form onSubmit={handleCreateLandingForm} className="p-4 rounded-xl bg-slate-50 border border-slate-200 grid grid-cols-1 sm:grid-cols-5 gap-3 items-end">
                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Form Title *</label>
                    <input
                      type="text"
                      required
                      value={newLandingForm.title}
                      onChange={e => setNewLandingForm(f => ({ ...f, title: e.target.value }))}
                      placeholder="Enter capture form title"
                      className="w-full px-3 py-2 rounded-lg bg-white border border-slate-300 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Category</label>
                    <select
                      value={newLandingForm.categorySlug}
                      onChange={e => setNewLandingForm(f => ({ ...f, categorySlug: e.target.value }))}
                      className="w-full px-3 py-2 rounded-lg bg-white border border-slate-300 text-xs"
                    >
                      <option value="">All / Auto</option>
                      {leadCategories.map(cat => (
                        <option key={cat.id} value={cat.slug}>{cat.name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Source Tag</label>
                    <input
                      type="text"
                      value={newLandingForm.sourceTag}
                      onChange={e => setNewLandingForm(f => ({ ...f, sourceTag: e.target.value }))}
                      placeholder="Enter source tag"
                      className="w-full px-3 py-2 rounded-lg bg-white border border-slate-300 text-xs"
                    />
                  </div>
                  <button type="submit" className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs">
                    Save Form
                  </button>
                </form>
              )}

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
                {landingForms.length > 0 ? (
                  landingForms.map(frm => {
                    const liveUrl = `${typeof window !== 'undefined' ? window.location.origin : ''}${frm.path || '/contact'}`;
                    const snippet = `<script>\nfetch("${API_BASE}/api/leads/public", {\n  method: "POST",\n  headers: { "Content-Type": "application/json" },\n  body: JSON.stringify({ name, phone, email, categorySlug: "${frm.categorySlug || ''}", source: "${frm.sourceTag || frm.title}" })\n});\n</script>`;
                    return (
                      <div key={frm.id} className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3 flex flex-col justify-between">
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <div className="font-bold text-slate-900 text-sm">{frm.title}</div>
                            <button
                              onClick={() => handleDeleteLandingForm(frm.id)}
                              className="text-[11px] text-red-600 hover:underline font-semibold shrink-0"
                            >
                              Delete
                            </button>
                          </div>
                          <div className="text-[10px] text-slate-500 font-mono mt-0.5 break-all">{liveUrl}</div>
                          <div className="text-[10px] text-emerald-700 font-semibold mt-1">
                            Tag: {frm.sourceTag}{frm.categorySlug ? ` • ${frm.categorySlug}` : ''}
                          </div>
                        </div>
                        <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-200">
                          <div>
                            <div className="text-slate-500 text-[10px]">Submissions</div>
                            <div className="font-extrabold text-slate-900">{frm.submissions ?? 0}</div>
                          </div>
                          <div>
                            <div className="text-slate-500 text-[10px]">Won Conversion</div>
                            <div className="font-extrabold text-emerald-700">{frm.conversion || '0.0%'}</div>
                          </div>
                        </div>
                        <button
                          onClick={() => handleCopyText(snippet, `Live API snippet copied for "${frm.title}"`)}
                          className="w-full py-1.5 rounded bg-white hover:bg-slate-100 border border-slate-300 text-xs font-semibold text-slate-700"
                        >
                          Copy Live API Snippet
                        </button>
                      </div>
                    );
                  })
                ) : (
                  <div className="col-span-full py-8 text-center text-xs text-slate-400">
                    No capture forms configured yet. Click &quot;+ Add Capture Form&quot; to create one.
                  </div>
                )}
              </div>
            </div>
          )}

          {selectedTab === 'website_content' && (isOwner || can('admin_website', 'view')) && <WebsiteContentPanel />}

          {/* ==================================================== */}
          {/* 5. MODULE: ANALYTICS & REPORTS (LIVE DB BACKED)      */}
          {/* ==================================================== */}
          {selectedTab === 'analytics' && (
            <MasterOverviewPanel
              onNavigateCategory={(catId) => {
                setSelectedCategoryId(catId);
                setActiveTab('all_leads');
              }}
              onNavigateTab={(tabId) => setActiveTab(tabId)}
            />
          )}

          {/* ==================================================== */}
          {/* 6. MODULE: TEAM & EMPLOYEE MANAGEMENT                */}
          {/* ==================================================== */}
          {selectedTab === 'team' && (
            <TeamManagementPanel
              teamMembers={teamMembers}
              customRoles={customRoles}
              departments={departments}
              designations={designations}
              categories={leadCategories}
              canCreate={isOwner || can('admin_team', 'create') || can('team', 'create')}
              canEdit={isOwner || can('admin_team', 'edit') || can('team', 'edit')}
              canDelete={isOwner || can('admin_team', 'delete') || can('team', 'delete')}
              canAssignRoles={isOwner || can('admin_roles', 'assign') || can('roles', 'assign')}
              onReloadAll={loadBackendData}
              onOpenRoleMatrix={() => setActiveTab('roles_permissions')}
              onNotify={triggerNotify}
            />
          )}

          {selectedTab === 'departments' && (
            <DepartmentMasterPanel
              onNotify={triggerNotify}
              onReloadAll={loadBackendData}
            />
          )}

          {selectedTab === 'employee_records' && (
            <EmployeeRecordsPanel
              canCreate={isOwner || can('employee_records', 'create') || can('team', 'create')}
              canEdit={isOwner || can('employee_records', 'edit') || can('team', 'edit')}
              canDelete={isOwner || can('employee_records', 'delete') || can('team', 'delete')}
              onNotify={triggerNotify}
              onReloadAll={loadBackendData}
            />
          )}

          {/* ==================================================== */}
          {/* 7. MODULE: FOLLOW-UPS & TASKS                        */}
          {/* ==================================================== */}
          {selectedTab === 'followups_tasks' && (
            <div className="space-y-6">
              <div className="p-6 rounded-xl bg-white border border-slate-200 shadow-sm space-y-4">
                <h2 className="text-base font-bold text-slate-900">+ Create Follow-up Task</h2>
                <form onSubmit={handleAddTask} className="grid grid-cols-1 sm:grid-cols-6 gap-3 items-end">
                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Task / Follow-up Description</label>
                    <input
                      type="text"
                      required
                      value={newTaskTitle}
                      onChange={(e) => setNewTaskTitle(e.target.value)}
                      placeholder="e.g. Call client for contract review"
                      className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Due Date</label>
                    <input
                      type="datetime-local"
                      value={newTaskDue}
                      onChange={(e) => setNewTaskDue(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Assign To</label>
                    <select
                      value={newTaskAssignee}
                      onChange={(e) => setNewTaskAssignee(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 text-xs"
                    >
                      <option value="">Myself</option>
                      {teamMembers.map(m => (
                        <option key={m.id} value={m.id}>{m.name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Priority</label>
                    <select
                      value={newTaskPriority}
                      onChange={(e) => setNewTaskPriority(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 text-xs"
                    >
                      <option>High</option>
                      <option>Medium</option>
                      <option>Low</option>
                    </select>
                  </div>
                  <button type="submit" className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs">
                    Save Task
                  </button>
                </form>
              </div>

              <div className="p-6 rounded-xl bg-white border border-slate-200 shadow-sm space-y-3">
                <h3 className="text-sm font-bold text-slate-900">Task Queue & Scheduled Follow-ups</h3>
                <div className="space-y-2">
                  {tasks.length > 0 ? tasks.map(t => (
                    <div key={t.id} className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <input
                          type="checkbox"
                          checked={t.completed}
                          onChange={() => handleToggleTask(t.id)}
                          className="w-4 h-4 rounded text-emerald-600 cursor-pointer"
                        />
                        <div>
                          <div className={`text-xs font-bold ${t.completed ? 'line-through text-slate-400' : 'text-slate-900'}`}>{t.title}</div>
                          <div className="text-[10px] text-slate-500 mt-0.5">{t.due} • Assigned to {t.assignee}</div>
                        </div>
                      </div>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${t.priority === 'High' ? 'bg-red-50 text-red-700 border border-red-200' : 'bg-slate-100 text-slate-700'}`}>
                        {t.priority}
                      </span>
                    </div>
                  )) : (
                    <div className="py-6 text-center text-xs text-slate-400">No tasks scheduled yet. Create a follow-up task above.</div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ==================================================== */}
          {/* 8. MODULE: CALL MANAGEMENT & DIALER                  */}
          {/* ==================================================== */}
          {selectedTab === 'call_mgmt' && (
            <div className="space-y-6">
              <div className="p-6 rounded-xl bg-white border border-slate-200 shadow-sm space-y-4">
                <h2 className="text-base font-bold text-slate-900">Live Calling Console & Dialer</h2>
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 flex-1">
                    <div>
                      <div className="text-xs text-slate-500 font-semibold uppercase mb-1">Quick Pick Lead</div>
                      <select
                        value={dialerLeadId}
                        onChange={(e) => {
                          const id = e.target.value;
                          setDialerLeadId(id);
                          const matched = leads.find(l => l.id === id);
                          if (matched?.phone) setDialerNumber(matched.phone);
                        }}
                        className="w-full px-3 py-2 rounded-lg bg-white border border-slate-300 text-xs font-semibold text-slate-800"
                      >
                        <option value="">-- Enter Manual Number --</option>
                        {leads.filter(l => l.phone).map(l => (
                          <option key={l.id} value={l.id}>{l.name} ({l.phone})</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <div className="text-xs text-slate-500 font-semibold uppercase mb-1">Target Phone Number</div>
                      <input
                        type="text"
                        value={dialerNumber}
                        onChange={(e) => setDialerNumber(e.target.value)}
                        placeholder="+91 98765 43210"
                        className="w-full text-base font-bold text-slate-900 bg-white px-3 py-1.5 rounded-lg border border-slate-300 font-mono"
                      />
                    </div>
                  </div>

                  {isCalling ? (
                    <div className="flex items-center gap-3">
                      <div className="px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 font-mono font-bold text-sm animate-pulse border border-emerald-300">
                        In Call: {Math.floor(callTimer / 60)}:{(callTimer % 60).toString().padStart(2, '0')}
                      </div>
                      <button
                        onClick={handleEndCall}
                        className="px-5 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white font-bold text-xs shadow-sm"
                      >
                        End & Log Call
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={handleStartCall}
                      className="px-6 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-sm flex items-center gap-2"
                    >
                      <Icon name="calls" className="w-4 h-4" />
                      <span>Start Call</span>
                    </button>
                  )}
                </div>

                {/* Outcome Selector */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Call Disposition / Outcome</label>
                    <select
                      value={callOutcome}
                      onChange={(e) => setCallOutcome(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 text-xs text-slate-800 font-semibold"
                    >
                      <option>Interested - Send Proposal</option>
                      <option>Callback Scheduled</option>
                      <option>Negotiation</option>
                      <option>Ringing / No Answer</option>
                      <option>Not Interested</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Discussion Summary</label>
                    <input
                      type="text"
                      value={callNotes}
                      onChange={(e) => setCallNotes(e.target.value)}
                      placeholder="Add key notes from this conversation..."
                      className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 text-xs"
                    />
                  </div>
                </div>
              </div>

              {/* Call History */}
              <div className="p-6 rounded-xl bg-white border border-slate-200 shadow-sm space-y-4">
                <h3 className="text-sm font-bold text-slate-900">Recent Outbound & Inbound Call Records</h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 text-slate-500 font-semibold">
                        <th className="pb-3">Agent</th>
                        <th className="pb-3">Lead & Phone</th>
                        <th className="pb-3">Duration</th>
                        <th className="pb-3">Outcome</th>
                        <th className="pb-3 text-right">Time</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {callLogs.length > 0 ? callLogs.map(cl => (
                        <tr key={cl.id}>
                          <td className="py-3 font-bold text-slate-900">{cl.agent}</td>
                          <td className="py-3">
                            <div className="font-semibold text-slate-900">{cl.lead}</div>
                            <div className="text-[10px] text-slate-500 font-mono">{cl.phone}</div>
                          </td>
                          <td className="py-3 font-semibold text-slate-700">{cl.duration}</td>
                          <td className="py-3"><span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 font-bold text-[10px]">{cl.outcome}</span></td>
                          <td className="py-3 text-right text-slate-500">{cl.time}</td>
                        </tr>
                      )) : (
                        <tr>
                          <td colSpan={5} className="py-6 text-center text-slate-400">No calls logged yet. Start and end a call above to log it.</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ==================================================== */}
          {/* 9. MODULE: WHATSAPP & EMAIL CONSOLE                  */}
          {/* ==================================================== */}
          {selectedTab === 'whatsapp_email' && (
            <div className="space-y-6">
              <div className="p-6 rounded-xl bg-white border border-slate-200 shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-bold text-slate-900">Direct Customer Messaging Console</h2>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setMsgChannel('WhatsApp')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${msgChannel === 'WhatsApp' ? 'bg-[#25d366] text-white' : 'bg-slate-100 text-slate-600'}`}
                    >
                      WhatsApp
                    </button>
                    <button
                      type="button"
                      onClick={() => setMsgChannel('Email')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${msgChannel === 'Email' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600'}`}
                    >
                      Email
                    </button>
                  </div>
                </div>

                <form onSubmit={handleSendMessage} className="space-y-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Select Target Lead</label>
                    <select
                      value={selectedLeadForMsg}
                      onChange={(e) => setSelectedLeadForMsg(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 text-xs font-semibold"
                    >
                      {leads.length === 0 ? (
                        <option value="">No leads available yet — create a lead first</option>
                      ) : (
                        leads.map(l => (
                          <option key={l.id} value={l.id}>{l.name}{l.company ? ` - ${l.company}` : ''} ({l.phone || l.email || 'No contact'})</option>
                        ))
                      )}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Message Body ({msgChannel})</label>
                    <textarea
                      rows="3"
                      required
                      value={msgBody}
                      onChange={(e) => setMsgBody(e.target.value)}
                      placeholder="Type message..."
                      className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 text-xs"
                    />
                  </div>
                  <button type="submit" className="px-5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs shadow-sm">
                    Send {msgChannel} Message
                  </button>
                </form>
              </div>

              <div className="p-6 rounded-xl bg-white border border-slate-200 shadow-sm space-y-3">
                <h3 className="text-sm font-bold text-slate-900">Message Delivery History</h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 text-slate-500 font-semibold">
                        <th className="pb-3">Channel</th>
                        <th className="pb-3">Recipient</th>
                        <th className="pb-3">Message Snippet</th>
                        <th className="pb-3">Status</th>
                        <th className="pb-3 text-right">Time</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {msgHistory.length > 0 ? msgHistory.map(m => (
                        <tr key={m.id}>
                          <td className="py-3 font-bold">{m.channel}</td>
                          <td className="py-3 font-semibold text-slate-900">{m.to}</td>
                          <td className="py-3 text-slate-600 truncate max-w-xs">{m.text}</td>
                          <td className="py-3"><span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 font-bold text-[10px]">{m.status}</span></td>
                          <td className="py-3 text-right text-slate-500">{m.time}</td>
                        </tr>
                      )) : (
                        <tr>
                          <td colSpan={5} className="py-6 text-center text-slate-400">No outreach messages logged yet.</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ==================================================== */}
          {/* 10. MODULE: AUTOMATION WORKFLOWS                     */}
          {/* ==================================================== */}
          {selectedTab === 'automation' && (
            <div className="p-6 rounded-xl bg-white border border-slate-200 shadow-sm space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-bold text-slate-900">Automation Workflows & Triggers</h2>
                  <p className="text-xs text-slate-500">Automate lead routing, duplicate protection, and team alerts.</p>
                </div>
                <button
                  onClick={() => setShowNewAutoForm(v => !v)}
                  className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shrink-0"
                >
                  {showNewAutoForm ? 'Cancel' : '+ Add Automation Rule'}
                </button>
              </div>

              {showNewAutoForm && (
                <form onSubmit={handleCreateAutomation} className="p-4 rounded-xl bg-slate-50 border border-slate-200 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Rule Name *</label>
                    <input
                      type="text"
                      required
                      value={newAutoForm.name}
                      onChange={e => setNewAutoForm(f => ({ ...f, name: e.target.value }))}
                      placeholder="e.g. Notify Manager on Won Lead"
                      className="w-full px-3 py-2 rounded-lg bg-white border border-slate-300 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Trigger *</label>
                    <input
                      type="text"
                      required
                      value={newAutoForm.trigger}
                      onChange={e => setNewAutoForm(f => ({ ...f, trigger: e.target.value }))}
                      placeholder="When lead status = Won"
                      className="w-full px-3 py-2 rounded-lg bg-white border border-slate-300 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Action *</label>
                    <input
                      type="text"
                      required
                      value={newAutoForm.action}
                      onChange={e => setNewAutoForm(f => ({ ...f, action: e.target.value }))}
                      placeholder="Create follow-up task"
                      className="w-full px-3 py-2 rounded-lg bg-white border border-slate-300 text-xs"
                    />
                  </div>
                  <button type="submit" className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs">
                    Save Rule
                  </button>
                </form>
              )}

              <div className="space-y-3 pt-2">
                {automations.length > 0 ? automations.map(auto => (
                  <div key={auto.id} className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="font-bold text-slate-900 text-sm flex items-center gap-2">
                        <span>{auto.name}</span>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${auto.active ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-200 text-slate-600'}`}>
                          {auto.active ? 'Active' : 'Disabled'}
                        </span>
                      </div>
                      <div className="text-xs text-slate-600">
                        <strong className="text-slate-800">Trigger:</strong> {auto.trigger} → <strong className="text-slate-800">Action:</strong> {auto.action}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={() => handleToggleAutomation(auto.id)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${auto.active ? 'bg-red-50 text-red-700 hover:bg-red-100' : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'}`}
                      >
                        {auto.active ? 'Turn Off' : 'Turn On'}
                      </button>
                      <button
                        onClick={() => handleDeleteAutomation(auto.id)}
                        className="px-2.5 py-1.5 rounded-lg text-slate-500 hover:text-red-700 hover:bg-red-50 text-xs font-semibold"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                )) : (
                  <div className="py-6 text-center text-xs text-slate-400">No automation rules configured yet.</div>
                )}
              </div>
            </div>
          )}

          {/* ==================================================== */}
          {/* 11. MODULE: API & INTEGRATIONS                       */}
          {/* ==================================================== */}
          {selectedTab === 'integrations' && (
            <div className="space-y-6">
              {/* Header with + Add API button */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-6 rounded-xl bg-white border border-slate-200 shadow-sm">
                <div>
                  <h2 className="text-base font-bold text-slate-900">Third-Party APIs & Connectors ({integrations.length})</h2>
                  <p className="text-xs text-slate-500">Connect calling gateways, WhatsApp Business API, payment portals, and custom lead webhooks.</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleCopyText(`${API_BASE}/api/leads/public`, `Inbound Lead API URL copied: ${API_BASE}/api/leads/public`)}
                    className="px-3.5 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold flex items-center gap-1.5 transition"
                  >
                    <span>Copy Webhook</span>
                  </button>
                  <button
                    onClick={() => setShowAddApiModal(true)}
                    className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-sm flex items-center gap-1.5 transition"
                  >
                    <span>+ Add New API</span>
                  </button>
                </div>
              </div>

              {/* Inbound Lead Webhook Banner */}
              <div className="p-5 rounded-xl bg-emerald-50/70 border border-emerald-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
                    <span className="text-xs font-bold text-emerald-950 uppercase tracking-wide">Live CRM Inbound Lead Endpoint</span>
                  </div>
                  <div className="font-mono text-xs text-slate-800 bg-white px-3 py-1.5 rounded-lg border border-emerald-300 inline-block font-semibold break-all">
                    {API_BASE}/api/leads/public
                  </div>
                  <p className="text-[11px] text-slate-600">Post JSON with name, phone, email, categorySlug, and source to capture leads in real time.</p>
                </div>
                <button
                  onClick={() => handleCopyText(`${API_BASE}/api/leads/public`, 'Live Lead Endpoint URL copied to clipboard!')}
                  className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shrink-0 shadow-sm transition"
                >
                  Copy Webhook URL
                </button>
              </div>

              {/* Integrations Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {integrations.map(item => (
                  <div key={item.id} className="p-5 rounded-xl bg-white border border-slate-200 shadow-sm flex flex-col justify-between space-y-4 hover:border-slate-300 transition">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-700">
                          <Icon name={item.icon || 'integrations'} className="w-5 h-5" />
                        </div>
                        <div>
                          <div className="font-bold text-slate-900 text-sm">{item.name}</div>
                          <div className="text-xs text-emerald-700 font-semibold">{item.category}</div>
                        </div>
                      </div>
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        {item.status || 'Connected'}
                      </span>
                    </div>

                    <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-100 space-y-1">
                      <div className="text-[10px] text-slate-400 font-medium uppercase tracking-wider">Credential / Endpoint</div>
                      <div className="text-xs font-mono text-slate-700 truncate">{item.key || item.endpoint}</div>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                      <button
                        disabled={testingApiId === item.id}
                        onClick={() => handleTestIntegration(item)}
                        className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 disabled:opacity-50 text-slate-700 text-xs font-bold transition flex items-center gap-1.5"
                      >
                        <span>{testingApiId === item.id ? 'Testing...' : 'Test Ping'}</span>
                      </button>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleCopyText(item.key || item.endpoint || '', `Credential/Endpoint for ${item.name} copied!`)}
                          className="px-2.5 py-1.5 rounded-lg text-slate-500 hover:text-slate-800 text-xs font-medium"
                        >
                          Copy Key
                        </button>
                        <button
                          onClick={() => handleDeleteApi(item.id)}
                          className="px-2.5 py-1.5 rounded-lg text-red-600 hover:bg-red-50 text-xs font-semibold"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Add New API Modal */}
              {showAddApiModal && (
                <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
                  <div className="w-full max-w-lg bg-white rounded-2xl p-6 shadow-xl space-y-4">
                    <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                      <div>
                        <h3 className="font-bold text-slate-900 text-sm">+ Connect New API / Gateway</h3>
                        <p className="text-xs text-slate-500">Configure telephony, WhatsApp, payment gateways, or custom lead webhooks</p>
                      </div>
                      <button onClick={() => setShowAddApiModal(false)} className="text-slate-400 hover:text-slate-600 font-bold text-lg">×</button>
                    </div>

                    <form onSubmit={handleSaveNewApi} className="space-y-3.5">
                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 mb-1">Integration / Provider Name *</label>
                        <input
                          type="text"
                          required
                          value={newApiForm.name}
                          onChange={(e) => setNewApiForm({ ...newApiForm, name: e.target.value })}
                          placeholder="e.g. Meta Lead Ads Webhook, Exotel Telephony, SendGrid"
                          className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-slate-900"
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[11px] font-bold text-slate-700 mb-1">Service Category *</label>
                          <select
                            value={newApiForm.category}
                            onChange={(e) => setNewApiForm({ ...newApiForm, category: e.target.value })}
                            className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 text-xs text-slate-900 font-semibold"
                          >
                            <option>Lead Inbound Webhook</option>
                            <option>Calling & SMS (Twilio/Exotel)</option>
                            <option>WhatsApp Business Cloud API</option>
                            <option>Email Gateway (SendGrid/SES)</option>
                            <option>Payment Gateway (Razorpay/Stripe)</option>
                            <option>Custom REST Webhook (Zapier/Make)</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-[11px] font-bold text-slate-700 mb-1">Environment</label>
                          <select
                            value={newApiForm.mode}
                            onChange={(e) => setNewApiForm({ ...newApiForm, mode: e.target.value })}
                            className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 text-xs text-slate-900"
                          >
                            <option>Live Production</option>
                            <option>Sandbox / Test Mode</option>
                          </select>
                        </div>
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 mb-1">API Key / Access Token</label>
                        <input
                          type="password"
                          value={newApiForm.key}
                          onChange={(e) => setNewApiForm({ ...newApiForm, key: e.target.value })}
                          placeholder="e.g. sk_live_51M... or EAAB..."
                          className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 text-xs text-slate-900 font-mono"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 mb-1">Webhook URL / API Endpoint (Optional)</label>
                        <input
                          type="url"
                          value={newApiForm.endpoint}
                          onChange={(e) => setNewApiForm({ ...newApiForm, endpoint: e.target.value })}
                          placeholder="https://api.yourdomain.com/v1/webhook"
                          className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 text-xs text-slate-900 font-mono"
                        />
                      </div>

                      <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                        <button
                          type="button"
                          onClick={() => setShowAddApiModal(false)}
                          className="px-3.5 py-2 rounded-lg text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="px-4 py-2 rounded-lg text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 shadow-sm"
                        >
                          Save & Connect API
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ==================================================== */}
          {/* 12. MODULE: ROLES & PERMISSIONS (SUB-MODULE MATRIX)  */}
          {/* ==================================================== */}
          {selectedTab === 'roles_permissions' && (
            <RolesPermissionsPanel
              customRoles={customRoles}
              setCustomRoles={setCustomRoles}
              departments={departments}
              setDepartments={setDepartments}
              designations={designations}
              setDesignations={setDesignations}
              teamMembers={teamMembers}
              setTeamMembers={setTeamMembers}
              onNotify={triggerNotify}
              onReloadAll={loadBackendData}
            />
          )}

          {selectedTab === 'module_catalog' && (
            <ModuleCatalogPanel
              onNotify={triggerNotify}
              canAssignModules={isOwner || can('module_catalog_admin', 'assign')}
            />
          )}

          {selectedTab === 'developer_dashboard' && (
            <DeveloperDashboard
              canCreateWorkItems={isOwner || can('dev_work_items', 'create')}
              canEditWorkItems={isOwner || can('dev_work_items', 'edit')}
            />
          )}

          {activeItConfig && (
            <ItSubModuleWorkspace
              key={activeItSubKey}
              config={activeItConfig}
              subModule={activeItSubModule}
              teamMembers={teamMembers}
              canCreate={canItAction('create', activeItConfig.mode === 'projects' ? 'projects' : activeItConfig.mode === 'tasks' ? 'tasks' : 'dev_work_items')}
              canEdit={canItAction('edit', activeItConfig.mode === 'projects' ? 'projects' : activeItConfig.mode === 'tasks' ? 'tasks' : 'dev_work_items')}
              canDelete={canItAction('delete', activeItConfig.mode === 'projects' ? 'projects' : activeItConfig.mode === 'tasks' ? 'tasks' : 'dev_work_items')}
              canExport={canItAction('export', 'developer_dashboard')}
              onNavigateItModule={(tabOrKey, cfg) => {
                const matchedChild = sidebarSubModules.find(
                  item => item.targetTab === tabOrKey || item.subModule?.id === cfg?.key || item.name?.toLowerCase() === cfg?.name?.toLowerCase()
                );
                if (matchedChild) {
                  navigateToTab(matchedChild.targetTab);
                } else {
                  navigateToTab(tabOrKey);
                }
              }}
              onNotify={triggerNotify}
            />
          )}

          {activeDynamicModule && !activeItConfig && (
            <section className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-start gap-4">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                  <Icon name={activeDynamicModule.icon || 'grid'} className="h-6 w-6" />
                </span>
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-blue-700">
                    {activeDynamicModule.departmentName || 'Department module'}
                  </p>
                  <h2 className="mt-1 text-xl font-bold text-slate-900">{activeDynamicModule.name}</h2>
                  <p className="mt-1 text-sm text-slate-500">{activeDynamicModule.description || 'No module description has been added.'}</p>
                </div>
              </div>
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-900">
                This module was added to the catalog dynamically. Its module-specific workspace and API are not configured yet; permission settings alone do not create business functionality.
              </div>
              {activeDynamicModule.route && (
                <p className="text-xs text-slate-500">Configured route metadata: <code className="rounded bg-slate-100 px-1.5 py-0.5">{activeDynamicModule.route}</code></p>
              )}
              <div className="flex flex-wrap gap-2">
                {(activeDynamicModule.grantedActions || []).map(action => (
                  <span key={action} className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold capitalize text-emerald-700">{action}</span>
                ))}
              </div>
            </section>
          )}

          {activePermissionSubModule && !activeItConfig && (
            <section className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-blue-700">
                  {visibleMenuItems.find(item => item.id === `permission_group_${activeMenuItem.permissionGroupId}`)?.name || 'Module'}
                </p>
                <h2 className="mt-1 text-xl font-bold text-slate-900">{activePermissionSubModule.label}</h2>
                <p className="mt-1 text-sm text-slate-500">
                  {activePermissionSubModule.description || 'No module description has been added.'}
                </p>
              </div>
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-900">
                This sub-module is permission-enabled, but its dedicated workspace is not configured yet.
              </div>
              <div className="flex flex-wrap gap-2">
                {(activePermissionSubModule.actions || [])
                  .filter(action => isOwner || permissions.has(`${activePermissionSubModule.id}.${action}`))
                  .map(action => (
                    <span key={action} className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold capitalize text-emerald-700">{action}</span>
                  ))}
              </div>
            </section>
          )}

          {/* ==================================================== */}
          {/* 13. MODULE: ACTIVITY LOGS                            */}
          {/* ==================================================== */}
          {selectedTab === 'activity_logs' && (
            <div className="p-6 rounded-xl bg-white border border-slate-200 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold text-slate-900">System Activity & Audit Logs</h2>
                  <p className="text-xs text-slate-500">Live immutable audit log of employee actions and status updates.</p>
                </div>
                <button onClick={handleExportActivityCsv} className="px-3 py-1.5 rounded bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold">
                  Export CSV
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500 font-semibold">
                      <th className="pb-3">Employee</th>
                      <th className="pb-3">Action Details</th>
                      <th className="pb-3">Module</th>
                      <th className="pb-3 text-right">Timestamp</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {activityLogs.length > 0 ? (
                      activityLogs.map((log) => (
                        <tr key={log.id} className="hover:bg-slate-50/60 transition">
                          <td className="py-3 font-bold text-slate-900">{log.employee}</td>
                          <td className="py-3 text-slate-700">{log.details}</td>
                          <td className="py-3"><span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-[10px] font-mono">{log.module}</span></td>
                          <td className="py-3 text-right text-slate-500">{log.time}</td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={4} className="py-8 text-center text-slate-400">
                          No audit activity logs recorded yet in MySQL.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ==================================================== */}
          {/* 14. MODULE: SETTINGS                                 */}
          {/* ==================================================== */}
          {selectedTab === 'settings' && (
            <div className="p-6 rounded-xl bg-white border border-slate-200 shadow-sm space-y-5">
              <div>
                <h2 className="text-base font-bold text-slate-900">Organization & Portal Settings</h2>
                <p className="text-xs text-slate-500">Company legal profile, defaults, and security policies.</p>
              </div>

              <form onSubmit={handleSaveSettings} className="max-w-xl space-y-4 text-xs">
                <div>
                  <label className="block text-slate-700 font-bold mb-1">Company Legal Name</label>
                  <input
                    type="text"
                    value={orgSettings.companyName}
                    onChange={(e) => setOrgSettings({ ...orgSettings, companyName: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 text-slate-900"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-700 font-bold mb-1">GSTIN / Tax ID</label>
                    <input
                      type="text"
                      value={orgSettings.gstin}
                      onChange={(e) => setOrgSettings({ ...orgSettings, gstin: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-700 font-bold mb-1">Default Currency</label>
                    <input
                      type="text"
                      value={orgSettings.currency}
                      onChange={(e) => setOrgSettings({ ...orgSettings, currency: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 text-slate-900"
                    />
                  </div>
                </div>
                <button type="submit" className="px-5 py-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs shadow-sm">
                  Save Organization Settings
                </button>
              </form>
            </div>
          )}
        </main>
      </div>
      {showAdminPinPrompt && (
        <AdminConsolePinPrompt
          onSuccess={() => {
            setShowAdminPinPrompt(false);
            setAdminConsoleExpiresAt(Date.now() + 30 * 60 * 1000);
            router.push('/admin');
          }}
          onCancel={() => setShowAdminPinPrompt(false)}
          onLogout={logout}
        />
      )}

      {showLoginModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-[1px] p-4">
          <div className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-slate-900">Sign In / Switch Account</h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Currently signed in as <span className="font-semibold text-slate-700">{user?.email}</span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowLoginModal(false)}
                className="text-slate-400 hover:text-slate-700 text-lg leading-none"
              >
                ×
              </button>
            </div>

            {switchError && (
              <div className="p-2.5 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">
                {switchError}
              </div>
            )}

            <form onSubmit={handleSwitchLoginSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Email Address</label>
                <input
                  type="email"
                  required
                  value={switchEmail}
                  onChange={e => setSwitchEmail(e.target.value)}
                  placeholder="admin@leadpro.com"
                  className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 text-slate-900 focus:outline-none focus:border-slate-900 focus:bg-white"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Password</label>
                <input
                  type="password"
                  required
                  value={switchPassword}
                  onChange={e => setSwitchPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 text-slate-900 focus:outline-none focus:border-slate-900 focus:bg-white"
                />
              </div>

              {process.env.NEXT_PUBLIC_DEMO_MODE === 'true' && (
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setSwitchEmail('admin@leadpro.com');
                      setSwitchPassword('admin123');
                      setSwitchError('');
                    }}
                    className="px-2.5 py-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 text-[11px] font-semibold text-slate-700 text-left"
                  >
                    👑 Admin Fill
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSwitchEmail('dev@leadpro.com');
                      setSwitchPassword('dev123');
                      setSwitchError('');
                    }}
                    className="px-2.5 py-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 text-[11px] font-semibold text-slate-700 text-left"
                  >
                    💻 Developer Fill
                  </button>
                </div>
              )}

              <div className="flex items-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowLoginModal(false)}
                  className="flex-1 py-2 px-3 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={switchLoading}
                  className="flex-1 py-2 px-3 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-bold disabled:opacity-50"
                >
                  {switchLoading ? 'Signing In...' : 'Login'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
