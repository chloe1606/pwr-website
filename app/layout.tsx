import type { Metadata } from "next";
import Link from "next/link";
import "@fontsource/sora/400.css";
import "@fontsource/sora/600.css";
import "@fontsource/sora/700.css";
import "@fontsource/sora/800.css";
import { draftMode } from "next/headers";
import { PreviewMode } from "./components/PreviewMode";
import { MainNavigation, FooterNavigation } from "./components/CmsNavigation";
import { FooterContacts } from "./components/ClubContacts";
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
          <div className="wrap footer-grid">
            <div>
              <Link href="/" className="footer-brand">Petts Wood<br />Runners</Link>
              <p>Good runs. Good people.<br />A little more fresh air.</p>
            </div>
            <nav className="footer-nav" aria-label="Footer navigation">
              <p className="footer-heading">Explore</p>
              <div className="footer-links">
                <Suspense fallback={<span>Loading links…</span>}><FooterNavigation /></Suspense>
              </div>
            </nav>
            <div className="footer-contact">
              <p className="footer-heading">Say hello</p>
              <Suspense fallback={<span>Loading contacts…</span>}><FooterContacts /></Suspense>
              <p>
                <a className="footer-map" href="https://www.google.com/maps/search/?api=1&amp;query=Willett+Recreation+Ground%2C+Crossway%2C+Petts+Wood%2C+BR5+1PE" aria-label="Find Willett Recreation Ground on Google Maps">
                  <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
                    <circle cx="12" cy="10" r="2.5" />
                  </svg>
                  <span>Willett Recreation Ground<br />Petts Wood</span>
                </a>
              </p>
            </div>
          </div>
          <div className="wrap footer-bottom"><span>© Petts Wood Runners</span><span>Made for miles together.</span></div>
        </footer>
      </body>
    </html>
  );
}
