// OBIECTIV: păstrați evenimente Winston structurate, cu rotație zilnică/după dimensiune și retenție limitată.
import { createLogger, format } from "winston";
import DailyRotateFile from "winston-daily-rotate-file";
import { mkdir, readFile, readdir } from "node:fs/promises";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { gunzipSync } from "node:zlib";
export function createAuditLog({
  directory = fileURLToPath(new URL("./logs/", import.meta.url)),
  maxSize = "1m",
  maxFiles = "7d",
  zippedArchive = true,
} = {}) {
  mkdirSync(directory, { recursive: true, mode: 0o700 });
  const transport = new DailyRotateFile({
    dirname: directory,
    filename: "audit-%DATE%.log",
    datePattern: "YYYY-MM-DD",
    maxSize,
    maxFiles,
    zippedArchive,
    auditFile: join(directory, ".rotation-state.json"),
    options: { flags: "a", mode: 0o600 },
  });
  const logger = createLogger({
    format: format.json(),
    transports: [transport],
  });
  const reportFailure = () =>
    console.error("Scrierea fișierului de audit a eșuat");
  logger.on("error", reportFailure);
  transport.on("error", reportFailure);
  async function readEntries() {
    await mkdir(directory, { recursive: true });
    const names = (await readdir(directory))
      .filter((name) => /^audit-.*\.log(?:\.\d+)?(?:\.gz)?$/.test(name))
      .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
    const entries = [];
    for (const name of names) {
      let contents;
      try {
        contents = await readFile(join(directory, name));
      } catch (error) {
        if (error.code === "ENOENT") continue;
        throw error;
      }
      const text = name.endsWith(".gz")
        ? gunzipSync(contents).toString("utf8")
        : contents.toString("utf8");
      const lines = text.split("\n");
      lines.pop();
      for (const line of lines.filter(Boolean)) entries.push(JSON.parse(line));
    }
    return [
      ...new Map(entries.map((entry) => [entry.id, entry])).values(),
    ].slice(-100);
  }
  async function close() {
    await new Promise((resolve) => {
      logger.once("finish", resolve);
      logger.end();
    });
    await new Promise((resolve) => {
      transport.once("finish", resolve);
      transport.close();
    });
  }
  return { logger, readEntries, close };
}
