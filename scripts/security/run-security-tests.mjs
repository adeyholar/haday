#!/usr/bin/env node
/**
 * Launcher for `npm run test:security`.
 *
 * Isolates the process from any inherited DATABASE_URL, rebuilds the
 * node-server output so tests never reuse a stale production bundle, then
 * runs the security regression suite.
 */
import { spawn } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { assertSafeSecurityTestDatabase, inheritedDatabaseKeys } from "./isolated-env.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "../..");

function run(command, args, env) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, { cwd: root, env, stdio: "inherit" });
    child.on("error", reject);
    child.on("exit", (code, signal) => {
      if (signal) reject(new Error(`${command} ${args.join(" ")} killed by ${signal}`));
      else resolve(code ?? 1);
    });
  });
}

const inherited = inheritedDatabaseKeys(process.env);
const env = assertSafeSecurityTestDatabase(process.env);
if (inherited.length) {
  console.error(
    `security tests: ignoring inherited ${inherited.join(", ")} and using ephemeral in-memory PGLite.`,
  );
}

env.NITRO_PRESET = "node-server";
env.VITE_AUTH_ENABLED = "true";
env.HADAY_SECURITY_REBUILT = "1";

const buildCode = await run("node", ["scripts/with-app-env.mjs", "vite", "build"], env);
if (buildCode !== 0) {
  console.error("security tests: fresh node-server build failed.");
  process.exit(buildCode);
}

const testCode = await run("node", ["--test", "scripts/security/gate.test.mjs"], env);
process.exit(testCode);
