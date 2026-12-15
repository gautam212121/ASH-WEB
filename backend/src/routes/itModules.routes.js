const dns = require('node:dns').promises;
const net = require('node:net');
const prisma = require('../lib/prisma');
const { getMemberPermissions } = require('../lib/auth');
const { hasPermission } = require('../lib/permissions');

const PROJECT_STATUSES = new Set(['planning', 'in_progress', 'on_hold', 'completed', 'cancelled']);
const TASK_STATUSES = new Set(['pending', 'in_progress', 'completed', 'blocked']);
const ITEM_STATUSES = new Set(['pending', 'in_progress', 'completed', 'blocked']);
const PRIORITIES = new Set(['low', 'medium', 'high', 'critical']);

const ALLOWED_IT_ITEM_TYPES = new Set([
  'task',
  'bug',
  'feature_request',
  'technical_requirement',
  'sprint',
  'issue',
  'github_repo',
  'code_review',
  'pull_request',
  'api_doc',
  'database_change',
  'deployment',
  'server_monitor',
  'website_item',
  'maintenance',
  'tech_doc',
  'version_control',
  'dev_report',
  'qa_test',
  'release',
  'tech_support'
]);

const STATIC_IT_MODULE_KEYS = new Set([
  'seed_it_it_dashboard',
  'seed_it_project_management',
  'seed_it_project_assignment',
  'seed_it_project_requirements',
  'seed_it_task_management',
  'seed_it_sprint_management',
  'seed_it_bug_tracking',
  'seed_it_issue_management',
  'seed_it_github_repository_management',
  'seed_it_code_review',
  'seed_it_pull_request_tracking',
  'seed_it_api_documentation',
  'seed_it_database_management',
  'seed_it_deployment_management',
  'seed_it_server_monitoring',
  'seed_it_website_management',
  'seed_it_software_maintenance',
  'seed_it_technical_documentation',
  'seed_it_version_control',
  'seed_it_development_reports',
  'seed_it_developer_performance',
  'seed_it_testing_qa_management',
  'seed_it_release_management',
  'seed_it_technical_support'
]);

function cleanText(val, maxLen = 200) {
  return typeof val === 'string' ? val.trim().slice(0, maxLen) : '';
}

function isPrivateIpAddress(ip) {
  if (!net.isIP(ip)) return true;
  if (ip === '127.0.0.1' || ip === '::1' || ip === '0.0.0.0') return true;
  if (ip.startsWith('10.') || ip.startsWith('192.168.') || ip.startsWith('169.254.')) return true;
  if (/^172\.(1[6-9]|2\d|3[01])\./.test(ip)) return true;
  if (ip.toLowerCase().startsWith('fc') || ip.toLowerCase().startsWith('fd') || ip.toLowerCase().startsWith('fe80:')) return true;
  return false;
}

async function assertPublicHttpUrl(rawUrl) {
  let parsed;
  try {
    parsed = new URL(rawUrl);
  } catch {
    return { ok: false, error: 'Invalid URL format' };
  }
  if (!['http:', 'https:'].includes(parsed.protocol)) {
    return { ok: false, error: 'Only http:// and https:// URLs are allowed' };
  }
  const hostname = parsed.hostname.toLowerCase();
  if (hostname === 'localhost' || hostname.endsWith('.local') || hostname.endsWith('.internal')) {
    return { ok: false, error: 'Local/internal hostnames are not permitted' };
  }
  if (net.isIP(hostname)) {
    if (isPrivateIpAddress(hostname)) {
      return { ok: false, error: 'Private IP addresses are not permitted' };
    }
    return { ok: true, url: parsed.toString() };
  }
  try {
    const resolved = await dns.lookup(hostname);
    if (isPrivateIpAddress(resolved.address)) {
      return { ok: false, error: 'Resolved host IP is private and not permitted' };
    }
  } catch {
    return { ok: false, error: `Could not resolve hostname "${hostname}"` };
  }
  return { ok: true, url: parsed.toString() };
}

async function getOrganizationItModuleKeys(organizationId) {
  const keys = new Set(STATIC_IT_MODULE_KEYS);
  const catalogItems = await prisma.moduleCatalog.findMany({
    where: {
      organizationId,
      status: 'active',
      deletedAt: null,
      OR: [
        { key: { startsWith: 'seed_it_' } },
        {
          assignments: {
            some: {
              department: { name: 'IT' }
            }
          }
        }
      ]
    },
    select: { key: true }
  });
  for (const item of catalogItems) keys.add(item.key);
  return keys;
}

function hasActionOnKey(permissions, moduleKey, action) {
  if (hasPermission(permissions, moduleKey, action)) return true;
  if (action === 'edit' && hasPermission(permissions, moduleKey, 'update')) return true;
  return false;
}

