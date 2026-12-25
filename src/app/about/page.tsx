import { AboutContent } from "@/components/sections/about-content";
import { getClientCount } from "@/lib/data/client-count";
import { getFounder } from "@/lib/data/founder";
import { pageMeta } from "@/lib/page-meta";

export const metadata = pageMeta({
  title: "About",
  description:
    "NOBS AGENT is a software and AI engineering company in Kaduna, Nigeria. Meet the team that designs, builds and supports every system we deliver.",
  path: "/about",
});

export const revalidate = 3600;

export default async function AboutPage() {
  const [founder, clientCount] = await Promise.all([getFounder(), getClientCount()]);
  return <AboutContent founder={founder} clientCount={clientCount} />;
}
