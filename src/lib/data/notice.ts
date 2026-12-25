import "server-only";
import { prisma } from "@/lib/prisma";

// The strip on top of every page. It is written in the admin under "Notice on
// top" and kept in the site content table as page "notice".

export const NOTICE_PAGES = [
  { href: "/start", label: "Plan a project" },
  { href: "/booking", label: "Book a free call" },
  { href: "/pricing", label: "Packages" },
  { href: "/portfolio", label: "Our work" },
  { href: "/contact", label: "Contact" },
  { href: "/careers", label: "Careers" },
  { href: "/blog", label: "Blog" },
];

export type NoticeMode = "usual" | "own" | "none";

export type Notice = {
  mode: NoticeMode;
  text: string;
  href: string;
  /** Changes with the words, so people who closed the last notice see a new one. */
  id: string;
};

const USUAL: Notice = { mode: "usual", text: "", href: "/booking", id: "usual" };

export async function getNotice(): Promise<Notice> {
  // This runs on every page, so a database that doesn't answer must never
  // take a page down. The visitor then sees the usual strip.
  const rows = await prisma.siteContent.findMany({ where: { page: "notice" } }).catch((error) => {
    console.error("[notice] could not read it", error);
    return [];
  });
  const value = (key: string) => rows.find((row) => row.key === key)?.value ?? "";
  const mode = value("mode");
  if (mode === "none") return { ...USUAL, mode, text: value("text"), href: value("href") || USUAL.href };
  if (mode !== "own" || !value("text")) return { ...USUAL, text: value("text"), href: value("href") || USUAL.href };
  const updated = Math.max(...rows.map((row) => row.updatedAt.getTime()));
  return { mode, text: value("text"), href: value("href") || USUAL.href, id: String(updated) };
}
