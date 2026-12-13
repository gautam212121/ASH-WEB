const prisma = require('../lib/prisma');
const { hashPassword, comparePassword, getMemberPermissions } = require('../lib/auth');
const { hasPermission } = require('../lib/permissions');
const crypto = require('node:crypto');

const SESSION_COOKIE = 'leadpro_session';
const ADMIN_CONSOLE_COOKIE = 'leadpro_admin_console';

function getCookieOptions() {
  const isProd = process.env.NODE_ENV === 'production';
  return {
    httpOnly: true,
    sameSite: process.env.COOKIE_SAME_SITE || (isProd ? 'none' : 'lax'),
    secure: isProd,
    path: '/'
  };
}

function setSessionCookie(reply, token) {
  reply.setCookie(SESSION_COOKIE, token, {
    ...getCookieOptions(),
    maxAge: 7 * 24 * 60 * 60
  });
}

function secureStringEqual(left, right) {
  const leftBuffer = Buffer.from(left);
  const rightBuffer = Buffer.from(right);
  return leftBuffer.length === rightBuffer.length && crypto.timingSafeEqual(leftBuffer, rightBuffer);
}

async function canAccessAdminConsole(user) {
  if (user.isOwner) return true;

  let permissions = new Set();
  try {
    permissions = await getMemberPermissions(user.memberId);
  } catch (error) {
    if (!isDemoModeEnabled()) throw error;
    console.warn('Using demo permissions for Admin Console PIN verification:', user.memberId);
  }

  if (hasPermission(permissions, 'admin_access', 'view')) return true;

  if (isDemoModeEnabled()) {
    const fallback = FALLBACK_ACCOUNTS[String(user.email || '').toLowerCase()];
    return Boolean(fallback && hasPermission(new Set(fallback.permissions), 'admin_access', 'view'));
  }
  return false;
}

// Rate limiting in-memory store for auth attempts
const authAttempts = new Map();

function checkRateLimit(key, maxAttempts = 10, windowMs = 60000) {
  const now = Date.now();
  if (authAttempts.size > 5000) {
    for (const [k, v] of authAttempts.entries()) {
      if (now > v.resetAt) authAttempts.delete(k);
    }
  }
  const record = authAttempts.get(key) || { count: 0, resetAt: now + windowMs };
  if (now > record.resetAt) {
    record.count = 0;
    record.resetAt = now + windowMs;
  }
  record.count += 1;
  authAttempts.set(key, record);
  return record.count <= maxAttempts;
}

function isDemoModeEnabled() {
  return process.env.DEMO_MODE === 'true' && process.env.NODE_ENV !== 'production';
}

