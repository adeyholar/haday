import { randomBytes, randomInt, randomUUID } from "node:crypto";
import { createServerFn } from "@tanstack/react-start";
import { getSql, type Sql } from "@/lib/db";
import { authMiddleware } from "@/lib/auth/middleware";
import { ADMIN_EMAILS, grantsOwner, isOwnerEmail, ownerAllowList } from "@/lib/admin-access";
import { isLegacyBrokerProvider } from "@/lib/auth/google";
import { sendPasswordResetMail, mailerConfigured, mailerVia } from "@/lib/mail";
import {
  DEMO_ALREADY_REASON,
  DEMO_CAP_REASON,
  DEMO_EMAIL_DOMAIN,
  DEMO_NAME_PREFIX,
  DEMO_RATE_REASON,
  allowDemoCreation,
  claimDemoRequest,
  demoCapReached,
  demoTermStored,
  forgetDemoRequest,
  generateDemoPassword,
  parseDemoAccountInput,
  releaseDemoCreation,
} from "@/lib/demo-account";

export { ADMIN_EMAILS };

export type RosterPerson = {
  id: string;
  name: string;
  email: string;
  signedUp: string | null;
  lastLogin: string | null;
  lastStudy: string | null;
  sessions: number;
  streak: number;
  hasPassword: boolean;
  emailVerified: boolean;
  protectedAccount: boolean;
  providers: string;
  path: "bbh" | "iibs" | null;
};

function allowList(): string[] {
  const raw = typeof process !== "undefined" ? process.env.HADAY_ADMIN_EMAILS ?? "" : "";
  return ownerAllowList(ADMIN_EMAILS, raw);
}

function isProtectedAccount(email: string): boolean {
  return isOwnerEmail(email, allowList());
}

export class ForbiddenError extends Error {
  readonly status = 403;
  constructor() {
    super("Forbidden");
    this.name = "ForbiddenError";
  }
}

export async function assertAdmin(userId: string): Promise<void> {
  const sql = await getSql();
  await assertAdminSql(sql, userId);
}

/** Admin list/remove endpoints answer 403 instead of a serialized 200 error. */
async function requireAdmin(userId: string): Promise<void> {
  try {
    await assertAdmin(userId);
  } catch (err) {
    const { setResponseStatus } = await import("@tanstack/react-start/server");
    setResponseStatus(403, "Forbidden");
    throw err;
  }
}

async function assertAdminSql(sql: Sql, userId: string): Promise<void> {
  const me = await sql<{ email: string }>`
    select email from "user" where id = ${userId}
  `;
  const email = me[0]?.email ?? "";
  const allowed = allowList();
  let firstUserId: string | null = null;
  if (allowed.length === 0) {
    const first = await sql<{ id: string }>`
      select id from "user" order by "createdAt" asc limit 1
    `;
    firstUserId = first[0]?.id ?? null;
  }
  if (grantsOwner({ email, allow: allowed, userId, firstUserId })) return;
  throw new ForbiddenError();
}

export const getAdminStatus = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }): Promise<{ admin: boolean }> => {
    try {
      await assertAdmin(context.userId);
      return { admin: true };
    } catch {
      return { admin: false };
    }
  });

export type LegacyBrokerAccount = {
  providerId: string;
  userId: string;
  name: string;
  email: string;
};

/** Owner-only. Rows left from the old Grok broker (grok-google, grok-x). */
export const listLegacyBrokerAccounts = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }): Promise<{ count: number; accounts: LegacyBrokerAccount[] }> => {
    await assertAdmin(context.userId);
    const sql = await getSql();
    const rows = await sql<{
      provider_id: string;
      user_id: string;
      name: string;
      email: string;
    }>`
      select a."providerId" as provider_id, a."userId" as user_id, u.name, u.email
      from account a
      join "user" u on u.id = a."userId"
      where a."providerId" in ('grok-google', 'grok-x')
      order by u."createdAt" asc
    `;
    const accounts = rows
      .filter((row) => isLegacyBrokerProvider(row.provider_id))
      .map((row) => ({
        providerId: row.provider_id,
        userId: row.user_id,
        name: row.name,
        email: row.email,
      }));
    return { count: accounts.length, accounts };
  });

