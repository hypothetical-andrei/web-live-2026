import { createServer } from "node:http";
import { pathToFileURL } from "node:url";
import { createDatabase } from "./database.js";
import { createRepository } from "./repository.js";
import { createApp } from "./app.js";

export function listen(server, port = 0) {
  return new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(port, "127.0.0.1", () => {
      server.off("error", reject);
      resolve(`http://127.0.0.1:${server.address().port}`);
    });
  });
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const database = await createDatabase({ storage: process.env.SQLITE_STORAGE ?? "data/auth.sqlite" });
  const server = createServer(createApp({ repository: createRepository(database) }));
  try { console.log(`API REST: ${await listen(server, Number(process.env.PORT ?? 3000))}`); }
  catch (error) { await database.close(); throw error; }
  const shutdown = () => server.close(async () => { await database.close(); process.exit(0); });
  process.once("SIGINT", shutdown);
  process.once("SIGTERM", shutdown);
}
