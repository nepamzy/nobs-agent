import type { Metadata } from "next";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { LanguageProvider } from "@/lib/i18n/language-context";
import { AuthSessionProvider } from "@/components/auth-session-provider";
import { SiteHeader } from "@/components/site-header";
import { SkipLink } from "@/components/skip-link";
import { AnnouncementBanner } from "@/components/announcement-banner";
import { GoogleAnalytics } from "@/components/google-analytics";
import { ServiceWorkerRegister } from "@/components/service-worker-register";
import { PageViewTracker } from "@/components/page-view-tracker";
import { CookieConsentBanner } from "@/components/cookie-consent-banner";
import { InstallPromptModal } from "@/components/install-prompt-modal";
import { SiteFooter } from "@/components/site-footer";
import { MobileBar } from "@/components/mobile-bar";
import { TalkButton } from "@/components/talk-button";
import { SiteAssistant } from "@/components/site-assistant";
import { OrganizationJsonLd } from "@/components/organization-json-ld";
import { getNotice } from "@/lib/data/notice";
import { getSiteUrl } from "@/lib/env";
import { commissioner, ojuju, reenie } from "@/lib/fonts";
import { sitePicture } from "@/lib/page-meta";

export const metadata: Metadata = {
  title: {
    default: "NOBS AGENT, websites and AI systems that run your business",
    template: "%s | NOBS AGENT",
  },
  description:
    "NOBS AGENT is a software and AI engineering company in Kaduna, Nigeria. We design, build and look after websites, portals, booking systems and AI for schools, hospitals, hotels, churches, shops and growing businesses.",
  metadataBase: new URL(getSiteUrl()),
  openGraph: {
    siteName: "NOBS AGENT",
    type: "website",
    locale: "en_NG",
    images: [sitePicture],
  },
  twitter: {
    card: "summary_large_image",
  },
  appleWebApp: {
    title: "NOBS AGENT",
    statusBarStyle: "default",
  },
  icons: {
    apple: "/apple-touch-icon.png",
  },
  verification: {
    // Two codes: the original one verified the old vercel.app property,
    // this new one verifies the nobs-agent.site Search Console property.
    // Keeping both means neither property loses its verification.
    google: ["iXanHysCe6DfmzRZUPcdmu_8R8jQLLKnQ1Ku0osDwZw", "dyNbMgWNYcYVKkAzXDGdrwsIU0FrbKfHg-B5k8fdQ_o"],
  },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#ff5a1f",
};

// Runs before the first paint, so nobody sees the page rearrange itself:
// hides the announcement strip for people who closed it, and turns the page
// around for people who read right to left.
const beforePaint = (noticeId: string) =>
  `try{var d=document.documentElement;if(localStorage.getItem("nobs_notice_closed")===${JSON.stringify(noticeId)})d.dataset.strip="off";if(/(?:^|; )nobs_lang=ar/.test(document.cookie))d.dir="rtl"}catch(e){}`;

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const notice = await getNotice();
  return (
    <html
      lang="en"
      className={`${ojuju.variable} ${commissioner.variable} ${reenie.variable} h-full`}
      // Links on a page glide to their section, but a new page starts at its top at once.
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col antialiased">
        <script dangerouslySetInnerHTML={{ __html: beforePaint(notice.id) }} />
        <SkipLink />
        <OrganizationJsonLd />
        <GoogleAnalytics />
        <ServiceWorkerRegister />
        <PageViewTracker />
        <AuthSessionProvider>
          <LanguageProvider>
            <ThemeProvider>
              <AnnouncementBanner notice={notice} />
              <SiteHeader />
              <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
                {children}
              </main>
              <SiteFooter />
              <MobileBar />
              <TalkButton />
              <SiteAssistant />
              <CookieConsentBanner />
              <InstallPromptModal />
            </ThemeProvider>
          </LanguageProvider>
        </AuthSessionProvider>
      </body>
    </html>
  );
}
