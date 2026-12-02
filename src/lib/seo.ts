import { CLASS_SITE, CLASS_SITE_HOST, PREVIOUS_CLASS_HOST, isRetiredVercelHost } from "@/lib/class-site";
import { allPublicPages } from "@/lib/site-pages";

export const SEO_TITLE = "Read the Hebrew Bible in its own words | HaDay HebRabbAi Mentor";

export const SEO_DESCRIPTION =
  "Start with one letter, one word, one verse. When you're ready, choose the Grammar Path or the Scripture Path.";

export const SITE_OG_IMAGE = `${CLASS_SITE}/og.jpg`;

export function requestPath(pathname: string): string {
  const bare = (pathname.split("?")[0] ?? "/").split("#")[0] ?? "/";
  if (bare.length > 1 && bare.endsWith("/")) return bare.slice(0, -1);
  return bare || "/";
}

const INDEX_EXTRAS = new Set([
  "/about",
  "/blogs",
  "/blogs/rss.xml",
  "/learning-hebrabbai",
  "/learning-hebrabbai/rss.xml",
  "/robots.txt",
  "/sitemap.xml",
  "/llms.txt",
  "/ads.txt",
]);

/** Pages a search engine may index. Sign-in, reset, admin, and the study stay out. */
export function isIndexablePath(pathname: string): boolean {
  const path = requestPath(pathname);
  if (allPublicPages().some((page) => page.path === path)) return true;
  if (INDEX_EXTRAS.has(path)) return true;
  return path.startsWith("/blogs/") || path.startsWith("/learning-hebrabbai/");
}

export function isPublicReadingPath(pathname: string): boolean {
  const path = requestPath(pathname);
  return (
    path === "/about" ||
    path === "/legal" ||
    path === "/credits" ||
    path === "/how-to-memorize-biblical-hebrew-vocabulary" ||
    path === "/words" ||
    path.startsWith("/words/") ||
    path === "/verses" ||
    path.startsWith("/verses/") ||
    path === "/free" ||
    path.startsWith("/free/") ||
    path === "/blogs" ||
    path.startsWith("/blogs/") ||
    path === "/learning-hebrabbai" ||
    path.startsWith("/learning-hebrabbai/") ||
    path === "/teachings" ||
    path.startsWith("/teachings/")
  );
}

export function canonicalUrl(pathname: string): string {
  const path = requestPath(pathname);
  return path === "/" ? `${CLASS_SITE}/` : `${CLASS_SITE}${path}`;
}

export function hostName(raw: string | null | undefined): string {
  return (raw ?? "").split(",")[0]?.trim().toLowerCase().split(":")[0] ?? "";
}

/** Search files and schema are for the class host only. Every other host is a preview. */
export function isProductionSearchHost(host: string): boolean {
  return hostName(host) === CLASS_SITE_HOST;
}

export function shouldRedirectAzure(host: string, pathname: string, method: string): boolean {
  const verb = method.toUpperCase();
  if (verb !== "GET" && verb !== "HEAD") return false;
  if (!hostName(host).endsWith(".azurewebsites.net")) return false;
  return requestPath(pathname) !== "/api/health";
}

/** Old class host. 301 for a page, 308 for a form, never the health check. */
export function retiredHostRedirect(host: string, pathname: string, method: string): 301 | 308 | null {
  if (hostName(host) !== PREVIOUS_CLASS_HOST) return null;
  if (requestPath(pathname) === "/api/health") return null;
  const verb = method.toUpperCase();
  if (verb === "GET" || verb === "HEAD") return 301;
  return 308;
}

/** noindex off the class host, and on the class host for sign-in, the study, and the result card. */
export function robotsNoindex(host: string, pathname: string): boolean {
  if (!isProductionSearchHost(host)) return true;
  if (isRetiredVercelHost(hostName(host))) return true;
  if (requestPath(pathname) === "/free/card") return true;
  if (isPublicReadingPath(pathname)) return false;
  return !isIndexablePath(pathname);
}

export const SITE_NAME = "HaDay HebRabbAi Mentor";

export function shareMeta(
  title: string,
  description: string,
  path: string,
  opts?: { type?: "website" | "article"; image?: string },
) {
  const url = canonicalUrl(path);
  const image = opts?.image ?? SITE_OG_IMAGE;
  return [
    { title },
    { name: "description", content: description },
    { property: "og:title", content: title },
    { property: "og:description", content: description },
    { property: "og:url", content: url },
    { property: "og:type", content: opts?.type ?? "website" },
    { property: "og:site_name", content: SITE_NAME },
    { property: "og:image", content: image },
    { property: "og:image:alt", content: title },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:title", content: title },
    { name: "twitter:description", content: description },
    { name: "twitter:image", content: image },
  ];
}

export const SITE_JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      name: "HaDay HebRabbAi Mentor",
      url: `${CLASS_SITE}/`,
      description: SEO_DESCRIPTION,
    },
    {
      "@type": "WebApplication",
      name: "HaDay HebRabbAi Mentor",
      url: `${CLASS_SITE}/`,
      applicationCategory: "EducationalApplication",
      operatingSystem: "Web",
      description: SEO_DESCRIPTION,
    },
  ],
} as const;