export const listRoster = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }): Promise<RosterPerson[]> => {
    await requireAdmin(context.userId);
    const { ensureLearnerPath } = await import("@/lib/learner-path");
    await ensureLearnerPath();
    const sql = await getSql();
    const rows = await sql<{
      id: string;
      name: string;
      email: string;
      signed_up: string | Date | null;
      last_login: string | Date | null;
      last_study: string | Date | null;
      sessions: number | null;
      streak: number | null;
      has_password: boolean | null;
      email_verified: boolean | null;
      providers: string | null;
      study_path: string | null;
    }>`
      select
        u.id,
        u.name,
        u.email,
        u."createdAt" as signed_up,
        (
          select max(s."createdAt")
          from session s
          where s."userId" = u.id
        ) as last_login,
        p.updated_at as last_study,
        coalesce(p.sessions, 0) as sessions,
        coalesce(p.streak, 0) as streak,
        exists (
          select 1 from account a
          where a."userId" = u.id and a."providerId" = 'credential'
        ) as has_password,
        u."emailVerified" as email_verified,
        (
          select string_agg(distinct a."providerId", ', ')
          from account a
          where a."userId" = u.id
        ) as providers,
        lp.path as study_path
      from "user" u
      left join study_progress p on p.user_id = u.id
      left join learner_path lp on lp.user_id = u.id
      order by u."createdAt" desc
    `;
    return rows.map((r) => ({
      id: r.id,
      name: r.name,
      email: r.email,
      signedUp: toIso(r.signed_up),
      lastLogin: toIso(r.last_login),
      lastStudy: toIso(r.last_study),
      sessions: Number(r.sessions ?? 0),
      streak: Number(r.streak ?? 0),
      hasPassword: Boolean(r.has_password),
      emailVerified: Boolean(r.email_verified),
      protectedAccount: isProtectedAccount(r.email),
      providers: r.providers ?? "",
      path: r.study_path === "iibs" ? "iibs" : r.study_path === "bbh" ? "bbh" : null,
    }));
  });

function toIso(v: string | Date | null | undefined): string | null {
  if (!v) return null;
  const d = v instanceof Date ? v : new Date(v);
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
}

export type PendingReset = {
  email: string;
  name: string;
  expiresAt: string;
  token: string;
};

export const getMailerStatus = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }): Promise<{ configured: boolean; via: "resend" | "sendgrid" | "smtp" | "none" }> => {
    await assertAdmin(context.userId);
    return { configured: mailerConfigured(), via: mailerVia() };
  });

export const listPendingResets = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }): Promise<PendingReset[]> => {
    await assertAdmin(context.userId);
    const sql = await getSql();
    const rows = await sql<{
      identifier: string;
      name: string;
      email: string;
      expires_at: string | Date;
    }>`
      select
        v.identifier,
        u.name,
        u.email,
        v."expiresAt" as expires_at
      from verification v
      join "user" u on u.id = v.value
      where v.identifier like ${"reset-password:%"}
        and v."expiresAt" > now()
      order by v."expiresAt" desc
    `;
    return rows.map((r) => ({
      email: r.email,
      name: r.name,
      expiresAt: toIso(r.expires_at) ?? "",
      token: r.identifier.replace(/^reset-password:/, ""),
    }));
  });

export type IssueResetResult =
  | { ok: true; token: string; expiresAt: string; emailed: boolean }
  | { ok: false; reason: string };

