// Fallback / client mirror of backend PERMISSION_TREE so Module -> Sub-Module UI
// always renders even while backend syncs or restarts.
export const DEFAULT_PERMISSION_TREE = [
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

DEFAULT_PERMISSION_TREE.push(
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
