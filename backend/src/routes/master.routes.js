const { prisma } = require('../lib/prisma');
const { requireOwnerOrAnyPermission } = require('../lib/auth');

function getRangeStart(range) {
  const now = new Date();
  if (range === '7d') return new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  if (range === '30d') return new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  if (range === '90d') return new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
  return null;
}

async function masterRoutes(fastify) {
  // GET /api/master/overview - Complete real-time project overview, flowcharts, and analysis charts
  fastify.get('/api/master/overview', {
    preHandler: [
      fastify.authenticate,
      requireOwnerOrAnyPermission(['master', 'view'], ['analytics', 'view'])
    ]
  }, async (request, reply) => {
    try {
      const orgId = request.user.organizationId;
      const range = String(request.query?.range || '30d');
      const filterCategoryId = request.query?.categoryId ? String(request.query.categoryId) : '';
      const rangeStart = getRangeStart(range);

      const now = new Date();
      const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      const startOfWeek = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

      const [
        categories,
        metaConnections,
        allLeads,
        members,
        tasks,
        calls,
        recentActivity
      ] = await Promise.all([
        prisma.leadCategory.findMany({
          where: { organizationId: orgId, isActive: true },
          orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }]
        }),
        prisma.metaConnection.findMany({
          where: { organizationId: orgId },
          include: { category: { select: { id: true, name: true, slug: true, color: true } } },
          orderBy: [{ slotNumber: 'asc' }, { createdAt: 'asc' }]
        }),
        prisma.lead.findMany({
          where: {
            organizationId: orgId,
            ...(rangeStart ? { createdAt: { gte: rangeStart } } : {}),
            ...(filterCategoryId ? { categoryId: filterCategoryId } : {})
          },
          include: {
            assignments: { select: { memberId: true } }
          },
          orderBy: { createdAt: 'asc' }
        }),
        prisma.organizationMember.findMany({
          where: { organizationId: orgId },
          include: {
            user: { select: { name: true, email: true, isActive: true } },
            role: { select: { name: true } }
          }
        }),
        prisma.task.findMany({
          where: { organizationId: orgId },
          select: { id: true, status: true, dueDate: true, assignedToId: true, priority: true }
        }),
        prisma.call.findMany({
          where: {
            organizationId: orgId,
            ...(rangeStart ? { createdAt: { gte: rangeStart } } : {})
          },
          select: { id: true, callerId: true, status: true, outcome: true, createdAt: true }
        }),
        prisma.activityLog.findMany({
          where: { organizationId: orgId },
          include: {
            member: { include: { user: { select: { name: true } } } }
          },
          orderBy: { createdAt: 'desc' },
          take: 15
        })
      ]);

      // Summary KPIs
      let todayLeads = 0;
      let weekLeads = 0;
      let pipelineValue = 0;
      let wonRevenue = 0;
      let wonLeads = 0;
      let unassignedLeads = 0;

      const stageCounts = {
        new: 0,
        contacted: 0,
        qualified: 0,
        negotiation: 0,
        won: 0,
        lost: 0
      };

      const sourceCounts = {
        meta: 0,
        website: 0,
        manual: 0
      };

      const categoryStatsMap = new Map();
      for (const cat of categories) {
        categoryStatsMap.set(cat.id, {
          id: cat.id,
          name: cat.name,
          slug: cat.slug,
          icon: cat.icon,
          color: cat.color,
          subTypes: Array.isArray(cat.subTypes) ? cat.subTypes : [],
          total: 0,
          new: 0,
          contacted: 0,
          qualified: 0,
          negotiation: 0,
          won: 0,
          lost: 0,
          pipelineValue: 0,
          wonRevenue: 0,
          conversionRate: 0,
          unassignedCount: 0,
          metaLeads: 0,
          websiteLeads: 0,
          manualLeads: 0,
          subTypeCounts: {},
          fieldValueCounts: {}
        });
      }

      // Uncategorized bucket if any old leads lack categoryId
      const uncategorizedBucket = {
        id: 'uncategorized',
        name: 'General / Uncategorized',
        slug: 'uncategorized',
        icon: 'grid',
        color: '#64748b',
        subTypes: [],
        total: 0,
        new: 0,
        contacted: 0,
        qualified: 0,
        negotiation: 0,
        won: 0,
        lost: 0,
        pipelineValue: 0,
        wonRevenue: 0,
        conversionRate: 0,
        unassignedCount: 0,
        metaLeads: 0,
        websiteLeads: 0,
        manualLeads: 0,
        subTypeCounts: {},
        fieldValueCounts: {}
      };

      // Trend aggregation (by day YYYY-MM-DD)
      const trendDays = range === '7d' ? 7 : range === '90d' ? 30 : 14;
      const trendMap = new Map();
      for (let i = trendDays - 1; i >= 0; i -= 1) {
        const d = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
        const key = d.toISOString().slice(0, 10);
        const byCat = {};
        for (const cat of categories) byCat[cat.slug] = 0;
        trendMap.set(key, { date: key, total: 0, won: 0, byCategory: byCat });
      }

      // Team performance accumulator
      const teamPerfMap = new Map();
      for (const m of members) {
        teamPerfMap.set(m.id, {
          memberId: m.id,
          name: m.user?.name || 'Staff',
          role: m.isOwner ? 'Owner' : (m.role?.name || 'Member'),
          department: m.department || 'Operations',
          isActive: m.isActive && (m.user?.isActive ?? true),
          assignedLeads: 0,
          wonLeads: 0,
          revenueWon: 0,
          callsCount: 0,
          completedTasks: 0,
          pendingTasks: 0
        });
      }

      // Meta performance accumulator
      const metaPerfMap = new Map();
      for (const mc of metaConnections) {
        metaPerfMap.set(mc.id, {
          id: mc.id,
          slotNumber: mc.slotNumber,
          name: mc.name,
          categoryId: mc.categoryId,
          categoryName: mc.category?.name || 'Unmapped',
          categoryColor: mc.category?.color || '#64748b',
          status: mc.status,
          totalLeadsSynced: mc.totalLeadsSynced || 0,
          rangeLeads: 0,
          wonCount: 0,
          lastSyncedAt: mc.lastSyncedAt ? mc.lastSyncedAt.toISOString() : null
        });
      }

      for (const lead of allLeads) {
        const val = Number(lead.value || 0);
        const statusKey = stageCounts[lead.status] !== undefined ? lead.status : 'new';
        stageCounts[statusKey] += 1;

        if (lead.createdAt >= startOfToday) todayLeads += 1;
        if (lead.createdAt >= startOfWeek) weekLeads += 1;
        if (statusKey === 'won') {
          wonLeads += 1;
          wonRevenue += val;
        } else if (statusKey !== 'lost') {
          pipelineValue += val;
        }

        const isUnassigned = !lead.assignments || lead.assignments.length === 0;
        if (isUnassigned) unassignedLeads += 1;

        const srcLower = String(lead.source || '').toLowerCase();
        const isMeta = Boolean(lead.metaConnectionId) || srcLower.includes('meta') || srcLower.includes('facebook') || srcLower.includes('instagram');
        const isWebsite = !isMeta && (srcLower.includes('website') || srcLower.includes('landing'));
        if (isMeta) sourceCounts.meta += 1;
        else if (isWebsite) sourceCounts.website += 1;
        else sourceCounts.manual += 1;

        const bucket = (lead.categoryId && categoryStatsMap.get(lead.categoryId)) || uncategorizedBucket;
        bucket.total += 1;
        bucket[statusKey] += 1;
        if (statusKey === 'won') bucket.wonRevenue += val;
        else if (statusKey !== 'lost') bucket.pipelineValue += val;
        if (isUnassigned) bucket.unassignedCount += 1;
        if (isMeta) bucket.metaLeads += 1;
        else if (isWebsite) bucket.websiteLeads += 1;
        else bucket.manualLeads += 1;

        if (lead.subType) {
          bucket.subTypeCounts[lead.subType] = (bucket.subTypeCounts[lead.subType] || 0) + 1;
        }
        const catObj = lead.categoryId ? categories.find(c => c.id === lead.categoryId) : null;
        const primarySelectField = Array.isArray(catObj?.fieldsSchema)
          ? catObj.fieldsSchema.find(f => f?.type === 'select' && f?.key)
          : null;
        const primaryFieldVal = primarySelectField && lead.categoryData && typeof lead.categoryData === 'object'
          ? lead.categoryData[primarySelectField.key]
          : null;
        if (primaryFieldVal) {
          bucket.fieldValueCounts[primaryFieldVal] = (bucket.fieldValueCounts[primaryFieldVal] || 0) + 1;
        }

        // Trend day bucket
        const dayKey = lead.createdAt.toISOString().slice(0, 10);
        const dayEntry = trendMap.get(dayKey);
        if (dayEntry) {
          dayEntry.total += 1;
          if (statusKey === 'won') dayEntry.won += 1;
          if (bucket.slug && dayEntry.byCategory[bucket.slug] !== undefined) {
            dayEntry.byCategory[bucket.slug] += 1;
          }
        }

        // Team attribution
        for (const assign of lead.assignments || []) {
          const perf = teamPerfMap.get(assign.memberId);
          if (perf) {
            perf.assignedLeads += 1;
            if (statusKey === 'won') {
              perf.wonLeads += 1;
              perf.revenueWon += val;
            }
          }
        }

        // Meta attribution
        if (lead.metaConnectionId && metaPerfMap.has(lead.metaConnectionId)) {
          const mp = metaPerfMap.get(lead.metaConnectionId);
          mp.rangeLeads += 1;
          if (statusKey === 'won') mp.wonCount += 1;
        }
      }

      const categoryStats = Array.from(categoryStatsMap.values()).map(cat => ({
        ...cat,
        conversionRate: cat.total > 0 ? Number(((cat.won / cat.total) * 100).toFixed(1)) : 0
      }));
      if (uncategorizedBucket.total > 0) {
        uncategorizedBucket.conversionRate = Number(((uncategorizedBucket.won / uncategorizedBucket.total) * 100).toFixed(1));
        categoryStats.push(uncategorizedBucket);
      }

      // Tasks & Calls summary
      let pendingTasks = 0;
      let overdueTasks = 0;
      for (const t of tasks) {
        if (t.status !== 'completed') {
          pendingTasks += 1;
          if (t.dueDate && t.dueDate < now) overdueTasks += 1;
          if (t.assignedToId && teamPerfMap.has(t.assignedToId)) {
            teamPerfMap.get(t.assignedToId).pendingTasks += 1;
          }
        } else if (t.assignedToId && teamPerfMap.has(t.assignedToId)) {
          teamPerfMap.get(t.assignedToId).completedTasks += 1;
        }
      }

      for (const c of calls) {
        if (c.callerId && teamPerfMap.has(c.callerId)) {
          teamPerfMap.get(c.callerId).callsCount += 1;
        }
      }

      const totalLeads = allLeads.length;
      const activeEmployees = members.filter(m => m.isActive && (m.user?.isActive ?? true)).length;
      const metaActiveCount = metaConnections.filter(mc => mc.status === 'connected').length;

      // Funnel stages with drop-off rates
      const contactedOrBeyond = stageCounts.contacted + stageCounts.qualified + stageCounts.negotiation + stageCounts.won;
      const qualifiedOrBeyond = stageCounts.qualified + stageCounts.negotiation + stageCounts.won;
      const negotiationOrBeyond = stageCounts.negotiation + stageCounts.won;
      const funnel = [
        { stage: 'Total Captured', key: 'all', count: totalLeads, pct: totalLeads ? 100 : 0 },
        { stage: 'Contacted+', key: 'contacted', count: contactedOrBeyond, pct: totalLeads ? Number(((contactedOrBeyond / totalLeads) * 100).toFixed(1)) : 0 },
        { stage: 'Qualified+', key: 'qualified', count: qualifiedOrBeyond, pct: totalLeads ? Number(((qualifiedOrBeyond / totalLeads) * 100).toFixed(1)) : 0 },
        { stage: 'Negotiation+', key: 'negotiation', count: negotiationOrBeyond, pct: totalLeads ? Number(((negotiationOrBeyond / totalLeads) * 100).toFixed(1)) : 0 },
        { stage: 'Won Deals', key: 'won', count: stageCounts.won, pct: totalLeads ? Number(((stageCounts.won / totalLeads) * 100).toFixed(1)) : 0 }
      ];

      // Actionable Alerts
      const alerts = [];
      if (unassignedLeads > 0) {
        alerts.push({
          type: 'warning',
          title: `${unassignedLeads} Unassigned Lead(s)`,
          detail: 'Assign these leads to team members for faster calling & conversion.'
        });
      }
      if (overdueTasks > 0) {
        alerts.push({
          type: 'danger',
          title: `${overdueTasks} Overdue Follow-up Task(s)`,
          detail: 'Tasks have crossed their scheduled due date.'
        });
      }
      const unconfiguredMeta = metaConnections.filter(mc => mc.status !== 'connected').length;
      if (unconfiguredMeta > 0) {
        alerts.push({
          type: 'info',
          title: `${unconfiguredMeta} Meta ID Slot(s) Pending Live Token/Page ID`,
          detail: 'Complete Meta Connect credentials to receive automatic Lead Ads.'
        });
      }

      return reply.send({
        success: true,
        data: {
          range,
          summary: {
            totalLeads,
            todayLeads,
            weekLeads,
            activeCategories: categories.length,
            metaActiveCount,
            metaTotalCount: metaConnections.length,
            totalEmployees: members.length,
            activeEmployees,
            pendingTasks,
            overdueTasks,
            totalCalls: calls.length,
            pipelineValue,
            wonRevenue,
            wonLeads,
            unassignedLeads,
            conversionRate: totalLeads > 0 ? Number(((wonLeads / totalLeads) * 100).toFixed(1)) : 0
          },
          categoryStats,
          flowchart: {
            sources: {
              metaSlots: metaConnections.map(mc => ({
                id: mc.id,
                slotNumber: mc.slotNumber,
                name: mc.name,
                categoryName: mc.category?.name || 'Unmapped',
                status: mc.status,
                leadsCount: metaPerfMap.get(mc.id)?.rangeLeads || 0
              })),
              metaTotal: sourceCounts.meta,
              websiteTotal: sourceCounts.website,
              manualTotal: sourceCounts.manual
            },
            categories: categoryStats.map(c => ({
              id: c.id,
              name: c.name,
              slug: c.slug,
              color: c.color,
              total: c.total,
              subTypeCounts: c.subTypeCounts
            })),
            assignment: {
              assigned: totalLeads - unassignedLeads,
              unassigned: unassignedLeads,
              activeTeam: activeEmployees
            },
            stages: stageCounts
          },
          charts: {
            dailyTrend: Array.from(trendMap.values()),
            funnel,
            metaPerformance: Array.from(metaPerfMap.values()),
            teamPerformance: Array.from(teamPerfMap.values())
              .sort((a, b) => b.wonLeads - a.wonLeads || b.assignedLeads - a.assignedLeads)
          },
          alerts,
          recentActivity: recentActivity.map(act => ({
            id: act.id,
            action: act.action,
            entity: act.entity,
            actorName: act.member?.user?.name || 'System',
            message: act.details?.message || act.action,
            createdAt: act.createdAt.toISOString()
          }))
        }
      });
    } catch (err) {
      fastify.log.error(err);
      return reply.status(500).send({ success: false, error: 'Failed to build Master overview' });
    }
  });
}

module.exports = masterRoutes;
