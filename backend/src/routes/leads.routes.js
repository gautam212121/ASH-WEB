const { prisma } = require('../lib/prisma');
const { requirePermission, getMemberPermissions } = require('../lib/auth');

const ALLOWED_STATUSES = ['new', 'contacted', 'qualified', 'negotiation', 'won', 'lost'];
const publicLeadAttempts = new Map();

function cleanText(val, maxLen = 200) {
  if (typeof val !== 'string') return '';
  return val.replace(/[\u0000-\u001F\u007F]/g, ' ').trim().slice(0, maxLen);
}

async function resolvePublicLeadOrgId() {
  if (process.env.PUBLIC_LEAD_ORGANIZATION_ID) {
    return process.env.PUBLIC_LEAD_ORGANIZATION_ID.trim();
  }
  const defaultOrg = await prisma.organization.findFirst({
    where: { slug: 'leadpro-hq' },
    select: { id: true }
  }) || await prisma.organization.findFirst({
    orderBy: { createdAt: 'asc' },
    select: { id: true }
  });
  return defaultOrg?.id || null;
}

async function leadsRoutes(fastify, options) {
  // Public landing-page capture. Uses PUBLIC_LEAD_ORGANIZATION_ID if set,
  // or falls back to the primary seeded organization in MySQL.
  fastify.post('/api/leads/public', async (request, reply) => {
    try {
      const now = Date.now();
      if (publicLeadAttempts.size > 5000) {
        for (const [k, v] of publicLeadAttempts.entries()) {
          if (now >= v.resetAt) publicLeadAttempts.delete(k);
        }
      }
      const ip = request.ip || 'unknown';
      const attempt = publicLeadAttempts.get(ip);
      if (attempt && now < attempt.resetAt && attempt.count >= 20) {
        return reply.status(429).send({ success: false, error: 'Too many enquiries. Please try again later.' });
      }
      if (!attempt || now >= attempt.resetAt) {
        publicLeadAttempts.set(ip, { count: 1, resetAt: now + 60 * 60 * 1000 });
      } else {
        attempt.count += 1;
      }

      const organizationId = await resolvePublicLeadOrgId();
      if (!organizationId) {
        fastify.log.error('No organization available for public lead capture');
        return reply.status(503).send({ success: false, error: 'Lead capture is temporarily unavailable.' });
      }

      const body = request.body || {};
      const name = cleanText(body.name, 120);
      const rawPhone = cleanText(body.phone, 24);
      const cleanPhone = rawPhone.replace(/[\s-]/g, '');
      const company = cleanText(body.company, 160);
      const cleanEmail = body.email ? cleanText(body.email, 160).toLowerCase() : null;
      const requirement = cleanText(body.requirement, 200);
      const budget = cleanText(body.budget, 100);
      const source = cleanText(body.source, 80) || 'Website Landing Page';
      const campaign = cleanText(body.campaign, 120);
      const adName = cleanText(body.adName, 120);
      const utmSource = cleanText(body.utmSource, 100);
      const utmMedium = cleanText(body.utmMedium, 100);
      const utmCampaign = cleanText(body.utmCampaign, 120);
      const utmContent = cleanText(body.utmContent, 120);

      if (!name || name.length < 2) {
        return reply.status(400).send({ success: false, error: 'Name is required (at least 2 characters).' });
      }
      if (!cleanPhone || !/^\+?\d{10,15}$/.test(cleanPhone)) {
        return reply.status(400).send({ success: false, error: 'A valid mobile number is required.' });
      }
      if (cleanEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
        return reply.status(400).send({ success: false, error: 'Please provide a valid email address.' });
      }

      const organization = await prisma.organization.findUnique({
        where: { id: organizationId },
        include: {
          members: {
            where: { isActive: true },
            orderBy: { joinedAt: 'asc' },
            take: 1
          }
        }
      });

      const owner = organization?.members?.[0];
      if (!organization || !owner) {
        fastify.log.error({ organizationId }, 'Public lead organization or owner was not found');
        return reply.status(503).send({ success: false, error: 'Lead capture is temporarily unavailable.' });
      }

      const duplicate = await prisma.lead.findFirst({
        where: {
          organizationId,
          OR: [
            { phone: cleanPhone },
            ...(cleanEmail ? [{ email: cleanEmail }] : [])
          ]
        }
      });

      if (duplicate) {
        return reply.status(200).send({
          success: true,
          duplicate: true,
          message: 'Your enquiry has already been received. Our team will contact you shortly.'
        });
      }

      const lead = await prisma.$transaction(async tx => {
        const created = await tx.lead.create({
          data: {
            organizationId,
            name,
            phone: cleanPhone,
            email: cleanEmail,
            company: company || null,
            source,
            notes: [
              requirement && `Requirement: ${requirement}`,
              budget && `Budget: ${budget}`,
              campaign && `Campaign: ${campaign}`,
              adName && `Ad: ${adName}`,
              utmSource && `UTM source: ${utmSource}`,
              utmMedium && `UTM medium: ${utmMedium}`,
              utmCampaign && `UTM campaign: ${utmCampaign}`,
              utmContent && `UTM content: ${utmContent}`
            ].filter(Boolean).join('\n') || null,
            createdById: owner.id
          }
        });

        await tx.leadAssignment.create({
          data: { leadId: created.id, memberId: owner.id }
        });

        await tx.activityLog.create({
          data: {
            organizationId,
            memberId: owner.id,
            action: 'public_lead_created',
            entity: 'lead',
            entityId: created.id,
            details: { message: `New public enquiry from ${created.name}` }
          }
        });

        return created;
      });

      return reply.status(201).send({
        success: true,
        data: { id: lead.id },
        message: 'Your enquiry has been received.'
      });
    } catch (err) {
      fastify.log.error(err);
      return reply.status(500).send({ success: false, error: 'Failed to submit your enquiry.' });
    }
  });

  // GET /api/leads - With search, status filter, organization isolation, and pagination
  fastify.get('/api/leads', {
    preHandler: [fastify.authenticate, requirePermission('leads', 'view')]
  }, async (request, reply) => {
    try {
      const orgId = request.user.organizationId;
      const {
        search = '',
        status = 'All',
        page = '1',
        limit = '50',
        sortBy = 'createdAt',
        sortOrder = 'desc'
      } = request.query || {};

      const pageNum = Math.max(1, parseInt(page, 10) || 1);
      const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 50));
      const skip = (pageNum - 1) * limitNum;

      // Base organization-scoped filter
      const whereClause = {
        organizationId: orgId
      };

      // Non-owners without leads_assign.view / leads.assign permission only see their assigned leads
      if (!request.user.isOwner) {
        const memberPerms = await getMemberPermissions(request.user.memberId);
        const hasOrgWideLeadScope =
          memberPerms.has('*') ||
          memberPerms.has('leads.assign') ||
          memberPerms.has('leads_assign.view') ||
          memberPerms.has('leads_assign.assign');

        if (!hasOrgWideLeadScope) {
          whereClause.assignments = {
            some: { memberId: request.user.memberId }
          };
        }
      }

      // Status filter
      if (status && status !== 'All') {
        whereClause.status = status.toLowerCase();
      }

      // Search across name, phone, email, and company
      if (search && search.trim()) {
        const query = search.trim();
        whereClause.OR = [
          { name: { contains: query } },
          { phone: { contains: query } },
          { email: { contains: query } },
          { company: { contains: query } }
        ];
      }

      const [leads, totalCount] = await Promise.all([
        prisma.lead.findMany({
          where: whereClause,
          include: {
            assignments: {
              include: {
                member: {
                  include: { user: { select: { name: true, email: true } } }
                }
              }
            },
            createdBy: {
              include: { user: { select: { name: true } } }
            }
          },
          orderBy: { [sortBy === 'value' ? 'value' : 'createdAt']: sortOrder === 'asc' ? 'asc' : 'desc' },
          skip,
          take: limitNum
        }),
        prisma.lead.count({ where: whereClause })
      ]);

      const formatted = leads.map(l => ({
        id: l.id,
        name: l.name,
        company: l.company || 'Direct Client',
        phone: l.phone || '',
        email: l.email || '',
        value: Number(l.value || 0),
        status: l.status.charAt(0).toUpperCase() + l.status.slice(1),
        source: l.source || 'Website Form',
        assignedTo: l.assignments[0]?.member?.user?.name || 'Unassigned',
        notes: l.notes || ''
      }));

      return reply.send({
        success: true,
        data: formatted,
        pagination: {
          total: totalCount,
          page: pageNum,
          limit: limitNum,
          totalPages: Math.ceil(totalCount / limitNum) || 1
        }
      });
    } catch (err) {
      fastify.log.error(err);
      return reply.status(500).send({ success: false, error: 'Failed to fetch organization leads' });
    }
  });

  // POST /api/leads - With input validation, duplicate detection, and organization isolation
  fastify.post('/api/leads', {
    preHandler: [fastify.authenticate, requirePermission('leads', 'create')]
  }, async (request, reply) => {
    try {
      const orgId = request.user.organizationId;
      const memberId = request.user.memberId;
      const { name, company, phone, email, value, source, notes, status } = request.body || {};

      // 1. Validation
      if (!name || typeof name !== 'string' || name.trim().length < 2) {
        return reply.status(400).send({ success: false, error: 'Full name is required (minimum 2 characters)' });
      }

      if (!phone || typeof phone !== 'string' || phone.trim().length < 5) {
        return reply.status(400).send({ success: false, error: 'Valid phone number is required (minimum 5 digits)' });
      }

      if (email && typeof email === 'string' && email.trim()) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email.trim())) {
          return reply.status(400).send({ success: false, error: 'Invalid email address format' });
        }
      }

      const leadStatus = status ? status.toLowerCase() : 'new';
      if (!ALLOWED_STATUSES.includes(leadStatus)) {
        return reply.status(400).send({ success: false, error: `Invalid status. Allowed values: ${ALLOWED_STATUSES.join(', ')}` });
      }

      const leadValue = parseFloat(value) || 0;
      if (leadValue < 0) {
        return reply.status(400).send({ success: false, error: 'Lead value cannot be negative' });
      }

      // 2. Duplicate Detection within organization
      const cleanPhone = phone.trim();
      const cleanEmail = email && typeof email === 'string' && email.trim() ? email.trim().toLowerCase() : null;

      const duplicate = await prisma.lead.findFirst({
        where: {
          organizationId: orgId,
          OR: [
            { phone: cleanPhone },
            ...(cleanEmail ? [{ email: cleanEmail }] : [])
          ]
        }
      });

      if (duplicate) {
        return reply.status(409).send({
          success: false,
          error: `A lead with this ${duplicate.phone === cleanPhone ? 'phone number' : 'email'} already exists in your organization (#${duplicate.name})`
        });
      }

      // 3. Atomically create Lead + Assignment + Audit Log using Prisma transaction
      const result = await prisma.$transaction(async (tx) => {
        const newLead = await tx.lead.create({
          data: {
            organizationId: orgId,
            name: name.trim(),
            company: company ? company.trim() : 'Individual Client',
            phone: cleanPhone,
            email: cleanEmail || `${name.trim().toLowerCase().replace(/\s+/g, '')}@gmail.com`,
            value: leadValue || 50000,
            status: leadStatus,
            source: source ? source.trim() : 'Website Form',
            notes: notes ? notes.trim() : 'Lead created via LeadPro CRM',
            createdById: memberId
          }
        });

        await tx.leadAssignment.create({
          data: {
            leadId: newLead.id,
            memberId: memberId
          }
        });

        await tx.activityLog.create({
          data: {
            organizationId: orgId,
            memberId: memberId,
            action: 'lead_created',
            entity: 'lead',
            entityId: newLead.id,
            details: { message: `Created lead ${newLead.name} (${newLead.phone})` }
          }
        });

        return newLead;
      });

      return reply.status(201).send({
        success: true,
        data: {
          id: result.id,
          name: result.name,
          company: result.company,
          phone: result.phone,
          email: result.email,
          value: Number(result.value),
          status: result.status.charAt(0).toUpperCase() + result.status.slice(1),
          source: result.source,
          assignedTo: request.user.name,
          notes: result.notes
        }
      });
    } catch (err) {
      fastify.log.error(err);
      return reply.status(500).send({ success: false, error: 'Failed to create lead record' });
    }
  });

  // PATCH /api/leads/:id - Organization isolation with composite check (id + organizationId)
  fastify.patch('/api/leads/:id', {
    preHandler: [fastify.authenticate, requirePermission('leads', 'edit')]
  }, async (request, reply) => {
    try {
      const orgId = request.user.organizationId;
      const { id } = request.params;
      const { status, name, company, phone, email, value, notes } = request.body || {};

      // 1. Input Validation
      if (status && !ALLOWED_STATUSES.includes(status.toLowerCase())) {
        return reply.status(400).send({ success: false, error: `Invalid status. Allowed values: ${ALLOWED_STATUSES.join(', ')}` });
      }

      if (value !== undefined && parseFloat(value) < 0) {
        return reply.status(400).send({ success: false, error: 'Lead value cannot be negative' });
      }

      // 2. Organization isolation verification
      const existing = await prisma.lead.findFirst({
        where: {
          id,
          organizationId: orgId
        }
      });

      if (!existing) {
        return reply.status(404).send({ success: false, error: 'Lead not found or access denied for your organization' });
      }

      const updateData = {};
      if (status) updateData.status = status.toLowerCase();
      if (name) updateData.name = name.trim();
      if (company !== undefined) updateData.company = company.trim();
      if (phone) updateData.phone = phone.trim();
      if (email) updateData.email = email.trim();
      if (value !== undefined) updateData.value = parseFloat(value) || 0;
      if (notes !== undefined) updateData.notes = notes.trim();

      const updated = await prisma.lead.update({
        where: { id: existing.id },
        data: updateData
      });

      // Audit log
      await prisma.activityLog.create({
        data: {
          organizationId: orgId,
          memberId: request.user.memberId,
          action: 'lead_updated',
          entity: 'lead',
          entityId: updated.id,
          details: { message: `Updated lead ${updated.name} (status: ${updated.status})` }
        }
      });

      return reply.send({ success: true, data: updated });
    } catch (err) {
      fastify.log.error(err);
      return reply.status(500).send({ success: false, error: 'Failed to update lead record' });
    }
  });

  // DELETE /api/leads/:id - Organization isolation with composite check (id + organizationId)
  fastify.delete('/api/leads/:id', {
    preHandler: [fastify.authenticate, requirePermission('leads', 'delete')]
  }, async (request, reply) => {
    try {
      const orgId = request.user.organizationId;
      const { id } = request.params;

      // Organization isolation verification
      const existing = await prisma.lead.findFirst({
        where: {
          id,
          organizationId: orgId
        }
      });

      if (!existing) {
        return reply.status(404).send({ success: false, error: 'Lead not found or access denied for your organization' });
      }

      await prisma.lead.delete({
        where: { id: existing.id }
      });

      // Audit log
      await prisma.activityLog.create({
        data: {
          organizationId: orgId,
          memberId: request.user.memberId,
          action: 'lead_deleted',
          entity: 'lead',
          entityId: existing.id,
          details: { message: `Deleted lead ${existing.name}` }
        }
      });

      return reply.send({ success: true, message: 'Lead deleted successfully' });
    } catch (err) {
      fastify.log.error(err);
      return reply.status(500).send({ success: false, error: 'Failed to delete lead record' });
    }
  });
}

module.exports = leadsRoutes;
