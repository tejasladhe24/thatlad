import { ORG_ROLES } from "@thatlad/config"
import {
  boolean,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core"

/**
 * Plane A + control-plane tables for `thatlad_console`.
 * better-auth session tables live in `./console-auth`.
 */

export const orgRoleEnum = pgEnum("org_role", ORG_ROLES)

export const organizations = pgTable(
  "organizations",
  {
    id: text("id").primaryKey(),
    name: text("name").notNull(),
    slug: text("slug").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [uniqueIndex("organizations_slug_uidx").on(table.slug)]
)

export const organizationMembers = pgTable(
  "organization_members",
  {
    id: text("id").primaryKey(),
    organizationId: text("organization_id")
      .notNull()
      .references(() => organizations.id),
    consoleUserId: text("console_user_id").notNull(),
    role: orgRoleEnum("role").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    uniqueIndex("organization_members_org_user_uidx").on(
      table.organizationId,
      table.consoleUserId
    ),
  ]
)

export const projects = pgTable(
  "projects",
  {
    id: text("id").primaryKey(),
    organizationId: text("organization_id")
      .notNull()
      .references(() => organizations.id),
    name: text("name").notNull(),
    slug: text("slug").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    uniqueIndex("projects_org_slug_uidx").on(table.organizationId, table.slug),
  ]
)

export const projectModules = pgTable(
  "project_modules",
  {
    id: text("id").primaryKey(),
    projectId: text("project_id")
      .notNull()
      .references(() => projects.id),
    moduleId: text("module_id").notNull(),
    enabled: boolean("enabled").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    uniqueIndex("project_modules_project_module_uidx").on(
      table.projectId,
      table.moduleId
    ),
  ]
)

export const connectionRefs = pgTable("connection_refs", {
  id: text("id").primaryKey(),
  projectId: text("project_id")
    .notNull()
    .references(() => projects.id),
  label: text("label").notNull(),
  engine: text("engine").notNull().default("postgres"),
  /** Opaque vault reference — never store plaintext URLs here */
  connectionRef: text("connection_ref").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
})

export const deployments = pgTable("deployments", {
  id: text("id").primaryKey(),
  projectId: text("project_id")
    .notNull()
    .references(() => projects.id),
  adapter: text("adapter").notNull(),
  status: text("status").notNull(),
  imageDigest: text("image_digest"),
  url: text("url"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
})

/** Named Project environments mapped to an exact git branch. */
export const projectEnvironments = pgTable(
  "project_environments",
  {
    id: text("id").primaryKey(),
    organizationId: text("organization_id")
      .notNull()
      .references(() => organizations.id),
    projectId: text("project_id")
      .notNull()
      .references(() => projects.id),
    name: text("name").notNull(),
    slug: text("slug").notNull(),
    /** Exact git branch name (no patterns). */
    branch: text("branch").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    uniqueIndex("project_environments_project_slug_uidx").on(
      table.projectId,
      table.slug
    ),
    uniqueIndex("project_environments_project_branch_uidx").on(
      table.projectId,
      table.branch
    ),
  ]
)

/** Organization-scoped permission groups (Plane A). */
export const permissionGroups = pgTable("permission_groups", {
  id: text("id").primaryKey(),
  organizationId: text("organization_id")
    .notNull()
    .references(() => organizations.id),
  name: text("name").notNull(),
  description: text("description"),
  createdBy: text("created_by").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
})

export const permissionGroupRules = pgTable(
  "permission_group_rules",
  {
    groupId: text("group_id")
      .notNull()
      .references(() => permissionGroups.id, { onDelete: "cascade" }),
    permission: text("permission").notNull(),
  },
  (table) => [
    uniqueIndex("permission_group_rules_group_perm_uidx").on(
      table.groupId,
      table.permission
    ),
  ]
)

export const permissionGroupMembers = pgTable(
  "permission_group_members",
  {
    groupId: text("group_id")
      .notNull()
      .references(() => permissionGroups.id, { onDelete: "cascade" }),
    consoleUserId: text("console_user_id").notNull(),
    organizationId: text("organization_id")
      .notNull()
      .references(() => organizations.id),
  },
  (table) => [
    uniqueIndex("permission_group_members_group_user_uidx").on(
      table.groupId,
      table.consoleUserId
    ),
    uniqueIndex("permission_group_members_org_user_group_uidx").on(
      table.organizationId,
      table.consoleUserId,
      table.groupId
    ),
  ]
)
