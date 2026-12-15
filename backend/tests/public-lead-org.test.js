import test from 'node:test';
import assert from 'node:assert/strict';
import { resolvePublicLeadOrganization } from '../src/lib/publicOrg.js';

function createMockPrisma({ orgsById = {}, defaultSlugOrg = null, fallbackOrg = null } = {}) {
  return {
    organization: {
      async findUnique({ where }) {
        return orgsById[where.id] || null;
      },
      async findFirst({ where }) {
        if (where?.slug === 'leadpro-hq') {
          return defaultSlugOrg;
        }
        return fallbackOrg;
      }
    }
  };
}

test('resolvePublicLeadOrganization returns configured org when it exists with an active member', async () => {
  const configuredOrg = {
    id: 'org-configured',
    slug: 'custom-org',
    members: [{ id: 'member-1', isActive: true, isOwner: true }]
  };
  const prisma = createMockPrisma({
    orgsById: { 'org-configured': configuredOrg }
  });

  const resolved = await resolvePublicLeadOrganization(prisma, 'org-configured');
  assert.equal(resolved?.organization?.id, 'org-configured');
  assert.equal(resolved?.owner?.id, 'member-1');
});

test('resolvePublicLeadOrganization falls back when PUBLIC_LEAD_ORGANIZATION_ID is stale or missing', async () => {
  const activeFallback = {
    id: 'org-live',
    slug: 'leadpro-technologies',
    members: [{ id: 'owner-live', isActive: true, isOwner: true }]
  };
  const warnings = [];
  const logger = { warn: (meta, msg) => warnings.push({ meta, msg }) };
  const prisma = createMockPrisma({
    orgsById: {},
    defaultSlugOrg: null,
    fallbackOrg: activeFallback
  });

  const resolved = await resolvePublicLeadOrganization(
    prisma,
    '8fd08eeb-f012-40c9-ade3-b153da1872f1',
    logger
  );
  assert.equal(resolved?.organization?.id, 'org-live');
  assert.equal(resolved?.owner?.id, 'owner-live');
  assert.equal(warnings.length, 1);
});

test('resolvePublicLeadOrganization falls back when configured org exists but has no active members', async () => {
  const emptyOrg = { id: 'org-empty', slug: 'empty', members: [] };
  const slugOrg = {
    id: 'org-hq',
    slug: 'leadpro-hq',
    members: [{ id: 'owner-hq', isActive: true, isOwner: true }]
  };
  const prisma = createMockPrisma({
    orgsById: { 'org-empty': emptyOrg },
    defaultSlugOrg: slugOrg
  });

  const resolved = await resolvePublicLeadOrganization(prisma, 'org-empty');
  assert.equal(resolved?.organization?.id, 'org-hq');
  assert.equal(resolved?.owner?.id, 'owner-hq');
});

test('resolvePublicLeadOrganization returns null only when no active organization exists in DB', async () => {
  const prisma = createMockPrisma();
  const resolved = await resolvePublicLeadOrganization(prisma, 'missing-id');
  assert.equal(resolved, null);
});
