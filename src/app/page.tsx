import type { Metadata } from "next";
import { AskSection } from "@/components/ask-section";
import { HomeAssistant } from "@/components/home/home-assistant";
import { HomeHero } from "@/components/home/home-hero";
import { HomeQuestions } from "@/components/home/home-questions";
import { HomeQuotes } from "@/components/home/home-quotes";
import { HomeSectors } from "@/components/home/home-sectors";
import { HomeTeam } from "@/components/home/home-team";
import { HomeWork, leadTestimonial } from "@/components/home/home-work";
import { HowItGoes } from "@/components/how-it-goes";
import { getClientCount } from "@/lib/data/client-count";
import { getTestimonials } from "@/lib/data/clients";
import { getFounder } from "@/lib/data/founder";
import { getProjects } from "@/lib/data/projects";

export const metadata: Metadata = { alternates: { canonical: "/" } };

// Saving something in the admin refreshes this page at once. This is only for
// changes that happen elsewhere.
export const revalidate = 3600;

export default async function Home() {
  const [projects, testimonials, founder, clientCount] = await Promise.all([
    getProjects(),
    getTestimonials(),
    getFounder(),
    getClientCount(),
  ]);
  const beside = leadTestimonial(projects, testimonials);

  return (
    <>
      <HomeHero />
      <HomeWork projects={projects} testimonials={testimonials} />
      <HomeSectors />
      <HowItGoes />
      <HomeAssistant />
      <HomeQuotes testimonials={testimonials.filter((t) => t.id !== beside?.id)} />
      <HomeTeam founder={founder} clientCount={clientCount} />
      <HomeQuestions />
      <AskSection />
    </>
  );
}
