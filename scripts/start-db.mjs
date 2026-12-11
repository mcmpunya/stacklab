import EmbeddedPostgres from "embedded-postgres";
import { existsSync } from "node:fs";
import path from "node:path";

const dataDir = path.join(process.cwd(), ".pgdata");

const pg = new EmbeddedPostgres({
  databaseDir: dataDir,
  user: "postgres",
  password: "postgres",
  port: 5433,
  persistent: true,
  initdbFlags: ["--auth=trust"],
  postgresFlags: ["-c", "log_statement=none"],
});

async function main() {
  if (!existsSync(path.join(dataDir, "PG_VERSION"))) {
    await pg.initialise();
    console.log("[db] initialised cluster at", dataDir);
  }
  await pg.start();
  await pg.createDatabase("stacklab").catch((err) => {
    if (!String(err).includes("already exists") && !String(err).includes("duplicate")) {
      throw err;
    }
  });
  console.log("[db] postgres ready on 127.0.0.1:5433");
  // keep the process (and postgres) alive
  setInterval(() => {}, 1 << 30);
}

main().catch((err) => {
  console.error("[db] failed to start", err);
  process.exit(1);
});
