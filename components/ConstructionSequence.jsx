"use client";
import { Component } from "react";
import { TRADES } from "../lib/content";

const clamp = (value) => Math.max(0, Math.min(1, value));
const last = TRADES.length - 1;

export default class ConstructionSequence extends Component {
  state = { mode: "manual", ready: false, paused: false, playing: false };
  section = null;
  front = null;
  back = null;
  label = null;
  count = null;
  segments = [];
  cache = new Map();
  frontIndex = -1;
  backIndex = -1;
  manualIndex = 0;
  targetPosition = 0;
  activeIndex = 0;
  loadTicket = 0;
  raf = 0;
  timer = null;
  nearby = false;

  componentDidMount() {
    this.motion = matchMedia("(prefers-reduced-motion: reduce)");
    this.pointer = matchMedia("(hover: hover) and (pointer: fine)");
    this.motion.addEventListener("change", this.selectMode);
    this.pointer.addEventListener("change", this.selectMode);
    window.addEventListener("scroll", this.schedule, { passive: true });
    window.addEventListener("resize", this.schedule, { passive: true });
    if ("IntersectionObserver" in window) {
      this.observer = new IntersectionObserver(
        ([entry]) => {
          this.nearby = entry.isIntersecting;
          if (this.nearby) {
            if (this.state.mode === "manual") this.showManual(this.manualIndex);
            else this.schedule();
          }
          else {
            cancelAnimationFrame(this.raf);
            this.raf = 0;
            this.stopPlayback();
          }
        },
        { rootMargin: "300px 0px" },
      );
      this.observer.observe(this.section);
    } else this.nearby = true;
    this.selectMode();
  }

  componentWillUnmount() {
    this.motion?.removeEventListener("change", this.selectMode);
    this.pointer?.removeEventListener("change", this.selectMode);
    window.removeEventListener("scroll", this.schedule);
    window.removeEventListener("resize", this.schedule);
    this.observer?.disconnect();
    cancelAnimationFrame(this.raf);
    clearInterval(this.timer);
    this.loadTicket++;
  }

  preload = (index) => {
    if (index < 0 || index > last) return Promise.resolve(false);
    if (!this.cache.has(index)) {
      const image = new Image();
      image.src = TRADES[index].image;
      this.cache.set(
        index,
        image
          .decode()
          .then(() => true)
          .catch(() => false),
      );
    }
    return this.cache.get(index);
  };

  setLabel = (index) => {
    if (this.activeIndex === index) return;
    this.activeIndex = index;
    if (this.label) this.label.textContent = TRADES[index].name;
    if (this.count) this.count.textContent = `${index + 1} / ${TRADES.length}`;
    if (this.sourceLabel) {
      this.sourceLabel.textContent = TRADES[index].sourceLabel || "";
      this.sourceLabel.hidden = !TRADES[index].sourceLabel;
    }
  };

  setSegments = (progress) => {
    this.segments.forEach((fill, index) => {
      if (fill)
        fill.style.transform = `scaleX(${clamp(progress * TRADES.length - index)})`;
    });
  };

  paint = (position) => {
    const base = Math.min(last, Math.floor(position));
    const next = Math.min(last, base + 1);
    if (this.frontIndex !== base || this.backIndex !== next) return;
    const mix = next === base ? 0 : clamp(position - base);
    this.front.style.transform = `scale(${((TRADES[base].cropScale || 1) * (1.015 + mix * 0.02)).toFixed(4)})`;
    this.back.style.transform = `scale(${((TRADES[next].cropScale || 1) * (1.035 - mix * 0.02)).toFixed(4)})`;
    this.back.style.clipPath = `inset(0 ${(100 - mix * 100).toFixed(2)}% 0 0)`;
    this.back.style.opacity = String(0.35 + mix * 0.65);
    this.setLabel(Math.min(last, Math.round(position)));
    this.setSegments(position / last);
  };

  showPosition = (position) => {
    this.targetPosition = position;
    const base = Math.min(last, Math.floor(position));
    const next = Math.min(last, base + 1);
    if (this.frontIndex === base && this.backIndex === next) {
      this.paint(position);
      return;
    }
    const ticket = ++this.loadTicket;
    Promise.all([this.preload(base), this.preload(next)]).then(
      ([frontReady, backReady]) => {
        if (
          ticket !== this.loadTicket ||
          !frontReady ||
          !backReady ||
          !this.section
        )
          return;
        this.frontIndex = base;
        this.backIndex = next;
        this.front.src = TRADES[base].image;
        this.back.src = TRADES[next].image;
        this.front.classList.toggle(
          "is-reference-screenshot",
          Boolean(TRADES[base].referenceScreenshot),
        );
        this.back.classList.toggle(
          "is-reference-screenshot",
          Boolean(TRADES[next].referenceScreenshot),
        );
        this.front.style.objectPosition = TRADES[base].objectPosition;
        this.back.style.objectPosition = TRADES[next].objectPosition;
        this.front.style.transformOrigin = TRADES[base].cropOrigin || "50% 50%";
        this.back.style.transformOrigin = TRADES[next].cropOrigin || "50% 50%";
        this.paint(this.targetPosition);
        this.preload(base - 1);
        this.preload(next + 1);
      },
    );
  };

