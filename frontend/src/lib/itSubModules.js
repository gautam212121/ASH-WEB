export const IT_SUB_MODULE_CONFIGS = [
  {
    key: 'seed_it_it_dashboard',
    name: 'IT Dashboard',
    mode: 'dashboard',
    subtitle: 'Real-time engineering snapshot across projects, tasks, bugs, deployments, and team execution.'
  },
  {
    key: 'seed_it_project_management',
    name: 'Project Management',
    group: 'delivery',
    mode: 'projects',
    subtitle: 'Create, track, edit, and manage software & website delivery projects.'
  },
  {
    key: 'seed_it_project_assignment',
    name: 'Project Assignment',
    group: 'delivery',
    mode: 'project_assignments',
    subtitle: 'Assign developers, QA, and project leads to active projects with clear roles.'
  },
  {
    key: 'seed_it_project_requirements',
    name: 'Project Requirements',
    group: 'delivery',
    mode: 'work_items',
    itemType: 'technical_requirement',
    singular: 'Requirement',
    subtitle: 'Capture and track functional & technical project requirements and acceptance criteria.',
    metaFields: [
      { key: 'featureArea', label: 'Feature / Module Area', placeholder: 'e.g. Auth, Billing, API' },
      { key: 'stakeholder', label: 'Requested By', placeholder: 'Client or Team Lead' },
      { key: 'acceptance', label: 'Acceptance Criteria', placeholder: 'Definition of done' }
    ]
  },
  {
    key: 'seed_it_task_management',
    name: 'Task Management',
    group: 'delivery',
    mode: 'tasks',
    subtitle: 'Assign, prioritize, update status, and complete engineering tasks linked to projects.'
  },
  {
    key: 'seed_it_sprint_management',
    name: 'Sprint Management',
    group: 'delivery',
    mode: 'work_items',
    itemType: 'sprint',
    singular: 'Sprint',
    subtitle: 'Plan and track engineering sprints, start/end dates, and sprint goals.',
    metaFields: [
      { key: 'sprintWindow', label: 'Sprint Window / Dates', placeholder: 'e.g. 2026-12-15 to 2026-12-29' },
      { key: 'storyPoints', label: 'Target Points / Scope', placeholder: 'e.g. 30 pts' },
      { key: 'sprintGoal', label: 'Sprint Goal', placeholder: 'Primary delivery objective' }
    ]
  },
  {
    key: 'seed_it_bug_tracking',
    name: 'Bug Tracking',
    group: 'code_qa',
    mode: 'work_items',
    itemType: 'bug',
    singular: 'Bug',
    subtitle: 'Log, reproduce, prioritize, and resolve software defects across modules.',
    metaFields: [
      { key: 'environment', label: 'Environment', placeholder: 'Production / Staging / Local' },
      { key: 'affectedUrl', label: 'Affected Route / Component', placeholder: 'e.g. /admin/leads' },
      { key: 'reproSteps', label: 'Steps to Reproduce', placeholder: '1. Go to... 2. Click...' }
    ]
  },
  {
    key: 'seed_it_issue_management',
    name: 'Issue Management',
    group: 'code_qa',
    mode: 'work_items',
    itemType: 'issue',
    singular: 'Issue',
    subtitle: 'Track operational blockers, technical incidents, and escalations.',
    metaFields: [
      { key: 'impactArea', label: 'Impact Area', placeholder: 'Backend / Frontend / Infra' },
      { key: 'rootCause', label: 'Root Cause', placeholder: 'Identified cause (if known)' },
      { key: 'resolution', label: 'Resolution Plan', placeholder: 'Next action to unblock' }
    ]
  },
  {
    key: 'seed_it_github_repository_management',
    name: 'GitHub Repository Management',
    group: 'code_qa',
    mode: 'work_items',
    itemType: 'github_repo',
    singular: 'Repository',
    subtitle: 'Maintain repository inventory, default branches, owners, and visibility.',
    metaFields: [
      { key: 'repoUrl', label: 'Repository URL', placeholder: 'https://github.com/org/repo' },
      { key: 'defaultBranch', label: 'Default Branch', placeholder: 'main' },
      { key: 'visibility', label: 'Visibility & Owner', placeholder: 'Private · Tech Lead' }
    ]
  },
  {
    key: 'seed_it_code_review',
    name: 'Code Review',
    group: 'code_qa',
    mode: 'work_items',
    itemType: 'code_review',
    singular: 'Code Review',
    subtitle: 'Track peer code reviews, review comments, and approval status.',
    metaFields: [
      { key: 'branchOrPr', label: 'Branch / PR Reference', placeholder: 'feat/auth-fix or #42' },
      { key: 'reviewer', label: 'Reviewer', placeholder: 'Reviewer name' },
      { key: 'findings', label: 'Review Findings', placeholder: 'Security / quality checks' }
    ]
  },
  {
    key: 'seed_it_pull_request_tracking',
    name: 'Pull Request Tracking',
    group: 'code_qa',
    mode: 'work_items',
    itemType: 'pull_request',
    singular: 'Pull Request',
    subtitle: 'Monitor open, reviewed, and merged pull requests across repositories.',
    metaFields: [
      { key: 'prUrl', label: 'PR URL / Number', placeholder: 'https://github.com/org/repo/pull/12' },
      { key: 'branches', label: 'Source -> Target Branch', placeholder: 'feat/xyz -> main' },
      { key: 'reviewer', label: 'Assigned Reviewer', placeholder: 'Reviewer name' }
    ]
  },
  {
    key: 'seed_it_api_documentation',
    name: 'API Documentation',
    group: 'infra_docs',
    mode: 'work_items',
    itemType: 'api_doc',
    singular: 'API Spec',
    showCatalogMeta: 'api',
    subtitle: 'Document REST API endpoints, auth requirements, and request/response contracts.',
    metaFields: [
      { key: 'method', label: 'HTTP Method', placeholder: 'GET / POST / PATCH / DELETE' },
      { key: 'endpoint', label: 'Endpoint Path', placeholder: '/api/v1/resource' },
      { key: 'auth', label: 'Auth & Payload Summary', placeholder: 'Bearer JWT · JSON body' }
    ]
  },
  {
    key: 'seed_it_database_management',
    name: 'Database Management',
    group: 'infra_docs',
    mode: 'work_items',
    itemType: 'database_change',
    singular: 'DB Record',
    showCatalogMeta: 'database',
    subtitle: 'Track schema migrations, table structures, index updates, and backup verifications.',
    metaFields: [
      { key: 'tableName', label: 'Table / Model Name', placeholder: 'e.g. leads, projects' },
      { key: 'changeType', label: 'Operation Type', placeholder: 'Migration / Index / Backup' },
      { key: 'rollback', label: 'Rollback / Safety Notes', placeholder: 'Verification steps' }
    ]
  },
  {
    key: 'seed_it_deployment_management',
    name: 'Deployment Management',
    group: 'infra_docs',
    mode: 'work_items',
    itemType: 'deployment',
    singular: 'Deployment',
    enableHealthPing: true,
    subtitle: 'Track staging & production deployments, release commits, and live deployment URLs.',
    metaFields: [
      { key: 'environment', label: 'Environment', placeholder: 'Production / Staging / Preview' },
      { key: 'version', label: 'Version / Commit SHA', placeholder: 'e.g. v1.4.2 or 59165d5' },
      { key: 'url', label: 'Live URL (for ping check)', placeholder: 'https://app.example.com' }
    ]
  },
  {
    key: 'seed_it_server_monitoring',
    name: 'Server Monitoring',
    group: 'infra_docs',
    mode: 'work_items',
    itemType: 'server_monitor',
    singular: 'Monitor Target',
    enableHealthPing: true,
    subtitle: 'Ping live API/server endpoints, verify database health, and track infrastructure alerts.',
    metaFields: [
      { key: 'url', label: 'Endpoint / Health URL', placeholder: 'https://api.example.com/api/health' },
      { key: 'hostRegion', label: 'Host / Region', placeholder: 'e.g. AWS / Vercel / TiDB' },
      { key: 'threshold', label: 'SLA / Alert Note', placeholder: 'Target < 300ms' }
    ]
  },
  {
    key: 'seed_it_website_management',
    name: 'Website Management',
    group: 'infra_docs',
    mode: 'work_items',
    itemType: 'website_item',
    singular: 'Website Item',
    enableHealthPing: true,
    subtitle: 'Manage live client & company websites, domains, SSL status, and uptime pings.',
    metaFields: [
      { key: 'url', label: 'Website URL', placeholder: 'https://example.com' },
      { key: 'hosting', label: 'Domain & Hosting', placeholder: 'Vercel / Cloudflare' },
      { key: 'sslNote', label: 'SSL & SEO Status', placeholder: 'Active SSL · Sitemap OK' }
    ]
  },
  {
    key: 'seed_it_software_maintenance',
    name: 'Software Maintenance',
    group: 'infra_docs',
    mode: 'work_items',
    itemType: 'maintenance',
    singular: 'Maintenance Task',
    subtitle: 'Schedule dependency upgrades, security patches, and recurring maintenance tasks.',
    metaFields: [
      { key: 'targetSystem', label: 'Target App / Service', placeholder: 'Frontend / Backend / DB' },
      { key: 'window', label: 'Maintenance Window', placeholder: 'e.g. Sunday 02:00 IST' },
      { key: 'backup', label: 'Backup & Verification', placeholder: 'Snapshot taken' }
    ]
  },
  {
    key: 'seed_it_technical_documentation',
    name: 'Technical Documentation',
    group: 'infra_docs',
    mode: 'work_items',
    itemType: 'tech_doc',
    singular: 'Doc Entry',
    subtitle: 'Store architecture docs, onboarding guides, runbooks, and SOPs.',
    metaFields: [
      { key: 'docSystem', label: 'System / Topic', placeholder: 'Architecture / Auth / Setup' },
      { key: 'docVersion', label: 'Version', placeholder: 'v1.0' },
      { key: 'docLink', label: 'External Reference (Optional)', placeholder: 'https://...' }
    ]
  },
  {
    key: 'seed_it_version_control',
    name: 'Version Control',
    group: 'code_qa',
    mode: 'work_items',
    itemType: 'version_control',
    singular: 'VCS Entry',
    subtitle: 'Track release tags, branching rules, merge checkpoints, and version history.',
    metaFields: [
      { key: 'repo', label: 'Repository', placeholder: 'org/repo' },
      { key: 'tagOrBranch', label: 'Tag / Branch', placeholder: 'v2.0.0 / main' },
      { key: 'changeSummary', label: 'Change Summary', placeholder: 'Key commits included' }
    ]
  },
  {
    key: 'seed_it_development_reports',
    name: 'Development Reports',
    group: 'reports',
    mode: 'reports',
    subtitle: 'Live engineering metrics across projects, tasks, bugs, deployments, and saved report logs.'
  },
  {
    key: 'seed_it_developer_performance',
    name: 'Developer Performance',
    group: 'reports',
    mode: 'performance',
    subtitle: 'Real-time task completion, project assignments, and delivery throughput per team member.'
  },
  {
    key: 'seed_it_testing_qa_management',
    name: 'Testing & QA Management',
    group: 'code_qa',
    mode: 'work_items',
    itemType: 'qa_test',
    singular: 'QA Test Case',
    subtitle: 'Manage test suites, regression runs, pass/fail outcomes, and release QA signoffs.',
    metaFields: [
      { key: 'suite', label: 'Test Suite / Feature', placeholder: 'Auth / Leads / Checkout' },
      { key: 'environment', label: 'Test Environment', placeholder: 'Staging / Local' },
      { key: 'result', label: 'Expected vs Actual Result', placeholder: 'All assertions passed' }
    ]
  },
  {
    key: 'seed_it_release_management',
    name: 'Release Management',
    group: 'infra_docs',
    mode: 'work_items',
    itemType: 'release',
    singular: 'Release',
    subtitle: 'Coordinate release versions, target dates, QA signoffs, and rollback plans.',
    metaFields: [
      { key: 'releaseVersion', label: 'Release Version', placeholder: 'e.g. v2.1.0' },
      { key: 'releaseDate', label: 'Target Release Date', placeholder: 'YYYY-MM-DD' },
      { key: 'rollbackPlan', label: 'Changelog / Rollback Plan', placeholder: 'Revert tag v2.0.9' }
    ]
  },
  {
    key: 'seed_it_technical_support',
    name: 'Technical Support',
    group: 'code_qa',
    mode: 'work_items',
    itemType: 'tech_support',
    singular: 'Support Ticket',
    subtitle: 'Track and resolve internal & client technical support tickets.',
    metaFields: [
      { key: 'reporter', label: 'Reported By / Client', placeholder: 'Name or team' },
      { key: 'channel', label: 'Support Channel', placeholder: 'Email / WhatsApp / Internal' },
      { key: 'resolution', label: 'Resolution Notes', placeholder: 'Troubleshooting steps' }
    ]
  }
];

