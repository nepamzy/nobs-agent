import { ResourcesContent } from "@/components/sections/resources-content";
import { pageMeta } from "@/lib/page-meta";

export const metadata = pageMeta({
  title: "Guides",
  description: "Short guides to read before you pay anyone for a website, portal or booking system, including us.",
  path: "/resources",
});

export default function ResourcesPage() {
  return <ResourcesContent />;
}
