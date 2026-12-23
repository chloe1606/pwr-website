import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Join PWR" };

export default function Join() {
  return (
    <>
      <section className="page-hero"><div className="wrap"><p className="eyebrow">YOU’RE INVITED</p><h1>Come for a run.<br /><em>Stay for the people.</em></h1><p>Curious about joining? The best way to get to know us is to come along for a free first run.</p></div></section>
      <section className="section wrap content-grid"><div><p className="eyebrow">YOUR FIRST STEPS</p><h2>Let’s get you out there.</h2><ol><li><strong>Say hello.</strong> Email our membership team to arrange your free trial and tell us a little about your running.</li><li><strong>Meet the crew.</strong> We’ll help you find a group at Tuesday club night that feels right for you.</li><li><strong>Enjoy the run.</strong> If you like it, we can talk you through becoming a member.</li></ol><a className="button button-dark" href="mailto:membership@pettswoodrunners.org?subject=Trying%20a%20free%20run">Arrange a free run <span aria-hidden="true">↗</span></a><h3>Just getting started?</h3><p>Our beginners’ course could be a great place to begin. <Link href="/beginners">Find out about beginners ↗</Link></p></div><aside className="info-box"><p className="eyebrow">MEMBERSHIP</p><h3>Good to know</h3><p>Club membership is for adults aged 18 and over. The beginners’ course has different age requirements.</p><p>For current fees and membership details, <a href="https://www.pettswoodrunners.org/membership.html">visit the membership page ↗</a> or email <a href="mailto:membership@pettswoodrunners.org">membership@pettswoodrunners.org</a>.</p></aside></section>
    </>
  );
}
