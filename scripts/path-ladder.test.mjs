import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { createJiti } from "jiti";

const jiti = createJiti(import.meta.url, { alias: { "@": new URL("../src", import.meta.url).pathname } });
const { blockedDestination, claimPathIntent, clearPathIntent, homeForAccount, levelOpen, noteServerTerm, ownerDoorBlock, pathForHeard, pronounSittingPath, publishTerm, readPathIntent, readTerm, secondTermBlock, shouldShowPathChooser, signInLanding, stashPathIntent, termForAccount, termRevisionNow } = await jiti.import(new URL("../src/lib/path.ts", import.meta.url).pathname);

test("every Scripture Path level is open", () => {
  assert.equal(levelOpen("A", null, false), true);
  assert.equal(levelOpen("B", null, false), true);
  assert.equal(levelOpen("C", "A", false), true);
  assert.equal(levelOpen("lab", null, false), true);
  assert.equal(levelOpen("lab", "D", false), true);
  assert.equal(levelOpen("lab", "E", false), true);
});

test("a student cannot walk into the other door", () => {
  assert.equal(blockedDestination("/bbh", { path: "iibs", admin: false }), "/");
  assert.equal(blockedDestination("/iibs/B", { path: "bbh", admin: false }), "/");
  assert.equal(blockedDestination("/iibs/A", { path: "iibs", admin: false }), null);
  assert.equal(blockedDestination("/game", { path: "iibs", admin: true }), null);
  assert.equal(blockedDestination("/bbh", { path: null, admin: false }), "/");
  assert.equal(blockedDestination("/", { path: null, admin: false }), null);
  for (const page of ["/about", "/blogs", "/blogs/aleph", "/learning-hebrabbai", "/learning-hebrabbai/two-paths", "/teachings", "/teachings/aleph", "/legal", "/credits", "/how-to-memorize-biblical-hebrew-vocabulary"]) {
    assert.equal(blockedDestination(page, { path: "iibs", admin: false }), null);
    assert.equal(blockedDestination(page, { path: "bbh", admin: false }), null);
    assert.equal(blockedDestination(page, { path: null, admin: false }), null);
    assert.equal(ownerDoorBlock(page, "bbh"), null);
    assert.equal(ownerDoorBlock(page, "iibs"), null);
    assert.equal(secondTermBlock(page, 2), null);
    assert.equal(secondTermBlock(page, 2, true), null);
  }
});

test("the owner must come back to the doors before switching", () => {
  assert.equal(ownerDoorBlock("/iibs", "bbh"), "/");
  assert.equal(ownerDoorBlock("/bbh", "iibs"), "/");
  assert.equal(ownerDoorBlock("/game", "iibs"), "/");
  assert.equal(ownerDoorBlock("/iibs/A", "iibs"), null);
  assert.equal(ownerDoorBlock("/iibs/drill", "iibs"), null);
  assert.equal(ownerDoorBlock("/drill", "iibs"), "/");
  assert.equal(ownerDoorBlock("/drill", "iibs", { set: "pronouns" }), null);
  assert.equal(ownerDoorBlock("/quiz", "iibs", "?set=pronouns"), null);
  assert.equal(blockedDestination("/quiz", { path: "iibs", admin: false }, { set: "pronouns" }), null);
  assert.equal(blockedDestination("/quiz", { path: "iibs", admin: false }), "/");
  assert.equal(blockedDestination("/drill", { path: "bbh", admin: false }, { set: "pronouns" }), null);
  assert.equal(secondTermBlock("/quiz", 1, true, { set: "pronouns" }), null);
  assert.equal(pronounSittingPath("/game", { set: "pronouns" }), false);
  assert.equal(ownerDoorBlock("/bbh", "bbh"), null);
  assert.equal(ownerDoorBlock("/game", null), "/");
  assert.equal(ownerDoorBlock("/", "bbh"), null);
});

test("heard source never places the course", () => {
  assert.equal(pathForHeard("college", ""), null);
  assert.equal(pathForHeard("college", "iibs"), null);
  assert.equal(pathForHeard("iibs", ""), null);
  assert.equal(pathForHeard("iibs", "bbh"), null);
  assert.equal(pathForHeard("other", ""), null);
  assert.equal(pathForHeard("other", "bbh"), null);
  assert.equal(pathForHeard("other", "iibs"), null);
  assert.equal(pathForHeard("", "bbh"), null);
});

