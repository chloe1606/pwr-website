import Link from "next/link";

const cards = [
  { n: "01", label: "FIND YOUR PEOPLE", title: "Run with us", text: "Easy miles, faster miles, chatty miles. There’s a group for you on club night.", href: "/weekly-runs", link: "Explore weekly runs", color: "sage" },
  { n: "02", label: "START SOMEWHERE", title: "New to running?", text: "Starting out or starting again? Our friendly beginners’ course is here for you.", href: "/beginners", link: "For beginners", color: "peach" },
  { n: "03", label: "SOMETHING TO AIM FOR", title: "Make a day of it", text: "From local trails to race-day cheers, there’s always more to running together.", href: "/events", link: "Discover events", color: "yellow" },
];

export default function Home() {
  return (
    <>
      <section className="hero">
        <div className="wrap hero-grid">
          <div className="hero-copy">
            <p className="eyebrow"><span className="dot" /> YOUR LOCAL RUNNING CLUB · PETTS WOOD</p>
            <h1>Find your<br /><em>stride.</em><br />Find your people.</h1>
            <p className="hero-intro">More than a running club. We’re a friendly bunch who believe a good run is even better together.</p>
            <div className="actions"><Link className="button button-dark" href="/join">Come run with us <span aria-hidden="true">↗</span></Link><Link className="text-link" href="/weekly-runs">See our weekly runs <span aria-hidden="true">→</span></Link></div>
            <div className="hero-note"><span className="note-icon" aria-hidden="true">✳</span><span><strong>All paces. All kinds of people.</strong><br />One lovely corner of south-east London.</span></div>
          </div>
          <div className="hero-visual" role="img" aria-label="Illustration of a path winding through woodland">
            <div className="visual-top"><span>OUT HERE, TOGETHER</span><span>51°23&apos; N &nbsp; 0°04&apos; E</span></div>
            <div className="visual-caption"><span className="caption-sun">✳</span><span>A little fresh air<br /><strong>goes a long way.</strong></span></div>
            <div className="visual-label">PETTS WOOD, LONDON <span>↗</span></div>
          </div>
        </div>
      </section>

      <div className="ticker" aria-label="Club values"><div className="wrap ticker-inner"><span>GOOD RUNS</span><i>✳</i><span>GOOD PEOPLE</span><i>✳</i><span>GOOD TOGETHER</span><i>✳</i><span>ALL PACES WELCOME</span></div></div>

      <section className="section wrap">
        <div className="section-heading"><div><p className="eyebrow">A PLACE FOR EVERY PACE</p><h2>There’s room for you<br /><em>on the run.</em></h2></div><p>Whether you’re chasing a personal best or simply a bit of headspace, there’s a place for you here.</p></div>
        <div className="card-grid">{cards.map(card => <article className={`feature-card ${card.color}`} key={card.n}><div className="card-top"><span>{card.label}</span><span>{card.n} / 03</span></div><div className="card-symbol" aria-hidden="true">{card.n === "01" ? "↗" : card.n === "02" ? "✳" : "✦"}</div><h3>{card.title}</h3><p>{card.text}</p><Link className="card-link" href={card.href}>{card.link} <span aria-hidden="true">↗</span></Link></article>)}</div>
      </section>

      <section className="club-night">
        <div className="wrap club-grid"><div><p className="eyebrow light-eyebrow">THE WEEKLY GET-TOGETHER</p><h2>Tuesday is<br /><em>better together.</em></h2><p>Our club night is the heart of PWR. Turn up, meet your group and head out for a run with good company.</p><Link className="button button-cream" href="/weekly-runs">All about club night <span aria-hidden="true">↗</span></Link></div><div className="night-details"><p className="detail-label">THE REGULAR PLAN <span>01 / 01</span></p><div><span>WHEN</span><strong>Tuesdays<br />Meet 6:45–6:55pm</strong></div><div><span>WHERE</span><strong>Willett Recreation Ground<br /><small>Petts Wood</small></strong></div><div><span>THE BEST BIT</span><strong>Your first run is free.</strong></div></div></div>
      </section>

      <section className="section wrap welcome"><p className="eyebrow">COME AS YOU ARE</p><h2>Good company.<br /><em>Great running.</em></h2><p>We’ve been bringing local runners together since 2006. Whatever running looks like for you, we’d love to meet you.</p><Link className="button button-dark" href="/about">Get to know PWR <span aria-hidden="true">↗</span></Link></section>
    </>
  );
}
