import { createAuthClient } from "better-auth/react";
import { runPreSignInSignOut, runSignOut } from "../../../scripts/sign-out-plan.mjs";
import { saveProgress } from "@/lib/progress";
import { snapshotOf, useStudy } from "@/lib/store";
import { GOOGLE_PROVIDER_ID, X_PROVIDER_ID } from "./providers";

/**
 * Better Auth client for this React SPA (browser-side).
 *
 * Talks to this app's OWN Better Auth at same-origin `/api/auth/*`. In the live
 * preview the app is an embedded iframe with PARTITIONED cookies, so after a
 * popup sign-in it can't read the session cookie — it authenticates with a
 * bearer token instead (captured from a previous preview popup, see `signIn`). The
 * `onRequest` hook attaches that token when present; when deployed (cookie
 * auth) no token is stored, so nothing changes.
 *
 * To sign out call `signOut()` below, NOT `authClient.signOut()`: the raw call
 * leaves the bearer token in place, and `onRequest` keeps re-attaching it, so
 * the visitor stays signed in.
 */
let signupTurnstileToken = "";

/** Set just before email sign-up. Empty when Turnstile is not configured. */
export function setSignupTurnstileToken(token: string): void {
  signupTurnstileToken = token;
}

export const authClient = createAuthClient({
  fetchOptions: {
    onRequest(ctx) {
      const token = getBearerToken();
      if (token) ctx.headers.set("Authorization", `Bearer ${token}`);
      if (signupTurnstileToken) ctx.headers.set("x-turnstile-token", signupTurnstileToken);
      return ctx;
    },
  },
});

/**
 * True when sign-in UI should be shown — i.e. whenever `VITE_AUTH_ENABLED` is
 * not `"false"`. The shipped template sets it to `"false"`
 * (`.grok/app-env.json`), which selects the dev user (see `use-current-user`);
 * with the key removed, sign-in is real in preview (baked preview client) and
 * when deployed (injected per-app client).
 */
export const authEnabled = import.meta.env.VITE_AUTH_ENABLED !== "false";

/** Google and X. A button is shown only when the server says that provider is configured. */
export { GOOGLE_PROVIDER_ID, X_PROVIDER_ID };

// ── Live-preview bearer token ────────────────────────────────────────────────
// The embedded preview iframe has partitioned cookies, so we keep the session's
// bearer token in sessionStorage and attach it to every Better Auth request (and
// to server functions, via `@/lib/auth/middleware`). Empty everywhere except the
// preview after a popup sign-in, so the cookie path is untouched elsewhere.
const BEARER_KEY = "grok-auth.bearer-token";

/** The stored preview bearer token, or null. */
export function getBearerToken(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.sessionStorage.getItem(BEARER_KEY);
  } catch {
    return null;
  }
}

function setBearerToken(token: string | null): void {
  if (typeof window === "undefined") return;
  try {
    if (token) window.sessionStorage.setItem(BEARER_KEY, token);
    else window.sessionStorage.removeItem(BEARER_KEY);
  } catch {
    /* storage unavailable — ignore */
  }
}

/**
 * The sandbox live preview runs this app inside an iframe on a `*.grok-sandbox.com`
 * host. Sign-out timing differs there (the bearer token is local). Google
 * sign-in itself is a full-page redirect, same as on the class site.
 */
function inLivePreview(): boolean {
  return (
    typeof window !== "undefined" &&
    window.location.hostname.endsWith(".grok-sandbox.com")
  );
}

/**
 * Start Google or X sign-in. Full-page redirect to that provider.
 * The server only offers a provider when both of its env vars are set.
 *
 * Clears any existing local session FIRST so switching accounts actually
 * switches identity. Do not use this to link an account the student is
 * already signed into — that would sign them out first.
 */
const SOCIAL_PROVIDER_IDS = new Set<string>([GOOGLE_PROVIDER_ID, X_PROVIDER_ID]);

export async function signIn(
  providerId: string,
  opts: { callbackURL?: string; errorCallbackURL?: string } = {},
): Promise<void> {
  if (!SOCIAL_PROVIDER_IDS.has(providerId)) {
    throw new Error("That sign-in is not offered.");
  }
  const callbackURL = opts.callbackURL ?? "/";
  const errorCallbackURL = opts.errorCallbackURL ?? "/login";

  // Bounded because a request that never settles would leave the button
  // hanging — but bounded PER ENVIRONMENT: only the server can end a deployed
  // session, so cutting it short at the preview's 1.5s would start Google
  // with the old session still live.
  await runPreSignInSignOut({
    livePreview: inLivePreview(),
    hasBearer: Boolean(getBearerToken()),
    requestSignOut: () => authClient.signOut(),
    clearToken: () => setBearerToken(null),
  });

  const { data, error } = await authClient.signIn.social({
    provider: providerId as "google" | "twitter",
    callbackURL,
    errorCallbackURL,
    disableRedirect: true,
  });
  if (error) throw new Error(error.message ?? "Sign-in failed");
  if (data?.url) window.location.href = data.url;
}

/**
 * Sign out of THIS app's local session, clear the preview token, then redirect.
 *
 * Use this, never `authClient.signOut()` — see the note on `authClient`.
 * Sequencing lives in `scripts/sign-out-plan.mjs` so it can be unit-tested.
 *
 * **Rejects when deployed if the server never confirms.** There the session is
 * an HttpOnly cookie only the server can clear, so redirecting anyway would
 * report a sign-out that did not happen. `<UserButton />` handles that for you;
 * a hand-rolled control must catch it and let the visitor retry. In the live
 * preview the local clear is sufficient, so it always resolves.
 */
export async function signOut(redirectTo = "/"): Promise<void> {
  const state = useStudy.getState();
  if (state.ownerId) {
    await Promise.race([
      saveProgress({ data: snapshotOf(state) }).catch(() => {}),
      new Promise((resolve) => window.setTimeout(resolve, 8000)),
    ]);
  }
  await runSignOut({
    livePreview: inLivePreview(),
    hasBearer: Boolean(getBearerToken()),
    // Better Auth resolves with `{ error }` instead of rejecting, so surface a
    // failed response as a rejection for the sequence to act on.
    requestSignOut: async () => {
      const { error } = await authClient.signOut();
      if (error) throw new Error(error.message ?? "Sign-out failed");
    },
    clearToken: () => setBearerToken(null),
    redirect: () => {
      window.location.href = redirectTo;
    },
  });
}
