const { prisma } = require('../lib/prisma');
const {
  hashPassword,
  requirePermission,
  requireOwnerOrPermission,
  requireOwnerOrAnyPermission
} = require('../lib/auth');
const {
  PERMISSION_TREE,
  getAllValidSubModulePermissionKeys,
  expandToSubModulePermissions,
  deriveUiModulesFromPermissions
} = require('../lib/permissions');
const { getOrganizationPermissionTree } = require('../lib/modulePermissions');
const crypto = require('node:crypto');

async function ensurePermissionRecords(tx, permKeys, permissionTree = PERMISSION_TREE) {
  const validKeys = getAllValidSubModulePermissionKeys(permissionTree);
  const records = [];
  for (const key of permKeys) {
    if (!validKeys.has(key)) continue;
    const [mod, act] = key.split('.');
    const perm = await tx.permission.upsert({
      where: { module_action: { module: mod, action: act } },
      update: {},
      create: {
        module: mod,
        action: act,
        description: `${act.toUpperCase()} permission for ${mod.replace(/_/g, ' ')}`
      }
    });
    records.push(perm);
  }
  return records;
}

async function resolveOrCreateComboRole(tx, { orgId, actorMemberId, department, designation, copyFromRoleId }) {
  const baseRoleName = `${department.name} ${designation.name}`.trim().slice(0, 80);
  const permissionTree = await getOrganizationPermissionTree(orgId, { db: tx });

  let existing = await tx.role.findFirst({
    where: {
      organizationId: orgId,
      departmentId: department.id,
      designationId: designation.id
    },
    include: {
      rolePermissions: { where: { granted: true }, include: { permission: true } },
      _count: { select: { members: true } }
    }
  });

  if (existing) {
    if (!existing.departmentId || !existing.designationId) {
      const pairTaken = await tx.role.findFirst({
        where: { organizationId: orgId, departmentId: department.id, designationId: designation.id }
      });
      if (!pairTaken) {
        existing = await tx.role.update({
          where: { id: existing.id },
          data: { departmentId: department.id, designationId: designation.id },
          include: {
            rolePermissions: { where: { granted: true }, include: { permission: true } },
            _count: { select: { members: true } }
          }
        });
      }
    }
    return { role: existing, created: false };
  }

  const roleWithBaseName = await tx.role.findFirst({
    where: { organizationId: orgId, name: baseRoleName },
    include: {
      rolePermissions: { where: { granted: true }, include: { permission: true } },
      _count: { select: { members: true } }
    }
  });
  if (roleWithBaseName && !roleWithBaseName.departmentId && !roleWithBaseName.designationId) {
    const adoptedRole = await tx.role.update({
      where: { id: roleWithBaseName.id },
      data: { departmentId: department.id, designationId: designation.id },
      include: {
        rolePermissions: { where: { granted: true }, include: { permission: true } },
        _count: { select: { members: true } }
      }
    });
    return { role: adoptedRole, created: false };
  }

  const roleName = roleWithBaseName
    ? `${baseRoleName} (${designation.code || designation.id.slice(0, 6)})`.slice(0, 80)
    : baseRoleName;

  let permKeys = [];
  if (copyFromRoleId) {
    const sourceRole = await tx.role.findFirst({
      where: { id: copyFromRoleId, organizationId: orgId },
      include: { rolePermissions: { where: { granted: true }, include: { permission: true } } }
    });
    if (sourceRole) {
      permKeys = expandToSubModulePermissions(
        sourceRole.rolePermissions.filter(rp => rp.permission).map(rp => `${rp.permission.module}.${rp.permission.action}`),
        permissionTree
      );
    }
  }

  const createdRole = await tx.role.create({
    data: {
      organizationId: orgId,
      name: roleName,
      description: `Auto-generated role for ${department.name} (${designation.name})`,
      departmentId: department.id,
      designationId: designation.id
    }
  });

  const permRecords = await ensurePermissionRecords(tx, permKeys, permissionTree);
  for (const p of permRecords) {
    await tx.rolePermission.create({
      data: { roleId: createdRole.id, permissionId: p.id, granted: true }
    });
  }

  await tx.activityLog.create({
    data: {
      organizationId: orgId,
      memberId: actorMemberId,
      action: 'role_auto_created',
      entity: 'role',
      entityId: createdRole.id,
      details: { message: `Auto-created role "${roleName}" from ${department.name} + ${designation.name}` }
    }
  });

  const fullRole = await tx.role.findUnique({
    where: { id: createdRole.id },
    include: {
      rolePermissions: { where: { granted: true }, include: { permission: true } },
      _count: { select: { members: true } }
    }
  });

  return { role: fullRole, created: true };
}

function formatRoleResponse(r, permissionTree = PERMISSION_TREE) {
  const rawKeys = (r.rolePermissions || [])
    .filter(rp => rp.permission)
    .map(rp => `${rp.permission.module}.${rp.permission.action}`);

  const subModulePermissions = expandToSubModulePermissions(rawKeys, permissionTree);
  const uiModules = deriveUiModulesFromPermissions(subModulePermissions, permissionTree);

  return {
    id: r.id,
    name: r.name,
    description: r.description || '',
    departmentId: r.departmentId || null,
    designationId: r.designationId || null,
    departmentName: r.department?.name || null,
    designationName: r.designation?.name || null,
    isSystem: r.isSystem,
    memberCount: r._count?.members || 0,
    permissions: subModulePermissions,
    modules: uiModules
  };
}

