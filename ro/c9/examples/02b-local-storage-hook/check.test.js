import assert from "node:assert/strict";
import test from "node:test";
import { readStoredValue, writeStoredValue } from "./src/storage.js";
import {
  defaults,
  isBoolean,
  isPreferences,
  preferencesKey,
  compactKey,
} from "./src/preferences.js";
import { selectPage } from "./src/list-state.js";

function memoryStorage() {
  const data = new Map();
  return {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => data.set(key, value),
  };
}

test("stored choices restore the same filtered, sorted page on a fresh read", () => {
  const storage = memoryStorage();
  const saved = { filter: "active", sort: "title_desc", page: 2 };
  assert.equal(
    writeStoredValue(preferencesKey, saved, () => storage),
    true,
  );
  const restored = readStoredValue(
    preferencesKey,
    defaults,
    isPreferences,
    () => storage,
  );
  assert.deepEqual(restored, saved);
  assert.deepEqual(
    selectPage(restored).rows.map((note) => note.title),
    ["HTTP", "Forms"],
  );
  writeStoredValue(compactKey, true, () => storage);
  assert.equal(
    readStoredValue(compactKey, false, isBoolean, () => storage),
    true,
  );
  assert.deepEqual(
    readStoredValue(preferencesKey, defaults, isPreferences, () => storage),
    saved,
  );
});

test("missing, malformed and outdated data use valid defaults", () => {
  const storage = memoryStorage();
  assert.deepEqual(
    readStoredValue(preferencesKey, defaults, isPreferences, () => storage),
    defaults,
  );
  for (const value of [
    "{",
    "null",
    "[]",
    "true",
    '{"sort":"old"}',
    JSON.stringify({ ...defaults, page: -1 }),
  ]) {
    storage.setItem(preferencesKey, value);
    assert.deepEqual(
      readStoredValue(preferencesKey, defaults, isPreferences, () => storage),
      defaults,
    );
  }
  assert.equal(
    readStoredValue(preferencesKey, false, isBoolean, () => storage),
    false,
  );
});

test("blocked access and quota failures do not crash the caller", () => {
  const blocked = () => {
    throw new Error("blocked");
  };
  assert.deepEqual(
    readStoredValue(preferencesKey, defaults, isPreferences, blocked),
    defaults,
  );
  assert.equal(writeStoredValue(preferencesKey, defaults, blocked), false);
  assert.equal(
    writeStoredValue(preferencesKey, defaults, () => ({
      setItem() {
        throw new Error("quota");
      },
    })),
    false,
  );
});
