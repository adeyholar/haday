import { requestPath } from "@/lib/seo";

/** Lesson and class routes. Public reading, sign-in, and health stay off this list. */
export const GATED_LESSON_PREFIXES = [
  "/account",
  "/admin",
  "/alphabet",
  "/ask",
  "/bbh",
  "/browse",
  "/cards",
  "/challenge",
  "/drill",
  "/finder",
  "/game",
  "/guide",
  "/hub",
  "/ideas",
  "/iibs",
  "/keep",
  "/leaderboard",
  "/lessons",
  "/listen",
  "/match",
  "/paradigms",
  "/parse-lab",
  "/quiz",
  "/rewards",
  "/rules",
  "/self-quiz",
  "/study",
  "/type",
  "/verb-lab",
  "/weak",
  "/write",
] as const;

export function isGatedLessonPath(pathname: string): boolean {
  const path = requestPath(pathname);
  return GATED_LESSON_PREFIXES.some((prefix) => path === prefix || path.startsWith(`${prefix}/`));
}

export function lessonAuthEnabled(env: { VITE_AUTH_ENABLED?: string } = process.env): boolean {
  return env.VITE_AUTH_ENABLED !== "false";
}

/** True when this request must not receive lesson HTML. Server functions still check the session themselves. */
export function lessonRequestBlocked(input: {
  path: string;
  method: string;
  hasSession: boolean;
  authEnabled: boolean;
}): boolean {
  const method = input.method.toUpperCase();
  if (method !== "GET" && method !== "HEAD") return false;
  if (!input.authEnabled || input.hasSession) return false;
  return isGatedLessonPath(input.path);
}
