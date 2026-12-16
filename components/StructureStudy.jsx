"use client";
import { Component } from "react";
import { STRUCTURE_VIEWS } from "../lib/content";
import { StructureArt } from "./Artwork";
import { Arrow, Play } from "./Icons";
export default class StructureStudy extends Component {
  state = { active: 2, playing: false };
  root = null;
  timer = null;
  observer = null;
  stop = () => {
    clearInterval(this.timer);
    this.timer = null;
    if (this.state.playing) this.setState({ playing: false });
  };
  advance = () =>
    this.setState((s) => ({ active: (s.active + 1) % STRUCTURE_VIEWS.length }));
  toggle = () => {
    if (this.state.playing) {
      this.stop();
      return;
    }
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    this.setState({ playing: true });
    this.advance();
    this.timer = setInterval(this.advance, 4200);
  };
  visibility = () => {
    if (document.hidden) this.stop();
  };
  preference = () => {
    this.stop();
    this.forceUpdate();
  };
  componentDidMount() {
    this.motion = matchMedia("(prefers-reduced-motion: reduce)");
    this.motion.addEventListener("change", this.preference);
    document.addEventListener("visibilitychange", this.visibility);
    if ("IntersectionObserver" in window) {
      this.observer = new IntersectionObserver(([e]) => {
        if (!e.isIntersecting) this.stop();
      });
      this.observer.observe(this.root);
    }
    this.forceUpdate();
  }
  componentWillUnmount() {
    clearInterval(this.timer);
    this.observer?.disconnect();
    this.motion?.removeEventListener("change", this.preference);
    document.removeEventListener("visibilitychange", this.visibility);
  }
  render() {
    const { active, playing } = this.state;
    const view = STRUCTURE_VIEWS[active];
    return (
      <section
        className="structure-section section-pad"
        aria-labelledby="structure-heading"
      >
        <div className="structure-heading">
          <h2 id="structure-heading">See how the materials relate.</h2>
          <p>
            Explore concrete, steel and their relationship in an illustrative
            building model.
          </p>
        </div>
        <div
          ref={(el) => (this.root = el)}
          className="structure-layout"
          data-view={view.key}
        >
          <div className="structure-controls">
            <div
              className="structure-tabs"
              role="group"
              aria-label="Model view"
            >
              {STRUCTURE_VIEWS.map((v, i) => (
                <button
                  key={v.key}
                  type="button"
                  className="structure-tab"
                  aria-pressed={i === active}
                  onClick={() => {
                    this.stop();
                    this.setState({ active: i });
                  }}
                >
                  {v.label}
                  <span aria-hidden="true">
                    <Arrow />
                  </span>
                </button>
              ))}
            </div>
            <div
              className="structure-info"
              aria-live={playing ? "off" : "polite"}
            >
              <div key={view.key} className="model-info-copy">
                <h3>{view.title}</h3>
                <p>{view.description}</p>
              </div>
            </div>
            <button
              className="structure-play"
              type="button"
              aria-pressed={playing}
              disabled={this.motion?.matches || false}
              onClick={this.toggle}
            >
              <Play paused={playing} />
              {playing ? "Pause views" : "Play views"}
            </button>
          </div>
          <figure className="structure-stage">
            <div className="structure-stage-top">
              <span>Illustrative model</span>
              <span className="structure-legend">{view.legend}</span>
            </div>
            <div className="structure-viewport">
              <StructureArt />
            </div>
            <figcaption></figcaption>
          </figure>
        </div>
      </section>
    );
  }
}
