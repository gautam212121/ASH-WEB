const bcrypt = require('bcryptjs');
const starterModulesByDepartment = require('./department-modules.seed.json');
const { PrismaClient } = require('@prisma/client');
const { getAllValidSubModulePermissionKeys } = require('../src/lib/permissions');
const { ensureDefaultCategoriesAndMeta } = require('../src/lib/defaultCategories');
const prisma = new PrismaClient();

const slug = value => value.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '');

const MODULE_ACTIONS = {
  master: ['view', 'export'],
  leads: ['view', 'create', 'edit', 'delete', 'import', 'export', 'assign'],
  lead_categories: ['view', 'create', 'edit', 'delete'],
  meta_connect: ['view', 'create', 'edit', 'delete', 'sync'],
  calls: ['view', 'create', 'edit', 'delete'],
  projects: ['view', 'create', 'edit', 'delete', 'assign'],
  tasks: ['view', 'create', 'edit', 'delete', 'assign'],
  payments: ['view', 'create', 'edit', 'delete', 'approve', 'export'],
  campaigns: ['view', 'create', 'edit', 'delete'],
  analytics: ['view', 'export'],
  team: ['view', 'create', 'edit', 'delete', 'invite'],
  roles: ['view', 'create', 'edit', 'delete', 'assign'],
  integrations: ['view', 'manage'],
  settings: ['view', 'edit'],
  activity_logs: ['view', 'export'],
};

// Demo Users & Passwords list
const DEMO_ACCOUNTS = [
  {
    name: 'Ajeet Kumar (Business Owner)',
    email: 'admin@leadpro.com',
    password: 'admin123',
    role: 'Owner',
    isOwner: true,
    department: 'Executive',
    designation: 'CEO & Founder'
  },
  {
    name: 'Amit Roy (Lead Manager)',
    email: 'leadmanager@leadpro.com',
    password: 'manager123',
    role: 'Lead Manager',
    isOwner: false,
    department: 'Sales',
    designation: 'Senior Lead Manager',
    permissions: [
      'leads.view', 'leads.create', 'leads.edit', 'leads.import', 'leads.export', 'leads.assign',
      'calls.view', 'tasks.view', 'tasks.create', 'tasks.edit', 'analytics.view'
    ]
  },
  {
    name: 'Neha Sharma (Calling Executive)',
    email: 'caller@leadpro.com',
    password: 'caller123',
    role: 'Calling Executive',
    isOwner: false,
    department: 'Outreach',
    designation: 'Tele-Calling Executive',
    permissions: [
      'calls.view', 'calls.create', 'calls.edit',
      'leads.view', 'tasks.view'
    ]
  },
  {
    name: 'Vikram Seth (Full-Stack Developer)',
    email: 'dev@leadpro.com',
    password: 'dev123',
    role: 'Developer',
    isOwner: false,
    department: 'IT',
    designation: 'Developer',
    permissions: [
      'developer_dashboard.view',
      'dev_work_items.view',
      'dev_work_items.create',
      'dev_work_items.edit'
    ]
  },
  {
    name: 'Sunil Rao (Project Manager)',
    email: 'pm@leadpro.com',
    password: 'pm123',
    role: 'Project Manager',
    isOwner: false,
    department: 'Product',
    designation: 'Technical Project Lead',
    permissions: [
      'projects.view', 'projects.create', 'projects.edit', 'projects.assign',
      'tasks.view', 'tasks.create', 'tasks.edit', 'tasks.assign',
      'analytics.view'
    ]
  },
  {
    name: 'Meera Sen (Accountant)',
    email: 'accountant@leadpro.com',
    password: 'account123',
    role: 'Accountant',
    isOwner: false,
    department: 'Finance',
    designation: 'Chief Accountant',
    permissions: [
      'payments.view', 'payments.create', 'payments.edit', 'payments.approve', 'payments.export',
      'analytics.view'
    ]
  }
];

