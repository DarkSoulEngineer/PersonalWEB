"use client";

import { useId, type FormEvent } from "react";
import { MailIcon } from "./icons";

// The site is a static export with no backend. The form only prepares an email
// in the visitor's mail app; nothing is sent from this page.
export default function ContactForm({ email }: { email: string }) {
  const id = useId();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const name = String(data.get("name") ?? "").trim();
    const subject = String(data.get("subject") ?? "").trim() || "Message from the portfolio";
    const message = String(data.get("message") ?? "").trim();
    const body = name ? `${message}\n\n${name}` : message;
    window.location.href = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }

  return (
    <form className="form-card" onSubmit={handleSubmit}>
      <h3 className="form-card__title">Write a message</h3>
      <div className="field">
        <label htmlFor={`${id}-name`}>Name</label>
        <input id={`${id}-name`} name="name" type="text" autoComplete="name" required />
      </div>
      <div className="field">
        <label htmlFor={`${id}-subject`}>Subject</label>
        <input id={`${id}-subject`} name="subject" type="text" placeholder="Security assessment, telecom, a project" />
      </div>
      <div className="field">
        <label htmlFor={`${id}-message`}>Message</label>
        <textarea id={`${id}-message`} name="message" rows={5} required aria-describedby={`${id}-help`} />
        <p id={`${id}-help`} className="field__help">
          Opens your email app with this message filled in. Nothing is sent from this site. Do not
          include credentials or sensitive data.
        </p>
      </div>
      <button type="submit" className="btn btn-primary btn-block">
        <MailIcon />
        Open in email app
      </button>
    </form>
  );
}
