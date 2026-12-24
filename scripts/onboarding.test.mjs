import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, test } from "node:test";
import { createJiti } from "jiti";
import { PGlite } from "@electric-sql/pglite";

const root = new URL("..", import.meta.url);
const jiti = createJiti(import.meta.url, { alias: { "@": new URL("../src", import.meta.url).pathname } });
const pathMod = await jiti.import(new URL("../src/lib/path.ts", import.meta.url).pathname);
const names = await jiti.import(new URL("../src/lib/path-names.ts", import.meta.url).pathname);
const onboarding = await jiti.import(new URL("../src/lib/onboarding.ts", import.meta.url).pathname);

function read(rel) {
  return readFileSync(new URL(rel, root), "utf8");
}

function asSql(pg) {
  const sql = async (strings, ...values) => {
    let text = strings[0];
    for (let i = 0; i < values.length; i += 1) text += `$${i + 1}${strings[i + 1]}`;
    const result = await pg.query(text, values);
    return result.rows;
  };
  sql.query = async (text, params = []) => {
    const result = await pg.query(text, params);
    return result.rows;
  };
  return sql;
}

async function bootPathTable() {
  const pg = new PGlite();
  await pg.waitReady;
  await pg.exec(read("migrations/0012_path.sql"));
  await pg.exec(`alter table learner_path add column if not exists term text not null default '1'`);
  await pg.exec(read("migrations/0018_onboarding.sql"));
  return { pg, sql: asSql(pg) };
}

describe("onboarding questions stay separate from the study path", () => {
  test("heard-source labels do not name a study path", () => {
    assert.equal(names.HEARD_PROMPT, "How did you hear about HaDay?");
    assert.deepEqual(
      onboarding.HEARD_CHOICES.map((choice) => [choice.id, choice.label]),
      [
        ["college", "College or school"],
        ["iibs", "Online Bible school"],
        ["other", "Internet or a friend"],
      ],
    );
    for (const choice of onboarding.HEARD_CHOICES) {
      assert.doesNotMatch(choice.label, /Grammar Path|Scripture Path|bbh|iibs/i);
      assert.equal(choice.note, undefined);
    }
    assert.equal(pathMod.pathForHeard("college", ""), null);
    assert.equal(pathMod.pathForHeard("iibs", "bbh"), null);
    assert.equal(pathMod.pathForHeard("other", "iibs"), null);
  });

  test("academic study always opens the Grammar Path", () => {
    assert.equal(onboarding.pathForStudyPurpose("academic", ""), "bbh");
    assert.equal(onboarding.pathForStudyPurpose("academic", "iibs"), "bbh");
    assert.equal(onboarding.pathForStudyPurpose("personal_or_non_academic", ""), null);
    assert.equal(onboarding.pathForStudyPurpose("personal_or_non_academic", "bbh"), "bbh");
    assert.equal(onboarding.pathForStudyPurpose("personal_or_non_academic", "iibs"), "iibs");
  });

  test("the pop-up is only for a signed-in student with no path", () => {
    assert.equal(
      onboarding.shouldShowOnboarding({ signedIn: true, resolved: true, admin: false, path: null }),
      true,
    );
    assert.equal(
      onboarding.shouldShowOnboarding({ signedIn: true, resolved: true, admin: false, path: "bbh" }),
      false,
    );
    assert.equal(
      onboarding.shouldShowOnboarding({ signedIn: true, resolved: true, admin: true, path: null }),
      false,
    );
    assert.equal(
      onboarding.shouldShowOnboarding({ signedIn: false, resolved: true, admin: false, path: null }),
      false,
    );
    assert.equal(
      onboarding.shouldShowOnboarding({ signedIn: true, resolved: false, admin: false, path: null }),
      false,
    );
  });
});

