export type SiteMapAccess = "public" | "client" | "referrer" | "admin";

export type SiteMapEntry = {
  label: string;
  href: string;
  section: string;
  access: SiteMapAccess;
  /** Other words people type when they look for this page. */
  words?: string;
};

// The pages the search can open, by who may open them. One entry per page that
// doesn't depend on the database, so single projects and posts are not here.
export const siteMap: SiteMapEntry[] = [
  // ---- Public ----
  { label: "Home", href: "/", section: "Site", access: "public" },
  { label: "Start a project", href: "/start", section: "Site", access: "public", words: "quote price cost plan brief new" },
  { label: "Packages", href: "/pricing", section: "Site", access: "public", words: "price pricing cost plans ai assistant" },
  { label: "Services", href: "/services", section: "Site", access: "public", words: "what we do build" },
  { label: "Projects", href: "/portfolio", section: "Site", access: "public", words: "work portfolio websites built" },
  { label: "Case studies", href: "/case-studies", section: "Site", access: "public", words: "work results" },
  { label: "What clients say", href: "/testimonials", section: "Site", access: "public", words: "reviews testimonials" },
  { label: "About", href: "/about", section: "Site", access: "public", words: "team founder nobert company who" },
  { label: "Skills", href: "/skills", section: "Site", access: "public", words: "tools technology stack" },
  { label: "Questions", href: "/faq", section: "Site", access: "public", words: "faq help how long payment support" },
  { label: "Contact", href: "/contact", section: "Site", access: "public", words: "phone email whatsapp message address kaduna" },
  { label: "Book a call", href: "/booking", section: "Site", access: "public", words: "meeting appointment consultation" },
  { label: "Blog", href: "/blog", section: "Site", access: "public", words: "articles news" },
  { label: "Guides", href: "/resources", section: "Site", access: "public", words: "resources learn" },
  { label: "Careers", href: "/careers", section: "Site", access: "public", words: "jobs work vacancy apply partner advertiser commission" },
  { label: "Privacy", href: "/privacy", section: "Site", access: "public", words: "data cookies policy" },
  { label: "Terms", href: "/terms", section: "Site", access: "public", words: "contract conditions" },
  { label: "Sign in", href: "/login", section: "Account", access: "public", words: "login password portal" },
  { label: "Create an account", href: "/signup", section: "Account", access: "public", words: "register sign up" },

  // ---- One page per kind of business, see src/lib/data/sectors.ts ----
  { label: "Schools", href: "/for/schools", section: "Made for", access: "public", words: "school portal fees results students admission" },
  { label: "Restaurants", href: "/for/restaurants", section: "Made for", access: "public", words: "food menu orders kitchen bakery" },
  { label: "Shops and online stores", href: "/for/shops", section: "Made for", access: "public", words: "ecommerce sell online products fashion store" },
  { label: "Hotels and guest houses", href: "/for/hotels", section: "Made for", access: "public", words: "rooms booking reservation short let apartment" },
  { label: "Clinics and hospitals", href: "/for/clinics", section: "Made for", access: "public", words: "patients appointments pharmacy lab doctor" },
  { label: "Churches", href: "/for/churches", section: "Made for", access: "public", words: "giving sermons ministry mosque" },
  { label: "Companies and services", href: "/for/companies", section: "Made for", access: "public", words: "business website corporate" },
  { label: "Real estate", href: "/for/real-estate", section: "Made for", access: "public", words: "property land houses agent" },
  { label: "Car dealers", href: "/for/car-dealers", section: "Made for", access: "public", words: "cars dealership vehicles" },
  { label: "Distributors and factories", href: "/for/distributors", section: "Made for", access: "public", words: "delivery orders stock wholesale system app" },
  { label: "NGOs and foundations", href: "/for/ngos", section: "Made for", access: "public", words: "charity donate volunteers" },
  { label: "Weddings and events", href: "/for/events", section: "Made for", access: "public", words: "rsvp guests landing page" },

  // ---- Client portal ----
  { label: "Overview", href: "/dashboard", section: "Your account", access: "client", words: "portal dashboard" },
  { label: "Your projects", href: "/dashboard/projects", section: "Your account", access: "client", words: "bookings files progress" },
  { label: "Start a new project", href: "/dashboard/new-project", section: "Your account", access: "client" },
  { label: "Messages", href: "/dashboard/messages", section: "Your account", access: "client", words: "write chat" },
  { label: "Payments", href: "/dashboard/payments", section: "Your account", access: "client", words: "pay receipt invoice balance" },
  { label: "Settings", href: "/dashboard/settings", section: "Your account", access: "client", words: "password phone name" },

  // ---- Partners ----
  { label: "Partner page", href: "/partner", section: "Partner", access: "referrer" },
  { label: "Partner agreement", href: "/partner/agreement", section: "Partner", access: "referrer" },

  // ---- Admin, in the order of its menu ----
  { label: "Overview", href: "/admin", section: "Admin", access: "admin", words: "dashboard" },
  { label: "Leads", href: "/admin/leads", section: "Admin", access: "admin", words: "new customers numbers start" },
  { label: "Inbox", href: "/admin/inbox", section: "Admin", access: "admin", words: "messages enquiries inquiries applications" },
  { label: "Bookings", href: "/admin/bookings", section: "Admin", access: "admin", words: "calls price" },
  { label: "Payments", href: "/admin/payments", section: "Admin", access: "admin", words: "receipts invoices money" },
  { label: "Clients", href: "/admin/clients", section: "Admin", access: "admin", words: "accounts" },
  { label: "Scoping book", href: "/admin/scoping-book", section: "Admin", access: "admin", words: "briefs" },
  { label: "Portfolio", href: "/admin/portfolio", section: "Admin", access: "admin", words: "projects work" },
  { label: "Add a project", href: "/admin/portfolio/new", section: "Admin", access: "admin", words: "new portfolio" },
  { label: "Blog posts", href: "/admin/blog", section: "Admin", access: "admin", words: "articles" },
  { label: "Write a blog post", href: "/admin/blog/new", section: "Admin", access: "admin", words: "new article" },
  { label: "Testimonials", href: "/admin/testimonials", section: "Admin", access: "admin", words: "reviews quotes ask client words" },
  { label: "Notice on top", href: "/admin/content", section: "Admin", access: "admin", words: "banner offer announcement site content" },
  { label: "Founder", href: "/admin/founder", section: "Admin", access: "admin", words: "photo profile" },
  { label: "Visitors", href: "/admin/analytics", section: "Admin", access: "admin", words: "analytics revenue traffic" },
  { label: "Asked the assistant", href: "/admin/assistant", section: "Admin", access: "admin", words: "questions chat" },
  { label: "Careers", href: "/admin/careers", section: "Admin", access: "admin", words: "jobs applications" },
  { label: "Add a job", href: "/admin/careers/postings/new", section: "Admin", access: "admin", words: "new posting" },
  { label: "Partners", href: "/admin/partners", section: "Admin", access: "admin", words: "referral commission" },
  { label: "Deleted", href: "/admin/trash", section: "Admin", access: "admin", words: "trash restore" },
];

export function siteMapFor(role: "ADMIN" | "STAFF" | "CLIENT" | "REFERRER" | undefined): SiteMapEntry[] {
  return siteMap.filter((entry) => {
    if (entry.access === "public") return true;
    if (entry.access === "admin") return role === "ADMIN" || role === "STAFF";
    if (entry.access === "client") return role === "CLIENT";
    if (entry.access === "referrer") return role === "REFERRER";
    return false;
  });
}
