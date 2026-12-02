import { createServerFn } from "@tanstack/react-start";
import { isProductionSearchHost } from "@/lib/seo";

export const loadSearchIndexable = createServerFn({ method: "GET" }).handler(async () => {
  try {
    const { getRequest } = await import("@tanstack/react-start/server");
    const request = getRequest();
    const host = request?.headers.get("x-forwarded-host") || request?.headers.get("host") || "";
    return isProductionSearchHost(host);
  } catch {
    return false;
  }
});
