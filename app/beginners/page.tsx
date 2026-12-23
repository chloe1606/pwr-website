import type { Metadata } from "next";

export const metadata: Metadata = { title: "Beginners" };

export default function Beginners() {
  return (
    <>
      <section className="page-hero"><div className="wrap"><p className="eyebrow">START SOMEWHERE</p><h1>Every runner<br /><em>starts somewhere.</em></h1><p>New to running or finding your way back? You don’t have to do it alone.</p></div></section>
      <section className="section wrap content-grid"><div><p className="eyebrow">BEGINNERS AT PWR</p><h2>Small steps, good company.</h2><p>Our free beginners’ course is designed for people starting or returning to running. Friendly, qualified leaders are there to help you build confidence alongside others on the same journey.</p><p>All you need to get started is comfortable training shoes. Runners must be at least 13; anyone under 18 needs to be accompanied by an adult friend or family member.</p><h3>When is the next course?</h3><p>Course dates are shared when available. Get in touch with the coaching team or visit the club’s course page for the latest information.</p><a className="button button-dark" href="mailto:coach@pettswoodrunners.org">Ask about beginners <span aria-hidden="true">↗</span></a></div><aside className="info-box"><p className="eyebrow">GOOD TO KNOW</p><h3>Come as you are.</h3><p>No fancy kit or previous running experience required. Just bring comfortable shoes and a willingness to give it a go.</p><p><a href="https://www.pettswoodrunners.org/beginners-course.html">Beginners’ course updates ↗</a></p></aside></section>
    </>
  );
}
