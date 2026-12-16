"use client";

import { Component } from "react";
import { PUBLIC_TRADES, CONTACT } from "../lib/content";
import { Arrow } from "./Icons";
import {
  loadInquiryEndpoint,
  validateInquiry,
  submitInquiry,
} from "../lib/inquiry-submit.mjs";

const initial = {
  name: "",
  email: "",
  phone: "",
  location: "",
  description: "",
  timing: "",
  _gotcha: "",
};
const steps = [
  ["Project details", ["description"]],
  ["Contact details", ["name", "phone", "email"]],
];
const questions = [
  [
    "Which trade should I choose?",
    "Choose any trade areas that fit. If you are unsure, select Other / not sure and describe the work.",
  ],
  [
    "What details do I need?",
    "A brief project description, your name and phone number are required. Email, location, trade and timing are optional.",
  ],
  [
    "Do I need drawings to get started?",
    "No. Describe the work you need, where it is located and any timing requirements. We can discuss next steps from there.",
  ],
  [
    "What happens after I submit?",
    "When online submission is available, your inquiry is sent through our form service. KT Quality Builders can review your details and follow up using the information you provide.",
  ],
];

class FaqItem extends Component {
  details = null;
  answer = null;
  animation = null;
  targetOpen = null;

  componentWillUnmount() {
    this.animation?.cancel();
  }

  toggle = (event) => {
    if (!this.details || !this.answer) return;
    event.preventDefault();
    const opening = !(this.targetOpen ?? this.details.open);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      this.animation?.cancel();
      this.animation = null;
      this.targetOpen = null;
      this.details.open = opening;
      return;
    }
    const from = this.details.open
      ? this.answer.getBoundingClientRect().height
      : 0;
    this.animation?.cancel();
    if (opening) this.details.open = true;
    const to = opening ? this.answer.scrollHeight : 0;
    this.targetOpen = opening;
    const animation = this.answer.animate(
      [
        { height: from + "px", opacity: opening ? 0.7 : 1 },
        { height: to + "px", opacity: opening ? 1 : 0.7 },
      ],
      { duration: 320, easing: "cubic-bezier(.16,1,.3,1)", fill: "forwards" },
    );
    this.animation = animation;
    animation.onfinish = () => {
      if (this.animation !== animation) return;
      this.details.open = opening;
      animation.cancel();
      this.animation = null;
      this.targetOpen = null;
    };
  };

  render() {
    const { question, answer } = this.props;
    return (
      <details ref={(element) => (this.details = element)} className="faq-item">
        <summary onClick={this.toggle}>
          {question}
          <span className="faq-mark" aria-hidden="true" />
        </summary>
        <div ref={(element) => (this.answer = element)} className="faq-answer">
          <p>{answer}</p>
        </div>
      </details>
    );
  }
}

export default class InquiryExperience extends Component {
  state = {
    fields: { ...initial },
    trade: [],
    tradeOpen: false,
    tradeClosing: false,
    tradePosition: null,
    errors: {},
    ready: false,
    step: 0,
    submitting: false,
    sent: false,
    status: "",
    endpoint: null,
    configLoading: true,
  };
  form = null;
  heading = null;
  pending = null;
  tradeRoot = null;
  tradeTrigger = null;
  tradeOptions = null;
  tradeCloseTimer = null;
  successDialog = null;

  componentDidMount() {
    document.addEventListener("pointerdown", this.closeTradeOutside);
    window.addEventListener("resize", this.positionTradeOptions);
    window.addEventListener("scroll", this.positionTradeOptions, true);
    const selected = new URLSearchParams(window.location.search).get("trade");
    this.setState({
      ready: true,
      trade: PUBLIC_TRADES.some((item) => item.name === selected)
        ? [selected]
        : [],
    });
    const controller = new AbortController();
    this.configRequest = controller;
    this.configTimer = setTimeout(() => controller.abort(), 8000);
    loadInquiryEndpoint({ signal: controller.signal }).then((endpoint) => {
      if (this.configRequest !== controller) return;
      clearTimeout(this.configTimer);
      this.configRequest = null;
      this.setState({ endpoint, configLoading: false });
    });
  }

  componentDidUpdate(_previousProps, previousState) {
    if (this.state.tradeOpen && previousState.trade !== this.state.trade) {
      this.positionTradeOptions();
    }
    if (previousState.step !== this.state.step) clearTimeout(this.tradeCloseTimer);
  }

