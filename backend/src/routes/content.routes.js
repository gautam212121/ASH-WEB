const { prisma } = require('../lib/prisma');
const { requireOwnerOrPermission } = require('../lib/auth');
const {
  ALLOWED_CONTENT_KEYS,
  publicMediaUrl,
  normalizeSectionValue,
  mergeSiteContentRows,
  getCollectionFieldForSection,
  upsertSectionItem,
  deleteSectionItem
} = require('../lib/contentHelpers');

async function contentRoutes(fastify) {
  fastify.get('/api/public/content', async (request, reply) => {
    try {
      const rows = await prisma.siteContent.findMany();
      const content = mergeSiteContentRows(rows);
      return reply
        .header('Cache-Control', 'no-store')
        .send({ success: true, data: content });
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({ success: false, error: 'Failed to load website content' });
    }
  });

  fastify.get('/api/public/media/:id', async (request, reply) => {
    try {
      const media = await prisma.siteMedia.findUnique({ where: { id: request.params.id } });
      if (!media) return reply.status(404).send({ error: 'Image not found' });
      return reply
        .type(media.mimeType)
        .header('Cache-Control', 'public, max-age=3600')
        .header('Content-Security-Policy', "default-src 'none'")
        .header('X-Content-Type-Options', 'nosniff')
        .send(media.data);
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({ error: 'Failed to load image' });
    }
  });

  fastify.get('/api/admin/content', {
    preHandler: [fastify.authenticate, requireOwnerOrPermission('admin_website', 'view')]
  }, async (request, reply) => {
    const rows = await prisma.siteContent.findMany({ orderBy: { contentKey: 'asc' } });
    return reply.send({
      success: true,
      data: mergeSiteContentRows(rows)
    });
  });

  fastify.put('/api/admin/content/:key', {
    preHandler: [fastify.authenticate, requireOwnerOrPermission('admin_website', 'edit')]
  }, async (request, reply) => {
    const { key } = request.params;
    if (!ALLOWED_CONTENT_KEYS.includes(key)) {
      return reply.status(400).send({ success: false, error: 'Unsupported content section' });
    }
    const body = request.body;
    if (!body || typeof body !== 'object') {
      return reply.status(400).send({ success: false, error: 'Content must be a JSON object' });
    }
    const value = normalizeSectionValue(key, body);
    const row = await prisma.siteContent.upsert({
      where: { contentKey: key },
      update: { value },
      create: { contentKey: key, value }
    });
    return reply.send({ success: true, data: row.value });
  });

  // Item-level CRUD for hero slides & portfolio cards
  fastify.post('/api/admin/content/:section/items', {
    preHandler: [fastify.authenticate, requireOwnerOrPermission('admin_website', 'edit')]
  }, async (request, reply) => {
    const { section } = request.params;
    if (!getCollectionFieldForSection(section)) {
      return reply.status(400).send({ success: false, error: 'Section does not support items CRUD' });
    }
    if (!request.body || typeof request.body !== 'object') {
      return reply.status(400).send({ success: false, error: 'Item payload must be a JSON object' });
    }
    const existingRow = await prisma.siteContent.findUnique({ where: { contentKey: section } });
    const { nextSectionValue, savedItem } = upsertSectionItem(section, existingRow?.value, request.body);
    await prisma.siteContent.upsert({
      where: { contentKey: section },
      update: { value: nextSectionValue },
      create: { contentKey: section, value: nextSectionValue }
    });
    return reply.status(201).send({ success: true, data: savedItem, section: nextSectionValue });
  });

  fastify.put('/api/admin/content/:section/items/:itemId', {
    preHandler: [fastify.authenticate, requireOwnerOrPermission('admin_website', 'edit')]
  }, async (request, reply) => {
    const { section, itemId } = request.params;
    if (!getCollectionFieldForSection(section)) {
      return reply.status(400).send({ success: false, error: 'Section does not support items CRUD' });
    }
    if (!request.body || typeof request.body !== 'object') {
      return reply.status(400).send({ success: false, error: 'Item payload must be a JSON object' });
    }
    const existingRow = await prisma.siteContent.findUnique({ where: { contentKey: section } });
    const { nextSectionValue, savedItem } = upsertSectionItem(section, existingRow?.value, request.body, itemId);
    await prisma.siteContent.upsert({
      where: { contentKey: section },
      update: { value: nextSectionValue },
      create: { contentKey: section, value: nextSectionValue }
    });
    return reply.send({ success: true, data: savedItem, section: nextSectionValue });
  });

  fastify.delete('/api/admin/content/:section/items/:itemId', {
    preHandler: [fastify.authenticate, requireOwnerOrPermission('admin_website', 'edit')]
  }, async (request, reply) => {
    const { section, itemId } = request.params;
    if (!getCollectionFieldForSection(section)) {
      return reply.status(400).send({ success: false, error: 'Section does not support items CRUD' });
    }
    const existingRow = await prisma.siteContent.findUnique({ where: { contentKey: section } });
    const { found, nextSectionValue } = deleteSectionItem(section, existingRow?.value, itemId);
    if (!found) {
      return reply.status(404).send({ success: false, error: 'Item not found' });
    }
    await prisma.siteContent.upsert({
      where: { contentKey: section },
      update: { value: nextSectionValue },
      create: { contentKey: section, value: nextSectionValue }
    });
    return reply.send({ success: true, section: nextSectionValue });
  });

  fastify.post('/api/admin/media', {
    preHandler: [fastify.authenticate, requireOwnerOrPermission('admin_website', 'edit')]
  }, async (request, reply) => {
    try {
      const file = await request.file();
      if (!file) return reply.status(400).send({ success: false, error: 'Image file is required' });
      if (!['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(file.mimetype)) {
        return reply.status(400).send({ success: false, error: 'Only JPG, PNG, WEBP, and GIF images are supported' });
      }
      const data = await file.toBuffer();
      if (data.length > 5 * 1024 * 1024) {
        return reply.status(400).send({ success: false, error: 'Image must be 5 MB or smaller' });
      }
      const safeFilename = String(file.filename || 'upload').replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 120);
      const media = await prisma.siteMedia.create({
        data: {
          filename: safeFilename,
          mimeType: file.mimetype,
          alt: file.fields?.alt?.value ? String(file.fields.alt.value).slice(0, 160) : null,
          data
        }
      });
      return reply.status(201).send({
        success: true,
        data: { id: media.id, filename: media.filename, alt: media.alt, url: publicMediaUrl(media.id) }
      });
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({ success: false, error: 'Image upload failed' });
    }
  });

  fastify.get('/api/admin/media', {
    preHandler: [fastify.authenticate, requireOwnerOrPermission('admin_website', 'view')]
  }, async (request, reply) => {
    const media = await prisma.siteMedia.findMany({
      select: { id: true, filename: true, mimeType: true, alt: true, createdAt: true },
      orderBy: { createdAt: 'desc' }
    });
    return reply.send({ success: true, data: media.map(item => ({ ...item, url: publicMediaUrl(item.id) })) });
  });

  fastify.delete('/api/admin/media/:id', {
    preHandler: [fastify.authenticate, requireOwnerOrPermission('admin_website', 'edit')]
  }, async (request, reply) => {
    try {
      const existing = await prisma.siteMedia.findUnique({
        where: { id: request.params.id },
        select: { id: true }
      });
      if (!existing) {
        return reply.status(404).send({ success: false, error: 'Image not found' });
      }
      await prisma.siteMedia.delete({ where: { id: request.params.id } });
      return reply.send({ success: true });
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({ success: false, error: 'Failed to delete image' });
    }
  });
}

module.exports = contentRoutes;