// In-Memory fallback accounts for instant testing if local MySQL service is stopped
const FALLBACK_ACCOUNTS = {
  'admin@leadpro.com': {
    id: 'usr-admin-01',
    name: 'Ajeet Kumar (Owner)',
    password: 'admin123',
    organizationId: 'org-leadpro-hq',
    memberId: 'mem-admin-01',
    isOwner: true,
    roleName: 'Owner',
    organizationName: 'LeadPro Technologies Pvt Ltd',
    permissions: ['*']
  },
  'owner@leadpro.com': {
    id: 'usr-admin-02',
    name: 'Main Admin',
    password: 'admin123',
    organizationId: 'org-leadpro-hq',
    memberId: 'mem-admin-02',
    isOwner: true,
    roleName: 'Owner',
    organizationName: 'LeadPro Technologies Pvt Ltd',
    permissions: ['*']
  },
  'leadmanager@leadpro.com': {
    id: 'usr-lm-01',
    name: 'Amit Roy (Lead Manager)',
    password: 'manager123',
    organizationId: 'org-leadpro-hq',
    memberId: 'mem-lm-01',
    isOwner: false,
    roleName: 'Lead Manager',
    organizationName: 'LeadPro Technologies Pvt Ltd',
    permissions: [
      'leads.view', 'leads.create', 'leads.edit', 'leads.import', 'leads.export', 'leads.assign',
      'calls.view', 'tasks.view', 'tasks.create', 'tasks.edit', 'analytics.view'
    ]
  },
  'caller@leadpro.com': {
    id: 'usr-caller-01',
    name: 'Neha Sharma (Calling Exec)',
    password: 'caller123',
    organizationId: 'org-leadpro-hq',
    memberId: 'mem-caller-01',
    isOwner: false,
    roleName: 'Calling Executive',
    organizationName: 'LeadPro Technologies Pvt Ltd',
    permissions: [
      'calls.view', 'calls.create', 'calls.edit',
      'leads.view', 'tasks.view'
    ]
  },
  'dev@leadpro.com': {
    id: 'usr-dev-01',
    name: 'Vikram Seth (Developer)',
    password: 'dev123',
    organizationId: 'org-leadpro-hq',
    memberId: 'mem-dev-01',
    isOwner: false,
    roleName: 'Developer',
    organizationName: 'LeadPro Technologies Pvt Ltd',
    permissions: []
  },
  'pm@leadpro.com': {
    id: 'usr-pm-01',
    name: 'Sunil Rao (Project Manager)',
    password: 'pm123',
    organizationId: 'org-leadpro-hq',
    memberId: 'mem-pm-01',
    isOwner: false,
    roleName: 'Project Manager',
    organizationName: 'LeadPro Technologies Pvt Ltd',
    permissions: [
      'projects.view', 'projects.create', 'projects.edit', 'projects.assign',
      'tasks.view', 'tasks.create', 'tasks.edit', 'tasks.assign',
      'analytics.view'
    ]
  },
  'accountant@leadpro.com': {
    id: 'usr-acc-01',
    name: 'Meera Sen (Accountant)',
    password: 'account123',
    organizationId: 'org-leadpro-hq',
    memberId: 'mem-acc-01',
    isOwner: false,
    roleName: 'Accountant',
    organizationName: 'LeadPro Technologies Pvt Ltd',
    permissions: [
      'payments.view', 'payments.create', 'payments.edit', 'payments.approve', 'payments.export',
      'analytics.view'
    ]
  }
};