  componentWillUnmount() {
    document.removeEventListener("pointerdown", this.closeTradeOutside);
    window.removeEventListener("resize", this.positionTradeOptions);
    window.removeEventListener("scroll", this.positionTradeOptions, true);
    clearTimeout(this.tradeCloseTimer);
    this.pending?.abort();
    clearTimeout(this.submitTimer);
    this.configRequest?.abort();
    this.configRequest = null;
    clearTimeout(this.configTimer);
  }

  closeSuccess = () => {
    this.successDialog?.close();
    this.setState(
      {
        sent: false,
        fields: { ...initial },
        trade: [],
        step: 0,
        errors: {},
        status: "",
      },
      () => this.heading?.focus(),
    );
  };

  update = (event) => {
    const { name, value } = event.target;
    this.setState((previous) => {
      const fields = { ...previous.fields, [name]: value };
      const errors = { ...previous.errors };
      if (errors[name]) {
        const next = validateInquiry(fields)[name];
        if (next) errors[name] = next;
        else delete errors[name];
      }
      return { fields, errors, status: "" };
    });
  };

  updateTrade = (event) => {
    const { value, checked } = event.target;
    this.setState((previous) => ({
      trade: checked
        ? value === "Not sure"
          ? ["Not sure"]
          : [...previous.trade.filter((item) => item !== "Not sure" && item !== value), value]
        : previous.trade.filter((item) => item !== value),
      status: "",
    }));
  };

  closeTradeOutside = (event) => {
    if (
      this.state.tradeOpen &&
      this.tradeRoot &&
      !this.tradeRoot.contains(event.target)
    )
      this.closeTrade(false);
  };

  getTradePosition = () => {
    if (!this.tradeTrigger) return null;
    const rect = this.tradeTrigger.getBoundingClientRect();
    const header = document.querySelector(".site-header");
    const headerBottom = header?.getBoundingClientRect().bottom || 0;
    const top = Math.max(8, headerBottom + 8);
    const bottom = window.innerHeight - 8;
    const gap = 6;
    const below = Math.max(0, bottom - rect.bottom - gap);
    const above = Math.max(0, rect.top - top - gap);
    const preferredHeight = 330;
    const placement = below >= preferredHeight || below >= above ? "below" : "above";
    const available = Math.floor(placement === "below" ? below : above);
    // Extremely short viewports use an in-flow disclosure rather than an unusable popover.
    if (available < 160 || this.state.tradePosition?.placement === "inline") {
      return { placement: "inline", maxHeight: preferredHeight };
    }
    return { placement, maxHeight: Math.min(preferredHeight, available) };
  };

  positionTradeOptions = (event) => {
    if (!this.state.tradeOpen || this.state.tradeClosing || !this.tradeTrigger) return;
    if (event?.target instanceof Node && this.tradeOptions?.contains(event.target)) return;
    const position = this.getTradePosition();
    const previous = this.state.tradePosition;
    if (position && (previous?.placement !== position.placement || previous?.maxHeight !== position.maxHeight)) {
      this.setState({ tradePosition: position });
    }
  };

  removeTrade = (value) => {
    this.setState((previous) => ({
      trade: previous.trade.filter((item) => item !== value),
      status: "",
    }), () => this.tradeTrigger?.focus({ preventScroll: true }));
  };

