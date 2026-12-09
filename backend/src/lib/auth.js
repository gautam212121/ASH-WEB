const bcrypt = require('bcryptjs');
const prisma = require('./prisma');
const { hasPermission } = require('./permissions');

// Hash password
async function hashPassword(password) {
  return bcrypt.hash(password, 10);
}

// Compare password
async function comparePassword(password, hash) {
  return bcrypt.compare(password, hash);
}

// Get member's effective permissions (role + individual user permission overrides)
async function getMemberPermissions(memberId) {
  const member = await prisma.organizationMember.findUnique({
    where: { id: memberId },
    include: {
      role: {
        include: {
          rolePermissions: {
            where: { granted: true },
            include: { permission: true }
          }
        }
      },
      userPermissions: {
        include: { permission: true }
      }
    }
  });

  if (!member) return new Set();

  const permissions = new Set();

  // 1. Add base permissions from assigned role
  if (member.role && member.role.rolePermissions) {
    for (const rp of member.role.rolePermissions) {
      if (rp.permission) {
        permissions.add(`${rp.permission.module}.${rp.permission.action}`);
      }
    }
  }

  // 2. Apply individual employee permission overrides (Grant or Revoke)
  if (member.userPermissions) {
    for (const up of member.userPermissions) {
      if (up.permission) {
        const key = `${up.permission.module}.${up.permission.action}`;
        if (up.granted) {
          permissions.add(key);
        } else {
          permissions.delete(key);
        }
      }
    }
  }

  return permissions;
}

// Middleware: Fastify auth hook
function registerAuthHooks(app) {
  app.decorate('authenticate', async function (request, reply) {
    try {
      const sessionToken = request.cookies?.leadpro_session;
      if (sessionToken && !request.headers.authorization) {
        request.headers.authorization = `Bearer ${sessionToken}`;
      }
      await request.jwtVerify();
    } catch (err) {
      reply.status(401).send({ error: 'Unauthorized: Invalid or expired token' });
    }
  });
}

// Middleware: require specific permission
function requirePermission(moduleName, actionName) {
  return async (request, reply) => {
    const user = request.user;
    if (!user) {
      return reply.status(401).send({ error: 'Unauthorized' });
    }

    // Owner has full access to everything
    if (user.isOwner) {
      return;
    }

    const permissions = await getMemberPermissions(user.memberId);
    if (!hasPermission(permissions, moduleName, actionName)) {
      return reply.status(403).send({
        error: `Forbidden: You do not have permission for '${moduleName}.${actionName}'`
      });
    }
  };
}

// Middleware: require owner OR explicit granular admin permission
function requireOwnerOrPermission(moduleName, actionName) {
  return async (request, reply) => {
    const user = request.user;
    if (!user) {
      return reply.status(401).send({ error: 'Unauthorized' });
    }
    if (user.isOwner) {
      return;
    }

    const permissions = await getMemberPermissions(user.memberId);
    if (!hasPermission(permissions, moduleName, actionName)) {
      return reply.status(403).send({
        error: `Forbidden: You do not have '${moduleName}.${actionName}' permission`
      });
    }
  };
}

function requireOwnerOrAnyPermission(...checks) {
  return async (request, reply) => {
    const user = request.user;
    if (!user) {
      return reply.status(401).send({ error: 'Unauthorized' });
    }
    if (user.isOwner) return;

    const permissions = await getMemberPermissions(user.memberId);
    if (checks.some(([moduleName, actionName]) => hasPermission(permissions, moduleName, actionName))) return;
    return reply.status(403).send({ error: 'Forbidden: Required permission not granted' });
  };
}

// Middleware: require owner exclusively
function requireOwner() {
  return async (request, reply) => {
    const user = request.user;
    if (!user) {
      return reply.status(401).send({ error: 'Unauthorized' });
    }
    if (!user.isOwner) {
      return reply.status(403).send({ error: 'Forbidden: Owner access required' });
    }
  };
}

module.exports = {
  hashPassword,
  comparePassword,
  getMemberPermissions,
  registerAuthHooks,
  requirePermission,
  requireOwnerOrPermission,
  requireOwnerOrAnyPermission,
  requireOwner
};
