import assert from "node:assert/strict";
import { randomInt } from "node:crypto";
import { readFileSync } from "node:fs";
import { describe, test } from "node:test";
import { createJiti } from "jiti";
import { PGlite } from "@electric-sql/pglite";
import { betterAuth } from "better-auth";

const root = new URL("..", import.meta.url);
const jiti = createJiti(import.meta.url, { alias: { "@": new URL("../src", import.meta.url).pathname } });
const {
  DEMO_ACCOUNT_CAP,
  DEMO_ALREADY_REASON,
  DEMO_CAP_REASON,
  DEMO_DEFAULT_LABEL,
  DEMO_EMAIL_DOMAIN,
  DEMO_NAME_PREFIX,
  DEMO_RATE_REASON,
  DEMO_RATE_WINDOW_MS,
  DEMO_REQUEST_TTL_MS,
  allowDemoCreation,
  claimDemoRequest,
  demoTermStored,
  generateDemoPassword,
  isDemoAccount,
  parseDemoAccountInput,
  resetDemoAccountGuards,
} = await jiti.import(new URL("../src/lib/demo-account.ts", import.meta.url).pathname);
const { ADMIN_EMAILS } = await jiti.import(new URL("../src/lib/admin-access.ts", import.meta.url).pathname);
const { createDemoAccountFor, removeRosterAccount } = await jiti.import(
  new URL("../src/lib/admin.ts", import.meta.url).pathname,
);
const { pgliteDialect } = await jiti.import(new URL("../src/lib/auth/pglite-dialect.ts", import.meta.url).pathname);

const ORIGIN = "http://localhost:8080";
const SECRET = "test-secret-test-secret-test-secret-32";
const ALLOWED = new Set("ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789-_");
const REQUEST = "req-demo-1";

function read(rel) {
  return readFileSync(new URL(rel, root), "utf8");
}

function passwordProblem(password) {
  if (password.length !== 20) return "length";
  for (const ch of password) {
    if (!ALLOWED.has(ch)) return "charset";
  }
  if (!/[A-HJ-NP-Z]/.test(password)) return "upper";
  if (!/[a-kmnp-z]/.test(password)) return "lower";
  if (!/[2-9]/.test(password)) return "digit";
  if (!/[-_]/.test(password)) return "mark";
  if (/[0OolI1]/.test(password)) return "lookalike";
  return "";
}

function asSql(pg) {
  const sql = async (strings, ...values) => {
    let text = strings[0];
    for (let i = 0; i < values.length; i += 1) text += `$${i + 1}${strings[i + 1]}`;
    const result = await pg.query(text, values);
    return result.rows;
  };
  sql.query = async (text, params = []) => {
    const result = await pg.query(text, params);
    return result.rows;
  };
  return sql;
}

async function boot() {
  const pg = new PGlite();
  await pg.waitReady;
  await pg.exec(read("migrations/0001_auth.sql"));
  await pg.exec(`
    create table if not exists learner_path (
      user_id text primary key,
      path text not null,
      cleared text,
      term text not null default '1',
      updated_at timestamptz not null default now()
    );
    create table if not exists study_progress (user_id text primary key);
    create table if not exists hand_style (user_id text primary key);
    create table if not exists feature_ideas (user_id text primary key);
  `);
  const mailed = [];
  const auth = betterAuth({
    baseURL: ORIGIN,
    secret: SECRET,
    trustedOrigins: [ORIGIN],
    database: { dialect: pgliteDialect(() => pg), type: "postgres" },
    emailAndPassword: { enabled: true, requireEmailVerification: true },
    emailVerification: {
      sendOnSignUp: true,
      sendOnSignIn: true,
      async sendVerificationEmail() {
        mailed.push("sent");
      },
    },
  });
  return { pg, sql: asSql(pg), auth, mailed };
}

async function insertUser(pg, id, name, email) {
  await pg.query(
    `insert into "user" (id, name, email, "emailVerified", "createdAt", "updatedAt")
     values ($1, $2, $3, true, now(), now())`,
    [id, name, email],
  );
}

function demoInput(overrides = {}) {
  return {
    label: "Reviewer",
    path: "bbh",
    term: 1,
    requestId: REQUEST,
    ...overrides,
  };
}

