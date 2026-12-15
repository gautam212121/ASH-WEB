require('dotenv').config();
const Fastify = require('fastify');
const cors = require('@fastify/cors');
const cookie = require('@fastify/cookie');
const jwt = require('@fastify/jwt');
const formbody = require('@fastify/formbody');
const multipart = require('@fastify/multipart');

const { prisma } = require('./lib/prisma');
const { registerAuthHooks } = require('./lib/auth');
const authRoutes = require('./routes/auth.routes');
const permissionRoutes = require('./routes/permissions.routes');
const leadsRoutes = require('./routes/leads.routes');
const leadCategoriesRoutes = require('./routes/leadCategories.routes');
const metaConnectRoutes = require('./routes/metaConnect.routes');
const masterRoutes = require('./routes/master.routes');
const campaignsRoutes = require('./routes/campaigns.routes');
const callsRoutes = require('./routes/calls.routes');
const tasksRoutes = require('./routes/tasks.routes');
const rolesRoutes = require('./routes/roles.routes');
const departmentsRoutes = require('./routes/departments.routes');
const activityRoutes = require('./routes/activity.routes');
const integrationsRoutes = require('./routes/integrations.routes');
const operationsRoutes = require('./routes/operations.routes');
const settingsRoutes = require('./routes/settings.routes');
const contentRoutes = require('./routes/content.routes');
const moduleCatalogRoutes = require('./routes/moduleCatalog.routes');
const itModulesRoutes = require('./routes/itModules.routes');

const app = Fastify({
  logger: true,
  trustProxy: true,
  bodyLimit: 1048576
});

// Environment Validation
const jwtSecret = process.env.JWT_SECRET;
const isProd = process.env.NODE_ENV === 'production';
const INSECURE_DEFAULTS = [
  'secret',
  'jwt_secret',
  'changeme',
  '123456',
  'default_secret',
  'leadpro-default-secure-dev-secret-2024'
];

if (!jwtSecret || jwtSecret.length < 32 || INSECURE_DEFAULTS.includes(jwtSecret.trim())) {
  if (isProd) {
    console.error('FATAL SECURITY ERROR: JWT_SECRET environment variable is missing, shorter than 32 characters, or using an insecure default in production.');
    console.error('Production startup aborted. Set a secure, random 32+ char string in your .env file.');
    process.exit(1);
  } else {
    console.warn('SECURITY WARNING: JWT_SECRET is unset, short (<32 chars), or using a dev default. Configure a strong JWT_SECRET in .env before deploying.');
  }
}

async function buildApp() {
  // Global Error Sanitizer
  app.setErrorHandler((error, request, reply) => {
    app.log.error(error);
    const statusCode = error.statusCode || 500;
    const clientMessage = statusCode >= 500 ? 'Internal server error. Please try again later.' : error.message;
    reply.status(statusCode).send({
      success: false,
      error: clientMessage
    });
  });

  // Security Headers
  app.addHook('onSend', async (request, reply) => {
    reply.header('X-Content-Type-Options', 'nosniff');
    reply.header('X-Frame-Options', 'DENY');
    reply.header('Referrer-Policy', 'strict-origin-when-cross-origin');
    reply.header('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    reply.header('X-DNS-Prefetch-Control', 'off');
    if (isProd) {
      reply.header('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    }
  });

  // CORS Configuration (supports comma-separated FRONTEND_URL values)
  const allowedOrigins = (process.env.FRONTEND_URL || 'http://localhost:3000')
    .split(',')
    .map(origin => origin.trim())
    .filter(Boolean);

  await app.register(cors, {
    origin: (origin, cb) => {
      if (!origin || allowedOrigins.includes(origin)) {
        cb(null, true);
        return;
      }
      cb(new Error('Not allowed by CORS'), false);
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS']
  });

  await app.register(cookie);

  // JWT Configuration
  await app.register(jwt, {
    secret: jwtSecret || 'leadpro-default-secure-dev-secret-2024'
  });

  // Form body parsing
  await app.register(formbody);
  await app.register(multipart, {
    limits: { fileSize: 8 * 1024 * 1024, files: 1 }
  });

  // Register Auth Hooks & Decorators
  registerAuthHooks(app);

  // Health check route (verifies MySQL connection)
  app.get('/api/health', async (request, reply) => {
    try {
      await prisma.$queryRaw`SELECT 1`;
      return {
        status: 'ok',
        database: 'connected',
        service: 'LeadPro SaaS Backend API',
        timestamp: new Date().toISOString()
      };
    } catch (err) {
      app.log.error(err, 'Database health check failed');
      return reply.status(503).send({
        status: 'degraded',
        database: 'disconnected',
        service: 'LeadPro SaaS Backend API',
        timestamp: new Date().toISOString()
      });
    }
  });

  // Register Routes
  await app.register(authRoutes);
  await app.register(permissionRoutes);
  await app.register(masterRoutes);
  await app.register(leadCategoriesRoutes);
  await app.register(metaConnectRoutes);
  await app.register(leadsRoutes);
  await app.register(campaignsRoutes);
  await app.register(callsRoutes);
  await app.register(tasksRoutes);
  await app.register(rolesRoutes);
  await app.register(departmentsRoutes);
  await app.register(activityRoutes);
  await app.register(integrationsRoutes);
  await app.register(operationsRoutes);
  await app.register(settingsRoutes);
  await app.register(contentRoutes);
  await app.register(moduleCatalogRoutes);
  await app.register(itModulesRoutes);

  return app;
}

async function start() {
  try {
    const server = await buildApp();
    const port = parseInt(process.env.PORT || '5000', 10);
    await server.listen({ port, host: '0.0.0.0' });
    console.log(`\n🚀 LeadPro Backend API running on http://localhost:${port}`);
  } catch (err) {
    app.log.error(err);
    process.exit(1);
  }
}

if (require.main === module) {
  start();
}

module.exports = { buildApp, start };
