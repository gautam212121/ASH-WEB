const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function seedRecords() {
  console.log('Seeding initial records for all modules into MySQL leadpro database...');

  const org = await prisma.organization.findFirst({ where: { slug: 'leadpro-hq' } });
  if (!org) {
    console.error('LeadPro HQ org not found. Run seed.js first.');
    return;
  }

  const ownerMember = await prisma.organizationMember.findFirst({
    where: { organizationId: org.id, isOwner: true }
  });

  const callerMember = await prisma.organizationMember.findFirst({
    where: { organizationId: org.id, designation: 'Tele-Calling Executive' }
  }) || ownerMember;

  const leadMgrMember = await prisma.organizationMember.findFirst({
    where: { organizationId: org.id, designation: 'Senior Lead Manager' }
  }) || ownerMember;

  // 1. Seed Leads
  const initialLeads = [
    { name: 'Rajesh Sharma', company: 'Acme Corp', phone: '+91 98765 43210', email: 'rajesh@acme.com', value: 250000, status: 'qualified', source: 'Website Landing Form', notes: 'Interested in SaaS 50-user annual plan' },
    { name: 'Pooja Verma', company: 'TechNova Solutions', phone: '+91 98111 22334', email: 'pooja@technova.io', value: 180000, status: 'contacted', source: 'Meta Ad Campaign', notes: 'Scheduled demo for Thursday' },
    { name: 'Suresh Kumar', company: 'Nexus Logistics', phone: '+91 99887 76655', email: 'suresh@nexuslog.com', value: 420000, status: 'negotiation', source: 'WhatsApp Outreach', notes: 'Proposal v2 sent, awaiting pricing signoff' },
    { name: 'Deepak Patel', company: 'CloudScale Inc', phone: '+91 97766 55443', email: 'deepak@cloudscale.com', value: 95000, status: 'new', source: 'Google Ads Form', notes: 'Inbound enquiry from Mumbai office' }
  ];

  for (const ld of initialLeads) {
    const existing = await prisma.lead.findFirst({
      where: { organizationId: org.id, phone: ld.phone }
    });
    if (!existing) {
      const createdLead = await prisma.lead.create({
        data: {
          organizationId: org.id,
          name: ld.name,
          company: ld.company,
          phone: ld.phone,
          email: ld.email,
          value: ld.value,
          status: ld.status,
          source: ld.source,
          notes: ld.notes,
          createdById: ownerMember.id
        }
      });

      // Assign to lead manager
      await prisma.leadAssignment.create({
        data: {
          leadId: createdLead.id,
          memberId: leadMgrMember.id
        }
      });
    }
  }

  // 2. Seed Campaigns
  const initialCampaigns = [
    { name: 'Q4 Enterprise SaaS Email Blast', type: 'Email', status: 'active', budget: 25000, description: 'Targeting 20,000 mid-market enterprises' },
    { name: 'WhatsApp Festive Offer Broadcast', type: 'WhatsApp', status: 'active', budget: 15000, description: 'Seasonal discount outreach with demo link' },
    { name: 'Google Ads Search - CRM Software', type: 'Google Ads', status: 'active', budget: 45000, description: 'High-intent search keyword ads' },
    { name: 'SMS Follow-up Promo Series', type: 'SMS', status: 'paused', budget: 8000, description: 'Nurturing dormant leads' }
  ];

  for (const cmp of initialCampaigns) {
    const existing = await prisma.campaign.findFirst({
      where: { organizationId: org.id, name: cmp.name }
    });
    if (!existing) {
      await prisma.campaign.create({
        data: {
          organizationId: org.id,
          name: cmp.name,
          type: cmp.type,
          status: cmp.status,
          budget: cmp.budget,
          description: cmp.description,
          createdById: ownerMember.id
        }
      });
    }
  }

  // 3. Seed Tasks
  const initialTasks = [
    { title: 'Schedule product demo callback with Rajesh Sharma', priority: 'high', status: 'pending', assignedToId: leadMgrMember.id },
    { title: 'Send revised custom pricing proposal to Nexus Logistics', priority: 'high', status: 'pending', assignedToId: leadMgrMember.id },
    { title: 'Call Pooja Verma for introductory consultation', priority: 'medium', status: 'completed', assignedToId: callerMember.id },
    { title: 'Send WhatsApp onboarding packet to won client', priority: 'low', status: 'pending', assignedToId: callerMember.id }
  ];

  for (const tsk of initialTasks) {
    const existing = await prisma.task.findFirst({
      where: { organizationId: org.id, title: tsk.title }
    });
    if (!existing) {
      await prisma.task.create({
        data: {
          organizationId: org.id,
          title: tsk.title,
          priority: tsk.priority,
          status: tsk.status,
          assignedToId: tsk.assignedToId,
          createdById: ownerMember.id
        }
      });
    }
  }

  // 4. Seed Calls
  const initialCalls = [
    { phoneNumber: '+91 98765 43210', outcome: 'Interested - Send Proposal', duration: 272, notes: 'Client interested in 50 user package', callerId: callerMember.id },
    { phoneNumber: '+91 98111 22334', outcome: 'Callback Scheduled', duration: 135, notes: 'Follow up on Thursday 3 PM', callerId: callerMember.id },
    { phoneNumber: '+91 99887 76655', outcome: 'Negotiation', duration: 310, notes: 'Discussed volume discount', callerId: leadMgrMember.id }
  ];

  for (const cl of initialCalls) {
    const existing = await prisma.call.findFirst({
      where: { organizationId: org.id, phoneNumber: cl.phoneNumber, callerId: cl.callerId }
    });
    if (!existing) {
      await prisma.call.create({
        data: {
          organizationId: org.id,
          phoneNumber: cl.phoneNumber,
          outcome: cl.outcome,
          duration: cl.duration,
          notes: cl.notes,
          callerId: cl.callerId,
          status: 'completed'
        }
      });
    }
  }

  // 5. Seed Activity Logs
  const initialLogs = [
    { action: 'lead_status_updated', entity: 'lead', details: { message: 'Updated status of lead to Qualified' }, memberId: leadMgrMember.id },
    { action: 'call_completed', entity: 'call', details: { message: 'Logged outbound call: Interested - Send Proposal' }, memberId: callerMember.id },
    { action: 'role_permission_updated', entity: 'role', details: { message: 'Modified permission matrix for Calling Executive' }, memberId: ownerMember.id }
  ];

  for (const lg of initialLogs) {
    await prisma.activityLog.create({
      data: {
        organizationId: org.id,
        memberId: lg.memberId,
        action: lg.action,
        entity: lg.entity,
        details: lg.details
      }
    });
  }

  console.log('✅ Initial module records successfully populated in MySQL leadpro database!');
}

seedRecords()
  .catch(e => console.error(e))
  .finally(() => prisma.$disconnect());
