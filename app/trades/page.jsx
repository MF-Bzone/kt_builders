import Action from "../../components/Action";
import TradeCatalog from "../../components/TradeCatalog";
import { pageMetadata } from "../../lib/seo";
export const metadata = pageMetadata("/trades/", "Construction Trades & Services", "Explore nine KT Quality Builders trade areas, including concrete, structural steel, masonry, roofing, waterproofing, glazing, flooring and finishes.");
export default function Trades() {
  return (
    <main id="main" className="trades-page wrap section-pad">
      <section className="page-intro">
        <h1>Construction trades.</h1>
        <p className="lead-copy">
          Explore nine areas of construction, restoration and repair. Find the
          trade that fits your project, or tell us what you need.
        </p>
        <p>Trade images are illustrative references, not a KT project portfolio.</p>
      </section>
      <section
        className="trade-catalog"
        id="catalog"
        aria-label="Construction trade areas"
      >
        <TradeCatalog />
      </section>
      <div className="catalog-bottom">
        <h2>Not sure which trade fits?</h2>
        <Action href="/contact/">Ask about your scope</Action>
      </div>
    </main>
  );
}
