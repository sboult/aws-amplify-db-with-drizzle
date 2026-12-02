import "server-only";
import { createDatabaseConnector } from "@aws-amplifygen3/db-js";
import { drizzle } from "drizzle-orm/node-postgres";
import { bigint, boolean, pgTable, uuid, varchar } from "drizzle-orm/pg-core";
import { Pool } from "pg";

// Query types only. SQL in migrations/ owns the database schema, grants, and RLS.
// Keep this mapping in sync when adding an Amplify migration.
export const emojiCounts = pgTable("emoji_counts", {
  emoji: varchar("emoji", { length: 16 }).primaryKey(),
  count: bigint("count", { mode: "number" }).notNull().default(0),
});

export const emojiCloudState = pgTable("emoji_cloud_state", {
  singleton: boolean("singleton").primaryKey(),
  generation: uuid("generation").notNull(),
});

async function connect() {
  const connector = createDatabaseConnector();
  const pool = new Pool(await connector.pgConfig());
  // Idle connection errors should not terminate the application process.
  pool.on("error", () => console.error("An idle database connection closed."));
  return drizzle({ client: pool, schema: { emojiCounts, emojiCloudState } });
}

// Reuse the pool during development reloads and warm server invocations.
const state = globalThis as typeof globalThis & {
  emojiDatabase?: ReturnType<typeof connect>;
};

export async function getDatabase() {
  state.emojiDatabase ??= connect().catch((error) => {
    state.emojiDatabase = undefined;
    throw error;
  });
  return state.emojiDatabase;
}
