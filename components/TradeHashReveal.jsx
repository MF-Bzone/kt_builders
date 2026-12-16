"use client";

import { useEffect } from "react";
import { TRADES } from "../lib/content";

export default function TradeHashReveal() {
  useEffect(() => {
    const revealHash = () => {
      let slug;
      try {
        slug = decodeURIComponent(window.location.hash.slice(1));
      } catch {
        return;
      }
      if (!TRADES.some((trade) => trade.slug === slug)) return;
      const details = document.getElementById(slug)?.querySelector("details");
      if (details) details.open = true;
    };
    revealHash();
    window.addEventListener("hashchange", revealHash);
    return () => window.removeEventListener("hashchange", revealHash);
  }, []);
  return null;
}
