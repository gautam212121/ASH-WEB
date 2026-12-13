const prisma = require('../lib/prisma');
const { getMemberPermissions } = require('../lib/auth');
const {
  MODULES,
  MODULE_LABELS,
  MODULE_ACTIONS,
  hasPermission,
  expandToSubModulePermissions,
  deriveUiModulesFromPermissions
} = require('../lib/permissions');
const { getOrganizationPermissionTree } = require('../lib/modulePermissions');

const CORE_MENU_NAMES = new Set([
  'master',
  'master overview & flowcharts',
  'dashboard',
  'all leads',
  'lead categories',
  'meta connect',
  'campaign management',
  'landing pages & forms',
  'website content & images',
  'analytics & reports',
  'team management',
  'employee records',
  'department master',
  'follow-ups & tasks',
  'call management',
  'whatsapp & email',
  'automation',
  'api & integrations',
  'roles & permissions',
  'module catalog',
  'developer dashboard',
  'activity logs',
  'settings'
]);

function isSidebarConfigurableModule(module) {
  const key = String(module?.key || '');
  const hasRoute = Boolean(module?.route && String(module.route).trim());
  if (key.startsWith('seed_') && !hasRoute) return false;
  const normalizedName = String(module?.name || '').trim().toLowerCase();
  return Boolean(normalizedName) && !CORE_MENU_NAMES.has(normalizedName);
}

function deduplicateSidebarModules(items) {
  const seenNames = new Set();
  return items.filter(item => {
    const norm = String(item?.name || '').trim().toLowerCase();
    if (!norm || seenNames.has(norm)) return false;
    seenNames.add(norm);
    return true;
  });
}

function filterPermissionTreeForMember(tree, role, permissions) {
  return tree
    .filter(group => group.id !== 'catalog_unassigned')
    .filter(group => !group.departmentId || group.departmentId === role?.departmentId)
    .map(group => ({
      ...group,
      subModules: group.subModules.filter(subModule => {
        const hasGrant = (subModule.actions || []).some(action =>
          hasPermission(permissions, subModule.id, action)
        );
        if (!hasGrant) return false;
        if (!group.departmentId) return true;
        return (subModule.moduleAssignments || []).some(assignment =>
          assignment.departmentId === role?.departmentId &&
          (!assignment.subDepartmentId || assignment.subDepartmentId === role?.designation?.subDepartmentId) &&
          (!assignment.designationId || assignment.designationId === role?.designationId)
        );
      })
    }))
    .filter(group => group.subModules.length > 0);
}

const FALLBACK_ROLE_PERMISSIONS = {
  'mem-lm-01': [
    'leads.view', 'leads.create', 'leads.edit', 'leads.import', 'leads.export', 'leads.assign',
    'calls.view', 'tasks.view', 'tasks.create', 'tasks.edit', 'analytics.view'
  ],
  'mem-caller-01': [
    'calls.view', 'calls.create', 'calls.edit',
    'leads.view', 'tasks.view'
  ],
  'mem-dev-01': ['developer_dashboard.view'],
  'mem-pm-01': [
    'projects.view', 'projects.create', 'projects.edit', 'projects.assign',
    'tasks.view', 'tasks.create', 'tasks.edit', 'tasks.assign',
    'analytics.view'
  ],
  'mem-acc-01': [
    'payments.view', 'payments.create', 'payments.edit', 'payments.approve', 'payments.export',
    'analytics.view'
  ]
};

