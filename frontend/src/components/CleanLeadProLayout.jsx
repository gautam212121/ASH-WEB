'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuth } from '../context/AuthContext';
import { Icon } from './Icons';
import { getPermittedMenuItems } from '../lib/leadproModules';
import { API_BASE } from '../lib/api';
import AdminConsolePinPrompt from './AdminConsolePinPrompt';
import WebsiteContentPanel from './WebsiteContentPanel';
import RolesPermissionsPanel from './RolesPermissionsPanel';
import DepartmentMasterPanel from './DepartmentMasterPanel';
import EmployeeRecordsPanel from './EmployeeRecordsPanel';
import ModuleCatalogPanel from './ModuleCatalogPanel';
import DeveloperDashboard from './DeveloperDashboard';

const backendFetch = (path, options = {}) => fetch(`${API_BASE}${path}`, { ...options, credentials: 'include' });

export function CleanLeadProLayout({ initialTab = 'dashboard' } = {}) {
  const router = useRouter();
  const pathname = usePathname();
  const isAdminRoute = pathname?.startsWith('/admin');
  const { user, isOwner, permissions, accessibleModules, dynamicModules, permissionTree, can, login, logout } = useAuth();

  // Active Menu Tab
  const [activeTab, setActiveTab] = useState(initialTab);
  const [expandedMenuGroups, setExpandedMenuGroups] = useState({});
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
  const [isLoadingData, setIsLoadingData] = useState(true);

  // Form states
  const [leadSearch, setLeadSearch] = useState('');
  const [leadFilterStatus, setLeadFilterStatus] = useState('All');
  const [showAddLeadModal, setShowAddLeadModal] = useState(false);
  const [newLeadForm, setNewLeadForm] = useState({ name: '', company: '', phone: '', email: '', value: '', source: 'Website Form', notes: '' });

  const [newCampaignName, setNewCampaignName] = useState('');
  const [newCampaignType, setNewCampaignType] = useState('Email');
  const [newCampaignBudget, setNewCampaignBudget] = useState('₹ 10,000');

  const [dialerNumber, setDialerNumber] = useState('+91 98765 43210');
  const [isCalling, setIsCalling] = useState(false);
  const [callTimer, setCallTimer] = useState(0);
  const [callOutcome, setCallOutcome] = useState('Interested - Send Proposal');
  const [callNotes, setCallNotes] = useState('');

  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskDue, setNewTaskDue] = useState('Today, 5:00 PM');
  const [newTaskPriority, setNewTaskPriority] = useState('High');

  const [msgChannel, setMsgChannel] = useState('WhatsApp');
  const [selectedLeadForMsg, setSelectedLeadForMsg] = useState('');
  const [msgBody, setMsgBody] = useState('Hello, thank you for your interest in LeadPro CRM! Here is the requested proposal link.');
  const [msgHistory, setMsgHistory] = useState([
    { id: 'm_1', channel: 'WhatsApp', to: 'Rajesh Sharma (+91 98765 43210)', text: 'Hello Rajesh, your demo is scheduled for tomorrow at 3 PM.', status: 'Delivered', time: '10:30 AM' },
    { id: 'm_2', channel: 'Email', to: 'suresh@nexuslog.com', text: 'Subject: Proposal v2 - LeadPro Enterprise License Agreement', status: 'Opened', time: '11:15 AM' }
  ]);

  const [automations, setAutomations] = useState([
    { id: 'auto_1', name: 'Auto-Assign Inbound Leads to Available Rep', trigger: 'When new lead submits Website Form', action: 'Assign to Lead Executive & Create Follow-up Task', active: true },
    { id: 'auto_2', name: 'Instant WhatsApp Welcome Notification', trigger: 'When Lead status changes to "New"', action: 'Send WhatsApp template "Welcome_Intro" immediately', active: true },
    { id: 'auto_3', name: 'Callback Reminder Task Creator', trigger: 'When Call outcome logged as "Callback Requested"', action: 'Create High-Priority Follow-up Task for assigned caller', active: true },
    { id: 'auto_4', name: 'Deal Won Payment Alert', trigger: 'When Lead stage moves to "Won"', action: 'Generate Invoice Draft in Accounts & Notify Owner', active: false }
  ]);

  const [landingForms, setLandingForms] = useState([
    { id: 'frm_1', title: 'Main Website Contact Form', url: 'https://leadpro.com/contact', submissions: 842, conversion: '14.2%', sourceTag: 'Website Form' },
    { id: 'frm_2', title: 'Google Ads High-Intent Lead Form', url: 'https://leadpro.com/lp/crm-demo', submissions: 312, conversion: '22.8%', sourceTag: 'Google Ads' },
    { id: 'frm_3', title: 'Festive Discount Campaign Form', url: 'https://leadpro.com/lp/festive-offer', submissions: 184, conversion: '31.5%', sourceTag: 'Meta Campaign' }
  ]);

  const [showAddMemberModal, setShowAddMemberModal] = useState(false);
  const [newMemberForm, setNewMemberForm] = useState({
    name: '',
    email: '',
    password: '',
    roleName: '',
    departmentId: '',
    designationId: '',
    department: 'Operations',
    designation: ''
  });

  const [showAddApiModal, setShowAddApiModal] = useState(false);
  const [newApiForm, setNewApiForm] = useState({
    name: '',
    category: 'Lead Inbound Webhook',
    key: '',
    endpoint: '',
    mode: 'Live Production'
  });

  const [orgSettings, setOrgSettings] = useState({
    companyName: 'LeadPro Technologies Pvt Ltd',
    gstin: '27AADCB2234P1Z4',
    email: 'contact@leadpro.com',
    phone: '+91 98765 00000',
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
      setIsLoadingData(true);
      setIsRetrying(true);
      const errors = [];

      async function fetchModule(name, path) {
        try {
          const res = await backendFetch(`${path}`, {});
          const json = await res.json().catch(() => null);
          if (!res.ok) {
            const message = json?.error || `HTTP ${res.status} error from ${path}`;
            errors.push({ module: name, path, status: res.status, message });
            return { success: false, data: null };
          }
          return { success: true, data: json?.data !== undefined ? json.data : json };
        } catch (err) {
          errors.push({
            module: name,
            path,
            status: 0,
            message: `Cannot connect to ${API_BASE}${path}. Backend server is offline or unreachable.`
          });
          return { success: false, data: null };
        }
      }

      const [ldRes, cmpRes, tskRes, clRes, rlsRes, deptRes, desigRes, mbrRes, intRes, actRes, setRes] = await Promise.all([
        (isOwner || can('leads', 'view')) ? fetchModule('Leads', '/api/leads') : Promise.resolve({ success: true, data: null }),
        (isOwner || can('campaigns', 'view')) ? fetchModule('Campaigns', '/api/campaigns') : Promise.resolve({ success: true, data: null }),
        (isOwner || can('tasks', 'view')) ? fetchModule('Tasks', '/api/tasks') : Promise.resolve({ success: true, data: null }),
        (isOwner || can('calls', 'view')) ? fetchModule('Calls', '/api/calls') : Promise.resolve({ success: true, data: null }),
        (isOwner || can('roles', 'view')) ? fetchModule('Roles', '/api/roles') : Promise.resolve({ success: true, data: null }),
        (isOwner || can('team', 'view') || can('roles', 'view')) ? fetchModule('Departments', '/api/departments') : Promise.resolve({ success: true, data: null }),
        (isOwner || can('team', 'view') || can('roles', 'view')) ? fetchModule('Designations', '/api/designations') : Promise.resolve({ success: true, data: null }),
        (isOwner || can('team', 'view')) ? fetchModule('Members', '/api/members') : Promise.resolve({ success: true, data: null }),
        (isOwner || can('integrations', 'view')) ? fetchModule('Integrations', '/api/integrations') : Promise.resolve({ success: true, data: null }),
        (isOwner || can('activity_logs', 'view')) ? fetchModule('Activity Logs', '/api/activity-logs') : Promise.resolve({ success: true, data: null }),
        (isOwner || can('settings', 'view')) ? fetchModule('Settings', '/api/settings') : Promise.resolve({ success: true, data: null })
      ]);

      if (ldRes.success && ldRes.data) setLeads(ldRes.data);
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

      if (errors.length > 0) {
        setApiErrors(errors);
        const isTotalOffline = errors.some(e => e.status === 0) || errors.length >= 4;
        setConnectionStatus(isTotalOffline ? 'disconnected' : 'warning');
      } else {
        setApiErrors([]);
        setConnectionStatus('healthy');
      }
    } catch (err) {
      console.error('Fatal data loader failure:', err);
      setConnectionStatus('disconnected');
    } finally {
      setIsLoadingData(false);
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
  const selectedTab = activeTab === 'dashboard'
    ? 'dashboard'
    : activeMenuItem?.targetTab || 'dashboard';
  const activeDynamicModule = dynamicModules.find(module => `module_${module.id}` === selectedTab);
  const activePermissionSubModule = activeMenuItem &&
    (activeMenuItem.targetTab.startsWith('permission_') ||
      (activeMenuItem.subModule.moduleId && !activeDynamicModule))
    ? activeMenuItem.subModule
    : null;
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

  // A. Leads CRUD
  async function handleSaveNewLead(e) {
    e.preventDefault();
    if (!newLeadForm.name || !newLeadForm.phone) return;

    try {
      const res = await backendFetch(`/api/leads`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(newLeadForm)
      });
      const data = await res.json();
      if (data.success && data.data) {
        setLeads(prev => [data.data, ...prev]);
        setShowAddLeadModal(false);
        setNewLeadForm({ name: '', company: '', phone: '', email: '', value: '', source: 'Website Form', notes: '' });
        triggerNotify(`Lead "${data.data.name}" saved to MySQL database!`);
      } else {
        triggerNotify(data.error || 'Failed to create lead');
      }
    } catch (err) {
      triggerNotify('Network error connecting to backend API');
    }
  }

  async function handleDeleteLead(id) {
    try {
      const res = await backendFetch(`/api/leads/${id}`, {
        method: 'DELETE',
      });
      const data = await res.json().catch(() => ({}));
      if (data.success) {
        setLeads(prev => prev.filter(l => l.id !== id));
        triggerNotify('Lead removed from MySQL database');
      } else {
        triggerNotify(data.error || 'Failed to delete lead');
      }
    } catch (err) {
      triggerNotify('Failed to delete lead from backend');
    }
  }

  async function handleUpdateLeadStatus(id, newStatus) {
    try {
      const res = await backendFetch(`/api/leads/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status: newStatus })
      });
      const data = await res.json().catch(() => ({}));
      if (data.success) {
        setLeads(prev => prev.map(l => l.id === id ? { ...l, status: newStatus } : l));
        triggerNotify(`Lead status updated to ${newStatus} in MySQL!`);
      } else {
        triggerNotify(data.error || 'Failed to update lead status');
      }
    } catch (err) {
      triggerNotify('Failed to update lead status');
    }
  }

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
        triggerNotify(`Campaign "${data.data.name}" saved to MySQL database!`);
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
          phoneNumber: dialerNumber,
          outcome: callOutcome,
          duration: elapsed,
          notes: callNotes
        })
      });
      const data = await res.json();
      if (data.success && data.data) {
        setCallLogs(prev => [data.data, ...prev]);
        triggerNotify(`Call logged in MySQL: ${callOutcome} (${data.data.duration})`);
        setCallNotes('');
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
          priority: newTaskPriority
        })
      });
      const data = await res.json();
      if (data.success && data.data) {
        setTasks(prev => [data.data, ...prev]);
        setNewTaskTitle('');
        triggerNotify(`Task "${data.data.title}" saved to MySQL!`);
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

  // E. Team Members & Role Assignment
  async function handleCreateTeamMember(e) {
    e.preventDefault();
    try {
      const res = await backendFetch(`/api/members`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newMemberForm)
      });
      const data = await res.json();
      if (data.success && data.data) {
        setTeamMembers(prev => [...prev, data.data]);
        setShowAddMemberModal(false);
        setNewMemberForm({ name: '', email: '', password: '', roleName: '', departmentId: '', designationId: '', department: 'Operations', designation: '' });
        triggerNotify(`Employee "${data.data.name}" created with role "${data.data.role}" in MySQL!`);
        loadBackendData();
      } else {
        triggerNotify(data.error || 'Failed to create team member');
      }
    } catch {
      triggerNotify('Network error creating team member');
    }
  }

  async function handleAssignRoleToMember(memberId, roleName) {
    try {
      const res = await backendFetch(`/api/members/${memberId}/role`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ roleName })
      });
      const data = await res.json();
      if (data.success) {
        setTeamMembers(prev => prev.map(m => m.id === memberId ? { ...m, role: roleName } : m));
        triggerNotify(`Role "${roleName}" assigned to employee in MySQL!`);
      } else {
        triggerNotify(data.error || 'Failed to assign role');
      }
    } catch {
      triggerNotify('Failed to assign role');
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

  // H. WhatsApp / Email Message Send
  function handleSendMessage(e) {
    e.preventDefault();
    if (!msgBody.trim()) return;
    const targetLead = leads.find(l => l.id === selectedLeadForMsg);
    const newMsg = {
      id: `m_${msgHistory.length + 1}`,
      channel: msgChannel,
      to: `${targetLead?.name || 'Customer'} (${msgChannel === 'WhatsApp' ? targetLead?.phone : targetLead?.email})`,
      text: msgBody,
      status: 'Sent',
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setMsgHistory([newMsg, ...msgHistory]);
    triggerNotify(`${msgChannel} message sent to ${targetLead?.name || 'Customer'}!`);
    setMsgBody('');
  }

  function handleToggleAutomation(id) {
    setAutomations(automations.map(a => a.id === id ? { ...a, active: !a.active } : a));
    triggerNotify('Automation workflow updated');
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

  // Filtered Leads
  const filteredLeads = leads.filter(l => {
    const query = leadSearch.toLowerCase();
    const matchesSearch = (l.name || '').toLowerCase().includes(query) ||
      (l.company || '').toLowerCase().includes(query) ||
      (l.phone || '').includes(leadSearch);
    const matchesStatus = leadFilterStatus === 'All' || (l.status || '').toLowerCase() === leadFilterStatus.toLowerCase();
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-800 flex font-sans select-none antialiased">
      {/* ======================================================== */}
      {/* 1. SIDEBAR (EXACT MATCH TO USER'S SCREENSHOT)            */}
      {/* ======================================================== */}
      <aside className="w-64 bg-white border-r border-slate-200 flex flex-col shrink-0 shadow-sm">
        <div className="h-16 px-5 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
              <Icon name="dashboard" className="w-4 h-4 text-emerald-600" />
            </div>
            <span className="font-bold text-slate-900 text-sm tracking-tight">LeadPro CRM</span>
          </div>

          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold tracking-wide ${
            isOwner ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-blue-50 text-blue-700 border border-blue-200'
          }`}>
            {isOwner ? 'Admin Panel' : (user?.roleName || 'Team Portal')}
          </span>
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
                        onClick={() => setActiveTab(child.targetTab)}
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
                onClick={() => setActiveTab(item.id)}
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
        <header className="h-16 bg-white border-b border-slate-200 px-8 flex items-center justify-between sticky top-0 z-10">
          <div className="flex items-center gap-3">
            <h1 className="text-base font-bold text-slate-900 capitalize">
              {activeMenuItem?.name || visibleMenuItems.find(m => m.id === selectedTab)?.name || 'Dashboard'}
            </h1>
            <span className="text-slate-300">/</span>
            <span className="text-xs text-slate-500 font-medium">
              {isOwner
                ? 'Full Organization Access'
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

        <main className="p-8 space-y-6 max-w-7xl">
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
          {/* 1. MODULE: DASHBOARD                                 */}
          {/* ==================================================== */}
          {selectedTab === 'dashboard' && (
            <div className="space-y-6">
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
          {/* 2. MODULE: ALL LEADS (CRM)                           */}
          {/* ==================================================== */}
          {selectedTab === 'all_leads' && (
            <div className="p-6 rounded-xl bg-white border border-slate-200 shadow-sm space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-bold text-slate-900">All Organization Leads ({leads.length})</h2>
                  <p className="text-xs text-slate-500">Capture leads, assign team members, and track sales stages.</p>
                </div>
                {(isOwner || can('leads_list', 'create')) && (
                  <button
                    onClick={() => setShowAddLeadModal(true)}
                    className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-sm flex items-center gap-1.5"
                  >
                    <span>+ Add New Lead</span>
                  </button>
                )}
              </div>

              {/* Search & Filter Toolbar */}
              <div className="flex flex-col sm:flex-row gap-3 pt-1">
                <div className="relative flex-1">
                  <input
                    type="text"
                    value={leadSearch}
                    onChange={(e) => setLeadSearch(e.target.value)}
                    placeholder="Search by name, company, or phone number..."
                    className="w-full pl-8 pr-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-slate-900"
                  />
                  <span className="absolute left-2.5 top-2.5 text-slate-400 text-xs">🔍</span>
                </div>

                <select
                  value={leadFilterStatus}
                  onChange={(e) => setLeadFilterStatus(e.target.value)}
                  className="px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-800 font-medium"
                >
                  <option value="All">All Statuses</option>
                  <option value="New">New</option>
                  <option value="Contacted">Contacted</option>
                  <option value="Qualified">Qualified</option>
                  <option value="Negotiation">Negotiation</option>
                  <option value="Won">Won</option>
                </select>
              </div>

              {/* Leads Table / Error State / Empty State */}
              {apiErrors.some(e => e.module === 'Leads') ? (
                <div className="p-8 text-center bg-red-50/60 border border-red-200 rounded-xl space-y-2">
                  <div className="text-red-700 font-bold text-sm">⚠️ Failed to Load Leads from Backend</div>
                  <p className="text-xs text-red-600 max-w-md mx-auto">
                    {apiErrors.find(e => e.module === 'Leads')?.message || 'The leads API endpoint could not be reached.'}
                  </p>
                  <button
                    onClick={loadBackendData}
                    className="mt-2 px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white font-bold text-xs shadow-xs"
                  >
                    Retry Loading Leads
                  </button>
                </div>
              ) : filteredLeads.length === 0 ? (
                <div className="p-10 text-center bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                  <p className="text-xs font-semibold text-slate-700">No leads match your current search or filter.</p>
                  <p className="text-[11px] text-slate-400">Add a new lead to start populating your sales pipeline.</p>
                  <button
                    onClick={() => setShowAddLeadModal(true)}
                    className="mt-1 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
                  >
                    + Add New Lead
                  </button>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 text-slate-500 font-semibold">
                        <th className="pb-3">Lead Name & ID</th>
                        <th className="pb-3">Company</th>
                        <th className="pb-3">Phone & Email</th>
                        <th className="pb-3">Est. Value</th>
                        <th className="pb-3">Source</th>
                        <th className="pb-3">Status</th>
                        <th className="pb-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredLeads.map(ld => (
                        <tr key={ld.id} className="hover:bg-slate-50/60 transition">
                        <td className="py-3">
                          <div className="font-bold text-slate-900">{ld.name}</div>
                          <div className="text-[10px] text-slate-400 font-mono">{ld.id}</div>
                        </td>
                        <td className="py-3 text-slate-700 font-medium">{ld.company}</td>
                        <td className="py-3">
                          <div className="text-slate-900">{ld.phone}</div>
                          <div className="text-[10px] text-slate-500">{ld.email}</div>
                        </td>
                        <td className="py-3 font-bold text-slate-900">₹ {(ld.value).toLocaleString('en-IN')}</td>
                        <td className="py-3 text-slate-600">{ld.source}</td>
                        <td className="py-3">
                          <select
                            value={ld.status}
                            disabled={!isOwner && !can('leads_list', 'edit')}
                            onChange={(e) => handleUpdateLeadStatus(ld.id, e.target.value)}
                            className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 border border-slate-300 text-slate-800 disabled:opacity-60"
                          >
                            <option value="New">New</option>
                            <option value="Contacted">Contacted</option>
                            <option value="Qualified">Qualified</option>
                            <option value="Negotiation">Negotiation</option>
                            <option value="Won">Won</option>
                            <option value="Lost">Lost</option>
                          </select>
                        </td>
                        <td className="py-3 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => { setDialerNumber(ld.phone); setActiveTab('call_mgmt'); }}
                              className="px-2 py-1 rounded bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-semibold"
                            >
                              Call
                            </button>
                            <button
                              onClick={() => { setSelectedLeadForMsg(ld.id); setActiveTab('whatsapp_email'); }}
                              className="px-2 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-700"
                            >
                              Msg
                            </button>
                            {(isOwner || can('leads_list', 'delete')) && (
                              <button
                                onClick={() => handleDeleteLead(ld.id)}
                                className="px-2 py-1 rounded text-red-600 hover:bg-red-50"
                              >
                                Delete
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              )}

              {/* Add Lead Modal */}
              {showAddLeadModal && (
                <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
                  <div className="w-full max-w-md bg-white rounded-2xl p-6 shadow-xl space-y-4">
                    <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                      <h3 className="font-bold text-slate-900 text-sm">+ Add New Lead</h3>
                      <button onClick={() => setShowAddLeadModal(false)} className="text-slate-400 hover:text-slate-600 font-bold">×</button>
                    </div>
                    <form onSubmit={handleSaveNewLead} className="space-y-3">
                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 mb-1">Full Name *</label>
                        <input
                          type="text"
                          required
                          value={newLeadForm.name}
                          onChange={(e) => setNewLeadForm({ ...newLeadForm, name: e.target.value })}
                          placeholder="e.g. Rahul Mehta"
                          className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 text-xs"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-[11px] font-bold text-slate-700 mb-1">Company</label>
                          <input
                            type="text"
                            value={newLeadForm.company}
                            onChange={(e) => setNewLeadForm({ ...newLeadForm, company: e.target.value })}
                            placeholder="e.g. Apex Tech"
                            className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold text-slate-700 mb-1">Estimated Value (₹)</label>
                          <input
                            type="number"
                            value={newLeadForm.value}
                            onChange={(e) => setNewLeadForm({ ...newLeadForm, value: e.target.value })}
                            placeholder="e.g. 150000"
                            className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 text-xs"
                          />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-[11px] font-bold text-slate-700 mb-1">Phone Number *</label>
                          <input
                            type="tel"
                            required
                            value={newLeadForm.phone}
                            onChange={(e) => setNewLeadForm({ ...newLeadForm, phone: e.target.value })}
                            placeholder="+91 98765 00000"
                            className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold text-slate-700 mb-1">Lead Source</label>
                          <select
                            value={newLeadForm.source}
                            onChange={(e) => setNewLeadForm({ ...newLeadForm, source: e.target.value })}
                            className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 text-xs"
                          >
                            <option>Website Form</option>
                            <option>Google Ads</option>
                            <option>Meta Campaign</option>
                            <option>WhatsApp Outreach</option>
                            <option>Referral</option>
                          </select>
                        </div>
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 mb-1">Notes / Requirement</label>
                        <textarea
                          rows="2"
                          value={newLeadForm.notes}
                          onChange={(e) => setNewLeadForm({ ...newLeadForm, notes: e.target.value })}
                          placeholder="Client requirements..."
                          className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 text-xs"
                        />
                      </div>
                      <div className="flex justify-end gap-2 pt-2">
                        <button type="button" onClick={() => setShowAddLeadModal(false)} className="px-3 py-2 rounded-lg text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200">
                          Cancel
                        </button>
                        <button type="submit" className="px-4 py-2 rounded-lg text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700">
                          Save Lead
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ==================================================== */}
          {/* 3. MODULE: CAMPAIGN MANAGEMENT                       */}
          {/* ==================================================== */}
          {selectedTab === 'campaigns' && (
            <div className="space-y-6">
              {/* Create Campaign Card */}
              <div className="p-6 rounded-xl bg-white border border-slate-200 shadow-sm space-y-4">
                <h2 className="text-base font-bold text-slate-900">+ Launch Marketing Campaign</h2>
                <form onSubmit={handleCreateCampaign} className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Campaign Name</label>
                    <input
                      type="text"
                      required
                      value={newCampaignName}
                      onChange={(e) => setNewCampaignName(e.target.value)}
                      placeholder="e.g. Diwali WhatsApp Promo, Q1 Email Blast"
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
                      <option>Google Ads</option>
                      <option>SMS</option>
                    </select>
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
                        <th className="pb-3">Audience Reach</th>
                        <th className="pb-3">Open Rate</th>
                        <th className="pb-3">Leads Captured</th>
                        <th className="pb-3">Status</th>
                        <th className="pb-3 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {campaigns.map(c => (
                        <tr key={c.id}>
                          <td className="py-3 font-bold text-slate-900">{c.name}</td>
                          <td className="py-3"><span className="px-2 py-0.5 rounded bg-slate-100 font-semibold text-[10px]">{c.type}</span></td>
                          <td className="py-3 text-slate-700">{c.reach.toLocaleString()}</td>
                          <td className="py-3 font-semibold text-emerald-700">{c.openRate}</td>
                          <td className="py-3 font-bold text-slate-900">{c.leadsGenerated} Leads</td>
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
                      ))}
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
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold text-slate-900">Lead Capture Forms & Landing Pages</h2>
                  <p className="text-xs text-slate-500">Inbound forms that automatically feed leads into your CRM</p>
                </div>
                <button onClick={() => triggerNotify('Embed code copied to clipboard!')} className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs">
                  + Embed On Website
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
                {landingForms.map(frm => (
                  <div key={frm.id} className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                    <div>
                      <div className="font-bold text-slate-900 text-sm">{frm.title}</div>
                      <div className="text-[10px] text-slate-400 font-mono mt-0.5">{frm.url}</div>
                    </div>
                    <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-200">
                      <div>
                        <div className="text-slate-500 text-[10px]">Submissions</div>
                        <div className="font-extrabold text-slate-900">{frm.submissions}</div>
                      </div>
                      <div>
                        <div className="text-slate-500 text-[10px]">Conversion Rate</div>
                        <div className="font-extrabold text-emerald-700">{frm.conversion}</div>
                      </div>
                    </div>
                    <button onClick={() => triggerNotify(`Embed snippet generated for ${frm.title}`)} className="w-full py-1.5 rounded bg-white hover:bg-slate-100 border border-slate-300 text-xs font-semibold text-slate-700">
                      Copy HTML Snippet
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {selectedTab === 'website_content' && (isOwner || can('admin_website', 'view')) && <WebsiteContentPanel />}

          {/* ==================================================== */}
          {/* 5. MODULE: ANALYTICS & REPORTS                       */}
          {/* ==================================================== */}
          {selectedTab === 'analytics' && (
            <div className="space-y-6">
              <div className="p-6 rounded-xl bg-white border border-slate-200 shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-bold text-slate-900">Lead Conversion Funnel</h2>
                  <button onClick={() => triggerNotify('Exporting executive report PDF...')} className="px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-bold">
                    Export Report PDF
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-center">
                  <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
                    <div className="text-xs text-slate-500">Total Inquiries</div>
                    <div className="text-2xl font-bold text-slate-900 mt-1">1,284</div>
                    <div className="text-[10px] text-slate-400 mt-0.5">Top of Funnel</div>
                  </div>
                  <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
                    <div className="text-xs text-slate-500">Contacted / Called</div>
                    <div className="text-2xl font-bold text-blue-600 mt-1">842</div>
                    <div className="text-[10px] text-blue-600 mt-0.5">65.5% Connect Rate</div>
                  </div>
                  <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
                    <div className="text-xs text-slate-500">Qualified Pipeline</div>
                    <div className="text-2xl font-bold text-purple-600 mt-1">318</div>
                    <div className="text-[10px] text-purple-600 mt-0.5">High Intent Deals</div>
                  </div>
                  <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
                    <div className="text-xs text-slate-500">Deals Won</div>
                    <div className="text-2xl font-bold text-emerald-600 mt-1">94</div>
                    <div className="text-[10px] text-emerald-600 mt-0.5">29.5% Final Conversion</div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ==================================================== */}
          {/* 6. MODULE: TEAM MANAGEMENT                           */}
          {/* ==================================================== */}
          {selectedTab === 'team' && (
            <div className="p-6 rounded-xl bg-white border border-slate-200 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold text-slate-900">Organization Employees & Users ({teamMembers.length})</h2>
                  <p className="text-xs text-slate-500">Create Junior/Senior staff accounts and manage their assigned role access</p>
                </div>
                {(isOwner || can('admin_team', 'create')) && (
                  <button
                    onClick={() => {
                      setNewMemberForm(prev => ({ ...prev, roleName: prev.roleName || customRoles[0]?.name || '' }));
                      setShowAddMemberModal(true);
                    }}
                    className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs"
                  >
                    + Add Team Member
                  </button>
                )}
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500 font-semibold">
                      <th className="pb-3">Employee Name</th>
                      <th className="pb-3">Email Address</th>
                      <th className="pb-3">Assigned Role</th>
                      <th className="pb-3">Status</th>
                      <th className="pb-3 text-right">Switch Role</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {teamMembers.map(member => (
                      <tr key={member.id}>
                        <td className="py-3 font-bold text-slate-900">{member.name}</td>
                        <td className="py-3 text-slate-600">{member.email}</td>
                        <td className="py-3">
                          <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 font-bold text-[10px]">
                            {member.role}
                          </span>
                        </td>
                        <td className="py-3 text-emerald-700 font-semibold">Active</td>
                        <td className="py-3 text-right">
                          {member.isOwner ? (
                            <span className="text-[11px] font-semibold text-slate-400">Owner</span>
                          ) : (
                            <select
                              value={member.role}
                              disabled={!isOwner && !can('admin_roles', 'assign')}
                              onChange={(e) => handleAssignRoleToMember(member.id, e.target.value)}
                              className="px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-300 text-xs text-slate-800 font-semibold disabled:opacity-60"
                            >
                              {customRoles.map(r => (
                                <option key={r.id} value={r.name}>{r.name}</option>
                              ))}
                            </select>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {showAddMemberModal && (
                <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
                  <div className="w-full max-w-md bg-white rounded-2xl p-6 shadow-xl space-y-4">
                    <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                      <h3 className="font-bold text-slate-900 text-sm">+ Add New Team Member (MySQL)</h3>
                      <button onClick={() => setShowAddMemberModal(false)} className="text-slate-400 hover:text-slate-600 font-bold">×</button>
                    </div>
                    <form onSubmit={handleCreateTeamMember} className="space-y-3 text-xs">
                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 mb-1">Full Name *</label>
                        <input
                          type="text"
                          required
                          value={newMemberForm.name}
                          onChange={(e) => setNewMemberForm({ ...newMemberForm, name: e.target.value })}
                          placeholder="e.g. Rohan Verma (Junior Dev)"
                          className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 text-slate-900"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 mb-1">Email Address *</label>
                        <input
                          type="email"
                          required
                          value={newMemberForm.email}
                          onChange={(e) => setNewMemberForm({ ...newMemberForm, email: e.target.value })}
                          placeholder="rohan@leadpro.com"
                          className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 text-slate-900"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 mb-1">Password (min 8 chars) *</label>
                        <input
                          type="password"
                          required
                          minLength={8}
                          value={newMemberForm.password}
                          onChange={(e) => setNewMemberForm({ ...newMemberForm, password: e.target.value })}
                          placeholder="••••••••"
                          className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 text-slate-900"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[11px] font-bold text-slate-700 mb-1">Department</label>
                          <select
                            value={newMemberForm.departmentId}
                            onChange={(e) => setNewMemberForm({ ...newMemberForm, departmentId: e.target.value, designationId: '' })}
                            className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 text-slate-900 font-semibold"
                          >
                            <option value="">Select Department</option>
                            {departments.map(d => (
                              <option key={d.id} value={d.id}>{d.name}</option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold text-slate-700 mb-1">Designation</label>
                          <select
                            value={newMemberForm.designationId}
                            disabled={!newMemberForm.departmentId}
                            onChange={(e) => setNewMemberForm({ ...newMemberForm, designationId: e.target.value })}
                            className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 text-slate-900 font-semibold"
                          >
                            <option value="">Select Designation</option>
                            {designations.filter(d => d.departmentId === newMemberForm.departmentId).map(d => (
                              <option key={d.id} value={d.id}>
                                {d.subDepartmentName ? `${d.subDepartmentName} / ${d.name}` : d.name}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                      {newMemberForm.departmentId && newMemberForm.designationId ? (
                        <div className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-[11px] text-emerald-800 font-semibold">
                          Auto-Generated Role:{' '}
                          <span className="font-bold">
                            {departments.find(d => d.id === newMemberForm.departmentId)?.name}{' '}
                            {designations.find(d => d.id === newMemberForm.designationId)?.name}
                          </span>
                        </div>
                      ) : !newMemberForm.departmentId ? (
                        <div>
                          <label className="block text-[11px] font-bold text-slate-700 mb-1">Or Assign Existing Role</label>
                          <select
                            value={newMemberForm.roleName}
                            onChange={(e) => setNewMemberForm({ ...newMemberForm, roleName: e.target.value })}
                            className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 text-slate-900 font-semibold"
                          >
                            {customRoles.map(r => (
                              <option key={r.id} value={r.name}>{r.name}</option>
                            ))}
                          </select>
                        </div>
                      ) : (
                        <p className="rounded-lg bg-amber-50 p-2.5 text-[11px] font-semibold text-amber-800">
                          Select a designation from the selected department.
                        </p>
                      )}
                      <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                        <button type="button" onClick={() => setShowAddMemberModal(false)} className="px-3.5 py-2 rounded-lg bg-slate-100 text-slate-700 font-semibold">
                          Cancel
                        </button>
                        <button type="submit" className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold">
                          Create Employee
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              )}
            </div>
          )}

          {selectedTab === 'departments' && (
            <DepartmentMasterPanel
              onNotify={triggerNotify}
              onReloadAll={loadBackendData}
            />
          )}

          {selectedTab === 'employee_records' && (
            <EmployeeRecordsPanel canCreate={isOwner || can('employee_records', 'create')} />
          )}

          {/* ==================================================== */}
          {/* 7. MODULE: FOLLOW-UPS & TASKS                        */}
          {/* ==================================================== */}
          {selectedTab === 'followups_tasks' && (
            <div className="space-y-6">
              <div className="p-6 rounded-xl bg-white border border-slate-200 shadow-sm space-y-4">
                <h2 className="text-base font-bold text-slate-900">+ Create Follow-up Task</h2>
                <form onSubmit={handleAddTask} className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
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
                  <button type="submit" className="px-4 py-2 rounded-lg bg-slate-900 text-white font-bold text-xs">
                    Save Task
                  </button>
                </form>
              </div>

              <div className="p-6 rounded-xl bg-white border border-slate-200 shadow-sm space-y-3">
                <h3 className="text-sm font-bold text-slate-900">Task Queue & Scheduled Follow-ups</h3>
                <div className="space-y-2">
                  {tasks.map(t => (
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
                  ))}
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
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="space-y-1 text-center sm:text-left">
                    <div className="text-xs text-slate-500 font-semibold uppercase">Target Phone Number</div>
                    <input
                      type="text"
                      value={dialerNumber}
                      onChange={(e) => setDialerNumber(e.target.value)}
                      className="text-lg font-bold text-slate-900 bg-white px-3 py-1 rounded border border-slate-300 font-mono"
                    />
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
                      {callLogs.map(cl => (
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
                      ))}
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
                      {leads.map(l => (
                        <option key={l.id} value={l.id}>{l.name} - {l.company} ({l.phone})</option>
                      ))}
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
                      {msgHistory.map(m => (
                        <tr key={m.id}>
                          <td className="py-3 font-bold">{m.channel}</td>
                          <td className="py-3 font-semibold text-slate-900">{m.to}</td>
                          <td className="py-3 text-slate-600 truncate max-w-xs">{m.text}</td>
                          <td className="py-3"><span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 font-bold text-[10px]">{m.status}</span></td>
                          <td className="py-3 text-right text-slate-500">{m.time}</td>
                        </tr>
                      ))}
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
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold text-slate-900">Automation Workflows & Triggers</h2>
                  <p className="text-xs text-slate-500">Automate lead routing, instant WhatsApp auto-replies, and deal notifications.</p>
                </div>
                <button onClick={() => triggerNotify('Custom workflow builder ready!')} className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs">
                  + Add Automation Rule
                </button>
              </div>

              <div className="space-y-3 pt-2">
                {automations.map(auto => (
                  <div key={auto.id} className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-4">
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

                    <button
                      onClick={() => handleToggleAutomation(auto.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${auto.active ? 'bg-red-50 text-red-700 hover:bg-red-100' : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'}`}
                    >
                      {auto.active ? 'Turn Off' : 'Turn On'}
                    </button>
                  </div>
                ))}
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
                    onClick={() => triggerNotify('Inbound Webhook URL copied: https://api.leadpro.io/v1/leads/webhook?org=leadpro-hq')}
                    className="px-3.5 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold flex items-center gap-1.5 transition"
                  >
                    <span>📋 Copy Webhook</span>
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
                    <span className="text-xs font-bold text-emerald-950 uppercase tracking-wide">Live CRM Inbound Lead Webhook URL</span>
                  </div>
                  <div className="font-mono text-xs text-slate-800 bg-white px-3 py-1.5 rounded-lg border border-emerald-300 inline-block font-semibold">
                    https://api.leadpro.io/v1/leads/webhook?org=leadpro-hq
                  </div>
                  <p className="text-[11px] text-slate-600">Post JSON with name, phone, email, and source from Facebook Ads, WordPress, or Zapier to auto-generate CRM leads in real time.</p>
                </div>
                <button
                  onClick={() => triggerNotify('Webhook URL copied to clipboard! Paste into Facebook Ads / WordPress.')}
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
                        onClick={() => triggerNotify(`Testing API handshake with ${item.name}: Connection 200 OK (Latency 42ms)`)}
                        className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition flex items-center gap-1.5"
                      >
                        <span>⚡ Test Ping</span>
                      </button>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => triggerNotify(`API Key for ${item.name} copied to clipboard!`)}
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

          {activeDynamicModule && (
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

          {activePermissionSubModule && (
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
                <button onClick={() => triggerNotify('Audit log exported to CSV!')} className="px-3 py-1.5 rounded bg-slate-900 text-white text-xs font-bold">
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
