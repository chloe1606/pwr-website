import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "About" };

export default function About() {
  return (
    <>
      <section className="page-hero"><div className="wrap"><p className="eyebrow">HELLO FROM PWR</p><h1>Local roots.<br /><em>Lots of heart.</em></h1><p>We’re a community running club built around good company, fresh air and a shared love of getting out there.</p></div></section>
      <section className="section wrap content-grid"><div><p className="eyebrow">OUR STORY</p><h2>Better together since 2006.</h2><p>Petts Wood Runners began with a small group of local runners in 2006 and has grown into a welcoming community of hundreds. We share club runs, races, training and the occasional well-earned social.</p><p>Some of us are here to challenge ourselves; others come for the conversation and the chance to get outside. Whatever brings you here, there’s a place for you in the PWR community.</p><Link className="button button-dark" href="/join">Come and meet us <span aria-hidden="true">↗</span></Link></div><aside className="info-box"><p className="eyebrow">GET IN TOUCH</p><h3>Questions? Say hello.</h3><p>For membership and trial runs, email <a href="mailto:membership@pettswoodrunners.org">membership@pettswoodrunners.org</a>.</p><p><a href="https://www.pettswoodrunners.org/committee.html">More club contacts ↗</a></p></aside></section>
    </>
  );
}