describe("onboarding input is validated on the server", () => {
  test("a complete academic choice is accepted", () => {
    const parsed = onboarding.parseOnboardingChoice({
      path: "bbh",
      heard_source: "college",
      study_purpose: "academic",
    });
    assert.deepEqual(parsed, {
      ok: true,
      path: "bbh",
      heard_source: "college",
      study_purpose: "academic",
    });
  });

  test("personal study may open either path", () => {
    assert.equal(
      onboarding.parseOnboardingChoice({
        path: "iibs",
        heard_source: "other",
        study_purpose: "personal_or_non_academic",
      }).ok,
      true,
    );
    assert.equal(
      onboarding.parseOnboardingChoice({
        path: "bbh",
        heard_source: "iibs",
        study_purpose: "personal_or_non_academic",
      }).ok,
      true,
    );
  });

  test("missing or invalid heard_source is rejected", () => {
    assert.equal(onboarding.parseOnboardingChoice({ path: "bbh", study_purpose: "academic" }).ok, false);
    assert.equal(
      onboarding.parseOnboardingChoice({ path: "bbh", heard_source: "", study_purpose: "academic" }).ok,
      false,
    );
    assert.equal(
      onboarding.parseOnboardingChoice({ path: "bbh", heard_source: "friend", study_purpose: "academic" }).ok,
      false,
    );
  });

  test("missing or invalid study_purpose is rejected", () => {
    assert.equal(onboarding.parseOnboardingChoice({ path: "bbh", heard_source: "college" }).ok, false);
    assert.equal(
      onboarding.parseOnboardingChoice({ path: "bbh", heard_source: "college", study_purpose: "" }).ok,
      false,
    );
    assert.equal(
      onboarding.parseOnboardingChoice({
        path: "bbh",
        heard_source: "college",
        study_purpose: "hobby",
      }).ok,
      false,
    );
  });

  test("academic study cannot save the Scripture Path", () => {
    const parsed = onboarding.parseOnboardingChoice({
      path: "iibs",
      heard_source: "college",
      study_purpose: "academic",
    });
    assert.equal(parsed.ok, false);
  });

  test("a signed-out caller is rejected", async () => {
    const { sql } = await bootPathTable();
    const result = await onboarding.saveOnboarding(sql, null, {
      path: "bbh",
      heard_source: "college",
      study_purpose: "academic",
    });
    assert.equal(result.ok, false);
    assert.match(result.error, /sign in/i);
  });
});

describe("onboarding is saved once", () => {
  test("a new account stores path, heard_source, and study_purpose", async () => {
    const { pg, sql } = await bootPathTable();
    const result = await onboarding.saveOnboarding(sql, "user-new", {
      path: "bbh",
      heard_source: "college",
      study_purpose: "academic",
    });
    assert.deepEqual(result, { ok: true, path: "bbh" });
    const rows = await pg.query(
      `select path, heard_source, study_purpose from learner_path where user_id = $1`,
      ["user-new"],
    );
    assert.deepEqual(rows.rows[0], {
      path: "bbh",
      heard_source: "college",
      study_purpose: "academic",
    });
  });

  test("personal study can save the Scripture Path", async () => {
    const { pg, sql } = await bootPathTable();
    const result = await onboarding.saveOnboarding(sql, "user-personal", {
      path: "iibs",
      heard_source: "other",
      study_purpose: "personal_or_non_academic",
    });
    assert.deepEqual(result, { ok: true, path: "iibs" });
    const rows = await pg.query(`select path from learner_path where user_id = $1`, ["user-personal"]);
    assert.equal(rows.rows[0].path, "iibs");
  });

  test("an already-placed path is not overwritten", async () => {
    const { pg, sql } = await bootPathTable();
    await pg.query(`insert into learner_path (user_id, path) values ($1, $2)`, ["user-placed", "bbh"]);
    const result = await onboarding.saveOnboarding(sql, "user-placed", {
      path: "iibs",
      heard_source: "other",
      study_purpose: "personal_or_non_academic",
    });
    assert.equal(result.ok, false);
    assert.match(result.error, /already/i);
    const rows = await pg.query(`select path, heard_source from learner_path where user_id = $1`, ["user-placed"]);
    assert.equal(rows.rows[0].path, "bbh");
    assert.equal(rows.rows[0].heard_source, null);
  });

  test("two saves at the same moment keep the first path and return a friendly refusal", async () => {
    const { pg, sql } = await bootPathTable();
    const first = {
      path: "bbh",
      heard_source: "college",
      study_purpose: "academic",
    };
    const second = {
      path: "iibs",
      heard_source: "other",
      study_purpose: "personal_or_non_academic",
    };
    const results = await Promise.all([
      onboarding.saveOnboarding(sql, "user-race", first),
      onboarding.saveOnboarding(sql, "user-race", second),
    ]);
    const ok = results.filter((result) => result.ok);
    const refused = results.filter((result) => !result.ok);
    assert.equal(ok.length, 1);
    assert.equal(refused.length, 1);
    assert.equal(refused[0].error, "This account already has a study path.");
    assert.doesNotMatch(String(refused[0].error), /duplicate key|unique constraint|learner_path_pkey/i);
    const rows = await pg.query(
      `select path, heard_source, study_purpose from learner_path where user_id = $1`,
      ["user-race"],
    );
    assert.equal(rows.rowCount, 1);
    const winner = ok[0].path;
    assert.equal(rows.rows[0].path, winner);
    if (winner === "bbh") {
      assert.equal(rows.rows[0].heard_source, "college");
      assert.equal(rows.rows[0].study_purpose, "academic");
    } else {
      assert.equal(winner, "iibs");
      assert.equal(rows.rows[0].heard_source, "other");
      assert.equal(rows.rows[0].study_purpose, "personal_or_non_academic");
    }
  });
});

