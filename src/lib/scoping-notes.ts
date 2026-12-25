import { getScopingPackage } from "@/lib/data/scoping-book";

/** One question of a client's notes, as kept in the database. */
export type ScopingAnswer = { group: string; question: string; checked: boolean; comment: string };

const LAST: ScopingAnswer = { group: "Anything else", question: "What else did they say?", checked: false, comment: "" };

/** Every question for a package, with room for the answers. */
export function blankAnswers(packageKey: string): ScopingAnswer[] | null {
  const book = getScopingPackage(packageKey);
  if (!book) return null;
  return [
    ...book.groups.flatMap(({ title, questions }) =>
      questions.map((question) => ({ group: title, question, checked: false, comment: "" })),
    ),
    LAST,
  ];
}

/** Notes read back from the database. Older ones get the free lines at the end too. */
export function readAnswers(stored: unknown): ScopingAnswer[] {
  const answers = Array.isArray(stored) ? (stored as ScopingAnswer[]) : [];
  return answers.some((answer) => answer.group === LAST.group) ? answers : [...answers, LAST];
}

/** "4 of 14 questions answered", without counting the free lines. */
export function answeredText(answers: ScopingAnswer[]): string {
  const questions = answers.filter((answer) => answer.group !== LAST.group);
  return `${questions.filter((answer) => answer.checked).length} of ${questions.length} questions answered`;
}
