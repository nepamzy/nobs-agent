import { readOr } from "@/lib/data/read";
import { pageMeta } from "@/lib/page-meta";
import { prisma } from "@/lib/prisma";
import { getServerLanguage, translateFields } from "@/lib/translate-content";
import { CareersContent } from "@/components/sections/careers-content";

export const metadata = pageMeta({
  title: "Careers",
  description: "Open roles at NOBS AGENT, and a way to leave your details for the next one.",
  path: "/careers",
});

const getOpenRoles = () =>
  readOr([], () => prisma.job.findMany({ where: { active: true }, orderBy: { createdAt: "desc" } }));

export default async function CareersPage() {
  const roles = await getOpenRoles();
  const language = await getServerLanguage();

  const translated = await Promise.all(
    roles.map(async (role) => {
      const { title } = await translateFields({ title: role.title }, language);
      return { ...role, title };
    })
  );

  return <CareersContent roles={translated} />;
}
