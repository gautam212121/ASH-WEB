// Permission key format: "module.action"
// e.g., "leads.view", "projects.edit"

export const MODULES = [
  'leads',
  'calls',
  'projects',
  'tasks',
  'payments',
  'campaigns',
  'analytics',
  'team',
  'roles',
  'integrations',
  'settings',
  'activity_logs'
];

export const MODULE_LABELS = {
  leads: 'Leads',
  calls: 'Calling',
  projects: 'Projects',
  tasks: 'Tasks',
  payments: 'Payments & Finance',
  campaigns: 'Campaigns',
  analytics: 'Analytics & Reports',
  team: 'Team Management',
  roles: 'Roles & Permissions',
  integrations: 'Integrations',
  settings: 'Organization Settings',
  activity_logs: 'Activity Logs',
};

export const MODULE_ACTIONS = {
  leads: ['view', 'create', 'edit', 'delete', 'import', 'export', 'assign'],
  calls: ['view', 'create', 'edit', 'delete'],
  projects: ['view', 'create', 'edit', 'delete', 'assign'],
  tasks: ['view', 'create', 'edit', 'delete', 'assign'],
  payments: ['view', 'create', 'edit', 'delete', 'approve', 'export'],
  campaigns: ['view', 'create', 'edit', 'delete'],
  analytics: ['view', 'export'],
  team: ['view', 'create', 'edit', 'delete', 'invite'],
  roles: ['view', 'create', 'edit', 'delete', 'assign'],
  integrations: ['view', 'manage'],
  settings: ['view', 'edit'],
  activity_logs: ['view', 'export'],
};

// Sidebar items config for team dashboard - maps modules to routes and icons
export const TEAM_SIDEBAR_MODULES = [
  { module: 'leads', label: 'My Leads', icon: 'Users', href: '/dashboard/leads' },
  { module: 'calls', label: 'Calling Panel', icon: 'Phone', href: '/dashboard/calling' },
  { module: 'projects', label: 'My Projects', icon: 'FolderKanban', href: '/dashboard/projects' },
  { module: 'tasks', label: 'My Tasks', icon: 'CheckSquare', href: '/dashboard/tasks' },
  { module: 'payments', label: 'Finance & Invoices', icon: 'CreditCard', href: '/dashboard/payments' },
  { module: 'campaigns', label: 'Campaigns', icon: 'Megaphone', href: '/dashboard/campaigns' },
  { module: 'analytics', label: 'Reports', icon: 'BarChart3', href: '/dashboard/reports' },
];

export function hasPermission(userPermissions, moduleName, actionName) {
  if (!userPermissions) return false;
  if (userPermissions.has && userPermissions.has('*')) return true;
  if (Array.isArray(userPermissions) && userPermissions.includes('*')) return true;

  const key = `${moduleName}.${actionName}`;
  return userPermissions.has ? userPermissions.has(key) : userPermissions.includes(key);
}

export function hasModuleAccess(userPermissions, moduleName) {
  if (!userPermissions) return false;
  if (userPermissions.has && userPermissions.has('*')) return true;
  if (Array.isArray(userPermissions) && userPermissions.includes('*')) return true;

  const actions = MODULE_ACTIONS[moduleName] || [];
  return actions.some((act) => hasPermission(userPermissions, moduleName, act));
}

export function getAccessibleModules(userPermissions) {
  return MODULES.filter((moduleName) => hasModuleAccess(userPermissions, moduleName));
}

