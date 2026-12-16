const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const { buildDefaultFieldMapping } = require('../src/lib/defaultCategories');
const {
  PERMISSION_TREE,
  hasPermission,
  deriveUiModulesFromPermissions,
  getAllValidSubModulePermissionKeys
} = require('../src/lib/permissions');

test('defaultCategories does not hardcode or auto-seed any pre-created categories', () => {
  const mod = require('../src/lib/defaultCategories');
  assert.strictEqual(mod.DEFAULT_LEAD_CATEGORIES, undefined);
  assert.strictEqual(mod.ensureDefaultCategoriesAndMeta, undefined);
});

test('buildDefaultFieldMapping generates dynamic mappings from any user-created category schema', () => {
  const baseOnly = buildDefaultFieldMapping();
  assert.deepStrictEqual(baseOnly, {
    full_name: 'name',
    name: 'name',
    phone_number: 'phone',
    phone: 'phone',
    email: 'email',
    company_name: 'company'
  });

  const customCategory = {
    slug: 'custom_it_hiring',
    subTypes: [{ key: 'backend', label: 'Backend' }],
    fieldsSchema: [
      { key: 'techStack', label: 'Tech Stack', type: 'text' },
      { key: 'experienceLevel', label: 'Experience Level', type: 'select', options: ['Junior', 'Senior'] }
    ]
  };

  const mapped = buildDefaultFieldMapping(customCategory);
  assert.strictEqual(mapped.sub_type, 'subType');
  assert.strictEqual(mapped.techstack, 'categoryData.techStack');
  assert.strictEqual(mapped.experiencelevel, 'categoryData.experienceLevel');
});

test('routes do not auto-seed categories, Meta slots, automation rules, or landing forms on read', () => {
  const routeFiles = [
    '../src/routes/leadCategories.routes.js',
    '../src/routes/metaConnect.routes.js',
    '../src/routes/leads.routes.js',
    '../src/routes/master.routes.js',
    '../src/routes/operations.routes.js'
  ];

  for (const rel of routeFiles) {
    const src = fs.readFileSync(path.join(__dirname, rel), 'utf8');
    assert.strictEqual(
      src.includes('ensureDefaultCategoriesAndMeta'),
      false,
      `${rel} must not auto-seed default categories`
    );
    assert.strictEqual(
      src.includes('createMany('),
      false,
      `${rel} must not auto-seed dummy records via createMany`
    );
  }
});

test('permissions tree includes master, lead_categories, and meta_connect sub-modules', () => {
  const validKeys = getAllValidSubModulePermissionKeys(PERMISSION_TREE);
  assert.ok(validKeys.has('master_overview.view'));
  assert.ok(validKeys.has('master_overview.export'));
  assert.ok(validKeys.has('leads_categories.create'));
  assert.ok(validKeys.has('meta_connections.sync'));

  const ownerTabs = deriveUiModulesFromPermissions(['*']);
  assert.ok(ownerTabs.includes('master'));
  assert.ok(ownerTabs.includes('lead_categories'));
  assert.ok(ownerTabs.includes('meta_connect'));

  const scopedSet = new Set(['master_overview.view', 'meta_connections.sync']);
  assert.ok(hasPermission(scopedSet, 'master', 'view'));
  assert.ok(hasPermission(scopedSet, 'meta_connect', 'sync'));
  assert.strictEqual(hasPermission(scopedSet, 'meta_connect', 'delete'), false);
});

test('leadCategories DELETE route deletes category cleanly even with linked leads or Meta connections', () => {
  const src = fs.readFileSync(path.join(__dirname, '..', 'src', 'routes', 'leadCategories.routes.js'), 'utf8');
  assert.strictEqual(src.includes('archived: true'), false);
  assert.ok(src.includes('tx.lead.updateMany('));
  assert.ok(src.includes('tx.metaConnection.updateMany('));
  assert.ok(src.includes('tx.leadCategory.delete('));
});
