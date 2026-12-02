const WINDOW_MS = 60 * 60 * 1000;
const PER_IP = 5;
const PER_EMAIL = 3;
const GLOBAL = 30;

type Bucket = { start: number; count: number };

const hits = new Map<string, Bucket>();

export function resetSignupRateLimit(): void {
  hits.clear();
}

function over(key: string, max: number, now: number): boolean {
  const row = hits.get(key);
  if (!row || now - row.start >= WINDOW_MS) return false;
  return row.count >= max;
}

function bump(key: string, now: number): void {
  const row = hits.get(key);
  if (!row || now - row.start >= WINDOW_MS) {
    hits.set(key, { start: now, count: 1 });
    return;
  }
  row.count += 1;
}

/** True when this sign-up attempt should be refused. A pass is counted. */
export function signupRateLimited(email: string, ip: string, now = Date.now()): boolean {
  const addr = email.trim().toLowerCase();
  const keys: [string, number][] = [];
  if (addr) keys.push([`email:${addr}`, PER_EMAIL]);
  keys.push([`ip:${ip || "unknown"}`, PER_IP]);
  keys.push(["global", GLOBAL]);
  if (keys.some(([key, max]) => over(key, max, now))) return true;
  for (const [key] of keys) bump(key, now);
  return false;
}

export const SIGNUP_RATE_MESSAGE = "Too many account attempts. Wait an hour and try again.";
export const SIGNUP_CHECK_MESSAGE = "Complete the check, then create the account.";

export function turnstileSecret(env: { TURNSTILE_SECRET_KEY?: string } = process.env): string {
  return env.TURNSTILE_SECRET_KEY?.trim() ?? "";
}

type TurnstileResult = { success?: boolean };

/** When the secret is unset the check is off. When it is set, a token must verify. The secret is never logged. */
export async function turnstilePasses(
  token: string,
  secret: string,
  ip: string,
  fetchImpl: typeof fetch = fetch,
): Promise<boolean> {
  if (!secret) return true;
  const response = token.trim();
  if (!response) return false;
  const body = new URLSearchParams({ secret, response });
  if (ip) body.set("remoteip", ip);
  try {
    const res = await fetchImpl("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body,
    });
    if (!res.ok) return false;
    const data = (await res.json()) as TurnstileResult;
    return data.success === true;
  } catch {
    return false;
  }
}
