// Granular Enterprise RBAC: Module -> Sub-Module -> Action
// Supports both legacy module.action checks and subModule.action checks.
const MODULES = [
  'master',
  'leads',
  'lead_categories',
  'meta_connect',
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

const MODULE_LABELS = {
  master: 'Master Overview',
  leads: 'Leads',
  lead_categories: 'Lead Categories',
  meta_connect: 'Meta Connect',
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

const MODULE_ACTIONS = {
  master: ['view', 'export'],
  leads: ['view', 'create', 'edit', 'delete', 'import', 'export', 'assign'],
  lead_categories: ['view', 'create', 'edit', 'delete'],
  meta_connect: ['view', 'create', 'edit', 'delete', 'sync'],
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

// 2-Layer Hierarchical Permission Tree (Module -> Sub-Modules -> Actions)
const PERMISSION_TREE = [
  {
    id: 'master_command',
    label: 'Master Command Center',
    description: 'All-category live updates, flowcharts, analysis charts, and full business overview',
    subModules: [
      {
        id: 'master_overview',
        label: 'Master Overview & Flowcharts',
        description: 'View whole-company overview, category matrix, flowcharts, and analysis charts',
        actions: ['view', 'export'],
        specialAction: 'export',
        specialLabel: 'Export',
        uiTabs: ['master']
      }
    ]
  },
  {
    id: 'crm_leads',
    label: 'Leads & Categories',
    description: 'Customer enquiries, dynamic categories (Web Services, E-Commerce, TutorConnect), and sources',
    subModules: [
      {
        id: 'leads_list',
        label: 'Lead Directory & Details',
        description: 'View lead list, add new leads, update status, or delete leads',
        actions: ['view', 'create', 'edit', 'delete'],
        uiTabs: ['all_leads']
      },
      {
        id: 'leads_categories',
        label: 'Lead Categories & Custom Forms',
        description: 'Create and manage dynamic lead categories, subtypes, and custom form fields',
        actions: ['view', 'create', 'edit', 'delete'],
        uiTabs: ['lead_categories']
      },
      {
        id: 'leads_assign',
        label: 'All-Org Scope & Assignment',
        description: 'View all organization leads (View) & assign leads to staff (Assign)',
        actions: ['view', 'assign'],
        specialAction: 'assign',
        specialLabel: 'Assign',
        uiTabs: ['all_leads']
      },
      {
        id: 'leads_bulk',
        label: 'CSV Import & Export',
        description: 'Bulk import leads from CSV or export lead lists',
        actions: ['import', 'export'],
        specialAction: 'export',
        specialLabel: 'Export',
        uiTabs: ['all_leads']
      },
      {
        id: 'leads_sources',
        label: 'Landing Pages & Ad Forms',
        description: 'View and configure website landing forms & ad capture sources',
        actions: ['view', 'create', 'edit'],
        uiTabs: ['landing_pages']
      }
    ]
  },
  {
    id: 'crm_calls',
    label: 'Calling & Telephony',
    description: 'Outbound web dialer and team call logs',
    subModules: [
      {
        id: 'calls_dialer',
        label: 'Outbound Web Dialer',
        description: 'Open dialer and log new outbound calls',
        actions: ['view', 'create'],
        uiTabs: ['call_mgmt']
      },
      {
        id: 'calls_logs',
        label: 'Call History & Outcomes',
        description: 'Review call logs, edit notes, or remove records',
        actions: ['view', 'edit', 'delete'],
        uiTabs: ['call_mgmt']
      }
    ]
  },
  {
    id: 'crm_campaigns',
    label: 'Marketing & Outreach',
    description: 'Campaigns, WhatsApp/Email console, and automation workflows',
    subModules: [
      {
        id: 'campaigns_hub',
        label: 'Campaign Management',
        description: 'Create, pause/resume, and manage outreach campaigns',
        actions: ['view', 'create', 'edit', 'delete'],
        uiTabs: ['campaigns']
      },
      {
        id: 'meta_connections',
        label: 'Meta Connect (3+ IDs & Webhooks)',
        description: 'Configure multiple Meta IDs, Page/Form mapping, field mapping, and sync leads',
        actions: ['view', 'create', 'edit', 'delete', 'sync'],
        specialAction: 'sync',
        specialLabel: 'Sync',
        uiTabs: ['meta_connect']
      },
      {
        id: 'campaigns_messaging',
        label: 'WhatsApp & Email Console',
        description: 'Send direct WhatsApp & Email follow-ups to leads',
        actions: ['view', 'create'],
        uiTabs: ['whatsapp_email']
      },
      {
        id: 'campaigns_automation',
        label: 'Automation Workflows',
        description: 'View and toggle automated lead assignment & alert rules',
        actions: ['view', 'edit'],
        uiTabs: ['automation']
      }
    ]
  },
  {
    id: 'crm_operations',
    label: 'Tasks, Projects & Analytics',
    description: 'Follow-ups, engineering projects, and performance reports',
    subModules: [
      {
        id: 'tasks_board',
        label: 'Follow-ups & Tasks',
        description: 'View, create, complete, delete, and assign team tasks',
        actions: ['view', 'create', 'edit', 'delete', 'assign'],
        specialAction: 'assign',
        specialLabel: 'Assign',
        uiTabs: ['followups_tasks']
      },
      {
        id: 'projects_mgmt',
        label: 'Projects & Delivery',
        description: 'Access client website/software projects and milestones',
        actions: ['view', 'create', 'edit', 'delete', 'assign'],
        specialAction: 'assign',
        specialLabel: 'Assign',
        uiTabs: []
      },
      {
        id: 'analytics_reports',
        label: 'Analytics & Reports',
        description: 'View conversion funnels and export performance reports',
        actions: ['view', 'export'],
        specialAction: 'export',
        specialLabel: 'Export',
        uiTabs: ['analytics']
      }
    ]
  },
  {
    id: 'finance_accounts',
    label: 'Payments & Finance',
    description: 'Invoices, receipts, approvals, and GST exports (Junior vs Senior Accountant)',
    subModules: [
      {
        id: 'payments_records',
        label: 'Payments & Invoices',
        description: 'View payment entries, record receipts, and edit drafts',
        actions: ['view', 'create', 'edit'],
        uiTabs: []
      },
      {
        id: 'payments_approval',
        label: 'Payment Approvals & Refunds',
        description: 'Approve payouts/invoices and delete financial entries',
        actions: ['delete', 'approve'],
        specialAction: 'approve',
        specialLabel: 'Approve',
        uiTabs: []
      },
      {
        id: 'payments_export',
        label: 'Tax & Financial Exports',
        description: 'Export GST and revenue reports',
        actions: ['export'],
        specialAction: 'export',
        specialLabel: 'Export',
        uiTabs: []
      }
    ]
  },
  {
    id: 'admin_console',
    label: 'Admin Console Access',
    description: 'Control who can enter the Admin Console and which admin tools they can operate',
    subModules: [
      {
        id: 'admin_access',
        label: 'Enter Admin Console (/admin)',
        description: 'Allows opening the Admin Console portal instead of team-only dashboard',
        actions: ['view'],
        uiTabs: []
      },
      {
        id: 'admin_team',
        label: 'Team Directory & Member Creation',
        description: 'View staff list, add new employees, edit or deactivate members',
        actions: ['view', 'create', 'edit', 'delete', 'invite'],
        specialAction: 'invite',
        specialLabel: 'Invite',
        uiTabs: ['team', 'departments']
      },
      {
        id: 'employee_records',
        label: 'Employee Records & Salary',
        description: 'View, create, edit, and manage employee profiles, salary details, and account status',
        actions: ['view', 'create', 'edit', 'delete'],
        uiTabs: ['employee_records']
      },
      {
        id: 'admin_roles',
        label: 'Roles, Sub-Modules & Overrides',
        description: 'Manage custom roles, sub-module permissions, and employee overrides',
        actions: ['view', 'create', 'edit', 'delete', 'assign'],
        specialAction: 'assign',
        specialLabel: 'Assign',
        uiTabs: ['roles_permissions', 'departments']
      },
      {
        id: 'admin_website',
        label: 'Website Content & Media CMS',
        description: 'Upload images and update live website hero & portfolio content',
        actions: ['view', 'edit'],
        uiTabs: ['website_content']
      },
      {
        id: 'admin_integrations',
        label: 'API Keys & Webhooks',
        description: 'View and configure external telephony, WhatsApp, and webhook APIs',
        actions: ['view', 'manage'],
        specialAction: 'manage',
        specialLabel: 'Manage',
        uiTabs: ['integrations']
      },
      {
        id: 'admin_audit',
        label: 'System Activity & Audit Logs',
        description: 'Inspect organization audit trail and export CSV logs',
        actions: ['view', 'export'],
        specialAction: 'export',
        specialLabel: 'Export',
        uiTabs: ['activity_logs']
      },
      {
        id: 'admin_settings',
        label: 'Organization & Security Settings',
        description: 'View and update company legal profile, GSTIN, and security defaults',
        actions: ['view', 'edit'],
        uiTabs: ['settings']
      }
    ]
  }
];

PERMISSION_TREE.push(
  {
    id: 'system_configuration',
    label: 'System Configuration & Developer Tools',
    description: 'Manage the module catalog or inspect organization technical structure',
    subModules: [
      {
        id: 'developer_dashboard',
        label: 'All-Department System Inventory',
        description: 'View module metadata, organization structure, permission assignments, and technical activity',
        actions: ['view'],
        uiTabs: ['developer_dashboard']
      },
      {
        id: 'module_catalog_admin',
        label: 'Dynamic Module Catalog',
        description: 'Create, update, assign, activate, deactivate, and delete module definitions',
        actions: ['view', 'create', 'edit', 'delete', 'assign'],
        specialAction: 'assign',
        specialLabel: 'Assign',
        uiTabs: ['module_catalog']
      },
      {
        id: 'dev_work_items',
        label: 'Development Work Queue',
        description: 'Track development tasks, bugs, feature requests, and technical requirements',
        actions: ['view', 'create', 'edit'],
        uiTabs: ['developer_dashboard']
      }
    ]
  }
);

// Map between legacy module.action keys and new granular subModule.action keys
const LEGACY_TO_SUBMODULES = {
  'master.view': ['master_overview.view'],
  'master.export': ['master_overview.export'],

  'leads.view': ['leads_list.view', 'leads_assign.view', 'leads_sources.view'],
  'leads.create': ['leads_list.create', 'leads_sources.create'],
  'leads.edit': ['leads_list.edit', 'leads_sources.edit'],
  'leads.delete': ['leads_list.delete'],
  'leads.import': ['leads_bulk.import'],
  'leads.export': ['leads_bulk.export'],
  'leads.assign': ['leads_assign.assign'],

  'lead_categories.view': ['leads_categories.view'],
  'lead_categories.create': ['leads_categories.create'],
  'lead_categories.edit': ['leads_categories.edit'],
  'lead_categories.delete': ['leads_categories.delete'],

  'meta_connect.view': ['meta_connections.view'],
  'meta_connect.create': ['meta_connections.create'],
  'meta_connect.edit': ['meta_connections.edit'],
  'meta_connect.delete': ['meta_connections.delete'],
  'meta_connect.sync': ['meta_connections.sync'],

  'calls.view': ['calls_dialer.view', 'calls_logs.view'],
  'calls.create': ['calls_dialer.create'],
  'calls.edit': ['calls_logs.edit'],
  'calls.delete': ['calls_logs.delete'],

  'campaigns.view': ['campaigns_hub.view', 'campaigns_messaging.view', 'campaigns_automation.view'],
  'campaigns.create': ['campaigns_hub.create', 'campaigns_messaging.create'],
  'campaigns.edit': ['campaigns_hub.edit', 'campaigns_automation.edit'],
  'campaigns.delete': ['campaigns_hub.delete'],

  'tasks.view': ['tasks_board.view'],
  'tasks.create': ['tasks_board.create'],
  'tasks.edit': ['tasks_board.edit'],
  'tasks.delete': ['tasks_board.delete'],
  'tasks.assign': ['tasks_board.assign'],

  'projects.view': ['projects_mgmt.view'],
  'projects.create': ['projects_mgmt.create'],
  'projects.edit': ['projects_mgmt.edit'],
  'projects.delete': ['projects_mgmt.delete'],
  'projects.assign': ['projects_mgmt.assign'],

  'analytics.view': ['analytics_reports.view'],
  'analytics.export': ['analytics_reports.export'],

  'payments.view': ['payments_records.view'],
  'payments.create': ['payments_records.create'],
  'payments.edit': ['payments_records.edit'],
  'payments.delete': ['payments_approval.delete'],
  'payments.approve': ['payments_approval.approve'],
  'payments.export': ['payments_export.export'],

  'team.view': ['admin_team.view'],
  'team.create': ['admin_team.create'],
  'team.edit': ['admin_team.edit'],
  'team.delete': ['admin_team.delete'],
  'team.invite': ['admin_team.invite'],

  'roles.view': ['admin_roles.view'],
  'roles.create': ['admin_roles.create'],
  'roles.edit': ['admin_roles.edit'],
  'roles.delete': ['admin_roles.delete'],
  'roles.assign': ['admin_roles.assign'],

  'integrations.view': ['admin_integrations.view'],
  'integrations.manage': ['admin_integrations.manage'],

  'activity_logs.view': ['admin_audit.view'],
  'activity_logs.export': ['admin_audit.export'],

  'settings.view': ['admin_settings.view'],
  'settings.edit': ['admin_settings.edit'],
};

const SUBMODULE_TO_LEGACY = {};
for (const [legacyKey, subKeys] of Object.entries(LEGACY_TO_SUBMODULES)) {
  for (const subKey of subKeys) {
    if (!SUBMODULE_TO_LEGACY[subKey]) SUBMODULE_TO_LEGACY[subKey] = [];
    SUBMODULE_TO_LEGACY[subKey].push(legacyKey);
  }
}

function buildPermissionTreeFromModules(moduleRecords = []) {
  const departmentGroups = new Map();
  const unassignedModules = [];

  for (const moduleRecord of moduleRecords) {
    const assignments = moduleRecord.assignments || [];
    if (assignments.length === 0) {
      unassignedModules.push(moduleRecord);
      continue;
    }

    for (const assignment of assignments) {
      const department = assignment.department;
      if (!department) continue;

      if (!departmentGroups.has(department.id)) {
        departmentGroups.set(department.id, {
          id: `catalog_department_${department.id}`,
          label: `${department.name} Modules`,
          description: `Database-managed modules assigned to ${department.name}`,
          departmentId: department.id,
          subModules: []
        });
      }

      const group = departmentGroups.get(department.id);
      let subModule = group.subModules.find(item => item.id === moduleRecord.key);
      if (!subModule) {
        subModule = {
          id: moduleRecord.key,
          label: moduleRecord.name,
          description: moduleRecord.description || `Access controls for ${moduleRecord.name}`,
          actions: Array.isArray(moduleRecord.actions) && moduleRecord.actions.length
            ? moduleRecord.actions
            : ['view'],
          specialAction: moduleRecord.specialAction || undefined,
          specialLabel: moduleRecord.specialLabel || undefined,
          uiTabs: [`module_${moduleRecord.id}`],
          moduleId: moduleRecord.id,
          moduleStatus: moduleRecord.status,
          moduleAssignments: []
        };
        group.subModules.push(subModule);
      }
      subModule.moduleAssignments.push({
        departmentId: assignment.departmentId,
        subDepartmentId: assignment.subDepartmentId,
        designationId: assignment.designationId
      });
    }
  }

  const groups = Array.from(departmentGroups.values());
  if (unassignedModules.length) {
    groups.push({
      id: 'catalog_unassigned',
      label: 'Unassigned Modules',
      description: 'Modules not yet assigned to a department',
      subModules: unassignedModules.map(moduleRecord => ({
        id: moduleRecord.key,
        label: moduleRecord.name,
        description: moduleRecord.description || `Access controls for ${moduleRecord.name}`,
        actions: Array.isArray(moduleRecord.actions) && moduleRecord.actions.length
          ? moduleRecord.actions
          : ['view'],
        uiTabs: [`module_${moduleRecord.id}`],
        moduleId: moduleRecord.id,
        moduleStatus: moduleRecord.status,
        moduleAssignments: []
      }))
    });
  }
  return groups;
}

function getAllValidSubModulePermissionKeys(permissionTree = PERMISSION_TREE) {
  const keys = new Set();
  for (const mod of permissionTree) {
    for (const sub of mod.subModules) {
      for (const act of sub.actions) {
        keys.add(`${sub.id}.${act}`);
      }
    }
  }
  return keys;
}

// Check if a permissions Set has a specific permission (works for both legacy and sub-module keys)
function hasPermission(userPermissions, moduleName, actionName) {
  if (userPermissions.has('*')) return true; // Owner wildcard
  const directKey = `${moduleName}.${actionName}`;
  if (userPermissions.has(directKey)) return true;

  // Check if any sub-module key satisfies the legacy check
  const subKeys = LEGACY_TO_SUBMODULES[directKey];
  if (subKeys && subKeys.some((k) => userPermissions.has(k))) {
    return true;
  }

  // Check if a legacy key satisfies the sub-module check
  const legacyKeys = SUBMODULE_TO_LEGACY[directKey];
  if (legacyKeys && legacyKeys.some((k) => userPermissions.has(k))) {
    return true;
  }

  return false;
}

// Check if a member has access to any action in the module
function hasModuleAccess(userPermissions, moduleName) {
  if (userPermissions.has('*')) return true;
  const actions = MODULE_ACTIONS[moduleName] || [];
  return actions.some((act) => hasPermission(userPermissions, moduleName, act));
}

// Expand a list of DB permissions (which may contain legacy keys or sub-module keys) into explicit sub-module keys
function expandToSubModulePermissions(permList, permissionTree = PERMISSION_TREE) {
  const result = new Set();
  const validSubKeys = getAllValidSubModulePermissionKeys(permissionTree);
  for (const key of permList) {
    if (validSubKeys.has(key)) {
      result.add(key);
    } else if (LEGACY_TO_SUBMODULES[key]) {
      for (const subKey of LEGACY_TO_SUBMODULES[key]) {
        result.add(subKey);
      }
    } else if (/^custom_[a-f0-9]{32}\.(view|create|edit|update|delete|approve|export|assign|import|manage|invite)$/.test(key)) {
      result.add(key);
    }
  }
  return Array.from(result);
}

// Derive UI sidebar tab IDs from granted permissions
function deriveUiModulesFromPermissions(permList, permissionTree = PERMISSION_TREE) {
  const permSet = new Set(permList);
  if (permSet.has('*')) {
    return [
      'master', 'dashboard', 'all_leads', 'lead_categories', 'meta_connect',
      'campaigns', 'landing_pages', 'website_content', 'analytics', 'team',
      'employee_records', 'departments', 'followups_tasks', 'call_mgmt',
      'whatsapp_email', 'automation', 'integrations', 'roles_permissions',
      'module_catalog', 'developer_dashboard', 'activity_logs', 'settings', 'admin_access'
    ];
  }

  const tabs = new Set(['dashboard']);
  for (const mod of permissionTree) {
    for (const sub of mod.subModules) {
      const hasAny = sub.actions.some((act) => hasPermission(permSet, sub.id, act));
      if (hasAny) {
        for (const tab of sub.uiTabs || []) {
          tabs.add(tab);
        }
        if (sub.id === 'admin_access') {
          tabs.add('admin_access');
        }
      }
    }
  }
  return Array.from(tabs);
}

module.exports = {
  MODULES,
  MODULE_LABELS,
  MODULE_ACTIONS,
  PERMISSION_TREE,
  buildPermissionTreeFromModules,
  LEGACY_TO_SUBMODULES,
  SUBMODULE_TO_LEGACY,
  getAllValidSubModulePermissionKeys,
  hasPermission,
  hasModuleAccess,
  expandToSubModulePermissions,
  deriveUiModulesFromPermissions
};
