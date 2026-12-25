/**
 * A database read for a public page.
 *
 * Public pages are saved and refreshed now and then. If the database fails
 * during a refresh, passing the error on makes Next keep the page it already
 * has. Answering with an empty list instead would put "No projects yet" on the
 * site for an hour. The fallback is only for when there is no saved page:
 * while the site is being built, and on a developer's own machine.
 */
export async function readOr<T>(fallback: T, read: () => Promise<T>): Promise<T> {
  try {
    return await read();
  } catch (error) {
    if (process.env.NODE_ENV === "production" && process.env.NEXT_PHASE !== "phase-production-build") throw error;
    console.error("[data] database not reachable, using the fallback", error);
    return fallback;
  }
}
