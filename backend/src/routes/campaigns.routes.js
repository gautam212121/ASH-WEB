const { prisma } = require('../lib/prisma');
const { requirePermission } = require('../lib/auth');

async function campaignsRoutes(fastify) {
  // GET /api/campaigns - Real DB campaigns + real lead attribution
  fastify.get('/api/campaigns', {
    preHandler: [fastify.authenticate, requirePermission('campaigns', 'view')]
  }, async (request, reply) => {
    try {
      const orgId = request.user.organizationId;
      const [campaigns, leads] = await Promise.all([
        prisma.campaign.findMany({
          where: { organizationId: orgId },
          orderBy: { createdAt: 'desc' }
        }),
        prisma.lead.findMany({
          where: { organizationId: orgId },
          select: { id: true, source: true, notes: true, status: true }
        })
      ]);

      const formatted = campaigns.map(c => {
        const nameLower = c.name.toLowerCase();
        const typeLower = String(c.type || '').toLowerCase();
        const matched = leads.filter(l => {
          const src = String(l.source || '').toLowerCase();
          const nts = String(l.notes || '').toLowerCase();
          return src.includes(nameLower) || nts.includes(nameLower) || (typeLower && src.includes(typeLower));
        });
        const total = matched.length;
        const won = matched.filter(l => l.status === 'won').length;
        const conversionRate = total > 0 ? `${((won / total) * 100).toFixed(1)}%` : '0.0%';

        return {
          id: c.id,
          name: c.name,
          type: c.type,
          status: c.status === 'active' ? 'Active' : 'Paused',
          leadsGenerated: total,
          wonLeads: won,
          conversionRate,
          budget: Number(c.budget || 0),
          budgetFormatted: `₹ ${Number(c.budget || 0).toLocaleString('en-IN')}`,
          createdAt: c.createdAt.toISOString()
        };
      });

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

      const cleanBudget = parseFloat(String(budget ?? '').replace(/[^0-9.]/g, '')) || 0;

      const newCmp = await prisma.campaign.create({
        data: {
          organizationId: orgId,
          name: name.trim(),
          type: type || 'Meta Ads',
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
          leadsGenerated: 0,
          wonLeads: 0,
          conversionRate: '0.0%',
          budget: cleanBudget,
          budgetFormatted: `₹ ${cleanBudget.toLocaleString('en-IN')}`,
          createdAt: newCmp.createdAt.toISOString()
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
