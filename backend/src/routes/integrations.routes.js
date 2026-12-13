const { prisma } = require('../lib/prisma');
const { requireOwnerOrPermission, requirePermission } = require('../lib/auth');

async function integrationsRoutes(fastify, options) {
  // GET /api/integrations - Scoped to organization & RBAC protected
  fastify.get('/api/integrations', {
    preHandler: [fastify.authenticate, requirePermission('integrations', 'view')]
  }, async (request, reply) => {
    try {
      const orgId = request.user.organizationId;
      const items = await prisma.integration.findMany({
        where: { organizationId: orgId },
        orderBy: { createdAt: 'desc' }
      });

      const formatted = items.map(it => ({
        id: it.id,
        name: it.name,
        category: it.category,
        status: it.status.charAt(0).toUpperCase() + it.status.slice(1),
        key: it.key || '',
        endpoint: it.endpoint || '',
        icon: it.icon || 'integrations'
      }));

      return reply.send({ success: true, data: formatted });
    } catch (err) {
      fastify.log.error(err);
      return reply.status(500).send({ success: false, error: 'Failed to fetch integrations' });
    }
  });

  // POST /api/integrations - Owners or granted Admin Console users
  fastify.post('/api/integrations', {
    preHandler: [fastify.authenticate, requireOwnerOrPermission('integrations', 'manage')]
  }, async (request, reply) => {
    try {
      const orgId = request.user.organizationId;
      const { name, category, key, endpoint, mode } = request.body || {};

      if (!name || typeof name !== 'string' || name.trim().length < 2) {
        return reply.status(400).send({ success: false, error: 'Integration name is required (minimum 2 characters)' });
      }

      let iconType = 'integrations';
      if (category && (category.includes('Calling') || category.includes('Telephony'))) iconType = 'calls';
      else if (category && (category.includes('WhatsApp') || category.includes('Email'))) iconType = 'chat';
      else if (category && category.includes('Webhook')) iconType = 'automation';

      const maskedKey = key ? (key.length > 8 ? key.slice(0, 4) + '***' + key.slice(-3) : key) : 'Auto-configured';

      const item = await prisma.integration.create({
        data: {
          organizationId: orgId,
          name: name.trim(),
          category: category ? category.trim() : 'Custom REST Webhook',
          key: maskedKey,
          endpoint: endpoint ? endpoint.trim() : '',
          status: 'connected',
          mode: mode || 'live',
          icon: iconType
        }
      });

      // Log activity
      await prisma.activityLog.create({
        data: {
          organizationId: orgId,
          memberId: request.user.memberId,
          action: 'integration_added',
          entity: 'integration',
          entityId: item.id,
          details: { message: `Connected API ${item.name} (${item.category})` }
        }
      });

      return reply.status(201).send({
        success: true,
        data: {
          id: item.id,
          name: item.name,
          category: item.category,
          status: 'Connected',
          key: item.key,
          endpoint: item.endpoint,
          icon: item.icon
        }
      });
    } catch (err) {
      fastify.log.error(err);
      return reply.status(500).send({ success: false, error: 'Failed to create integration' });
    }
  });

  // DELETE /api/integrations/:id - Composite check (id + organizationId)
  fastify.delete('/api/integrations/:id', {
    preHandler: [fastify.authenticate, requireOwnerOrPermission('integrations', 'manage')]
  }, async (request, reply) => {
    try {
      const orgId = request.user.organizationId;
      const { id } = request.params;

      const item = await prisma.integration.findFirst({
        where: { id, organizationId: orgId }
      });

      if (!item) {
        return reply.status(404).send({ success: false, error: 'Integration not found or access denied for your organization' });
      }

      await prisma.integration.delete({ where: { id: item.id } });
      return reply.send({ success: true, message: 'Integration removed successfully' });
    } catch (err) {
      fastify.log.error(err);
      return reply.status(500).send({ success: false, error: 'Failed to delete integration' });
    }
  });

  // POST /api/integrations/:id/test - Real endpoint ping or config verification
  fastify.post('/api/integrations/:id/test', {
    preHandler: [fastify.authenticate, requirePermission('integrations', 'view')]
  }, async (request, reply) => {
    try {
      const orgId = request.user.organizationId;
      const { id } = request.params;
      const item = await prisma.integration.findFirst({ where: { id, organizationId: orgId } });
      if (!item) {
        return reply.status(404).send({ success: false, error: 'Integration not found' });
      }
      if (!item.endpoint || !/^https?:\/\//i.test(item.endpoint)) {
        return reply.send({
          success: true,
          reachable: false,
          message: `${item.name} is saved in database (no external HTTP endpoint configured to ping).`
        });
      }
      const started = Date.now();
      try {
        const res = await fetch(item.endpoint, { method: 'HEAD' });
        const latencyMs = Date.now() - started;
        return reply.send({
          success: true,
          reachable: res.status < 500,
          statusCode: res.status,
          latencyMs,
          message: `Pinged ${item.endpoint} → HTTP ${res.status} (${latencyMs}ms)`
        });
      } catch (pingErr) {
        return reply.send({
          success: true,
          reachable: false,
          message: `Endpoint unreachable: ${pingErr.message}`
        });
      }
    } catch (err) {
      fastify.log.error(err);
      return reply.status(500).send({ success: false, error: 'Failed to test integration' });
    }
  });
}

module.exports = integrationsRoutes;
