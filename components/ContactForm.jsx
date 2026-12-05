/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from "react";
import { validateContactInput, TARGET_PORTFOLIO_EMAIL } from "../utils/contactValidation.js";

export default function ContactForm() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    message: "",
  });
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("idle"); // idle | submitting | success | error
  const [statusMessage, setStatusMessage] = useState("");
  const [errorCode, setErrorCode] = useState("");
  const [copied, setCopied] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Client-side validation
    const validation = validateContactInput(formData);
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    setErrors({});
    setStatus("submitting");
    setStatusMessage("");
    setErrorCode("");

    try {
      // Same method as the working classic portfolio: browser -> FormSubmit (no server needed, works on Vercel)
      const response = await fetch(`https://formsubmit.co/ajax/${TARGET_PORTFOLIO_EMAIL}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          name: validation.cleanData.name,
          email: validation.cleanData.email,
          message: validation.cleanData.message,
          _subject: `New Portfolio Message from ${validation.cleanData.name}`,
          _replyto: validation.cleanData.email,
          _template: "table",
          _captcha: "false",
        }),
      });

      const result = await response.json().catch(() => null);
      const ok = response.ok && (result?.success === true || result?.success === "true");

      if (!ok) {
        throw new Error(
          result?.message || "Unable to send the message. Please try again."
        );
      }

      setStatus("success");
      setStatusMessage(
        `Your message was accepted for delivery to ${TARGET_PORTFOLIO_EMAIL}.`
      );
      setFormData({ name: "", email: "", message: "" });
    } catch (err) {
      // Keep what the visitor typed so nothing is lost
      setStatus("error");
      setErrorCode("SEND_FAILED");
      setStatusMessage(
        err instanceof TypeError
          ? "Network problem: could not reach the email service. Please check your connection and try again."
          : err.message
      );
    }
  };

  const handleCopy = () => {
    const text = `From: ${formData.name} <${formData.email}>\n\nMessage:\n${formData.message}`;
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 3000);
    });
  };

  const handleResetForAnother = () => {
    setStatus("idle");
    setStatusMessage("");
    setErrorCode("");
    setErrors({});
  };

  return (
    <div className="contact-form-container">
      {status === "success" ? (
        <div className="contact-success-card" role="status" aria-live="polite">
          <div className="success-icon" aria-hidden="true">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
              <polyline points="22 4 12 14.01 9 11.01" />
            </svg>
          </div>
          <h3>Message Sent!</h3>
          <p className="success-detail">{statusMessage}</p>
          <div className="success-destination">
            <span className="dest-label">Sent to:</span>
            <strong className="dest-email">{TARGET_PORTFOLIO_EMAIL}</strong>
          </div>
          <button type="button" className="btn-send-another" onClick={handleResetForAnother}>
            Send Another Message
          </button>
        </div>
      ) : (
        <form className="contact-form direct-send-form" onSubmit={handleSubmit} noValidate>
          <div className="form-heading-row">
            <h3>Direct Message</h3>
            <span className="destination-badge" title={`Sends directly to ${TARGET_PORTFOLIO_EMAIL}`}>
              To: {TARGET_PORTFOLIO_EMAIL}
            </span>
          </div>

          <label className={errors.name ? "has-error" : ""}>
            <span>
              Your Name <span className="req">*</span>
            </span>
            <input
              name="name"
              type="text"
              required
              autoComplete="name"
              maxLength={80}
              placeholder="e.g. Alex Chen"
              value={formData.name}
              onChange={handleChange}
              disabled={status === "submitting"}
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? "name-error" : undefined}
            />
            {errors.name && (
              <span id="name-error" className="field-error" role="alert">
                {errors.name}
              </span>
            )}
          </label>

          <label className={errors.email ? "has-error" : ""}>
            <span>
              Your Email <span className="req">*</span>
            </span>
            <input
              name="email"
              type="email"
              required
              autoComplete="email"
              maxLength={120}
              placeholder="e.g. alex@example.com"
              value={formData.email}
              onChange={handleChange}
              disabled={status === "submitting"}
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? "email-error" : undefined}
            />
            {errors.email && (
              <span id="email-error" className="field-error" role="alert">
                {errors.email}
              </span>
            )}
          </label>

          <label className={`wide ${errors.message ? "has-error" : ""}`}>
            <span>
              Message <span className="req">*</span>
            </span>
            <textarea
              name="message"
              rows={4}
              required
              maxLength={3000}
              placeholder="Write your message here… (minimum 10 characters)"
              value={formData.message}
              onChange={handleChange}
              disabled={status === "submitting"}
              aria-invalid={Boolean(errors.message)}
              aria-describedby={errors.message ? "message-error" : undefined}
            />
            {errors.message && (
              <span id="message-error" className="field-error" role="alert">
                {errors.message}
              </span>
            )}
          </label>

          {status === "error" && (
            <div className="form-error-banner" role="alert">
              <div className="error-header">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <circle cx="12" cy="12" r="10" />
                  <line x1="12" y1="8" x2="12" y2="12" />
                  <line x1="12" y1="16" x2="12.01" y2="16" />
                </svg>
                <strong>Unable to send message</strong>
              </div>
              <p className="error-text">{statusMessage}</p>

              <p className="keep-note">
                ✓ <strong>Your message has been preserved</strong> in the form above so you do not lose it.
              </p>
              {formData.message && (
                <button type="button" className="btn-copy-draft" onClick={handleCopy}>
                  {copied ? "✓ Copied to clipboard" : "Copy message to clipboard"}
                </button>
              )}
            </div>
          )}

          <div className="form-actions wide">
            <button
              type="submit"
              className="btn-submit-contact"
              disabled={status === "submitting"}
              aria-busy={status === "submitting"}
            >
              {status === "submitting" ? (
                <>
                  <span className="spinner" aria-hidden="true" />
                  <span>Sending to {TARGET_PORTFOLIO_EMAIL}…</span>
                </>
              ) : status === "error" ? (
                <>
                  <span>Try Sending Again</span>
                  <span className="arrow" aria-hidden="true"> ➔</span>
                </>
              ) : (
                <>
                  <span>Send Message Directly</span>
                  <span className="arrow" aria-hidden="true"> ➔</span>
                </>
              )}
            </button>
            <span className="target-reminder">
              Target address: <strong>{TARGET_PORTFOLIO_EMAIL}</strong>
            </span>
          </div>
        </form>
      )}
    </div>
  );
}
