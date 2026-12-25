/** "Lumine: Orders & Deliveries" becomes "lumine-orders-deliveries". */
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

/** An address nothing else uses yet, with "-2", "-3" and so on when the plain one is taken. */
export async function uniqueSlug(text: string, taken: (slug: string) => Promise<unknown>): Promise<string> {
  const base = slugify(text) || "new";
  let slug = base;
  for (let n = 2; await taken(slug); n++) slug = `${base}-${n}`;
  return slug;
}
