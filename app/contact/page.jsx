import Action from "../../components/Action";
import { Arrow } from "../../components/Icons";
import { CONTACT } from "../../lib/content";
import { pageMetadata } from "../../lib/seo";
export const metadata = pageMetadata("/contact/", "Contact for Construction & Repair", "Call or email KT Quality Builders to discuss construction, repair or restoration work, or start a project inquiry online.");
export default function Contact() {
  return (
    <main id="main" className="contact-page wrap section-pad">
      <div className="contact-composition">
        <section className="contact-content">
          <h1>
            Let’s talk
            <br />
            construction.
          </h1>
          <p className="lead-copy">
            Tell us what you need built, repaired or improved, and where the
            work is located.
          </p>
          <div className="contact-methods">
            <a href={CONTACT.tel}>
              <span>
                <small>Phone</small>
                <strong>{CONTACT.phone}</strong>
              </span>
              <Arrow />
            </a>
            <a href={`mailto:${CONTACT.email}`}>
              <span>
                <small>Email</small>
                <strong>{CONTACT.email}</strong>
              </span>
              <Arrow />
            </a>
            <div>
              <span>
                <small>Company contact</small>
                <strong>{CONTACT.name}</strong>
              </span>
            </div>
          </div>
          <Action href="/inquiry/" className="button button-dark">
            Prepare a project inquiry
          </Action>
        </section>
        <figure className="contact-photo scene-reveal">
          <img
            src="/assets/editorial-steel-1200.webp"
            srcSet="/assets/editorial-steel-640.webp 640w, /assets/editorial-steel-1200.webp 1200w"
            sizes="(max-width: 768px) 100vw, 50vw"
            alt="A steel frame under construction"
            width="1400"
            height="2100"
            fetchPriority="high"
            decoding="async"
          />
        </figure>
      </div>
    </main>
  );
}
