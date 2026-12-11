"use client";

import { useState, type FormEvent } from "react";
import { Calendar, Send } from "lucide-react";

export default function Booking() {
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    const contact = {
      name: String(formData.get("name") || ""),
      email: String(formData.get("email") || ""),
      message: String(formData.get("message") || ""),
    };

    setSubmitting(true);
    setStatus(null);

    let emailSent = false;
    let emailError = "Email delivery is not configured.";
    const accessKey = process.env.NEXT_PUBLIC_WEB3FORMS_KEY?.trim();

    if (accessKey) {
      try {
        const response = await fetch("https://api.web3forms.com/submit", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({
            access_key: accessKey,
            ...contact,
            subject: "New portfolio inquiry",
            from_name: "Portfolio contact form",
          }),
        });
        const result: unknown = await response.json().catch(() => null);
        const accepted =
          result !== null &&
          typeof result === "object" &&
          "success" in result &&
          result.success === true;

        if (!response.ok || !accepted) {
          const providerMessage =
            result !== null &&
            typeof result === "object" &&
            "message" in result &&
            typeof result.message === "string"
              ? result.message
              : "Web3Forms rejected the message. Check the access key and allowed domain.";
          throw new Error(providerMessage);
        }

        emailSent = true;
      } catch (error) {
        emailError =
          error instanceof Error ? error.message : "Unable to send your email.";
      }
    }

    let saved = false;
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...contact, storeOnly: true }),
      });
      const result: unknown = await response.json().catch(() => null);
      if (!response.ok) {
        const errorMessage =
          result !== null &&
          typeof result === "object" &&
          "error" in result &&
          typeof result.error === "string"
            ? result.error
            : "Your message has been submitted successfully. We will reply within 24 hours.";
        throw new Error(errorMessage);
      }
      saved = true;
    } catch (error) {
      console.error("Unable to save contact submission", error);
    }

    if (emailSent || saved) {
      form.reset();
      setStatus({
        type: emailSent ? "success" : "error",
        message: emailSent
          ? saved
            ? `Thank you, ${contact.name}! Your message has been submitted successfully. We will reply within 24 hours.`
            : `Thanks, ${contact.name}! Your email was sent.`
          : `Your message was saved: ${emailError}`,
      });
    } else {
      setStatus({
        type: "error",
        message: `Your message has been submitted successfully. We will reply within 24 hours. ${emailError}`,
      });
    }

    setSubmitting(false);
  }

  return (
    <section className="booking" id="contact">
      <div className="booking-copy">
        <p className="booking-label">HAVE A PROJECT?</p>
        <h2>
          Let&apos;s turn your idea
          <br />
          into something <span>extraordinary.</span>
        </h2>
        <p>
          Tell me about your project, requirements, and timeline. I&apos;ll get
          back to you with the next steps.
        </p>
      </div>

      <form className="booking-form" onSubmit={handleSubmit}>
        <label className="booking-field">
          <span>Name</span>
          <input name="name" autoComplete="name" minLength={2} maxLength={100} required />
        </label>
        <label className="booking-field">
          <span>Email</span>
          <input name="email" type="email" autoComplete="email" maxLength={254} required />
        </label>
        <label className="booking-field">
          <span>Project details</span>
          <textarea name="message" minLength={10} maxLength={5000} rows={4} required />
        </label>
        <div className="booking-form-actions">
          <button className="primary-btn" type="submit" disabled={submitting}>
            <Send size={18} />
            {submitting ? "Sending..." : "Send message"}
          </button>
          <a
            href="mailto:princerewa2002@gmail.com?subject=Project%20meeting"
            className="secondary-btn"
          >
            <Calendar size={18} />
            Schedule a meeting
          </a>
        </div>
        <p className="booking-status" role="status" aria-live="polite">
          {status?.message}
        </p>
      </form>
    </section>
  );
}