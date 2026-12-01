import { pgTable, text, timestamp, uniqueIndex } from "drizzle-orm/pg-core"

/**
 * Plane B domain tables for `thatlad_app_auth`.
 * better-auth primary tables land in ticket 6; these domain tables stay explicit.
 */

export const workspaces = pgTable(
  "workspaces",
  {
    id: text("id").primaryKey(),
    /** Opaque Project id from `thatlad_console` — cross-DB, no FK by design. */
    projectId: text("project_id").notNull(),
    name: text("name").notNull(),
    slug: text("slug").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    uniqueIndex("workspaces_project_slug_uidx").on(table.projectId, table.slug),
  ]
)

export const workspaceMemberships = pgTable(
  "workspace_memberships",
  {
    id: text("id").primaryKey(),
    workspaceId: text("workspace_id")
      .notNull()
      .references(() => workspaces.id),
    userId: text("user_id").notNull(),
    role: text("role").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    uniqueIndex("workspace_memberships_ws_user_uidx").on(
      table.workspaceId,
      table.userId
    ),
  ]
)
