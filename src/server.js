import { createApp } from "./app.js";
import { createPool, initSchema, waitForDb } from "./db.js";

const PORT = process.env.PORT || 3000;

async function main() {
  const pool = createPool();
  await waitForDb(pool);
  await initSchema(pool);

  const app = createApp(pool);
  app.listen(PORT, () => {
    console.log(`polls-compose-app listening on http://localhost:${PORT}`);
  });
}

main().catch((err) => {
  console.error("failed to start:", err);
  process.exit(1);
});
