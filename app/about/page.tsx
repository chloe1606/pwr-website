import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { MembershipContact } from "@/app/components/ClubContacts";

export const metadata: Metadata = { title: "About" };

export default function About() {
  return (
    <>
      <section className="page-hero"><div className="wrap"><p className="eyebrow">HELLO FROM PWR</p><h1>Local roots.<br /><em>Lots of heart.</em></h1><p>We’re a welcoming, sociable community club built around good company, fresh air and a shared love of getting out there.</p></div></section>
      <section className="section wrap content-grid"><div><p className="eyebrow">OUR STORY</p><h2>20 years of running together.</h2><p>PWR began on 24 October 2006, when twelve runners came together for its first Tuesday evening run. It now has over 600 members, from complete beginners to experienced competitors.</p><p>We run, race, volunteer and socialise together. PWR is affiliated to UK Athletics and the Kent &amp; London Athletics Network, and remains a non-profit community club.</p><p>In 2025, members raised over £25,000 for Cancer Research UK in memory of club runner Rob Lillywhite. Our 2026 charity is Alzheimer’s Research UK.</p><Link className="button button-dark" href="/join">Come and meet us</Link></div><aside className="info-box"><p className="eyebrow">GET IN TOUCH</p><h3>Questions? Say hello.</h3><p>For membership and trial runs, email <Suspense fallback={<span>Loading contact…</span>}><MembershipContact /></Suspense>.</p><p><Link href="/knowledge-base/committee">Meet the committee and club contacts <span aria-hidden="true">▶</span></Link></p></aside></section>
    </>
  );
}
