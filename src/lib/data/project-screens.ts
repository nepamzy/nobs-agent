// Pictures of the sites themselves, for projects whose uploaded cover is only
// a logo. A picture here stands in for that one cover: upload a new cover in
// the admin and the new one is shown everywhere instead.

type Picture = { src: string; width: number; height: number };

export type ProjectScreen = Picture & {
  /** Part of the address of the cover this picture stands in for. */
  insteadOf: string;
  phone?: Picture;
  /** Words from the client's testimonial: that sentence is shown beside it. */
  quote?: string;
};

const screens: Record<string, ProjectScreen> = {
  "lumine-distribution-management-system": {
    insteadOf: "ltgqvi57imqphelirwnv",
    src: "/work/lumine.webp",
    width: 1760,
    height: 1041,
    phone: { src: "/work/lumine-phone.webp", width: 640, height: 1280 },
    quote: "second-guessing",
  },
  "anchorline-project-partners": {
    insteadOf: "l6ffgaj9yiqmaaldrkto",
    src: "/work/anchorline.webp",
    width: 1440,
    height: 756,
  },
  "afit-market-campus-marketplace": {
    insteadOf: "nn48cwaykxjccsz4wopz",
    src: "/work/afit-market.webp",
    width: 1200,
    height: 630,
  },
};

type Shown = { slug: string; coverImage?: string | null; featured?: boolean };

export function projectScreen(project: Shown): ProjectScreen | null {
  const screen = screens[project.slug];
  if (!screen) return null;
  return !project.coverImage || project.coverImage.includes(screen.insteadOf) ? screen : null;
}

/**
 * The order to show projects in: the ones marked "featured" in the admin,
 * then the ones above, then the rest as they are.
 */
export function bestFirst<P extends Shown>(projects: P[]): P[] {
  const order = Object.keys(screens);
  const rank = (p: P) => {
    const place = order.indexOf(p.slug);
    return (p.featured ? 0 : 100) + (place === -1 ? order.length : place);
  };
  return [...projects].sort((a, b) => rank(a) - rank(b));
}
