import { isHeardSource, isStudyPath, type HeardSource, type StudyPath } from "@/lib/path";
import { PATH_CHOICE } from "@/lib/path-names";

export const STUDY_PURPOSES = ["academic", "personal_or_non_academic"] as const;
export type StudyPurpose = (typeof STUDY_PURPOSES)[number];

export const HEARD_CHOICES = [
  { id: "college", label: "College or school" },
  { id: "iibs", label: "Online Bible school" },
  { id: "other", label: "Internet or a friend" },
] as const;

export const STUDY_PURPOSE_PROMPT = "Why are you studying Hebrew?";

export const STUDY_PURPOSE_CHOICES = [
  {
    id: "academic",
    label: "Academic / schoolwork",
    note: "Opens the Grammar Path, the same order as a college first-year class.",
  },
  {
    id: "personal_or_non_academic",
    label: "Personal study or non-academic Hebrew school",
    note: "You choose the Grammar Path or the Scripture Path. Neither is recommended.",
  },
] as const;

export const STUDY_PURPOSE_NEED = "Tell us why you are studying Hebrew.";
export const ONBOARDING_SIGN_IN = "Sign in to choose a study path.";
export const ONBOARDING_ALREADY = "This account already has a study path.";

export type OnboardingSql = {
  <T = Record<string, unknown>>(strings: TemplateStringsArray, ...values: unknown[]): Promise<T[]>;
};

export function isStudyPurpose(value: string | null | undefined): value is StudyPurpose {
  return value === "academic" || value === "personal_or_non_academic";
}

/** Heard source never decides the path. Academic study opens Grammar. Personal study uses the path the student picked. */
export function pathForStudyPurpose(purpose: StudyPurpose | "", chosen: StudyPath | ""): StudyPath | null {
  if (purpose === "academic") return "bbh";
  if (purpose === "personal_or_non_academic" && (chosen === "bbh" || chosen === "iibs")) return chosen;
  return null;
}

export function shouldShowOnboarding(input: {
  signedIn: boolean;
  resolved: boolean;
  admin: boolean;
  path: StudyPath | null;
}): boolean {
  if (!input.signedIn || !input.resolved || input.admin || input.path) return false;
  return true;
}

export function parseOnboardingChoice(input: {
  path?: string | null;
  heard_source?: string | null;
  study_purpose?: string | null;
}):
  | { ok: true; path: StudyPath; heard_source: HeardSource; study_purpose: StudyPurpose }
  | { ok: false; error: string } {
  if (!isHeardSource(input.heard_source)) return { ok: false, error: "Tell us how you heard about HaDay." };
  if (!isStudyPurpose(input.study_purpose)) return { ok: false, error: STUDY_PURPOSE_NEED };
  if (input.study_purpose === "academic") {
    if (input.path && input.path !== "bbh") return { ok: false, error: PATH_CHOICE };
    return { ok: true, path: "bbh", heard_source: input.heard_source, study_purpose: "academic" };
  }
  if (!isStudyPath(input.path)) return { ok: false, error: PATH_CHOICE };
  return {
    ok: true,
    path: input.path,
    heard_source: input.heard_source,
    study_purpose: "personal_or_non_academic",
  };
}

export async function saveOnboarding(
  sql: OnboardingSql,
  userId: string | null | undefined,
  input: { path?: string | null; heard_source?: string | null; study_purpose?: string | null },
): Promise<{ ok: true; path: StudyPath } | { ok: false; error: string }> {
  if (!userId) return { ok: false, error: ONBOARDING_SIGN_IN };
  const parsed = parseOnboardingChoice(input);
  if (!parsed.ok) return parsed;
  const existing = await sql<{ path: string }>`
    select path from learner_path where user_id = ${userId}
  `;
  if (isStudyPath(existing[0]?.path)) return { ok: false, error: ONBOARDING_ALREADY };
  const inserted = await sql<{ user_id: string }>`
    insert into learner_path (user_id, path, heard_source, study_purpose)
    values (${userId}, ${parsed.path}, ${parsed.heard_source}, ${parsed.study_purpose})
    on conflict (user_id) do nothing
    returning user_id
  `;
  if (!inserted[0]?.user_id) return { ok: false, error: ONBOARDING_ALREADY };
  return { ok: true, path: parsed.path };
}
