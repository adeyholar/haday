import assert from "node:assert/strict";
import test from "node:test";
import { createJiti } from "jiti";

const REMOVED_ORIGINS = [
  "https://haday-bud9cwczfeakh8ce.westus3-01.azurewebsites.net",
  "https://haday.azurewebsites.net",
  "https://haday.vercel.app",
  "https://haday.class.app",
  "https://www.haday.class.app",
];

const LOCAL_DEV_ORIGINS = ["http://localhost:8080", "http://127.0.0.1:8080", "http://[::1]:8080"];

delete process.env.BETTER_AUTH_TRUSTED_ORIGINS;
delete process.env.AZURE_POSTGRESQL_CONNECTIONSTRING;
delete process.env.AZURE_POSTGRESQL_HOST;
for (const key of Object.keys(process.env)) {
  if (key.startsWith("POSTGRESQLCONNSTR_") || key.startsWith("CUSTOMCONNSTR_")) delete process.env[key];
}
// A closed local port keeps this import off the embedded database. Loading the
// auth module through the test runner otherwise treats Vite's import.meta.glob
// as a function and the migration bootstrap rejects after the assertion.
process.env.DATABASE_URL = "postgresql://haday:haday@127.0.0.1:1/haday";
process.env.BETTER_AUTH_URL = "https://hebrewmentor.haday.app";

const jiti = createJiti(import.meta.url, { alias: { "@": new URL("../src", import.meta.url).pathname } });
const { auth } = await jiti.import(new URL("../src/lib/auth/server.ts", import.meta.url).pathname);

test("production trusted origins drop the five retired hosts", async () => {
  assert.equal(process.env.BETTER_AUTH_URL, "https://hebrewmentor.haday.app");
  assert.equal(process.env.BETTER_AUTH_TRUSTED_ORIGINS, undefined);
  const ctx = await auth.$context;
  const origins = ctx.trustedOrigins;
  assert.ok(Array.isArray(origins));
  for (const origin of REMOVED_ORIGINS) {
    assert.equal(origins.includes(origin), false, origin);
  }
  assert.equal(origins.includes("https://hebrewmentor.haday.app"), true);
  assert.equal(origins.includes("https://hebrew.haday.app"), true);
  assert.equal(origins.includes("https://hadayhebbraimentor.jcdisn.com"), true);
  for (const origin of LOCAL_DEV_ORIGINS) {
    assert.equal(origins.includes(origin), true, origin);
  }
});
