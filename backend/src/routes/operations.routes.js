const { prisma } = require('../lib/prisma');
const { requirePermission } = require('../lib/auth');

function slugify(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

async function operationsRoutes(fastify) {
  // ============================================================
  // 1. AUTOMATION RULES
  // ============================================================
  fastify.get('/api/automations', {
    preHandler: [fastify.authenticate, requirePermission('campaigns', 'view')]
  }, async (request, reply) => {
    try {
      const orgId = request.user.organizationId;
      let rules = await prisma.automationRule.findMany({
        where: { organizationId: orgId },
        orderBy: { createdAt: 'asc' }
      });

      if (rules.length === 0) {
        await prisma.automationRule.createMany({
          data: [
            {
              organizationId: orgId,
              name: 'Auto-Route Meta Ads Leads by Category',
              triggerEvent: 'When lead arrives via Meta ID #1 / #2 / #3',
              actionText: 'Assign to mapped category & default employee automatically',
              isActive: true
            },
            {
              organizationId: orgId,
              name: 'Duplicate Phone & Email Protection',
              triggerEvent: 'When public form or Meta webhook submits a lead',
              actionText: 'Skip duplicate entry and preserve existing lead history',
              isActive: true
            }
          ]
        });
        rules = await prisma.automationRule.findMany({
          where: { organizationId: orgId },
          orderBy: { createdAt: 'asc' }
        });
      }

      return reply.send({
        success: true,
        data: rules.map(r => ({
          id: r.id,
          name: r.name,
          trigger: r.triggerEvent,
          action: r.actionText,
          active: r.isActive,
          createdAt: r.createdAt.toISOString()
        }))
      });
    } catch (err) {
      fastify.log.error(err);
      return reply.status(500).send({ success: false, error: 'Failed to load automation rules' });
    }
  });

  fastify.post('/api/automations', {
    preHandler: [fastify.authenticate, requirePermission('campaigns', 'edit')]
  }, async (request, reply) => {
    try {
      const orgId = request.user.organizationId;
      const { name, trigger, action } = request.body || {};
      if (!name || String(name).trim().length < 2) {
        return reply.status(400).send({ success: false, error: 'Rule name is required' });
      }
      if (!trigger || !action) {
        return reply.status(400).send({ success: false, error: 'Trigger and action are required' });
      }

      const created = await prisma.automationRule.create({
        data: {
          organizationId: orgId,
          name: String(name).trim().slice(0, 120),
          triggerEvent: String(trigger).trim().slice(0, 200),
          actionText: String(action).trim().slice(0, 400),
          isActive: true
        }
      });

      return reply.status(201).send({
        success: true,
        data: {
          id: created.id,
          name: created.name,
          trigger: created.triggerEvent,
          action: created.actionText,
          active: created.isActive,
          createdAt: created.createdAt.toISOString()
        }
      });
    } catch (err) {
      fastify.log.error(err);
      return reply.status(500).send({ success: false, error: 'Failed to create automation rule' });
    }
  });

  fastify.patch('/api/automations/:id/toggle', {
    preHandler: [fastify.authenticate, requirePermission('campaigns', 'edit')]
  }, async (request, reply) => {
    try {
      const orgId = request.user.organizationId;
      const { id } = request.params;
      const rule = await prisma.automationRule.findFirst({ where: { id, organizationId: orgId } });
      if (!rule) {
        return reply.status(404).send({ success: false, error: 'Automation rule not found' });
      }
      const updated = await prisma.automationRule.update({
        where: { id: rule.id },
        data: { isActive: !rule.isActive }
      });
      return reply.send({ success: true, active: updated.isActive });
    } catch (err) {
      fastify.log.error(err);
      return reply.status(500).send({ success: false, error: 'Failed to toggle automation rule' });
    }
  });

  fastify.delete('/api/automations/:id', {
    preHandler: [fastify.authenticate, requirePermission('campaigns', 'delete')]
  }, async (request, reply) => {
    try {
      const orgId = request.user.organizationId;
      const { id } = request.params;
      const rule = await prisma.automationRule.findFirst({ where: { id, organizationId: orgId } });
      if (!rule) {
        return reply.status(404).send({ success: false, error: 'Automation rule not found' });
      }
      await prisma.automationRule.delete({ where: { id: rule.id } });
      return reply.send({ success: true });
    } catch (err) {
      fastify.log.error(err);
      return reply.status(500).send({ success: false, error: 'Failed to delete automation rule' });
    }
  });

  // ============================================================
  // 2. LANDING FORMS (REAL LEAD COUNTS & CONVERSION RATES)
  // ============================================================
  fastify.get('/api/landing-forms', {
    preHandler: [fastify.authenticate, requirePermission('leads', 'view')]
  }, async (request, reply) => {
    try {
      const orgId = request.user.organizationId;
      let forms = await prisma.landingForm.findMany({
        where: { organizationId: orgId },
        orderBy: { createdAt: 'asc' }
      });

      if (forms.length === 0) {
        await prisma.landingForm.createMany({
          data: [
            {
              organizationId: orgId,
              title: 'Main Website Contact Form',
              slug: 'main-website-contact',
              categorySlug: 'web_services',
              sourceTag: 'Landing Page Form',
              path: '/contact'
            },
            {
              organizationId: orgId,
              title: 'E-Commerce Store Inquiry Form',
              slug: 'ecommerce-store-inquiry',
              categorySlug: 'ecommerce',
              sourceTag: 'E-Commerce Form',
              path: '/services'
            },
            {
              organizationId: orgId,
              title: 'TutorConnect Student & Teacher Form',
              slug: 'tutorconnect-intake',
              categorySlug: 'tutorconnect',
              sourceTag: 'TutorConnect Form',
              path: '/contact'
            }
          ],
          skipDuplicates: true
        });
        forms = await prisma.landingForm.findMany({
          where: { organizationId: orgId },
          orderBy: { createdAt: 'asc' }
        });
      }

      const leads = await prisma.lead.findMany({
        where: { organizationId: orgId },
        select: { source: true, status: true, category: { select: { slug: true } } }
      });

      const formatted = forms.map(f => {
        const matching = leads.filter(l => {
          const srcMatch = f.sourceTag && String(l.source || '').toLowerCase() === f.sourceTag.toLowerCase();
          const catMatch = f.categorySlug && l.category?.slug === f.categorySlug && String(l.source || '').toLowerCase().includes('form');
          return srcMatch || catMatch;
        });
        const total = matching.length;
        const won = matching.filter(l => l.status === 'won').length;
        const rate = total > 0 ? `${((won / total) * 100).toFixed(1)}%` : '0.0%';

        return {
          id: f.id,
          title: f.title,
          slug: f.slug,
          categorySlug: f.categorySlug || '',
          subType: f.subType || '',
          sourceTag: f.sourceTag,
          path: f.path || '/contact',
          submissions: total,
          wonCount: won,
          conversion: rate,
          isActive: f.isActive
        };
      });

      return reply.send({ success: true, data: formatted });
    } catch (err) {
      fastify.log.error(err);
      return reply.status(500).send({ success: false, error: 'Failed to load landing forms' });
    }
  });

  fastify.post('/api/landing-forms', {
    preHandler: [fastify.authenticate, requirePermission('leads', 'create')]
  }, async (request, reply) => {
    try {
      const orgId = request.user.organizationId;
      const { title, categorySlug, subType, sourceTag, path } = request.body || {};
      if (!title || String(title).trim().length < 2) {
        return reply.status(400).send({ success: false, error: 'Form title is required' });
      }
      const slug = slugify(title) || `form-${Date.now()}`;
      const existing = await prisma.landingForm.findFirst({
        where: { organizationId: orgId, slug }
      });
      if (existing) {
        return reply.status(409).send({ success: false, error: 'A form with a similar name already exists' });
      }

      const created = await prisma.landingForm.create({
        data: {
          organizationId: orgId,
          title: String(title).trim().slice(0, 120),
          slug,
          categorySlug: categorySlug ? String(categorySlug).trim().slice(0, 60) : null,
          subType: subType ? String(subType).trim().slice(0, 60) : null,
          sourceTag: sourceTag ? String(sourceTag).trim().slice(0, 80) : String(title).trim().slice(0, 80),
          path: path && String(path).startsWith('/') ? String(path).trim().slice(0, 120) : '/contact'
        }
      });

      return reply.status(201).send({
        success: true,
        data: {
          id: created.id,
          title: created.title,
          slug: created.slug,
          categorySlug: created.categorySlug || '',
          subType: created.subType || '',
          sourceTag: created.sourceTag,
          path: created.path,
          submissions: 0,
          wonCount: 0,
          conversion: '0.0%',
          isActive: created.isActive
        }
      });
    } catch (err) {
      fastify.log.error(err);
      return reply.status(500).send({ success: false, error: 'Failed to create landing form' });
    }
  });

  fastify.delete('/api/landing-forms/:id', {
    preHandler: [fastify.authenticate, requirePermission('leads', 'delete')]
  }, async (request, reply) => {
    try {
      const orgId = request.user.organizationId;
      const { id } = request.params;
      const existing = await prisma.landingForm.findFirst({ where: { id, organizationId: orgId } });
      if (!existing) {
        return reply.status(404).send({ success: false, error: 'Landing form not found' });
      }
      await prisma.landingForm.delete({ where: { id: existing.id } });
      return reply.send({ success: true });
    } catch (err) {
      fastify.log.error(err);
      return reply.status(500).send({ success: false, error: 'Failed to delete landing form' });
    }
  });

  // ============================================================
  // 3. WHATSAPP & EMAIL MESSAGE LOGS (REAL DB RECORDS)
  // ============================================================
  fastify.get('/api/messages', {
    preHandler: [fastify.authenticate, requirePermission('campaigns', 'view')]
  }, async (request, reply) => {
    try {
      const orgId = request.user.organizationId;
      const items = await prisma.messageLog.findMany({
        where: { organizationId: orgId },
        include: {
          sender: { include: { user: { select: { name: true } } } }
        },
        orderBy: { createdAt: 'desc' },
        take: 100
      });

      return reply.send({
        success: true,
        data: items.map(m => ({
          id: m.id,
          channel: m.channel,
          to: m.recipient,
          text: m.body,
          status: m.status.charAt(0).toUpperCase() + m.status.slice(1),
          senderName: m.sender?.user?.name || 'Staff',
          time: new Date(m.createdAt).toLocaleString('en-IN', { dateStyle: 'short', timeStyle: 'short' })
        }))
      });
    } catch (err) {
      fastify.log.error(err);
      return reply.status(500).send({ success: false, error: 'Failed to load message history' });
    }
  });

  fastify.post('/api/messages', {
    preHandler: [fastify.authenticate, requirePermission('campaigns', 'create')]
  }, async (request, reply) => {
    try {
      const orgId = request.user.organizationId;
      const memberId = request.user.memberId;
      const { channel, leadId, recipient, body } = request.body || {};

      if (!body || String(body).trim().length < 2) {
        return reply.status(400).send({ success: false, error: 'Message body is required' });
      }

      let resolvedRecipient = typeof recipient === 'string' ? recipient.trim() : '';
      let validLeadId = null;

      if (leadId) {
        const lead = await prisma.lead.findFirst({
          where: { id: String(leadId), organizationId: orgId }
        });
        if (!lead) {
          return reply.status(404).send({ success: false, error: 'Target lead not found' });
        }
        validLeadId = lead.id;
        if (!resolvedRecipient) {
          resolvedRecipient = `${lead.name} (${channel === 'Email' ? (lead.email || lead.phone || 'No Email') : (lead.phone || 'No Phone')})`;
        }
      }

      if (!resolvedRecipient) {
        return reply.status(400).send({ success: false, error: 'Select a target lead or recipient' });
      }

      const created = await prisma.$transaction(async tx => {
        const msg = await tx.messageLog.create({
          data: {
            organizationId: orgId,
            leadId: validLeadId,
            senderId: memberId,
            channel: channel === 'Email' ? 'Email' : 'WhatsApp',
            recipient: resolvedRecipient.slice(0, 200),
            body: String(body).trim().slice(0, 2000),
            status: 'logged'
          }
        });

        await tx.activityLog.create({
          data: {
            organizationId: orgId,
            memberId,
            action: 'message_logged',
            entity: validLeadId ? 'lead' : 'message',
            entityId: validLeadId || msg.id,
            details: { message: `Logged ${msg.channel} outreach to ${msg.recipient}` }
          }
        });

        return msg;
      });

      return reply.status(201).send({
        success: true,
        data: {
          id: created.id,
          channel: created.channel,
          to: created.recipient,
          text: created.body,
          status: 'Logged',
          senderName: request.user.name,
          time: new Date(created.createdAt).toLocaleString('en-IN', { dateStyle: 'short', timeStyle: 'short' })
        }
      });
    } catch (err) {
      fastify.log.error(err);
      return reply.status(500).send({ success: false, error: 'Failed to save message' });
    }
  });
}

module.exports = operationsRoutes;
