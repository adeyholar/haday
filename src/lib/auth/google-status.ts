import { createServerFn } from "@tanstack/react-start";
import { turnstileSecret } from "./signup-guard";
import { googleSignInConfigured, xSignInConfigured } from "./server";

/** Login reads this so a social button exists only when that provider's env vars are set. */
export const getSocialSignInOffered = createServerFn({ method: "GET" }).handler(async () => {
  return {
    google: googleSignInConfigured,
    x: xSignInConfigured,
    turnstileRequired: turnstileSecret() !== "",
  };
});