  showManual = (index) => {
    const ticket = ++this.loadTicket;
    this.preload(index).then((ready) => {
      if (!ready || ticket !== this.loadTicket || !this.section) return;
      this.frontIndex = index;
      this.backIndex = index;
      this.front.src = TRADES[index].image;
      this.front.classList.toggle(
        "is-reference-screenshot",
        Boolean(TRADES[index].referenceScreenshot),
      );
      this.front.style.objectPosition = TRADES[index].objectPosition;
      this.front.style.transformOrigin = TRADES[index].cropOrigin || "50% 50%";
      this.front.style.transform = `scale(${TRADES[index].cropScale || 1})`;
      this.back.style.clipPath = "inset(0 100% 0 0)";
      this.back.style.opacity = "0";
      this.setLabel(index);
      this.setSegments((index + 1) / TRADES.length);
    });
    this.preload((index + 1) % TRADES.length);
    this.preload((index - 1 + TRADES.length) % TRADES.length);
  };

  stopPlayback = () => {
    clearInterval(this.timer);
    this.timer = null;
    if (this.state.playing) this.setState({ playing: false });
  };

  selectMode = () => {
    this.stopPlayback();
    cancelAnimationFrame(this.raf);
    this.raf = 0;
    const mode =
      !this.motion.matches && this.pointer.matches ? "scroll" : "manual";
    this.manualIndex = this.activeIndex;
    this.setState({ mode, ready: true, paused: false }, () => {
      if (mode === "scroll") this.schedule();
      else if (this.nearby) this.showManual(this.manualIndex);
    });
  };

  schedule = () => {
    if (
      this.nearby &&
      !this.raf &&
      this.state.mode === "scroll" &&
      !this.state.paused
    ) {
      this.raf = requestAnimationFrame(this.update);
    }
  };

  update = () => {
    this.raf = 0;
    if (!this.nearby || this.state.mode !== "scroll" || this.state.paused)
      return;
    const rect = this.section.getBoundingClientRect();
    const header = document.querySelector(".site-header")?.offsetHeight || 0;
    const available = Math.max(1, innerHeight - header);
    const progress = clamp(
      (innerHeight - rect.top) / (available + rect.height),
    );
    this.showPosition(progress * last);
  };

  step = (direction) => {
    this.stopPlayback();
    this.manualIndex =
      (this.manualIndex + direction + TRADES.length) % TRADES.length;
    this.showManual(this.manualIndex);
  };

  toggle = () => {
    if (this.state.mode === "scroll") {
      this.setState(
        (previous) => ({ paused: !previous.paused }),
        this.schedule,
      );
      return;
    }
    if (this.state.playing) {
      this.stopPlayback();
      return;
    }
    this.setState({ playing: true });
    this.timer = setInterval(() => {
      this.manualIndex = (this.manualIndex + 1) % TRADES.length;
      this.showManual(this.manualIndex);
    }, 2600);
  };

  render() {
    const { mode, ready, paused, playing } = this.state;
    return (
      <section
        ref={(element) => (this.section = element)}
        className="construction-sequence"
        aria-labelledby="sequence-heading"
        data-mode={mode}
      >
        <div className="sequence-images" aria-hidden="true">
          <img
            ref={(element) => (this.front = element)}
            className="sequence-media sequence-front"
            src="/assets/trades/concrete-640.webp"
            width={TRADES[0].width}
            height={TRADES[0].height}
            style={{ objectPosition: TRADES[0].objectPosition }}
            alt=""
            loading="lazy"
            decoding="async"
          />
          <img
            ref={(element) => (this.back = element)}
            className="sequence-media sequence-next"
            src="/assets/trades/steel-640.webp"
            width={TRADES[1].width}
            height={TRADES[1].height}
            style={{ objectPosition: TRADES[1].objectPosition }}
            alt=""
            loading="lazy"
            decoding="async"
          />
        </div>
        <div className="sequence-shade" aria-hidden="true" />
        <div className="sequence-content wrap">
          <h2 id="sequence-heading">
            From material
            <br />
            to structure.
          </h2>
          <p>
            Explore the materials and finishes behind our construction trades.
          </p>
        </div>
        <div className="sequence-footer wrap">
          <div className="sequence-steps" aria-hidden="true">
            {TRADES.map((trade, index) => (
              <span className="sequence-step" key={trade.slug}>
                <span ref={(element) => (this.segments[index] = element)} />
              </span>
            ))}
          </div>
          <div className="sequence-controls">
            {mode === "manual" && (
              <>
                <button
                  className="sequence-toggle"
                  type="button"
                  onClick={() => this.step(-1)}
                  aria-label="Previous trade"
                >
                  Previous
                </button>
                <button
                  className="sequence-toggle"
                  type="button"
                  onClick={() => this.step(1)}
                  aria-label="Next trade"
                >
                  Next
                </button>
              </>
            )}
            {ready && (
              <button
                className="sequence-toggle"
                type="button"
                onClick={this.toggle}
              >
                {mode === "scroll"
                  ? paused
                    ? "Resume scroll motion"
                    : "Pause scroll motion"
                  : playing
                    ? "Pause sequence"
                    : "Play sequence"}
              </button>
            )}
          </div>
        </div>
      </section>
    );
  }
}
