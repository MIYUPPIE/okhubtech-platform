"use client";

import { FormEvent, useState } from "react";
import { postPhpApi } from "@/lib/php-api";

export default function NewsletterForm() {
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setStatus("loading");
    setMessage("");

    try {
      const payload = await postPhpApi<{ message: string }>("newsletter", {
        email: data.get("email"),
        source: "website-footer",
      });
      setStatus("success");
      setMessage(payload.message);
      form.reset();
    } catch (error) {
      setStatus("error");
      setMessage(error instanceof Error ? error.message : "Subscription failed.");
    }
  }

  return (
    <div>
      <form className="flex gap-2" onSubmit={submit}>
        <label className="sr-only" htmlFor="newsletter-email">Email address</label>
        <input
          id="newsletter-email"
          name="email"
          type="email"
          required
          autoComplete="email"
          disabled={status === "loading"}
          placeholder="Email address"
          className="min-w-0 flex-1 rounded-full border border-[#d6d6d1] bg-white px-4 py-3 text-sm text-black placeholder:text-black/50 focus:border-black focus:outline-none disabled:opacity-60 dark:border-white/15 dark:bg-[#141414] dark:text-white dark:placeholder:text-white/45 dark:focus:border-white"
        />
        <button type="submit" className="btn-primary whitespace-nowrap" disabled={status === "loading"}>
          {status === "loading" ? "Joining…" : "Join"}
        </button>
      </form>
      {/* Visible, not sr-only: a sighted visitor needs to see it worked. */}
      <p
        role="status"
        className={`mt-2 min-h-5 text-sm ${status === "error" ? "text-red-700 dark:text-red-400" : "text-green-700 dark:text-green-400"}`}
      >
        {message}
      </p>
    </div>
  );
}
