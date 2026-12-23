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
    <form className="flex gap-2" onSubmit={submit}>
      <label className="sr-only" htmlFor="newsletter-email">Email address</label>
      <input
        id="newsletter-email"
        name="email"
        type="email"
        required
        disabled={status === "loading"}
        placeholder="Email address"
        className="min-w-0 flex-1 rounded-full border border-black/15 bg-transparent px-4 py-3 text-sm text-black placeholder:text-black/60 focus:border-black/40 focus:outline-none disabled:opacity-60 dark:border-white/10 dark:text-white dark:placeholder:text-white/40 dark:focus:border-white/40"
      />
      <button type="submit" className="btn-primary whitespace-nowrap" disabled={status === "loading"}>
        {status === "loading" ? "Joining…" : "Join"}
      </button>
      {message ? <p className={`sr-only ${status === "error" ? "text-red-600" : ""}`} role="status">{message}</p> : null}
    </form>
  );
}