async function main() {
  console.log('🌱 Starting LeadPro Complete Seed...');

  // 1. Seed All Permissions
  console.log('1. Seeding master permissions table...');
  const permissionsMap = {};
  for (const [moduleName, actions] of Object.entries(MODULE_ACTIONS)) {
    for (const action of actions) {
      const perm = await prisma.permission.upsert({
        where: {
          module_action: {
            module: moduleName,
            action: action
          }
        },
        update: {},
        create: {
          module: moduleName,
          action: action,
          description: `${action.toUpperCase()} permission for ${moduleName.replace('_', ' ')}`
        }
      });
      permissionsMap[`${moduleName}.${action}`] = perm.id;
    }
  }

  // 1b. Seed All Granular Sub-Module Permissions
  console.log('1b. Seeding sub-module permissions...');
  for (const key of getAllValidSubModulePermissionKeys()) {
    const [mod, act] = key.split('.');
    const perm = await prisma.permission.upsert({
      where: { module_action: { module: mod, action: act } },
      update: {},
      create: {
        module: mod,
        action: act,
        description: `${act.toUpperCase()} permission for ${mod.replace(/_/g, ' ')}`
      }
    });
    permissionsMap[key] = perm.id;
  }

  // 2. Create Default Organization
  console.log('2. Creating Organization...');
  const org = await prisma.organization.upsert({
    where: { slug: 'leadpro-hq' },
    update: {},
    create: {
      name: 'LeadPro Technologies Pvt Ltd',
      slug: 'leadpro-hq',
      email: 'contact@leadpro.com',
      plan: 'enterprise'
    }
  });

  // 3. Create Custom Roles
  console.log('3. Creating Custom Roles...');
  const rolesMap = {};
  const roleNames = ['Lead Manager', 'Calling Executive', 'Developer', 'Project Manager', 'Accountant'];

  for (const roleName of roleNames) {
    const role = await prisma.role.upsert({
      where: {
        organizationId_name: {
          organizationId: org.id,
          name: roleName
        }
      },
      update: {},
      create: {
        organizationId: org.id,
        name: roleName,
        description: `Standard custom role for ${roleName}`
      }
    });
    rolesMap[roleName] = role.id;
  }

  // 4. Create Demo Users & Memberships
  console.log('4. Creating Users & Memberships...');
  for (const acc of DEMO_ACCOUNTS) {
    const hashedPassword = await bcrypt.hash(acc.password, 10);

    const user = await prisma.user.upsert({
      where: { email: acc.email },
      update: {
        password: hashedPassword,
        name: acc.name
      },
      create: {
        name: acc.name,
        email: acc.email,
        password: hashedPassword
      }
    });

    const roleId = acc.isOwner ? null : rolesMap[acc.role];

    const member = await prisma.organizationMember.upsert({
      where: {
        organizationId_userId: {
          organizationId: org.id,
          userId: user.id
        }
      },
      update: {
        isOwner: acc.isOwner,
        roleId: roleId,
        department: acc.department,
        designation: acc.designation
      },
      create: {
        organizationId: org.id,
        userId: user.id,
        isOwner: acc.isOwner,
        roleId: roleId,
        department: acc.department,
        designation: acc.designation
      }
    });

    // Assign role permissions
    if (acc.permissions && roleId) {
      for (const permKey of acc.permissions) {
        const permId = permissionsMap[permKey];
        if (permId) {
          await prisma.rolePermission.upsert({
            where: {
              roleId_permissionId: {
                roleId: roleId,
                permissionId: permId
              }
            },
            update: { granted: true },
            create: {
              roleId: roleId,
              permissionId: permId,
              granted: true
            }
          });
        }
      }
    }
  }

  // 5. Seed Junior Roles with Restricted Sub-Module Permissions (if not already present)
  const juniorRoleTemplates = {
    'Junior Developer': [
      'projects_mgmt.view', 'tasks_board.view', 'tasks_board.create', 'tasks_board.edit'
    ],
    'Junior Accountant': [
      'payments_records.view', 'payments_records.create', 'analytics_reports.view'
    ],
    'Junior Calling Executive': [
      'calls_dialer.view', 'calls_dialer.create', 'leads_list.view', 'tasks_board.view'
    ]
  };

  for (const [roleName, permKeys] of Object.entries(juniorRoleTemplates)) {
    const existingRole = await prisma.role.findFirst({
      where: { organizationId: org.id, name: roleName }
    });
    if (!existingRole) {
      const createdRole = await prisma.role.create({
        data: {
          organizationId: org.id,
          name: roleName,
          description: `Restricted sub-module role for ${roleName}`
        }
      });
      for (const permKey of permKeys) {
        const permId = permissionsMap[permKey];
        if (permId) {
          await prisma.rolePermission.create({
            data: { roleId: createdRole.id, permissionId: permId, granted: true }
          });
        }
      }
    }
  }

  // 5b. Seed Starter Departments, Sub-Departments & Designations
  console.log('5b. Seeding starter Departments, Sub-Departments & Designations...');
  const starterHierarchy = [
    {
      name: 'Management',
      code: 'MGMT',
      color: '#ef4444',
      description: 'Executive leadership & strategy',
      subDepartments: [
        {
          name: 'Executive Office',
          code: 'EXEC',
          designations: [
            { name: 'Chief Executive Officer', code: 'CEO', level: 'L6', tagLabel: 'Org Head' },
            { name: 'General Manager', code: 'GM', level: 'L5' }
          ]
        }
      ]
    },
    {
      name: 'Sales',
      code: 'SALES',
      color: '#f97316',
      description: 'Lead conversion & revenue pipeline',
      subDepartments: [
        {
          name: 'Inside Sales',
          code: 'IN-SALES',
          designations: [
            { name: 'Lead Manager', code: 'LM', level: 'L4' },
            { name: 'Executive', code: 'EXEC', level: 'L2' }
          ]
        },
        {
          name: 'Tele-Calling',
          code: 'CALL',
          designations: [
            { name: 'Calling Executive', code: 'CALLER', level: 'L2' },
            { name: 'Junior Executive', code: 'JR-EXEC', level: 'L1' }
          ]
        }
      ]
    },
    {
      name: 'IT',
      code: 'IT',
      color: '#3b82f6',
      description: 'Software engineering & web delivery',
      subDepartments: [
        {
          name: 'Web Engineering',
          code: 'WEB',
          designations: [
            { name: 'Team Lead', code: 'TL', level: 'L4' },
            { name: 'Developer', code: 'DEV', level: 'L3' },
            { name: 'Junior Developer', code: 'JR-DEV', level: 'L1' }
          ]
        }
      ]
    },
    {
      name: 'Operations',
      code: 'OPS',
      color: '#10b981',
      description: 'Project delivery & client onboarding',
      subDepartments: [
        {
          name: 'Project Delivery',
          code: 'PMO',
          designations: [
            { name: 'Project Manager', code: 'PM', level: 'L4' }
          ]
        }
      ]
    },
    {
      name: 'Marketing',
      code: 'MKT',
      color: '#8b5cf6',
      description: 'Performance ads & brand campaigns',
      subDepartments: [
        {
          name: 'Growth & Ads',
          code: 'ADS',
          designations: [
            { name: 'Manager', code: 'MGR', level: 'L4' }
          ]
        }
      ]
    },
    {
      name: 'Finance',
      code: 'FIN',
      color: '#06b6d4',
      description: 'Billing, GST & accounts',
      subDepartments: [
        {
          name: 'Accounts & Billing',
          code: 'ACC',
          designations: [
            { name: 'Accountant', code: 'ACC', level: 'L3' },
            { name: 'Junior Accountant', code: 'JR-ACC', level: 'L1' }
          ]
        }
      ]
    },
    {
      name: 'HR',
      code: 'HR',
      color: '#ec4899',
      description: 'People operations & hiring',
      subDepartments: [
        {
          name: 'Talent & Culture',
          code: 'HR-OPS',
          designations: [
            { name: 'HR Coordinator', code: 'HRC', level: 'L2' }
          ]
        }
      ]
    }
  ];

  for (let dIdx = 0; dIdx < starterHierarchy.length; dIdx++) {
    const deptItem = starterHierarchy[dIdx];
    const dept = await prisma.teamDepartment.upsert({
      where: { organizationId_name: { organizationId: org.id, name: deptItem.name } },
      update: {
        code: deptItem.code,
        color: deptItem.color,
        sortOrder: dIdx
      },
      create: {
        organizationId: org.id,
        name: deptItem.name,
        code: deptItem.code,
        color: deptItem.color,
        description: deptItem.description,
        sortOrder: dIdx
      }
    });

    for (let sIdx = 0; sIdx < deptItem.subDepartments.length; sIdx++) {
      const subItem = deptItem.subDepartments[sIdx];
      const subDept = await prisma.teamSubDepartment.upsert({
        where: { departmentId_name: { departmentId: dept.id, name: subItem.name } },
        update: {
          code: subItem.code,
          sortOrder: sIdx
        },
        create: {
          organizationId: org.id,
          departmentId: dept.id,
          name: subItem.name,
          code: subItem.code,
          description: `${subItem.name} under ${deptItem.name}`,
          sortOrder: sIdx
        }
      });

      for (let gIdx = 0; gIdx < subItem.designations.length; gIdx++) {
        const desigItem = subItem.designations[gIdx];
        const existingDesig = await prisma.teamDesignation.findFirst({
          where: {
            organizationId: org.id,
            name: desigItem.name,
            OR: [{ subDepartmentId: subDept.id }, { subDepartmentId: null }]
          }
        });
        if (existingDesig) {
          await prisma.teamDesignation.update({
            where: { id: existingDesig.id },
            data: {
              departmentId: dept.id,
              subDepartmentId: subDept.id,
              code: existingDesig.code || desigItem.code,
              level: existingDesig.level || desigItem.level,
              tagLabel: existingDesig.tagLabel || desigItem.tagLabel || null,
              sortOrder: gIdx
            }
          });
        } else {
          await prisma.teamDesignation.create({
            data: {
              organizationId: org.id,
              departmentId: dept.id,
              subDepartmentId: subDept.id,
              name: desigItem.name,
              code: desigItem.code,
              level: desigItem.level,
              tagLabel: desigItem.tagLabel || null,
              description: `${desigItem.name} Designation`,
              sortOrder: gIdx
            }
          });
        }
      }
    }
  }

  console.log('5c. Seeding database-backed department modules...');
  const moduleActions = ['view', 'create', 'edit', 'update', 'delete', 'approve', 'export'];
  const departmentNames = starterHierarchy.map(department => department.name);
  for (const [departmentGroup, names] of Object.entries(starterModulesByDepartment)) {
    const assignedDepartments = departmentGroup === 'Employee Workspace'
      ? departmentNames
      : [departmentGroup];

    for (const departmentName of assignedDepartments) {
      const department = await prisma.teamDepartment.findFirst({
        where: { organizationId: org.id, name: departmentName },
        select: { id: true }
      });
      if (!department) continue;

      for (const name of names) {
        const key = departmentGroup === 'Employee Workspace'
          ? `seed_employee_workspace_${slug(name)}`.slice(0, 100)
          : `seed_${slug(departmentName)}_${slug(name)}`.slice(0, 100);
        const module = await prisma.moduleCatalog.upsert({
          where: { organizationId_key: { organizationId: org.id, key } },
          update: {},
          create: {
            organizationId: org.id,
            key,
            name,
            description: departmentGroup === 'Employee Workspace'
              ? `${name} shared across departments`
              : `${name} module for ${departmentName}`,
            icon: 'grid',
            actions: moduleActions,
            dependencies: []
          }
        });

        for (const action of moduleActions) {
          await prisma.permission.upsert({
            where: { module_action: { module: module.key, action } },
            update: {},
            create: {
              module: module.key,
              action,
              description: `${action.toUpperCase()} permission for ${module.name}`
            }
          });
        }

        const assignment = await prisma.moduleAssignment.findFirst({
          where: {
            moduleId: module.id,
            departmentId: department.id,
            subDepartmentId: null,
            designationId: null
          }
        });
        if (!assignment) {
          await prisma.moduleAssignment.create({
            data: { moduleId: module.id, departmentId: department.id }
          });
        }
      }
    }
  }

  for (const name of starterModulesByDepartment['Employee Workspace'] || []) {
    const sharedKey = `seed_employee_workspace_${slug(name)}`.slice(0, 100);
    const sharedModule = await prisma.moduleCatalog.findUnique({
      where: { organizationId_key: { organizationId: org.id, key: sharedKey } }
    });
    if (!sharedModule) {
      throw new Error(`Missing shared Employee Workspace module: ${name}`);
    }

    for (const departmentName of departmentNames) {
      const legacyKey = `seed_${slug(departmentName)}_${slug(name)}`.slice(0, 100);
      if (legacyKey === sharedKey) continue;
      const legacyModule = await prisma.moduleCatalog.findUnique({
        where: { organizationId_key: { organizationId: org.id, key: legacyKey } }
      });
      if (!legacyModule || legacyModule.status === 'deleted') continue;

      const legacyPermissions = await prisma.permission.findMany({
        where: { module: legacyKey },
        include: {
          rolePermissions: {
            where: { granted: true, role: { organizationId: org.id } }
          },
          userPermissions: {
            where: { granted: true, member: { organizationId: org.id } }
          }
        }
      });

      for (const legacyPermission of legacyPermissions) {
        if (!(sharedModule.actions || []).includes(legacyPermission.action)) continue;
        const sharedPermission = await prisma.permission.findUnique({
          where: {
            module_action: {
              module: sharedKey,
              action: legacyPermission.action
            }
          }
        });
        if (!sharedPermission) continue;

        for (const rolePermission of legacyPermission.rolePermissions) {
          await prisma.rolePermission.upsert({
            where: {
              roleId_permissionId: {
                roleId: rolePermission.roleId,
                permissionId: sharedPermission.id
              }
            },
            update: {},
            create: {
              roleId: rolePermission.roleId,
              permissionId: sharedPermission.id,
              granted: true
            }
          });
        }

        for (const userPermission of legacyPermission.userPermissions) {
          await prisma.userPermission.upsert({
            where: {
              memberId_permissionId: {
                memberId: userPermission.memberId,
                permissionId: sharedPermission.id
              }
            },
            update: {},
            create: {
              memberId: userPermission.memberId,
              permissionId: sharedPermission.id,
              granted: true
            }
          });
        }
      }

      await prisma.$transaction([
        prisma.moduleCatalog.update({
          where: { id: legacyModule.id },
          data: { status: 'deleted', deletedAt: new Date() }
        }),
        prisma.moduleCatalogRevision.create({
          data: {
            organizationId: org.id,
            moduleId: legacyModule.id,
            action: 'seed_deduplicated',
            before: { key: legacyModule.key, name: legacyModule.name, status: legacyModule.status },
            after: { key: legacyModule.key, name: legacyModule.name, status: 'deleted', mergedInto: sharedKey }
          }
        })
      ]);
    }
  }

  const developerAccount = DEMO_ACCOUNTS.find(acc => acc.email === 'dev@leadpro.com');
  const developerUser = await prisma.user.findUnique({
    where: { email: 'dev@leadpro.com' }
  });
  const itDepartment = await prisma.teamDepartment.findFirst({
    where: { organizationId: org.id, name: 'IT' }
  });
  const developerDesignation = itDepartment
    ? await prisma.teamDesignation.findFirst({
      where: {
        organizationId: org.id,
        departmentId: itDepartment.id,
        name: 'Developer'
      }
    })
    : null;

  if (!developerAccount || !developerUser || !itDepartment || !developerDesignation) {
    throw new Error('Unable to assign dev@leadpro.com to the IT Developer role');
  }

  const developerRole = await prisma.role.upsert({
    where: {
      organizationId_name: {
        organizationId: org.id,
        name: 'IT Developer'
      }
    },
    update: {
      departmentId: itDepartment.id,
      designationId: developerDesignation.id
    },
    create: {
      organizationId: org.id,
      name: 'IT Developer',
      description: 'Department and designation permissions for IT Developer',
      departmentId: itDepartment.id,
      designationId: developerDesignation.id
    }
  });

  for (const permissionKey of developerAccount.permissions) {
    const permissionId = permissionsMap[permissionKey];
    if (!permissionId) {
      throw new Error(`Missing seeded Developer permission: ${permissionKey}`);
    }

    await prisma.rolePermission.upsert({
      where: {
        roleId_permissionId: {
          roleId: developerRole.id,
          permissionId
        }
      },
      update: { granted: true },
      create: {
        roleId: developerRole.id,
        permissionId,
        granted: true
      }
    });
  }

  await prisma.organizationMember.update({
    where: {
      organizationId_userId: {
        organizationId: org.id,
        userId: developerUser.id
      }
    },
    data: {
      roleId: developerRole.id,
      department: itDepartment.name,
      designation: developerDesignation.name
    }
  });

  await ensureDefaultCategoriesAndMeta(prisma, org.id);
  console.log('✅ Seeding complete! All demo accounts, lead categories, Meta slots, roles & designations are ready.');
}

main()
  .catch((e) => {
    console.error('Seed Error:', e.message);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
