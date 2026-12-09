# LeadPro: Priority Implementation Plan

## Goal

First complete only the critical work needed to turn LeadPro from a prototype into a secure, multi-user CRM.

## Priority 1: Security and Organization Isolation

- [ ] Remove hardcoded demo passwords from production.
- [ ] Make `JWT_SECRET` a required environment variable.
- [ ] Disable fallback login and registration unless `DEMO_MODE` is enabled.
- [ ] Check `organizationId` in every database query.
- [ ] Use `id + organizationId`, not only `id`, for update and delete operations.
- [ ] Apply `requirePermission()` to every protected route.
- [ ] Allow role and member management only for owners or authorized administrators.
- [ ] Remove `details: err.message` from API responses.
- [ ] Add login rate limiting and failed-login logging.

### Done when

- A user from Organization A cannot view or modify Organization B data.
- No user can create, edit, or delete data without the required permission.
- Production does not use fake accounts or a default secret.

## Priority 2: Connect the Frontend to the Real Backend

Most leads, campaigns, tasks, and team data currently uses `localStorage`. Replace it with database APIs.

- [ ] Connect the leads UI to `/api/leads`.
- [ ] Connect the campaigns UI to `/api/campaigns`.
- [ ] Connect the tasks UI to `/api/tasks`.
- [ ] Connect the calls UI to `/api/calls`.
- [ ] Load members, roles, and activity logs from the backend.
- [ ] Remove `localStorage` for business data.
- [ ] Add loading, empty, error, and retry states.
- [ ] Refresh server data after successful mutations.

### Done when

- Two users see the same server data.
- Business data is not lost after a browser refresh or clearing local storage.

## Priority 3: API Validation and Reliable CRUD

- [ ] Validate body, query, and route parameters.
- [ ] Validate email, phone, amounts, and dates.
- [ ] Define allowed values for lead, task, campaign, and payment statuses.
- [ ] Add pagination to all list APIs.
- [ ] Add search, status filters, and sorting to leads.
- [ ] Verify that related records belong to the same organization.
- [ ] Use a consistent error response format.
- [ ] Use Prisma transactions for multi-record changes.

## Priority 4: Essential CRM Features

### Lead management

- [ ] Create lead pipeline stages.
- [ ] Add lead ownership and assignment.
- [ ] Add next follow-up and last-contacted dates.
- [ ] Add duplicate detection by email and phone.
- [ ] Create a lead detail page and activity timeline.
- [ ] Add CSV import and export.

### Follow-ups and calls

- [ ] Store follow-ups as database records.
- [ ] Add an overdue follow-up queue.
- [ ] Add reminders and missed follow-up alerts.
- [ ] Save call outcomes, notes, and follow-up actions.
- [ ] Add agent call history and a basic performance report.

### Done when

- A sales user can manage a lead from creation through conversion.
- Every call and follow-up appears in the lead timeline.
- Missed follow-ups are easy to identify.

## Priority 5: Replace Fake Metrics with Real Reports

- [ ] Calculate campaign reach, open rate, and generated leads from database records.
- [ ] Display the real `dueDate` for tasks.
- [ ] Add lead funnel and conversion reports.
- [ ] Add lead source and agent performance reports.
- [ ] Calculate campaign ROI and cost per lead.
- [ ] Remove hardcoded values from dashboard cards.

## Priority 6: Minimum Testing and Deployment Safety

- [ ] Write authentication tests.
- [ ] Write organization isolation tests.
- [ ] Write permission tests.
- [ ] Write lead CRUD tests.
- [ ] Run the frontend production build and ESLint.
- [ ] Run Prisma schema validation and client generation.
- [ ] Define a database backup and migration process.
- [ ] Add production error monitoring and health checks.

## Recommended Execution Order

1. Security and organization isolation
2. Remove `localStorage` and integrate the backend
3. Validation, pagination, and reliable CRUD
4. Lead pipeline and follow-up workflow
5. Real metrics and reports
6. Tests, monitoring, and deployment

## First Development Batch

Implement these 8 tasks first:

1. Make `JWT_SECRET` mandatory and validate the production environment.
2. Put the hardcoded demo fallback behind `DEMO_MODE`.
3. Add organization checks to lead routes.
4. Add permission middleware to lead routes.
5. Secure API error responses.
6. Connect the frontend leads module to `/api/leads`.
7. Add lead search and pagination.
8. Write lead security and CRUD tests.

## Final Success Criteria

- All shared business data is stored in the database.
- Every protected endpoint enforces authentication, permissions, and organization isolation.
- Production has no fake data or fallback secret.
- Dashboard metrics come from real database records.
- The core lead and follow-up workflow is protected by automated tests.