function requireItPermission(action, fallbackPairs = []) {
  return async (request, reply) => {
    if (!request.user) {
      return reply.status(401).send({ success: false, error: 'Unauthorized' });
    }
    if (request.user.isOwner) return;

    const permissions = await getMemberPermissions(request.user.memberId);
    if (permissions.has('*')) return;

    for (const [mod, act] of fallbackPairs) {
      if (hasActionOnKey(permissions, mod, act)) return;
    }

    const validItKeys = await getOrganizationItModuleKeys(request.user.organizationId);
    const requestedModuleKey = cleanText(
      request.headers['x-it-module-key'] || request.query?.moduleKey || request.body?.moduleKey,
      100
    );

    if (requestedModuleKey && validItKeys.has(requestedModuleKey) && hasActionOnKey(permissions, requestedModuleKey, action)) {
      return;
    }

    for (const key of validItKeys) {
      if (hasActionOnKey(permissions, key, action)) return;
    }

    return reply.status(403).send({
      success: false,
      error: `Forbidden: Missing IT "${action}" permission`
    });
  };
}

function formatProject(p) {
  return {
    id: p.id,
    name: p.name,
    description: p.description || '',
    status: p.status,
    priority: p.priority,
    startDate: p.startDate ? p.startDate.toISOString().slice(0, 10) : '',
    endDate: p.endDate ? p.endDate.toISOString().slice(0, 10) : '',
    budget: p.budget === null || p.budget === undefined ? null : Number(p.budget),
    taskCount: p._count?.tasks || 0,
    assignments: (p.assignments || []).map(a => ({
      id: a.id,
      memberId: a.memberId,
      name: a.member?.user?.name || 'Member',
      department: a.member?.department || '',
      designation: a.member?.designation || '',
      role: a.role || 'Contributor',
      assignedAt: a.assignedAt.toISOString()
    })),
    createdByName: p.createdBy?.user?.name || 'Staff',
    createdAt: p.createdAt.toISOString(),
    updatedAt: p.updatedAt.toISOString()
  };
}

function formatItTask(t) {
  return {
    id: t.id,
    projectId: t.projectId || null,
    projectName: t.project?.name || '',
    title: t.title,
    description: t.description || '',
    status: t.status,
    priority: t.priority,
    dueDate: t.dueDate ? t.dueDate.toISOString().slice(0, 16) : '',
    assignedToId: t.assignedToId || null,
    assigneeName: t.assignedTo?.user?.name || 'Unassigned',
    createdByName: t.createdBy?.user?.name || 'Staff',
    createdAt: t.createdAt.toISOString(),
    updatedAt: t.updatedAt.toISOString()
  };
}

function formatWorkItem(item) {
  return {
    id: item.id,
    moduleId: item.moduleId || null,
    moduleName: item.module?.name || '',
    moduleKey: item.module?.key || '',
    type: item.type,
    title: item.title,
    description: item.description || '',
    status: item.status,
    priority: item.priority,
    creatorName: item.createdBy?.user?.name || 'Staff',
    updaterName: item.updatedBy?.user?.name || null,
    createdAt: item.createdAt.toISOString(),
    updatedAt: item.updatedAt.toISOString()
  };
}

