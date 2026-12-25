import { PageHeader } from "@/components/page-header";
import { T } from "@/lib/i18n/language-context";
import { pageMeta } from "@/lib/page-meta";

export const metadata = pageMeta({
  title: "Tools we build with",
  description:
    "The tools NOBS AGENT builds with: Next.js, React, TypeScript, PostgreSQL, Paystack, Flutterwave and more, and what each one does for you.",
  path: "/skills",
});

const groups = [
  {
    title: "What people see and tap",
    why: "Pages that open fast, even on a small phone with a weak signal.",
    tools: ["Next.js", "React", "TypeScript", "Tailwind CSS", "Framer Motion"],
  },
  {
    title: "Where your records live",
    why: "A real database, backed up, that you own and can take with you.",
    tools: ["PostgreSQL", "Prisma", "Neon"],
  },
  {
    title: "How you get paid",
    why: "Card, transfer and USSD in Naira, and other currencies from abroad.",
    tools: ["Paystack", "Flutterwave"],
  },
  {
    title: "Sign-in, files and email",
    why: "Everyone has their own sign-in and sees only what is theirs.",
    tools: ["Auth.js", "Cloudinary", "Brevo"],
  },
  {
    title: "Assistants and automation",
    why: "Answers customers from your own information, and hands over when it should.",
    tools: ["AI"],
  },
  {
    title: "Where it runs",
    why: "Every change is recorded, and we can go back a step if something breaks.",
    tools: ["Vercel", "Git"],
  },
];

export default function SkillsPage() {
  return (
    <>
      <PageHeader
        title={<T>Tools we work with</T>}
        lead={<T>A small set we know well, and what each part does for you.</T>}
      />
      <div className="wrap pb-[clamp(3rem,2rem+4vw,6rem)]">
        {groups.map((group) => (
          <section key={group.title} className="grid gap-5 border-b border-line py-9 lg:grid-cols-[1fr_1.4fr] lg:gap-16">
            <div>
              <h2 className="text-2xl font-bold">
                <T>{group.title}</T>
              </h2>
              <p className="mt-2 max-w-[44ch] text-muted">
                <T>{group.why}</T>
              </p>
            </div>
            <ul className="flex flex-wrap content-start gap-x-8 gap-y-2 font-display text-[1.625rem] leading-tight">
              {group.tools.map((tool) => (
                <li key={tool}>{tool}</li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
}
