import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Events" };

export default function Events() {
  return (
    <>
      <section className="page-hero"><div className="wrap"><p className="eyebrow">SOMETHING TO AIM FOR</p><h1>More miles.<br /><em>More memories.</em></h1><p>From local races to friendly club challenges, there’s always a reason to get together.</p></div></section>
      <section className="section wrap content-grid"><div><p className="eyebrow">A LOCAL FAVOURITE</p><h2>The Petts Wood 10K</h2><p>Our club’s multi-terrain 10K starts and finishes at Willett Recreation Ground, bringing runners and supporters together for a celebration of our local area.</p><p>For the latest race information, dates and entry details, visit the event page.</p><a className="button button-dark" href="https://www.pettswoodrunners.org/petts-wood-10k.html">Explore the 10K <span aria-hidden="true">↗</span></a><h3>Running together, all year round</h3><p>Members take part in races, club challenges and social events throughout the year. Come along to a club night to find out what’s happening.</p><Link href="/weekly-runs">Discover weekly runs ↗</Link></div><aside className="info-box"><p className="eyebrow">RACE DAY &amp; BEYOND</p><h3>There’s more to the miles.</h3><p>Whether you’re running, volunteering or cheering from the sidelines, it’s the people who make an event special.</p></aside></section>
    </>
  );
}
