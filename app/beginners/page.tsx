import type { Metadata } from "next";

export const metadata: Metadata = { title: "Beginners" };

export default function Beginners() {
  return (
    <>
      <section className="page-hero"><div className="wrap"><p className="eyebrow">START SOMEWHERE</p><h1>Every runner<br /><em>starts somewhere.</em></h1><p>New to running or finding your way back? You don’t have to do it alone.</p></div></section>
      <section className="section wrap content-grid"><div><p className="eyebrow">BEGINNERS AT PWR</p><h2>Small steps, good company.</h2><p>Our free eight-week spring course is designed for beginners and near-beginners, or people who used to run and want to start again. UK Athletics-qualified leaders help you progress gradually towards running for 30 minutes non-stop.</p><p>The most recent course took place in May 2026. Details of the next course will be shared once available.</p><p>Runners must be at least 13. Anyone under 18 should attend with a close friend or family member over 18.</p><h3>Before you begin</h3><p>No previous running fitness is essential, although it helps to be able to walk briskly for 10–15 minutes. Bring comfortable training shoes and check with your GP if you have concerns about exercising.</p><p>The course ends with a celebratory 5K graduation run.</p><a className="button button-dark" href="mailto:coach@pettswoodrunners.org">Ask about beginners <span aria-hidden="true">↗</span></a></div><aside className="info-box"><p className="eyebrow">GOOD TO KNOW</p><h3>Come as you are.</h3><p>The course is free. You can register on the first day with a short questionnaire and leave an email address for weekly updates.</p><p><a href="https://www.pettswoodrunners.org/beginners-course.html">Beginners’ course updates ↗</a></p></aside></section>
    </>
  );
}
