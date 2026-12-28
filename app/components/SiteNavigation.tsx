"use client";

import Link from "next/link";
import { useRef, type KeyboardEvent } from "react";
import type { NavigationLink, NavigationGroup } from "@/app/navigation";
import { SearchForm } from "./SearchForm";

export function SiteNavigation({ navigation, brand, joinButton }: {
  navigation: (NavigationLink | NavigationGroup)[];
  brand: { clubName: string; firstLine: string; secondLine: string; logoUrl: string };
  joinButton: NavigationLink | null;
}) {
  const header = useRef<HTMLElement>(null);

  function closeMenus() {
    header.current?.querySelectorAll("details[open]").forEach((menu) => {
      if (menu instanceof HTMLDetailsElement) menu.open = false;
    });
  }

  function handleEscape(event: KeyboardEvent<HTMLElement>) {
    if (event.key !== "Escape" || !(event.target instanceof HTMLElement)) return;
    const menu = event.target.closest("details[open]");
    if (!(menu instanceof HTMLDetailsElement)) return;
    menu.open = false;
    menu.querySelector("summary")?.focus();
    event.preventDefault();
  }

  function links(menuName: string) {
    return navigation.map((item, index) => "links" in item ? (
      <details className="nav-group" key={index} name={menuName}>
        <summary>{item.label} <span className="nav-indicator" aria-hidden="true">▼</span></summary>
        <ul className="nav-list">
          {item.links.map((link, linkIndex) => (
            <li key={linkIndex}><Link href={link.href} onClick={closeMenus}>{link.label}</Link></li>
          ))}
        </ul>
      </details>
    ) : (
      <Link key={index} href={item.href} onClick={closeMenus}>{item.label}</Link>
    ));
  }

  return (
    <header className="site-header" ref={header} onKeyDown={handleEscape}>
      <div className="header-inner wrap">
        <Link href="/" className="brand" aria-label={`${brand.clubName} home`} onClick={closeMenus}>
          <img className="brand-mark" src={brand.logoUrl} alt="" width="56" height="56" />
          <span className="brand-name">{brand.firstLine}<br />{brand.secondLine}</span>
        </Link>
        <nav className="desktop-nav" aria-label="Main navigation">{links("desktop-navigation")}</nav>
        <SearchForm id="header-search" className="header-search" />
        {joinButton && <Link className="button button-dark header-cta" href={joinButton.href} onClick={closeMenus}>{joinButton.label}</Link>}
        <details className="mobile-menu">
          <summary className="menu-toggle" aria-label="Navigation menu">
            <svg aria-hidden="true" width="32" height="32" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <path d="M5 8h22M5 16h22M5 24h22" />
            </svg>
          </summary>
          <nav aria-label="Mobile navigation">
            <SearchForm id="mobile-search" className="mobile-search" />
            {links("mobile-navigation")}
          </nav>
        </details>
      </div>
    </header>
  );
}
