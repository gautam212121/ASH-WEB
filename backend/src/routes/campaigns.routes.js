const { prisma } = require('../lib/prisma');
const { requirePermission } = require('../lib/auth');

async function campaignsRoutes(fastify, options) {
  // GET /api/campaigns - Scoped to organization
  fastify.get('/api/campaigns', {
    preHandler: [fastify.authenticate, requirePermission('campaigns', 'view')]
  }, async (request, reply) => {
    try {
      const orgId = request.user.organizationId;
      const campaigns = await prisma.campaign.findMany({
        where: { organizationId: orgId },
        orderBy: { createdAt: 'desc' }
      });

      const formatted = campaigns.map(c => ({
        id: c.id,
        name: c.name,
        type: c.type,
        status: c.status === 'active' ? 'Active' : 'Paused',
        reach: 12400,
        openRate: '32.4%',
        leadsGenerated: 85,
        budget: `₹ ${Number(c.budget || 10000).toLocaleString('en-IN')}`
      }));

      return reply.send({ success: true, data: formatted });
    } catch (err) {
      fastify.log.error(err);
      return reply.status(500).send({ success: false, error: 'Failed to fetch campaigns' });
    }
  });

  // POST /api/campaigns - Scoped to organization
  fastify.post('/api/campaigns', {
    preHandler: [fastify.authenticate, requirePermission('campaigns', 'create')]
  }, async (request, reply) => {
    try {
      const orgId = request.user.organizationId;
      const memberId = request.user.memberId;
      const { name, type, budget } = request.body || {};

      if (!name || typeof name !== 'string' || name.trim().length < 2) {
        return reply.status(400).send({ success: false, error: 'Campaign name is required (minimum 2 characters)' });
      }

      const cleanBudget = parseFloat(String(budget).replace(/[^0-9.]/g, '')) || 10000;

      const newCmp = await prisma.campaign.create({
        data: {
          organizationId: orgId,
          name: name.trim(),
          type: type || 'Email',
          status: 'active',
          budget: cleanBudget,
          createdById: memberId
        }
      });

      return reply.status(201).send({
        success: true,
        data: {
          id: newCmp.id,
          name: newCmp.name,
          type: newCmp.type,
          status: 'Active',
          reach: 1200,
          openRate: '0%',
          leadsGenerated: 0,
          budget: `₹ ${cleanBudget.toLocaleString('en-IN')}`
        }
      });
    } catch (err) {
      fastify.log.error(err);
      return reply.status(500).send({ success: false, error: 'Failed to create campaign' });
    }
  });

  // PATCH /api/campaigns/:id/toggle - Composite check (id + organizationId)
  fastify.patch('/api/campaigns/:id/toggle', {
    preHandler: [fastify.authenticate, requirePermission('campaigns', 'edit')]
  }, async (request, reply) => {
    try {
      const orgId = request.user.organizationId;
      const { id } = request.params;

      const cmp = await prisma.campaign.findFirst({
        where: { id, organizationId: orgId }
      });

      if (!cmp) {
        return reply.status(404).send({ success: false, error: 'Campaign not found or access denied for your organization' });
      }

      const newStatus = cmp.status === 'active' ? 'paused' : 'active';
      const updated = await prisma.campaign.update({
        where: { id: cmp.id },
        data: { status: newStatus }
      });

      return reply.send({ success: true, status: updated.status === 'active' ? 'Active' : 'Paused' });
    } catch (err) {
      fastify.log.error(err);
      return reply.status(500).send({ success: false, error: 'Failed to toggle campaign status' });
    }
  });
}

module.exports = campaignsRoutes;