describe("Create account and the home page no longer ask the old path questions", () => {
  test("Create account asks only for name, email, password, and the age tick", () => {
    const login = read("src/routes/login.tsx");
    assert.doesNotMatch(login, /HEARD_PROMPT/);
    assert.doesNotMatch(login, /pathForHeard/);
    assert.doesNotMatch(login, /stashPathIntent/);
    assert.doesNotMatch(login, /haday-path-intent/);
    assert.doesNotMatch(login, /PATH_CHOICE_STAYS/);
    assert.match(login, /Create account/);
    assert.match(login, /I am 13 or older/);
  });

  test("the first-sign-in pop-up replaces the home chooser for an unplaced student", () => {
    const doors = read("src/routes/index.tsx");
    const modal = read("src/components/onboarding-wizard-modal.tsx");
    const shell = read("src/components/signed-in-shell.tsx");
    assert.match(modal, /role="dialog"/);
    assert.match(modal, /aria-modal="true"/);
    assert.match(modal, /HEARD_PROMPT/);
    assert.match(modal, /STUDY_PURPOSE_PROMPT/);
    assert.match(read("src/lib/path-names.ts"), /How did you hear about HaDay\?/);
    assert.match(read("src/lib/onboarding.ts"), /Why are you studying Hebrew\?/);
    assert.match(read("src/lib/onboarding.ts"), /Academic \/ schoolwork/);
    assert.match(read("src/lib/onboarding.ts"), /Personal study or non-academic Hebrew school/);
    assert.match(shell, /OnboardingWizardModal/);
    assert.doesNotMatch(doors, /HEARD_PROMPT/);
    assert.doesNotMatch(doors, /claimPathIntent\(\)/);
    assert.match(read("migrations/0018_onboarding.sql"), /heard_source/);
    assert.match(read("migrations/0018_onboarding.sql"), /study_purpose/);
    assert.match(read("src/lib/learner-path.ts"), /heard_source/);
    assert.match(read("src/lib/learner-path.ts"), /study_purpose/);
    assert.match(read("src/lib/learner-path.ts"), /authMiddleware/);
    assert.match(read("src/lib/onboarding.ts"), /on conflict \(user_id\) do nothing/);
    assert.match(modal, /disabled=\{busy/);
    assert.match(modal, /saving\.current/);
  });
});
