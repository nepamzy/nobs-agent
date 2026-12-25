// Which site or link brought someone here: a tag in the link (?via=whatsapp)
// or the site they clicked on. Kept while the tab is open, so a lead they
// leave three pages later still says where they came from.

const KEY = "nobs_came_from";

// For browsers that don't let us store anything.
let kept: string | null = null;

const tidy = (value: string) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, "-")
    .slice(0, 60);

/** Where this visit came from, or null when nothing is known. */
export function cameFrom(): string | null {
  try {
    return sessionStorage.getItem(KEY) ?? kept;
  } catch {
    return kept;
  }
}

function keep(source: string) {
  kept = source;
  try {
    sessionStorage.setItem(KEY, source);
  } catch {
    // Then it lasts until the page is reloaded.
  }
  return source;
}

/** The source when this page is the start of a visit, null on every page after it. */
export function startOfVisit(): string | null {
  const known = cameFrom();
  const params = new URLSearchParams(window.location.search);
  const tag = params.get("via") || params.get("utm_source") || (params.get("ref") && "partner");
  if (tag) return tidy(tag) === known ? null : keep(tidy(tag));
  if (known) return null;

  let site = "";
  try {
    site = new URL(document.referrer).host.replace(/^www\./, "");
  } catch {
    // Nothing given: typed in, or opened from an app.
  }
  // A link on our own page that opened in a new tab is not a new visit.
  if (site === window.location.host.replace(/^www\./, "")) return null;
  return keep(site ? tidy(site) : "direct");
}

const names: [RegExp, string][] = [
  [/^direct$/, "Typed the address, or came from an app"],
  [/^partner$/, "A partner’s link"],
  [/whatsapp|^wa\.me$/, "WhatsApp"],
  [/instagram|^ig$/, "Instagram"],
  [/facebook|^fb$|^m\.me$/, "Facebook"],
  [/tiktok/, "TikTok"],
  [/linkedin|^lnkd\.in$/, "LinkedIn"],
  [/^t\.co$|^x$|^x\.com$|twitter/, "X (Twitter)"],
  [/youtube|^youtu\.be$/, "YouTube"],
  [/^mail\.google|gmail|\.gm$/, "Gmail"],
  [/google/, "Google"],
  [/bing\./, "Bing"],
  [/chatgpt|openai/, "ChatGPT"],
  [/paystack|flutterwave/, "Back from a payment"],
];

const SITE = "site-";

/** The line for the bottom of a client's own website. It opens the page about their project. */
export function creditLine(siteUrl: string, projectSlug: string): string {
  return `<a href="${siteUrl}/portfolio/${projectSlug}?via=${SITE}${projectSlug}">Built by NOBS AGENT</a>`;
}

/** "Instagram" for l.instagram.com. Sites and tags we don't know stay as they are. */
export function sourceName(source: string): string {
  if (source.startsWith(SITE)) return `The credit on ${source.slice(SITE.length)}`;
  return names.find(([pattern]) => pattern.test(source))?.[1] ?? source;
}
