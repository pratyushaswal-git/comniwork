"use client";

import { useState } from "react";
import { toast } from "sonner";
import { I } from "@/components/icons";

const PROJECT_TYPES = [
  { value: "new-build", label: "New build" },
  { value: "rebuild", label: "Rebuild of an existing app" },
  { value: "retainer", label: "Ongoing retainer / support" },
  { value: "other", label: "Something else" },
];

type Errors = Partial<Record<"name" | "email" | "message" | "projectType", string>>;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [projectType, setProjectType] = useState(PROJECT_TYPES[0].value);
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [pending, setPending] = useState(false);

  function validate(): Errors {
    const e: Errors = {};
    if (name.trim().length < 1 || name.trim().length > 100)
      e.name = "Please enter your name.";
    if (!EMAIL_RE.test(email.trim())) e.email = "Enter a valid email address.";
    if (message.trim().length < 10)
      e.message = "Tell us a bit more — at least a sentence.";
    else if (message.trim().length > 5000)
      e.message = "That's a lot — please keep it under 5,000 characters.";
    if (!PROJECT_TYPES.some((p) => p.value === projectType))
      e.projectType = "Pick one.";
    return e;
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setPending(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          company: company.trim() || undefined,
          projectType,
          message: message.trim(),
        }),
      });
      const body = (await res.json().catch(() => ({}))) as {
        error?: string;
      };
      if (!res.ok) {
        toast.error(body.error || "Couldn't send right now — try again?");
        return;
      }
      toast.success("Thanks — we'll be in touch within 1 business day.");
      setName("");
      setEmail("");
      setCompany("");
      setProjectType(PROJECT_TYPES[0].value);
      setMessage("");
      setErrors({});
    } catch {
      toast.error("Network hiccup — please try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="rounded-2xl border border-ink-200 bg-surface p-6 shadow-card sm:p-8"
    >
      <Field label="Your name" error={errors.name} htmlFor="contact-name">
        <input
          id="contact-name"
          type="text"
          autoComplete="name"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full rounded-lg border border-ink-200 bg-ink-50 px-3 py-2.5 text-sm outline-none transition focus:border-indigo-600 focus:bg-surface focus:ring-4 focus:ring-indigo-600/15"
        />
      </Field>
      <Field label="Email" error={errors.email} htmlFor="contact-email">
        <input
          id="contact-email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@company.com"
          className="w-full rounded-lg border border-ink-200 bg-ink-50 px-3 py-2.5 text-sm outline-none transition focus:border-indigo-600 focus:bg-surface focus:ring-4 focus:ring-indigo-600/15"
        />
      </Field>
      <Field
        label="Company"
        htmlFor="contact-company"
        optional
      >
        <input
          id="contact-company"
          type="text"
          autoComplete="organization"
          value={company}
          onChange={(e) => setCompany(e.target.value)}
          className="w-full rounded-lg border border-ink-200 bg-ink-50 px-3 py-2.5 text-sm outline-none transition focus:border-indigo-600 focus:bg-surface focus:ring-4 focus:ring-indigo-600/15"
        />
      </Field>
      <Field
        label="What can we help with?"
        error={errors.projectType}
        htmlFor="contact-project-type"
      >
        <select
          id="contact-project-type"
          value={projectType}
          onChange={(e) => setProjectType(e.target.value)}
          className="w-full rounded-lg border border-ink-200 bg-ink-50 px-3 py-2.5 text-sm outline-none transition focus:border-indigo-600 focus:bg-surface focus:ring-4 focus:ring-indigo-600/15"
        >
          {PROJECT_TYPES.map((p) => (
            <option key={p.value} value={p.value}>
              {p.label}
            </option>
          ))}
        </select>
      </Field>
      <Field label="Tell us about it" error={errors.message} htmlFor="contact-message">
        <textarea
          id="contact-message"
          required
          rows={5}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="What are you building, when do you need it, anything else we should know?"
          className="w-full resize-y rounded-lg border border-ink-200 bg-ink-50 px-3 py-2.5 text-sm outline-none transition focus:border-indigo-600 focus:bg-surface focus:ring-4 focus:ring-indigo-600/15"
        />
      </Field>
      <button
        type="submit"
        disabled={pending}
        className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-3 text-sm font-semibold text-white shadow-card transition hover:bg-indigo-700 disabled:opacity-60"
      >
        {pending ? "Sending…" : (
          <>
            Send message <I.Send size={15} />
          </>
        )}
      </button>
      <p className="mt-3 text-center text-xs text-ink-500">
        By submitting you agree to our{" "}
        <a href="/privacy" className="underline hover:text-ink-700">
          privacy policy
        </a>
        .
      </p>
    </form>
  );
}

function Field({
  label,
  htmlFor,
  error,
  optional,
  children,
}: {
  label: string;
  htmlFor: string;
  error?: string;
  optional?: boolean;
  children: React.ReactNode;
}) {
  return (
    <label htmlFor={htmlFor} className="mb-4 block">
      <span className="mb-1.5 flex items-center justify-between">
        <span className="text-xs font-semibold text-ink-700">{label}</span>
        {optional && (
          <span className="text-[10px] uppercase tracking-wider text-ink-400">
            Optional
          </span>
        )}
      </span>
      {children}
      {error && (
        <span className="mt-1 block text-xs text-rose-500">{error}</span>
      )}
    </label>
  );
}
