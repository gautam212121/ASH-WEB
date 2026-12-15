const crypto = require('node:crypto');
const { prisma } = require('../lib/prisma');
const { requireOwnerOrPermission, requirePermission } = require('../lib/auth');
const { buildDefaultFieldMapping } = require('../lib/defaultCategories');

function maskSecret(val) {
  if (!val || typeof val !== 'string') return '';
  if (val.length <= 8) return '••••••••';
  return `${val.slice(0, 4)}••••${val.slice(-4)}`;
}

function serializeMetaConnection(conn) {
  return {
    id: conn.id,
    slotNumber: conn.slotNumber,
    name: conn.name,
    categoryId: conn.categoryId || null,
    categoryName: conn.category?.name || 'Unmapped',
    categorySlug: conn.category?.slug || '',
    categoryColor: conn.category?.color || '#64748b',
    defaultSubType: conn.defaultSubType || '',
    metaAppId: conn.metaAppId || '',
    hasAppSecret: Boolean(conn.metaAppSecret),
    appSecretPreview: maskSecret(conn.metaAppSecret),
    pageId: conn.pageId || '',
    pageName: conn.pageName || '',
    adAccountId: conn.adAccountId || '',
    pixelId: conn.pixelId || '',
    whatsappPhoneId: conn.whatsappPhoneId || '',
    formIds: Array.isArray(conn.formIds) ? conn.formIds : [],
    hasAccessToken: Boolean(conn.accessToken),
    accessTokenPreview: maskSecret(conn.accessToken),
    verifyToken: conn.verifyToken || '',
    fieldMapping: conn.fieldMapping && typeof conn.fieldMapping === 'object' ? conn.fieldMapping : {},
    autoAssignMemberId: conn.autoAssignMemberId || null,
    autoAssignMemberName: conn.autoAssignMember?.user?.name || null,
    status: conn.status || 'draft',
    lastSyncedAt: conn.lastSyncedAt ? conn.lastSyncedAt.toISOString() : null,
    totalLeadsSynced: conn.totalLeadsSynced || 0,
    lastError: conn.lastError || '',
    recentLogs: (conn.syncLogs || []).map(log => ({
      id: log.id,
      status: log.status,
      leadsReceived: log.leadsReceived,
      leadsCreated: log.leadsCreated,
      message: log.message || '',
      createdAt: log.createdAt.toISOString()
    })),
    createdAt: conn.createdAt.toISOString(),
    updatedAt: conn.updatedAt.toISOString()
  };
}

function extractMappedLeadFields(fieldValues, mapping = {}, defaultSubType = '') {
  const flat = {};
  if (Array.isArray(fieldValues)) {
    for (const item of fieldValues) {
      if (!item?.name) continue;
      const key = String(item.name).trim().toLowerCase();
      const val = Array.isArray(item.values) ? item.values.join(', ') : String(item.value || '');
      flat[key] = val.trim();
    }
  } else if (fieldValues && typeof fieldValues === 'object') {
    for (const [k, v] of Object.entries(fieldValues)) {
      flat[String(k).trim().toLowerCase()] = String(v ?? '').trim();
    }
  }

  const mapped = {
    name: '',
    phone: '',
    email: '',
    company: '',
    subType: defaultSubType || '',
    categoryData: {}
  };

  for (const [metaField, targetPath] of Object.entries(mapping || {})) {
    const val = flat[String(metaField).trim().toLowerCase()];
    if (!val || !targetPath) continue;
    if (targetPath === 'name') mapped.name = val;
    else if (targetPath === 'phone') mapped.phone = val;
    else if (targetPath === 'email') mapped.email = val.toLowerCase();
    else if (targetPath === 'company') mapped.company = val;
    else if (targetPath === 'subType') mapped.subType = val.toLowerCase().replace(/[^a-z0-9]+/g, '_');
    else if (targetPath.startsWith('categoryData.')) {
      const subKey = targetPath.slice('categoryData.'.length);
      if (subKey) mapped.categoryData[subKey] = val;
    }
  }

  // Fallback heuristics for standard Meta Lead Ads keys
  if (!mapped.name) mapped.name = flat.full_name || flat.name || `${flat.first_name || ''} ${flat.last_name || ''}`.trim() || 'Meta Lead';
  if (!mapped.phone) mapped.phone = flat.phone_number || flat.phone || flat.mobile || '';
  if (!mapped.email) mapped.email = (flat.email || flat.email_address || '').toLowerCase();
  if (!mapped.company) mapped.company = flat.company_name || flat.company || '';

  return { mapped, rawFlat: flat };
}

