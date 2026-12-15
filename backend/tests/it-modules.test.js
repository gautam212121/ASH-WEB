const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const seedModules = require('../prisma/department-modules.seed.json');

test('all 24 IT seed sub-modules have dedicated configs in frontend/src/lib/itSubModules.js', () => {
  const itNames = seedModules.IT || [];
  assert.strictEqual(itNames.length, 24);

  const itModulesPath = path.join(__dirname, '../../frontend/src/lib/itSubModules.js');
  const src = fs.readFileSync(itModulesPath, 'utf8');

  for (const name of itNames) {
    const expectedKey = `seed_it_${name.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '')}`;
    assert.ok(src.includes(`'${expectedKey}'`), `Missing IT sub-module config key ${expectedKey} for "${name}"`);
  }
});

test('backend itModules.routes.js includes all 24 IT keys and is registered in server.js', () => {
  const routesSrc = fs.readFileSync(path.join(__dirname, '../src/routes/itModules.routes.js'), 'utf8');
  const serverSrc = fs.readFileSync(path.join(__dirname, '../src/server.js'), 'utf8');

  assert.ok(serverSrc.includes("require('./routes/itModules.routes')"), 'server.js must import itModules.routes');
  assert.ok(serverSrc.includes('app.register(itModulesRoutes)'), 'server.js must register itModulesRoutes');

  for (const name of seedModules.IT || []) {
    const expectedKey = `seed_it_${name.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '')}`;
    assert.ok(routesSrc.includes(`'${expectedKey}'`), `Backend IT routes missing key ${expectedKey}`);
  }

  // Ensure SSRF protection and sensitive data exclusion
  assert.ok(routesSrc.includes('isPrivateIpAddress'), 'SSRF private IP guard must exist');
  assert.strictEqual(/\bsalary\s*:|\.salary\b/.test(routesSrc), false, 'IT endpoints must never select or return salary data');
});
