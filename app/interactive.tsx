"use client";

import { Check, Clipboard, Menu, X } from "lucide-react";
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
  const [brief, setBrief] = useState("");
  const [copied, setCopied] = useState(false);
  const [copiedError, setCopiedError] = useState(false);
  const briefField = useRef<HTMLTextAreaElement>(null);

  function prepare(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const lines = Array.from(fields.entries()).flatMap(([label, value]) => {
      const text = String(value).trim();
      return text ? [label + ": " + text] : [];
    });
    setBrief(lines.join("\n"));
    setCopied(false);
    setCopiedError(false);
    requestAnimationFrame(() => briefField.current?.focus());
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(brief);
      setCopied(true);
      setCopiedError(false);
    } catch {
      briefField.current?.focus();
      briefField.current?.select();
      setCopiedError(true);
    }
  }

  return (
    <div className="enquiry">
      <div className="form-header"><h3>Your project brief</h3><span className="mono">* Required</span></div>
      <form method="post" onSubmit={prepare}>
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
        <button className="button button-light" type="submit">Prepare Enquiry</button>
      </form>
      {brief && (
        <div className="brief-result">
          <label htmlFor="ready-brief">Copy your brief and submit it through Aero’s enquiry form.</label>
          <textarea ref={briefField} id="ready-brief" readOnly rows={5} value={brief} />
          <div className="button-row">
            <button className="button button-outline button-small" type="button" onClick={copy}>
              {copied ? <Check size={16} /> : <Clipboard size={16} />}{copied ? "Copied" : "Copy brief"}
            </button>
            <a className="button button-outline button-small" href={site.contactUrl} target="_blank" rel="noreferrer">Open Aero enquiry form</a>
          </div>
          <p role="status" className="form-status">{copied ? "Your brief was copied." : copiedError ? "Use your device’s copy command to copy the selected text." : ""}</p>
        </div>
      )}
    </div>
  );
}
