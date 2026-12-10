import assert from "node:assert/strict";
import test from "node:test";
import { findings, insecureConfig, insecureSearch, insecureRender } from "../evidence/generated-insecure-boundary.js";
import { createProfileRepository } from "../src/profile-repository.js";
import { withFixture } from "./helpers.js";

test("repository-ul și infrastructura aplicației furnizate funcționează cu probe sigure", async () => { const repository = createProfileRepository(); const result = await repository.search({ sql: "SELECT id, name, biography, avatar_url AS avatarUrl FROM profiles WHERE name LIKE ? ORDER BY name", parameters: ["%Ali%"] }); assert.equal(result[0].name, "Alice"); await withFixture(async (url) => assert.equal((await fetch(`${url}/health`)).status, 200)); });
test("dovezile păstrate reproduc independent cele cinci constatări etichetate", () => { assert.equal(findings.length, 5); assert.equal(insecureConfig({}).sessionSecret, "development-secret"); assert.match(insecureSearch("' OR 1=1 --").sql, /OR 1=1/); const html = insecureRender({ name: "<script>x</script>", biography: "<img>", avatarUrl: "javascript:alert(1)" }); assert.match(html, /script|javascript:/); });
test("dovezile nesigure nu sunt importate de aplicație", async () => { const { readFile } = await import("node:fs/promises"); const source = `${await readFile("src/app.js", "utf8")}\n${await readFile("src/server.js", "utf8")}`; assert.doesNotMatch(source, /generated-insecure-boundary|evidence\//); });
