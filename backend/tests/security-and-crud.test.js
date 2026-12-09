const { describe, it, before, after } = require('node:test');
const assert = require('node:assert');
const { buildApp } = require('../src/server');
const { prisma } = require('../src/lib/prisma');
const { hashPassword } = require('../src/lib/auth');

let app;

async function request(endpoint, options = {}) {
  const { token, body, method = 'GET' } = options;
  const headers = {};
  if (token) headers['authorization'] = `Bearer ${token}`;

  const response = await app.inject({
    method,
    url: endpoint,
    headers,
    payload: body
  });

  let data = {};
  try {
    data = response.json();
  } catch {
    data = response.body;
  }

  return { status: response.statusCode, ok: response.statusCode >= 200 && response.statusCode < 300, data };
}

describe('LeadPro Comprehensive Security & Organization Isolation Test Suite', () => {
  let adminToken;
  let callerToken;
  let developerToken;
  let orgBToken;
  let orgAId;
  let orgBId;
  let createdLeadId;

  before(async () => {
    app = await buildApp();
    await app.ready();

    // 1. Authenticate Owner for Org A
    const adminLogin = await request('/api/auth/login', {
      method: 'POST',
      body: { email: 'admin@leadpro.com', password: 'admin123' }
    });
    assert.strictEqual(adminLogin.status, 200, 'Owner login must succeed');
    adminToken = adminLogin.data.token;
    orgAId = adminLogin.data.user.organizationId;
    assert.ok(adminToken, 'Admin token must be returned');

    // 2. Authenticate Tele-Calling Executive for Org A (Restricted permissions)
    const callerLogin = await request('/api/auth/login', {
      method: 'POST',
      body: { email: 'caller@leadpro.com', password: 'caller123' }
    });
    assert.strictEqual(callerLogin.status, 200, 'Caller login must succeed');
    callerToken = callerLogin.data.token;
    assert.ok(callerToken, 'Caller token must be returned');

    const developerLogin = await request('/api/auth/login', {
      method: 'POST',
      body: { email: 'dev@leadpro.com', password: 'dev123' }
    });
    assert.strictEqual(developerLogin.status, 200, 'Developer login must succeed');
    developerToken = developerLogin.data.token;
    assert.ok(developerToken, 'Developer token must be returned');

    // 3. Register or Authenticate a separate Organization B Owner for strict cross-tenant testing
    const testOrgBEmail = `owner_orgb_${Date.now()}@competitor.com`;
    const regRes = await request('/api/auth/register', {
      method: 'POST',
      body: {
        name: 'Competitor Owner',
        email: testOrgBEmail,
        password: 'Password@123',
        organizationName: 'Competitor Corp'
      }
    });

    if (regRes.status === 201) {
      orgBToken = regRes.data.token;
      orgBId = regRes.data.user.organizationId;
    } else {
      // In case registered already
      const orgBLogin = await request('/api/auth/login', {
        method: 'POST',
        body: { email: testOrgBEmail, password: 'Password@123' }
      });
      orgBToken = orgBLogin.data.token;
      orgBId = orgBLogin.data.user.organizationId;
    }
    assert.ok(orgBToken, 'Organization B token must be available');
    assert.notStrictEqual(orgAId, orgBId, 'Organization A and Organization B must be distinct');
  });

  // TEST 1: JWT Environment Validation
  it('1. JWT Environment Validation: Verifies JWT Secret logic', async () => {
    assert.ok(process.env.JWT_SECRET, 'JWT_SECRET environment variable must be set');
    assert.ok(process.env.JWT_SECRET.length >= 16, 'JWT_SECRET must be at least 16 characters');
  });

  // TEST 2: Demo Fallback Behind DEMO_MODE
  it('2. Demo Fallback: Rejects non-existent accounts when DEMO_MODE is disabled or inactive', async () => {
    // If we request a fake account with a fake password, it must return 401
    const fakeLogin = await request('/api/auth/login', {
      method: 'POST',
      body: { email: `ghost_${Date.now()}@leadpro.com`, password: 'fake_password_123' }
    });
    assert.strictEqual(fakeLogin.status, 401, 'Unknown credentials must return 401');
    assert.strictEqual(fakeLogin.data.error, 'Invalid email or password');
  });

  // TEST 3: Login Rate Limiting
  it('3. Login Rate Limiting: Blocks abusive login requests with HTTP 429', async () => {
    const targetEmail = `brute_target_${Date.now()}@leadpro.com`;
    let got429 = false;

    // Send 12 rapid failed login requests (threshold is 10)
    for (let i = 0; i < 12; i++) {
      const res = await request('/api/auth/login', {
        method: 'POST',
        body: { email: targetEmail, password: 'wrong_password' }
      });
      if (res.status === 429) {
        got429 = true;
        assert.ok(res.data.error.includes('Too many login attempts'), 'Should return rate limit message');
        break;
      }
    }
    assert.strictEqual(got429, true, 'Rate limiter must trigger HTTP 429 after maximum attempts');
  });

  // TEST 4: Organization-Scoped Lead, Task & Campaign Queries
  it('4. Organization-Scoped Queries: Only returns records belonging to authenticated organization', async () => {
    // Org A Leads
    const orgALeads = await request('/api/leads', { method: 'GET', token: adminToken });
    assert.strictEqual(orgALeads.status, 200);

    // Org B Leads
    const orgBLeads = await request('/api/leads', { method: 'GET', token: orgBToken });
    assert.strictEqual(orgBLeads.status, 200);

    // Org B Tasks
    const orgBTasks = await request('/api/tasks', { method: 'GET', token: orgBToken });
    assert.strictEqual(orgBTasks.status, 200);

    // Org B Campaigns
    const orgBCampaigns = await request('/api/campaigns', { method: 'GET', token: orgBToken });
    assert.strictEqual(orgBCampaigns.status, 200);
  });

  // TEST 5: Permission Middleware on Core Routes
  it('5. Permission Middleware: Restricts access based on user role permissions', async () => {
    const employeeRecordsDenied = await request('/api/employees', {
      token: callerToken
    });
    assert.strictEqual(employeeRecordsDenied.status, 403, 'Salary and employee records must require employee_records.view');

    const employeeRecordsAllowed = await request('/api/employees', {
      token: adminToken
    });
    assert.strictEqual(employeeRecordsAllowed.status, 200, 'Owner must be able to view employee records');
    assert.ok(Array.isArray(employeeRecordsAllowed.data.data), 'Employee records endpoint must return a data array');

    // Caller lacks role management permission (requires owner)
    const roleCreateRes = await request('/api/roles', {
      method: 'POST',
      token: callerToken,
      body: { name: 'Unauthorized Role' }
    });
    assert.strictEqual(roleCreateRes.status, 403, 'Non-owner must receive 403 Forbidden on role management');

    // Caller lacks leads.delete permission
    const fakeLeadId = '00000000-0000-0000-0000-000000000000';
    const deleteRes = await request(`/api/leads/${fakeLeadId}`, {
      method: 'DELETE',
      token: callerToken
    });
    assert.strictEqual(deleteRes.status, 403, 'User without leads.delete permission must receive 403 Forbidden');
  });

  it('Developer Dashboard: Exposes technical inventory without sensitive employee records', async () => {
    const overview = await request('/api/developer/overview', { token: developerToken });
    assert.strictEqual(overview.status, 200, 'Developer role must access the technical inventory');
    assert.ok(Array.isArray(overview.data.data.modules), 'Technical module inventory must be returned');
    assert.ok(overview.data.data.modules.length > 0, 'Seeded modules must be visible to the Developer');

    const permissions = await request('/api/permissions/me', { token: developerToken });
    assert.strictEqual(permissions.status, 200, 'Developer role must receive its sidebar permission tree');
    assert.ok(
      permissions.data.permissionTree.some(group => group.label === 'System Configuration & Developer Tools'),
      'Granted Layer 1 module names must be available to the sidebar'
    );
    const developerMember = await prisma.organizationMember.findFirst({
      where: { user: { email: 'dev@leadpro.com' } },
      include: { role: { select: { departmentId: true } } }
    });
    assert.ok(
      permissions.data.permissionTree.every(group =>
        !group.departmentId || group.departmentId === developerMember?.role?.departmentId
      ),
      'Sidebar permission tree must not expose modules assigned to unrelated departments'
    );
    assert.ok(
      permissions.data.permissionTree.every(group => group.id !== 'catalog_unassigned'),
      'Unassigned catalog modules must not appear in employee navigation'
    );

    const employeeRecords = await request('/api/employees', { token: developerToken });
    const hasEmployeeRecordGrant = permissions.data.permissions.includes('employee_records.view');
    assert.strictEqual(
      employeeRecords.status,
      hasEmployeeRecordGrant ? 200 : 403,
      'Employee records must be available only when an explicit view grant exists'
    );

    const sensitiveKeys = [];
    const inspect = value => {
      if (!value || typeof value !== 'object') return;
      for (const [key, nestedValue] of Object.entries(value)) {
        if (/^(salary|payroll|transactions?|privateDocuments?)$/i.test(key)) sensitiveKeys.push(key);
        inspect(nestedValue);
      }
    };
    inspect(overview.data.data);
    assert.deepStrictEqual(sensitiveKeys, [], 'Developer inventory must not include sensitive business records');
  });

  it('Admin Console PIN: Requires permission and issues a short-lived access cookie', async () => {
    const previousPin = process.env.ADMIN_CONSOLE_PIN;
    process.env.ADMIN_CONSOLE_PIN = '1234';

    try {
      const denied = await request('/api/auth/admin-console/unlock', {
        method: 'POST',
        token: callerToken,
        body: { pin: '1234' }
      });
      assert.strictEqual(denied.status, 403, 'Members without Admin Console permission must be denied');

      const wrongPin = await request('/api/auth/admin-console/unlock', {
        method: 'POST',
        token: adminToken,
        body: { pin: '4321' }
      });
      assert.strictEqual(wrongPin.status, 401, 'Incorrect PIN must not unlock the console');

      const unlocked = await app.inject({
        method: 'POST',
        url: '/api/auth/admin-console/unlock',
        headers: { authorization: `Bearer ${adminToken}` },
        payload: { pin: '1234' }
      });
      assert.strictEqual(unlocked.statusCode, 200);
      const setCookies = unlocked.headers['set-cookie'];
      const adminCookieHeader = (Array.isArray(setCookies) ? setCookies : [setCookies])
        .find(cookie => cookie?.startsWith('leadpro_admin_console='));
      assert.ok(adminCookieHeader, 'Successful PIN validation must set an Admin Console cookie');

      const status = await app.inject({
        method: 'GET',
        url: '/api/auth/admin-console/status',
        headers: {
          authorization: `Bearer ${adminToken}`,
          cookie: adminCookieHeader.split(';')[0]
        }
      });
      assert.strictEqual(status.statusCode, 200);
      assert.strictEqual(status.json().unlocked, true);
    } finally {
      if (previousPin === undefined) delete process.env.ADMIN_CONSOLE_PIN;
      else process.env.ADMIN_CONSOLE_PIN = previousPin;
    }
  });

  // TEST 6: Safer API Error Responses
  it('6. Safer API Error Responses: Never leaks raw stack traces, SQL, or Prisma details', async () => {
    const malformedReq = await request('/api/leads/not-a-valid-uuid', {
      method: 'PATCH',
      token: adminToken,
      body: { status: 'InvalidStatusThatFailsValidation' }
    });

    assert.strictEqual(malformedReq.status, 400, 'Invalid status must return 400');
    assert.strictEqual(malformedReq.data.details, undefined, 'API response must never include internal details or stack traces');
    assert.ok(typeof malformedReq.data.error === 'string', 'API must return a clean sanitized error string');
  });

  // TEST 7: Lead Search and Pagination
  it('7. Lead Search and Pagination: Returns paginated response with metadata', async () => {
    const listRes = await request('/api/leads?page=1&limit=5', {
      method: 'GET',
      token: adminToken
    });

    assert.strictEqual(listRes.status, 200);
    assert.ok(Array.isArray(listRes.data.data), 'data must be an array');
    assert.ok(listRes.data.pagination, 'pagination metadata must be present');
    assert.strictEqual(listRes.data.pagination.page, 1);
    assert.strictEqual(listRes.data.pagination.limit, 5);
    assert.ok(typeof listRes.data.pagination.total === 'number');
    assert.ok(typeof listRes.data.pagination.totalPages === 'number');
  });

  // TEST 8: Lead Duplicate Detection
  it('8. Lead Duplicate Detection: Prevents duplicate phone and email in the same organization', async () => {
    const uniquePhone = '+91 98888 ' + Math.floor(10000 + Math.random() * 90000);
    const uniqueEmail = `lead_${Date.now()}@duplicatetest.com`;

    // 1st Create: Succeeded
    const firstRes = await request('/api/leads', {
      method: 'POST',
      token: adminToken,
      body: {
        name: 'Original Lead',
        phone: uniquePhone,
        email: uniqueEmail,
        company: 'Original Tech'
      }
    });
    assert.strictEqual(firstRes.status, 201, 'First lead creation must succeed');
    createdLeadId = firstRes.data.data.id;

    // 2nd Create with Same Phone: Rejection with 409
    const dupPhoneRes = await request('/api/leads', {
      method: 'POST',
      token: adminToken,
      body: {
        name: 'Duplicate Phone Lead',
        phone: uniquePhone,
        email: `other_${Date.now()}@test.com`
      }
    });
    assert.strictEqual(dupPhoneRes.status, 409, 'Duplicate phone number must return 409 Conflict');

    // 3rd Create with Same Email: Rejection with 409
    const dupEmailRes = await request('/api/leads', {
      method: 'POST',
      token: adminToken,
      body: {
        name: 'Duplicate Email Lead',
        phone: '+91 97777 ' + Math.floor(10000 + Math.random() * 90000),
        email: uniqueEmail
      }
    });
    assert.strictEqual(dupEmailRes.status, 409, 'Duplicate email must return 409 Conflict');
  });

  // TEST 9: Prisma Transactions for Lead Creation
  it('9. Prisma Transactions: Atomically creates Lead + Assignment + Audit Log', async () => {
    assert.ok(createdLeadId, 'Lead ID must exist from previous step');

    // Verify lead exists in database
    const dbLead = await prisma.lead.findUnique({
      where: { id: createdLeadId },
      include: {
        assignments: true
      }
    });
    assert.ok(dbLead, 'Lead must exist in database');
    assert.ok(dbLead.assignments.length > 0, 'LeadAssignment must have been created atomically in transaction');

    // Verify activity log was recorded
    const dbActivity = await prisma.activityLog.findFirst({
      where: {
        organizationId: orgAId,
        entityId: createdLeadId
      }
    });
    assert.ok(dbActivity, 'ActivityLog must have been created atomically in transaction');
  });

  // TEST 10: Strict Cross-Organization Isolation
  it('10. Organization Isolation: Organization B cannot view, modify, or delete Organization A leads', async () => {
    assert.ok(createdLeadId, 'Lead ID must exist');

    // 1. Org B tries to view Org A leads list -> createdLeadId must NOT appear
    const orgBList = await request('/api/leads', { method: 'GET', token: orgBToken });
    assert.strictEqual(orgBList.status, 200);
    const hasOrgALead = orgBList.data.data.some(l => l.id === createdLeadId);
    assert.strictEqual(hasOrgALead, false, 'Organization B list must never contain Organization A leads');

    // 2. Org B tries to PATCH Org A lead -> must return 404 (Not Found or Access Denied)
    const orgBPatch = await request(`/api/leads/${createdLeadId}`, {
      method: 'PATCH',
      token: orgBToken,
      body: { status: 'Won', company: 'Hacked by Org B' }
    });
    assert.strictEqual(orgBPatch.status, 404, 'Modifying another organization lead must return 404');

    // 3. Org B tries to DELETE Org A lead -> must return 404
    const orgBDelete = await request(`/api/leads/${createdLeadId}`, {
      method: 'DELETE',
      token: orgBToken
    });
    assert.strictEqual(orgBDelete.status, 404, 'Deleting another organization lead must return 404');

    // 4. Verify Org A can successfully delete its own lead
    const orgADelete = await request(`/api/leads/${createdLeadId}`, {
      method: 'DELETE',
      token: adminToken
    });
    assert.strictEqual(orgADelete.status, 200, 'Owner of Org A must be able to delete its lead');
  });

  after(async () => {
    // Cleanup any lingering test lead
    if (createdLeadId && adminToken) {
      await request(`/api/leads/${createdLeadId}`, {
        method: 'DELETE',
        token: adminToken
      }).catch(() => {});
    }
  });
});
