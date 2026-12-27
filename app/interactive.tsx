"use client";

import { Menu, X } from "lucide-react";
import { useRef, useState, type FormEvent } from "react";
import { budgets, projectTypes, site, timelines } from "./content";

export function Header() {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const links = site.chapters.filter(({ id }) => ["services", "solutions", "work", "process", "about"].includes(id));

  function close() {
    setOpen(false);
    trigger.current?.focus();
  }

  return (
    <header className="site-header" onKeyDown={(event) => { if (open && event.key === "Escape") close(); }}>
      <div className="shell header-inner">
        <a href="#home" className="brand" aria-label="Aero Technology home" onClick={() => setOpen(false)}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/media/aero-mark.webp" width="38" height="30" alt="" />
          <span>AERO<small>TECHNOLOGY</small></span>
        </a>
        <nav className="desktop-nav" aria-label="Main navigation">
          {links.map(({ id, label }) => <a key={id} href={"#" + id}>{label}</a>)}
        </nav>
        <div className="header-actions">
          <a className="button button-small button-light" href="#contact" onClick={() => setOpen(false)}>{site.cta}</a>
          <button className="menu-button" ref={trigger} type="button" aria-expanded={open} aria-controls="mobile-nav" aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen(!open)}>
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>
      <nav id="mobile-nav" className="mobile-nav" aria-label="Mobile navigation" hidden={!open}>
        {links.map(({ id, label }) => <a key={id} href={"#" + id} onClick={() => setOpen(false)}>{label}</a>)}
        <a href="#contact" onClick={() => setOpen(false)}>Contact</a>
      </nav>
    </header>
  );
}

export function EnquiryForm() {
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const form = useRef<HTMLFormElement>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (state === "sending") return;
    setState("sending");
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    try {
      const response = await fetch("/api/enquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(fields),
      });
      if (!response.ok) throw new Error("Enquiry could not be sent");
      form.current?.reset();
      setState("sent");
    } catch {
      setState("error");
    }
  }

  return (
    <div className="enquiry">
      <div className="form-header"><h3>Your project brief</h3><span className="mono">* Required</span></div>
      <form ref={form} onSubmit={submit}>
        <div className="sr-only" aria-hidden="true"><label>Leave this blank<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
        <div className="form-grid">
          <label>Name *<input name="Name" required minLength={2} maxLength={100} autoComplete="name" placeholder="Your name" /></label>
          <label>Email *<input name="Email" type="email" required maxLength={200} autoComplete="email" placeholder="you@example.com" /></label>
          <label>Company<input name="Company" maxLength={120} autoComplete="organization" placeholder="Company name" /></label>
          <label>Phone<input name="Phone" type="tel" maxLength={40} autoComplete="tel" placeholder="Phone number" /></label>
          <label>Project type *
            <select name="Project type" defaultValue="" required>
              <option value="" disabled>Select a project type</option>
              {projectTypes.map((type) => <option key={type}>{type}</option>)}
            </select>
          </label>
          <label>Budget
            <select name="Budget" defaultValue="">
              <option value="">Select a budget</option>
              {budgets.map((budget) => <option key={budget}>{budget}</option>)}
            </select>
          </label>
          <label className="field-wide">Timeline
            <select name="Timeline" defaultValue="">
              <option value="">Select a timeline</option>
              {timelines.map((timeline) => <option key={timeline}>{timeline}</option>)}
            </select>
          </label>
          <label className="field-wide">Message *
            <textarea name="Message" rows={4} minLength={20} maxLength={3000} required placeholder="Tell us what you want to build or improve (20 characters or more)." />
          </label>
        </div>
        <button className="button button-light" type="submit" disabled={state === "sending"}>
          {state === "sending" ? "Sending…" : "Send enquiry"}
        </button>
      </form>
      <p role="status" className="form-status" style={{ marginTop: 14 }}>
        {state === "sent" ? "Thanks. Your enquiry has been sent to Aero." : state === "error" ? "Your enquiry could not be sent. Please try again." : ""}
      </p>
    </div>
  );
}
