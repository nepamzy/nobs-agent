import { aiPackages, packageGroups } from "@/lib/data/packages";
import type { TestimonialRecord } from "@/lib/data/clients";
import type { Project } from "@/lib/data/projects";
import { projectName } from "@/lib/project-name";
import { cleanQuote, personName, shortQuote } from "@/lib/quotes";

// What /admin/share offers to post on WhatsApp, Instagram and so on: one post
// for the company itself, one per package, one per project and one per
// testimonial. The words follow the
// rules of the site: nothing we can't show, no prices and no numbers we made up.

export type PostTone = "blaze" | "lilac" | "brand";

export type Post = {
  id: string;
  kind: "company" | "package" | "work" | "quote";
  name: string;
  /** The words people stop for. Also the headline of the tall picture. */
  hook: string;
  text: string;
  /** What the link leads to, as in "See it here: <link>". */
  call: string;
  path: string;
  /** Colour of the tall picture around the poster. */
  tone: PostTone;
  picture?: string;
  /** The ready poster, for places that show wide pictures best. */
  wide?: string;
  /** The picture is a flyer the admin uploaded, so it is shown whole. */
  ownPicture?: boolean;
  tags: string[];
};

type Words = Pick<Post, "hook" | "text" | "tone" | "tags">;

const words: Record<string, Words> = {
  "school-portals": {
    hook: "Who has paid, and who has not?",
    text: "With a school portal, parents pay fees on their phone and get a receipt. Your office sees the list by itself. Admissions, attendance and report cards are in the same place.",
    tone: "blaze",
    tags: ["SchoolsInNigeria", "SchoolPortal"],
  },
  "hospital-systems": {
    hook: "The right file, open before the patient sits down.",
    text: "Appointments, patient records, lab, prescriptions and billing in one system. Each member of staff sees only what their job needs.",
    tone: "lilac",
    tags: ["ClinicManagement", "HealthcareNigeria"],
  },
  "church-websites": {
    hook: "Some members could not come on Sunday.",
    text: "Your sermons, giving, events and prayer requests in one place, for the people who were in the hall and the ones who were not.",
    tone: "brand",
    tags: ["ChurchWebsite", "ChurchMedia"],
  },
  "hotel-booking": {
    hook: "Two guests, one room, same night. Never again.",
    text: "Guests see which rooms are free and pay a deposit. Once a room is taken, nobody else can take it.",
    tone: "blaze",
    tags: ["HotelsInNigeria", "Shortlet"],
  },
  "restaurant-websites": {
    hook: "“I ordered since.”\n“Which order?”",
    text: "Menu, orders and table bookings in one place. The customer picks what they want, and the order reaches your WhatsApp already written out.",
    tone: "lilac",
    tags: ["RestaurantBusiness", "NigerianFood"],
  },
  "car-dealership-websites": {
    hook: "Nobody should travel for a car that is already sold.",
    text: "Show every car you have, with pictures. Buyers search by make, year and budget and ask about that exact car. When it is gone, the site says so.",
    tone: "lilac",
    tags: ["CarsInNigeria", "CarDealer"],
  },
  ecommerce: {
    hook: "“How much?”\n“Is it available?”\n“Send account number.”",
    text: "Let the shop answer. Customers see the product and the price, pay, and get a receipt. You see the order and what is left in stock.",
    tone: "blaze",
    tags: ["OnlineStore", "InstagramVendor"],
  },
  "business-websites": {
    hook: "People check your website before they call you.",
    text: "Clear pages that say what you do, your place on Google Maps, and a button that opens WhatsApp. Usually ready in 1 to 2 weeks.",
    tone: "brand",
    tags: ["BusinessWebsite", "SmallBusiness"],
  },
  "corporate-websites": {
    hook: "Your company has grown. Does the website show it?",
    text: "Pages for your departments, leadership, open positions and press, all in one look. For a company that five pages can’t hold.",
    tone: "blaze",
    tags: ["CorporateWebsite", "NigerianCompanies"],
  },
  "landing-pages": {
    hook: "One link for your wedding, launch or training.",
    text: "People open it, see the details, and reply or sign up on the same page. You watch the list fill.",
    tone: "brand",
    tags: ["NigerianWedding", "EventPlanner"],
  },
  "real-estate-platforms": {
    hook: "“Do you have a 3 bedroom in this area?”",
    text: "Let them search for it. Every property with photos, details and a map. Buyers find the house and reach the right agent.",
    tone: "blaze",
    tags: ["RealEstateNigeria", "PropertyInAbuja"],
  },
  "custom-web-applications": {
    hook: "Your business runs on Excel, phone calls and memory.",
    text: "We build one system for the way you already work: orders, payments, deliveries and staff, all on one screen.",
    tone: "brand",
    tags: ["BusinessSystem", "DistributorsNigeria"],
  },
  "ui-ux-design": {
    hook: "See your app before anyone builds it.",
    text: "We design every screen first. You look at it, change it and agree, and your developer builds straight from our files.",
    tone: "brand",
    tags: ["UIUXDesign", "AppDesign"],
  },
  "website-redesign": {
    hook: "Does your website still look like 2012?",
    text: "We rebuild it: a new look, faster, and right on phones. Your content moves with you and your place on Google is protected.",
    tone: "lilac",
    tags: ["WebsiteRedesign", "WebDesign"],
  },
  "website-maintenance": {
    hook: "When did you last update your website?",
    text: "We keep it online, backed up and safe, make the small changes you ask for and send you a report every month. You run the business.",
    tone: "blaze",
    tags: ["WebsiteMaintenance", "SmallBusiness"],
  },
  seo: {
    hook: "Someone near you is searching for what you sell.",
    text: "We work on your pages and your Google Business Profile, month after month, so more people near you find you. You get a report every month.",
    tone: "lilac",
    tags: ["GoogleSearch", "LocalSEO"],
  },
  "hosting-management": {
    hook: "Your site was down, and a customer told you.",
    text: "We watch it day and night, renew the domain, keep the padlock valid and act when something fails. The domain stays in your name.",
    tone: "brand",
    tags: ["WebHosting", "DomainName"],
  },
  branding: {
    hook: "One business, three different logos on three flyers?",
    text: "We make your logo, colours and fonts, a short guide, and pictures for your social media pages. After that, everything looks like one company.",
    tone: "lilac",
    tags: ["LogoDesign", "Branding"],
  },
  "ai-assistant": {
    hook: "Customers write at midnight. Who answers?",
    text: "An assistant that replies from your own prices, stock and policies, on your website and on WhatsApp. When it isn’t sure, it calls you.",
    tone: "blaze",
    tags: ["AIAssistant", "WhatsAppBusiness"],
  },
};

