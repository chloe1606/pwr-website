import type { Metadata } from "next";
import "@fontsource/sora/400.css";
import "@fontsource/sora/600.css";
import "@fontsource/sora/700.css";
import "@fontsource/sora/800.css";
import { draftMode } from "next/headers";
import { getSiteDetails } from "./site-details";
import { urlFor } from "@/sanity/lib/image";
import { PreviewMode } from "./components/PreviewMode";
import { MainNavigation } from "./components/CmsNavigation";
import { SiteFooter } from "./components/SiteFooter";
import { Suspense } from "react";
import "./globals.css";

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSiteDetails();
  const icon = urlFor(site.logo).width(180).height(180).fit("fill").format("png").url();
  return {
    title: { default: site.homeTitle, template: `%s | ${site.clubName}` },
    description: site.description,
    icons: { icon, apple: icon },
    ...((await draftMode()).isEnabled ? { robots: { index: false, follow: false } } : {}),
  };
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <a className="skip-link" href="#main">Skip to content</a>
        <Suspense fallback={<div className="wrap">Loading navigation…</div>}><MainNavigation /></Suspense>
        <main id="main">{children}</main>
        <Suspense fallback={null}><PreviewMode /></Suspense>
        <footer className="footer">
          <Suspense fallback={<div className="wrap">Loading footer…</div>}><SiteFooter /></Suspense>
        </footer>
      </body>
    </html>
  );
}
