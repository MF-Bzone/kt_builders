"use client";
import { Component } from "react";
const clamp = (n, min = 0, max = 1) => Math.min(max, Math.max(min, n));
export default class MotionRuntime extends Component {
  marker = null;
  componentDidMount() {
    const root = this.marker.parentElement;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    const fine = matchMedia("(hover: hover) and (pointer: fine)");
    const ctrl = new AbortController();
    const signal = ctrl.signal;
    const hero = root.querySelector(".home-hero");
    const progress = document.querySelector(".reading-progress");
    const top = document.querySelector(".back-top");
    let raf = 0;
    let pointerX = 0,
      pointerY = 0,
      x = 0,
      y = 0,
      heroVisible = true;
    const update = () => {
      raf = 0;
      const vh = window.innerHeight;
      const scroll = window.scrollY;
      const max = Math.max(1, document.documentElement.scrollHeight - vh);
      progress?.style.setProperty("--reading", String(clamp(scroll / max)));
      top?.classList.toggle("is-visible", scroll > Math.max(360, vh * 0.6));
      if (!reduce.matches) {
        if (hero && heroVisible) {
          const r = hero.getBoundingClientRect();
          const p = clamp(-r.top / Math.max(1, r.height));
          hero.style.setProperty("--hero-scroll", `${p * 80}px`);
          x += (pointerX - x) * 0.13;
          y += (pointerY - y) * 0.13;
          hero.style.setProperty("--pointer-x", `${x.toFixed(2)}px`);
          hero.style.setProperty("--pointer-y", `${y.toFixed(2)}px`);
          if (Math.abs(pointerX - x) + Math.abs(pointerY - y) > 0.15)
            schedule();
        }
      }
    };
    function schedule() {
      if (!raf) raf = requestAnimationFrame(update);
    }
    const reset = () => {
      pointerX = pointerY = x = y = 0;
      hero?.style.setProperty("--pointer-x", "0px");
      hero?.style.setProperty("--pointer-y", "0px");
      hero?.style.setProperty("--hero-scroll", "0px");
      schedule();
    };
    window.addEventListener("scroll", schedule, { passive: true, signal });
    window.addEventListener("resize", schedule, { passive: true, signal });
    reduce.addEventListener("change", reset, { signal });
    fine.addEventListener("change", reset, { signal });
    if (hero) {
      hero.addEventListener(
        "pointermove",
        (e) => {
          if (reduce.matches || !fine.matches) return;
          const r = hero.getBoundingClientRect();
          pointerX = ((e.clientX - r.left - r.width / 2) / r.width) * 50;
          pointerY = ((e.clientY - r.top - r.height / 2) / r.height) * 34;
          schedule();
        },
        { passive: true, signal },
      );
      hero.addEventListener(
        "pointerleave",
        () => {
          pointerX = pointerY = 0;
          schedule();
        },
        { signal },
      );
    }
    let observer, visibility;
    if ("IntersectionObserver" in window) {
      observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((e) => {
            if (e.isIntersecting) {
              e.target.classList.add("is-shown", "motion-arrived");
              observer.unobserve(e.target);
            }
          });
        },
        { threshold: 0.14 },
      );
      root
        .querySelectorAll(".reveal,.trade-grid,.scope-visual,.scene-reveal")
        .forEach((el) => observer.observe(el));
      if (hero) {
        visibility = new IntersectionObserver(
          ([e]) => {
            heroVisible = e.isIntersecting;
            if (heroVisible) schedule();
          },
          { threshold: 0 },
        );
        visibility.observe(hero);
      }
    }
    const resize =
      "ResizeObserver" in window ? new ResizeObserver(schedule) : null;
    resize?.observe(root);
    schedule();
    this.cleanup = () => {
      ctrl.abort();
      observer?.disconnect();
      visibility?.disconnect();
      resize?.disconnect();
      cancelAnimationFrame(raf);
      progress?.style.setProperty("--reading", "0");
      top?.classList.remove("is-visible");
    };
  }
  componentWillUnmount() {
    this.cleanup?.();
  }
  render() {
    return <span ref={(el) => (this.marker = el)} hidden aria-hidden="true" />;
  }
}
