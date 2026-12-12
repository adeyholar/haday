/**
 * Demo reviewer accounts. Pure helpers only: no database, no Better Auth.
 * The password is built with `randomInt` from `node:crypto`, passed in by the server.
 */

export const DEMO_EMAIL_DOMAIN = "demo.haday.app";
export const DEMO_NAME_PREFIX = "Demo · ";
export const DEMO_DEFAULT_LABEL = "Reviewer";

export const DEMO_RATE_MAX = 5;
export const DEMO_RATE_WINDOW_MS = 60 * 60 * 1000;
export const DEMO_ACCOUNT_CAP = 10;
export const DEMO_REQUEST_TTL_MS = 10 * 60 * 1000;

export const DEMO_RATE_REASON = "Too many demo accounts this hour. Wait and try again.";
export const DEMO_CAP_REASON = "Ten demo accounts already exist. Remove one from the roster, then try again.";
export const DEMO_ALREADY_REASON = "Already created. Close this card and check the roster.";

const UPPER = "ABCDEFGHJKLMNPQRSTUVWXYZ";
const LOWER = "abcdefghjkmnpqrstuvwxyz";
const DIGITS = "23456789";
const MARKS = "-_";
const ALPHABET = `${UPPER}${LOWER}${DIGITS}${MARKS}`;

const LABEL_OK = /^[\p{L}\p{N} .,'’!?()/_-]{1,30}$/u;

type Bucket = { start: number; count: number };

const hits = new Map<string, Bucket>();
const claims = new Map<string, number>();

export function resetDemoAccountGuards(): void {
  hits.clear();
  claims.clear();
}

function windowOpen(row: Bucket | undefined, now: number): boolean {
  return !row || now - row.start >= DEMO_RATE_WINDOW_MS;
}

/** True when this owner is already at the hourly creation cap. Does not count a pass. */
export function demoRateBlocked(ownerId: string, now = Date.now()): boolean {
  const row = hits.get(ownerId);
  if (windowOpen(row, now)) return false;
  return (row?.count ?? 0) >= DEMO_RATE_MAX;
}

function noteDemoCreation(ownerId: string, now: number): void {
  const row = hits.get(ownerId);
  if (windowOpen(row, now)) {
    hits.set(ownerId, { start: now, count: 1 });
    return;
  }
  if (row) row.count += 1;
}

export function releaseDemoCreation(ownerId: string, now = Date.now()): void {
  const row = hits.get(ownerId);
  if (!row || windowOpen(row, now)) return;
  row.count -= 1;
  if (row.count <= 0) hits.delete(ownerId);
}

/** A pass is counted. The 6th call inside the window returns false. */
export function allowDemoCreation(ownerId: string, now = Date.now()): boolean {
  if (demoRateBlocked(ownerId, now)) return false;
  noteDemoCreation(ownerId, now);
  return true;
}

function requestKey(ownerId: string, requestId: string): string {
  return `${ownerId}\n${requestId}`;
}

function pruneClaims(now: number): void {
  for (const [key, at] of claims) {
    if (now - at >= DEMO_REQUEST_TTL_MS) claims.delete(key);
  }
}

/** Marks `requestId` used for ten minutes. A second call in that window is "used". */
export function claimDemoRequest(ownerId: string, requestId: string, now = Date.now()): "fresh" | "used" {
  pruneClaims(now);
  const key = requestKey(ownerId, requestId);
  const at = claims.get(key);
  if (at !== undefined && now - at < DEMO_REQUEST_TTL_MS) return "used";
  claims.set(key, now);
  return "fresh";
}

export function forgetDemoRequest(ownerId: string, requestId: string): void {
  claims.delete(requestKey(ownerId, requestId));
}

export function demoCapReached(count: number): boolean {
  return count >= DEMO_ACCOUNT_CAP;
}

/**
 * Email must be exactly `demo-…@demo.haday.app`.
 * A name that starts with "Demo · " is not enough on its own.
 */
export function isDemoAccount(account: { name: string; email: string }): boolean {
  const email = account.email.trim().toLowerCase();
  const at = email.indexOf("@");
  if (at < 1 || email.indexOf("@", at + 1) !== -1) return false;
  const local = email.slice(0, at);
  const domain = email.slice(at + 1);
  if (domain !== DEMO_EMAIL_DOMAIN) return false;
  if (!local.startsWith("demo-") || local.length <= "demo-".length) return false;
  return true;
}

type RandomInt = (min: number, max: number) => number;

function pick(alphabet: string, randomInt: RandomInt): string {
  return alphabet.charAt(randomInt(0, alphabet.length));
}

/** 20 characters. `randomInt` is `node:crypto` `randomInt` (max exclusive). */
export function generateDemoPassword(randomInt: RandomInt): string {
  const chars = [
    pick(UPPER, randomInt),
    pick(LOWER, randomInt),
    pick(DIGITS, randomInt),
    pick(MARKS, randomInt),
  ];
  while (chars.length < 20) chars.push(pick(ALPHABET, randomInt));
  for (let i = chars.length - 1; i > 0; i -= 1) {
    const j = randomInt(0, i + 1);
    const swap = chars[i] ?? "";
    chars[i] = chars[j] ?? "";
    chars[j] = swap;
  }
  return chars.join("");
}

export type DemoPath = "bbh" | "iibs";
export type DemoTerm = 1 | 2;

export function demoTermStored(path: DemoPath, term: DemoTerm): "1" | "2" {
  switch (path) {
    case "bbh":
      return term === 2 ? "2" : "1";
    case "iibs":
      return "1";
    default: {
      const unexpected: never = path;
      throw new Error(unexpected);
    }
  }
}

export type ParsedDemoAccount = {
  label: string;
  path: DemoPath;
  term: DemoTerm;
  requestId: string;
};

export function parseDemoAccountInput(
  input: unknown,
): { ok: true; value: ParsedDemoAccount } | { ok: false; reason: string } {
  if (!input || typeof input !== "object") {
    return { ok: false, reason: "Choose a path, then create the demo account." };
  }
  const raw = input as { label?: unknown; path?: unknown; term?: unknown; requestId?: unknown };
  const path = raw.path === "bbh" || raw.path === "iibs" ? raw.path : null;
  if (!path) return { ok: false, reason: "Choose the Grammar Path or the Scripture Path." };
  const term = raw.term === 1 || raw.term === 2 ? raw.term : null;
  if (!term) return { ok: false, reason: "Choose Semester 1 or Semester 2." };
  const requestId = typeof raw.requestId === "string" ? raw.requestId.trim() : "";
  if (!/^[A-Za-z0-9_-]{8,80}$/.test(requestId)) {
    return { ok: false, reason: "Try that again." };
  }
  const labelText = typeof raw.label === "string" ? raw.label.trim() : "";
  if (!labelText) {
    return { ok: true, value: { label: DEMO_DEFAULT_LABEL, path, term, requestId } };
  }
  if (labelText.length > 30) return { ok: false, reason: "Keep the label to 30 characters." };
  if (!LABEL_OK.test(labelText)) {
    return { ok: false, reason: "Use letters, numbers, and simple punctuation in the label." };
  }
  return { ok: true, value: { label: labelText, path, term, requestId } };
}
