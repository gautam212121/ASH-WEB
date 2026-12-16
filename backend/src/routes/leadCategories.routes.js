const { prisma } = require('../lib/prisma');
const { requirePermission, requireOwnerOrPermission } = require('../lib/auth');

function serializeCategory(cat, stats = { total: 0, new: 0, won: 0 }) {
  return {
    id: cat.id,
    name: cat.name,
    slug: cat.slug,
    description: cat.description || '',
    icon: cat.icon || 'grid',
    color: cat.color || '#059669',
    subTypes: Array.isArray(cat.subTypes) ? cat.subTypes : [],
    fieldsSchema: Array.isArray(cat.fieldsSchema) ? cat.fieldsSchema : [],
    pipelineStages: Array.isArray(cat.pipelineStages)
      ? cat.pipelineStages
      : ['new', 'contacted', 'qualified', 'negotiation', 'won', 'lost'],
    defaultAssigneeId: cat.defaultAssigneeId || null,
    defaultAssigneeName: cat.defaultAssignee?.user?.name || null,
    isSystem: cat.isSystem,
    isActive: cat.isActive,
    sortOrder: cat.sortOrder,
    metaConnectionCount: cat._count?.metaConnections || 0,
    leadStats: stats,
    createdAt: cat.createdAt,
    updatedAt: cat.updatedAt
  };
}

function slugify(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 60);
}

function normalizeSubTypes(input) {
  if (!Array.isArray(input)) return [];
  const seen = new Set();
  const result = [];
  for (const item of input) {
    const label = typeof item === 'string'
      ? item.trim()
      : String(item?.label || '').trim();
    if (!label) continue;
    const key = slugify(typeof item === 'object' && item?.key ? item.key : label);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    result.push({ key, label: label.slice(0, 80) });
  }
  return result.slice(0, 20);
}

function normalizeFieldsSchema(input) {
  if (!Array.isArray(input)) return [];
  const allowedTypes = new Set(['text', 'number', 'select', 'date', 'textarea']);
  const seen = new Set();
  const result = [];
  for (const item of input) {
    if (!item || typeof item !== 'object') continue;
    const label = String(item.label || '').trim().slice(0, 80);
    if (!label) continue;
    const key = slugify(item.key || label);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    const type = allowedTypes.has(item.type) ? item.type : 'text';
    const options = type === 'select' && Array.isArray(item.options)
      ? item.options.map(o => String(o).trim()).filter(Boolean).slice(0, 30)
      : undefined;
    result.push({
      key,
      label,
      type,
      ...(options ? { options } : {}),
      required: Boolean(item.required),
      placeholder: item.placeholder ? String(item.placeholder).trim().slice(0, 120) : undefined,
      appliesToSubType: item.appliesToSubType ? slugify(item.appliesToSubType) : undefined
    });
  }
  return result.slice(0, 30);
}

