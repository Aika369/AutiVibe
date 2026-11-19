/**
 * Database access.
 *
 *  - Production: PostgreSQL via DATABASE_URL (must be hosted in Kazakhstan).
 *  - Development / demo / tests: embedded Postgres (PGlite) in ./.data, so
 *    `npm run dev` works with no services to install. Same SQL dialect, same
 *    migrations.
 */
import path from "node:path";
import fs from "node:fs";
import type { PgliteDatabase } from "drizzle-orm/pglite";
import * as schema from "./schema";
import { config, productionBlockers } from "@/lib/config";

export type Db = PgliteDatabase<typeof schema>;

type Holder = { db?: Db; ready?: Promise<Db> };
const holder: Holder = ((globalThis as unknown as { __autivibeDb?: Holder }).__autivibeDb ??= {});

const migrationsFolder = path.join(process.cwd(), "drizzle");

async function open(): Promise<Db> {
  const blockers = productionBlockers();
  if (blockers.length) {
    throw new Error("AutiVibe refuses to start:\n - " + blockers.join("\n - "));
  }

  let db: Db;
  if (config.databaseUrl) {
    const { Pool } = await import("pg");
    const { drizzle } = await import("drizzle-orm/node-postgres");
    const { migrate } = await import("drizzle-orm/node-postgres/migrator");
    const pool = new Pool({ connectionString: config.databaseUrl, max: 10 });
    const pgDb = drizzle(pool, { schema });
    await migrate(pgDb, { migrationsFolder });
    // Both drivers expose the same query builder; we type against one.
    db = pgDb as unknown as Db;
  } else {
    const { PGlite } = await import("@electric-sql/pglite");
    const { drizzle } = await import("drizzle-orm/pglite");
    const { migrate } = await import("drizzle-orm/pglite/migrator");
    const dir = process.env.AUTIVIBE_DATA_DIR ?? path.join(process.cwd(), ".data", "pglite");
    const inMemory = dir === "memory";
    if (!inMemory) fs.mkdirSync(dir, { recursive: true });
    const client = inMemory ? new PGlite() : new PGlite(dir);
    db = drizzle(client, { schema });
    await migrate(db, { migrationsFolder });
  }

  if (config.demoMode) {
    const { seedDemoIfEmpty } = await import("./seed");
    await seedDemoIfEmpty(db);
  }
  return db;
}

/** Resolves once migrations (and demo seed, if enabled) have run. */
export function getDb(): Promise<Db> {
  holder.ready ??= open().then((db) => (holder.db = db));
  return holder.ready;
}

/** For tests: a fresh in-memory database with migrations applied. */
export async function createTestDb(): Promise<Db> {
  const { PGlite } = await import("@electric-sql/pglite");
  const { drizzle } = await import("drizzle-orm/pglite");
  const { migrate } = await import("drizzle-orm/pglite/migrator");
  const db = drizzle(new PGlite(), { schema });
  await migrate(db, { migrationsFolder });
  return db;
}

export { schema };
