const { prisma } = require('../lib/prisma');
const { requireOwnerOrPermission, requirePermission } = require('../lib/auth');

async function settingsRoutes(fastify, options) {
  // GET /api/settings - Scoped to organization & RBAC protected
  fastify.get('/api/settings', {
    preHandler: [fastify.authenticate, requirePermission('settings', 'view')]
  }, async (request, reply) => {
    try {
      const orgId = request.user.organizationId;
      const org = await prisma.organization.findUnique({
        where: { id: orgId }
      });

      if (!org) {
        return reply.status(404).send({ success: false, error: 'Organization not found' });
      }

      const settings = {
        companyName: org.name,
        gstin: org.settings?.gstin || '27AADCB2234P1Z4',
        email: org.email || 'contact@leadpro.com',
        phone: org.phone || '+91 98765 00000',
        currency: org.settings?.currency || 'INR (₹)',
        autoLeadAssign: org.settings?.autoLeadAssign ?? true,
        callRecording: org.settings?.callRecording ?? true
      };

      return reply.send({ success: true, data: settings });
    } catch (err) {
      fastify.log.error(err);
      return reply.status(500).send({ success: false, error: 'Failed to fetch settings' });
    }
  });

  // PUT /api/settings - Owners or granted Admin Console users
  fastify.put('/api/settings', {
    preHandler: [fastify.authenticate, requireOwnerOrPermission('settings', 'edit')]
  }, async (request, reply) => {
    try {
      const orgId = request.user.organizationId;
      const { companyName, gstin, email, phone, currency, autoLeadAssign, callRecording } = request.body || {};

      const existingOrg = await prisma.organization.findUnique({
        where: { id: orgId }
      });

      if (!existingOrg) {
        return reply.status(404).send({ success: false, error: 'Organization not found' });
      }

      const updated = await prisma.organization.update({
        where: { id: existingOrg.id },
        data: {
          ...(companyName ? { name: companyName.trim() } : {}),
          ...(email ? { email: email.trim() } : {}),
          ...(phone ? { phone: phone.trim() } : {}),
          settings: {
            gstin: gstin ? gstin.trim() : '27AADCB2234P1Z4',
            currency: currency || 'INR (₹)',
            autoLeadAssign: autoLeadAssign ?? true,
            callRecording: callRecording ?? true
          }
        }
      });

      return reply.send({ success: true, message: 'Settings saved in MySQL successfully', data: updated });
    } catch (err) {
      fastify.log.error(err);
      return reply.status(500).send({ success: false, error: 'Failed to save settings' });
    }
  });
}

module.exports = settingsRoutes;