async function authRoutes(app) {
  // 1. Register: Creates User + Organization + Sets User as Owner
  // Disabled when SELF_USE_MODE=true (single-company internal CRM mode)
  app.post('/api/auth/register', async (request, reply) => {
    try {
      if (process.env.SELF_USE_MODE === 'true') {
        return reply.status(403).send({
          error: 'Public company registration is disabled in internal self-use mode. Ask your administrator to create an employee account.'
        });
      }
      const clientIp = request.ip || 'unknown';
      if (!checkRateLimit(`register_${clientIp}`, 10, 60000)) {
        return reply.status(429).send({ error: 'Too many registration attempts. Please wait a minute.' });
      }

      const { name, email, password, phone, organizationName } = request.body || {};
      const cleanName = typeof name === 'string' ? name.trim() : '';
      const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
      const cleanOrgName = typeof organizationName === 'string' ? organizationName.trim() : '';

      if (!cleanName || !cleanEmail || !password || !cleanOrgName) {
        return reply.status(400).send({
          error: 'Name, email, password, and organization name are required'
        });
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
        return reply.status(400).send({ error: 'Please enter a valid email address' });
      }

      if (typeof password !== 'string' || password.length < 8) {
        return reply.status(400).send({ error: 'Password must be at least 8 characters long' });
      }

      try {
        const existingUser = await prisma.user.findUnique({
          where: { email: cleanEmail }
        });

        if (existingUser) {
          return reply.status(400).send({ error: 'Email already registered' });
        }

        const slug = cleanOrgName
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '') + '-' + Date.now().toString(36);

        const hashedPassword = await hashPassword(password);

        const result = await prisma.$transaction(async (tx) => {
          const user = await tx.user.create({
            data: { name: cleanName, email: cleanEmail, password: hashedPassword, phone: phone ? String(phone).trim() : null }
          });

          const organization = await tx.organization.create({
            data: { name: cleanOrgName, slug, email: cleanEmail }
          });

          const member = await tx.organizationMember.create({
            data: {
              organizationId: organization.id,
              userId: user.id,
              isOwner: true,
              designation: 'Owner'
            }
          });

          return { user, organization, member };
        });

        const payload = {
          id: result.user.id,
          email: result.user.email,
          name: result.user.name,
          organizationId: result.organization.id,
          memberId: result.member.id,
          isOwner: true
        };

        const token = app.jwt.sign(payload, { expiresIn: '7d' });
        setSessionCookie(reply, token);

        return reply.status(201).send({
          message: 'Registration successful',
          token,
          user: {
            id: result.user.id,
            name: result.user.name,
            email: result.user.email,
            organizationId: result.organization.id,
            memberId: result.member.id,
            isOwner: true,
            roleName: 'Owner',
            organizationName: result.organization.name
          }
        });
      } catch (dbErr) {
        if (isDemoModeEnabled()) {
          console.warn('Database unreachable, registering in demo mode (DEMO_MODE=true)');
          const payload = {
            id: 'usr-demo-' + Date.now(),
            email: cleanEmail,
            name: cleanName,
            organizationId: 'org-demo-' + Date.now(),
            memberId: 'mem-demo-' + Date.now(),
            isOwner: true
          };
          const token = app.jwt.sign(payload, { expiresIn: '7d' });
          setSessionCookie(reply, token);
          return reply.status(201).send({
            message: 'Registration successful (Demo Mode)',
            token,
            user: {
              ...payload,
              organizationName: cleanOrgName,
              roleName: 'Owner'
            }
          });
        }
        app.log.error(dbErr);
        return reply.status(503).send({ error: 'Database service unavailable. Registration failed.' });
      }
    } catch (error) {
      app.log.error(error);
      return reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // 2. Login
  app.post('/api/auth/login', async (request, reply) => {
    try {
      const { email, password } = request.body || {};
      const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';

      if (!cleanEmail || !password) {
        return reply.status(400).send({ error: 'Email and password are required' });
      }

      // Enforce Rate Limiting (max 10 attempts per minute per IP + email)
      const clientIp = request.ip || 'unknown';
      const rateLimitKey = `login_${clientIp}_${cleanEmail}`;
      if (!checkRateLimit(rateLimitKey, 10, 60000)) {
        return reply.status(429).send({ error: 'Too many login attempts. Please wait 1 minute before trying again.' });
      }

      // Database Authentication
      try {
        const user = await prisma.user.findUnique({
          where: { email: cleanEmail },
          include: {
            memberships: {
              where: { isActive: true },
              include: {
                organization: true,
                role: true
              },
              take: 1
            }
          }
        });

        if (user) {
          if (!user.isActive) {
            return reply.status(403).send({ error: 'Account is deactivated' });
          }

          const isValidPassword = await comparePassword(password, user.password);
          if (!isValidPassword) {
            app.log.warn({ email: cleanEmail, ip: clientIp }, 'Failed login attempt: invalid password');
            return reply.status(401).send({ error: 'Invalid email or password' });
          }

          const membership = user.memberships[0];
          if (!membership) {
            return reply.status(403).send({ error: 'No active organization membership found' });
          }

          const payload = {
            id: user.id,
            email: user.email,
            name: user.name,
            organizationId: membership.organizationId,
            memberId: membership.id,
            isOwner: membership.isOwner
          };

          const token = app.jwt.sign(payload, { expiresIn: '7d' });
          setSessionCookie(reply, token);

          return reply.send({
            message: 'Login successful',
            token,
            user: {
              id: user.id,
              name: user.name,
              email: user.email,
              organizationId: membership.organizationId,
              memberId: membership.id,
              isOwner: membership.isOwner,
              roleName: membership.role ? membership.role.name : (membership.isOwner ? 'Owner' : 'Member'),
              department: membership.role?.department?.name || membership.department || '',
              designation: membership.role?.designation?.name || membership.designation || '',
              categoryScope: membership.categoryScope || 'all',
              organizationName: membership.organization ? membership.organization.name : 'LeadPro Org'
            }
          });
        }
      } catch (dbError) {
        app.log.error(dbError, 'Database query error during login');
      }

      // Fallback check ONLY if explicitly enabled via DEMO_MODE=true in non-production
      if (isDemoModeEnabled()) {
        const fallback = FALLBACK_ACCOUNTS[cleanEmail];
        if (fallback && fallback.password === password) {
          const payload = {
            id: fallback.id,
            email: cleanEmail,
            name: fallback.name,
            organizationId: fallback.organizationId,
            memberId: fallback.memberId,
            isOwner: fallback.isOwner
          };

          const token = app.jwt.sign(payload, { expiresIn: '7d' });
          setSessionCookie(reply, token);

          return reply.send({
            message: 'Login successful (Demo Mode)',
            token,
            user: {
              id: fallback.id,
              name: fallback.name,
              email: cleanEmail,
              organizationId: fallback.organizationId,
              memberId: fallback.memberId,
              isOwner: fallback.isOwner,
              roleName: fallback.roleName,
              organizationName: fallback.organizationName
            }
          });
        }
      }

      app.log.warn({ email: cleanEmail, ip: clientIp }, 'Failed login attempt: user not found or bad credentials');
      return reply.status(401).send({ error: 'Invalid email or password' });
    } catch (error) {
      app.log.error(error);
      return reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // 3. Current User Profile (verified against MySQL)
  app.get('/api/auth/me', {
    preHandler: [app.authenticate]
  }, async (request, reply) => {
    try {
      const jwtUser = request.user;

      if (isDemoModeEnabled() && String(jwtUser.id || '').startsWith('usr-')) {
        const fallback = FALLBACK_ACCOUNTS[String(jwtUser.email || '').toLowerCase()];
        if (fallback) {
          return reply.send({
            user: {
              id: fallback.id,
              name: fallback.name,
              email: jwtUser.email,
              organizationId: fallback.organizationId,
              memberId: fallback.memberId,
              isOwner: fallback.isOwner,
              roleName: fallback.roleName,
              organizationName: fallback.organizationName
            }
          });
        }
      }

      const member = await prisma.organizationMember.findFirst({
        where: {
          id: jwtUser.memberId,
          userId: jwtUser.id,
          organizationId: jwtUser.organizationId,
          isActive: true
        },
        include: {
          user: { select: { id: true, name: true, email: true, isActive: true } },
          organization: { select: { id: true, name: true } },
          role: {
            select: {
              id: true,
              name: true,
              department: { select: { name: true } },
              designation: { select: { name: true } }
            }
          }
        }
      });

      if (!member || !member.user?.isActive) {
        reply.clearCookie(SESSION_COOKIE, getCookieOptions());
        return reply.status(401).send({ error: 'Unauthorized: Account or membership is no longer active' });
      }

      return reply.send({
        user: {
          id: member.user.id,
          name: member.user.name,
          email: member.user.email,
          organizationId: member.organizationId,
          memberId: member.id,
          isOwner: member.isOwner,
          roleName: member.role ? member.role.name : (member.isOwner ? 'Owner' : 'Member'),
          department: member.role?.department?.name || member.department || '',
          designation: member.role?.designation?.name || member.designation || '',
          categoryScope: member.categoryScope || 'all',
          organizationName: member.organization ? member.organization.name : 'LeadPro Org'
        }
      });
    } catch (error) {
      app.log.error(error, 'Failed to fetch user profile');
      return reply.status(500).send({ error: 'Failed to fetch user profile' });
    }
  });

  app.post('/api/auth/logout', async (request, reply) => {
    reply.clearCookie(SESSION_COOKIE, getCookieOptions());
    reply.clearCookie(ADMIN_CONSOLE_COOKIE, getCookieOptions());
    return reply.send({ success: true });
  });

  app.post('/api/auth/admin-console/unlock', {
    preHandler: [app.authenticate]
  }, async (request, reply) => {
    try {
      if (!(await canAccessAdminConsole(request.user))) {
        return reply.status(403).send({ error: 'Admin Console access permission is required' });
      }

      const configuredPin = process.env.ADMIN_CONSOLE_PIN;
      if (!configuredPin || !/^[0-9]{4}$/.test(configuredPin)) {
        return reply.status(503).send({ error: 'Admin Console requires a 4-digit PIN configured on the backend' });
      }

      const clientIp = request.ip || 'unknown';
      const memberId = request.user.memberId || request.user.id;
      if (!checkRateLimit(`admin_pin_${clientIp}_${memberId}`, 5, 15 * 60 * 1000)) {
        return reply.status(429).send({ error: 'Too many PIN attempts. Please wait 15 minutes before trying again.' });
      }

      const pin = request.body?.pin;
      if (typeof pin !== 'string' || !/^[0-9]{4}$/.test(pin) || !secureStringEqual(pin, configuredPin)) {
        app.log.warn({ memberId, ip: clientIp }, 'Failed Admin Console PIN attempt');
        return reply.status(401).send({ error: 'Incorrect PIN' });
      }

      const expiresInSeconds = 30 * 60;
      const expiresAt = Date.now() + expiresInSeconds * 1000;
      const token = app.jwt.sign({
        purpose: 'admin_console',
        memberId: request.user.memberId,
        organizationId: request.user.organizationId
      }, { expiresIn: '30m' });

      reply.setCookie(ADMIN_CONSOLE_COOKIE, token, {
        ...getCookieOptions(),
        maxAge: expiresInSeconds
      });
      return reply.send({ success: true, unlocked: true, expiresAt });
    } catch (error) {
      app.log.error(error, 'Admin Console PIN verification failed');
      return reply.status(500).send({ error: 'Unable to verify Admin Console PIN' });
    }
  });

  app.get('/api/auth/admin-console/status', {
    preHandler: [app.authenticate]
  }, async (request, reply) => {
    try {
      if (!(await canAccessAdminConsole(request.user))) {
        return reply.status(403).send({ error: 'Admin Console access permission is required' });
      }

      const token = request.cookies?.[ADMIN_CONSOLE_COOKIE];
      if (!token) return reply.send({ unlocked: false });

      try {
        const payload = app.jwt.verify(token);
        const unlocked =
          payload.purpose === 'admin_console' &&
          payload.memberId === request.user.memberId &&
          payload.organizationId === request.user.organizationId;
        if (!unlocked) reply.clearCookie(ADMIN_CONSOLE_COOKIE, getCookieOptions());
        return reply.send({
          unlocked,
          expiresAt: unlocked && payload.exp ? payload.exp * 1000 : null
        });
      } catch {
        reply.clearCookie(ADMIN_CONSOLE_COOKIE, getCookieOptions());
        return reply.send({ unlocked: false, expiresAt: null });
      }
    } catch (error) {
      app.log.error(error, 'Admin Console access check failed');
      return reply.status(500).send({ error: 'Unable to check Admin Console access' });
    }
  });

  app.post('/api/auth/admin-console/lock', {
    preHandler: [app.authenticate]
  }, async (request, reply) => {
    reply.clearCookie(ADMIN_CONSOLE_COOKIE, getCookieOptions());
    return reply.send({ success: true, unlocked: false });
  });
}

module.exports = authRoutes;
