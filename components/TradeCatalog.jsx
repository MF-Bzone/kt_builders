import { TRADES } from "../lib/content";
import Action from "./Action";
import TradeHashReveal from "./TradeHashReveal";

export default function TradeCatalog() {
  return (
    <div className="trade-directory">
      <TradeHashReveal />
      {TRADES.map((trade, index) => (
        <article key={trade.slug} className="trade-entry" id={trade.slug}>
          <div className="trade-entry-copy">
            <h2>{trade.name}</h2>
            <p>{trade.description}</p>
            <details className="trade-entry-detail">
              <summary>About this trade</summary>
              <p>{trade.detail}</p>
            </details>
            <Action href={`/inquiry/?trade=${encodeURIComponent(trade.name)}`}>
              Start a {trade.name.toLowerCase()} inquiry
            </Action>
          </div>
          <figure className="trade-entry-photo">
            <div className="trade-entry-image">
              <img
                src={trade.image}
                srcSet={trade.srcSet}
                sizes="(max-width: 600px) 100vw, (max-width: 1100px) 50vw, 33vw"
                alt=""
                width={trade.width}
                height={trade.height}
                style={{
                  objectPosition: trade.objectPosition,
                  transform: `scale(${trade.cropScale || 1})`,
                  transformOrigin: trade.cropOrigin || "50% 50%",
                }}
                loading={index === 0 ? "eager" : "lazy"}
                fetchPriority={index === 0 ? "high" : undefined}
                decoding="async"
              />
            </div>
          </figure>
        </article>
      ))}
    </div>
  );
}
