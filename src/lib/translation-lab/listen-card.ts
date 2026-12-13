/**
 * Whether the Listen menu may offer /listen/lab.
 * Both semesters may show the card. The flag still has to be on.
 */
export function showTranslationLabListenCard(_term: 1 | 2, labOn: boolean): boolean {
  return labOn;
}
