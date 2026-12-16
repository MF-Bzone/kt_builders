import Action from "../../components/Action";
import { pageMetadata } from "../../lib/seo";
export const metadata = pageMetadata("/about/", "About Our Construction Approach", "Learn how KT Quality Builders approaches construction, restoration and repair across structural, exterior and interior trade areas.");
export default function About() {
  return (
    <main id="main" className="about-page">
      <section className="about-hero wrap section-pad">
        <div className="about-copy">
          <h1>
            Construction
            <br />
            starts here.
          </h1>
          <p className="lead-copy">
            KT Quality Builders brings construction, restoration and repair work
            together across nine building trades.
          </p>
          <Action href="/trades/">Explore our trade areas</Action>
        </div>
        <figure className="about-photo scene-reveal">
          <img
            src="/assets/editorial-hero-1200.webp"
            srcSet="/assets/editorial-hero-640.webp 640w, /assets/editorial-hero-1200.webp 1200w, /assets/editorial-hero-1600.webp 1600w"
            sizes="(max-width: 768px) 100vw, 50vw"
            alt="Architectural forms built from concrete"
            width="2200"
            height="1467"
            fetchPriority="high"
            decoding="async"
          />
        </figure>
      </section>
      <section className="about-details">
        <div className="wrap section-pad about-detail-grid">
          <h2>
            From the material
            <br />
            to the scope.
          </h2>
          <div>
            <p>
              Tell us what you need built, repaired or improved. A description
              of the work, the project location and your preferred timing are
              enough to start a conversation about the scope.
            </p>
            <div className="about-links">
              <Action href="/trades/">Explore all trades</Action>
              <Action href="/contact/">Get in touch</Action>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
