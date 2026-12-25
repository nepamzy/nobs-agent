// Navigation used by the header, the phone menu and the footer. Labels are
// plain English here and translated where they are shown (see
// src/lib/i18n/site), so changing a label means updating the language files.

export type NavLink = { label: string; href: string };

export const BRAND = "NOBS AGENT";

export const mainNav: NavLink[] = [
  { label: "Work", href: "/portfolio" },
  { label: "Services", href: "/services" },
  { label: "Packages", href: "/pricing" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

export const menuNav: NavLink[] = [
  { label: "Services", href: "/services" },
  { label: "Packages", href: "/pricing" },
  { label: "About", href: "/about" },
  { label: "What clients say", href: "/testimonials" },
  { label: "Questions", href: "/faq" },
  { label: "Blog", href: "/blog" },
  { label: "Careers", href: "/careers" },
  { label: "Contact", href: "/contact" },
];

export const footerNav: { title: string; links: NavLink[] }[] = [
  {
    title: "What we do",
    links: [
      { label: "Services", href: "/services" },
      { label: "Packages", href: "/pricing" },
      { label: "Start a project", href: "/start" },
      { label: "Book a call", href: "/booking" },
    ],
  },
  {
    title: "Our work",
    links: [
      { label: "Projects", href: "/portfolio" },
      { label: "Case studies", href: "/case-studies" },
      { label: "What clients say", href: "/testimonials" },
      { label: "Skills", href: "/skills" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About", href: "/about" },
      { label: "Careers", href: "/careers" },
      { label: "Blog", href: "/blog" },
      { label: "Guides", href: "/resources" },
    ],
  },
  {
    title: "Help",
    links: [
      { label: "Questions", href: "/faq" },
      { label: "Contact", href: "/contact" },
      { label: "Client portal", href: "/dashboard" },
      { label: "Privacy", href: "/privacy" },
      { label: "Terms", href: "/terms" },
    ],
  },
];
