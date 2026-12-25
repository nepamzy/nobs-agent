/**
 * Splits a project's title into its name and what it is, for titles written as
 * "AFIT Market  Campus Marketplace Platform", "Name: kind" or "Name - kind".
 */
export function projectName(title: string): { name: string; kind: string | null } {
  const [name, ...rest] = title.trim().split(/\s{2,}|\s+[–—|-]\s+|:\s+/);
  return { name, kind: rest.join(" ").trim() || null };
}
