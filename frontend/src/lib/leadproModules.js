// ============================================================
// CRM & ADMIN CONSOLE MENU ITEMS
// ============================================================

export const LEADPRO_MENU_ITEMS = [
  { id: 'master', name: 'Master Overview', icon: 'master' },
  { id: 'dashboard', name: 'Dashboard', icon: 'dashboard' },
  { id: 'all_leads', name: 'All Leads', icon: 'leads' },
  { id: 'lead_categories', name: 'Lead Categories', icon: 'categories' },

  // Category separator
  { id: 'cat_lead_sources', isCategory: true, name: 'Meta & Lead Sources' },

  { id: 'meta_connect', name: 'Meta Connect (3+ IDs)', icon: 'meta' },
  { id: 'campaigns', name: 'Campaign Management', icon: 'campaigns' },
  { id: 'landing_pages', name: 'Landing Pages & Forms', icon: 'landing' },
  { id: 'website_content', name: 'Website Content & Images', icon: 'settings' },
  { id: 'analytics', name: 'Analytics & Reports', icon: 'analytics' },
  { id: 'team', name: 'Team & Employees', icon: 'team' },
  { id: 'employee_records', name: 'Employee Records', icon: 'team' },
  { id: 'departments', name: 'Department Master', icon: 'departments' },
  { id: 'followups_tasks', name: 'Follow-ups & Tasks', icon: 'tasks' },
  { id: 'call_mgmt', name: 'Call Management', icon: 'calls' },
  { id: 'whatsapp_email', name: 'WhatsApp & Email', icon: 'chat' },
  { id: 'automation', name: 'Automation', icon: 'automation' },
  { id: 'integrations', name: 'API & Integrations', icon: 'integrations' },
  { id: 'roles_permissions', name: 'Roles & Permissions', icon: 'roles' },
  { id: 'module_catalog', name: 'Module Catalog', icon: 'grid' },
  { id: 'developer_dashboard', name: 'Developer Dashboard', icon: 'analytics' },
  { id: 'activity_logs', name: 'Activity Logs', icon: 'activity_logs' },
  { id: 'settings', name: 'Settings', icon: 'settings' }
];

// Helper to map backend RBAC module names to UI menu item IDs
const BACKEND_TO_UI_MAP = {
  master: ['master'],
  leads: ['all_leads', 'landing_pages'],
  lead_categories: ['lead_categories'],
  meta_connect: ['meta_connect'],
  campaigns: ['campaigns'],
  analytics: ['analytics'],
  team: ['team', 'departments'],
  tasks: ['followups_tasks'],
  calls: ['call_mgmt'],
  integrations: ['integrations'],
  roles: ['roles_permissions', 'departments'],
  activity_logs: ['activity_logs'],
  settings: ['settings']
};

const MENU_ICONS_BY_TAB = Object.fromEntries(
  LEADPRO_MENU_ITEMS.filter(item => !item.isCategory).map(item => [item.id, item.icon])
);

const MENU_LABELS_BY_TAB = {
  departments: 'Department Master'
};

function getLegacyMenuItems(user, permittedIds, dynamicModules) {
  if (!user) return [];
  const coreNames = new Set(
    LEADPRO_MENU_ITEMS.filter(item => !item.isCategory).map(item => item.name.trim().toLowerCase())
  );
  const seenDynamicNames = new Set();
  const dynamicMenuItems = dynamicModules
    .filter(module => {
      const key = String(module?.key || '');
      const hasRoute = Boolean(module?.route && String(module.route).trim());
      if (key.startsWith('seed_') && !hasRoute) return false;
      const normName = String(module?.name || '').trim().toLowerCase();
      if (!normName || coreNames.has(normName) || seenDynamicNames.has(normName)) return false;
      seenDynamicNames.add(normName);
      return true;
    })
    .map(module => ({
      id: `module_${module.id}`,
      name: module.name,
      icon: module.icon || 'grid',
      isDynamicModule: true,
      module
    }));
  const menuItems = [...LEADPRO_MENU_ITEMS, ...dynamicMenuItems];
  if (user.isOwner) {
    return menuItems;
  }

  const expandedIds = new Set(permittedIds);
  for (const mod of permittedIds) {
    const mapped = BACKEND_TO_UI_MAP[mod];
    if (mapped) {
      for (const id of mapped) expandedIds.add(id);
    }
  }

  const allowedItems = menuItems.filter(item =>
    !item.isCategory && (item.id === 'dashboard' || expandedIds.has(item.id))
  );
  const allowedIds = new Set(allowedItems.map(item => item.id));

  return menuItems.filter(item => {
    if (!item.isCategory) return allowedIds.has(item.id);
    return allowedIds.has('landing_pages');
  });
}

export function getPermittedMenuItems(
  user,
  permittedIds = [],
  dynamicModules = [],
  permissionTree = [],
  permissions = []
) {
  if (!user) return [];
  if (!Array.isArray(permissionTree) || permissionTree.length === 0) {
    return getLegacyMenuItems(user, permittedIds, dynamicModules);
  }

  const permissionSet = permissions instanceof Set ? permissions : new Set(permissions);
  const isOwner = user.isOwner || permissionSet.has('*');
  const hasMasterAccess = isOwner || permissionSet.has('master.view') || permissionSet.has('master_overview.view');
  const menuItems = [
    ...(hasMasterAccess ? [{ id: 'master', name: 'Master Overview', icon: 'master' }] : []),
    { id: 'dashboard', name: 'Dashboard', icon: 'dashboard' }
  ];
  const seenCatalogModuleIds = new Set();

  for (const group of permissionTree) {
    if (group.id === 'master_command') continue;
    const subItems = [];
    const seenGroupTabs = new Set();

    for (const subModule of group.subModules || []) {
      const hasGrant = isOwner || (subModule.actions || []).some(action =>
        permissionSet.has(`${subModule.id}.${action}`)
      );
      if (!hasGrant) continue;

      if (subModule.moduleId && seenCatalogModuleIds.has(subModule.moduleId)) continue;
      if (subModule.moduleId) seenCatalogModuleIds.add(subModule.moduleId);

      const tabs = Array.isArray(subModule.uiTabs) ? subModule.uiTabs : [];
      const moduleTabs = tabs.length ? tabs : [`permission_${subModule.id}`];

      moduleTabs.forEach((tab, index) => {
        if (seenGroupTabs.has(tab)) return;
        seenGroupTabs.add(tab);
        subItems.push({
          id: `permission_${group.id}_${subModule.id}_${tab}`,
          name: index === 0 ? subModule.label : MENU_LABELS_BY_TAB[tab] || subModule.label,
          icon: MENU_ICONS_BY_TAB[tab] || (subModule.moduleId ? 'grid' : 'dashboard'),
          targetTab: tab,
          isSubModule: true,
          subModule,
          permissionGroupId: group.id
        });
      });
    }

    if (subItems.length) {
      menuItems.push({
        id: `permission_group_${group.id}`,
        name: group.label,
        icon: 'grid',
        isCategory: true,
        children: subItems
      });
    }
  }

  return menuItems;
}