async function permissionRoutes(app) {
  // 1. Get hierarchical Module -> Sub-Module -> Action permission tree
  app.get('/api/permissions/tree', {
    preHandler: [app.authenticate]
  }, async (request, reply) => {
    const tree = await getOrganizationPermissionTree(request.user.organizationId);
    return reply.send({
      success: true,
      tree
    });
  });

  // 2. Get logged-in user's permissions
  app.get('/api/permissions/me', {
    preHandler: [app.authenticate]
  }, async (request, reply) => {
    try {
      const user = request.user;
      const permissionTree = await getOrganizationPermissionTree(user.organizationId);
      const moduleRecords = await prisma.moduleCatalog.findMany({
        where: { organizationId: user.organizationId, status: 'active', deletedAt: null },
        include: {
          assignments: {
            include: { department: { select: { id: true, name: true } } }
          }
        },
        orderBy: { name: 'asc' }
      });

      if (user.isOwner) {
        const sidebarDynamicModules = deduplicateSidebarModules(
          moduleRecords
            .filter(isSidebarConfigurableModule)
            .map(module => ({
              id: module.id,
              key: module.key,
              name: module.name,
              description: module.description,
              icon: module.icon,
              route: module.route,
              departmentName: module.assignments[0]?.department?.name || 'Unassigned',
              grantedActions: module.actions
            }))
        );
        return reply.send({
          permissions: ['*'],
          subModulePermissions: ['*'],
          isOwner: true,
          permissionTree,
          modules: [
            ...deriveUiModulesFromPermissions(['*']),
            ...sidebarDynamicModules.map(module => `module_${module.id}`)
          ],
          dynamicModules: sidebarDynamicModules
        });
      }

      let permArray = [];

      try {
        const permissions = await getMemberPermissions(user.memberId);
        permArray = Array.from(permissions);
      } catch (err) {
        console.warn('Using fallback permissions for member:', user.memberId);
      }

      if (
        permArray.length === 0 &&
        process.env.DEMO_MODE === 'true' &&
        process.env.NODE_ENV !== 'production' &&
        FALLBACK_ROLE_PERMISSIONS[user.memberId]
      ) {
        permArray = FALLBACK_ROLE_PERMISSIONS[user.memberId];
      }

      const subModulePerms = expandToSubModulePermissions(permArray, permissionTree);
      const allEffective = Array.from(new Set([...permArray, ...subModulePerms]));
      const userAccessibleModules = deriveUiModulesFromPermissions(allEffective, permissionTree);
      const effectivePermissionSet = new Set(allEffective);
      const member = await prisma.organizationMember.findFirst({
        where: { id: user.memberId, organizationId: user.organizationId },
        include: { role: { include: { designation: true } } }
      });
      const role = member?.role;
      const visiblePermissionTree = filterPermissionTreeForMember(permissionTree, role, effectivePermissionSet);
      const dynamicModules = deduplicateSidebarModules(
        moduleRecords
          .filter(isSidebarConfigurableModule)
          .filter(module => module.assignments.some(assignment =>
            assignment.departmentId === role?.departmentId &&
            (!assignment.subDepartmentId || assignment.subDepartmentId === role?.designation?.subDepartmentId) &&
            (!assignment.designationId || assignment.designationId === role?.designationId)
          ))
          .map(module => ({
            module,
            grantedActions: module.actions.filter(action => hasPermission(effectivePermissionSet, module.key, action))
          }))
          .filter(({ grantedActions }) => grantedActions.length > 0)
          .map(({ module, grantedActions }) => ({
            id: module.id,
            key: module.key,
            name: module.name,
            description: module.description,
            icon: module.icon,
            route: module.route,
            grantedActions,
            departmentName: module.assignments.find(assignment => assignment.departmentId === role?.departmentId)?.department?.name || ''
          }))
      );

      return reply.send({
        permissions: allEffective,
        subModulePermissions: subModulePerms,
        isOwner: false,
        permissionTree: visiblePermissionTree,
        modules: [...userAccessibleModules, ...dynamicModules.map(module => `module_${module.id}`)],
        dynamicModules
      });
    } catch (error) {
      console.error('Fetch my permissions error:', error);
      return reply.status(500).send({ error: 'Failed to fetch permissions' });
    }
  });

  // 3. Get master list of all modules and permissions
  app.get('/api/permissions/matrix', {
    preHandler: [app.authenticate]
  }, async (request, reply) => {
    try {
      const user = request.user;
      if (!user.isOwner) {
        const perms = await getMemberPermissions(user.memberId);
        if (!perms.has('admin_roles.view') && !perms.has('roles.view')) {
          return reply.status(403).send({ error: 'Forbidden: Role permission view access required' });
        }
      }

      let dbPermissions = [];
      try {
        dbPermissions = await prisma.permission.findMany({
          orderBy: [{ module: 'asc' }, { action: 'asc' }]
        });
      } catch (e) {
        console.warn('Prisma permissions query fallback:', e.message);
      }

      const permissionTree = await getOrganizationPermissionTree(user.organizationId);
      return reply.send({
        modules: MODULES,
        labels: MODULE_LABELS,
        actions: MODULE_ACTIONS,
        tree: permissionTree,
        permissions: dbPermissions
      });
    } catch (error) {
      console.error('Fetch permissions matrix error:', error);
      return reply.status(500).send({ error: 'Failed to fetch permissions matrix' });
    }
  });
}

module.exports = permissionRoutes;
