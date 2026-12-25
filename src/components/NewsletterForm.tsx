"use client";

import { useState, type FormEvent } from "react";
import { ArrowRight, Check, Loader2 } from "lucide-react";

export default function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [message, setMessage] = useState("");

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("loading");
    setMessage("");
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = (await res.json()) as { ok: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setStatus("error");
        setMessage(data.error ?? "That email looks funny. Try again?");
        return;
      }
      setStatus("done");
      setMessage("Welcome to the loose side. Check your inbox.");
      setEmail("");
    } catch {
      setStatus("error");
      setMessage("Network hiccup. Try again in a second.");
    }
  }

  if (status === "done") {
    return (
      <div className="flex items-center gap-3 rounded-2xl border border-moss/40 bg-moss/10 px-5 py-4">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-moss text-bone">
          <Check size={18} strokeWidth={3} />
        </span>
        <p className="text-sm font-medium text-bone/90">{message}</p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="w-full max-w-md">
      <label htmlFor="newsletter-email" className="mb-2 block text-[11px] font-semibold uppercase tracking-[0.22em] text-bone/60">
        The Slump Report — weekly, no spam
      </label>
      <div className="flex overflow-hidden rounded-full border border-bone/20 bg-ink-3 focus-within:border-ember">
        <input
          id="newsletter-email"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          className="h-12 w-full bg-transparent px-5 text-sm text-bone placeholder:text-bone/30 focus:outline-none"
          aria-label="Email address"
        />
        <button
          type="submit"
          disabled={status === "loading"}
          className="flex h-12 w-14 shrink-0 items-center justify-center bg-ember text-white transition hover:bg-ember-deep disabled:opacity-60"
          aria-label="Subscribe"
        >
          {status === "loading" ? (
            <Loader2 size={18} className="animate-spin" />
          ) : (
            <ArrowRight size={18} />
          )}
        </button>
      </div>
      {status === "error" && (
        <p className="mt-2 text-xs text-ember" role="alert">{message}</p>
      )}
    </form>
  );
}
