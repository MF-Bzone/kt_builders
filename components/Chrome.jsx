"use client";
import { Component } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV, CONTACT } from "../lib/content";
import { Arrow, Up } from "./Icons";
const normalized = (p) => p.replace(/\/$/, "") || "/";
class HeaderView extends Component {
  state = { open: false };
  menu = null;
  toggle = null;
  close = (focus = false) => {
    this.setState({ open: false }, () => {
      if (focus) this.toggle?.focus();
    });
  };
  syncOverlay = (open) => {
    document.body.classList.toggle("menu-open", open);
    for (const selector of [
      ".route-content",
      ".site-footer",
      ".back-top",
      ".skip-link",
      ".brand",
      ".desktop-nav",
      ".header-action",
    ]) {
      const element = document.querySelector(selector);
      if (element) element.inert = open;
    }
  };
  key = (e) => {
    if (!this.state.open) return;
    if (e.key === "Escape") {
      e.preventDefault();
      this.close(true);
      return;
    }
    if (e.key !== "Tab") return;
    const stops = [this.toggle, ...this.menu.querySelectorAll("a")];
    const first = stops[0],
      last = stops[stops.length - 1];
    if (!stops.includes(document.activeElement)) {
      e.preventDefault();
      (e.shiftKey ? last : first)?.focus();
    } else if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };
  resize = () => {
    if (window.innerWidth > 900 && this.state.open) this.close();
  };
  componentDidMount() {
    document.addEventListener("keydown", this.key);
    window.addEventListener("resize", this.resize);
  }
  componentDidUpdate(prev, old) {
    if (prev.path !== this.props.path && this.state.open) this.close();
    if (old.open !== this.state.open) {
      this.syncOverlay(this.state.open);
      if (this.state.open) this.menu?.querySelector("a")?.focus();
    }
  }
  componentWillUnmount() {
    document.removeEventListener("keydown", this.key);
    window.removeEventListener("resize", this.resize);
    this.syncOverlay(false);
  }
  render() {
    const { open } = this.state;
    const current = (href) =>
      normalized(href) === normalized(this.props.path) ? "page" : undefined;
    return (
      <>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <header className="site-header">
          <Link
            className="brand"
            href="/"
            prefetch={false}
            aria-label="KT Quality Builders home"
            onClick={() => this.close()}
          >
            <span className="brand-image">
              <img
                src="/assets/kt-logo-symbol.png"
                alt=""
                width="342"
                height="283"
              />
            </span>
            <span className="brand-type">
              KT QUALITY <small>BUILDERS</small>
            </span>
          </Link>
          <nav className="desktop-nav" aria-label="Primary">
            {NAV.slice(0, 4).map(([label, href]) => (
              <Link key={href} href={href} prefetch={false} aria-current={current(href)}>
                {label}
              </Link>
            ))}
          </nav>
          <Link
            className="header-action"
            href="/inquiry/"
            prefetch={false}
            aria-current={current("/inquiry/")}
          >
            <span>Start a project</span>
            <Arrow />
          </Link>
          <button
            ref={(el) => (this.toggle = el)}
            className="menu-toggle"
            type="button"
            aria-controls="mobile-menu"
            aria-expanded={open}
            aria-label={open ? "Close navigation" : "Open navigation"}
            onClick={() => this.setState((s) => ({ open: !s.open }))}
          >
            <span />
            <span />
          </button>
          <div className="reading-progress" aria-hidden="true" />
        </header>
        <nav
          ref={(el) => (this.menu = el)}
          className="mobile-menu"
          id="mobile-menu"
          aria-label="Mobile"
          hidden={!open}
        >
          {NAV.map(([label, href]) => (
            <Link
              key={href}
              href={href}
              prefetch={false}
              aria-current={current(href)}
              onClick={() => this.close()}
            >
              {label}
              <Arrow />
            </Link>
          ))}
        </nav>
      </>
    );
  }
}
export function Header() {
  return <HeaderView path={usePathname() || "/"} />;
}
function returnToTop() {
  // Move focus out of the disappearing control, without interrupting the scroll.
  document.querySelector(".site-header .brand")?.focus({ preventScroll: true });
  window.scrollTo({
    top: 0,
    behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
      ? "instant"
      : "smooth",
  });
}
export function Footer() {
  const path = usePathname() || "/";
  return (
    <>
      <footer className="site-footer">
        <div className="footer-head">
          <Link className="footer-title" href="/" prefetch={false}>
            KT Quality Builders.
          </Link>
          <div className="footer-contact">
            <a href={CONTACT.tel}>{CONTACT.phone}</a>
            <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
          </div>
        </div>
        <div className="footer-bottom">
          <nav aria-label="Footer">
            {NAV.map(([label, href]) => (
              <Link
                key={href}
                href={href}
                prefetch={false}
                aria-current={
                  normalized(href) === normalized(path) ? "page" : undefined
                }
              >
                {label}
              </Link>
            ))}
          </nav>
          <span>
            &#169; {new Date().getFullYear()} KT Quality Builders.
          </span>{" "}
        </div>
      </footer>
      <button
        className="back-top"
        type="button"
        aria-label="Back to top"
        onClick={returnToTop}
      >
        <Up />
      </button>
    </>
  );
}