describe("demo account", { concurrency: 1 }, () => {
  test("password generator: 20 safe characters, and 1,000 calls do not repeat", () => {
    const seen = new Set();
    for (let i = 0; i < 1000; i += 1) {
      const password = generateDemoPassword(randomInt);
      assert.equal(passwordProblem(password), "", passwordProblem(password));
      seen.add(password);
    }
    assert.equal(seen.size, 1000);
  });

  test("isDemoAccount accepts only a demo- local part at demo.haday.app", () => {
    assert.equal(isDemoAccount({ name: `${DEMO_NAME_PREFIX}Reviewer`, email: `demo-abc12345@${DEMO_EMAIL_DOMAIN}` }), true);
    assert.equal(isDemoAccount({ name: "Student", email: `demo-x@${DEMO_EMAIL_DOMAIN}` }), true);
    assert.equal(isDemoAccount({ name: `${DEMO_NAME_PREFIX}Reviewer`, email: "student@example.com" }), false);
    assert.equal(isDemoAccount({ name: "Owner", email: ADMIN_EMAILS[0] }), false);
    assert.equal(isDemoAccount({ name: "Lookalike", email: "demo-x@demo.haday.app.evil.com" }), false);
    assert.equal(isDemoAccount({ name: "Lookalike", email: "demo-x@notdemo.haday.app" }), false);
    assert.equal(isDemoAccount({ name: "Lookalike", email: "student@demo.haday.app" }), false);
    assert.equal(DEMO_DEFAULT_LABEL, "Reviewer");
  });

  test("a request id is single-use until ten minutes have passed", () => {
    resetDemoAccountGuards();
    const owner = "expire-owner";
    const id = "req-expire01";
    const start = 50_000;
    assert.equal(claimDemoRequest(owner, id, start), "fresh");
    assert.equal(claimDemoRequest(owner, id, start + 1_000), "used");
    assert.equal(claimDemoRequest(owner, id, start + DEMO_REQUEST_TTL_MS - 1), "used");
    assert.equal(claimDemoRequest(owner, id, start + DEMO_REQUEST_TTL_MS), "fresh");
  });

  test("the 5th creation passes, the 6th is refused, and the window resets", () => {
    resetDemoAccountGuards();
    const owner = "rate-owner";
    const start = 1_700_000_000_000;
    for (let i = 0; i < 5; i += 1) assert.equal(allowDemoCreation(owner, start), true);
    assert.equal(allowDemoCreation(owner, start + 1_000), false);
    assert.equal(allowDemoCreation(owner, start + DEMO_RATE_WINDOW_MS), true);
  });

  test("a blank label becomes Reviewer, and a long or odd label is refused", () => {
    const blank = parseDemoAccountInput({ label: "  ", path: "iibs", term: 2, requestId: "req-12345678" });
    assert.equal(blank.ok, true);
    if (blank.ok) assert.equal(blank.value.label, "Reviewer");
    assert.equal(parseDemoAccountInput({ label: "a".repeat(31), path: "bbh", term: 1, requestId: "req-12345678" }).ok, false);
    assert.equal(parseDemoAccountInput({ label: "bad<script>", path: "bbh", term: 1, requestId: "req-12345678" }).ok, false);
    assert.equal(demoTermStored("bbh", 2), "2");
    assert.equal(demoTermStored("bbh", 1), "1");
    assert.equal(demoTermStored("iibs", 2), "1");
  });

  test("a non-owner is refused, even as the only account", async () => {
    resetDemoAccountGuards();
    const { pg, sql, auth } = await boot();
    try {
      await insertUser(pg, "student-1", "Student", "student@example.com");
      const deps = credentialDeps(sql, auth, "student-1");
      await assert.rejects(
        () => createDemoAccountFor(deps, demoInput({ requestId: "req-forbid-1" })),
        (err) => err instanceof Error && err.message === "Forbidden",
      );
    } finally {
      await pg.close();
    }
  });

  test("ten demo accounts refuse the next one, and lookalikes do not count", async () => {
    resetDemoAccountGuards();
    const { pg, sql, auth } = await boot();
    try {
      const ownerId = "cap-owner";
      await insertUser(pg, ownerId, "Owner", ADMIN_EMAILS[0]);
      const deps = credentialDeps(sql, auth, ownerId);
      for (let i = 0; i < 10; i += 1) {
        await insertUser(pg, `look-${i}`, "Lookalike", `demo-x${i}@notdemo.haday.app`);
      }
      const look = await createDemoAccountFor(deps, demoInput({ requestId: "req-look-0001", label: "Look" }), 2_000);
      assert.equal(look.ok, true, look.ok ? "" : look.reason);
      if (look.ok) assert.equal(look.password === look.email, false);

      for (let i = 0; i < DEMO_ACCOUNT_CAP - 1; i += 1) {
        await insertUser(pg, `cap-${i}`, "Demo · Cap", `demo-${String(i).padStart(8, "0")}@${DEMO_EMAIL_DOMAIN}`);
      }
      const full = await createDemoAccountFor(deps, demoInput({ requestId: "req-cap-00001" }), 3_000);
      assert.equal(full.ok, false);
      if (!full.ok) assert.equal(full.reason, DEMO_CAP_REASON);
    } finally {
      await pg.close();
    }
  });

  test("the same requestId does not create a second account", async () => {
    resetDemoAccountGuards();
    const { pg, sql, auth } = await boot();
    try {
      const ownerId = "once-owner";
      await insertUser(pg, ownerId, "Owner", ADMIN_EMAILS[0]);
      const deps = credentialDeps(sql, auth, ownerId);
      const input = demoInput({ requestId: "req-once-0001", path: "bbh", term: 1 });
      const first = await createDemoAccountFor(deps, input, 4_000);
      assert.equal(first.ok, true, first.ok ? "" : first.reason);
      const second = await createDemoAccountFor(deps, input, 4_500);
      assert.equal(second.ok, false);
      if (!second.ok) assert.equal(second.reason, DEMO_ALREADY_REASON);
      const rows = await pg.query(`select count(*)::int as n from "user" where lower(email) like 'demo-%@demo.haday.app'`);
      assert.equal(Number(rows.rows[0].n), 1);
    } finally {
      await pg.close();
    }
  });

  test("an allow-list owner can create a demo, sign in, and remove the path row", async () => {
    resetDemoAccountGuards();
    const { pg, sql, auth, mailed } = await boot();
    try {
      const ownerId = "e2e-owner";
      await insertUser(pg, ownerId, "Owner", ADMIN_EMAILS[0]);
      const deps = credentialDeps(sql, auth, ownerId);
      const grammar = await createDemoAccountFor(
        deps,
        demoInput({ requestId: "req-bbh-term2", path: "bbh", term: 2, label: "Reviewer" }),
        5_000,
      );
      assert.equal(grammar.ok, true, grammar.ok ? "" : grammar.reason);
      if (!grammar.ok) return;
      assert.match(grammar.email, /^demo-[0-9a-f]{8}@demo\.haday\.app$/);
      assert.equal(grammar.name, `${DEMO_NAME_PREFIX}Reviewer`);
      assert.equal(grammar.path, "bbh");
      assert.equal(grammar.term, 2);
      assert.equal(passwordProblem(grammar.password), "", passwordProblem(grammar.password));

      const grammarRow = await pg.query(
        `select u.id, u."emailVerified" as verified, lp.path, lp.term
         from "user" u
         join learner_path lp on lp.user_id = u.id
         where u.email = $1`,
        [grammar.email],
      );
      assert.equal(grammarRow.rows[0].path, "bbh");
      assert.equal(String(grammarRow.rows[0].term), "2");
      assert.equal(grammarRow.rows[0].verified, true);
      const grammarId = grammarRow.rows[0].id;

      const scripture = await createDemoAccountFor(
        deps,
        demoInput({ requestId: "req-iibs-00001", path: "iibs", term: 1, label: "Reader" }),
        6_000,
      );
      assert.equal(scripture.ok, true, scripture.ok ? "" : scripture.reason);
      if (!scripture.ok) return;
      const scriptureRow = await pg.query(
        `select path, term from learner_path lp join "user" u on u.id = lp.user_id where u.email = $1`,
        [scripture.email],
      );
      assert.equal(scriptureRow.rows[0].path, "iibs");
      assert.equal(String(scriptureRow.rows[0].term), "1");

      const headers = new Headers({ origin: ORIGIN });
      let signedEmail = "";
      try {
        const signed = await auth.api.signInEmail({
          body: { email: grammar.email, password: grammar.password },
          headers,
        });
        signedEmail = signed.user.email;
      } catch (err) {
        signedEmail = err instanceof Error ? err.message : "sign-in error";
      }
      assert.equal(signedEmail, grammar.email);
      assert.equal(mailed.length, 0);

      let rejected = false;
      try {
        await auth.api.signInEmail({
          body: { email: grammar.email, password: "not-the-demo-password" },
          headers,
        });
      } catch {
        rejected = true;
      }
      assert.equal(rejected, true);
      assert.equal(mailed.length, 0);

      const accounts = await pg.query(`select password, "providerId", "accountId" from account where "userId" = $1`, [
        grammarId,
      ]);
      assert.equal(accounts.rows[0].providerId, "credential");
      assert.equal(accounts.rows[0].password === grammar.password, false, "hash");
      const leaked = await secretStored(pg, grammar.password);
      assert.equal(leaked, false, "stored column");

      const removed = await removeRosterAccount(sql, ownerId, grammarId);
      assert.equal(removed.ok, true);
      const goneUser = await pg.query(`select id from "user" where id = $1`, [grammarId]);
      const gonePath = await pg.query(`select user_id from learner_path where user_id = $1`, [grammarId]);
      assert.equal(goneUser.rows.length, 0);
      assert.equal(gonePath.rows.length, 0);
    } finally {
      await pg.close();
    }
  });

  test("new demo source has no console call, and the password stays out of storage", () => {
    const demo = read("src/lib/demo-account.ts");
    const admin = read("src/lib/admin.ts");
    const ui = read("src/routes/admin.tsx");
    assert.equal(demo.includes("console."), false);
    assert.equal(admin.includes("console."), false);
    const panel = ui.slice(ui.indexOf("function DemoAccountPanel"), ui.indexOf("function RosterSlide"));
    assert.equal(panel.includes("console."), false);
    assert.equal(panel.includes("localStorage"), false);
    assert.equal(panel.includes("sessionStorage"), false);
    assert.match(panel, /Shown once\. Close this and it is gone\./);
    assert.match(panel, /Create demo account/);
    assert.match(panel, /GRAMMAR_PATH\.title/);
    assert.match(panel, /SCRIPTURE_PATH\.title/);
    assert.match(
      admin,
      /createDemoAccount = createServerFn\(\{ method: "POST" \}\)[\s\S]*?\.handler\(async \(\{ context, data \}\)[\s\S]*?\{\s*await assertAdmin\(context\.userId\);/,
    );
    assert.match(admin, /const \{ auth \} = await import\("@\/lib\/auth\/server"\)/);
    assert.match(admin, /ctx\.password\.hash\(password\)/);
    assert.match(admin, /internalAdapter\.createUser\(user, \{ method: "admin" \}\)/);
    assert.match(admin, /internalAdapter\.linkAccount\(account\)/);
    assert.equal(admin.includes("sign-up/email"), false);
    assert.equal(demo.includes("turnstile"), false);
    assert.match(admin, /delete from learner_path where user_id/);
    assert.equal(DEMO_RATE_REASON.includes("hour"), true);
  });
});

function credentialDeps(sql, auth, userId) {
  return {
    sql,
    userId,
    hashPassword: async (password) => {
      const ctx = await auth.$context;
      return ctx.password.hash(password);
    },
    createUser: async (user) => {
      const ctx = await auth.$context;
      return ctx.internalAdapter.createUser(user, { method: "admin" });
    },
    linkAccount: async (account) => {
      const ctx = await auth.$context;
      return ctx.internalAdapter.linkAccount(account);
    },
  };
}

async function secretStored(pg, secret) {
  const tables = [
    `select id, name, email from "user"`,
    `select id, "accountId", "providerId", "userId", password from account`,
    `select user_id, path, term from learner_path`,
  ];
  for (const text of tables) {
    const result = await pg.query(text);
    for (const row of result.rows) {
      for (const value of Object.values(row)) {
        if (value === secret) return true;
      }
    }
  }
  return false;
}
