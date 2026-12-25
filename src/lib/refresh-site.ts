import "server-only";
import { revalidatePath } from "next/cache";

/**
 * Call it after an admin changed something visitors can see: a project, a post,
 * a testimonial. Every page is rebuilt the next time someone opens it, so a
 * change shows wherever that thing appears.
 */
export function refreshSite() {
  revalidatePath("/", "layout");
}
