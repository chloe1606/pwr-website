import Link from "next/link";
import { Suspense } from "react";
import type { SiteFooterQueryResult } from "@/sanity.types";
import { getSiteDetails } from "@/app/site-details";
import { sanityFetch } from "@/sanity/lib/live";
import { siteFooterQuery } from "@/sanity/lib/queries";
import { FooterNavigation } from "./CmsNavigation";
import { FooterContacts } from "./ClubContacts";

export function FooterContent({ footer, site }: { footer: SiteFooterQueryResult; site: { clubName: string; nameFirstLine: string; nameSecondLine: string } }) {
  if (!footer) throw new Error("The published Footer document could not be found.");
  if (!/^https:\/\/[^\s]+$/.test(footer.mapUrl)) throw new Error("The published Footer map link must be an HTTPS address.");
  return (
    <>
      <div className="wrap footer-grid">
        <div>
          <Link href="/" className="footer-brand">{site.nameFirstLine}<br />{site.nameSecondLine}</Link>
          <p className="footer-slogan">{footer.slogan}</p>
        </div>
        <nav className="footer-nav" aria-label="Footer navigation">
          <p className="footer-heading">{footer.linksHeading}</p>
          <div className="footer-links">
            <Suspense fallback={<span>Loading links…</span>}><FooterNavigation /></Suspense>
          </div>
        </nav>
        <div className="footer-contact">
          <p className="footer-heading">{footer.contactHeading}</p>
          <Suspense fallback={<span>Loading contacts…</span>}><FooterContacts /></Suspense>
          <p>
            <a className="footer-map" href={footer.mapUrl} aria-label={`Find ${footer.meetingPlace} on Google Maps`}>
              <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
                <circle cx="12" cy="10" r="2.5" />
              </svg>
              <span>{footer.meetingPlace}<br />{footer.meetingArea}</span>
            </a>
          </p>
        </div>
      </div>
      <div className="wrap footer-bottom"><span>© {site.clubName}</span>{footer.closingLine && <span>{footer.closingLine}</span>}</div>
    </>
  );
}

export async function SiteFooter() {
  const [{ data }, site] = await Promise.all([sanityFetch({ query: siteFooterQuery, stega: false }), getSiteDetails()]);
  return <FooterContent footer={data} site={site} />;
}
