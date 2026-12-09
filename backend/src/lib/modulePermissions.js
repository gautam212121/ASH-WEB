const prisma = require('./prisma');
const { PERMISSION_TREE, buildPermissionTreeFromModules } = require('./permissions');

async function getOrganizationPermissionTree(organizationId, options = {}) {
  const db = options.db || prisma;
  const modules = await db.moduleCatalog.findMany({
    where: {
      organizationId,
      ...(options.includeInactive ? {} : { status: 'active', deletedAt: null })
    },
    include: {
      assignments: {
        include: {
          department: { select: { id: true, name: true } }
        }
      }
    },
    orderBy: { name: 'asc' }
  });

  return [...PERMISSION_TREE, ...buildPermissionTreeFromModules(modules)];
}

module.exports = { getOrganizationPermissionTree };
