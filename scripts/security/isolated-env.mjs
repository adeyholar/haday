/**
 * Keep `npm run test:security` off a developer's real database.
 *
 * The suite always boots the in-memory PGLite fallback. Inherited Postgres
 * connection variables are stripped so `npm run build` / migrations cannot
 * touch a class or production host. A non-ephemeral URL is refused when the
 * caller asks the suite to keep it.
 */

const EXACT_DB_KEYS = [
  "DATABASE_URL",
  "AZURE_POSTGRESQL_CONNECTIONSTRING",
  "AZURE_POSTGRESQL_HOST",
  "AZURE_POSTGRESQL_USER",
  "AZURE_POSTGRESQL_PASSWORD",
  "AZURE_POSTGRESQL_DATABASE",
  "AZURE_POSTGRESQL_PORT",
];

export function inheritedDatabaseKeys(env = process.env) {
  const keys = [];
  for (const key of EXACT_DB_KEYS) {
    if (env[key]?.trim()) keys.push(key);
  }
  for (const key of Object.keys(env)) {
    if (
      (key.startsWith("POSTGRESQLCONNSTR_") || key.startsWith("CUSTOMCONNSTR_")) &&
      env[key]?.trim()
    ) {
      keys.push(key);
    }
  }
  return keys;
}

export function databaseUrlLooksEphemeral(raw) {
  const value = String(raw ?? "").trim();
  if (!value) return true;
  if (/pglite|memory|ephemeral|haday[_-]?security[_-]?test/i.test(value)) return true;
  try {
    const url = new URL(value.includes("://") ? value : `postgresql://${value}`);
    const host = url.hostname.toLowerCase();
    return host === "localhost" || host === "127.0.0.1" || host === "::1" || host === "[::1]";
  } catch {
    return false;
  }
}

export function isolateSecurityTestEnv(env = process.env) {
  const next = { ...env };
  for (const key of inheritedDatabaseKeys(env)) {
    delete next[key];
  }
  for (const key of EXACT_DB_KEYS) delete next[key];
  for (const key of Object.keys(next)) {
    if (key.startsWith("POSTGRESQLCONNSTR_") || key.startsWith("CUSTOMCONNSTR_")) {
      delete next[key];
    }
  }
  next.HADAY_SECURITY_ISOLATED = "1";
  return next;
}

export function assertSafeSecurityTestDatabase(env = process.env) {
  if (env.HADAY_SECURITY_KEEP_DATABASE_URL === "1") {
    const url = env.DATABASE_URL?.trim() ?? "";
    if (url && !databaseUrlLooksEphemeral(url)) {
      throw new Error(
        "npm run test:security refuses a non-ephemeral DATABASE_URL. Unset it so the suite can use in-memory PGLite.",
      );
    }
  }
  const isolated = isolateSecurityTestEnv(env);
  if (isolated.DATABASE_URL || isolated.AZURE_POSTGRESQL_HOST) {
    throw new Error("npm run test:security could not isolate the test database.");
  }
  return isolated;
}
