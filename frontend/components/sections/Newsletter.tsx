"use client";

import { useState, type FormEvent } from "react";
import { subscribeNewsletter } from "@/lib/api";

export default function Newsletter() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [message, setMessage] = useState("");

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setStatus("loading");
    try {
      const res = await subscribeNewsletter(email);
      setMessage(res.message || "Subscribed!");
      setStatus("done");
      setEmail("");
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Something went wrong");
      setStatus("error");
    }
  }

  return (
    <section className="py-20 px-6 max-w-3xl mx-auto text-center">
      <h2 className="cv-heading text-2xl md:text-3xl font-bold mb-3">Get the weekly digest</h2>
<p className="text-black/50 dark:text-white/50 mb-7 text-sm">We are starting a weekly email with the best new opportunities. Leave your email to get it first.</p>

      <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
        <input
          required
          type="email"
          placeholder="you@college.edu"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="flex-1 px-4 py-3 rounded-full border border-black/10 dark:border-white/15 bg-white dark:bg-white/5 text-sm outline-none focus:border-[#6366F1]"
        />
        <button
          type="submit"
          disabled={status === "loading"}
          className="px-6 py-3 rounded-full text-sm font-semibold text-white bg-[#0F0F1A] dark:bg-white dark:text-[#0F0F1A] disabled:opacity-60"
        >
          {status === "loading" ? "..." : "Subscribe"}
        </button>
      </form>

      {message && (
        <p className={`text-xs mt-3 ${status === "error" ? "text-[#EF4444]" : "text-[#10B981]"}`}>{message}</p>
      )}
    </section>
  );
}
