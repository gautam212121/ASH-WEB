require('dotenv').config();
const { PrismaClient } = require('@prisma/client');

// Auto-construct DATABASE_URL from individual parameters if provided
function getDatabaseUrl() {
  if (process.env.DATABASE_URL) {
    return process.env.DATABASE_URL;
  }

  const user = encodeURIComponent(process.env.DB_USER || 'root');
  const password = encodeURIComponent(process.env.DB_PASSWORD || '');
  const host = process.env.DB_HOST || 'localhost';
  const port = process.env.DB_PORT || '3306';
  const dbName = process.env.DB_NAME || 'leadpro';

  const constructedUrl = `mysql://${user}:${password}@${host}:${port}/${dbName}`;
  process.env.DATABASE_URL = constructedUrl;
  return constructedUrl;
}

const dbUrl = getDatabaseUrl();

const globalForPrisma = global;

const prisma =
  globalForPrisma.prisma ||
  new PrismaClient({
    datasources: {
      db: {
        url: dbUrl
      }
    },
    transactionOptions: {
      maxWait: 10000,
      timeout: 25000
    }
  });

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}

module.exports = prisma;
module.exports.prisma = prisma;