async function importMetaLeadIntoCrm(tx, { conn, fieldData, metaLeadId = null, metaFormId = null, rawPayload = null }) {
  const formList = Array.isArray(conn.formIds) ? conn.formIds : [];
  const matchedForm = metaFormId ? formList.find(f => f.formId === metaFormId) : null;
  const resolvedSubType = matchedForm?.subType || conn.defaultSubType || '';

  const { mapped, rawFlat } = extractMappedLeadFields(fieldData, conn.fieldMapping || {}, resolvedSubType);
  const cleanPhone = String(mapped.phone || '').replace(/[\s-]/g, '').slice(0, 24);
  const cleanEmail = mapped.email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mapped.email) ? mapped.email : null;

  // Duplicate check by metaLeadId, phone, or email
  const orChecks = [];
  if (metaLeadId) orChecks.push({ metaLeadId });
  if (cleanPhone) orChecks.push({ phone: cleanPhone });
  if (cleanEmail) orChecks.push({ email: cleanEmail });

  if (orChecks.length > 0) {
    const duplicate = await tx.lead.findFirst({
      where: {
        organizationId: conn.organizationId,
        OR: orChecks
      }
    });
    if (duplicate) {
      return { created: false, duplicate: true, lead: duplicate };
    }
  }

  let assigneeId = conn.autoAssignMemberId || conn.category?.defaultAssigneeId || null;
  if (!assigneeId) {
    const ownerMember = await tx.organizationMember.findFirst({
      where: { organizationId: conn.organizationId, isActive: true },
      orderBy: [{ isOwner: 'desc' }, { joinedAt: 'asc' }],
      select: { id: true }
    });
    assigneeId = ownerMember?.id;
  }

  const lead = await tx.lead.create({
    data: {
      organizationId: conn.organizationId,
      categoryId: conn.categoryId || null,
      subType: mapped.subType || resolvedSubType || null,
      categoryData: {
        ...mapped.categoryData,
        metaRawFields: rawFlat
      },
      metaConnectionId: conn.id,
      metaLeadId: metaLeadId || null,
      metaFormId: metaFormId || null,
      name: mapped.name.slice(0, 120) || 'Meta Ad Lead',
      phone: cleanPhone || 'Not Provided',
      email: cleanEmail,
      company: mapped.company || 'Meta Lead Ads',
      source: `Meta Ads (${conn.name})`,
      status: 'new',
      value: 0,
      notes: `Captured via ${conn.name}${metaFormId ? ` (Form: ${metaFormId})` : ''}`,
      createdById: assigneeId
    }
  });

  if (assigneeId) {
    await tx.leadAssignment.create({
      data: { leadId: lead.id, memberId: assigneeId }
    });
    await tx.activityLog.create({
      data: {
        organizationId: conn.organizationId,
        memberId: assigneeId,
        action: 'meta_lead_captured',
        entity: 'lead',
        entityId: lead.id,
        details: {
          message: `Meta lead captured: ${lead.name} via ${conn.name}`,
          metaConnectionId: conn.id,
          categoryId: conn.categoryId,
          rawPayload: rawPayload ? true : false
        }
      }
    });
  }

  return { created: true, duplicate: false, lead };
}