const CONFIG_BY_KEY = new Map(IT_SUB_MODULE_CONFIGS.map(cfg => [cfg.key, cfg]));
const CONFIG_BY_NAME = new Map(IT_SUB_MODULE_CONFIGS.map(cfg => [cfg.name.toLowerCase(), cfg]));

export function resolveItSubModuleConfig(subModuleOrDynamicModule) {
  if (!subModuleOrDynamicModule) return null;
  const key = String(subModuleOrDynamicModule.key || subModuleOrDynamicModule.id || '').trim();
  if (key && CONFIG_BY_KEY.has(key)) return CONFIG_BY_KEY.get(key);

  const label = String(subModuleOrDynamicModule.name || subModuleOrDynamicModule.label || '').trim().toLowerCase();
  if (label && CONFIG_BY_NAME.has(label)) return CONFIG_BY_NAME.get(label);

  if (key.startsWith('seed_it_')) {
    return {
      key,
      name: subModuleOrDynamicModule.name || subModuleOrDynamicModule.label || 'IT Module',
      mode: 'work_items',
      itemType: 'task',
      singular: 'IT Item',
      subtitle: subModuleOrDynamicModule.description || 'Manage IT work items in MySQL.',
      metaFields: []
    };
  }
  return null;
}

export function serializeItDescription(notes, metaObj = {}, metaFields = []) {
  const cleanNotes = String(notes || '').trim();
  const lines = [];
  for (const field of metaFields) {
    const val = String(metaObj?.[field.key] || '').trim();
    if (val) lines.push(`${field.label}: ${val}`);
  }
  if (lines.length === 0) return cleanNotes;
  return `${cleanNotes}${cleanNotes ? '\n\n' : ''}---\n${lines.join('\n')}`;
}

export function parseItDescription(rawDescription, metaFields = []) {
  const raw = String(rawDescription || '');
  const marker = '\n---\n';
  const idx = raw.lastIndexOf(marker);
  if (idx === -1) {
    if (raw.startsWith('---\n')) {
      const meta = {};
      for (const line of raw.slice(4).split('\n')) {
        const colon = line.indexOf(':');
        if (colon === -1) continue;
        const label = line.slice(0, colon).trim();
        const val = line.slice(colon + 1).trim();
        const field = metaFields.find(f => f.label === label);
        if (field) meta[field.key] = val;
      }
      return { notes: '', meta };
    }
    return { notes: raw, meta: {} };
  }

  const notes = raw.slice(0, idx).trim();
  const metaBlock = raw.slice(idx + marker.length);
  const meta = {};
  for (const line of metaBlock.split('\n')) {
    const colon = line.indexOf(':');
    if (colon === -1) continue;
    const label = line.slice(0, colon).trim();
    const val = line.slice(colon + 1).trim();
    const field = metaFields.find(f => f.label === label);
    if (field) meta[field.key] = val;
  }
  return { notes, meta };
}
