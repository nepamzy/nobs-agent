import { JsonLd } from "@/components/json-ld";
import { contactDetails } from "@/lib/contact-details";
import { getSiteUrl } from "@/lib/env";

/** Who we are, for search engines. Other pages point to it by its @id. */
export function OrganizationJsonLd() {
  const site = getSiteUrl();
  const { email, phoneHref } = contactDetails();
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ProfessionalService",
          "@id": `${site}/#organization`,
          name: "NOBS AGENT",
          url: site,
          logo: `${site}/icon-512.png`,
          image: `${site}/share/nobs-agent.jpg`,
          description:
            "A software and AI engineering company that designs, builds and looks after websites, portals, booking systems and AI for schools, hospitals, hotels, churches, shops and growing businesses.",
          email,
          telephone: phoneHref?.replace("tel:", ""),
          address: {
            "@type": "PostalAddress",
            addressLocality: "Kaduna",
            addressRegion: "Kaduna State",
            addressCountry: "NG",
          },
          areaServed: [{ "@type": "Country", name: "Nigeria" }, "Africa"],
        }}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: "NOBS AGENT",
          url: site,
          publisher: { "@id": `${site}/#organization` },
        }}
      />
    </>
  );
}
