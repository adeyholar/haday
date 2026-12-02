import { CONSONANTS, type HebrewLetter } from "@/lib/alphabet";

export const ALEF_BET_TITLE = "Alef-Bet in 7 Days";
export const WORD_WEEK_TITLE = "Word of the Week";

export const ALEF_BET_BLURB = "Learn the Hebrew letters a few at a time. No sign-up needed to start.";
export const WORD_WEEK_BLURB = "One Hebrew word from the text, what it means, and where it appears.";

export type FreeChallengeId = "alef-bet" | "word";

const DAY_IDS = [
  ["alef", "bet", "gimel"],
  ["dalet", "he", "vav"],
  ["zayin", "het", "tet"],
  ["yod", "kaf", "lamed"],
  ["mem", "nun", "samekh"],
  ["ayin", "pe", "tsade"],
  ["qof", "resh", "shin", "sin", "tav"],
] as const;

export type AlefBetDay = { day: number; letters: HebrewLetter[] };

export function alefBetDays(): AlefBetDay[] {
  const byId = new Map(CONSONANTS.map((letter) => [letter.id, letter]));
  return DAY_IDS.map((ids, index) => ({
    day: index + 1,
    letters: ids.map((id) => {
      const letter = byId.get(id);
      if (!letter) throw new Error(`Missing letter ${id}`);
      return letter;
    }),
  }));
}

export function freeChallengeTitle(id: FreeChallengeId): string {
  switch (id) {
    case "alef-bet":
      return ALEF_BET_TITLE;
    case "word":
      return WORD_WEEK_TITLE;
    default: {
      const exhaustive: never = id;
      return exhaustive;
    }
  }
}

export function freeChallengeById(id: string): { id: FreeChallengeId; title: string; blurb: string; path: string } | null {
  switch (id) {
    case "alef-bet":
      return { id, title: ALEF_BET_TITLE, blurb: ALEF_BET_BLURB, path: "/free/alef-bet" };
    case "word":
      return { id, title: WORD_WEEK_TITLE, blurb: WORD_WEEK_BLURB, path: "/free/word" };
    default:
      return null;
  }
}