async function itModulesRoutes(fastify) {
  // 1. GET /api/it/overview - Live IT Dashboard overview + catalog metadata
  fastify.get('/api/it/overview', {
    preHandler: [
      fastify.authenticate,
      requireItPermission('view', [['developer_dashboard', 'view'], ['projects', 'view'], ['tasks', 'view'], ['dev_work_items', 'view']])
    ]
  }, async (request, reply) => {
    try {
      const orgId = request.user.organizationId;

      const [projects, tasks, workItems, itModules, members, recentActivity, assignmentCount] = await Promise.all([
        prisma.project.findMany({
          where: { organizationId: orgId },
          select: { id: true, name: true, status: true, priority: true, endDate: true }
        }),
        prisma.task.findMany({
          where: { organizationId: orgId },
          select: { id: true, status: true, priority: true, projectId: true, assignedToId: true, dueDate: true }
        }),
        prisma.developerWorkItem.findMany({
          where: { organizationId: orgId },
          select: { id: true, type: true, status: true, priority: true, title: true, updatedAt: true, moduleId: true },
          orderBy: { updatedAt: 'desc' }
        }),
        prisma.moduleCatalog.findMany({
          where: {
            organizationId: orgId,
            status: 'active',
            deletedAt: null,
            OR: [
              { key: { startsWith: 'seed_it_' } },
              { assignments: { some: { department: { name: 'IT' } } } }
            ]
          },
          select: { id: true, key: true, name: true, description: true, route: true, apiInfo: true, databaseInfo: true },
          orderBy: { name: 'asc' }
        }),
        prisma.organizationMember.findMany({
          where: { organizationId: orgId, isActive: true },
          select: {
            id: true,
            department: true,
            designation: true,
            isOwner: true,
            user: { select: { name: true, isActive: true } },
            role: { select: { name: true } }
          },
          orderBy: { joinedAt: 'asc' }
        }),
        prisma.activityLog.findMany({
          where: {
            organizationId: orgId,
            entity: { in: ['project', 'task', 'developer_work_item', 'module_catalog'] }
          },
          include: { member: { include: { user: { select: { name: true } } } } },
          orderBy: { createdAt: 'desc' },
          take: 15
        }),
        prisma.userProjectAssignment.count({
          where: { project: { organizationId: orgId } }
        })
      ]);

      const workItemsByType = {};
      for (const item of workItems) {
        if (!workItemsByType[item.type]) {
          workItemsByType[item.type] = { total: 0, pending: 0, in_progress: 0, completed: 0, blocked: 0 };
        }
        workItemsByType[item.type].total += 1;
        if (workItemsByType[item.type][item.status] !== undefined) {
          workItemsByType[item.type][item.status] += 1;
        }
      }

      const projectCounts = {
        total: projects.length,
        active: projects.filter(p => p.status === 'in_progress' || p.status === 'planning').length,
        completed: projects.filter(p => p.status === 'completed').length,
        onHold: projects.filter(p => p.status === 'on_hold').length,
        assignments: assignmentCount
      };

      const taskCounts = {
        total: tasks.length,
        pending: tasks.filter(t => t.status === 'pending').length,
        inProgress: tasks.filter(t => t.status === 'in_progress').length,
        completed: tasks.filter(t => t.status === 'completed').length,
        blocked: tasks.filter(t => t.status === 'blocked').length
      };

      return reply.send({
        success: true,
        data: {
          projectCounts,
          taskCounts,
          workItemsTotal: workItems.length,
          workItemsByType,
          recentWorkItems: workItems.slice(0, 8),
          itModules,
          teamMembers: members
            .filter(m => m.user?.isActive !== false)
            .map(m => ({
              id: m.id,
              name: m.user?.name || 'Staff',
              department: m.department || '',
              designation: m.designation || '',
              role: m.isOwner ? 'Owner' : (m.role?.name || 'Member')
            })),
          recentActivity: recentActivity.map(a => ({
            id: a.id,
            action: a.action,
            entity: a.entity,
            message: a.details?.message || a.details?.title || a.action,
            actorName: a.member?.user?.name || 'System',
            createdAt: a.createdAt.toISOString()
          }))
        }
      });
    } catch (err) {
      fastify.log.error(err);
      return reply.status(500).send({ success: false, error: 'Failed to load IT overview' });
    }
  });

  // 2. PROJECTS & ASSIGNMENTS CRUD
  fastify.get('/api/it/projects', {
    preHandler: [
      fastify.authenticate,
      requireItPermission('view', [['projects', 'view'], ['developer_dashboard', 'view']])
    ]
  }, async (request, reply) => {
    try {
      const orgId = request.user.organizationId;
      const projects = await prisma.project.findMany({
        where: { organizationId: orgId },
        include: {
          createdBy: { include: { user: { select: { name: true } } } },
          assignments: {
            include: {
              member: {
                select: {
                  id: true,
                  department: true,
                  designation: true,
                  user: { select: { name: true } }
                }
              }
            },
            orderBy: { assignedAt: 'asc' }
          },
          _count: { select: { tasks: true } }
        },
        orderBy: { updatedAt: 'desc' }
      });

      return reply.send({ success: true, data: projects.map(formatProject) });
    } catch (err) {
      fastify.log.error(err);
      return reply.status(500).send({ success: false, error: 'Failed to load IT projects' });
    }
  });

  fastify.post('/api/it/projects', {
    preHandler: [
      fastify.authenticate,
      requireItPermission('create', [['projects', 'create']])
    ]
  }, async (request, reply) => {
    try {
      const orgId = request.user.organizationId;
      const body = request.body || {};
      const name = cleanText(body.name, 140);
      if (name.length < 2) {
        return reply.status(400).send({ success: false, error: 'Project name must be at least 2 characters' });
      }
      const status = PROJECT_STATUSES.has(body.status) ? body.status : 'planning';
      const priority = PRIORITIES.has(body.priority) ? body.priority : 'medium';
      const parsedBudget = body.budget !== undefined && body.budget !== '' && body.budget !== null
        ? Number(body.budget)
        : null;
      if (parsedBudget !== null && (!Number.isFinite(parsedBudget) || parsedBudget < 0)) {
        return reply.status(400).send({ success: false, error: 'Budget must be a non-negative number' });
      }
      const startDate = body.startDate ? new Date(`${body.startDate}T00:00:00.000Z`) : null;
      const endDate = body.endDate ? new Date(`${body.endDate}T00:00:00.000Z`) : null;
      if ((body.startDate && Number.isNaN(startDate.getTime())) || (body.endDate && Number.isNaN(endDate.getTime()))) {
        return reply.status(400).send({ success: false, error: 'Invalid start or end date' });
      }

      const created = await prisma.$transaction(async tx => {
        const project = await tx.project.create({
          data: {
            organizationId: orgId,
            name,
            description: cleanText(body.description, 4000) || null,
            status,
            priority,
            startDate,
            endDate,
            budget: parsedBudget,
            createdById: request.user.memberId
          },
          include: {
            createdBy: { include: { user: { select: { name: true } } } },
            assignments: {
              include: {
                member: {
                  select: { id: true, department: true, designation: true, user: { select: { name: true } } }
                }
              }
            },
            _count: { select: { tasks: true } }
          }
        });

        await tx.activityLog.create({
          data: {
            organizationId: orgId,
            memberId: request.user.memberId,
            action: 'project_created',
            entity: 'project',
            entityId: project.id,
            details: { message: `Created IT project "${project.name}"` }
          }
        });

        return project;
      });

      return reply.status(201).send({ success: true, data: formatProject(created) });
    } catch (err) {
      fastify.log.error(err);
      return reply.status(500).send({ success: false, error: 'Failed to create project' });
    }
  });

  fastify.patch('/api/it/projects/:id', {
    preHandler: [
      fastify.authenticate,
      requireItPermission('edit', [['projects', 'edit']])
    ]
  }, async (request, reply) => {
    try {
      const orgId = request.user.organizationId;
      const { id } = request.params;
      const existing = await prisma.project.findFirst({ where: { id, organizationId: orgId } });
      if (!existing) return reply.status(404).send({ success: false, error: 'Project not found' });

      const body = request.body || {};
      const data = {};
      if (body.name !== undefined) {
        const name = cleanText(body.name, 140);
        if (name.length < 2) return reply.status(400).send({ success: false, error: 'Project name must be at least 2 characters' });
        data.name = name;
      }
      if (body.description !== undefined) data.description = cleanText(body.description, 4000) || null;
      if (body.status !== undefined) {
        if (!PROJECT_STATUSES.has(body.status)) return reply.status(400).send({ success: false, error: 'Invalid project status' });
        data.status = body.status;
      }
      if (body.priority !== undefined) {
        if (!PRIORITIES.has(body.priority)) return reply.status(400).send({ success: false, error: 'Invalid project priority' });
        data.priority = body.priority;
      }
      if (body.startDate !== undefined) {
        data.startDate = body.startDate ? new Date(`${body.startDate}T00:00:00.000Z`) : null;
      }
      if (body.endDate !== undefined) {
        data.endDate = body.endDate ? new Date(`${body.endDate}T00:00:00.000Z`) : null;
      }
      if (body.budget !== undefined) {
        data.budget = body.budget === '' || body.budget === null ? null : Number(body.budget);
      }

      const updated = await prisma.project.update({
        where: { id: existing.id },
        data,
        include: {
          createdBy: { include: { user: { select: { name: true } } } },
          assignments: {
            include: {
              member: { select: { id: true, department: true, designation: true, user: { select: { name: true } } } }
            }
          },
          _count: { select: { tasks: true } }
        }
      });

      await prisma.activityLog.create({
        data: {
          organizationId: orgId,
          memberId: request.user.memberId,
          action: 'project_updated',
          entity: 'project',
          entityId: updated.id,
          details: { message: `Updated IT project "${updated.name}" (${updated.status})` }
        }
      });

      return reply.send({ success: true, data: formatProject(updated) });
    } catch (err) {
      fastify.log.error(err);
      return reply.status(500).send({ success: false, error: 'Failed to update project' });
    }
  });

  fastify.delete('/api/it/projects/:id', {
    preHandler: [
      fastify.authenticate,
      requireItPermission('delete', [['projects', 'delete']])
    ]
  }, async (request, reply) => {
    try {
      const orgId = request.user.organizationId;
      const existing = await prisma.project.findFirst({ where: { id: request.params.id, organizationId: orgId } });
      if (!existing) return reply.status(404).send({ success: false, error: 'Project not found' });

      await prisma.project.delete({ where: { id: existing.id } });
      await prisma.activityLog.create({
        data: {
          organizationId: orgId,
          memberId: request.user.memberId,
          action: 'project_deleted',
          entity: 'project',
          entityId: existing.id,
          details: { message: `Deleted IT project "${existing.name}"` }
        }
      });
      return reply.send({ success: true, message: 'Project deleted' });
    } catch (err) {
      fastify.log.error(err);
      return reply.status(500).send({ success: false, error: 'Failed to delete project' });
    }
  });

  fastify.post('/api/it/projects/:id/assignments', {
    preHandler: [
      fastify.authenticate,
      requireItPermission('edit', [['projects', 'assign'], ['projects', 'edit']])
    ]
  }, async (request, reply) => {
    try {
      const orgId = request.user.organizationId;
      const project = await prisma.project.findFirst({ where: { id: request.params.id, organizationId: orgId } });
      if (!project) return reply.status(404).send({ success: false, error: 'Project not found' });

      const { memberId, role } = request.body || {};
      const member = await prisma.organizationMember.findFirst({
        where: { id: String(memberId || ''), organizationId: orgId, isActive: true },
        include: { user: { select: { name: true } } }
      });
      if (!member) return reply.status(404).send({ success: false, error: 'Active team member not found' });

      const cleanRole = cleanText(role, 60) || 'Developer';
      const assignment = await prisma.userProjectAssignment.upsert({
        where: { projectId_memberId: { projectId: project.id, memberId: member.id } },
        update: { role: cleanRole },
        create: { projectId: project.id, memberId: member.id, role: cleanRole }
      });

      await prisma.activityLog.create({
        data: {
          organizationId: orgId,
          memberId: request.user.memberId,
          action: 'project_member_assigned',
          entity: 'project',
          entityId: project.id,
          details: { message: `Assigned ${member.user?.name || 'member'} as ${cleanRole} on "${project.name}"` }
        }
      });

      return reply.status(201).send({ success: true, data: assignment });
    } catch (err) {
      fastify.log.error(err);
      return reply.status(500).send({ success: false, error: 'Failed to assign team member' });
    }
  });

  fastify.delete('/api/it/projects/:id/assignments/:memberId', {
    preHandler: [
      fastify.authenticate,
      requireItPermission('delete', [['projects', 'assign'], ['projects', 'edit']])
    ]
  }, async (request, reply) => {
    try {
      const orgId = request.user.organizationId;
      const project = await prisma.project.findFirst({ where: { id: request.params.id, organizationId: orgId } });
      if (!project) return reply.status(404).send({ success: false, error: 'Project not found' });

      await prisma.userProjectAssignment.deleteMany({
        where: { projectId: project.id, memberId: request.params.memberId }
      });
      return reply.send({ success: true, message: 'Assignment removed' });
    } catch (err) {
      fastify.log.error(err);
      return reply.status(500).send({ success: false, error: 'Failed to remove project assignment' });
    }
  });

  // 3. IT TASKS CRUD
  fastify.get('/api/it/tasks', {
    preHandler: [
      fastify.authenticate,
      requireItPermission('view', [['tasks', 'view'], ['developer_dashboard', 'view']])
    ]
  }, async (request, reply) => {
    try {
      const orgId = request.user.organizationId;
      const { projectId, status } = request.query || {};
      const where = { organizationId: orgId };
      if (projectId) where.projectId = String(projectId);
      if (status && status !== 'all') where.status = String(status);

      const tasks = await prisma.task.findMany({
        where,
        include: {
          project: { select: { id: true, name: true } },
          assignedTo: { include: { user: { select: { name: true } } } },
          createdBy: { include: { user: { select: { name: true } } } }
        },
        orderBy: [{ updatedAt: 'desc' }]
      });
      return reply.send({ success: true, data: tasks.map(formatItTask) });
    } catch (err) {
      fastify.log.error(err);
      return reply.status(500).send({ success: false, error: 'Failed to load IT tasks' });
    }
  });

  fastify.post('/api/it/tasks', {
    preHandler: [
      fastify.authenticate,
      requireItPermission('create', [['tasks', 'create']])
    ]
  }, async (request, reply) => {
    try {
      const orgId = request.user.organizationId;
      const body = request.body || {};
      const title = cleanText(body.title, 180);
      if (title.length < 2) {
        return reply.status(400).send({ success: false, error: 'Task title must be at least 2 characters' });
      }
      const status = TASK_STATUSES.has(body.status) ? body.status : 'pending';
      const priority = PRIORITIES.has(body.priority) ? body.priority : 'medium';
      const dueDate = body.dueDate ? new Date(body.dueDate) : null;
      if (body.dueDate && Number.isNaN(dueDate.getTime())) {
        return reply.status(400).send({ success: false, error: 'Invalid due date' });
      }

      if (body.projectId) {
        const proj = await prisma.project.findFirst({ where: { id: String(body.projectId), organizationId: orgId } });
        if (!proj) return reply.status(400).send({ success: false, error: 'Project not found' });
      }
      if (body.assignedToId) {
        const member = await prisma.organizationMember.findFirst({
          where: { id: String(body.assignedToId), organizationId: orgId, isActive: true }
        });
        if (!member) return reply.status(400).send({ success: false, error: 'Assigned member not found' });
      }

      const created = await prisma.task.create({
        data: {
          organizationId: orgId,
          projectId: body.projectId ? String(body.projectId) : null,
          title,
          description: cleanText(body.description, 4000) || null,
          status,
          priority,
          dueDate,
          assignedToId: body.assignedToId ? String(body.assignedToId) : request.user.memberId,
          createdById: request.user.memberId
        },
        include: {
          project: { select: { id: true, name: true } },
          assignedTo: { include: { user: { select: { name: true } } } },
          createdBy: { include: { user: { select: { name: true } } } }
        }
      });

      await prisma.activityLog.create({
        data: {
          organizationId: orgId,
          memberId: request.user.memberId,
          action: 'it_task_created',
          entity: 'task',
          entityId: created.id,
          details: { message: `Created IT task "${created.title}"` }
        }
      });

      return reply.status(201).send({ success: true, data: formatItTask(created) });
    } catch (err) {
      fastify.log.error(err);
      return reply.status(500).send({ success: false, error: 'Failed to create task' });
    }
  });

  fastify.patch('/api/it/tasks/:id', {
    preHandler: [
      fastify.authenticate,
      requireItPermission('edit', [['tasks', 'edit']])
    ]
  }, async (request, reply) => {
    try {
      const orgId = request.user.organizationId;
      const existing = await prisma.task.findFirst({ where: { id: request.params.id, organizationId: orgId } });
      if (!existing) return reply.status(404).send({ success: false, error: 'Task not found' });

      const body = request.body || {};
      const data = {};
      if (body.title !== undefined) {
        const title = cleanText(body.title, 180);
        if (title.length < 2) return reply.status(400).send({ success: false, error: 'Task title must be at least 2 characters' });
        data.title = title;
      }
      if (body.description !== undefined) data.description = cleanText(body.description, 4000) || null;
      if (body.status !== undefined) {
        if (!TASK_STATUSES.has(body.status)) return reply.status(400).send({ success: false, error: 'Invalid status' });
        data.status = body.status;
      }
      if (body.priority !== undefined) {
        if (!PRIORITIES.has(body.priority)) return reply.status(400).send({ success: false, error: 'Invalid priority' });
        data.priority = body.priority;
      }
      if (body.dueDate !== undefined) data.dueDate = body.dueDate ? new Date(body.dueDate) : null;
      if (body.projectId !== undefined) {
        if (body.projectId) {
          const proj = await prisma.project.findFirst({ where: { id: String(body.projectId), organizationId: orgId } });
          if (!proj) return reply.status(400).send({ success: false, error: 'Project not found' });
          data.projectId = proj.id;
        } else {
          data.projectId = null;
        }
      }
      if (body.assignedToId !== undefined) {
        if (body.assignedToId) {
          const member = await prisma.organizationMember.findFirst({
            where: { id: String(body.assignedToId), organizationId: orgId, isActive: true }
          });
          if (!member) return reply.status(400).send({ success: false, error: 'Assigned member not found' });
          data.assignedToId = member.id;
        } else {
          data.assignedToId = null;
        }
      }

      const updated = await prisma.task.update({
        where: { id: existing.id },
        data,
        include: {
          project: { select: { id: true, name: true } },
          assignedTo: { include: { user: { select: { name: true } } } },
          createdBy: { include: { user: { select: { name: true } } } }
        }
      });

      return reply.send({ success: true, data: formatItTask(updated) });
    } catch (err) {
      fastify.log.error(err);
      return reply.status(500).send({ success: false, error: 'Failed to update task' });
    }
  });

  fastify.delete('/api/it/tasks/:id', {
    preHandler: [
      fastify.authenticate,
      requireItPermission('delete', [['tasks', 'delete']])
    ]
  }, async (request, reply) => {
    try {
      const orgId = request.user.organizationId;
      const existing = await prisma.task.findFirst({ where: { id: request.params.id, organizationId: orgId } });
      if (!existing) return reply.status(404).send({ success: false, error: 'Task not found' });
      await prisma.task.delete({ where: { id: existing.id } });
      return reply.send({ success: true, message: 'Task deleted' });
    } catch (err) {
      fastify.log.error(err);
      return reply.status(500).send({ success: false, error: 'Failed to delete task' });
    }
  });

  // 4. IT WORK ITEMS CRUD (All specialized IT sub-modules: bugs, issues, sprints, PRs, code reviews, repos, deployments, etc.)
  fastify.get('/api/it/items', {
    preHandler: [
      fastify.authenticate,
      requireItPermission('view', [['dev_work_items', 'view'], ['developer_dashboard', 'view']])
    ]
  }, async (request, reply) => {
    try {
      const orgId = request.user.organizationId;
      const { type, status, moduleId } = request.query || {};
      const where = { organizationId: orgId };
      if (type && type !== 'all') where.type = String(type);
      if (status && status !== 'all') where.status = String(status);
      if (moduleId) where.moduleId = String(moduleId);

      const items = await prisma.developerWorkItem.findMany({
        where,
        include: {
          module: { select: { id: true, name: true, key: true } },
          createdBy: { include: { user: { select: { name: true } } } },
          updatedBy: { include: { user: { select: { name: true } } } }
        },
        orderBy: [{ updatedAt: 'desc' }]
      });

      return reply.send({ success: true, data: items.map(formatWorkItem) });
    } catch (err) {
      fastify.log.error(err);
      return reply.status(500).send({ success: false, error: 'Failed to load IT items' });
    }
  });

  fastify.post('/api/it/items', {
    preHandler: [
      fastify.authenticate,
      requireItPermission('create', [['dev_work_items', 'create']])
    ]
  }, async (request, reply) => {
    try {
      const orgId = request.user.organizationId;
      const body = request.body || {};
      const type = cleanText(body.type, 50);
      const title = cleanText(body.title, 160);
      const description = cleanText(body.description, 4000);
      const status = ITEM_STATUSES.has(body.status) ? body.status : 'pending';
      const priority = PRIORITIES.has(body.priority) ? body.priority : 'medium';

      if (!ALLOWED_IT_ITEM_TYPES.has(type) || title.length < 2) {
        return reply.status(400).send({ success: false, error: 'Provide a valid IT item type and title (at least 2 characters)' });
      }

      let moduleId = null;
      if (body.moduleId) {
        const mod = await prisma.moduleCatalog.findFirst({
          where: { id: String(body.moduleId), organizationId: orgId, deletedAt: null },
          select: { id: true }
        });
        if (!mod) return reply.status(400).send({ success: false, error: 'Selected module was not found' });
        moduleId = mod.id;
      }

      const created = await prisma.$transaction(async tx => {
        const item = await tx.developerWorkItem.create({
          data: {
            organizationId: orgId,
            moduleId,
            createdById: request.user.memberId,
            type,
            title,
            description: description || null,
            status,
            priority
          },
          include: {
            module: { select: { id: true, name: true, key: true } },
            createdBy: { include: { user: { select: { name: true } } } },
            updatedBy: { include: { user: { select: { name: true } } } }
          }
        });

        await tx.activityLog.create({
          data: {
            organizationId: orgId,
            memberId: request.user.memberId,
            action: 'it_item_created',
            entity: 'developer_work_item',
            entityId: item.id,
            details: { message: `Created [${type}] "${item.title}"`, type, title: item.title }
          }
        });

        return item;
      });

      return reply.status(201).send({ success: true, data: formatWorkItem(created) });
    } catch (err) {
      fastify.log.error(err);
      return reply.status(500).send({ success: false, error: 'Failed to create IT item' });
    }
  });

  fastify.patch('/api/it/items/:id', {
    preHandler: [
      fastify.authenticate,
      requireItPermission('edit', [['dev_work_items', 'edit']])
    ]
  }, async (request, reply) => {
    try {
      const orgId = request.user.organizationId;
      const existing = await prisma.developerWorkItem.findFirst({
        where: { id: request.params.id, organizationId: orgId }
      });
      if (!existing) return reply.status(404).send({ success: false, error: 'IT item not found' });

      const body = request.body || {};
      const data = { updatedById: request.user.memberId };

      if (body.title !== undefined) {
        const title = cleanText(body.title, 160);
        if (title.length < 2) return reply.status(400).send({ success: false, error: 'Title must be at least 2 characters' });
        data.title = title;
      }
      if (body.description !== undefined) data.description = cleanText(body.description, 4000) || null;
      if (body.status !== undefined) {
        if (!ITEM_STATUSES.has(body.status)) return reply.status(400).send({ success: false, error: 'Invalid status' });
        data.status = body.status;
      }
      if (body.priority !== undefined) {
        if (!PRIORITIES.has(body.priority)) return reply.status(400).send({ success: false, error: 'Invalid priority' });
        data.priority = body.priority;
      }
      if (body.moduleId !== undefined) {
        if (!body.moduleId) {
          data.moduleId = null;
        } else {
          const mod = await prisma.moduleCatalog.findFirst({
            where: { id: String(body.moduleId), organizationId: orgId, deletedAt: null },
            select: { id: true }
          });
          if (!mod) return reply.status(400).send({ success: false, error: 'Selected module was not found' });
          data.moduleId = mod.id;
        }
      }

      const updated = await prisma.$transaction(async tx => {
        const item = await tx.developerWorkItem.update({
          where: { id: existing.id },
          data,
          include: {
            module: { select: { id: true, name: true, key: true } },
            createdBy: { include: { user: { select: { name: true } } } },
            updatedBy: { include: { user: { select: { name: true } } } }
          }
        });
        await tx.activityLog.create({
          data: {
            organizationId: orgId,
            memberId: request.user.memberId,
            action: 'it_item_updated',
            entity: 'developer_work_item',
            entityId: item.id,
            details: { message: `Updated [${item.type}] "${item.title}" (${item.status})`, type: item.type, status: item.status }
          }
        });
        return item;
      });

      return reply.send({ success: true, data: formatWorkItem(updated) });
    } catch (err) {
      fastify.log.error(err);
      return reply.status(500).send({ success: false, error: 'Failed to update IT item' });
    }
  });

  fastify.delete('/api/it/items/:id', {
    preHandler: [
      fastify.authenticate,
      requireItPermission('delete', [['dev_work_items', 'edit']])
    ]
  }, async (request, reply) => {
    try {
      const orgId = request.user.organizationId;
      const existing = await prisma.developerWorkItem.findFirst({
        where: { id: request.params.id, organizationId: orgId }
      });
      if (!existing) return reply.status(404).send({ success: false, error: 'IT item not found' });

      await prisma.developerWorkItem.delete({ where: { id: existing.id } });
      await prisma.activityLog.create({
        data: {
          organizationId: orgId,
          memberId: request.user.memberId,
          action: 'it_item_deleted',
          entity: 'developer_work_item',
          entityId: existing.id,
          details: { message: `Deleted [${existing.type}] "${existing.title}"` }
        }
      });

      return reply.send({ success: true, message: 'IT item deleted' });
    } catch (err) {
      fastify.log.error(err);
      return reply.status(500).send({ success: false, error: 'Failed to delete IT item' });
    }
  });

  // 5. GET /api/it/performance - Live developer execution metrics (zero sensitive HR/salary data)
  fastify.get('/api/it/performance', {
    preHandler: [
      fastify.authenticate,
      requireItPermission('view', [['developer_dashboard', 'view']])
    ]
  }, async (request, reply) => {
    try {
      const orgId = request.user.organizationId;
      const [members, projectAssignments, tasks, workItems] = await Promise.all([
        prisma.organizationMember.findMany({
          where: { organizationId: orgId, isActive: true },
          select: {
            id: true,
            department: true,
            designation: true,
            isOwner: true,
            user: { select: { name: true, isActive: true } },
            role: { select: { name: true } }
          },
          orderBy: { joinedAt: 'asc' }
        }),
        prisma.userProjectAssignment.findMany({
          where: { project: { organizationId: orgId } },
          select: { memberId: true, projectId: true }
        }),
        prisma.task.findMany({
          where: { organizationId: orgId },
          select: { assignedToId: true, createdById: true, status: true }
        }),
        prisma.developerWorkItem.findMany({
          where: { organizationId: orgId },
          select: { createdById: true, updatedById: true, type: true, status: true }
        })
      ]);

      const metricsByMember = new Map();
      for (const m of members) {
        if (m.user?.isActive === false) continue;
        metricsByMember.set(m.id, {
          memberId: m.id,
          name: m.user?.name || 'Staff',
          department: m.department || '',
          designation: m.designation || '',
          role: m.isOwner ? 'Owner' : (m.role?.name || 'Member'),
          projectsAssigned: 0,
          tasksAssigned: 0,
          tasksCompleted: 0,
          bugsReportedOrFixed: 0,
          workItemsCreated: 0,
          workItemsCompleted: 0
        });
      }

      for (const pa of projectAssignments) {
        const entry = metricsByMember.get(pa.memberId);
        if (entry) entry.projectsAssigned += 1;
      }
      for (const t of tasks) {
        if (t.assignedToId && metricsByMember.has(t.assignedToId)) {
          const entry = metricsByMember.get(t.assignedToId);
          entry.tasksAssigned += 1;
          if (t.status === 'completed') entry.tasksCompleted += 1;
        }
      }
      for (const wi of workItems) {
        const creator = metricsByMember.get(wi.createdById);
        if (creator) {
          creator.workItemsCreated += 1;
          if (wi.type === 'bug') creator.bugsReportedOrFixed += 1;
          if (wi.status === 'completed') creator.workItemsCompleted += 1;
        }
        if (wi.updatedById && wi.updatedById !== wi.createdById && metricsByMember.has(wi.updatedById)) {
          const updater = metricsByMember.get(wi.updatedById);
          if (wi.status === 'completed') updater.workItemsCompleted += 1;
        }
      }

      const rows = Array.from(metricsByMember.values()).map(r => ({
        ...r,
        taskCompletionRate: r.tasksAssigned > 0 ? Math.round((r.tasksCompleted / r.tasksAssigned) * 100) : 0
      }));

      return reply.send({ success: true, data: rows });
    } catch (err) {
      fastify.log.error(err);
      return reply.status(500).send({ success: false, error: 'Failed to load developer performance' });
    }
  });

  // 6. POST /api/it/health-ping - Safe external endpoint ping for Server Monitoring
  fastify.post('/api/it/health-ping', {
    preHandler: [
      fastify.authenticate,
      requireItPermission('view', [['developer_dashboard', 'view']])
    ]
  }, async (request, reply) => {
    try {
      const rawUrl = cleanText(request.body?.url, 300);
      if (!rawUrl) {
        const started = Date.now();
        await prisma.$queryRaw`SELECT 1`;
        return reply.send({
          success: true,
          reachable: true,
          statusCode: 200,
          latencyMs: Date.now() - started,
          target: 'Database (MySQL)',
          checkedAt: new Date().toISOString()
        });
      }

      const check = await assertPublicHttpUrl(rawUrl);
      if (!check.ok) {
        return reply.status(400).send({ success: false, error: check.error });
      }

      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 8000);
      const started = Date.now();
      try {
        const res = await fetch(check.url, { method: 'HEAD', signal: controller.signal });
        clearTimeout(timeout);
        return reply.send({
          success: true,
          reachable: res.status < 500,
          statusCode: res.status,
          latencyMs: Date.now() - started,
          target: check.url,
          checkedAt: new Date().toISOString()
        });
      } catch (pingErr) {
        clearTimeout(timeout);
        return reply.send({
          success: true,
          reachable: false,
          statusCode: 0,
          latencyMs: Date.now() - started,
          target: check.url,
          error: pingErr.message,
          checkedAt: new Date().toISOString()
        });
      }
    } catch (err) {
      fastify.log.error(err);
      return reply.status(500).send({ success: false, error: 'Health check failed' });
    }
  });
}

module.exports = itModulesRoutes;
