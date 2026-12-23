"use client";

/**
 * The Engineering Family Challenge's register button, honest about the
 * moment: while an organiser has registration open it goes straight to the
 * form; otherwise it says registration opens soon and goes to the rules.
 */

import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { useEfcRegistration } from "@/lib/efc-status";
import { EFC_REGISTRATION } from "@/lib/registration";

/** "Registration open" / "Opens soon", as a small status pill with a live dot. */
export function EfcStatusPill() {
  const state = useEfcRegistration();
  const open = state.kind === "open";
  return (
    <span
      className="inline-flex items-center gap-2 rounded-full border border-[#d6d6d1] px-3 py-1 text-sm text-black/75 dark:border-white/10 dark:text-white/75"
      aria-live="polite"
    >
      <span className="relative flex h-2 w-2" aria-hidden="true">
        {open && <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-60 motion-reduce:animate-none" />}
        <span className={`relative inline-flex h-2 w-2 rounded-full ${open ? "bg-emerald-500" : "bg-black/30 dark:bg-white/40"}`} />
      </span>
      {state.kind === "checking" ? "Checking registration" : open ? "Registration open" : "Registration opens soon"}
    </span>
  );
}

export default function EfcRegisterCta({ className = "btn-secondary" }: { className?: string }) {
  const state = useEfcRegistration();
  if (state.kind === "open") {
    return (
      <Link href={EFC_REGISTRATION.registerHref} className={className}>
        Register for the challenge <ArrowRight className="h-4 w-4" />
      </Link>
    );
  }
  return (
    <Link href={EFC_REGISTRATION.href} className={className}>
      See the challenge and rules <ArrowRight className="h-4 w-4" />
    </Link>
  );
}
