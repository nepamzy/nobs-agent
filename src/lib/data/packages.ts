import "server-only";
import { aiAutomationTiers } from "@/lib/data/ai-automation-pricing";
import { pricingGroups, type PricingCategoryItem } from "@/lib/data/pricing-detailed";
import { sectorForService } from "@/lib/data/sectors";
import { packageSlug } from "@/lib/package-slug";

// What the public pages show about each package. The figures in
// pricing-detailed.ts never leave the server: pages read from here, and this
// file leaves them out.

/** In pricing-detailed.ts the first five points are the system, the rest is the AI in it. */
const SYSTEM_POINTS = 5;

const lines: Record<string, string> = {
  "Corporate Websites": "For a bigger organisation: leadership, careers and press",
  "Landing Pages": "One page, one offer, one thing to do",
  "Business Websites": "Looks serious, answers questions and brings in enquiries",
  "Custom Web Applications": "Built around the way you already work",
  "UI/UX Design": "Finished screens your own developer can build from",
  "Website Redesign": "Your old site rebuilt, without losing your place on Google",
  "Website Maintenance": "Updates, backups and someone watching",
  SEO: "Found when people near you search",
  "Hosting (management)": "Domain, server and security looked after",
  Branding: "Logo, colours and a guide to use them",
};

const timelines: Record<string, string> = {
  institutional: "Usually 2 to 3 weeks",
  commerce: "Usually 2 to 3 weeks",
  corporate: "Usually 1 to 3 weeks",
  product: "Agreed with you once we have mapped how you work",
  care: "Starts when your site is live, for as long as you want it",
};

const points = {
  yourself: "You change text, pictures and prices yourself, from an admin side",
  us: "Send us a change and we make it for you",
};

/** Who changes things later. Design work and monthly care have nothing to change. */
function updates(group: string, { name, tier }: PricingCategoryItem): string[] {
  if (group === "care" || name === "UI/UX Design") return [];
  return [tier === "Starter" ? points.us : points.yourself];
}

export type PublicPackage = {
  /** Exact name, as the booking form uses it. */
  name: string;
  slug: string;
  line: string;
  system: string[];
  ai: string[];
  /** The page for the business it is made for, if there is one. */
  sector?: string;
};

export type PublicPackageGroup = {
  id: string;
  title: string;
  description: string;
  timeline: string;
  packages: PublicPackage[];
};

export const packageGroups: PublicPackageGroup[] = pricingGroups.map((group) => ({
  id: group.id,
  title: group.title,
  description: group.description,
  timeline: timelines[group.id],
  packages: group.items.map((item) => {
    const { name, bullets } = item;
    const sector = lines[name] ? undefined : sectorForService(name);
    return {
      name,
      slug: packageSlug(name),
      line: lines[name] ?? sector?.job ?? "",
      system: [...bullets.slice(0, SYSTEM_POINTS), ...updates(group.id, item)],
      ai: bullets.slice(SYSTEM_POINTS),
      sector: sector?.slug,
    };
  }),
}));

export const aiPackages = aiAutomationTiers;

export function getPackage(name: string): PublicPackage | undefined {
  return packageGroups.flatMap((group) => group.packages).find((p) => p.name === name);
}
