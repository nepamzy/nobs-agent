/** The first whole sentences of a text's first paragraph, up to about `max` characters. */
export function excerpt(text: string, max = 180): string {
  const paragraph = text.trim().split(/\r?\n/)[0];
  const [first, ...rest] = paragraph.split(/(?<=[.!?])\s+(?=[A-Z"“])/);
  let short = first;
  for (const next of rest) {
    if (short.length + next.length + 1 > max) break;
    short += ` ${next}`;
  }
  return short;
}
