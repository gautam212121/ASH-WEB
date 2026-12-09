const { prisma } = require('../lib/prisma');
const { requirePermission } = require('../lib/auth');

async function activityRoutes(fastify, options) {
  // GET /api/activity-logs - Scoped to organization & RBAC protected
  fastify.get('/api/activity-logs', {
    preHandler: [fastify.authenticate, requirePermission('activity_logs', 'view')]
  }, async (request, reply) => {
    try {
      const orgId = request.user.organizationId;
      const logs = await prisma.activityLog.findMany({
        where: { organizationId: orgId },
        include: {
          member: {
            include: { user: { select: { name: true, email: true } }, role: { select: { name: true } } }
          }
        },
        orderBy: { createdAt: 'desc' },
        take: 50
      });

      const formatted = logs.map(l => ({
        id: l.id,
        employee: `${l.member?.user?.name || 'User'} (${l.member?.isOwner ? 'Owner' : (l.member?.role?.name || 'Member')})`,
        details: l.details?.message || l.action,
        module: l.entity,
        time: new Date(l.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }));

      return reply.send({ success: true, data: formatted });
    } catch (err) {
      fastify.log.error(err);
      return reply.status(500).send({ success: false, error: 'Failed to fetch activity logs' });
    }
  });
}

module.exports = activityRoutes;
