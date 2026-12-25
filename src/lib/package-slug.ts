/** "Hosting (management)" becomes "hosting-management": picture names and links. */
export function packageSlug(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}
