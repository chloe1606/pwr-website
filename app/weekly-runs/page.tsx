import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Weekly runs" };

export default function WeeklyRuns() {
  return (
    <>
      <section className="page-hero"><div className="wrap"><p className="eyebrow">FIND YOUR PEOPLE</p><h1>A good week starts<br /><em>with a run.</em></h1><p>From a first club night to track, circuits and social runs, there are plenty of ways to get moving with PWR.</p></div></section>
      <section className="section wrap content-grid"><div><p className="eyebrow">OUR REGULAR GET-TOGETHER</p><h2>Tuesday club night</h2><p>Meet at Willett Recreation Ground between 6:45pm and 6:55pm for a 7pm start. Thirteen groups, led by experienced runners, cover a wide range of distances and paces.</p><p>Distances are usually 3–8 miles, with groups ranging from around 12 minutes per mile to below 7:30 minutes per mile. New runners can try one session free before joining.</p><Link className="button button-dark" href="/join">Plan your first run</Link><h3>Thursday training</h3><p><strong>Track:</strong> Structured sessions at 8pm at Norman Park Track, with a £6 track charge and free PWR coaching. Summer focuses on 5K and 10K speed; winter includes marathon-focused groups.</p><p><strong>Morning intervals:</strong> Informal sessions meet at Hook Lane car park at 8:55am for a 9am start.</p><p><strong>Circuits:</strong> During summer, relaxed, coach-led sessions at the Darrick Wood grass track at 6:45pm.</p><h3>Social runs</h3><p>Club members organise Thursday and Sunday morning long social runs from Willett Rec, with groups formed around distance and pace on the day.</p><a href="https://www.pettswoodrunners.org/weekly-runs.html">More training information <span aria-hidden="true">▶</span></a></div><aside className="info-box"><p className="eyebrow">THE ESSENTIALS</p><h3>Meet us at the Rec</h3><p><strong>Tuesday evenings</strong><br />Meet 6:45–6:55pm<br />Run starts at 7pm</p><p>Willett Recreation Ground<br />Crossway, Petts Wood<br />BR5 1PE</p><p><a href="https://www.pettswoodrunners.org/location.html">Find the meeting point <span aria-hidden="true">▶</span></a></p></aside></section>
    </>
  );
}