async function rolesRoutes(fastify, options) {
  // ==============================================================
  // AUTO-GENERATE & ASSIGN COMBO ROLE (Department + Designation)
  // ==============================================================
  fastify.post('/api/roles/resolve-combo', {
    preHandler: [fastify.authenticate, requireOwnerOrPermission('roles', 'create')]
  }, async (request, reply) => {
    try {
      const orgId = request.user.organizationId;
      const { departmentId, designationId, memberId, copyFromRoleId } = request.body || {};

      if (!departmentId || !designationId) {
        return reply.status(400).send({ success: false, error: 'Department and Designation are both required' });
      }

      const [department, designation] = await Promise.all([
        prisma.teamDepartment.findFirst({ where: { id: departmentId, organizationId: orgId } }),
        prisma.teamDesignation.findFirst({ where: { id: designationId, organizationId: orgId } })
      ]);

      if (!department || !designation) {
        return reply.status(404).send({ success: false, error: 'Selected Department or Designation was not found' });
      }
      if (designation.departmentId !== department.id) {
        return reply.status(400).send({
          success: false,
          error: 'Selected designation does not belong to the selected department'
        });
      }

      if (memberId) {
        const targetMember = await prisma.organizationMember.findFirst({
          where: { id: memberId, organizationId: orgId }
        });
        if (!targetMember) {
          return reply.status(404).send({ success: false, error: 'Target team member not found' });
        }
        if (targetMember.isOwner) {
          return reply.status(400).send({ success: false, error: 'Owner role cannot be reassigned' });
        }
      }

      const outcome = await prisma.$transaction(async (tx) => {
        const { role, created } = await resolveOrCreateComboRole(tx, {
          orgId,
          actorMemberId: request.user.memberId,
          department,
          designation,
          copyFromRoleId
        });

        if (memberId) {
          await tx.organizationMember.update({
            where: { id: memberId },
            data: {
              roleId: role.id,
              department: department.name,
              designation: designation.name
            }
          });
        }

        return { role, created };
      });

      const permissionTree = await getOrganizationPermissionTree(orgId);
      const formatted = formatRoleResponse({
        ...outcome.role,
        department,
        designation
      }, permissionTree);

      return reply.status(outcome.created ? 201 : 200).send({
        success: true,
        created: outcome.created,
        data: formatted,
        message: outcome.created
          ? `Role "${formatted.name}" auto-created in MySQL!`
          : `Role "${formatted.name}" resolved and selected.`
      });
    } catch (err) {
      fastify.log.error(err);
      return reply.status(500).send({ success: false, error: 'Failed to generate role from Department + Designation' });
    }
  });

  // GET /api/roles - Scoped to organization & RBAC protected
  fastify.get('/api/roles', {
    preHandler: [fastify.authenticate, requirePermission('roles', 'view')]
  }, async (request, reply) => {
    try {
      const orgId = request.user.organizationId;
      const permissionTree = await getOrganizationPermissionTree(orgId);
      const roles = await prisma.role.findMany({
        where: { organizationId: orgId },
        include: {
          department: { select: { id: true, name: true } },
          designation: { select: { id: true, name: true } },
          rolePermissions: {
            where: { granted: true },
            include: { permission: true }
          },
          _count: {
            select: { members: true }
          }
        },
        orderBy: { createdAt: 'asc' }
      });

      return reply.send({ success: true, data: roles.map(role => formatRoleResponse(role, permissionTree)) });
    } catch (err) {
      fastify.log.error(err);
      return reply.status(500).send({ success: false, error: 'Failed to fetch roles' });
    }
  });

  // DELETE /api/roles/:id - Delete a custom role (only if not system and no active members assigned)
  fastify.delete('/api/roles/:id', {
    preHandler: [fastify.authenticate, requireOwnerOrPermission('roles', 'delete')]
  }, async (request, reply) => {
    try {
      const orgId = request.user.organizationId;
      const { id } = request.params;
      const role = await prisma.role.findFirst({
        where: { id, organizationId: orgId },
        include: { _count: { select: { members: true } } }
      });
      if (!role) {
        return reply.status(404).send({ success: false, error: 'Role not found' });
      }
      if (role.isSystem) {
        return reply.status(400).send({ success: false, error: 'System roles cannot be deleted' });
      }
      if ((role._count?.members || 0) > 0) {
        return reply.status(409).send({
          success: false,
          error: `Reassign ${role._count.members} member(s) before deleting role "${role.name}"`
        });
      }
      await prisma.role.delete({ where: { id: role.id } });
      return reply.send({ success: true, message: `Role "${role.name}" deleted` });
    } catch (err) {
      fastify.log.error(err);
      return reply.status(500).send({ success: false, error: 'Failed to delete role' });
    }
  });

  // POST /api/roles - Create custom role (e.g. Junior Developer, Junior Accountant), optionally cloning a base role
  fastify.post('/api/roles', {
    preHandler: [fastify.authenticate, requireOwnerOrPermission('roles', 'create')]
  }, async (request, reply) => {
    try {
      const orgId = request.user.organizationId;
      const { name, description, copyFromRoleId } = request.body || {};

      if (!name || typeof name !== 'string' || name.trim().length < 2) {
        return reply.status(400).send({ success: false, error: 'Role name is required (minimum 2 characters)' });
      }

      const cleanName = name.trim().slice(0, 80);
      const permissionTree = await getOrganizationPermissionTree(orgId);

      const existing = await prisma.role.findFirst({
        where: { organizationId: orgId, name: cleanName }
      });

      if (existing) {
        return reply.status(409).send({ success: false, error: `Role "${cleanName}" already exists in your organization` });
      }

      let sourcePermKeys = ['leads_list.view', 'tasks_board.view'];
      if (copyFromRoleId) {
        const sourceRole = await prisma.role.findFirst({
          where: { id: copyFromRoleId, organizationId: orgId },
          include: {
            rolePermissions: {
              where: { granted: true },
              include: { permission: true }
            }
          }
        });
        if (sourceRole) {
          sourcePermKeys = expandToSubModulePermissions(
            sourceRole.rolePermissions
              .filter(rp => rp.permission)
              .map(rp => `${rp.permission.module}.${rp.permission.action}`),
            permissionTree
          );
        }
      }

      const created = await prisma.$transaction(async (tx) => {
        const newRole = await tx.role.create({
          data: {
            organizationId: orgId,
            name: cleanName,
            description: description ? String(description).trim().slice(0, 300) : `Custom organization role ${cleanName}`
          }
        });

        const perms = await ensurePermissionRecords(tx, sourcePermKeys, permissionTree);
        for (const p of perms) {
          await tx.rolePermission.create({
            data: {
              roleId: newRole.id,
              permissionId: p.id,
              granted: true
            }
          });
        }

        await tx.activityLog.create({
          data: {
            organizationId: orgId,
            memberId: request.user.memberId,
            action: 'role_created',
            entity: 'role',
            entityId: newRole.id,
            details: { message: `Created custom role "${cleanName}"` }
          }
        });

        return newRole;
      });

      const uiModules = deriveUiModulesFromPermissions(sourcePermKeys, permissionTree);

      return reply.status(201).send({
        success: true,
        data: {
          id: created.id,
          name: created.name,
          description: created.description || '',
          memberCount: 0,
          permissions: sourcePermKeys,
          modules: uiModules
        }
      });
    } catch (err) {
      fastify.log.error(err);
      return reply.status(500).send({ success: false, error: 'Failed to create role' });
    }
  });

  // PUT /api/roles/:id/permissions - Save exact sub-module + action permissions to MySQL
  fastify.put('/api/roles/:id/permissions', {
    preHandler: [fastify.authenticate, requireOwnerOrPermission('roles', 'edit')]
  }, async (request, reply) => {
    try {
      const orgId = request.user.organizationId;
      const permissionTree = await getOrganizationPermissionTree(orgId);
      const { id } = request.params;
      const { permissions, modules } = request.body || {};

      const role = await prisma.role.findFirst({
        where: { id, organizationId: orgId }
      });

      if (!role) {
        return reply.status(404).send({ success: false, error: 'Role not found or access denied for your organization' });
      }

      let targetPermKeys = [];
      if (Array.isArray(permissions)) {
        const validKeys = getAllValidSubModulePermissionKeys(permissionTree);
        targetPermKeys = Array.from(new Set(permissions.filter(k => typeof k === 'string' && validKeys.has(k))));
      } else if (Array.isArray(modules)) {
        // Legacy fallback if caller passed UI module list
        const UI_TO_DEFAULT_SUB = {
          all_leads: ['leads_list.view', 'leads_list.create', 'leads_list.edit'],
          landing_pages: ['leads_sources.view'],
          call_mgmt: ['calls_dialer.view', 'calls_dialer.create', 'calls_logs.view'],
          campaigns: ['campaigns_hub.view', 'campaigns_hub.create'],
          whatsapp_email: ['campaigns_messaging.view', 'campaigns_messaging.create'],
          automation: ['campaigns_automation.view'],
          followups_tasks: ['tasks_board.view', 'tasks_board.create', 'tasks_board.edit'],
          analytics: ['analytics_reports.view'],
          team: ['admin_team.view'],
          integrations: ['admin_integrations.view'],
          activity_logs: ['admin_audit.view'],
          settings: ['admin_settings.view'],
          website_content: ['admin_website.view', 'admin_website.edit']
        };
        const set = new Set();
        for (const m of modules) {
          for (const k of UI_TO_DEFAULT_SUB[m] || []) set.add(k);
        }
        targetPermKeys = Array.from(set);
      } else {
        return reply.status(400).send({ success: false, error: 'Permissions array is required' });
      }

      await prisma.$transaction(async (tx) => {
        await tx.rolePermission.deleteMany({
          where: { roleId: role.id }
        });

        const matchedPerms = await ensurePermissionRecords(tx, targetPermKeys, permissionTree);
        for (const p of matchedPerms) {
          await tx.rolePermission.create({
            data: {
              roleId: role.id,
              permissionId: p.id,
              granted: true
            }
          });
        }

        await tx.activityLog.create({
          data: {
            organizationId: orgId,
            memberId: request.user.memberId,
            action: 'role_permissions_updated',
            entity: 'role',
            entityId: role.id,
            details: { message: `Updated ${targetPermKeys.length} sub-module permissions for role "${role.name}"` }
          }
        });
      });

      return reply.send({
        success: true,
        message: 'Role permissions updated in MySQL successfully',
        data: {
          permissions: targetPermKeys,
          modules: deriveUiModulesFromPermissions(targetPermKeys, permissionTree)
        }
      });
    } catch (err) {
      fastify.log.error(err);
      return reply.status(500).send({ success: false, error: 'Failed to update role permissions' });
    }
  });

  // GET /api/employees - Scoped to organization & RBAC protected
  fastify.get('/api/employees', {
    preHandler: [fastify.authenticate, requireOwnerOrPermission('employee_records', 'view')]
  }, async (request, reply) => {
    try {
      const members = await prisma.organizationMember.findMany({
        where: { organizationId: request.user.organizationId },
        include: {
          user: { select: { name: true, email: true, phone: true, isActive: true } },
          role: {
            select: {
              id: true,
              name: true,
              department: { select: { id: true, name: true } },
              designation: {
                select: {
                  id: true,
                  name: true,
                  subDepartment: { select: { id: true, name: true } }
                }
              }
            }
          },
          categoryAccesses: {
            include: { category: { select: { id: true, name: true, slug: true, color: true } } }
          }
        },
        orderBy: { joinedAt: 'asc' }
      });

      return reply.send({
        success: true,
        data: members.map(member => ({
          id: member.id,
          employeeCode: member.employeeCode || '',
          name: member.user?.name || 'User',
          email: member.user?.email || '',
          phone: member.user?.phone || '',
          role: member.isOwner ? 'Owner' : (member.role?.name || 'Unassigned'),
          roleId: member.roleId || null,
          isOwner: member.isOwner,
          departmentId: member.role?.department?.id || null,
          department: member.role?.department?.name || member.department || '',
          subDepartmentId: member.role?.designation?.subDepartment?.id || null,
          subDepartment: member.role?.designation?.subDepartment?.name || '',
          designationId: member.role?.designation?.id || null,
          designation: member.role?.designation?.name || member.designation || '',
          salary: member.salary === null ? null : Number(member.salary),
          joiningDate: member.joiningDate?.toISOString().slice(0, 10) || '',
          isActive: member.isActive && (member.user?.isActive ?? true),
          categoryScope: member.categoryScope || 'all',
          categoryAccesses: (member.categoryAccesses || []).map(ca => ({
            categoryId: ca.categoryId,
            categoryName: ca.category?.name || '',
            categoryColor: ca.category?.color || '#059669',
            canView: ca.canView,
            canEdit: ca.canEdit,
            canAssign: ca.canAssign,
            scope: ca.scope
          }))
        }))
      });
    } catch (err) {
      fastify.log.error(err);
      return reply.status(500).send({ success: false, error: 'Failed to fetch employee records' });
    }
  });

  fastify.get('/api/members', {
    preHandler: [fastify.authenticate, requireOwnerOrPermission('team', 'view')]
  }, async (request, reply) => {
    try {
      const orgId = request.user.organizationId;
      const members = await prisma.organizationMember.findMany({
        where: { organizationId: orgId },
        include: {
          user: { select: { id: true, name: true, email: true, phone: true, isActive: true } },
          role: {
            select: {
              id: true,
              name: true,
              department: { select: { id: true, name: true } },
              designation: {
                select: {
                  id: true,
                  name: true,
                  subDepartment: { select: { id: true, name: true } }
                }
              }
            }
          },
          categoryAccesses: {
            include: { category: { select: { id: true, name: true, slug: true, color: true } } }
          },
          _count: { select: { userPermissions: true } }
        },
        orderBy: { joinedAt: 'asc' }
      });

      const formatted = members.map(m => ({
        id: m.id,
        name: m.user?.name || 'User',
        email: m.user?.email || '',
        phone: m.user?.phone || '',
        role: m.isOwner ? 'Owner' : (m.role?.name || 'Unassigned'),
        roleId: m.roleId || null,
        employeeCode: m.employeeCode || '',
        isOwner: m.isOwner,
        isActive: m.isActive && (m.user?.isActive ?? true),
        departmentId: m.role?.department?.id || null,
        department: m.role?.department?.name || m.department || 'Operations',
        subDepartmentId: m.role?.designation?.subDepartment?.id || null,
        subDepartment: m.role?.designation?.subDepartment?.name || '',
        designationId: m.role?.designation?.id || null,
        designation: m.role?.designation?.name || m.designation || '',
        joiningDate: m.joiningDate?.toISOString().slice(0, 10) || '',
        categoryScope: m.categoryScope || 'all',
        categoryAccesses: (m.categoryAccesses || []).map(ca => ({
          categoryId: ca.categoryId,
          categoryName: ca.category?.name || '',
          categoryColor: ca.category?.color || '#059669',
          canView: ca.canView,
          canEdit: ca.canEdit,
          canAssign: ca.canAssign,
          scope: ca.scope
        })),
        overrideCount: m._count?.userPermissions || 0
      }));

      return reply.send({ success: true, data: formatted });
    } catch (err) {
      fastify.log.error(err);
      return reply.status(500).send({ success: false, error: 'Failed to fetch team members' });
    }
  });

  // POST /api/members - Create a new employee in the organization (e.g. Junior Developer, Junior Accountant)
  fastify.post('/api/members', {
    preHandler: [
      fastify.authenticate,
      requireOwnerOrAnyPermission(
        ['team', 'create'],
        ['employee_records', 'create']
      )
    ]
  }, async (request, reply) => {
    try {
      const orgId = request.user.organizationId;
      const {
        name, email, password, roleName, department, designation,
        departmentId, subDepartmentId, designationId, phone, salary, joiningDate,
        employeeCode: rawEmployeeCode, categoryScope, categoryAccesses
      } = request.body || {};

      const cleanName = typeof name === 'string' ? name.trim() : '';
      const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';

      if (!cleanName || cleanName.length < 2) {
        return reply.status(400).send({ success: false, error: 'Employee name is required (at least 2 characters)' });
      }
      if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
        return reply.status(400).send({ success: false, error: 'Valid email address is required' });
      }
      if (typeof password !== 'string' || password.length < 8) {
        return reply.status(400).send({ success: false, error: 'Password must be at least 8 characters' });
      }
      if (Boolean(departmentId) !== Boolean(designationId)) {
        return reply.status(400).send({ success: false, error: 'Select both a department and its designation' });
      }

      const parsedSalary = salary === '' || salary === undefined || salary === null
        ? null
        : Number(salary);
      if (parsedSalary !== null && (!Number.isFinite(parsedSalary) || parsedSalary < 0 || parsedSalary > 9999999999.99)) {
        return reply.status(400).send({ success: false, error: 'Salary must be a non-negative valid amount' });
      }

      const parsedJoiningDate = joiningDate ? new Date(`${joiningDate}T00:00:00.000Z`) : null;
      if (joiningDate && Number.isNaN(parsedJoiningDate.getTime())) {
        return reply.status(400).send({ success: false, error: 'Joining date is invalid' });
      }

      const existingUser = await prisma.user.findUnique({ where: { email: cleanEmail } });
      if (existingUser) {
        return reply.status(409).send({ success: false, error: 'An account with this email already exists' });
      }

      let selectedDept = null;
      let selectedDesig = null;
      if (departmentId && designationId) {
        selectedDept = await prisma.teamDepartment.findFirst({
          where: { id: departmentId, organizationId: orgId }
        });
        if (subDepartmentId) {
          const subDepartment = await prisma.teamSubDepartment.findFirst({
            where: { id: subDepartmentId, organizationId: orgId, departmentId }
          });
          if (!subDepartment) {
            return reply.status(400).send({ success: false, error: 'Selected sub-department does not belong to the selected department' });
          }
        }
        selectedDesig = await prisma.teamDesignation.findFirst({
          where: {
            id: designationId,
            organizationId: orgId,
            departmentId,
            ...(subDepartmentId ? { subDepartmentId } : {})
          }
        });
        if (!selectedDept || !selectedDesig) {
          return reply.status(404).send({ success: false, error: 'Selected Department or Designation not found' });
        }
      }

      let assignedRole = null;
      if (!selectedDept && roleName) {
        assignedRole = await prisma.role.findFirst({
          where: { organizationId: orgId, name: String(roleName).trim() }
        });
        if (!assignedRole) {
          return reply.status(404).send({ success: false, error: `Role "${roleName}" not found in your organization` });
        }
      }

      const hashedPassword = await hashPassword(password);
      const cleanCustomCode = typeof rawEmployeeCode === 'string'
        ? rawEmployeeCode.trim().toUpperCase().slice(0, 32)
        : '';
      if (cleanCustomCode) {
        const existingCode = await prisma.organizationMember.findFirst({
          where: { organizationId: orgId, employeeCode: cleanCustomCode }
        });
        if (existingCode) {
          return reply.status(409).send({ success: false, error: `Employee ID "${cleanCustomCode}" already exists` });
        }
      }
      const employeeCode = cleanCustomCode || `EMP-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;

      const created = await prisma.$transaction(async (tx) => {
        if (selectedDept && selectedDesig) {
          const resolved = await resolveOrCreateComboRole(tx, {
            orgId,
            actorMemberId: request.user.memberId,
            department: selectedDept,
            designation: selectedDesig
          });
          assignedRole = resolved.role;
        }

        const user = await tx.user.create({
          data: {
            name: cleanName,
            email: cleanEmail,
            password: hashedPassword,
            phone: typeof phone === 'string' && phone.trim() ? phone.trim().slice(0, 30) : null
          }
        });

        const resolvedScope = categoryScope === 'selected' ? 'selected' : 'all';
        const member = await tx.organizationMember.create({
          data: {
            organizationId: orgId,
            userId: user.id,
            roleId: assignedRole?.id || null,
            employeeCode,
            salary: parsedSalary,
            joiningDate: parsedJoiningDate,
            department: selectedDept?.name || (department ? String(department).trim().slice(0, 80) : 'Operations'),
            designation: selectedDesig?.name || (designation ? String(designation).trim().slice(0, 80) : (assignedRole?.name || 'Team Member')),
            categoryScope: resolvedScope,
            isOwner: false,
            isActive: true
          },
          include: {
            user: { select: { name: true, email: true, phone: true } },
            role: { select: { id: true, name: true } }
          }
        });

        if (resolvedScope === 'selected' && Array.isArray(categoryAccesses) && categoryAccesses.length > 0) {
          const validCategories = await tx.leadCategory.findMany({
            where: {
              organizationId: orgId,
              id: { in: categoryAccesses.map(a => String(a.categoryId || '')) }
            },
            select: { id: true }
          });
          const validCatIds = new Set(validCategories.map(c => c.id));
          for (const access of categoryAccesses) {
            if (!validCatIds.has(access.categoryId)) continue;
            await tx.memberCategoryAccess.create({
              data: {
                organizationId: orgId,
                memberId: member.id,
                categoryId: access.categoryId,
                canView: access.canView !== false,
                canEdit: access.canEdit !== false,
                canAssign: Boolean(access.canAssign),
                scope: access.scope === 'all' ? 'all' : 'assigned'
              }
            });
          }
        }

        await tx.activityLog.create({
          data: {
            organizationId: orgId,
            memberId: request.user.memberId,
            action: 'member_created',
            entity: 'member',
            entityId: member.id,
            details: { message: `Added team member ${cleanName} (${assignedRole?.name || 'No Role'})` }
          }
        });

        return member;
      });

      return reply.status(201).send({
        success: true,
        data: {
          id: created.id,
          name: created.user.name,
          email: created.user.email,
          phone: created.user.phone || '',
          employeeCode: created.employeeCode,
          salary: created.salary === null ? null : Number(created.salary),
          joiningDate: created.joiningDate?.toISOString().slice(0, 10) || '',
          role: created.role?.name || 'Unassigned',
          roleId: created.roleId || null,
          isOwner: false,
          isActive: true,
          department: created.department,
          designation: created.designation,
          overrideCount: 0
        }
      });
    } catch (err) {
      fastify.log.error(err);
      return reply.status(500).send({ success: false, error: 'Failed to create team member' });
    }
  });

  // PATCH /api/members/:id/role - Assign a role to a member
  fastify.patch('/api/members/:id/role', {
    preHandler: [fastify.authenticate, requireOwnerOrPermission('roles', 'assign')]
  }, async (request, reply) => {
    try {
      const orgId = request.user.organizationId;
      const { id } = request.params;
      const { roleName } = request.body || {};

      if (!roleName) {
        return reply.status(400).send({ success: false, error: 'Role name is required' });
      }

      const member = await prisma.organizationMember.findFirst({
        where: { id, organizationId: orgId }
      });

      if (!member) {
        return reply.status(404).send({ success: false, error: 'Member not found or access denied for your organization' });
      }
      if (member.isOwner) {
        return reply.status(400).send({ success: false, error: 'Owner role cannot be reassigned' });
      }

      const targetRole = await prisma.role.findFirst({
        where: { organizationId: orgId, name: roleName },
        include: {
          department: { select: { name: true } },
          designation: { select: { name: true } }
        }
      });

      if (!targetRole) {
        return reply.status(404).send({ success: false, error: `Role "${roleName}" not found in your organization` });
      }

      await prisma.organizationMember.update({
        where: { id: member.id },
        data: {
          roleId: targetRole.id,
          ...(targetRole.department ? { department: targetRole.department.name } : {}),
          ...(targetRole.designation ? { designation: targetRole.designation.name } : {})
        }
      });

      return reply.send({ success: true, message: `Role "${roleName}" assigned successfully` });
    } catch (err) {
      fastify.log.error(err);
      return reply.status(500).send({ success: false, error: 'Failed to assign role to member' });
    }
  });

  // GET /api/members/:id/permissions - Inspect individual employee role permissions + overrides
  fastify.get('/api/members/:id/permissions', {
    preHandler: [fastify.authenticate, requireOwnerOrPermission('roles', 'view')]
  }, async (request, reply) => {
    try {
      const orgId = request.user.organizationId;
      const { id } = request.params;

      const member = await prisma.organizationMember.findFirst({
        where: { id, organizationId: orgId },
        include: {
          user: { select: { name: true, email: true } },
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

      if (!member) {
        return reply.status(404).send({ success: false, error: 'Member not found in your organization' });
      }

      const rawRolePerms = (member.role?.rolePermissions || [])
        .filter(rp => rp.permission)
        .map(rp => `${rp.permission.module}.${rp.permission.action}`);
      const rolePermissions = expandToSubModulePermissions(rawRolePerms, permissionTree);

      const overrides = {};
      for (const up of member.userPermissions || []) {
        if (!up.permission) continue;
        const key = `${up.permission.module}.${up.permission.action}`;
        const expanded = expandToSubModulePermissions([key], permissionTree);
        if (expanded.length > 0) {
          for (const subKey of expanded) {
            overrides[subKey] = up.granted;
          }
        } else {
          overrides[key] = up.granted;
        }
      }

      const effectiveSet = new Set(rolePermissions);
      for (const [key, granted] of Object.entries(overrides)) {
        if (granted) effectiveSet.add(key);
        else effectiveSet.delete(key);
      }

      return reply.send({
        success: true,
        data: {
          memberId: member.id,
          name: member.user?.name || 'User',
          email: member.user?.email || '',
          isOwner: member.isOwner,
          roleName: member.isOwner ? 'Owner' : (member.role?.name || 'Unassigned'),
          rolePermissions,
          overrides,
          effectivePermissions: Array.from(effectiveSet)
        }
      });
    } catch (err) {
      fastify.log.error(err);
      return reply.status(500).send({ success: false, error: 'Failed to load member permissions' });
    }
  });

  // PUT /api/members/:id/permissions - Save individual employee Grant/Revoke overrides in MySQL
  fastify.put('/api/members/:id/permissions', {
    preHandler: [fastify.authenticate, requireOwnerOrPermission('roles', 'assign')]
  }, async (request, reply) => {
    try {
      const orgId = request.user.organizationId;
      const permissionTree = await getOrganizationPermissionTree(orgId);
      const { id } = request.params;
      const { overrides } = request.body || {};

      if (!overrides || typeof overrides !== 'object' || Array.isArray(overrides)) {
        return reply.status(400).send({ success: false, error: 'Overrides map is required' });
      }

      const member = await prisma.organizationMember.findFirst({
        where: { id, organizationId: orgId },
        include: { user: { select: { name: true } } }
      });

      if (!member) {
        return reply.status(404).send({ success: false, error: 'Member not found in your organization' });
      }
      if (member.isOwner) {
        return reply.status(400).send({ success: false, error: 'Owner permissions cannot be overridden' });
      }

      const validKeys = getAllValidSubModulePermissionKeys(permissionTree);
      const entries = Object.entries(overrides).filter(
        ([key, val]) => validKeys.has(key) && typeof val === 'boolean'
      );

      await prisma.$transaction(async (tx) => {
        await tx.userPermission.deleteMany({
          where: { memberId: member.id }
        });

        const permRecords = await ensurePermissionRecords(tx, entries.map(([k]) => k), permissionTree);
        const permIdByKey = new Map(permRecords.map(p => [`${p.module}.${p.action}`, p.id]));

        for (const [key, granted] of entries) {
          const permId = permIdByKey.get(key);
          if (!permId) continue;
          await tx.userPermission.create({
            data: {
              memberId: member.id,
              permissionId: permId,
              granted
            }
          });
        }

        await tx.activityLog.create({
          data: {
            organizationId: orgId,
            memberId: request.user.memberId,
            action: 'member_permissions_overridden',
            entity: 'member',
            entityId: member.id,
            details: { message: `Updated ${entries.length} permission overrides for ${member.user?.name || member.id}` }
          }
        });
      });

      return reply.send({
        success: true,
        message: 'Employee permission overrides saved in MySQL',
        overrideCount: entries.length
      });
    } catch (err) {
      fastify.log.error(err);
      return reply.status(500).send({ success: false, error: 'Failed to save employee permission overrides' });
    }
  });

  // PATCH /api/members/:id - Edit employee profile, role/department, salary, password, and category scope
  fastify.patch('/api/members/:id', {
    preHandler: [
      fastify.authenticate,
      requireOwnerOrAnyPermission(['team', 'edit'], ['employee_records', 'edit'])
    ]
  }, async (request, reply) => {
    try {
      const orgId = request.user.organizationId;
      const { id } = request.params;
      const {
        name, email, phone, password, roleName, department, designation,
        departmentId, subDepartmentId, designationId, salary, joiningDate,
        employeeCode, isActive, categoryScope, categoryAccesses
      } = request.body || {};

      const existing = await prisma.organizationMember.findFirst({
        where: { id, organizationId: orgId },
        include: { user: true }
      });
      if (!existing) {
        return reply.status(404).send({ success: false, error: 'Employee not found in your company' });
      }

      if (email !== undefined) {
        const cleanEmail = String(email).trim().toLowerCase();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
          return reply.status(400).send({ success: false, error: 'Valid email address is required' });
        }
        if (cleanEmail !== existing.user.email) {
          const emailTaken = await prisma.user.findUnique({ where: { email: cleanEmail } });
          if (emailTaken) {
            return reply.status(409).send({ success: false, error: 'Another user already uses this email' });
          }
        }
      }

      if (password !== undefined && password !== '') {
        if (typeof password !== 'string' || password.length < 8) {
          return reply.status(400).send({ success: false, error: 'New password must be at least 8 characters' });
        }
      }

      if (Boolean(departmentId) !== Boolean(designationId)) {
        return reply.status(400).send({ success: false, error: 'Select both a department and its designation' });
      }

      let selectedDept = null;
      let selectedDesig = null;
      if (departmentId && designationId) {
        selectedDept = await prisma.teamDepartment.findFirst({
          where: { id: departmentId, organizationId: orgId }
        });
        if (subDepartmentId) {
          const subDept = await prisma.teamSubDepartment.findFirst({
            where: { id: subDepartmentId, organizationId: orgId, departmentId }
          });
          if (!subDept) {
            return reply.status(400).send({ success: false, error: 'Invalid sub-department for selected department' });
          }
        }
        selectedDesig = await prisma.teamDesignation.findFirst({
          where: {
            id: designationId,
            organizationId: orgId,
            departmentId,
            ...(subDepartmentId ? { subDepartmentId } : {})
          }
        });
        if (!selectedDept || !selectedDesig) {
          return reply.status(404).send({ success: false, error: 'Selected department or designation not found' });
        }
      }

      let assignedRole = null;
      if (!existing.isOwner && !selectedDept && roleName) {
        assignedRole = await prisma.role.findFirst({
          where: { organizationId: orgId, name: String(roleName).trim() },
          include: { department: { select: { name: true } }, designation: { select: { name: true } } }
        });
        if (!assignedRole) {
          return reply.status(404).send({ success: false, error: `Role "${roleName}" not found` });
        }
      }

      let normalizedEmployeeCode;
      if (employeeCode !== undefined) {
        const cleanCode = typeof employeeCode === 'string' ? employeeCode.trim().toUpperCase().slice(0, 32) : '';
        if (cleanCode && cleanCode !== (existing.employeeCode || '')) {
          const codeTaken = await prisma.organizationMember.findFirst({
            where: { organizationId: orgId, employeeCode: cleanCode, id: { not: existing.id } }
          });
          if (codeTaken) {
            return reply.status(409).send({ success: false, error: `Employee ID "${cleanCode}" is already assigned to another employee` });
          }
        }
        normalizedEmployeeCode = cleanCode || null;
      }

      const hashedPassword = password ? await hashPassword(password) : null;
      const parsedSalary = salary === '' || salary === undefined || salary === null
        ? undefined
        : Number(salary);
      if (parsedSalary !== undefined && (!Number.isFinite(parsedSalary) || parsedSalary < 0)) {
        return reply.status(400).send({ success: false, error: 'Salary must be a non-negative number' });
      }
      const parsedJoiningDate = joiningDate === ''
        ? null
        : (joiningDate ? new Date(`${joiningDate}T00:00:00.000Z`) : undefined);
      if (parsedJoiningDate && Number.isNaN(parsedJoiningDate.getTime())) {
        return reply.status(400).send({ success: false, error: 'Invalid joining date' });
      }

      const updated = await prisma.$transaction(async tx => {
        if (!existing.isOwner && selectedDept && selectedDesig) {
          const resolved = await resolveOrCreateComboRole(tx, {
            orgId,
            actorMemberId: request.user.memberId,
            department: selectedDept,
            designation: selectedDesig
          });
          assignedRole = resolved.role;
        }

        const userUpdate = {};
        if (typeof name === 'string' && name.trim().length >= 2) userUpdate.name = name.trim();
        if (email !== undefined) userUpdate.email = String(email).trim().toLowerCase();
        if (phone !== undefined) userUpdate.phone = phone ? String(phone).trim().slice(0, 30) : null;
        if (hashedPassword) userUpdate.password = hashedPassword;
        if (!existing.isOwner && typeof isActive === 'boolean') userUpdate.isActive = isActive;

        if (Object.keys(userUpdate).length > 0) {
          await tx.user.update({ where: { id: existing.userId }, data: userUpdate });
        }

        const memberUpdate = {};
        if (!existing.isOwner && assignedRole) memberUpdate.roleId = assignedRole.id;
        if (selectedDept) memberUpdate.department = selectedDept.name;
        else if (department !== undefined) memberUpdate.department = String(department).trim().slice(0, 80);
        else if (assignedRole?.department?.name) memberUpdate.department = assignedRole.department.name;

        if (selectedDesig) memberUpdate.designation = selectedDesig.name;
        else if (designation !== undefined) memberUpdate.designation = String(designation).trim().slice(0, 80);
        else if (assignedRole?.designation?.name) memberUpdate.designation = assignedRole.designation.name;

        if (salary === '' || salary === null) memberUpdate.salary = null;
        else if (parsedSalary !== undefined) memberUpdate.salary = parsedSalary;
        if (normalizedEmployeeCode !== undefined) memberUpdate.employeeCode = normalizedEmployeeCode;
        if (parsedJoiningDate !== undefined) memberUpdate.joiningDate = parsedJoiningDate;
        if (!existing.isOwner && typeof isActive === 'boolean') memberUpdate.isActive = isActive;
        if (!existing.isOwner && (categoryScope === 'all' || categoryScope === 'selected')) {
          memberUpdate.categoryScope = categoryScope;
        }

        const saved = await tx.organizationMember.update({
          where: { id: existing.id },
          data: memberUpdate,
          include: {
            user: { select: { name: true, email: true, phone: true, isActive: true } },
            role: { select: { id: true, name: true } }
          }
        });

        if (!existing.isOwner && (categoryScope === 'all' || Array.isArray(categoryAccesses))) {
          await tx.memberCategoryAccess.deleteMany({ where: { memberId: existing.id } });
          if ((categoryScope === 'selected' || existing.categoryScope === 'selected') && Array.isArray(categoryAccesses)) {
            const validCategories = await tx.leadCategory.findMany({
              where: {
                organizationId: orgId,
                id: { in: categoryAccesses.map(a => String(a.categoryId || '')) }
              },
              select: { id: true }
            });
            const validCatIds = new Set(validCategories.map(c => c.id));
            for (const access of categoryAccesses) {
              if (!validCatIds.has(access.categoryId)) continue;
              await tx.memberCategoryAccess.create({
                data: {
                  organizationId: orgId,
                  memberId: existing.id,
                  categoryId: access.categoryId,
                  canView: access.canView !== false,
                  canEdit: access.canEdit !== false,
                  canAssign: Boolean(access.canAssign),
                  scope: access.scope === 'all' ? 'all' : 'assigned'
                }
              });
            }
          }
        }

        await tx.activityLog.create({
          data: {
            organizationId: orgId,
            memberId: request.user.memberId,
            action: 'member_updated',
            entity: 'member',
            entityId: existing.id,
            details: { message: `Updated employee profile for ${saved.user.name}` }
          }
        });

        return saved;
      });

      return reply.send({ success: true, data: updated });
    } catch (err) {
      fastify.log.error(err);
      return reply.status(500).send({ success: false, error: 'Failed to update employee record' });
    }
  });

  // PATCH /api/members/:id/status - Activate or deactivate an employee account
  fastify.patch('/api/members/:id/status', {
    preHandler: [
      fastify.authenticate,
      requireOwnerOrAnyPermission(['team', 'edit'], ['employee_records', 'edit'])
    ]
  }, async (request, reply) => {
    try {
      const orgId = request.user.organizationId;
      const { id } = request.params;
      const { isActive } = request.body || {};

      if (typeof isActive !== 'boolean') {
        return reply.status(400).send({ success: false, error: 'isActive boolean is required' });
      }

      const member = await prisma.organizationMember.findFirst({
        where: { id, organizationId: orgId },
        include: { user: { select: { name: true } } }
      });
      if (!member) {
        return reply.status(404).send({ success: false, error: 'Employee not found' });
      }
      if (member.isOwner) {
        return reply.status(400).send({ success: false, error: 'Owner account cannot be deactivated' });
      }
      if (member.id === request.user.memberId && !isActive) {
        return reply.status(400).send({ success: false, error: 'You cannot deactivate your own active session' });
      }

      await prisma.$transaction(async tx => {
        await tx.organizationMember.update({ where: { id: member.id }, data: { isActive } });
        await tx.user.update({ where: { id: member.userId }, data: { isActive } });
        await tx.activityLog.create({
          data: {
            organizationId: orgId,
            memberId: request.user.memberId,
            action: isActive ? 'member_activated' : 'member_deactivated',
            entity: 'member',
            entityId: member.id,
            details: { message: `${isActive ? 'Activated' : 'Deactivated'} employee ${member.user?.name || member.id}` }
          }
        });
      });

      return reply.send({ success: true, isActive });
    } catch (err) {
      fastify.log.error(err);
      return reply.status(500).send({ success: false, error: 'Failed to update employee status' });
    }
  });

  // DELETE /api/members/:id - Remove a non-owner employee safely
  fastify.delete('/api/members/:id', {
    preHandler: [
      fastify.authenticate,
      requireOwnerOrAnyPermission(['team', 'delete'], ['employee_records', 'delete'])
    ]
  }, async (request, reply) => {
    try {
      const orgId = request.user.organizationId;
      const { id } = request.params;

      const member = await prisma.organizationMember.findFirst({
        where: { id, organizationId: orgId },
        include: { user: { select: { name: true } } }
      });
      if (!member) {
        return reply.status(404).send({ success: false, error: 'Employee not found' });
      }
      if (member.isOwner) {
        return reply.status(400).send({ success: false, error: 'Owner account cannot be deleted' });
      }
      if (member.id === request.user.memberId) {
        return reply.status(400).send({ success: false, error: 'You cannot delete your own active account' });
      }

      const [
        createdLeadsCount,
        createdTasksCount,
        callsCount,
        projectsCount,
        campaignsCount,
        paymentsCount,
        invoicesCount,
        auditLogsCount,
        devItemsCount
      ] = await Promise.all([
        prisma.lead.count({ where: { organizationId: orgId, createdById: member.id } }),
        prisma.task.count({ where: { organizationId: orgId, createdById: member.id } }),
        prisma.call.count({ where: { organizationId: orgId, callerId: member.id } }),
        prisma.project.count({ where: { organizationId: orgId, createdById: member.id } }),
        prisma.campaign.count({ where: { organizationId: orgId, createdById: member.id } }),
        prisma.payment.count({ where: { organizationId: orgId, createdById: member.id } }),
        prisma.invoice.count({ where: { organizationId: orgId, createdById: member.id } }),
        prisma.auditLog.count({ where: { organizationId: orgId, memberId: member.id } }),
        prisma.developerWorkItem.count({
          where: {
            organizationId: orgId,
            OR: [{ createdById: member.id }, { updatedById: member.id }]
          }
        })
      ]);

      const hasHistoricalRecords =
        createdLeadsCount > 0 ||
        createdTasksCount > 0 ||
        callsCount > 0 ||
        projectsCount > 0 ||
        campaignsCount > 0 ||
        paymentsCount > 0 ||
        invoicesCount > 0 ||
        auditLogsCount > 0 ||
        devItemsCount > 0;

      if (hasHistoricalRecords) {
        await prisma.$transaction(async tx => {
          await tx.organizationMember.update({ where: { id: member.id }, data: { isActive: false } });
          await tx.user.update({ where: { id: member.userId }, data: { isActive: false } });
        });
        return reply.send({
          success: true,
          archived: true,
          message: 'Employee has historical CRM records, so login access was deactivated to preserve records.'
        });
      }

      await prisma.$transaction(async tx => {
        await tx.organizationMember.delete({ where: { id: member.id } });
        const otherMemberships = await tx.organizationMember.count({ where: { userId: member.userId } });
        if (otherMemberships === 0) {
          await tx.user.delete({ where: { id: member.userId } });
        }
      });

      return reply.send({ success: true, message: 'Employee removed successfully' });
    } catch (err) {
      fastify.log.error(err);
      return reply.status(500).send({ success: false, error: 'Failed to delete employee' });
    }
  });
}

module.exports = rolesRoutes;
