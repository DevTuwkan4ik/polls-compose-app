import pg from "pg";

const { Pool } = pg;

export function createPool() {
  return new Pool({
    host: process.env.PGHOST || "localhost",
    port: Number(process.env.PGPORT) || 5432,
    user: process.env.PGUSER || "postgres",
    password: process.env.PGPASSWORD || "postgres",
    database: process.env.PGDATABASE || "polls",
  });
}

export async function initSchema(pool) {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS polls (
      id SERIAL PRIMARY KEY,
      question TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS options (
      id SERIAL PRIMARY KEY,
      poll_id INTEGER NOT NULL REFERENCES polls(id) ON DELETE CASCADE,
      label TEXT NOT NULL,
      votes INTEGER NOT NULL DEFAULT 0
    );
  `);
}

// Compose's healthcheck + depends_on:condition already gate startup order,
// but a container being "healthy" doesn't guarantee the very first
// connection lands cleanly — this retry is a cheap extra safety net.
export async function waitForDb(pool, { retries = 20, delayMs = 1000 } = {}) {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      await pool.query("SELECT 1");
      return;
    } catch (err) {
      if (attempt === retries) throw err;
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }
}
