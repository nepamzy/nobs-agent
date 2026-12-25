"use client";

import { useEffect } from "react";
import { contactDetails } from "@/lib/contact-details";

// Only when the frame around every page fails, so nothing of the site's own
// styles or translations can be counted on here.
export default function GlobalError({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  const { phone, phoneHref } = contactDetails();

  useEffect(() => {
    console.error("[site failed]", error);
  }, [error]);

  return (
    <html lang="en">
      <body style={{ margin: 0, background: "#f4effe", color: "#0b3528", font: "18px/1.55 system-ui, sans-serif" }}>
        <title>NOBS AGENT</title>
        <main style={{ maxWidth: "34rem", margin: "0 auto", padding: "18vh 24px 48px" }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo-mark.svg" alt="NOBS AGENT" width={52} height={52} />
          <h1 style={{ fontSize: "2.25rem", lineHeight: 1.15, margin: "24px 0 12px" }}>The site didn’t load</h1>
          <p style={{ margin: "0 0 28px" }}>
            Something failed on our side. It is usually over in a moment.
            {phone && (
              <>
                {" "}
                If it stays like this, call us on{" "}
                <a href={phoneHref} style={{ color: "inherit", fontWeight: 700 }}>
                  {phone}
                </a>
                .
              </>
            )}
          </p>
          <button
            type="button"
            onClick={() => retry()}
            style={{
              font: "inherit",
              fontWeight: 700,
              minHeight: 52,
              padding: "0 28px",
              border: 0,
              borderRadius: 12,
              background: "#ff5a1f",
              color: "#1a0d07",
              cursor: "pointer",
            }}
          >
            Try again
          </button>
        </main>
      </body>
    </html>
  );
}