test("a signed-in student opens their study from home", () => {
  assert.equal(homeForAccount({ path: "bbh", admin: false }), "/bbh");
  assert.equal(homeForAccount({ path: "iibs", admin: false }), "/iibs");
  assert.equal(homeForAccount({ path: null, admin: false }), null);
  assert.equal(homeForAccount({ path: "bbh", admin: true }), null);
  assert.equal(homeForAccount({ path: "iibs", admin: true }), null);
  assert.equal(signInLanding({ path: null, admin: false }), "/");
  assert.equal(signInLanding({ path: "bbh", admin: false }), "/bbh");
  assert.equal(signInLanding({ path: "iibs", admin: false }), "/iibs");
  assert.equal(shouldShowPathChooser({ signedIn: true, resolved: true, admin: false, path: null }), false);
  assert.equal(shouldShowPathChooser({ signedIn: true, resolved: false, admin: false, path: "bbh" }), false);
  assert.equal(shouldShowPathChooser({ signedIn: true, resolved: true, admin: false, path: "iibs" }), false);
  assert.equal(shouldShowPathChooser({ signedIn: true, resolved: true, admin: true, path: "bbh" }), true);
  assert.equal(shouldShowPathChooser({ signedIn: false, resolved: false, admin: false, path: null }), true);
  const shell = readFileSync(new URL("../src/components/signed-in-shell.tsx", import.meta.url).pathname, "utf8");
  assert.equal(shell.includes('pathname === "/" && studentHome'), false);
  const doors = readFileSync(new URL("../src/routes/index.tsx", import.meta.url).pathname, "utf8");
  assert.match(doors, /shouldShowPathChooser/);
  assert.match(doors, /Continue to your study/);
  assert.doesNotMatch(doors, /claimPathIntent\(\)/);
  assert.match(doors, /clearPathIntent\(\)/);
  assert.match(doors, /if \(next\.path\)/);
  const learner = readFileSync(new URL("../src/lib/learner-path.ts", import.meta.url).pathname, "utf8");
  assert.match(learner, /saveOnboarding/);
  const onboarding = readFileSync(new URL("../src/lib/onboarding.ts", import.meta.url).pathname, "utf8");
  assert.match(onboarding, /This account already has a study path/);
});

test("a remembered path is used once, then dropped", () => {
  const session = new Map();
  const local = new Map();
  const box = (store) => ({
    getItem: (key) => (store.has(key) ? store.get(key) : null),
    setItem: (key, value) => store.set(key, String(value)),
    removeItem: (key) => store.delete(key),
  });
  const previous = globalThis.window;
  globalThis.window = { sessionStorage: box(session), localStorage: box(local) };
  try {
    stashPathIntent("bbh");
    assert.equal(session.get("haday-path-intent"), "bbh");
    assert.equal(local.has("haday-path-intent"), false);
    assert.equal(readPathIntent(), "bbh");
    assert.equal(claimPathIntent(), "bbh");
    assert.equal(readPathIntent(), null);
    assert.equal(session.has("haday-path-intent"), false);

    local.set("haday-path-intent", "iibs");
    assert.equal(readPathIntent(), "iibs");
    clearPathIntent();
    assert.equal(local.has("haday-path-intent"), false);
    assert.equal(readPathIntent(), null);
    assert.equal(claimPathIntent(), null);
  } finally {
    if (previous === undefined) delete globalThis.window;
    else globalThis.window = previous;
  }
});

test("each semester is its own room, and the hall is not a room", () => {
  assert.equal(termForAccount({ term: 2 }), 2);
  assert.equal(termForAccount({ term: 1 }), 1);
  assert.equal(secondTermBlock("/drill", 1), null);
  assert.equal(secondTermBlock("/drill", 1, true), "/bbh");
  assert.equal(secondTermBlock("/drill", 2), null);
  assert.equal(secondTermBlock("/quiz", 2), null);
  assert.equal(secondTermBlock("/study/term2/20", 2), null);
  assert.equal(secondTermBlock("/game", 2), "/bbh");
  assert.equal(secondTermBlock("/listen", 2), "/bbh");
  assert.equal(secondTermBlock("/keep", 2), "/bbh");
  assert.equal(secondTermBlock("/study", 2), "/bbh");
  assert.equal(secondTermBlock("/drill", 2, true), "/bbh");
  assert.equal(secondTermBlock("/bbh", 2, true), null);
  assert.equal(secondTermBlock("/ask", 2), null);
  const seen = termRevisionNow();
  publishTerm(2);
  assert.equal(noteServerTerm(1, seen), 2);
  publishTerm(1);
  const home = readFileSync(new URL("../src/routes/bbh.tsx", import.meta.url).pathname, "utf8");
  assert.match(home, /SemesterHall/);
  const doors = readFileSync(new URL("../src/routes/index.tsx", import.meta.url).pathname, "utf8");
  assert.match(doors, /markTermHall/);
});
