const { prisma } = require('../lib/prisma');
const { requireOwnerOrPermission, requireOwnerOrAnyPermission } = require('../lib/auth');

function autoCodeFromName(name, maxLen = 6) {
  const words = String(name || '')
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) return 'DEPT';
  if (words.length === 1) return words[0].slice(0, maxLen);
  return words.map(w => w[0]).join('').slice(0, maxLen) || words[0].slice(0, maxLen);
}

const DEFAULT_DEPT_COLORS = ['#ef4444', '#f97316', '#3b82f6', '#10b981', '#8b5cf6', '#06b6d4', '#ec4899'];

async function departmentsRoutes(fastify) {
  // ==============================================================
  // FULL DYNAMIC HIERARCHY TREE (/api/department-master/tree)
  // Department -> Sub-Department -> Designation
  // ==============================================================
  fastify.get('/api/department-master/tree', {
    preHandler: [
      fastify.authenticate,
      requireOwnerOrAnyPermission(
        ['team', 'view'],
        ['roles', 'view'],
        ['employee_records', 'view'],
        ['employee_records', 'create'],
        ['module_catalog_admin', 'view']
      )
    ]
  }, async (request, reply) => {
    try {
      const orgId = request.user.organizationId;

      const [departments, unassignedDesignations] = await Promise.all([
        prisma.teamDepartment.findMany({
          where: { organizationId: orgId },
          include: {
            subDepartments: {
              include: {
                designations: {
                  include: { _count: { select: { roles: true } } },
                  orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }]
                }
              },
              orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }]
            },
            designations: {
              where: { subDepartmentId: null },
              include: { _count: { select: { roles: true } } },
              orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }]
            },
            _count: { select: { roles: true } }
          },
          orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }]
        }),
        prisma.teamDesignation.findMany({
          where: { organizationId: orgId, departmentId: null, subDepartmentId: null },
          include: { _count: { select: { roles: true } } },
          orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }]
        })
      ]);

      let subDepartmentsCount = 0;
      let designationsCount = unassignedDesignations.length;
      const companiesSet = new Set();

      const formattedDepartments = departments.map((dept, idx) => {
        if (dept.companyTag && dept.companyTag.trim()) {
          companiesSet.add(dept.companyTag.trim());
        }
        subDepartmentsCount += dept.subDepartments.length;

        const subDepartments = dept.subDepartments.map(sub => {
          designationsCount += sub.designations.length;
          return {
            id: sub.id,
            departmentId: sub.departmentId,
            name: sub.name,
            code: sub.code || autoCodeFromName(sub.name, 5),
            description: sub.description || '',
            sortOrder: sub.sortOrder,
            designations: sub.designations.map(d => ({
              id: d.id,
              departmentId: d.departmentId,
              subDepartmentId: d.subDepartmentId,
              name: d.name,
              code: d.code || autoCodeFromName(d.name, 8),
              level: d.level || '',
              tagLabel: d.tagLabel || '',
              description: d.description || '',
              roleCount: d._count?.roles || 0
            }))
          };
        });

        const directDesignations = dept.designations.map(d => {
          designationsCount += 1;
          return {
            id: d.id,
            departmentId: d.departmentId,
            subDepartmentId: null,
            name: d.name,
            code: d.code || autoCodeFromName(d.name, 8),
            level: d.level || '',
            tagLabel: d.tagLabel || '',
            description: d.description || '',
            roleCount: d._count?.roles || 0
          };
        });

        return {
          id: dept.id,
          name: dept.name,
          code: dept.code || autoCodeFromName(dept.name, 5),
          color: dept.color || DEFAULT_DEPT_COLORS[idx % DEFAULT_DEPT_COLORS.length],
          companyTag: dept.companyTag || '',
          description: dept.description || '',
          roleCount: dept._count?.roles || 0,
          subDepartments,
          directDesignations
        };
      });

      return reply.send({
        success: true,
        data: {
          departments: formattedDepartments,
          unassignedDesignations: unassignedDesignations.map(d => ({
            id: d.id,
            departmentId: null,
            subDepartmentId: null,
            name: d.name,
            code: d.code || autoCodeFromName(d.name, 8),
            level: d.level || '',
            tagLabel: d.tagLabel || '',
            description: d.description || '',
            roleCount: d._count?.roles || 0
          })),
          companies: Array.from(companiesSet),
          stats: {
            departmentsCount: formattedDepartments.length,
            subDepartmentsCount,
            designationsCount
          }
        }
      });
    } catch (err) {
      fastify.log.error(err);
      return reply.status(500).send({ success: false, error: 'Failed to load department hierarchy tree' });
    }
  });

  // ==============================================================
  // DEPARTMENTS CRUD (/api/departments)
  // ==============================================================
  fastify.get('/api/departments', {
    preHandler: [fastify.authenticate, requireOwnerOrAnyPermission(['team', 'view'], ['roles', 'view'])]
  }, async (request, reply) => {
    try {
      const orgId = request.user.organizationId;
      const items = await prisma.teamDepartment.findMany({
        where: { organizationId: orgId },
        include: {
          _count: { select: { roles: true, subDepartments: true, designations: true } }
        },
        orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }]
      });
      return reply.send({
        success: true,
        data: items.map(d => ({
          id: d.id,
          name: d.name,
          code: d.code || autoCodeFromName(d.name, 5),
          color: d.color || '#f97316',
          companyTag: d.companyTag || '',
          description: d.description || '',
          roleCount: d._count?.roles || 0,
          subDepartmentCount: d._count?.subDepartments || 0,
          designationCount: d._count?.designations || 0
        }))
      });
    } catch (err) {
      fastify.log.error(err);
      return reply.status(500).send({ success: false, error: 'Failed to fetch departments' });
    }
  });

  fastify.post('/api/departments', {
    preHandler: [fastify.authenticate, requireOwnerOrPermission('roles', 'create')]
  }, async (request, reply) => {
    try {
      const orgId = request.user.organizationId;
      const { name, code, color, companyTag, description } = request.body || {};
      const cleanName = typeof name === 'string' ? name.trim().slice(0, 80) : '';
      if (cleanName.length < 2) {
        return reply.status(400).send({ success: false, error: 'Department name must be at least 2 characters' });
      }

      const existing = await prisma.teamDepartment.findFirst({
        where: { organizationId: orgId, name: cleanName }
      });
      if (existing) {
        return reply.status(409).send({ success: false, error: `Department "${cleanName}" already exists` });
      }

      const cleanCode = typeof code === 'string' && code.trim()
        ? code.trim().toUpperCase().slice(0, 12)
        : autoCodeFromName(cleanName, 5);

      const created = await prisma.teamDepartment.create({
        data: {
          organizationId: orgId,
          name: cleanName,
          code: cleanCode,
          color: typeof color === 'string' && /^#[0-9a-fA-F]{6}$/.test(color.trim()) ? color.trim() : '#f97316',
          companyTag: typeof companyTag === 'string' && companyTag.trim() ? companyTag.trim().slice(0, 60) : null,
          description: description ? String(description).trim().slice(0, 200) : `${cleanName} Department`
        }
      });

      return reply.status(201).send({
        success: true,
        data: {
          id: created.id,
          name: created.name,
          code: created.code,
          color: created.color,
          companyTag: created.companyTag || '',
          description: created.description || '',
          roleCount: 0
        }
      });
    } catch (err) {
      fastify.log.error(err);
      return reply.status(500).send({ success: false, error: 'Failed to create department' });
    }
  });

  fastify.patch('/api/departments/:id', {
    preHandler: [fastify.authenticate, requireOwnerOrPermission('roles', 'edit')]
  }, async (request, reply) => {
    try {
      const orgId = request.user.organizationId;
      const { id } = request.params;
      const { name, code, color, companyTag, description } = request.body || {};
      const cleanName = typeof name === 'string' ? name.trim().slice(0, 80) : '';
      if (cleanName.length < 2) {
        return reply.status(400).send({ success: false, error: 'Department name must be at least 2 characters' });
      }

      const existing = await prisma.teamDepartment.findFirst({
        where: { id, organizationId: orgId }
      });
      if (!existing) {
        return reply.status(404).send({ success: false, error: 'Department not found' });
      }

      const duplicate = await prisma.teamDepartment.findFirst({
        where: { organizationId: orgId, name: cleanName, id: { not: id } }
      });
      if (duplicate) {
        return reply.status(409).send({ success: false, error: `Department "${cleanName}" already exists` });
      }

      const updated = await prisma.$transaction(async (tx) => {
        const dept = await tx.teamDepartment.update({
          where: { id: existing.id },
          data: {
            name: cleanName,
            ...(code !== undefined ? { code: String(code).trim().toUpperCase().slice(0, 12) || autoCodeFromName(cleanName, 5) } : {}),
            ...(color !== undefined && /^#[0-9a-fA-F]{6}$/.test(String(color).trim()) ? { color: String(color).trim() } : {}),
            ...(companyTag !== undefined ? { companyTag: String(companyTag).trim().slice(0, 60) || null } : {}),
            ...(description !== undefined ? { description: String(description).trim().slice(0, 200) } : {})
          }
        });

        const linkedRoles = await tx.role.findMany({
          where: { organizationId: orgId, departmentId: dept.id },
          include: { designation: true }
        });
        for (const r of linkedRoles) {
          if (r.designation) {
            const nextRoleName = `${cleanName} ${r.designation.name}`.trim().slice(0, 80);
            const nameTaken = await tx.role.findFirst({
              where: { organizationId: orgId, name: nextRoleName, id: { not: r.id } }
            });
            if (!nameTaken) {
              await tx.role.update({ where: { id: r.id }, data: { name: nextRoleName } });
            }
          }
        }

        if (existing.name !== cleanName) {
          await tx.organizationMember.updateMany({
            where: { organizationId: orgId, department: existing.name },
            data: { department: cleanName }
          });
        }
        return dept;
      });

      return reply.send({
        success: true,
        data: {
          id: updated.id,
          name: updated.name,
          code: updated.code || '',
          color: updated.color || '#f97316',
          companyTag: updated.companyTag || '',
          description: updated.description || ''
        }
      });
    } catch (err) {
      fastify.log.error(err);
      return reply.status(500).send({ success: false, error: 'Failed to update department' });
    }
  });

  fastify.delete('/api/departments/:id', {
    preHandler: [fastify.authenticate, requireOwnerOrPermission('roles', 'delete')]
  }, async (request, reply) => {
    try {
      const orgId = request.user.organizationId;
      const { id } = request.params;
      const existing = await prisma.teamDepartment.findFirst({
        where: { id, organizationId: orgId }
      });
      if (!existing) {
        return reply.status(404).send({ success: false, error: 'Department not found' });
      }
      await prisma.$transaction(async (tx) => {
        await tx.teamDesignation.deleteMany({
          where: { organizationId: orgId, departmentId: existing.id }
        });
        await tx.teamDepartment.delete({ where: { id: existing.id } });
      });
      return reply.send({ success: true, message: 'Department deleted' });
    } catch (err) {
      fastify.log.error(err);
      return reply.status(500).send({ success: false, error: 'Failed to delete department' });
    }
  });

  // ==============================================================
  // SUB-DEPARTMENTS CRUD (/api/sub-departments)
  // ==============================================================
  fastify.post('/api/sub-departments', {
    preHandler: [fastify.authenticate, requireOwnerOrPermission('roles', 'create')]
  }, async (request, reply) => {
    try {
      const orgId = request.user.organizationId;
      const { departmentId, name, code, description } = request.body || {};
      const cleanName = typeof name === 'string' ? name.trim().slice(0, 80) : '';
      if (!departmentId) {
        return reply.status(400).send({ success: false, error: 'Parent department is required' });
      }
      if (cleanName.length < 2) {
        return reply.status(400).send({ success: false, error: 'Sub-Department name must be at least 2 characters' });
      }

      const parentDept = await prisma.teamDepartment.findFirst({
        where: { id: departmentId, organizationId: orgId }
      });
      if (!parentDept) {
        return reply.status(404).send({ success: false, error: 'Parent department not found' });
      }

      const duplicate = await prisma.teamSubDepartment.findFirst({
        where: { departmentId: parentDept.id, name: cleanName }
      });
      if (duplicate) {
        return reply.status(409).send({ success: false, error: `Sub-Department "${cleanName}" already exists in ${parentDept.name}` });
      }

      const created = await prisma.teamSubDepartment.create({
        data: {
          organizationId: orgId,
          departmentId: parentDept.id,
          name: cleanName,
          code: typeof code === 'string' && code.trim() ? code.trim().toUpperCase().slice(0, 12) : autoCodeFromName(cleanName, 5),
          description: description ? String(description).trim().slice(0, 200) : `${cleanName} under ${parentDept.name}`
        }
      });

      return reply.status(201).send({ success: true, data: created });
    } catch (err) {
      fastify.log.error(err);
      return reply.status(500).send({ success: false, error: 'Failed to create sub-department' });
    }
  });

  fastify.patch('/api/sub-departments/:id', {
    preHandler: [fastify.authenticate, requireOwnerOrPermission('roles', 'edit')]
  }, async (request, reply) => {
    try {
      const orgId = request.user.organizationId;
      const { id } = request.params;
      const { departmentId, name, code, description } = request.body || {};
      const cleanName = typeof name === 'string' ? name.trim().slice(0, 80) : '';
      if (cleanName.length < 2) {
        return reply.status(400).send({ success: false, error: 'Sub-Department name must be at least 2 characters' });
      }

      const existing = await prisma.teamSubDepartment.findFirst({
        where: { id, organizationId: orgId }
      });
      if (!existing) {
        return reply.status(404).send({ success: false, error: 'Sub-Department not found' });
      }

      let targetDeptId = existing.departmentId;
      if (departmentId && departmentId !== existing.departmentId) {
        const nextDept = await prisma.teamDepartment.findFirst({
          where: { id: departmentId, organizationId: orgId }
        });
        if (!nextDept) {
          return reply.status(404).send({ success: false, error: 'Target parent department not found' });
        }
        targetDeptId = nextDept.id;
      }

      const duplicate = await prisma.teamSubDepartment.findFirst({
        where: { departmentId: targetDeptId, name: cleanName, id: { not: existing.id } }
      });
      if (duplicate) {
        return reply.status(409).send({ success: false, error: `Sub-Department "${cleanName}" already exists in this department` });
      }

      const updated = await prisma.$transaction(async (tx) => {
        const sub = await tx.teamSubDepartment.update({
          where: { id: existing.id },
          data: {
            departmentId: targetDeptId,
            name: cleanName,
            ...(code !== undefined ? { code: String(code).trim().toUpperCase().slice(0, 12) || autoCodeFromName(cleanName, 5) } : {}),
            ...(description !== undefined ? { description: String(description).trim().slice(0, 200) } : {})
          }
        });

        if (targetDeptId !== existing.departmentId) {
          await tx.teamDesignation.updateMany({
            where: { organizationId: orgId, subDepartmentId: existing.id },
            data: { departmentId: targetDeptId }
          });
        }
        return sub;
      });

      return reply.send({ success: true, data: updated });
    } catch (err) {
      fastify.log.error(err);
      return reply.status(500).send({ success: false, error: 'Failed to update sub-department' });
    }
  });

  fastify.delete('/api/sub-departments/:id', {
    preHandler: [fastify.authenticate, requireOwnerOrPermission('roles', 'delete')]
  }, async (request, reply) => {
    try {
      const orgId = request.user.organizationId;
      const { id } = request.params;
      const existing = await prisma.teamSubDepartment.findFirst({
        where: { id, organizationId: orgId }
      });
      if (!existing) {
        return reply.status(404).send({ success: false, error: 'Sub-Department not found' });
      }
      await prisma.$transaction(async (tx) => {
        await tx.teamDesignation.deleteMany({
          where: { organizationId: orgId, subDepartmentId: existing.id }
        });
        await tx.teamSubDepartment.delete({ where: { id: existing.id } });
      });
      return reply.send({ success: true, message: 'Sub-Department deleted' });
    } catch (err) {
      fastify.log.error(err);
      return reply.status(500).send({ success: false, error: 'Failed to delete sub-department' });
    }
  });

  // ==============================================================
  // DESIGNATIONS CRUD (/api/designations)
  // ==============================================================
  fastify.get('/api/designations', {
    preHandler: [fastify.authenticate, requireOwnerOrAnyPermission(['team', 'view'], ['roles', 'view'])]
  }, async (request, reply) => {
    try {
      const orgId = request.user.organizationId;
      const items = await prisma.teamDesignation.findMany({
        where: { organizationId: orgId },
        include: {
          department: { select: { id: true, name: true } },
          subDepartment: { select: { id: true, name: true } },
          _count: { select: { roles: true } }
        },
        orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }]
      });
      return reply.send({
        success: true,
        data: items.map(d => ({
          id: d.id,
          name: d.name,
          code: d.code || autoCodeFromName(d.name, 8),
          level: d.level || '',
          tagLabel: d.tagLabel || '',
          departmentId: d.departmentId || null,
          subDepartmentId: d.subDepartmentId || null,
          departmentName: d.department?.name || '',
          subDepartmentName: d.subDepartment?.name || '',
          description: d.description || '',
          roleCount: d._count?.roles || 0
        }))
      });
    } catch (err) {
      fastify.log.error(err);
      return reply.status(500).send({ success: false, error: 'Failed to fetch designations' });
    }
  });

  fastify.post('/api/designations', {
    preHandler: [fastify.authenticate, requireOwnerOrPermission('roles', 'create')]
  }, async (request, reply) => {
    try {
      const orgId = request.user.organizationId;
      const { name, code, level, tagLabel, description, departmentId, subDepartmentId } = request.body || {};
      const cleanName = typeof name === 'string' ? name.trim().slice(0, 80) : '';
      if (cleanName.length < 2) {
        return reply.status(400).send({ success: false, error: 'Designation name must be at least 2 characters' });
      }

      let resolvedDeptId = departmentId || null;
      let resolvedSubDeptId = subDepartmentId || null;

      if (resolvedSubDeptId) {
        const sub = await prisma.teamSubDepartment.findFirst({
          where: { id: resolvedSubDeptId, organizationId: orgId }
        });
        if (!sub) {
          return reply.status(404).send({ success: false, error: 'Selected Sub-Department not found' });
        }
        resolvedDeptId = sub.departmentId;
      } else if (resolvedDeptId) {
        const dept = await prisma.teamDepartment.findFirst({
          where: { id: resolvedDeptId, organizationId: orgId }
        });
        if (!dept) {
          return reply.status(404).send({ success: false, error: 'Selected Department not found' });
        }
      }

      const existing = await prisma.teamDesignation.findFirst({
        where: {
          organizationId: orgId,
          name: cleanName,
          subDepartmentId: resolvedSubDeptId
        }
      });
      if (existing) {
        return reply.status(409).send({ success: false, error: `Designation "${cleanName}" already exists in this sub-department` });
      }

      const created = await prisma.teamDesignation.create({
        data: {
          organizationId: orgId,
          departmentId: resolvedDeptId,
          subDepartmentId: resolvedSubDeptId,
          name: cleanName,
          code: typeof code === 'string' && code.trim() ? code.trim().toUpperCase().slice(0, 20) : autoCodeFromName(cleanName, 8),
          level: typeof level === 'string' && level.trim() ? level.trim().toUpperCase().slice(0, 8) : null,
          tagLabel: typeof tagLabel === 'string' && tagLabel.trim() ? tagLabel.trim().slice(0, 40) : null,
          description: description ? String(description).trim().slice(0, 200) : `${cleanName} Designation`
        }
      });

      return reply.status(201).send({
        success: true,
        data: {
          id: created.id,
          name: created.name,
          code: created.code,
          level: created.level || '',
          tagLabel: created.tagLabel || '',
          departmentId: created.departmentId,
          subDepartmentId: created.subDepartmentId,
          description: created.description || '',
          roleCount: 0
        }
      });
    } catch (err) {
      fastify.log.error(err);
      return reply.status(500).send({ success: false, error: 'Failed to create designation' });
    }
  });

  fastify.patch('/api/designations/:id', {
    preHandler: [fastify.authenticate, requireOwnerOrPermission('roles', 'edit')]
  }, async (request, reply) => {
    try {
      const orgId = request.user.organizationId;
      const { id } = request.params;
      const { name, code, level, tagLabel, description, departmentId, subDepartmentId } = request.body || {};
      const cleanName = typeof name === 'string' ? name.trim().slice(0, 80) : '';
      if (cleanName.length < 2) {
        return reply.status(400).send({ success: false, error: 'Designation name must be at least 2 characters' });
      }

      const existing = await prisma.teamDesignation.findFirst({
        where: { id, organizationId: orgId }
      });
      if (!existing) {
        return reply.status(404).send({ success: false, error: 'Designation not found' });
      }

      let resolvedDeptId = departmentId !== undefined ? (departmentId || null) : existing.departmentId;
      let resolvedSubDeptId = subDepartmentId !== undefined ? (subDepartmentId || null) : existing.subDepartmentId;

      if (resolvedSubDeptId) {
        const sub = await prisma.teamSubDepartment.findFirst({
          where: { id: resolvedSubDeptId, organizationId: orgId }
        });
        if (!sub) {
          return reply.status(404).send({ success: false, error: 'Selected Sub-Department not found' });
        }
        resolvedDeptId = sub.departmentId;
      }

      const duplicate = await prisma.teamDesignation.findFirst({
        where: {
          organizationId: orgId,
          name: cleanName,
          subDepartmentId: resolvedSubDeptId,
          id: { not: id }
        }
      });
      if (duplicate) {
        return reply.status(409).send({ success: false, error: `Designation "${cleanName}" already exists in this sub-department` });
      }

      const updated = await prisma.$transaction(async (tx) => {
        const desig = await tx.teamDesignation.update({
          where: { id: existing.id },
          data: {
            name: cleanName,
            departmentId: resolvedDeptId,
            subDepartmentId: resolvedSubDeptId,
            ...(code !== undefined ? { code: String(code).trim().toUpperCase().slice(0, 20) || autoCodeFromName(cleanName, 8) } : {}),
            ...(level !== undefined ? { level: String(level).trim().toUpperCase().slice(0, 8) || null } : {}),
            ...(tagLabel !== undefined ? { tagLabel: String(tagLabel).trim().slice(0, 40) || null } : {}),
            ...(description !== undefined ? { description: String(description).trim().slice(0, 200) } : {})
          }
        });

        const linkedRoles = await tx.role.findMany({
          where: { organizationId: orgId, designationId: desig.id },
          include: { department: true }
        });
        for (const r of linkedRoles) {
          if (r.department) {
            const nextRoleName = `${r.department.name} ${cleanName}`.trim().slice(0, 80);
            const nameTaken = await tx.role.findFirst({
              where: { organizationId: orgId, name: nextRoleName, id: { not: r.id } }
            });
            if (!nameTaken) {
              await tx.role.update({ where: { id: r.id }, data: { name: nextRoleName } });
            }
          }
        }

        if (existing.name !== cleanName) {
          await tx.organizationMember.updateMany({
            where: { organizationId: orgId, designation: existing.name },
            data: { designation: cleanName }
          });
        }
        return desig;
      });

      return reply.send({
        success: true,
        data: {
          id: updated.id,
          name: updated.name,
          code: updated.code || '',
          level: updated.level || '',
          tagLabel: updated.tagLabel || '',
          departmentId: updated.departmentId,
          subDepartmentId: updated.subDepartmentId,
          description: updated.description || ''
        }
      });
    } catch (err) {
      fastify.log.error(err);
      return reply.status(500).send({ success: false, error: 'Failed to update designation' });
    }
  });

  fastify.delete('/api/designations/:id', {
    preHandler: [fastify.authenticate, requireOwnerOrPermission('roles', 'delete')]
  }, async (request, reply) => {
    try {
      const orgId = request.user.organizationId;
      const { id } = request.params;
      const existing = await prisma.teamDesignation.findFirst({
        where: { id, organizationId: orgId }
      });
      if (!existing) {
        return reply.status(404).send({ success: false, error: 'Designation not found' });
      }
      await prisma.teamDesignation.delete({ where: { id: existing.id } });
      return reply.send({ success: true, message: 'Designation deleted' });
    } catch (err) {
      fastify.log.error(err);
      return reply.status(500).send({ success: false, error: 'Failed to delete designation' });
    }
  });
}

module.exports = departmentsRoutes;
