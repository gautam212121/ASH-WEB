const test = require('node:test');
const assert = require('node:assert');
const { DEFAULT_LEAD_CATEGORIES, buildDefaultFieldMapping } = require('../src/lib/defaultCategories');
const {
  PERMISSION_TREE,
  hasPermission,
  deriveUiModulesFromPermissions,
  getAllValidSubModulePermissionKeys
} = require('../src/lib/permissions');

test('default categories include Web Services, E-Commerce, and TutorConnect (Students 1-12 & Teachers)', () => {
  const slugs = DEFAULT_LEAD_CATEGORIES.map(c => c.slug);
  assert.deepStrictEqual(slugs, ['web_services', 'ecommerce', 'tutorconnect']);

  const tutor = DEFAULT_LEAD_CATEGORIES.find(c => c.slug === 'tutorconnect');
  assert.ok(tutor);
  assert.deepStrictEqual(
    tutor.subTypes.map(s => s.key),
    ['student', 'teacher']
  );

  const classField = tutor.fieldsSchema.find(f => f.key === 'studentClass');
  assert.ok(classField);
  assert.strictEqual(classField.options.length, 12);
  assert.strictEqual(classField.options[0], 'Class 1');
  assert.strictEqual(classField.options[11], 'Class 12');
  assert.strictEqual(classField.appliesToSubType, 'student');

  const teacherField = tutor.fieldsSchema.find(f => f.key === 'classesTaught');
  assert.ok(teacherField);
  assert.strictEqual(teacherField.appliesToSubType, 'teacher');
});

test('buildDefaultFieldMapping maps Meta lead fields for all 3 starter categories', () => {
  const tutorMap = buildDefaultFieldMapping('tutorconnect');
  assert.strictEqual(tutorMap.class, 'categoryData.studentClass');
  assert.strictEqual(tutorMap.role_type, 'subType');
  assert.strictEqual(tutorMap.qualification, 'categoryData.qualification');

  const webMap = buildDefaultFieldMapping('web_services');
  assert.strictEqual(webMap.service_type, 'categoryData.serviceType');

  const ecomMap = buildDefaultFieldMapping('ecommerce');
  assert.strictEqual(ecomMap.platform, 'categoryData.storePlatform');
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
