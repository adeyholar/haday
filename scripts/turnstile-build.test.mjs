import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { createJiti } from "jiti";

const root = new URL("..", import.meta.url);
const jiti = createJiti(import.meta.url, {
  alias: { "@": new URL("../src", import.meta.url).pathname },
});
const { signupBlockedMissingTurnstile, SIGNUP_UNAVAILABLE_MESSAGE } = await jiti.import(
  new URL("../src/lib/turnstile-site.ts", import.meta.url).pathname,
);

function read(rel) {
  return readFileSync(new URL(rel, root), "utf8");
}

test("the Azure image build passes the public Turnstile site key", () => {
  const workflow = read(".github/workflows/main_haday.yml");
  const buildAt = workflow.indexOf("docker/build-push-action");
  assert.ok(buildAt > 0, "docker build step missing");
  const guardAt = workflow.indexOf("VITE_TURNSTILE_SITE_KEY is empty");
  assert.ok(guardAt > 0 && guardAt < buildAt, "an empty site key must fail the job before the image is built");
  const buildArgsAt = workflow.indexOf("build-args:", buildAt);
  assert.ok(buildArgsAt > buildAt);
  const buildArgs = workflow.slice(buildArgsAt, workflow.indexOf("\n\n", buildArgsAt));
  assert.match(buildArgs, /^[ \t]*VITE_TURNSTILE_SITE_KEY=\$\{\{\s*vars\.VITE_TURNSTILE_SITE_KEY\s*\}\}\s*$/m);
  assert.match(buildArgs, /VITE_TRANSLATION_LAB=true/);
  assert.doesNotMatch(buildArgs, /secrets\.VITE_TURNSTILE_SITE_KEY/);
  assert.doesNotMatch(workflow, /secrets\.TURNSTILE_SECRET_KEY/);
});

test("sign-up stays closed when auth is on, Turnstile is required, and the site key is missing", () => {
  assert.equal(
    signupBlockedMissingTurnstile({ authEnabled: true, turnstileRequired: true, siteKey: "" }),
    true,
  );
  assert.equal(
    signupBlockedMissingTurnstile({ authEnabled: true, turnstileRequired: true, siteKey: "   " }),
    true,
  );
  assert.equal(
    signupBlockedMissingTurnstile({ authEnabled: true, turnstileRequired: true, siteKey: "0xpublic" }),
    false,
  );
  assert.equal(
    signupBlockedMissingTurnstile({ authEnabled: true, turnstileRequired: false, siteKey: "" }),
    false,
  );
  assert.equal(
    signupBlockedMissingTurnstile({ authEnabled: false, turnstileRequired: true, siteKey: "" }),
    false,
  );
  assert.equal(SIGNUP_UNAVAILABLE_MESSAGE, "Sign-up is temporarily unavailable. Please try again later.");

  const login = read("src/routes/login.tsx");
  assert.match(login, /signupBlockedMissingTurnstile/);
  assert.match(login, /SIGNUP_UNAVAILABLE_MESSAGE/);
  assert.match(login, /role="alert"/);

  const status = read("src/lib/auth/google-status.ts");
  assert.match(status, /turnstileRequired:\s*turnstileSecret\(\)\s*!==\s*""/);
  assert.doesNotMatch(status, /TURNSTILE_SECRET_KEY/);
});

test("the Azure image build passes every ARG the Dockerfile declares", () => {
  const dockerfile = read("Dockerfile");
  const workflow = read(".github/workflows/main_haday.yml");
  const buildAt = workflow.indexOf("docker/build-push-action");
  const argsAt = workflow.indexOf("build-args:", buildAt);
  const block = workflow.slice(argsAt, workflow.indexOf("\n\n", argsAt));
  const passed = new Set([...block.matchAll(/^\s*([A-Z0-9_]+)=/gm)].map((m) => m[1]));
  const declared = [...dockerfile.matchAll(/^ARG\s+([A-Z0-9_]+)/gm)].map((m) => m[1]);
  assert.ok(declared.length > 0, "no ARG found in the Dockerfile");
  for (const name of declared) {
    assert.ok(passed.has(name), `${name} is declared in the Dockerfile but main_haday.yml does not pass it`);
  }
});
