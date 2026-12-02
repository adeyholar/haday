/** Public site key, baked in at build time. Empty means the widget stays off. */
export function turnstileSiteKey(): string {
  const value = import.meta.env.VITE_TURNSTILE_SITE_KEY;
  return typeof value === "string" ? value.trim() : "";
}
