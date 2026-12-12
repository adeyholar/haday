import { useEffect, useState } from "react";
import { subscribeHall, termHallOpen, type GrammarTerm } from "@/lib/path";

/** Genesis links on an empty Drill page. Semester 2 and the hall do not get them. */
export function showGenesisDrillLinks(term: GrammarTerm, hall: boolean): boolean {
  return term === 1 && !hall;
}

export function useTermHall(): boolean {
  const [hall, setHall] = useState(false);
  useEffect(() => {
    setHall(termHallOpen());
    return subscribeHall(() => setHall(termHallOpen()));
  }, []);
  return hall;
}
