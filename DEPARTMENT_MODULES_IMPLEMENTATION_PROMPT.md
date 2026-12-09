# Dynamic Department Modules and HRMS Prompt

Use this prompt with the existing LeadPro CRM repository:

```text
Act as a senior full-stack engineer. Extend the existing LeadPro CRM; do not replace working authentication, organization isolation, or existing UI/API behavior. Inspect the Next.js frontend, Fastify API, Prisma schema, permission checks, department hierarchy, role editor, and tests before coding.

CORE REQUIREMENT
Build an organization-scoped, database-driven module catalog. Admins must be able to create, edit, assign, enable/disable, and soft-delete modules without frontend code changes. Modules can be assigned to departments, sub-departments, and designations. Updates must refresh role permission trees and employee dashboards. Store module descriptions, icon, route metadata, available actions, dependencies, safe API/database metadata, status, timestamps, and audit history.

MODULE ACTIONS
Support View, Create, Edit, Update, Delete, Approve, and Export. Validate every action on the backend; a sidebar filter is not authorization. The permission editor should be responsive and organized with department filtering, module search, collapsible groups, bulk selection limited to visible modules, and explicit save state.

DEFAULT SEED CATALOG
Use the module names in backend/prisma/department-modules.seed.json as initial database seed data—not as runtime department-to-module rules. Include Management, Sales, IT, Marketing, Finance, HR, and employee self-service modules. Seed records must be safe to rerun and must not overwrite existing Admin edits. New departments/modules created later must be database-driven and require no manual frontend changes.

EMPLOYEE SELF-SERVICE MODULES
My Dashboard, My Profile, My Attendance, My Leave, My Tasks, My Projects, My Documents, Notifications, Announcements, and Help & Support. Implement real screens and APIs before claiming a module is functional; do not show fabricated data or success-shaped placeholders.

DEVELOPER DASHBOARD AND PRIVACY
- The Developer dashboard may inspect all departments, sub-departments, designations, module metadata/status, role permission assignments, dependencies, safe API/database structure metadata, development tasks, bugs, feature requests, technical requirements, and module/activity history.
- Do not return salary values, payroll records, private HR documents, financial transactions, credentials, API secrets, or other sensitive business data from Developer inventory endpoints.
- Salary, private HR, and financial data require separate Admin-granted permissions and server-side authorization. Developer access to module metadata must not grant access to the underlying business records.
- Never grant access based on email or a role-name string. Use explicit permission keys and organization-scoped role assignments.

DEPARTMENT STARTER MODULES
Management: Management Dashboard, Company Overview, Employee Overview, Department Performance, Business Reports, Revenue Overview, Target & Achievement, Strategic Planning, Task Monitoring, Approval Management, Meeting Management, Company Announcements, Performance Reports.
Sales: Sales Dashboard, Lead Management, Lead Assignment, Lead Follow-up, Lead Status Tracking, Customer Management, Sales Pipeline, Calling History, Call Reports, Daily Calling Targets, Sales Targets, Conversion Reports, Team Performance, Sales Activities, Follow-up Reminders, Customer Feedback.
IT: IT Dashboard, Project Management, Project Assignment, Project Requirements, Task Management, Sprint Management, Bug Tracking, Issue Management, GitHub Repository Management, Code Review, Pull Request Tracking, API Documentation, Database Management, Deployment Management, Server Monitoring, Website Management, Software Maintenance, Technical Documentation, Version Control, Development Reports, Developer Performance, Testing & QA Management, Release Management, Technical Support.
Marketing: Marketing Dashboard, Campaign Management, Meta Ads Management, Google Ads Management, Social Media Management, Content Management, Creative Management, SEO Management, Website Traffic Reports, Marketing Leads, Campaign Budget, Ad Spend Tracking, Campaign Performance, Conversion Tracking, Audience Management, Marketing Analytics, ROI Reports.
Finance: Finance Dashboard, Income Management, Expense Management, Employee Salary Management, Payroll Management, Invoice Management, Billing Management, Payment Tracking, Reimbursement Requests, Budget Management, Department Expenses, Tax Records, Financial Reports, Profit & Loss Reports, Payment Approvals.
HR: HR Dashboard, Employee Management, Employee Directory, Employee Onboarding, Employee Documents, Attendance Management, Leave Management, Leave Approval, Holiday Management, Shift Management, Work Hours Tracking, Performance Management, Employee Appraisal, Training Management, Recruitment Management, Interview Management, Employee Exit Management, Employee Feedback, HR Announcements, Employee Reports.

DASHBOARDS
Provide a responsive sidebar, searchable department hierarchy, department dashboards, employee-specific dashboards, and a centralized read-only Developer dashboard. Dynamic module cards should be derived from active catalog assignments plus effective permission grants. If a module lacks a real feature route/API, label that clearly and do not imply the feature is operational.

DATA AND SECURITY
- Use Prisma relations and organization scoping for every read/write.
- Validate that designation and sub-department assignments belong to the selected department.
- Preserve deleted module metadata and revision history with soft deletion.
- Audit module create/update/disable/delete and technical work-item changes.
- Keep technical metadata free of secrets; never store keys, tokens, or passwords in module descriptions.
- Preserve existing data; create safe migrations and documented deployment commands. Do not silently run production schema mutations.

VALIDATION
Add focused tests for module CRUD authorization, organization isolation, assignment validation, permission-tree updates, sidebar filtering, module status changes, audit history, and Developer data privacy. Run Prisma validation/client generation, backend tests, frontend lint, and production build. Distinguish implemented features from planned catalog entries and report any pre-existing warnings.
```
