import Link from "next/link";
import Action from "../components/Action";
import { Arrow } from "../components/Icons";
import ConstructionSequence from "../components/ConstructionSequence";
import { TRADES } from "../lib/content";

function TradeBoard() {
  return (
    <>
      <div className="trade-grid">
        {TRADES.map((trade) => (
          <Link
            className="trade-index-row"
            href={`/trades/#${trade.slug}`}
            prefetch={false}
            aria-label={`Explore ${trade.name}`}
            key={trade.slug}
          >
            <span className="trade-index-thumb">
              <img
                src={trade.image}
                srcSet={trade.srcSet}
                sizes="(max-width: 600px) 96px, (max-width: 1100px) 50vw, 33vw"
                alt=""
                loading="lazy"
                width={trade.width}
                height={trade.height}
                style={{
                  objectPosition: trade.objectPosition,
                  transform: `scale(${trade.cropScale || 1})`,
                  transformOrigin: trade.cropOrigin || "50% 50%",
                }}
              />
            </span>
            <h3>{trade.name}</h3>
            <Arrow />
          </Link>
        ))}
      </div>
    </>
  );
}

export default function Home() {
  return (
    <main id="main" className="home-page">
      <section className="home-hero">
        <div className="hero-depth" aria-hidden="true">
          <img
            src="/assets/editorial-hero-1600.webp"
            srcSet="/assets/editorial-hero-640.webp 640w, /assets/editorial-hero-1200.webp 1200w, /assets/editorial-hero-1600.webp 1600w, /assets/editorial-hero-2200.webp 2200w"
            sizes="100vw"
            alt=""
            width="2200"
            height="1467"
            fetchPriority="high"
            decoding="async"
          />
        </div>
        <div className="home-hero-shade" aria-hidden="true" />
        <div className="home-hero-copy">
          <h1>
            <span>Construction in motion.</span>
          </h1>
          <p>
            Construction, restoration and repair
            <br />
            across essential building trades.
          </p>
          <div className="home-hero-actions">
            <Action href="/inquiry/" className="button button-lime">
              Discuss your project
            </Action>
          </div>
        </div>
        <div className="home-hero-floor">
          <span></span>
          <a href="#home-trades" className="hero-explore">
            Explore the trades <Arrow />
          </a>
        </div>
      </section>
      <section className="intro-section section-pad wrap">
        <h2>
          Built around
          <br />
          your project.
        </h2>
        <div className="intro-summary">
          <p>
            KT Quality Builders brings structural, exterior and interior
            construction services together. From new work to repairs and
            improvements, tell us what your property needs.
          </p>
          <Action href="/about/">About the company</Action>
        </div>
      </section>
      <section
        className="capabilities-section section-pad wrap"
        id="home-trades"
      >
        <div className="section-heading">
          <h2>Our construction trades</h2>
          <Action href="/trades/">Explore the trades</Action>
        </div>
        <TradeBoard />
      </section>
      <ConstructionSequence />
      <section className="material-feature wrap section-pad">
        <figure className="feature-photo scene-reveal">
          <img
            src="/assets/editorial-steel-1200.webp"
            srcSet="/assets/editorial-steel-640.webp 640w, /assets/editorial-steel-1200.webp 1200w"
            sizes="(max-width: 768px) 100vw, 50vw"
            alt="Steel framing and a crane at a construction site"
            width="1400"
            height="2100"
            loading="lazy"
            decoding="async"
          />
        </figure>
        <div className="feature-copy">
          <h2>
            Start with
            <br />
            the scope.
          </h2>
          <p>
            Tell us what you need built, repaired or improved. Share the project
            location, the work involved and your preferred timing. A brief
            description is enough to get started.
          </p>
          <Action href="/inquiry/" className="button button-dark">
            Prepare an inquiry
          </Action>
        </div>
      </section>
    </main>
  );
}
