import type { Metadata } from "next";
import "@fontsource/sora/400.css";
import "@fontsource/sora/600.css";
import "@fontsource/sora/700.css";
import "@fontsource/sora/800.css";
import { draftMode } from "next/headers";
import { PreviewMode } from "./components/PreviewMode";
import { MainNavigation } from "./components/CmsNavigation";
import { SiteFooter } from "./components/SiteFooter";
import { Suspense } from "react";
import "./globals.css";

const metadata: Metadata = {
  title: { default: "Petts Wood Runners | Find your stride", template: "%s | Petts Wood Runners" },
  description: "A friendly, sociable running club in Petts Wood. Come and find your stride with us.",
  icons: { icon: "/pwr-logo_400x400.png", apple: "/pwr-logo_400x400.png" },
};

export async function generateMetadata(): Promise<Metadata> {
  return { ...metadata, ...((await draftMode()).isEnabled ? { robots: { index: false, follow: false } } : {}) };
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
