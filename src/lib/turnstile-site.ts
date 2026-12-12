/** Public site key, baked in at build time. Empty means the widget stays off. */
export function turnstileSiteKey(): string {
  const value = import.meta.env.VITE_TURNSTILE_SITE_KEY;
  return typeof value === "string" ? value.trim() : "";
}

export const SIGNUP_UNAVAILABLE_MESSAGE = "Sign-up is temporarily unavailable. Please try again later.";

/**
 * Email sign-up must not look ready when accounts are on, the server will
 * refuse a missing Turnstile token, and this build has no public site key.
 * An empty site key with the server check off is the local setup, and sign-up stays open.
 */
export function signupBlockedMissingTurnstile(input: {
  authEnabled: boolean;
  turnstileRequired: boolean;
  siteKey: string;
}): boolean {
  return input.authEnabled && input.turnstileRequired && input.siteKey.trim() === "";
}
