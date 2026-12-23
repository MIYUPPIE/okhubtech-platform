"use client";

import { type ReactNode, useState } from "react";
import { Check, Copy } from "lucide-react";
import { clsx } from "clsx";

import { EfcApiError } from "@/lib/efc-api";

export const card = "rounded-xl border border-[#d6d6d1] bg-white p-6 dark:border-white/10 dark:bg-[#141414]";
export const kicker = "text-xs font-semibold uppercase tracking-[0.14em] text-black/55 dark:text-white/55";
export const muted = "text-black/65 dark:text-white/65";
export const heading = "font-display text-xl font-semibold text-black dark:text-white";
export const inputClass =
  "w-full rounded-lg border border-[#d6d6d1] bg-white px-4 py-2.5 text-sm text-black placeholder:text-black/40 focus:border-[#0e0e0e] focus:outline-none focus:ring-2 focus:ring-black/10 dark:focus:border-white dark:focus:ring-white/20 disabled:opacity-60 dark:border-white/15 dark:bg-black/40 dark:text-white dark:placeholder:text-white/35";
export const buttonSecondary =
  "inline-flex items-center justify-center gap-2 rounded-full border border-black/15 px-5 py-2.5 text-sm font-semibold text-black transition hover:border-black/40 disabled:opacity-50 dark:border-white/20 dark:text-white dark:hover:border-white/50";
export const buttonDanger =
  "inline-flex items-center justify-center gap-2 rounded-full border border-red-600/40 px-5 py-2.5 text-sm font-semibold text-red-700 transition hover:bg-red-600/10 disabled:opacity-50 dark:text-red-400";

export function errorMessage(error: unknown): string {
  if (error instanceof EfcApiError) {
    const fields = Object.values(error.fields);
    return fields.length > 0 && fields[0] !== error.message ? `${error.message} ${fields.slice(0, 3).join(" ")}` : error.message;
  }
  return error instanceof Error ? error.message : "Something went wrong.";
}

export function Field({
  label,
  htmlFor,
  hint,
  error,
  children,
  className,
}: {
  label: string;
  htmlFor: string;
  hint?: ReactNode;
  error?: string | undefined;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-medium text-black dark:text-white">
        {label}
      </label>
      {children}
      {hint && !error ? <p className={clsx("mt-1 text-xs", muted)}>{hint}</p> : null}
      {error ? (
        <p id={`${htmlFor}-error`} className="mt-1 text-xs font-medium text-red-700 dark:text-red-400" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function Notice({ tone = "info", children }: { tone?: "info" | "success" | "error" | "warning"; children: ReactNode }) {
  const tones = {
    info: "border-[#d6d6d1] bg-black/[0.03] text-black/80 dark:border-white/10 dark:bg-white/5 dark:text-white/80",
    success: "border-emerald-600/30 bg-emerald-600/10 text-emerald-900 dark:text-emerald-200",
    error: "border-red-600/30 bg-red-600/10 text-red-900 dark:text-red-200",
    warning: "border-amber-600/40 bg-amber-50 text-black dark:border-amber-400/30 dark:bg-amber-400/10 dark:text-white",
  } as const;
  return (
    <div className={clsx("rounded-xl border px-4 py-3 text-sm", tones[tone])} role={tone === "error" ? "alert" : "status"}>
      {children}
    </div>
  );
}

export function Badge({ children, tone = "neutral" }: { children: ReactNode; tone?: "neutral" | "good" | "bad" | "gold" }) {
  const tones = {
    neutral: "bg-black/5 text-black/70 dark:bg-white/10 dark:text-white/75",
    good: "bg-emerald-600/15 text-emerald-800 dark:text-emerald-300",
    bad: "bg-red-600/15 text-red-800 dark:text-red-300",
    gold: "bg-[#0e0e0e] text-white dark:bg-white dark:text-[#0e0e0e]",
  } as const;
  return <span className={clsx("inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold", tones[tone])}>{children}</span>;
}

export function CopyButton({ value, label = "Copy" }: { value: string; label?: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      className={buttonSecondary}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value);
          setCopied(true);
          setTimeout(() => setCopied(false), 2000);
        } catch {
          setCopied(false);
        }
      }}
    >
      {copied ? <Check className="h-4 w-4" aria-hidden /> : <Copy className="h-4 w-4" aria-hidden />}
      {copied ? "Copied" : label}
    </button>
  );
}

/** A meter from 0 to 1, used for the team balance index. */
export function Meter({ value, label }: { value: number; label: string }) {
  const pct = Math.max(0, Math.min(1, value)) * 100;
  return (
    <div>
      <div className="flex justify-between text-xs">
        <span className={muted}>{label}</span>
        <span className="font-semibold text-black dark:text-white">{value.toFixed(2)}</span>
      </div>
      <div className="mt-1 h-2 overflow-hidden rounded-full bg-black/10 dark:bg-white/10" role="meter" aria-valuemin={0} aria-valuemax={1} aria-valuenow={value} aria-label={label}>
        <div className="h-full rounded-full bg-[#0e0e0e] dark:bg-white" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

/** Paste-a-token sign-in shared by the student, judge and organiser screens. */
export function TokenSignIn({
  title,
  description,
  placeholder,
  onSubmit,
  busy,
  error,
  footer,
}: {
  title: string;
  description: ReactNode;
  placeholder: string;
  onSubmit: (token: string) => void;
  busy: boolean;
  error: string | null;
  footer?: ReactNode;
}) {
  const [value, setValue] = useState("");
  return (
    <form
      className={clsx(card, "mx-auto max-w-xl")}
      onSubmit={(e) => {
        e.preventDefault();
        if (value.trim()) onSubmit(value.trim());
      }}
    >
      <h2 className={heading}>{title}</h2>
      <p className={clsx("mt-2 text-sm", muted)}>{description}</p>
      <Field label="Access token" htmlFor="efc-token" className="mt-5">
        <input
          id="efc-token"
          name="token"
          type="password"
          autoComplete="off"
          spellCheck={false}
          className={inputClass}
          placeholder={placeholder}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          disabled={busy}
          required
        />
      </Field>
      {error ? (
        <div className="mt-4">
          <Notice tone="error">{error}</Notice>
        </div>
      ) : null}
      <button type="submit" className="btn-primary mt-5" disabled={busy}>
        {busy ? "Checking..." : "Sign in"}
      </button>
      {footer ? <div className={clsx("mt-5 text-sm", muted)}>{footer}</div> : null}
    </form>
  );
}

export function Spinner({ label = "Loading" }: { label?: string }) {
  return (
    <p className={clsx("py-10 text-center text-sm", muted)} role="status">
      {label}...
    </p>
  );
}
