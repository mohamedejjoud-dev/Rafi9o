import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

// Single-row demo state for the Rafi9i clone. The real Laravel backend runs
// on the user's local XAMPP and is unreachable from this space, so account,
// assessment, roadmap, saved items and chat state persist here as clearly
// labeled local demo data (mirroring the frontend's own demo mode).
export const demoState = sqliteTable("demo_state", {
  id: integer("id").primaryKey(),
  stateJson: text("state_json").notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});
