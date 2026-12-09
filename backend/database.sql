-- ============================================================
-- LEADPRO SAAS DATABASE SCHEMA (MySQL)
-- Database Name: leadpro
-- ============================================================

CREATE DATABASE IF NOT EXISTS `leadpro` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `leadpro`;

-- 1. Organizations
CREATE TABLE IF NOT EXISTS `organizations` (
  `id` VARCHAR(36) NOT NULL PRIMARY KEY,
  `name` VARCHAR(191) NOT NULL,
  `slug` VARCHAR(191) NOT NULL UNIQUE,
  `logo` VARCHAR(191) NULL,
  `address` TEXT NULL,
  `phone` VARCHAR(50) NULL,
  `email` VARCHAR(191) NULL,
  `plan` VARCHAR(50) NOT NULL DEFAULT 'free',
  `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Users
CREATE TABLE IF NOT EXISTS `users` (
  `id` VARCHAR(36) NOT NULL PRIMARY KEY,
  `name` VARCHAR(191) NOT NULL,
  `email` VARCHAR(191) NOT NULL UNIQUE,
  `password` VARCHAR(255) NOT NULL,
  `phone` VARCHAR(50) NULL,
  `avatar` VARCHAR(255) NULL,
  `email_verified` DATETIME(3) NULL,
  `is_active` BOOLEAN NOT NULL DEFAULT TRUE,
  `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Roles
CREATE TABLE IF NOT EXISTS `roles` (
  `id` VARCHAR(36) NOT NULL PRIMARY KEY,
  `organization_id` VARCHAR(36) NOT NULL,
  `name` VARCHAR(100) NOT NULL,
  `description` TEXT NULL,
  `is_system` BOOLEAN NOT NULL DEFAULT FALSE,
  `is_active` BOOLEAN NOT NULL DEFAULT TRUE,
  `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  UNIQUE KEY `unique_org_role_name` (`organization_id`, `name`),
  KEY `idx_roles_org` (`organization_id`),
  CONSTRAINT `fk_roles_organization` FOREIGN KEY (`organization_id`) REFERENCES `organizations` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. Organization Members
CREATE TABLE IF NOT EXISTS `organization_members` (
  `id` VARCHAR(36) NOT NULL PRIMARY KEY,
  `organization_id` VARCHAR(36) NOT NULL,
  `user_id` VARCHAR(36) NOT NULL,
  `role_id` VARCHAR(36) NULL,
  `department` VARCHAR(100) NULL,
  `designation` VARCHAR(100) NULL,
  `is_owner` BOOLEAN NOT NULL DEFAULT FALSE,
  `is_active` BOOLEAN NOT NULL DEFAULT TRUE,
  `joined_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  UNIQUE KEY `unique_org_user` (`organization_id`, `user_id`),
  KEY `idx_org_members_org` (`organization_id`),
  KEY `idx_org_members_user` (`user_id`),
  KEY `idx_org_members_role` (`role_id`),
  CONSTRAINT `fk_org_members_org` FOREIGN KEY (`organization_id`) REFERENCES `organizations` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_org_members_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_org_members_role` FOREIGN KEY (`role_id`) REFERENCES `roles` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. Permissions
CREATE TABLE IF NOT EXISTS `permissions` (
  `id` VARCHAR(36) NOT NULL PRIMARY KEY,
  `module` VARCHAR(50) NOT NULL,
  `action` VARCHAR(50) NOT NULL,
  `description` VARCHAR(255) NULL,
  UNIQUE KEY `unique_module_action` (`module`, `action`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. Role Permissions
CREATE TABLE IF NOT EXISTS `role_permissions` (
  `id` VARCHAR(36) NOT NULL PRIMARY KEY,
  `role_id` VARCHAR(36) NOT NULL,
  `permission_id` VARCHAR(36) NOT NULL,
  `granted` BOOLEAN NOT NULL DEFAULT TRUE,
  UNIQUE KEY `unique_role_permission` (`role_id`, `permission_id`),
  KEY `idx_role_permissions_role` (`role_id`),
  KEY `idx_role_permissions_perm` (`permission_id`),
  CONSTRAINT `fk_role_permissions_role` FOREIGN KEY (`role_id`) REFERENCES `roles` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_role_permissions_perm` FOREIGN KEY (`permission_id`) REFERENCES `permissions` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 7. User Permissions (Individual Overrides)
CREATE TABLE IF NOT EXISTS `user_permissions` (
  `id` VARCHAR(36) NOT NULL PRIMARY KEY,
  `member_id` VARCHAR(36) NOT NULL,
  `permission_id` VARCHAR(36) NOT NULL,
  `granted` BOOLEAN NOT NULL,
  UNIQUE KEY `unique_member_permission` (`member_id`, `permission_id`),
  KEY `idx_user_permissions_member` (`member_id`),
  KEY `idx_user_permissions_perm` (`permission_id`),
  CONSTRAINT `fk_user_permissions_member` FOREIGN KEY (`member_id`) REFERENCES `organization_members` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_user_permissions_perm` FOREIGN KEY (`permission_id`) REFERENCES `permissions` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 8. Leads
CREATE TABLE IF NOT EXISTS `leads` (
  `id` VARCHAR(36) NOT NULL PRIMARY KEY,
  `organization_id` VARCHAR(36) NOT NULL,
  `name` VARCHAR(191) NOT NULL,
  `email` VARCHAR(191) NULL,
  `phone` VARCHAR(50) NULL,
  `company` VARCHAR(191) NULL,
  `source` VARCHAR(100) NULL,
  `status` VARCHAR(50) NOT NULL DEFAULT 'new',
  `value` DECIMAL(12, 2) NULL,
  `notes` TEXT NULL,
  `created_by_id` VARCHAR(36) NOT NULL,
  `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  KEY `idx_leads_org` (`organization_id`),
  KEY `idx_leads_status` (`status`),
  KEY `idx_leads_created_by` (`created_by_id`),
  CONSTRAINT `fk_leads_org` FOREIGN KEY (`organization_id`) REFERENCES `organizations` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_leads_created_by` FOREIGN KEY (`created_by_id`) REFERENCES `organization_members` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 9. Lead Assignments
CREATE TABLE IF NOT EXISTS `lead_assignments` (
  `id` VARCHAR(36) NOT NULL PRIMARY KEY,
  `lead_id` VARCHAR(36) NOT NULL,
  `member_id` VARCHAR(36) NOT NULL,
  `assigned_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  UNIQUE KEY `unique_lead_member` (`lead_id`, `member_id`),
  KEY `idx_lead_assignments_lead` (`lead_id`),
  KEY `idx_lead_assignments_member` (`member_id`),
  CONSTRAINT `fk_lead_assign_lead` FOREIGN KEY (`lead_id`) REFERENCES `leads` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_lead_assign_member` FOREIGN KEY (`member_id`) REFERENCES `organization_members` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 10. Projects
CREATE TABLE IF NOT EXISTS `projects` (
  `id` VARCHAR(36) NOT NULL PRIMARY KEY,
  `organization_id` VARCHAR(36) NOT NULL,
  `name` VARCHAR(191) NOT NULL,
  `description` TEXT NULL,
  `status` VARCHAR(50) NOT NULL DEFAULT 'planning',
  `priority` VARCHAR(50) NOT NULL DEFAULT 'medium',
  `start_date` DATETIME(3) NULL,
  `end_date` DATETIME(3) NULL,
  `budget` DECIMAL(12, 2) NULL,
  `created_by_id` VARCHAR(36) NOT NULL,
  `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  KEY `idx_projects_org` (`organization_id`),
  KEY `idx_projects_status` (`status`),
  KEY `idx_projects_created_by` (`created_by_id`),
  CONSTRAINT `fk_projects_org` FOREIGN KEY (`organization_id`) REFERENCES `organizations` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_projects_created_by` FOREIGN KEY (`created_by_id`) REFERENCES `organization_members` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 11. User Project Assignments
CREATE TABLE IF NOT EXISTS `user_project_assignments` (
  `id` VARCHAR(36) NOT NULL PRIMARY KEY,
  `project_id` VARCHAR(36) NOT NULL,
  `member_id` VARCHAR(36) NOT NULL,
  `role` VARCHAR(100) NULL,
  `assigned_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  UNIQUE KEY `unique_project_member` (`project_id`, `member_id`),
  KEY `idx_project_assignments_project` (`project_id`),
  KEY `idx_project_assignments_member` (`member_id`),
  CONSTRAINT `fk_project_assign_project` FOREIGN KEY (`project_id`) REFERENCES `projects` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_project_assign_member` FOREIGN KEY (`member_id`) REFERENCES `organization_members` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 12. Tasks
CREATE TABLE IF NOT EXISTS `tasks` (
  `id` VARCHAR(36) NOT NULL PRIMARY KEY,
  `organization_id` VARCHAR(36) NOT NULL,
  `project_id` VARCHAR(36) NULL,
  `title` VARCHAR(191) NOT NULL,
  `description` TEXT NULL,
  `status` VARCHAR(50) NOT NULL DEFAULT 'pending',
  `priority` VARCHAR(50) NOT NULL DEFAULT 'medium',
  `due_date` DATETIME(3) NULL,
  `assigned_to_id` VARCHAR(36) NULL,
  `created_by_id` VARCHAR(36) NOT NULL,
  `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  KEY `idx_tasks_org` (`organization_id`),
  KEY `idx_tasks_project` (`project_id`),
  KEY `idx_tasks_assigned_to` (`assigned_to_id`),
  KEY `idx_tasks_status` (`status`),
  CONSTRAINT `fk_tasks_org` FOREIGN KEY (`organization_id`) REFERENCES `organizations` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_tasks_project` FOREIGN KEY (`project_id`) REFERENCES `projects` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_tasks_assigned_to` FOREIGN KEY (`assigned_to_id`) REFERENCES `organization_members` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_tasks_created_by` FOREIGN KEY (`created_by_id`) REFERENCES `organization_members` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 13. Calls
CREATE TABLE IF NOT EXISTS `calls` (
  `id` VARCHAR(36) NOT NULL PRIMARY KEY,
  `organization_id` VARCHAR(36) NOT NULL,
  `lead_id` VARCHAR(36) NULL,
  `caller_id` VARCHAR(36) NOT NULL,
  `phone_number` VARCHAR(50) NOT NULL,
  `call_type` VARCHAR(50) NOT NULL DEFAULT 'outbound',
  `status` VARCHAR(50) NOT NULL DEFAULT 'pending',
  `duration` INT NULL,
  `notes` TEXT NULL,
  `outcome` VARCHAR(100) NULL,
  `scheduled_at` DATETIME(3) NULL,
  `started_at` DATETIME(3) NULL,
  `ended_at` DATETIME(3) NULL,
  `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  KEY `idx_calls_org` (`organization_id`),
  KEY `idx_calls_lead` (`lead_id`),
  KEY `idx_calls_caller` (`caller_id`),
  CONSTRAINT `fk_calls_org` FOREIGN KEY (`organization_id`) REFERENCES `organizations` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_calls_lead` FOREIGN KEY (`lead_id`) REFERENCES `leads` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_calls_caller` FOREIGN KEY (`caller_id`) REFERENCES `organization_members` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 14. Campaigns
CREATE TABLE IF NOT EXISTS `campaigns` (
  `id` VARCHAR(36) NOT NULL PRIMARY KEY,
  `organization_id` VARCHAR(36) NOT NULL,
  `name` VARCHAR(191) NOT NULL,
  `description` TEXT NULL,
  `type` VARCHAR(50) NOT NULL,
  `status` VARCHAR(50) NOT NULL DEFAULT 'draft',
  `start_date` DATETIME(3) NULL,
  `end_date` DATETIME(3) NULL,
  `budget` DECIMAL(12, 2) NULL,
  `created_by_id` VARCHAR(36) NOT NULL,
  `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  KEY `idx_campaigns_org` (`organization_id`),
  CONSTRAINT `fk_campaigns_org` FOREIGN KEY (`organization_id`) REFERENCES `organizations` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_campaigns_created_by` FOREIGN KEY (`created_by_id`) REFERENCES `organization_members` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 15. Payments
CREATE TABLE IF NOT EXISTS `payments` (
  `id` VARCHAR(36) NOT NULL PRIMARY KEY,
  `organization_id` VARCHAR(36) NOT NULL,
  `project_id` VARCHAR(36) NULL,
  `lead_id` VARCHAR(36) NULL,
  `amount` DECIMAL(12, 2) NOT NULL,
  `currency` VARCHAR(10) NOT NULL DEFAULT 'INR',
  `type` VARCHAR(50) NOT NULL,
  `status` VARCHAR(50) NOT NULL DEFAULT 'pending',
  `description` TEXT NULL,
  `due_date` DATETIME(3) NULL,
  `paid_at` DATETIME(3) NULL,
  `created_by_id` VARCHAR(36) NOT NULL,
  `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  KEY `idx_payments_org` (`organization_id`),
  CONSTRAINT `fk_payments_org` FOREIGN KEY (`organization_id`) REFERENCES `organizations` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_payments_project` FOREIGN KEY (`project_id`) REFERENCES `projects` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_payments_lead` FOREIGN KEY (`lead_id`) REFERENCES `leads` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_payments_created_by` FOREIGN KEY (`created_by_id`) REFERENCES `organization_members` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 16. Invoices
CREATE TABLE IF NOT EXISTS `invoices` (
  `id` VARCHAR(36) NOT NULL PRIMARY KEY,
  `organization_id` VARCHAR(36) NOT NULL,
  `invoice_number` VARCHAR(100) NOT NULL,
  `project_id` VARCHAR(36) NULL,
  `lead_id` VARCHAR(36) NULL,
  `amount` DECIMAL(12, 2) NOT NULL,
  `tax` DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
  `total` DECIMAL(12, 2) NOT NULL,
  `status` VARCHAR(50) NOT NULL DEFAULT 'draft',
  `due_date` DATETIME(3) NULL,
  `paid_at` DATETIME(3) NULL,
  `created_by_id` VARCHAR(36) NOT NULL,
  `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  UNIQUE KEY `unique_org_invoice_num` (`organization_id`, `invoice_number`),
  KEY `idx_invoices_org` (`organization_id`),
  CONSTRAINT `fk_invoices_org` FOREIGN KEY (`organization_id`) REFERENCES `organizations` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_invoices_project` FOREIGN KEY (`project_id`) REFERENCES `projects` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_invoices_lead` FOREIGN KEY (`lead_id`) REFERENCES `leads` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_invoices_created_by` FOREIGN KEY (`created_by_id`) REFERENCES `organization_members` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 17. Team Departments
CREATE TABLE IF NOT EXISTS `team_departments` (
  `id` VARCHAR(36) NOT NULL PRIMARY KEY,
  `organization_id` VARCHAR(36) NOT NULL,
  `name` VARCHAR(100) NOT NULL,
  `description` TEXT NULL,
  `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  UNIQUE KEY `unique_org_department_name` (`organization_id`, `name`),
  KEY `idx_departments_org` (`organization_id`),
  CONSTRAINT `fk_departments_org` FOREIGN KEY (`organization_id`) REFERENCES `organizations` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 18. Audit Logs
CREATE TABLE IF NOT EXISTS `audit_logs` (
  `id` VARCHAR(36) NOT NULL PRIMARY KEY,
  `organization_id` VARCHAR(36) NOT NULL,
  `member_id` VARCHAR(36) NULL,
  `action` VARCHAR(100) NOT NULL,
  `entity` VARCHAR(100) NOT NULL,
  `entity_id` VARCHAR(36) NULL,
  `details` JSON NULL,
  `ip_address` VARCHAR(50) NULL,
  `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  KEY `idx_audit_logs_org` (`organization_id`),
  KEY `idx_audit_logs_member` (`member_id`),
  KEY `idx_audit_logs_entity` (`entity`, `entity_id`),
  CONSTRAINT `fk_audit_logs_org` FOREIGN KEY (`organization_id`) REFERENCES `organizations` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_audit_logs_member` FOREIGN KEY (`member_id`) REFERENCES `organization_members` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 19. Activity Logs
CREATE TABLE IF NOT EXISTS `activity_logs` (
  `id` VARCHAR(36) NOT NULL PRIMARY KEY,
  `organization_id` VARCHAR(36) NOT NULL,
  `member_id` VARCHAR(36) NOT NULL,
  `action` VARCHAR(100) NOT NULL,
  `entity` VARCHAR(100) NOT NULL,
  `entity_id` VARCHAR(36) NULL,
  `details` JSON NULL,
  `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  KEY `idx_activity_logs_org` (`organization_id`),
  KEY `idx_activity_logs_member` (`member_id`),
  KEY `idx_activity_logs_entity` (`entity`, `entity_id`),
  CONSTRAINT `fk_activity_logs_org` FOREIGN KEY (`organization_id`) REFERENCES `organizations` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_activity_logs_member` FOREIGN KEY (`member_id`) REFERENCES `organization_members` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- Default Permissions Seed Data
-- ============================================================
INSERT IGNORE INTO `permissions` (`id`, `module`, `action`, `description`) VALUES
-- Leads
(UUID(), 'leads', 'view', 'View leads'),
(UUID(), 'leads', 'create', 'Create new leads'),
(UUID(), 'leads', 'edit', 'Edit leads'),
(UUID(), 'leads', 'delete', 'Delete leads'),
(UUID(), 'leads', 'import', 'Import leads'),
(UUID(), 'leads', 'export', 'Export leads'),
(UUID(), 'leads', 'assign', 'Assign leads to members'),

-- Calling
(UUID(), 'calls', 'view', 'View calls and call logs'),
(UUID(), 'calls', 'create', 'Make calls and record call logs'),
(UUID(), 'calls', 'edit', 'Update call status and notes'),
(UUID(), 'calls', 'delete', 'Delete call records'),

-- Projects
(UUID(), 'projects', 'view', 'View projects'),
(UUID(), 'projects', 'create', 'Create projects'),
(UUID(), 'projects', 'edit', 'Edit projects'),
(UUID(), 'projects', 'delete', 'Delete projects'),
(UUID(), 'projects', 'assign', 'Assign members to projects'),

-- Tasks
(UUID(), 'tasks', 'view', 'View tasks'),
(UUID(), 'tasks', 'create', 'Create tasks'),
(UUID(), 'tasks', 'edit', 'Edit tasks'),
(UUID(), 'tasks', 'delete', 'Delete tasks'),
(UUID(), 'tasks', 'assign', 'Assign tasks'),

-- Payments & Finance
(UUID(), 'payments', 'view', 'View payments and invoices'),
(UUID(), 'payments', 'create', 'Create payments and invoices'),
(UUID(), 'payments', 'edit', 'Edit payments'),
(UUID(), 'payments', 'delete', 'Delete payments'),
(UUID(), 'payments', 'approve', 'Approve payments'),
(UUID(), 'payments', 'export', 'Export financial records'),

-- Campaigns
(UUID(), 'campaigns', 'view', 'View campaigns'),
(UUID(), 'campaigns', 'create', 'Create campaigns'),
(UUID(), 'campaigns', 'edit', 'Edit campaigns'),
(UUID(), 'campaigns', 'delete', 'Delete campaigns'),

-- Analytics
(UUID(), 'analytics', 'view', 'View analytics and reports'),
(UUID(), 'analytics', 'export', 'Export analytics reports'),

-- Team Management
(UUID(), 'team', 'view', 'View team members'),
(UUID(), 'team', 'create', 'Add team members'),
(UUID(), 'team', 'edit', 'Edit team member profile and role'),
(UUID(), 'team', 'delete', 'Deactivate or remove team member'),
(UUID(), 'team', 'invite', 'Invite new employees'),

-- Roles & Permissions
(UUID(), 'roles', 'view', 'View roles and permissions'),
(UUID(), 'roles', 'create', 'Create custom roles'),
(UUID(), 'roles', 'edit', 'Edit roles and permissions matrix'),
(UUID(), 'roles', 'delete', 'Delete custom roles'),
(UUID(), 'roles', 'assign', 'Assign roles to members'),

-- Integrations
(UUID(), 'integrations', 'view', 'View integrations'),
(UUID(), 'integrations', 'manage', 'Connect and manage integrations'),

-- Settings
(UUID(), 'settings', 'view', 'View organization settings'),
(UUID(), 'settings', 'edit', 'Update organization settings'),

-- Activity Logs
(UUID(), 'activity_logs', 'view', 'View employee activity logs'),
(UUID(), 'activity_logs', 'export', 'Export activity logs');