async function metaConnectRoutes(fastify) {
  // GET /api/meta-connections - List all user-configured Meta IDs
  fastify.get('/api/meta-connections', {
    preHandler: [fastify.authenticate, requireOwnerOrPermission('meta_connect', 'view')]
  }, async (request, reply) => {
    try {
      const orgId = request.user.organizationId;

      const items = await prisma.metaConnection.findMany({
        where: { organizationId: orgId },
        include: {
          category: { select: { id: true, name: true, slug: true, color: true } },
          autoAssignMember: { include: { user: { select: { name: true } } } },
          syncLogs: {
            orderBy: { createdAt: 'desc' },
            take: 5
          }
        },
        orderBy: [{ slotNumber: 'asc' }, { createdAt: 'asc' }]
      });

      return reply.send({
        success: true,
        data: items.map(serializeMetaConnection)
      });
    } catch (err) {
      fastify.log.error(err);
      return reply.status(500).send({ success: false, error: 'Failed to load Meta connections' });
    }
  });

  // POST /api/meta-connections - Add another Meta ID slot (4th, 5th, ...)
  fastify.post('/api/meta-connections', {
    preHandler: [fastify.authenticate, requireOwnerOrPermission('meta_connect', 'create')]
  }, async (request, reply) => {
    try {
      const orgId = request.user.organizationId;
      const body = request.body || {};
      const name = typeof body.name === 'string' ? body.name.trim().slice(0, 120) : '';
      if (!name || name.length < 2) {
        return reply.status(400).send({ success: false, error: 'Connection name is required' });
      }

      let category = null;
      if (body.categoryId) {
        category = await prisma.leadCategory.findFirst({
          where: { id: body.categoryId, organizationId: orgId }
        });
        if (!category) {
          return reply.status(400).send({ success: false, error: 'Selected lead category not found' });
        }
      }

      if (body.autoAssignMemberId) {
        const member = await prisma.organizationMember.findFirst({
          where: { id: body.autoAssignMemberId, organizationId: orgId, isActive: true }
        });
        if (!member) {
          return reply.status(400).send({ success: false, error: 'Auto-assign employee not found' });
        }
      }

      const maxSlot = await prisma.metaConnection.aggregate({
        where: { organizationId: orgId },
        _max: { slotNumber: true }
      });

      const created = await prisma.metaConnection.create({
        data: {
          organizationId: orgId,
          slotNumber: (maxSlot._max?.slotNumber || 0) + 1,
          name,
          categoryId: category?.id || null,
          defaultSubType: body.defaultSubType ? String(body.defaultSubType).trim().slice(0, 60) : null,
          metaAppId: body.metaAppId ? String(body.metaAppId).trim().slice(0, 120) : null,
          metaAppSecret: body.metaAppSecret ? String(body.metaAppSecret).trim().slice(0, 200) : null,
          pageId: body.pageId ? String(body.pageId).trim().slice(0, 120) : null,
          pageName: body.pageName ? String(body.pageName).trim().slice(0, 120) : null,
          adAccountId: body.adAccountId ? String(body.adAccountId).trim().slice(0, 120) : null,
          pixelId: body.pixelId ? String(body.pixelId).trim().slice(0, 120) : null,
          whatsappPhoneId: body.whatsappPhoneId ? String(body.whatsappPhoneId).trim().slice(0, 120) : null,
          formIds: Array.isArray(body.formIds) ? body.formIds : [],
          accessToken: body.accessToken ? String(body.accessToken).trim() : null,
          verifyToken: body.verifyToken
            ? String(body.verifyToken).trim().slice(0, 120)
            : `meta_verify_${crypto.randomBytes(8).toString('hex')}`,
          fieldMapping: body.fieldMapping && typeof body.fieldMapping === 'object'
            ? body.fieldMapping
            : buildDefaultFieldMapping(category),
          autoAssignMemberId: body.autoAssignMemberId || null,
          status: body.accessToken && body.pageId ? 'connected' : (body.status || 'draft')
        },
        include: {
          category: { select: { id: true, name: true, slug: true, color: true } },
          autoAssignMember: { include: { user: { select: { name: true } } } },
          syncLogs: { orderBy: { createdAt: 'desc' }, take: 5 }
        }
      });

      await prisma.activityLog.create({
        data: {
          organizationId: orgId,
          memberId: request.user.memberId,
          action: 'meta_connection_created',
          entity: 'meta_connection',
          entityId: created.id,
          details: { message: `Added Meta ID slot "${created.name}"` }
        }
      });

      return reply.status(201).send({ success: true, data: serializeMetaConnection(created) });
    } catch (err) {
      fastify.log.error(err);
      return reply.status(500).send({ success: false, error: 'Failed to create Meta connection' });
    }
  });

  // PATCH /api/meta-connections/:id - Update detailed Meta ID fields, mapping, and secrets
  fastify.patch('/api/meta-connections/:id', {
    preHandler: [fastify.authenticate, requireOwnerOrPermission('meta_connect', 'edit')]
  }, async (request, reply) => {
    try {
      const orgId = request.user.organizationId;
      const { id } = request.params;
      const body = request.body || {};

      const existing = await prisma.metaConnection.findFirst({
        where: { id, organizationId: orgId }
      });
      if (!existing) {
        return reply.status(404).send({ success: false, error: 'Meta connection not found' });
      }

      if (body.categoryId) {
        const cat = await prisma.leadCategory.findFirst({
          where: { id: body.categoryId, organizationId: orgId }
        });
        if (!cat) {
          return reply.status(400).send({ success: false, error: 'Selected lead category not found' });
        }
      }

      if (body.autoAssignMemberId) {
        const member = await prisma.organizationMember.findFirst({
          where: { id: body.autoAssignMemberId, organizationId: orgId, isActive: true }
        });
        if (!member) {
          return reply.status(400).send({ success: false, error: 'Selected auto-assign employee not found' });
        }
      }

      const updateData = {};
      if (typeof body.name === 'string' && body.name.trim().length >= 2) updateData.name = body.name.trim().slice(0, 120);
      if (body.categoryId !== undefined) updateData.categoryId = body.categoryId || null;
      if (body.defaultSubType !== undefined) updateData.defaultSubType = body.defaultSubType ? String(body.defaultSubType).trim().slice(0, 60) : null;
      if (body.metaAppId !== undefined) updateData.metaAppId = body.metaAppId ? String(body.metaAppId).trim().slice(0, 120) : null;
      if (typeof body.metaAppSecret === 'string' && body.metaAppSecret.trim()) {
        updateData.metaAppSecret = body.metaAppSecret.trim().slice(0, 200);
      }
      if (body.pageId !== undefined) updateData.pageId = body.pageId ? String(body.pageId).trim().slice(0, 120) : null;
      if (body.pageName !== undefined) updateData.pageName = body.pageName ? String(body.pageName).trim().slice(0, 120) : null;
      if (body.adAccountId !== undefined) updateData.adAccountId = body.adAccountId ? String(body.adAccountId).trim().slice(0, 120) : null;
      if (body.pixelId !== undefined) updateData.pixelId = body.pixelId ? String(body.pixelId).trim().slice(0, 120) : null;
      if (body.whatsappPhoneId !== undefined) updateData.whatsappPhoneId = body.whatsappPhoneId ? String(body.whatsappPhoneId).trim().slice(0, 120) : null;
      if (Array.isArray(body.formIds)) {
        updateData.formIds = body.formIds
          .filter(f => f && typeof f === 'object')
          .map(f => ({
            formId: String(f.formId || '').trim().slice(0, 120),
            formName: String(f.formName || 'Lead Form').trim().slice(0, 120),
            subType: String(f.subType || '').trim().slice(0, 60)
          }))
          .slice(0, 25);
      }
      if (typeof body.accessToken === 'string' && body.accessToken.trim()) {
        updateData.accessToken = body.accessToken.trim();
      }
      if (typeof body.verifyToken === 'string' && body.verifyToken.trim()) {
        updateData.verifyToken = body.verifyToken.trim().slice(0, 120);
      }
      if (body.fieldMapping && typeof body.fieldMapping === 'object' && !Array.isArray(body.fieldMapping)) {
        updateData.fieldMapping = body.fieldMapping;
      }
      if (body.autoAssignMemberId !== undefined) {
        updateData.autoAssignMemberId = body.autoAssignMemberId || null;
      }
      if (typeof body.status === 'string' && ['draft', 'connected', 'paused', 'error'].includes(body.status)) {
        updateData.status = body.status;
      }

      const updated = await prisma.metaConnection.update({
        where: { id: existing.id },
        data: updateData,
        include: {
          category: { select: { id: true, name: true, slug: true, color: true } },
          autoAssignMember: { include: { user: { select: { name: true } } } },
          syncLogs: { orderBy: { createdAt: 'desc' }, take: 5 }
        }
      });

      await prisma.activityLog.create({
        data: {
          organizationId: orgId,
          memberId: request.user.memberId,
          action: 'meta_connection_updated',
          entity: 'meta_connection',
          entityId: updated.id,
          details: { message: `Updated Meta configuration "${updated.name}"` }
        }
      });

      return reply.send({ success: true, data: serializeMetaConnection(updated) });
    } catch (err) {
      fastify.log.error(err);
      return reply.status(500).send({ success: false, error: 'Failed to update Meta connection' });
    }
  });

  // DELETE /api/meta-connections/:id
  fastify.delete('/api/meta-connections/:id', {
    preHandler: [fastify.authenticate, requireOwnerOrPermission('meta_connect', 'delete')]
  }, async (request, reply) => {
    try {
      const orgId = request.user.organizationId;
      const { id } = request.params;
      const existing = await prisma.metaConnection.findFirst({
        where: { id, organizationId: orgId }
      });
      if (!existing) {
        return reply.status(404).send({ success: false, error: 'Meta connection not found' });
      }
      await prisma.metaConnection.delete({ where: { id: existing.id } });
      return reply.send({ success: true, message: 'Meta connection deleted' });
    } catch (err) {
      fastify.log.error(err);
      return reply.status(500).send({ success: false, error: 'Failed to delete Meta connection' });
    }
  });

  // POST /api/meta-connections/:id/test - Verify Meta Graph API or configuration readiness
  fastify.post('/api/meta-connections/:id/test', {
    preHandler: [fastify.authenticate, requireOwnerOrPermission('meta_connect', 'sync')]
  }, async (request, reply) => {
    try {
      const orgId = request.user.organizationId;
      const { id } = request.params;
      const conn = await prisma.metaConnection.findFirst({
        where: { id, organizationId: orgId }
      });
      if (!conn) {
        return reply.status(404).send({ success: false, error: 'Meta connection not found' });
      }

      let message = 'Configuration validated locally.';
      let status = 'connected';
      let graphVerified = false;

      if (conn.accessToken && conn.pageId) {
        try {
          const resp = await fetch(
            `https://graph.facebook.com/v21.0/${encodeURIComponent(conn.pageId)}?fields=id,name&access_token=${encodeURIComponent(conn.accessToken)}`
          );
          const json = await resp.json().catch(() => ({}));
          if (resp.ok && json.id) {
            graphVerified = true;
            message = `Graph API verified for Page "${json.name || json.id}"`;
          } else {
            status = 'error';
            message = json?.error?.message || `Meta Graph API returned HTTP ${resp.status}`;
          }
        } catch (networkErr) {
          status = 'draft';
          message = `Config saved, but Graph API unreachable from server (${networkErr.message})`;
        }
      } else {
        status = 'draft';
        message = 'Add Page ID and Page Access Token to verify live Graph API handshake.';
      }

      await prisma.$transaction(async tx => {
        await tx.metaConnection.update({
          where: { id: conn.id },
          data: {
            status,
            lastError: status === 'error' ? message : null
          }
        });
        await tx.metaSyncLog.create({
          data: {
            organizationId: orgId,
            metaConnectionId: conn.id,
            status: status === 'error' ? 'error' : 'test',
            leadsReceived: 0,
            leadsCreated: 0,
            message
          }
        });
      });

      return reply.send({ success: true, graphVerified, status, message });
    } catch (err) {
      fastify.log.error(err);
      return reply.status(500).send({ success: false, error: 'Failed to test Meta connection' });
    }
  });

  // POST /api/meta-connections/:id/simulate-lead - Test end-to-end Meta lead mapping & routing
  fastify.post('/api/meta-connections/:id/simulate-lead', {
    preHandler: [fastify.authenticate, requireOwnerOrPermission('meta_connect', 'sync')]
  }, async (request, reply) => {
    try {
      const orgId = request.user.organizationId;
      const { id } = request.params;
      const conn = await prisma.metaConnection.findFirst({
        where: { id, organizationId: orgId },
        include: { category: true }
      });
      if (!conn) {
        return reply.status(404).send({ success: false, error: 'Meta connection not found' });
      }

      const body = request.body || {};
      const dynamicFields = {};
      const categorySubTypes = Array.isArray(conn.category?.subTypes) ? conn.category.subTypes : [];
      if (categorySubTypes.length > 0) {
        dynamicFields.sub_type = body.subType || conn.defaultSubType || categorySubTypes[0].key;
      }
      const categoryFieldsSchema = Array.isArray(conn.category?.fieldsSchema) ? conn.category.fieldsSchema : [];
      for (const field of categoryFieldsSchema) {
        if (!field?.key) continue;
        if (field.type === 'select' && Array.isArray(field.options) && field.options.length > 0) {
          dynamicFields[field.key] = field.options[0];
        } else if (field.type === 'number') {
          dynamicFields[field.key] = '10';
        } else if (field.type === 'date') {
          dynamicFields[field.key] = new Date().toISOString().slice(0, 10);
        } else {
          dynamicFields[field.key] = field.placeholder || `Sample ${field.label || field.key}`;
        }
      }

      const sampleFields = body.fields || {
        full_name: body.name || `Test ${conn.category?.name || 'Meta'} Lead`,
        phone_number: body.phone || `+9198${Math.floor(10000000 + Math.random() * 89999999)}`,
        email: body.email || `meta_${Date.now()}@example.com`,
        ...dynamicFields
      };

      const outcome = await prisma.$transaction(async tx => {
        const res = await importMetaLeadIntoCrm(tx, {
          conn,
          fieldData: sampleFields,
          metaLeadId: `sim_${Date.now()}`,
          metaFormId: body.formId || (Array.isArray(conn.formIds) && conn.formIds[0]?.formId) || null,
          rawPayload: sampleFields
        });

        await tx.metaConnection.update({
          where: { id: conn.id },
          data: {
            lastSyncedAt: new Date(),
            ...(res.created ? { totalLeadsSynced: { increment: 1 } } : {})
          }
        });

        await tx.metaSyncLog.create({
          data: {
            organizationId: orgId,
            metaConnectionId: conn.id,
            status: res.created ? 'success' : 'duplicate',
            leadsReceived: 1,
            leadsCreated: res.created ? 1 : 0,
            message: res.created
              ? `Simulated lead "${res.lead.name}" routed to ${conn.category?.name || 'Uncategorized'}`
              : `Duplicate lead skipped (${res.lead.name})`,
            payloadPreview: sampleFields
          }
        });

        return res;
      });

      return reply.status(outcome.created ? 201 : 200).send({
        success: true,
        created: outcome.created,
        duplicate: outcome.duplicate,
        leadId: outcome.lead.id,
        leadName: outcome.lead.name
      });
    } catch (err) {
      fastify.log.error(err);
      return reply.status(500).send({ success: false, error: 'Failed to simulate Meta lead' });
    }
  });

  // POST /api/meta-connections/:id/sync-now - Pull recent leads from Meta Graph API for configured formIds
  fastify.post('/api/meta-connections/:id/sync-now', {
    preHandler: [fastify.authenticate, requireOwnerOrPermission('meta_connect', 'sync')]
  }, async (request, reply) => {
    try {
      const orgId = request.user.organizationId;
      const { id } = request.params;
      const conn = await prisma.metaConnection.findFirst({
        where: { id, organizationId: orgId },
        include: { category: true }
      });
      if (!conn) {
        return reply.status(404).send({ success: false, error: 'Meta connection not found' });
      }
      if (!conn.accessToken) {
        return reply.status(400).send({ success: false, error: 'Page Access Token is required to sync from Meta Graph API' });
      }
      const forms = (Array.isArray(conn.formIds) ? conn.formIds : []).filter(f => f.formId);
      if (!forms.length) {
        return reply.status(400).send({ success: false, error: 'Add at least one Meta Lead Form ID before syncing' });
      }

      let received = 0;
      let createdCount = 0;
      for (const form of forms) {
        const resp = await fetch(
          `https://graph.facebook.com/v21.0/${encodeURIComponent(form.formId)}/leads?limit=25&access_token=${encodeURIComponent(conn.accessToken)}`
        );
        const json = await resp.json().catch(() => ({}));
        if (!resp.ok) {
          const errMsg = json?.error?.message || `Graph API HTTP ${resp.status}`;
          await prisma.metaSyncLog.create({
            data: {
              organizationId: orgId,
              metaConnectionId: conn.id,
              status: 'error',
              leadsReceived: received,
              leadsCreated: createdCount,
              message: errMsg
            }
          });
          await prisma.metaConnection.update({
            where: { id: conn.id },
            data: { status: 'error', lastError: errMsg }
          });
          return reply.status(502).send({ success: false, error: errMsg });
        }

        const rows = Array.isArray(json.data) ? json.data : [];
        received += rows.length;
        for (const item of rows) {
          const outcome = await prisma.$transaction(tx =>
            importMetaLeadIntoCrm(tx, {
              conn,
              fieldData: item.field_data || [],
              metaLeadId: item.id || null,
              metaFormId: form.formId,
              rawPayload: item
            })
          );
          if (outcome.created) createdCount += 1;
        }
      }

      await prisma.$transaction(async tx => {
        await tx.metaConnection.update({
          where: { id: conn.id },
          data: {
            status: 'connected',
            lastError: null,
            lastSyncedAt: new Date(),
            totalLeadsSynced: { increment: createdCount }
          }
        });
        await tx.metaSyncLog.create({
          data: {
            organizationId: orgId,
            metaConnectionId: conn.id,
            status: 'success',
            leadsReceived: received,
            leadsCreated: createdCount,
            message: `Synced ${createdCount} new lead(s) out of ${received} fetched from Meta`
          }
        });
      });

      return reply.send({
        success: true,
        leadsReceived: received,
        leadsCreated: createdCount
      });
    } catch (err) {
      fastify.log.error(err);
      return reply.status(500).send({ success: false, error: 'Failed to sync leads from Meta' });
    }
  });

  // GET /api/webhooks/meta - Meta Lead Ads webhook verification challenge
  fastify.get('/api/webhooks/meta', async (request, reply) => {
    const mode = request.query?.['hub.mode'];
    const token = request.query?.['hub.verify_token'];
    const challenge = request.query?.['hub.challenge'];

    if (mode !== 'subscribe' || !token || !challenge) {
      return reply.status(400).send({ error: 'Invalid Meta webhook verification parameters' });
    }

    const match = await prisma.metaConnection.findFirst({
      where: { verifyToken: String(token) },
      select: { id: true }
    });

    if (!match) {
      return reply.status(403).send({ error: 'Invalid verify token' });
    }

    return reply.type('text/plain').send(String(challenge));
  });

  // POST /api/webhooks/meta - Live Meta Leadgen webhook receiver
  fastify.post('/api/webhooks/meta', async (request, reply) => {
    try {
      const body = request.body || {};
      const entries = Array.isArray(body.entry) ? body.entry : [];
      let totalCreated = 0;

      for (const entry of entries) {
        const pageId = entry?.id ? String(entry.id) : null;
        const changes = Array.isArray(entry?.changes) ? entry.changes : [];

        for (const change of changes) {
          const val = change?.value || {};
          const formId = val.form_id ? String(val.form_id) : null;
          const leadgenId = val.leadgen_id ? String(val.leadgen_id) : null;
          const resolvedPageId = val.page_id ? String(val.page_id) : pageId;

          const conn = await prisma.metaConnection.findFirst({
            where: {
              ...(resolvedPageId ? { pageId: resolvedPageId } : {}),
              status: { not: 'paused' }
            },
            include: { category: true }
          });
          if (!conn) continue;

          // Verify signature if app secret is configured
          const sigHeader = request.headers['x-hub-signature-256'];
          if (conn.metaAppSecret && sigHeader) {
            const expected = 'sha256=' + crypto
              .createHmac('sha256', conn.metaAppSecret)
              .update(JSON.stringify(body))
              .digest('hex');
            if (sigHeader !== expected) {
              continue;
            }
          }

          let fieldData = val.field_data || null;
          if (!fieldData && leadgenId && conn.accessToken) {
            const resp = await fetch(
              `https://graph.facebook.com/v21.0/${encodeURIComponent(leadgenId)}?access_token=${encodeURIComponent(conn.accessToken)}`
            );
            const json = await resp.json().catch(() => ({}));
            if (resp.ok && json.field_data) {
              fieldData = json.field_data;
            }
          }

          if (!fieldData) continue;

          const outcome = await prisma.$transaction(async tx => {
            const res = await importMetaLeadIntoCrm(tx, {
              conn,
              fieldData,
              metaLeadId: leadgenId,
              metaFormId: formId,
              rawPayload: val
            });
            await tx.metaConnection.update({
              where: { id: conn.id },
              data: {
                status: 'connected',
                lastSyncedAt: new Date(),
                ...(res.created ? { totalLeadsSynced: { increment: 1 } } : {})
              }
            });
            await tx.metaSyncLog.create({
              data: {
                organizationId: conn.organizationId,
                metaConnectionId: conn.id,
                status: res.created ? 'success' : 'duplicate',
                leadsReceived: 1,
                leadsCreated: res.created ? 1 : 0,
                message: res.created
                  ? `Webhook captured lead "${res.lead.name}"`
                  : `Webhook skipped duplicate lead`
              }
            });
            return res;
          });

          if (outcome.created) totalCreated += 1;
        }
      }

      return reply.send({ success: true, created: totalCreated });
    } catch (err) {
      fastify.log.error(err);
      return reply.status(500).send({ success: false, error: 'Webhook processing error' });
    }
  });
}

module.exports = metaConnectRoutes;