export const issuePasswordReset = createServerFn({ method: "POST" })
  .validator((input: { email: string }) => input)
  .middleware([authMiddleware])
  .handler(async ({ context, data }): Promise<IssueResetResult> => {
    await assertAdmin(context.userId);
    const email = (data.email ?? "").trim().toLowerCase();
    if (!email || !email.includes("@")) {
      return { ok: false, reason: "Need a classmate email." };
    }
    const sql = await getSql();
    const users = await sql<{ id: string; email: string; name: string }>`
      select id, email, name from "user" where lower(email) = ${email} limit 1
    `;
    const user = users[0];
    if (!user) return { ok: false, reason: "No account with that email." };

    const creds = await sql<{ id: string }>`
      select id from account
      where "userId" = ${user.id} and "providerId" = 'credential'
      limit 1
    `;
    if (!creds[0]) {
      return {
        ok: false,
        reason:
          "This classmate signs in with Google, not a password. Ask them to use Continue with Google — there is no password to reset.",
      };
    }

    const token = randomBytes(32).toString("hex");
    const id = randomUUID();
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000);

    await sql`
      delete from verification
      where "value" = ${user.id} and identifier like ${"reset-password:%"}
    `;
    await sql`
      insert into verification (id, identifier, value, "expiresAt", "createdAt", "updatedAt")
      values (
        ${id},
        ${"reset-password:" + token},
        ${user.id},
        ${expiresAt.toISOString()},
        now(),
        now()
      )
    `;

    let emailed = false;
    try {
      const mail = await sendPasswordResetMail({
        email: user.email,
        name: user.name,
        url: "",
        token,
      });
      emailed = mail.sent;
    } catch {
      emailed = false;
    }

    return { ok: true, token, expiresAt: expiresAt.toISOString(), emailed };
  });

export const revokePasswordReset = createServerFn({ method: "POST" })
  .validator((input: { token: string }) => input)
  .middleware([authMiddleware])
  .handler(async ({ context, data }): Promise<{ ok: true } | { ok: false; reason: string }> => {
    await assertAdmin(context.userId);
    const token = (data.token ?? "").trim();
    if (!token) return { ok: false, reason: "Need a reset token." };
    const sql = await getSql();
    await sql`
      delete from verification
      where identifier = ${"reset-password:" + token}
    `;
    return { ok: true };
  });

export const revokeAllPasswordResets = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async ({ context }): Promise<{ ok: true; removed: number }> => {
    await assertAdmin(context.userId);
    const sql = await getSql();
    const gone = await sql<{ identifier: string }>`
      delete from verification
      where identifier like ${"reset-password:%"}
      returning identifier
    `;
    return { ok: true, removed: gone.length };
  });

export type RemoveUserResult = { ok: true } | { ok: false; reason: string };

export async function removeRosterAccount(sql: Sql, actorId: string, userId: string): Promise<RemoveUserResult> {
  await assertAdminSql(sql, actorId);
  const id = (userId ?? "").trim();
  if (!id) return { ok: false, reason: "Need a classmate to remove." };
  if (id === actorId) {
    return { ok: false, reason: "You cannot remove your own account from the roster." };
  }
  const rows = await sql<{ id: string; email: string; name: string }>`
    select id, email, name from "user" where id = ${id} limit 1
  `;
  const person = rows[0];
  if (!person) return { ok: false, reason: "No such account." };
  if (isProtectedAccount(person.email)) {
    return { ok: false, reason: "Cannot remove another course owner." };
  }
  await sql`delete from study_progress where user_id = ${id}`;
  await sql`delete from hand_style where user_id = ${id}`;
  await sql`delete from feature_ideas where user_id = ${id}`;
  await sql`delete from learner_path where user_id = ${id}`;
  await sql`delete from verification where value = ${id}`;
  await sql`delete from "user" where id = ${id}`;
  return { ok: true };
}

export const removeUser = createServerFn({ method: "POST" })
  .validator((input: { userId: string }) => input)
  .middleware([authMiddleware])
  .handler(async ({ context, data }): Promise<RemoveUserResult> => {
    await requireAdmin(context.userId);
    const sql = await getSql();
    return removeRosterAccount(sql, context.userId, data.userId);
  });

export type DemoAccountResult =
  | { ok: true; email: string; name: string; password: string; path: "bbh" | "iibs"; term: 1 | 2 }
  | { ok: false; reason: string };

