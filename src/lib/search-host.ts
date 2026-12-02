import { isProductionSearchHost, robotsNoindex } from "@/lib/seo";

export { isProductionSearchHost };

export const PRODUCTION_ROBOTS = `User-agent: *
Allow: /
Disallow: /admin
Disallow: /api/

Sitemap: https://hebrewmentor.haday.app/sitemap.xml
`;

export const PREVIEW_ROBOTS = `User-agent: *
Disallow: /
`;

export const EMPTY_SITEMAP = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
</urlset>
`;

export function robotsBody(host: string): string {
  return isProductionSearchHost(host) ? PRODUCTION_ROBOTS : PREVIEW_ROBOTS;
}

/** Preview HTML must not carry schema, and must say noindex in the document as well as the header. */
export function previewHtml(html: string): string {
  const stripped = html.replace(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>[\s\S]*?<\/script>/gi, "");
  if (/<meta\b[^>]*name=["']robots["'][^>]*noindex/i.test(stripped)) return stripped;
  return stripped.replace(/<head([^>]*)>/i, `<head$1><meta name="robots" content="noindex, nofollow">`);
}

export function shouldNoindex(host: string, pathname: string): boolean {
  return robotsNoindex(host, pathname);
}