  closeTrade = (restoreFocus = false) => {
    if (!this.state.tradeOpen || this.state.tradeClosing) return;
    clearTimeout(this.tradeCloseTimer);
    const finish = () => this.setState({
      tradeOpen: false, tradeClosing: false, tradePosition: null,
    });
    if (restoreFocus) this.tradeTrigger?.focus({ preventScroll: true });
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      finish();
      return;
    }
    this.setState({ tradeClosing: true });
    this.tradeCloseTimer = setTimeout(finish, 140);
  };

  toggleTrade = () => {
    if (this.state.tradeOpen && !this.state.tradeClosing) {
      this.closeTrade(true);
      return;
    }
    clearTimeout(this.tradeCloseTimer);
    this.setState({ tradeOpen: true, tradeClosing: false, tradePosition: this.getTradePosition() }, () => {
      const options = [...(this.tradeOptions?.querySelectorAll("input[type=checkbox]") || [])];
      (options.find((input) => input.checked) || options[0])?.focus({ preventScroll: true });
    });
  };

  clearTrades = () => {
    this.setState({ trade: [], status: "" }, () => {
      this.tradeOptions
        ?.querySelector("input[type=checkbox]")
        ?.focus();
    });
  };

  triggerTradeKeys = (event) => {
    if (event.key === "Escape" && this.state.tradeOpen) {
      event.preventDefault();
      this.closeTrade(true);
    } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (!this.state.tradeOpen || this.state.tradeClosing) this.toggleTrade();
      else this.tradeOptions?.querySelector("input[type=checkbox]")?.focus({ preventScroll: true });
    }
  };

  tradeKeys = (event) => {
    if (event.key === "Escape") {
      event.preventDefault();
      this.closeTrade(true);
      return;
    }
    const options = [
      ...this.tradeOptions.querySelectorAll("input[type=checkbox]"),
    ];
    const index = options.indexOf(event.target);
    if (index < 0) return;
    let next;
    if (event.key === "ArrowDown") next = (index + 1) % options.length;
    else if (event.key === "ArrowUp")
      next = (index - 1 + options.length) % options.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = options.length - 1;
    if (next !== undefined) {
      event.preventDefault();
      options[next].focus();
    }
  };

  goBack = () => {
    if (this.pending) return;
    this.setState(
      {
        step: 0,
        tradeOpen: false,
        tradeClosing: false,
        tradePosition: null,
        errors: {},
        status: "",
      },
      () =>
      this.heading?.focus(),
    );
  };

  showErrors = (errors, step) => {
    const first = steps[step][1].find((key) => errors[key]);
    this.setState({ errors, step, status: "" }, () =>
      this.form?.elements[first]?.focus(),
    );
  };

  submit = async (event) => {
    event.preventDefault();
    const { ready, fields, trade, step, sent, endpoint, configLoading } =
      this.state;
    if (!ready || this.pending || sent) return;
    const errors = validateInquiry(fields);
    if (step === 0) {
      if (errors.description) {
        this.showErrors({ description: errors.description }, 0);
        return;
      }
      this.setState(
        {
          step: 1,
          tradeOpen: false,
          tradeClosing: false,
          tradePosition: null,
          errors: {},
          status: "",
        },
        () =>
        this.heading?.focus(),
      );
      return;
    }
    if (errors.description) {
      this.showErrors(errors, 0);
      return;
    }
    if (errors.name || errors.phone || errors.email) {
      this.showErrors(errors, 1);
      return;
    }
    if (configLoading) return;
    if (!endpoint) {
      this.setState({
        status:
          "Online inquiries are not configured yet. Please contact us directly.",
      });
      return;
    }
    const controller = new AbortController();
    this.pending = controller;
    const timer = (this.submitTimer = setTimeout(() => {
      if (this.pending !== controller) return;
      controller.abort();
      this.pending = null;
      this.setState({
        submitting: false,
        status:
          "Submission could not be confirmed. Please contact us before retrying if you are unsure.",
      });
    }, 20000));
    this.setState({ submitting: true, errors: {}, status: "" });
    try {
      await submitInquiry(endpoint, fields, trade, {
        signal: controller.signal,
      });
      if (!controller.signal.aborted) {
        this.setState(
          { sent: true, submitting: false },
          () => {
            this.successDialog?.showModal();
            this.successDialog?.querySelector("h2")?.focus({ preventScroll: true });
          },
        );
      }
    } catch (error) {
      if (!controller.signal.aborted) {
        const message =
          error instanceof TypeError
            ? "Connection interrupted. Submission could not be confirmed. Please contact us or try again."
            : error?.message ||
              "Unable to submit your inquiry. Please try again.";
        this.setState({ submitting: false, status: message });
      }
    } finally {
      clearTimeout(timer);
      if (this.pending === controller) this.pending = null;
    }
  };

  renderField = (name, label, props = {}) => {
    const { fields, errors, ready, submitting } = this.state;
    return (
      <div className="form-field" key={name}>
        <label htmlFor={"field-" + name}>{label}</label>
        <input
          id={"field-" + name}
          name={name}
          value={fields[name]}
          onChange={this.update}
          disabled={!ready || submitting}
          aria-invalid={Boolean(errors[name])}
          aria-describedby={errors[name] ? "error-" + name : undefined}
          {...props}
        />
        {errors[name] && (
          <span className="field-error" id={"error-" + name}>
            {errors[name]}
          </span>
        )}
      </div>
    );
  };

  render() {
    const {
      fields,
      trade,
      tradeOpen,
      tradeClosing,
      tradePosition,
      errors,
      ready,
      step,
      submitting,
      sent,
      status,
      endpoint,
      configLoading,
    } = this.state;
    return (
      <section
        className="inquiry-layout section-pad"
        aria-label="Project inquiry details"
      >
        <form
          ref={(element) => (this.form = element)}
          className="inquiry-form"
          id="inquiry-form"
          method="post"
          action="/inquiry/"
          noValidate
          onSubmit={this.submit}
          aria-busy={submitting}
        >
          <div className="honeypot" aria-hidden="true">
            <label htmlFor="_gotcha">Website</label>
            <input
              id="_gotcha"
              name="_gotcha"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={fields._gotcha}
              onChange={this.update}
            />
          </div>
          <ol className="inquiry-milestones" aria-label="Inquiry progress">
            {steps.map(([label], index) => (
              <li
                key={label}
                data-complete={index < step}
                aria-current={index === step ? "step" : undefined}
              >
                <span className="milestone-number" aria-hidden="true">
                  {index < step ? "✓" : index + 1}
                </span>
                <span>{label}</span>
              </li>
            ))}
          </ol>
          <div className="milestone-progress" aria-hidden="true">
            <span style={{ width: step === 0 ? "50%" : "100%" }} />
          </div>
          {!ready && (
            <p className="form-loading" role="status">
              Preparing the form.
            </p>
          )}
          <noscript>
            <p className="form-loading">
              Enable JavaScript to use this form, or email{" "}
              <a href={"mailto:" + CONTACT.email}>{CONTACT.email}</a>{" "}
              directly.
            </p>
          </noscript>
          <div key={step} className="form-step">
            <div className="form-head">
              <h2 tabIndex={-1} ref={(element) => (this.heading = element)}>
                {step === 0
                  ? "Tell us about your project."
                  : "How can we reach you?"}
              </h2>
            </div>
            {step === 0 ? (
              <>
                <fieldset disabled={!ready || submitting}>
                  <legend id="trade-label">Trade area</legend>
                  <div
                    className="trade-multiselect"
                    ref={(element) => (this.tradeRoot = element)}
                    onBlur={(event) => {
                      if (
                        event.relatedTarget &&
                        !event.currentTarget.contains(event.relatedTarget)
                      )
                        this.closeTrade(false);
                    }}
                  >
                    <div className={`trade-select-field${trade.length ? " has-trades" : ""}`}>
                      <button
                        ref={(element) => (this.tradeTrigger = element)}
                        className="trade-select-trigger"
                        type="button"
                        disabled={!ready || submitting}
                        aria-labelledby="trade-label trade-summary"
                        aria-expanded={tradeOpen && !tradeClosing}
                        aria-controls="trade-options"
                        onClick={this.toggleTrade}
                        onKeyDown={this.triggerTradeKeys}
                      >
                        <span id="trade-summary" className={trade.length ? "trade-summary-hidden" : "trade-placeholder"}>
                          {trade.length ? trade.join(", ") : "Select trade areas"}
                        </span>
                        <svg aria-hidden="true" viewBox="0 0 16 16" fill="none">
                          <path d="m3.5 6 4.5 4 4.5-4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </button>
                      {trade.length > 0 && (
                        <div className="trade-selected-pills" role="group" aria-label="Selected trade areas">
                          {trade.map((item) => (
                            <button
                              key={item}
                              type="button"
                              className="trade-pill"
                              aria-label={`Remove ${item}`}
                              disabled={!ready || submitting}
                              onClick={() => this.removeTrade(item)}
                              onKeyDown={this.triggerTradeKeys}
                            >
                              <span>{item}</span>
                              <svg aria-hidden="true" viewBox="0 0 16 16" fill="none">
                                <path d="m4.5 4.5 7 7m0-7-7 7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                              </svg>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                    <div
                      ref={(element) => (this.tradeOptions = element)}
                      id="trade-options"
                      className={`trade-select-options${tradeClosing ? " is-closing" : ""}`}
                      hidden={!(tradeOpen || tradeClosing)}
                      onKeyDown={this.tradeKeys}
                      role="group"
                      aria-labelledby="trade-label"
                      data-placement={tradePosition?.placement || "below"}
                      style={tradePosition ? { maxHeight: `${tradePosition.maxHeight}px` } : undefined}
                    >
                      <div className="trade-select-grid">
                        {[
                          ...PUBLIC_TRADES.map((item) => item.name),
                          "Not sure",
                        ].map((item, index) => (
                          <label
                            key={item}
                            htmlFor={`trade-option-${index}`}
                          >
                            <input
                              id={`trade-option-${index}`}
                              type="checkbox"
                              name="trade"
                              value={item}
                              checked={trade.includes(item)}
                              onChange={this.updateTrade}
                            />
                            <span>{item}</span>
                          </label>
                        ))}
                      </div>
                      <div className="trade-select-footer">
                        <span aria-live="polite">
                          {trade.length} selected
                        </span>
                        <button
                          type="button"
                          className="trade-clear"
                          onClick={this.clearTrades}
                          disabled={trade.length === 0}
                        >
                          Clear
                        </button>
                        <button
                          type="button"
                          className="trade-done"
                          onClick={() => this.closeTrade(true)}
                        >
                          Done
                        </button>
                      </div>
                    </div>
                  </div>
                </fieldset>
                <div className="form-grid project-fields">
                  {this.renderField("location", "Project location", {
                    autoComplete: "address-level2",
                    placeholder: "City or area",
                    maxLength: 200,
                  })}
                  <div className="form-field">
                    <label htmlFor="field-timing">Ideal timing</label>
                    <select
                      id="field-timing"
                      name="timing"
                      value={fields.timing}
                      onChange={this.update}
                      disabled={!ready}
                    >
                      <option value="">Select timing</option>
                      {[
                        "As soon as possible",
                        "Within three months",
                        "Later / flexible",
                        "Not sure yet",
                      ].map((item) => (
                        <option key={item}>{item}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="form-field form-field-wide">
                  <label htmlFor="field-description">
                    Project description *
                  </label>
                  <textarea
                    id="field-description"
                    name="description"
                    rows={3}
                    required
                    disabled={!ready}
                    value={fields.description}
                    onChange={this.update}
                    maxLength={4000}
                    aria-invalid={Boolean(errors.description)}
                    aria-describedby={
                      errors.description ? "error-description" : undefined
                    }
                    placeholder="What do you need built, repaired or improved?"
                  />
                  {errors.description && (
                    <span className="field-error" id="error-description">
                      {errors.description}
                    </span>
                  )}
                </div>
              </>
            ) : (
              <div className="form-grid contact-fields">
                {this.renderField("name", "Full name *", {
                  autoComplete: "name",
                  required: true,
                  maxLength: 200,
                })}
                {this.renderField("phone", "Phone number *", {
                  type: "tel",
                  autoComplete: "tel",
                  required: true,
                  maxLength: 50,
                })}
                {this.renderField("email", "Email address", {
                  type: "email",
                  autoComplete: "email",
                  maxLength: 254,
                })}
              </div>
            )}
          </div>
          {step === 1 && configLoading && (
            <p className="form-loading" role="status">
              Connecting to inquiry service…
            </p>
          )}
          {/* {step === 1 && !configLoading && !endpoint && <p className="form-loading" role="status">Online inquiries are not available yet. Call <a href={CONTACT.tel}>{CONTACT.phone}</a> or <a href={'mailto:' + CONTACT.email}>email us</a> directly.</p>} */}
          {status && (
            <p className="form-status" role="alert" data-state="error">
              {status}
            </p>
          )}
          <div className="form-step-actions">
            {step === 1 ? (
              <button
                className="form-back"
                type="button"
                disabled={submitting}
                onClick={this.goBack}
              >
                ← Back
              </button>
            ) : (
              <span className="required-note">* Required</span>
            )}
            <button
              className="button button-dark"
              type="submit"
              disabled={
                !ready ||
                submitting ||
                sent ||
                (step === 1 && (configLoading || !endpoint))
              }
            >
              {submitting
                ? "Submitting…"
                : step === 0
                  ? "Continue"
                  : "Submit inquiry"}
              <Arrow />
            </button>
          </div>
          {sent && (
            <dialog
              ref={(element) => (this.successDialog = element)}
              className="inquiry-success-dialog"
              aria-labelledby="inquiry-success-title"
              aria-describedby="inquiry-success-message inquiry-success-next"
              onCancel={(event) => {
                event.preventDefault();
                this.closeSuccess();
              }}
            >
              <div className="inquiry-success">
                <span className="success-check" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none">
                    <path d="m5 12 4.5 4.5L19 7" />
                  </svg>
                </span>
                <h2 id="inquiry-success-title" tabIndex={-1}>Inquiry received</h2>
                <p id="inquiry-success-message">
                  Thank you for contacting KT Quality Builders.
                </p>
                <div className="inquiry-success-next">
                  <h3>What happens next?</h3>
                  <p id="inquiry-success-next">
                    Our team will review your project details and follow up using
                    the contact information you provided.
                  </p>
                </div>
                <button
                  type="button"
                  className="button button-dark inquiry-success-done"
                  onClick={this.closeSuccess}
                >
                  Done
                </button>
              </div>
            </dialog>
          )}
        </form>
        <aside
          className="inquiry-aside inquiry-faq"
          aria-labelledby="faq-heading"
        >
          <h2 id="faq-heading">Common questions</h2>

          <div className="faq-list">
            {questions.map(([question, answer]) => (
              <FaqItem key={question} question={question} answer={answer} />
            ))}
          </div>
          <div className="inquiry-help">
            <p>Call us directly</p>
            <a href={CONTACT.tel}>{CONTACT.phone}</a>
          </div>
        </aside>
      </section>
    );
  }
}
