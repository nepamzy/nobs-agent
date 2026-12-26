/**
 * Marks a phone or computer that the admin has been opened on. Its visits are
 * not counted, signed in or not. Anyone can set it on their own browser, which
 * only takes them out of the numbers.
 */
export const TEAM_COOKIE = "nobs_team";

export const teamCookie = {
  name: TEAM_COOKIE,
  value: "1",
  // As long as browsers keep a cookie.
  maxAge: 400 * 24 * 60 * 60,
  sameSite: "lax" as const,
  path: "/",
};