const always = ["Kaduna", "NigerianBusiness", "WebsiteDesign"];

/** NOBS AGENT itself, sending people to the main website. */
export const companyPost: Post = {
  id: "nobs-agent",
  kind: "company",
  name: "NOBS AGENT",
  hook: "A website that takes the order, the payment and the stress.",
  text: "NOBS AGENT builds websites, portals and business systems for schools, shops, hospitals, churches and companies. Real systems, not templates.",
  call: "See what we do",
  path: "/",
  tone: "brand",
  picture: "/share/nobs-agent.jpg",
  wide: "/share/nobs-agent.jpg",
  tags: ["NobsAgent", ...always],
};

function packagePost(slug: string, name: string, path: string): Post[] {
  const own = words[slug];
  if (!own) return [];
  return [
    {
      ...own,
      id: slug,
      kind: "package",
      name,
      call: "See it here",
      path,
      picture: `/share/${slug}.jpg`,
      wide: `/share/${slug}.jpg`,
      tags: [...own.tags, ...always],
    },
  ];
}

export const packagePosts: Post[] = [
  ...packageGroups.flatMap((group) =>
    group.packages.flatMap((pkg) =>
      packagePost(pkg.slug, pkg.name, pkg.sector ? `/for/${pkg.sector}` : `/start?package=${pkg.slug}`),
    ),
  ),
  ...(aiPackages.length > 0 ? packagePost("ai-assistant", "AI assistant", "/pricing#ai") : []),
];

const tones: PostTone[] = ["lilac", "brand", "blaze"];

export function workPosts(projects: (Project & { picture?: string })[]): Post[] {
  return projects.map((project, i) => {
    const { name, kind } = projectName(project.title);
    return {
      id: `work-${project.slug}`,
      kind: "work",
      name,
      hook: kind ? `${name}: ${kind}` : name,
      text: project.summary,
      call: "See how we built it",
      path: `/portfolio/${project.slug}`,
      tone: tones[i % tones.length],
      picture: project.picture,
      tags: ["BuiltByNobsAgent", ...always],
    };
  });
}

export function quotePosts(testimonials: TestimonialRecord[]): Post[] {
  return testimonials.map((t, i) => {
    const who = [personName(t.authorName), t.authorRole && personName(t.authorRole)].filter(Boolean).join(", ");
    return {
      id: `quote-${t.id}`,
      kind: "quote",
      name: who,
      hook: shortQuote(t.quote),
      text: cleanQuote(t.quote),
      call: "More from our clients",
      path: "/testimonials",
      tone: tones[(i + 2) % tones.length],
      tags: ["ClientReview", ...always],
    };
  });
}
