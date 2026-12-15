/**
 * Shared public organization lookup for unauthenticated landing-page forms
 * and public category endpoints.
 */

const ACTIVE_OWNER_INCLUDE = {
  members: {
    where: { isActive: true },
    orderBy: [{ isOwner: 'desc' }, { joinedAt: 'asc' }],
    take: 1
  }
};

/**
 * Resolves an active organization and its fallback owner/assignee for public
 * lead capture and public category listing.
 *
 * If an explicit `configuredOrgId` is missing from the database or has no active
 * members, it logs a warning (if logger provided) and falls back to `leadpro-hq`
 * or the earliest active organization so public lead capture never dead-ends on
 * a stale environment variable.
 */
export async function resolvePublicLeadOrganization(
  prismaClient,
  configuredOrgId = process.env.PUBLIC_LEAD_ORGANIZATION_ID,
  logger = null
) {
  const trimmedOrgId = typeof configuredOrgId === 'string' ? configuredOrgId.trim() : '';

  if (trimmedOrgId) {
    const configured = await prismaClient.organization.findUnique({
      where: { id: trimmedOrgId },
      include: ACTIVE_OWNER_INCLUDE
    });
    if (configured && configured.members?.length > 0) {
      return { organization: configured, owner: configured.members[0] };
    }
    logger?.warn?.(
      { configuredOrgId: trimmedOrgId },
      'Configured PUBLIC_LEAD_ORGANIZATION_ID not found or has no active members; falling back to default active organization'
    );
  }

  const defaultSlugOrg = await prismaClient.organization.findFirst({
    where: {
      slug: 'leadpro-hq',
      members: { some: { isActive: true } }
    },
    include: ACTIVE_OWNER_INCLUDE
  });
  if (defaultSlugOrg && defaultSlugOrg.members?.length > 0) {
    return { organization: defaultSlugOrg, owner: defaultSlugOrg.members[0] };
  }

  const fallbackOrg = await prismaClient.organization.findFirst({
    where: {
      members: { some: { isActive: true } }
    },
    orderBy: { createdAt: 'asc' },
    include: ACTIVE_OWNER_INCLUDE
  });
  if (fallbackOrg && fallbackOrg.members?.length > 0) {
    return { organization: fallbackOrg, owner: fallbackOrg.members[0] };
  }

  return null;
}
