"use client";

import Script from "next/script";
import { TEAM_COOKIE } from "@/lib/team-device";

export function GoogleAnalytics() {
  const measurementId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;

  // Only gate on the studio actually having configured GA — tracks every
  // visitor but our own team, immediately, no cookie-consent requirement (confirmed with
  // the user; matches how their other project runs GA).
  if (!measurementId) return null;

  return (
    <>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${measurementId}`} strategy="afterInteractive" />
      <Script id="google-analytics" strategy="afterInteractive">
        {`
          if (document.cookie.split('; ').includes('${TEAM_COOKIE}=1')) window['ga-disable-${measurementId}'] = true;
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', '${measurementId}');
        `}
      </Script>
    </>
  );
}