async function leadCategoriesRoutes(fastify) {
  // GET /api/public/lead-categories - Public active categories for website forms
  fastify.get('/api/public/lead-categories', async (request, reply) => {
    try {
      const { resolvePublicLeadOrganization } = await import('../lib/publicOrg.js');
      const resolved = await resolvePublicLeadOrganization(
        prisma,
        process.env.PUBLIC_LEAD_ORGANIZATION_ID,
        fastify.log
      );

      if (!resolved?.organization?.id) {
        return reply.send({ success: true, data: [] });
      }
      const publicOrg = resolved.organization;

      const categories = await prisma.leadCategory.findMany({
        where: { organizationId: publicOrg.id, isActive: true },
        select: {
          id: true,
          name: true,
          slug: true,
          description: true,
          color: true,
          subTypes: true,
          fieldsSchema: true
        },
        orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }]
      });

      return reply.send({ success: true, data: categories });
    } catch (err) {
      fastify.log.error(err);
      return reply.status(500).send({ success: false, error: 'Failed to load public categories' });
    }
  });

  // GET /api/lead-categories - Returns user-created categories with live lead counts
  fastify.get('/api/lead-categories', {
    preHandler: [fastify.authenticate]
  }, async (request, reply) => {
    try {
      const orgId = request.user.organizationId;
      const includeInactive = request.query?.includeInactive === 'true';

      const where = { organizationId: orgId };
      if (!includeInactive) {
        where.isActive = true;
      }

      // Enforce category scope for non-owners if member has categoryScope === 'selected'
      if (!request.user.isOwner && request.query?.allForAdmin !== 'true') {
        const member = await prisma.organizationMember.findFirst({
          where: { id: request.user.memberId, organizationId: orgId },
          include: {
            categoryAccesses: {
              where: { canView: true },
              select: { categoryId: true }
            }
          }
        });
        if (member?.categoryScope === 'selected') {
          const allowedIds = member.categoryAccesses.map(a => a.categoryId);
          where.id = { in: allowedIds.length ? allowedIds : ['__none__'] };
        }
      }

      const [categories, leadCounts] = await Promise.all([
        prisma.leadCategory.findMany({
          where,
          include: {
            defaultAssignee: {
              include: { user: { select: { name: true, email: true } } }
            },
            _count: {
              select: { metaConnections: true }
            }
          },
          orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }]
        }),
        prisma.lead.groupBy({
          by: ['categoryId', 'status'],
          where: { organizationId: orgId },
          _count: { _all: true }
        })
      ]);

      const statsMap = new Map();
      for (const row of leadCounts) {
        if (!row.categoryId) continue;
        if (!statsMap.has(row.categoryId)) {
          statsMap.set(row.categoryId, { total: 0, new: 0, won: 0 });
        }
        const entry = statsMap.get(row.categoryId);
        entry.total += row._count._all;
        if (row.status === 'new') entry.new += row._count._all;
        if (row.status === 'won') entry.won += row._count._all;
      }

      const formatted = categories.map(cat => serializeCategory(
        cat,
        statsMap.get(cat.id) || { total: 0, new: 0, won: 0 }
      ));

      return reply.send({ success: true, data: formatted });
    } catch (err) {
      fastify.log.error(err);
      return reply.status(500).send({ success: false, error: 'Failed to load lead categories' });
    }
  });

  // POST /api/lead-categories - Create a new dynamic category ("More Category")
  fastify.post('/api/lead-categories', {
    preHandler: [fastify.authenticate, requireOwnerOrPermission('lead_categories', 'create')]
  }, async (request, reply) => {
    try {
      const orgId = request.user.organizationId;
      const body = request.body || {};
      const name = typeof body.name === 'string' ? body.name.trim().slice(0, 80) : '';

      if (!name || name.length < 2) {
        return reply.status(400).send({ success: false, error: 'Category name must be at least 2 characters' });
      }

      const baseSlug = slugify(body.slug || name) || `cat_${Date.now().toString(36)}`;

      const existing = await prisma.leadCategory.findFirst({
        where: {
          organizationId: orgId,
          OR: [{ slug: baseSlug }, { name }]
        }
      });
      if (existing) {
        return reply.status(409).send({ success: false, error: `Category "${name}" already exists` });
      }

      if (body.defaultAssigneeId) {
        const member = await prisma.organizationMember.findFirst({
          where: { id: body.defaultAssigneeId, organizationId: orgId, isActive: true }
        });
        if (!member) {
          return reply.status(400).send({ success: false, error: 'Default assignee not found in your company' });
        }
      }

      const count = await prisma.leadCategory.count({ where: { organizationId: orgId } });
      const created = await prisma.leadCategory.create({
        data: {
          organizationId: orgId,
          name,
          slug: baseSlug,
          description: typeof body.description === 'string' ? body.description.trim().slice(0, 400) : null,
          icon: typeof body.icon === 'string' && body.icon.trim() ? body.icon.trim().slice(0, 40) : 'grid',
          color: typeof body.color === 'string' && /^#[0-9a-fA-F]{3,8}$/.test(body.color.trim())
            ? body.color.trim()
            : '#0f766e',
          subTypes: normalizeSubTypes(body.subTypes),
          fieldsSchema: normalizeFieldsSchema(body.fieldsSchema),
          pipelineStages: Array.isArray(body.pipelineStages) && body.pipelineStages.length
            ? body.pipelineStages.map(s => slugify(s)).filter(Boolean)
            : ['new', 'contacted', 'qualified', 'negotiation', 'won', 'lost'],
          defaultAssigneeId: body.defaultAssigneeId || null,
          isSystem: false,
          isActive: true,
          sortOrder: count + 1
        },
        include: {
          defaultAssignee: { include: { user: { select: { name: true } } } },
          _count: { select: { metaConnections: true } }
        }
      });

      await prisma.activityLog.create({
        data: {
          organizationId: orgId,
          memberId: request.user.memberId,
          action: 'lead_category_created',
          entity: 'lead_category',
          entityId: created.id,
          details: { message: `Added new lead category "${created.name}"` }
        }
      });

      return reply.status(201).send({ success: true, data: serializeCategory(created) });
    } catch (err) {
      fastify.log.error(err);
      return reply.status(500).send({ success: false, error: 'Failed to create lead category' });
    }
  });

  // PATCH /api/lead-categories/:id - Update category, subtypes, custom fields, or active status
  fastify.patch('/api/lead-categories/:id', {
    preHandler: [fastify.authenticate, requireOwnerOrPermission('lead_categories', 'edit')]
  }, async (request, reply) => {
    try {
      const orgId = request.user.organizationId;
      const { id } = request.params;
      const body = request.body || {};

      const existing = await prisma.leadCategory.findFirst({
        where: { id, organizationId: orgId }
      });
      if (!existing) {
        return reply.status(404).send({ success: false, error: 'Lead category not found' });
      }

      if (body.defaultAssigneeId) {
        const member = await prisma.organizationMember.findFirst({
          where: { id: body.defaultAssigneeId, organizationId: orgId, isActive: true }
        });
        if (!member) {
          return reply.status(400).send({ success: false, error: 'Default assignee not found in your company' });
        }
      }

      const updateData = {};
      if (typeof body.name === 'string' && body.name.trim().length >= 2) {
        updateData.name = body.name.trim().slice(0, 80);
      }
      if (body.description !== undefined) {
        updateData.description = typeof body.description === 'string' ? body.description.trim().slice(0, 400) : null;
      }
      if (typeof body.icon === 'string' && body.icon.trim()) {
        updateData.icon = body.icon.trim().slice(0, 40);
      }
      if (typeof body.color === 'string' && /^#[0-9a-fA-F]{3,8}$/.test(body.color.trim())) {
        updateData.color = body.color.trim();
      }
      if (body.subTypes !== undefined) {
        updateData.subTypes = normalizeSubTypes(body.subTypes);
      }
      if (body.fieldsSchema !== undefined) {
        updateData.fieldsSchema = normalizeFieldsSchema(body.fieldsSchema);
      }
      if (body.defaultAssigneeId !== undefined) {
        updateData.defaultAssigneeId = body.defaultAssigneeId || null;
      }
      if (typeof body.isActive === 'boolean') {
        updateData.isActive = body.isActive;
      }
      if (typeof body.sortOrder === 'number' && Number.isFinite(body.sortOrder)) {
        updateData.sortOrder = Math.max(0, Math.floor(body.sortOrder));
      }

      const updated = await prisma.leadCategory.update({
        where: { id: existing.id },
        data: updateData,
        include: {
          defaultAssignee: { include: { user: { select: { name: true } } } },
          _count: { select: { metaConnections: true } }
        }
      });

      await prisma.activityLog.create({
        data: {
          organizationId: orgId,
          memberId: request.user.memberId,
          action: 'lead_category_updated',
          entity: 'lead_category',
          entityId: updated.id,
          details: { message: `Updated lead category "${updated.name}"` }
        }
      });

      return reply.send({ success: true, data: serializeCategory(updated) });
    } catch (err) {
      fastify.log.error(err);
      return reply.status(500).send({ success: false, error: 'Failed to update lead category' });
    }
  });

  // DELETE /api/lead-categories/:id - Delete category while preserving existing leads under All Leads
  fastify.delete('/api/lead-categories/:id', {
    preHandler: [fastify.authenticate, requireOwnerOrPermission('lead_categories', 'delete')]
  }, async (request, reply) => {
    try {
      const orgId = request.user.organizationId;
      const { id } = request.params;

      const existing = await prisma.leadCategory.findFirst({
        where: { id, organizationId: orgId }
      });
      if (!existing) {
        return reply.status(404).send({ success: false, error: 'Lead category not found' });
      }

      const linkedLeads = await prisma.$transaction(async tx => {
        const leadCount = await tx.lead.count({
          where: { organizationId: orgId, categoryId: existing.id }
        });
        if (leadCount > 0) {
          await tx.lead.updateMany({
            where: { organizationId: orgId, categoryId: existing.id },
            data: { categoryId: null }
          });
        }

        await tx.metaConnection.updateMany({
          where: { organizationId: orgId, categoryId: existing.id },
          data: { categoryId: null }
        });

        await tx.memberCategoryAccess.deleteMany({
          where: { categoryId: existing.id }
        });

        await tx.leadCategory.delete({ where: { id: existing.id } });

        await tx.activityLog.create({
          data: {
            organizationId: orgId,
            memberId: request.user.memberId,
            action: 'lead_category_deleted',
            entity: 'lead_category',
            entityId: existing.id,
            details: {
              message: `Deleted lead category "${existing.name}"`,
              preservedLeads: leadCount
            }
          }
        });

        return leadCount;
      });

      return reply.send({
        success: true,
        preservedLeads: linkedLeads,
        message: linkedLeads > 0
          ? `Deleted "${existing.name}". Its ${linkedLeads} existing lead(s) remain preserved under All Leads.`
          : `Lead category "${existing.name}" deleted successfully.`
      });
    } catch (err) {
      fastify.log.error(err);
      return reply.status(500).send({ success: false, error: 'Failed to delete lead category' });
    }
  });
}

module.exports = leadCategoriesRoutes;
