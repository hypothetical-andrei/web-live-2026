import { readFile } from "node:fs/promises";
import { expect, it } from "vitest";

it("identitatea rutei și filtrul listei rămân locale în Router și React", async () => { const source = await readFile("src/App.jsx", "utf8"); expect(source).toMatch(/useParams/); expect(source).toMatch(/useState\("all"\)/); expect(source).not.toMatch(/dispatch\([^)]*(route|filter)/i); });
it("fabrica store-ului injectează API-ul fără a duplica reducer-ele domeniului", async () => { const source = await readFile("src/store/store.js", "utf8"); expect(source).toMatch(/extraArgument: \{ notificationsApi \}/); expect(source).not.toMatch(/createSlice|createEntityAdapter|fetch\(/); });
