import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Petts Wood Runners | Find your stride", template: "%s | Petts Wood Runners" },
  description: "A friendly, sociable running club in Petts Wood. Come and find your stride with us.",
};

const links = [
  ["/weekly-runs", "Run with us"],
  ["/beginners", "Beginners"],
  ["/events", "Events"],
  ["/join", "Join PWR"],
  ["/about", "About"],
];

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <a className="skip-link" href="#main">Skip to content</a>
        <header className="site-header">
          <div className="header-inner wrap">
            <Link href="/" className="brand" aria-label="Petts Wood Runners home">
              <span className="brand-mark" aria-hidden="true">PWR<span>.</span></span>
              <span className="brand-name">Petts Wood<br />Runners</span>
            </Link>
            <nav className="desktop-nav" aria-label="Main navigation">
              {links.map(([href, label]) => <Link key={href} href={href}>{label}</Link>)}
            </nav>
            <Link className="button button-dark header-cta" href="/join">Try a free run <span aria-hidden="true">↗</span></Link>
            <details className="mobile-menu">
              <summary>Menu <span aria-hidden="true">☰</span></summary>
              <nav aria-label="Mobile navigation">
                {links.map(([href, label]) => <Link key={href} href={href}>{label}</Link>)}
                <Link href="/join">Try a free run ↗</Link>
              </nav>
            </details>
          </div>
        </header>
        <main id="main">{children}</main>
        <footer className="footer">
          <div className="wrap footer-grid">
            <div>
              <Link href="/" className="footer-brand">Petts Wood<br />Runners<span>.</span></Link>
              <p>Good runs. Good people.<br />A little more fresh air.</p>
            </div>
            <div><p className="footer-heading">Find your way</p>{links.map(([href, label]) => <Link key={href} href={href}>{label}</Link>)}</div>
            <div><p className="footer-heading">Say hello</p><a href="mailto:membership@pettswoodrunners.org">membership@pettswoodrunners.org</a><p>Petts Wood, London</p></div>
          </div>
          <div className="wrap footer-bottom"><span>© Petts Wood Runners</span><span>Made for miles together.</span></div>
        </footer>
      </body>
    </html>
  );
}
