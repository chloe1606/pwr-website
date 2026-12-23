import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Weekly runs" };

export default function WeeklyRuns() {
  return (
    <>
      <section className="page-hero"><div className="wrap"><p className="eyebrow">FIND YOUR PEOPLE</p><h1>A good week starts<br /><em>with a run.</em></h1><p>From a first club night to an easy social run, there are plenty of ways to get moving with PWR.</p></div></section>
      <section className="section wrap content-grid"><div><p className="eyebrow">OUR REGULAR GET-TOGETHER</p><h2>Tuesday club night</h2><p>Tuesday is when we come together at Willett Recreation Ground. Meet between 6:45 and 6:55pm, ready to run at 7pm. There are groups covering different distances and paces, led by experienced runners.</p><p>New to the club? Your first session is free. Get in touch before you come along and we can help you find a suitable group.</p><Link className="button button-dark" href="/join">Plan your first run <span aria-hidden="true">↗</span></Link><h3>More ways to run</h3><p>Members also organise social runs and training at other times during the week. Arrangements can vary, so check with the club for the latest details.</p><a href="https://www.pettswoodrunners.org/weekly-runs.html">More training information ↗</a></div><aside className="info-box"><p className="eyebrow">THE ESSENTIALS</p><h3>Meet us at the Rec</h3><p><strong>Tuesday evenings</strong><br />Meet 6:45–6:55pm<br />Run starts at 7pm</p><p>Willett Recreation Ground<br />Crossway, Petts Wood<br />BR5 1PE</p><p><a href="https://www.pettswoodrunners.org/location.html">Find the meeting point ↗</a></p></aside></section>
    </>
  );
}
