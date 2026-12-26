import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { copyFileSync, existsSync, readFileSync } from "node:fs";
import { createServer } from "node:net";
import { dirname, join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { brotliDecompressSync, gunzipSync } from "node:zlib";
import { createJiti } from "jiti";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const TOKEN = "5b5c97fa9a4f454a8d0b8ab28e0d4600";
const BEACON_SRC = "https://static.cloudflareinsights.com/beacon.min.js";
const jiti = createJiti(import.meta.url, { alias: { "@": join(root, "src") } });

function read(path) {
  return readFileSync(join(root, path), "utf8");
}

function beaconTags(html) {
  return [...html.matchAll(/<script\b[^>]*cloudflareinsights\.com\/beacon\.min\.js[^>]*>/gi)].map((match) => match[0]);
}

async function decodeBody(response) {
  const encoding = response.headers.get("content-encoding") ?? "";
  const bytes = Buffer.from(await response.arrayBuffer());
  const text = bytes.toString("utf8");
  if (text.includes("<html") || text.includes("<!DOCTYPE") || text.includes("<!doctype")) return text;
  if (encoding === "gzip") return gunzipSync(bytes).toString("utf8");
  if (encoding === "br") return brotliDecompressSync(bytes).toString("utf8");
  return text;
}

function freePort() {
  return new Promise((resolve, reject) => {
    const server = createServer();
    server.listen(0, "127.0.0.1", () => {
      const address = server.address();
      const port = typeof address === "object" && address ? address.port : 0;
      server.close((err) => (err ? reject(err) : resolve(port)));
    });
    server.on("error", reject);
  });
}

async function waitFor(url) {
  const start = Date.now();
  while (Date.now() - start < 30_000) {
    try {
      const res = await fetch(url);
      if (res.ok || res.status === 404) return;
    } catch {
      // Server is still booting.
    }
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
  throw new Error(`timed out waiting for ${url}`);
}

test("the Cloudflare beacon lives once in the root document and only in production", () => {
  const rootDoc = read("src/routes/__root.tsx");
  assert.match(rootDoc, /import\.meta\.env\.PROD/);
  assert.equal(rootDoc.split(BEACON_SRC).length - 1, 1);
  assert.equal(rootDoc.split(TOKEN).length - 1, 1);
  assert.match(rootDoc, /data-cf-beacon/);
  assert.equal(read("src/components/visitor-beacon.tsx").includes("cloudflareinsights"), false);
  assert.equal(read("src/components/app-shell.tsx").includes("cloudflareinsights"), false);
  assert.equal(read("src/components/signed-in-shell.tsx").includes("cloudflareinsights"), false);
});

test("the existing visitor beacon still records first-party visits", () => {
  const src = read("src/components/visitor-beacon.tsx");
  assert.match(src, /haday-visitor-id/);
  assert.match(src, /pingVisit/);
  assert.match(src, /localStorage/);
  assert.match(read("src/components/app-shell.tsx"), /VisitorBeacon/);
  assert.match(read("src/components/signed-in-shell.tsx"), /VisitorBeacon/);
});

test("the privacy page names Cloudflare Web Analytics in one sentence", () => {
  const legal = read("src/routes/legal.tsx");
  const sentence =
    "We use Cloudflare Web Analytics, a privacy-friendly service that counts visits without cookies or tracking you across sites.";
  assert.equal(legal.split(sentence).length - 1, 1);
  assert.match(legal, /We do not sell your information/);
});

test("security headers middleware allows the Cloudflare Insights hosts and nothing else new", async () => {
  const security = await jiti.import(join(root, "server/middleware/00.security-headers.ts"));
  const policy = security.CSP_POLICY;
  assert.match(policy, /script-src [^;]*https:\/\/static\.cloudflareinsights\.com/);
  assert.match(policy, /connect-src [^;]*https:\/\/cloudflareinsights\.com/);
  assert.equal(policy.includes("https://static.cloudflareinsights.com"), true);
  assert.equal((policy.match(/cloudflareinsights\.com/g) ?? []).length, 2);

  const handler = security.default;
  const result = await handler(
    {
      url: new URL("https://hebrewmentor.haday.app/"),
      req: { method: "GET", headers: new Headers({ host: "hebrewmentor.haday.app" }) },
    },
    () => new Response("<html></html>", { headers: { "content-type": "text/html; charset=utf-8" } }),
  );
  const reportOnly = result.headers.get("Content-Security-Policy-Report-Only") ?? "";
  assert.match(reportOnly, /script-src [^;]*https:\/\/static\.cloudflareinsights\.com/);
  assert.match(reportOnly, /connect-src [^;]*https:\/\/cloudflareinsights\.com/);
  assert.equal(result.headers.get("Content-Security-Policy"), "frame-ancestors 'none'");
});

test("a production build serves the beacon script exactly once", async (t) => {
  const output = join(root, ".output/server/index.mjs");
  if (!existsSync(output)) {
    t.skip("production output is missing; run npm run build first");
    return;
  }

  for (const file of ["pglite.data", "pglite.wasm", "initdb.wasm"]) {
    const from = join(root, "node_modules/@electric-sql/pglite/dist", file);
    const to = join(root, ".output/server", file);
    if (existsSync(from) && !existsSync(to)) copyFileSync(from, to);
  }

  const port = await freePort();
  const base = `http://127.0.0.1:${port}`;
  const child = spawn("node", [".output/server/index.mjs"], {
    cwd: root,
    env: {
      ...process.env,
      HOST: "127.0.0.1",
      PORT: String(port),
      HADAY_MAIL_DISABLED: "1",
    },
    stdio: ["ignore", "pipe", "pipe"],
  });
  let boot = "";
  child.stdout.on("data", (chunk) => {
    boot += chunk;
  });
  child.stderr.on("data", (chunk) => {
    boot += chunk;
  });

  try {
    await waitFor(`${base}/api/health`);
    for (const path of ["/", "/blogs/emmanuel-god-with-us"]) {
      const response = await fetch(`${base}${path}`, {
        headers: {
          accept: "text/html",
          "accept-encoding": "identity",
          host: "hebrewmentor.haday.app",
        },
      });
      assert.equal(response.status, 200, `${path} status`);
      const html = await decodeBody(response);
      const tags = beaconTags(html);
      assert.equal(tags.length, 1, `${path} beacon count`);
      assert.match(tags[0], /defer/);
      assert.match(tags[0], new RegExp(TOKEN));
      const reportOnly = response.headers.get("content-security-policy-report-only") ?? "";
      assert.match(reportOnly, /https:\/\/static\.cloudflareinsights\.com/);
      assert.match(reportOnly, /https:\/\/cloudflareinsights\.com/);
    }
  } catch (err) {
    throw new Error(`${err instanceof Error ? err.message : err}\n${boot.slice(-2000)}`);
  } finally {
    child.kill("SIGTERM");
  }
});
