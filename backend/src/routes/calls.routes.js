const { prisma } = require('../lib/prisma');
const { requirePermission } = require('../lib/auth');

async function callsRoutes(fastify, options) {
  // GET /api/calls - Scoped to organization
  fastify.get('/api/calls', {
    preHandler: [fastify.authenticate, requirePermission('calls', 'view')]
  }, async (request, reply) => {
    try {
      const orgId = request.user.organizationId;
      const calls = await prisma.call.findMany({
        where: { organizationId: orgId },
        include: {
          caller: {
            include: { user: { select: { name: true } } }
          },
          lead: { select: { name: true, phone: true } }
        },
        orderBy: { createdAt: 'desc' }
      });

      const formatted = calls.map(c => {
        const mins = Math.floor((c.duration || 60) / 60);
        const secs = (c.duration || 60) % 60;
        return {
          id: c.id,
          agent: c.caller?.user?.name || 'Agent',
          lead: c.lead?.name || 'Direct Contact',
          phone: c.phoneNumber,
          duration: `${mins}m ${secs}s`,
          outcome: c.outcome || 'Connected',
          time: new Date(c.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };
      });

      return reply.send({ success: true, data: formatted });
    } catch (err) {
      fastify.log.error(err);
      return reply.status(500).send({ success: false, error: 'Failed to fetch call logs' });
    }
  });

  // POST /api/calls - Scoped to organization
  fastify.post('/api/calls', {
    preHandler: [fastify.authenticate, requirePermission('calls', 'create')]
  }, async (request, reply) => {
    try {
      const orgId = request.user.organizationId;
      const memberId = request.user.memberId;
      const { phoneNumber, outcome, duration, notes, leadId } = request.body || {};

      if (!phoneNumber || typeof phoneNumber !== 'string' || phoneNumber.trim().length < 5) {
        return reply.status(400).send({ success: false, error: 'Valid phone number is required' });
      }

      let matchedLead = null;
      if (leadId) {
        matchedLead = await prisma.lead.findFirst({
          where: { id: leadId, organizationId: orgId },
          select: { id: true, name: true }
        });
        if (!matchedLead) {
          return reply.status(404).send({ success: false, error: 'Target lead does not belong to your organization' });
        }
      } else {
        const cleanDigits = phoneNumber.replace(/[\s-]/g, '');
        matchedLead = await prisma.lead.findFirst({
          where: {
            organizationId: orgId,
            OR: [{ phone: phoneNumber.trim() }, { phone: cleanDigits }]
          },
          select: { id: true, name: true }
        });
      }

      const newCall = await prisma.call.create({
        data: {
          organizationId: orgId,
          phoneNumber: phoneNumber.trim(),
          outcome: outcome ? outcome.trim() : 'Interested - Send Proposal',
          duration: parseInt(duration, 10) || 120,
          notes: notes ? notes.trim() : '',
          leadId: matchedLead?.id || null,
          callerId: memberId,
          status: 'completed'
        }
      });

      // Log activity
      await prisma.activityLog.create({
        data: {
          organizationId: orgId,
          memberId: memberId,
          action: 'call_logged',
          entity: 'call',
          entityId: newCall.id,
          details: { message: `Logged call with ${newCall.phoneNumber}: ${newCall.outcome}` }
        }
      });

      const mins = Math.floor((newCall.duration || 60) / 60);
      const secs = (newCall.duration || 60) % 60;

      return reply.status(201).send({
        success: true,
        data: {
          id: newCall.id,
          agent: request.user.name,
          lead: matchedLead?.name || 'Direct Contact',
          phone: newCall.phoneNumber,
          duration: `${mins}m ${secs}s`,
          outcome: newCall.outcome,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      });
    } catch (err) {
      fastify.log.error(err);
      return reply.status(500).send({ success: false, error: 'Failed to record call log' });
    }
  });
}

module.exports = callsRoutes;
