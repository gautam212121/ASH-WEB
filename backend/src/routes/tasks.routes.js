const { prisma } = require('../lib/prisma');
const { requirePermission } = require('../lib/auth');

async function tasksRoutes(fastify, options) {
  // GET /api/tasks - Scoped to organization
  fastify.get('/api/tasks', {
    preHandler: [fastify.authenticate, requirePermission('tasks', 'view')]
  }, async (request, reply) => {
    try {
      const orgId = request.user.organizationId;
      const tasks = await prisma.task.findMany({
        where: { organizationId: orgId },
        include: {
          assignedTo: {
            include: { user: { select: { name: true } } }
          }
        },
        orderBy: { createdAt: 'desc' }
      });

      const formatted = tasks.map(t => ({
        id: t.id,
        title: t.title,
        priority: t.priority.charAt(0).toUpperCase() + t.priority.slice(1),
        completed: t.status === 'completed',
        due: t.dueDate ? new Date(t.dueDate).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) : 'No due date',
        dueDate: t.dueDate ? t.dueDate.toISOString() : null,
        assignee: t.assignedTo?.user?.name || 'Unassigned',
        assignedToId: t.assignedToId || null
      }));

      return reply.send({ success: true, data: formatted });
    } catch (err) {
      fastify.log.error(err);
      return reply.status(500).send({ success: false, error: 'Failed to fetch tasks' });
    }
  });

  // POST /api/tasks - Scoped to organization
  fastify.post('/api/tasks', {
    preHandler: [fastify.authenticate, requirePermission('tasks', 'create')]
  }, async (request, reply) => {
    try {
      const orgId = request.user.organizationId;
      const memberId = request.user.memberId;
      const { title, priority, assignedToId, dueDate } = request.body || {};

      if (!title || typeof title !== 'string' || title.trim().length < 2) {
        return reply.status(400).send({ success: false, error: 'Task title is required (minimum 2 characters)' });
      }

      // If assignedToId passed, verify it belongs to this organization
      if (assignedToId) {
        const assignedMember = await prisma.organizationMember.findFirst({
          where: { id: assignedToId, organizationId: orgId }
        });
        if (!assignedMember) {
          return reply.status(404).send({ success: false, error: 'Assigned employee does not belong to your organization' });
        }
      }

      const parsedDue = dueDate ? new Date(dueDate) : null;
      if (dueDate && Number.isNaN(parsedDue.getTime())) {
        return reply.status(400).send({ success: false, error: 'Invalid due date' });
      }

      const newTask = await prisma.task.create({
        data: {
          organizationId: orgId,
          title: title.trim(),
          priority: (priority || 'high').toLowerCase(),
          status: 'pending',
          dueDate: parsedDue,
          assignedToId: assignedToId || memberId,
          createdById: memberId
        },
        include: {
          assignedTo: { include: { user: { select: { name: true } } } }
        }
      });

      return reply.status(201).send({
        success: true,
        data: {
          id: newTask.id,
          title: newTask.title,
          priority: newTask.priority.charAt(0).toUpperCase() + newTask.priority.slice(1),
          completed: false,
          due: newTask.dueDate ? new Date(newTask.dueDate).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) : 'No due date',
          dueDate: newTask.dueDate ? newTask.dueDate.toISOString() : null,
          assignee: newTask.assignedTo?.user?.name || request.user.name,
          assignedToId: newTask.assignedToId || null
        }
      });
    } catch (err) {
      fastify.log.error(err);
      return reply.status(500).send({ success: false, error: 'Failed to create task' });
    }
  });

  // PATCH /api/tasks/:id/toggle - Composite check (id + organizationId)
  fastify.patch('/api/tasks/:id/toggle', {
    preHandler: [fastify.authenticate, requirePermission('tasks', 'edit')]
  }, async (request, reply) => {
    try {
      const orgId = request.user.organizationId;
      const { id } = request.params;

      const task = await prisma.task.findFirst({
        where: { id, organizationId: orgId }
      });

      if (!task) {
        return reply.status(404).send({ success: false, error: 'Task not found or access denied for your organization' });
      }

      const newStatus = task.status === 'completed' ? 'pending' : 'completed';
      const updated = await prisma.task.update({
        where: { id: task.id },
        data: { status: newStatus }
      });

      return reply.send({ success: true, completed: updated.status === 'completed' });
    } catch (err) {
      fastify.log.error(err);
      return reply.status(500).send({ success: false, error: 'Failed to toggle task status' });
    }
  });
}

module.exports = tasksRoutes;
