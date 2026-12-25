// The signed-in areas, which have their own menu and no sales buttons.
const PORTALS = ["/admin", "/dashboard", "/partner"];

// Partner pages anyone can open.
const OPEN = ["/partner/signup", "/partner/agreement", "/partner/waitlist"];

const inside = (pathname: string) => (path: string) => pathname === path || pathname.startsWith(`${path}/`);

export function isPortalPath(pathname: string) {
  return PORTALS.some(inside(pathname)) && !OPEN.some(inside(pathname));
}