type DemoCredential = {
  sql: Sql;
  userId: string;
  hashPassword: (password: string) => Promise<string>;
  createUser: (user: { name: string; email: string; emailVerified: true }) => Promise<{ id: string } | null>;
  linkAccount: (account: {
    userId: string;
    providerId: "credential";
    accountId: string;
    password: string;
  }) => Promise<{ id?: string } | null>;
};

const DEMO_CREATE_FAIL = "Could not create that demo account. Try again.";

async function countDemoAccounts(sql: Sql): Promise<number> {
  const rows = await sql<{ n: number | string }>`
    select count(*)::int as n from "user" where lower(email) like 'demo-%@demo.haday.app'
  `;
  return Number(rows[0]?.n ?? 0);
}

async function discardDemoUser(sql: Sql, userId: string): Promise<void> {
  try {
    await sql`delete from learner_path where user_id = ${userId}`;
  } catch {
    /* The path table may be missing when creation failed first. */
  }
  await sql`delete from "user" where id = ${userId}`;
}

/** Owner-only. Creates one verified demo login without the sign-up hooks. */
export async function createDemoAccountFor(
  deps: DemoCredential,
  input: unknown,
  now = Date.now(),
): Promise<DemoAccountResult> {
  await assertAdminSql(deps.sql, deps.userId);
  const parsed = parseDemoAccountInput(input);
  if (!parsed.ok) return parsed;
  const count = await countDemoAccounts(deps.sql);
  if (demoCapReached(count)) return { ok: false, reason: DEMO_CAP_REASON };

  const { label, path, term, requestId } = parsed.value;
  if (claimDemoRequest(deps.userId, requestId, now) === "used") {
    return { ok: false, reason: DEMO_ALREADY_REASON };
  }
  if (!allowDemoCreation(deps.userId, now)) {
    forgetDemoRequest(deps.userId, requestId);
    return { ok: false, reason: DEMO_RATE_REASON };
  }

  const password = generateDemoPassword(randomInt);
  const email = `demo-${randomBytes(4).toString("hex")}@${DEMO_EMAIL_DOMAIN}`;
  const name = `${DEMO_NAME_PREFIX}${label}`;
  let createdId = "";
  try {
    const hash = await deps.hashPassword(password);
    const user = await deps.createUser({ name, email, emailVerified: true });
    if (!user?.id) throw new Error("create");
    createdId = user.id;
    const linked = await deps.linkAccount({
      userId: user.id,
      providerId: "credential",
      accountId: user.id,
      password: hash,
    });
    if (!linked) throw new Error("link");
    const stored = demoTermStored(path, term);
    await deps.sql`
      insert into learner_path (user_id, path, term)
      values (${user.id}, ${path}, ${stored})
      on conflict (user_id) do update set
        path = ${path},
        term = ${stored},
        updated_at = now()
    `;
    return { ok: true, email, name, password, path, term };
  } catch {
    if (createdId) {
      try {
        await discardDemoUser(deps.sql, createdId);
      } catch {
        /* Keep the plain reason. The password stays out of it. */
      }
    }
    forgetDemoRequest(deps.userId, requestId);
    releaseDemoCreation(deps.userId, now);
    return { ok: false, reason: DEMO_CREATE_FAIL };
  }
}

export const createDemoAccount = createServerFn({ method: "POST" })
  .validator((input: { label?: string; path: "bbh" | "iibs"; term: 1 | 2; requestId: string }) => input)
  .middleware([authMiddleware])
  .handler(async ({ context, data }): Promise<DemoAccountResult> => {
    await assertAdmin(context.userId);
    // learner-path.ts imports assertAdmin from this file.
    const { ensureLearnerPath } = await import("@/lib/learner-path");
    await ensureLearnerPath();
    const { auth } = await import("@/lib/auth/server");
    const ctx = await auth.$context;
    const sql = await getSql();
    return createDemoAccountFor(
      {
        sql,
        userId: context.userId,
        hashPassword: (password) => ctx.password.hash(password),
        createUser: (user) => ctx.internalAdapter.createUser(user, { method: "admin" }),
        linkAccount: (account) => ctx.internalAdapter.linkAccount(account),
      },
      data,
    );
  });
