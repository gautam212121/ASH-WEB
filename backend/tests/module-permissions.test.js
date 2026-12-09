const test = require('node:test');
const assert = require('node:assert/strict');
const {
  buildPermissionTreeFromModules,
  deriveUiModulesFromPermissions,
  expandToSubModulePermissions,
  getAllValidSubModulePermissionKeys,
  hasPermission
} = require('../src/lib/permissions');

test('database module definitions become department-scoped permission keys and dashboard entries', () => {
  const moduleId = 'module-1';
  const moduleKey = 'custom_0123456789abcdef0123456789abcdef';
  const permissionTree = buildPermissionTreeFromModules([{
    id: moduleId,
    key: moduleKey,
    name: 'Leave Management',
    description: 'Manage leave requests',
    actions: ['view', 'create', 'approve'],
    status: 'active',
    assignments: [{
      departmentId: 'hr-id',
      subDepartmentId: 'people-id',
      designationId: 'hr-coordinator-id',
      department: { id: 'hr-id', name: 'Human Resources' }
    }]
  }]);

  assert.equal(permissionTree[0].departmentId, 'hr-id');
  assert.equal(permissionTree[0].subModules[0].id, moduleKey);
  assert.deepEqual(permissionTree[0].subModules[0].actions, ['view', 'create', 'approve']);

  const validKeys = getAllValidSubModulePermissionKeys(permissionTree);
  assert.equal(validKeys.has(`${moduleKey}.approve`), true);

  const permissions = expandToSubModulePermissions([`${moduleKey}.view`], permissionTree);
  assert.equal(hasPermission(new Set(permissions), moduleKey, 'view'), true);
  assert.deepEqual(deriveUiModulesFromPermissions(permissions, permissionTree), ['dashboard', `module_${moduleId}`]);
});

test('multiple assignments in one department render one module entry with each assignment retained', () => {
  const permissionTree = buildPermissionTreeFromModules([{
    id: 'module-2',
    key: 'custom_abcdef0123456789abcdef0123456789',
    name: 'Employee Directory',
    actions: ['view'],
    status: 'active',
    assignments: [
      {
        departmentId: 'hr-id',
        subDepartmentId: 'talent-id',
        designationId: 'recruiter-id',
        department: { id: 'hr-id', name: 'HR' }
      },
      {
        departmentId: 'hr-id',
        subDepartmentId: 'people-id',
        designationId: 'coordinator-id',
        department: { id: 'hr-id', name: 'HR' }
      }
    ]
  }]);

  assert.equal(permissionTree.length, 1);
  assert.equal(permissionTree[0].subModules.length, 1);
  assert.equal(permissionTree[0].subModules[0].moduleAssignments.length, 2);
});
