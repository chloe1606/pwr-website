import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Join PWR" };

export default function Join() {
  return (
    <>
      <section className="page-hero"><div className="wrap"><p className="eyebrow">YOU’RE INVITED</p><h1>Come for a run.<br /><em>Stay for the people.</em></h1><p>Curious about joining? The best way to get to know us is to come along for a free first run.</p></div></section>
      <section className="section wrap content-grid">
        <div>
          <p className="eyebrow">YOUR FIRST STEPS</p>
          <h2 id="your-first-tuesday">Your first Tuesday</h2>
          <p>A little preparation, then you can simply come along and enjoy a run with us.</p>
          <ol>
            <li><strong>Say hello.</strong> Email the Membership Secretary to arrange a trial Tuesday night. Tell us a little about your running and ask which group might suit you.</li>
            <li><strong>Get ready.</strong> Wear comfortable running shoes and clothes suited to the weather. Bring water if you need it.</li>
            <li><strong>Meet us at the Rec.</strong> Come to Willett Recreation Ground between 6:45pm and 6:55pm; the run starts at 7pm. <Link href="/knowledge-base/location">Find the meeting point <span aria-hidden="true">▶</span></Link></li>
            <li><strong>Choose your group.</strong> There are 13 paced groups, usually covering 3–8 miles at paces from around 12 minutes per mile to below 7:30. Ask about a group that feels right for you.</li>
            <li><strong>Enjoy your run.</strong> Your first Tuesday session is free. If you decide to join afterwards, complete the application and payment.</li>
          </ol>
          <a className="button button-dark" href="mailto:membership@pettswoodrunners.org?subject=Trying%20a%20free%20run">Arrange a free run</a>
          <h3>Just getting started?</h3>
          <p>Our free beginners’ course could be a great place to begin. <Link href="/beginners">Find out about beginners <span aria-hidden="true">▶</span></Link></p>
        </div>
        <aside className="info-box">
          <p className="eyebrow">MEMBERSHIP</p>
          <h3>Good to know</h3>
          <p><strong>First claim:</strong> £37<br /><strong>Second claim:</strong> £15</p>
          <p>Membership runs from joining until 31 March. Membership is for adults aged 18 and over.</p>
          <p><a href="https://www.pettswoodrunners.org/membership.html">View membership details <span aria-hidden="true">▶</span></a></p>
          <p><a href="mailto:membership@pettswoodrunners.org">membership@pettswoodrunners.org</a></p>
        </aside>
      </section>
    </>
  );
}
