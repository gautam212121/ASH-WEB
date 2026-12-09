const crypto = require('node:crypto');
const prisma = require('../lib/prisma');
const { getMemberPermissions, requireOwnerOrPermission } = require('../lib/auth');
const { hasPermission, PERMISSION_TREE, buildPermissionTreeFromModules } = require('../lib/permissions');

const ACTIONS = new Set([
  'view', 'create', 'edit', 'update', 'delete', 'approve', 'export',
  'assign', 'import', 'manage', 'invite'
]);
const WORK_ITEM_TYPES = new Set(['task', 'bug', 'feature_request', 'technical_requirement']);
const WORK_ITEM_STATUSES = new Set(['pending', 'in_progress', 'completed', 'blocked']);
const WORK_ITEM_PRIORITIES = new Set(['low', 'medium', 'high', 'critical']);

const moduleInclude = {
  assignments: {
    include: {
      department: { select: { id: true, name: true } },
      subDepartment: { select: { id: true, name: true } },
      designation: { select: { id: true, name: true } }
    },
    orderBy: { createdAt: 'asc' }
  }
};

function isRecord(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function normalizeText(value, maxLength) {
  return typeof value === 'string' ? value.trim().slice(0, maxLength) : '';
}

function normalizeStringList(value, maxItems = 30) {
  if (!Array.isArray(value)) return [];
  return [...new Set(value
    .filter(item => typeof item === 'string')
    .map(item => item.trim().slice(0, 120))
    .filter(Boolean))].slice(0, maxItems);
}

function normalizeActions(value) {
  if (!Array.isArray(value)) return null;
  const actions = [...new Set(value.filter(action => typeof action === 'string'))];
  if (!actions.length || actions.some(action => !ACTIONS.has(action))) return null;
  return actions;
}

function normalizeRelativePath(value, maxLength) {
  const path = normalizeText(value, maxLength);
  if (!path) return '';
  return /^\/[a-zA-Z0-9/_{}:.-]*$/.test(path) ? path : null;
}

function normalizeApiInfo(value) {
  if (!isRecord(value)) return null;
  const path = normalizeRelativePath(value.path, 200);
  if (path === null) return null;
  const method = normalizeText(value.method, 10).toUpperCase();
  if (method && !['GET', 'POST', 'PUT', 'PATCH', 'DELETE'].includes(method)) return null;
  return {
    method: method || null,
    path: path || null,
    description: normalizeText(value.description, 500) || null
  };
}

function normalizeDatabaseInfo(value) {
  if (!isRecord(value)) return null;
  return {
    tables: normalizeStringList(value.tables),
    description: normalizeText(value.description, 500) || null
  };
}

function serializeModule(module) {
  return {
    id: module.id,
    key: module.key,
    name: module.name,
    description: module.description,
    icon: module.icon,
    route: module.route,
    actions: Array.isArray(module.actions) ? module.actions : [],
    dependencies: Array.isArray(module.dependencies) ? module.dependencies : [],
    apiInfo: module.apiInfo,
    databaseInfo: module.databaseInfo,
    status: module.status,
    deletedAt: module.deletedAt?.toISOString() || null,
    createdAt: module.createdAt.toISOString(),
    updatedAt: module.updatedAt.toISOString(),
    assignments: (module.assignments || []).map(assignment => ({
      id: assignment.id,
      departmentId: assignment.departmentId,
      departmentName: assignment.department?.name || '',
      subDepartmentId: assignment.subDepartmentId,
      subDepartmentName: assignment.subDepartment?.name || '',
      designationId: assignment.designationId,
      designationName: assignment.designation?.name || ''
    }))
  };
}

async function normalizeAssignments(db, organizationId, values) {
  if (!Array.isArray(values)) return null;
  const result = [];
  const seen = new Set();
  for (const value of values) {
    if (!isRecord(value) || typeof value.departmentId !== 'string') return null;
    const department = await db.teamDepartment.findFirst({
      where: { id: value.departmentId, organizationId },
      select: { id: true }
    });
    if (!department) return null;

    const assignment = {
      departmentId: department.id,
      subDepartmentId: null,
      designationId: null
    };

    if (value.subDepartmentId) {
      const subDepartment = await db.teamSubDepartment.findFirst({
        where: {
          id: value.subDepartmentId,
          organizationId,
          departmentId: department.id
        },
        select: { id: true }
      });
      if (!subDepartment) return null;
      assignment.subDepartmentId = subDepartment.id;
    }

    if (value.designationId) {
      const designation = await db.teamDesignation.findFirst({
        where: {
          id: value.designationId,
          organizationId,
          departmentId: department.id,
          ...(assignment.subDepartmentId ? { subDepartmentId: assignment.subDepartmentId } : {})
        },
        select: { id: true }
      });
      if (!designation) return null;
      assignment.designationId = designation.id;
    }

    const key = `${assignment.departmentId}:${assignment.subDepartmentId || ''}:${assignment.designationId || ''}`;
    if (!seen.has(key)) {
      seen.add(key);
      result.push(assignment);
    }
  }
  return result;
}

async function writePermissionRecords(tx, moduleKey, actions) {
  for (const action of actions) {
    await tx.permission.upsert({
      where: { module_action: { module: moduleKey, action } },
      update: {},
      create: {
        module: moduleKey,
        action,
        description: `${action.toUpperCase()} permission for module ${moduleKey}`
      }
    });
  }
}

async function writeRevision(tx, { organizationId, moduleId, memberId, action, before, after }) {
  await tx.moduleCatalogRevision.create({
    data: { organizationId, moduleId, memberId, action, before, after }
  });
  await tx.activityLog.create({
    data: {
      organizationId,
      memberId,
      action: `module_${action}`,
      entity: 'module_catalog',
      entityId: moduleId,
      details: { moduleName: after?.name || before?.name || 'Module' }
    }
  });
}

async function moduleCatalogRoutes(app) {
  app.get('/api/modules', {
    preHandler: [app.authenticate, requireOwnerOrPermission('module_catalog_admin', 'view')]
  }, async (request, reply) => {
    const modules = await prisma.moduleCatalog.findMany({
      where: {
        organizationId: request.user.organizationId,
        deletedAt: null,
        status: { not: 'deleted' }
      },
      include: moduleInclude,
      orderBy: [{ status: 'asc' }, { name: 'asc' }]
    });
    return reply.send({ success: true, data: modules.map(serializeModule) });
  });

  app.post('/api/modules', {
    preHandler: [app.authenticate, requireOwnerOrPermission('module_catalog_admin', 'create')]
  }, async (request, reply) => {
    const body = request.body || {};
    const name = normalizeText(body.name, 100);
    const description = normalizeText(body.description, 1000);
    const actions = normalizeActions(body.actions || ['view', 'create', 'edit', 'update', 'delete', 'approve', 'export']);
    const assignments = await normalizeAssignments(prisma, request.user.organizationId, body.assignments || []);
    if (name.length < 2 || !actions || !assignments) {
      return reply.status(400).send({ success: false, error: 'Provide a module name, valid actions, and valid department assignments.' });
    }
    const permissions = request.user.isOwner ? new Set(['*']) : await getMemberPermissions(request.user.memberId);
    if (assignments.length && !hasPermission(permissions, 'module_catalog_admin', 'assign')) {
      return reply.status(403).send({ success: false, error: 'Module assignment permission is required.' });
    }

    const moduleId = crypto.randomUUID();
    const key = `custom_${moduleId.replace(/-/g, '')}`;
    const apiInfo = body.apiInfo === undefined ? null : normalizeApiInfo(body.apiInfo);
    const databaseInfo = body.databaseInfo === undefined ? null : normalizeDatabaseInfo(body.databaseInfo);
    const route = normalizeRelativePath(body.route, 160);
    if ((body.apiInfo && !apiInfo) || (body.databaseInfo && !databaseInfo) || route === null) {
      return reply.status(400).send({ success: false, error: 'Technical metadata must use the supported API and database fields.' });
    }
    const created = await prisma.$transaction(async tx => {
      const module = await tx.moduleCatalog.create({
        data: {
          id: moduleId,
          organizationId: request.user.organizationId,
          key,
          name,
          description: description || null,
          icon: normalizeText(body.icon, 32) || 'grid',
          route: route || null,
          actions,
          dependencies: normalizeStringList(body.dependencies),
          apiInfo,
          databaseInfo,
          createdById: request.user.memberId,
          assignments: { create: assignments }
        },
        include: moduleInclude
      });
      await writePermissionRecords(tx, key, actions);
      await writeRevision(tx, {
        organizationId: request.user.organizationId,
        moduleId: module.id,
        memberId: request.user.memberId,
        action: 'created',
        before: null,
        after: serializeModule(module)
      });
      return module;
    });
    return reply.status(201).send({ success: true, data: serializeModule(created) });
  });

  app.put('/api/modules/:id', {
    preHandler: [app.authenticate, requireOwnerOrPermission('module_catalog_admin', 'edit')]
  }, async (request, reply) => {
    const organizationId = request.user.organizationId;
    const existing = await prisma.moduleCatalog.findFirst({
      where: { id: request.params.id, organizationId },
      include: moduleInclude
    });
    if (!existing) return reply.status(404).send({ success: false, error: 'Module not found.' });

    const body = request.body || {};
    const changes = {};
    if (Object.prototype.hasOwnProperty.call(body, 'name')) {
      const name = normalizeText(body.name, 100);
      if (name.length < 2) return reply.status(400).send({ success: false, error: 'Module name must contain at least 2 characters.' });
      changes.name = name;
    }
    if (Object.prototype.hasOwnProperty.call(body, 'description')) changes.description = normalizeText(body.description, 1000) || null;
    if (Object.prototype.hasOwnProperty.call(body, 'icon')) changes.icon = normalizeText(body.icon, 32) || 'grid';
    if (Object.prototype.hasOwnProperty.call(body, 'route')) {
      const route = normalizeRelativePath(body.route, 160);
      if (route === null) return reply.status(400).send({ success: false, error: 'Module route must be a relative application path.' });
      changes.route = route || null;
    }
    if (Object.prototype.hasOwnProperty.call(body, 'status')) {
      if (!['active', 'inactive'].includes(body.status)) return reply.status(400).send({ success: false, error: 'Module status must be active or inactive.' });
      changes.status = body.status;
      changes.deletedAt = null;
    }
    if (Object.prototype.hasOwnProperty.call(body, 'actions')) {
      const actions = normalizeActions(body.actions);
      if (!actions) return reply.status(400).send({ success: false, error: 'Module actions are invalid.' });
      changes.actions = actions;
    }
    if (Object.prototype.hasOwnProperty.call(body, 'dependencies')) changes.dependencies = normalizeStringList(body.dependencies);
    if (Object.prototype.hasOwnProperty.call(body, 'apiInfo')) {
      changes.apiInfo = body.apiInfo === null ? null : normalizeApiInfo(body.apiInfo);
      if (body.apiInfo !== null && !changes.apiInfo) return reply.status(400).send({ success: false, error: 'API metadata is invalid.' });
    }
    if (Object.prototype.hasOwnProperty.call(body, 'databaseInfo')) {
      changes.databaseInfo = body.databaseInfo === null ? null : normalizeDatabaseInfo(body.databaseInfo);
      if (body.databaseInfo !== null && !changes.databaseInfo) return reply.status(400).send({ success: false, error: 'Database metadata is invalid.' });
    }

    let assignments;
    if (Object.prototype.hasOwnProperty.call(body, 'assignments')) {
      assignments = await normalizeAssignments(prisma, organizationId, body.assignments);
      if (!assignments) return reply.status(400).send({ success: false, error: 'Department, sub-department, or designation assignment is invalid.' });
      const permissions = request.user.isOwner ? new Set(['*']) : await getMemberPermissions(request.user.memberId);
      if (!hasPermission(permissions, 'module_catalog_admin', 'assign')) {
        return reply.status(403).send({ success: false, error: 'Module assignment permission is required.' });
      }
    }

    const updated = await prisma.$transaction(async tx => {
      if (assignments) {
        await tx.moduleAssignment.deleteMany({ where: { moduleId: existing.id } });
        changes.assignments = { create: assignments };
      }
      const module = await tx.moduleCatalog.update({
        where: { id: existing.id },
        data: changes,
        include: moduleInclude
      });
      await writePermissionRecords(tx, module.key, Array.isArray(module.actions) ? module.actions : []);
      await writeRevision(tx, {
        organizationId,
        moduleId: module.id,
        memberId: request.user.memberId,
        action: 'updated',
        before: serializeModule(existing),
        after: serializeModule(module)
      });
      return module;
    });
    return reply.send({ success: true, data: serializeModule(updated) });
  });

  app.delete('/api/modules/:id', {
    preHandler: [app.authenticate, requireOwnerOrPermission('module_catalog_admin', 'delete')]
  }, async (request, reply) => {
    const existing = await prisma.moduleCatalog.findFirst({
      where: { id: request.params.id, organizationId: request.user.organizationId },
      include: moduleInclude
    });
    if (!existing) return reply.status(404).send({ success: false, error: 'Module not found.' });
    if (existing.status === 'deleted') return reply.status(409).send({ success: false, error: 'Module is already deleted.' });

    const deleted = await prisma.$transaction(async tx => {
      const module = await tx.moduleCatalog.update({
        where: { id: existing.id },
        data: { status: 'deleted', deletedAt: new Date() },
        include: moduleInclude
      });
      await writeRevision(tx, {
        organizationId: request.user.organizationId,
        moduleId: module.id,
        memberId: request.user.memberId,
        action: 'deleted',
        before: serializeModule(existing),
        after: serializeModule(module)
      });
      return module;
    });
    return reply.send({ success: true, data: serializeModule(deleted) });
  });

  app.get('/api/developer/overview', {
    preHandler: [app.authenticate, requireOwnerOrPermission('developer_dashboard', 'view')]
  }, async (request, reply) => {
    const organizationId = request.user.organizationId;
    const [departments, designations, modules, roles, revisions, activityEvents, workItems] = await Promise.all([
      prisma.teamDepartment.findMany({
        where: { organizationId },
        include: {
          subDepartments: {
            include: { designations: { select: { id: true, name: true, departmentId: true, subDepartmentId: true } } }
          },
          designations: {
            where: { subDepartmentId: null },
            select: { id: true, name: true, departmentId: true, subDepartmentId: true }
          }
        },
        orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }]
      }),
      prisma.teamDesignation.findMany({
        where: { organizationId },
        include: { department: { select: { id: true, name: true } }, subDepartment: { select: { id: true, name: true } } },
        orderBy: { name: 'asc' }
      }),
      prisma.moduleCatalog.findMany({
        where: { organizationId },
        include: moduleInclude,
        orderBy: [{ status: 'asc' }, { name: 'asc' }]
      }),
      prisma.role.findMany({
        where: { organizationId },
        include: {
          department: { select: { id: true, name: true } },
          designation: { select: { id: true, name: true } },
          rolePermissions: { where: { granted: true }, include: { permission: true } }
        },
        orderBy: { name: 'asc' }
      }),
      prisma.moduleCatalogRevision.findMany({
        where: { organizationId },
        include: { member: { include: { user: { select: { name: true } } } }, module: { select: { name: true, key: true } } },
        orderBy: { createdAt: 'desc' },
        take: 100
      }),
      prisma.activityLog.findMany({
        where: { organizationId, entity: { in: ['module_catalog', 'developer_work_item'] } },
        include: { member: { include: { user: { select: { name: true } } } } },
        orderBy: { createdAt: 'desc' },
        take: 100
      }),
      prisma.developerWorkItem.findMany({
        where: { organizationId },
        include: {
          module: { select: { id: true, name: true, key: true } },
          createdBy: { include: { user: { select: { name: true } } } }
        },
        orderBy: [{ status: 'asc' }, { updatedAt: 'desc' }]
      })
    ]);

    const moduleRecords = modules.filter(module => module.status !== 'deleted');
    const tree = [
      ...PERMISSION_TREE,
      ...buildPermissionTreeFromModules(moduleRecords)
    ];
    const roleAssignments = roles.map(role => ({
      id: role.id,
      name: role.name,
      department: role.department?.name || null,
      designation: role.designation?.name || null,
      permissions: role.rolePermissions
        .filter(row => row.permission)
        .map(row => `${row.permission.module}.${row.permission.action}`)
    }));

    return reply.send({
      success: true,
      data: {
        departments,
        designations,
        modules: modules.map(serializeModule),
        permissionTree: tree,
        roleAssignments,
        workItems: workItems.map(item => ({
          id: item.id,
          module: item.module,
          type: item.type,
          title: item.title,
          description: item.description,
          status: item.status,
          priority: item.priority,
          creator: item.createdBy.user.name,
          createdAt: item.createdAt,
          updatedAt: item.updatedAt
        })),
        activityEvents: activityEvents.map(event => ({
          id: event.id,
          action: event.action,
          entity: event.entity,
          entityId: event.entityId,
          details: event.details,
          actor: event.member?.user?.name || 'System',
          createdAt: event.createdAt
        })),
        revisions: revisions.map(revision => ({
          id: revision.id,
          moduleName: revision.module.name,
          moduleKey: revision.module.key,
          action: revision.action,
          before: revision.before,
          after: revision.after,
          actor: revision.member?.user?.name || 'System',
          createdAt: revision.createdAt
        }))
      }
    });
  });

  app.get('/api/developer/work-items', {
    preHandler: [app.authenticate, requireOwnerOrPermission('dev_work_items', 'view')]
  }, async (request, reply) => {
    const items = await prisma.developerWorkItem.findMany({
      where: { organizationId: request.user.organizationId },
      include: { module: { select: { id: true, name: true, key: true } } },
      orderBy: [{ status: 'asc' }, { updatedAt: 'desc' }]
    });
    return reply.send({ success: true, data: items });
  });

  app.post('/api/developer/work-items', {
    preHandler: [app.authenticate, requireOwnerOrPermission('dev_work_items', 'create')]
  }, async (request, reply) => {
    const body = request.body || {};
    const type = normalizeText(body.type, 40);
    const title = normalizeText(body.title, 160);
    const description = normalizeText(body.description, 4000);
    const status = body.status || 'pending';
    const priority = body.priority || 'medium';
    if (!WORK_ITEM_TYPES.has(type) || title.length < 3 || !WORK_ITEM_STATUSES.has(status) || !WORK_ITEM_PRIORITIES.has(priority)) {
      return reply.status(400).send({ success: false, error: 'Provide a valid type, title, status, and priority.' });
    }

    const organizationId = request.user.organizationId;
    let moduleId = null;
    if (body.moduleId) {
      const module = await prisma.moduleCatalog.findFirst({
        where: { id: body.moduleId, organizationId, status: 'active', deletedAt: null },
        select: { id: true }
      });
      if (!module) return reply.status(400).send({ success: false, error: 'The linked module is not active in this organization.' });
      moduleId = module.id;
    }

    const item = await prisma.$transaction(async tx => {
      const created = await tx.developerWorkItem.create({
        data: {
          organizationId,
          moduleId,
          createdById: request.user.memberId,
          type,
          title,
          description: description || null,
          status,
          priority
        },
        include: { module: { select: { id: true, name: true, key: true } } }
      });
      await tx.activityLog.create({
        data: {
          organizationId,
          memberId: request.user.memberId,
          action: 'development_item_created',
          entity: 'developer_work_item',
          entityId: created.id,
          details: { type, title }
        }
      });
      return created;
    });
    return reply.status(201).send({ success: true, data: item });
  });

  app.patch('/api/developer/work-items/:id', {
    preHandler: [app.authenticate, requireOwnerOrPermission('dev_work_items', 'edit')]
  }, async (request, reply) => {
    const organizationId = request.user.organizationId;
    const existing = await prisma.developerWorkItem.findFirst({
      where: { id: request.params.id, organizationId },
      include: { module: { select: { id: true, name: true, key: true } } }
    });
    if (!existing) return reply.status(404).send({ success: false, error: 'Development work item not found.' });

    const body = request.body || {};
    const changes = { updatedById: request.user.memberId };
    if (Object.prototype.hasOwnProperty.call(body, 'title')) {
      const title = normalizeText(body.title, 160);
      if (title.length < 3) return reply.status(400).send({ success: false, error: 'Title must contain at least 3 characters.' });
      changes.title = title;
    }
    if (Object.prototype.hasOwnProperty.call(body, 'description')) changes.description = normalizeText(body.description, 4000) || null;
    if (Object.prototype.hasOwnProperty.call(body, 'type')) {
      if (!WORK_ITEM_TYPES.has(body.type)) return reply.status(400).send({ success: false, error: 'Work item type is invalid.' });
      changes.type = body.type;
    }
    if (Object.prototype.hasOwnProperty.call(body, 'status')) {
      if (!WORK_ITEM_STATUSES.has(body.status)) return reply.status(400).send({ success: false, error: 'Work item status is invalid.' });
      changes.status = body.status;
    }
    if (Object.prototype.hasOwnProperty.call(body, 'priority')) {
      if (!WORK_ITEM_PRIORITIES.has(body.priority)) return reply.status(400).send({ success: false, error: 'Work item priority is invalid.' });
      changes.priority = body.priority;
    }
    if (Object.prototype.hasOwnProperty.call(body, 'moduleId')) {
      if (body.moduleId === null || body.moduleId === '') {
        changes.moduleId = null;
      } else {
        const module = await prisma.moduleCatalog.findFirst({
          where: { id: body.moduleId, organizationId, status: 'active', deletedAt: null },
          select: { id: true }
        });
        if (!module) return reply.status(400).send({ success: false, error: 'The linked module is not active in this organization.' });
        changes.moduleId = module.id;
      }
    }

    const updated = await prisma.$transaction(async tx => {
      const item = await tx.developerWorkItem.update({
        where: { id: existing.id },
        data: changes,
        include: { module: { select: { id: true, name: true, key: true } } }
      });
      await tx.activityLog.create({
        data: {
          organizationId,
          memberId: request.user.memberId,
          action: 'development_item_updated',
          entity: 'developer_work_item',
          entityId: item.id,
          details: { type: item.type, title: item.title, status: item.status }
        }
      });
      return item;
    });
    return reply.send({ success: true, data: updated });
  });
}

module.exports = moduleCatalogRoutes;
