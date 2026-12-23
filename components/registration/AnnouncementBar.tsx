"use client";

/**
 * The strip above the header nav: what is open for registration. Desktop
 * shows both programmes; a phone shows one at a time and rotates between
 * them every few seconds. On a programme's own pages its half is dropped.
 * The header collapses the strip once the page scrolls (Header.tsx).
 */

import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { useEffect, useState } from "react";

import { useEfcRegistration } from "@/lib/efc-status";
import { announcementKeys, EFC_REGISTRATION } from "@/lib/registration";

export type AnnouncementData = {
  readonly name: string;
  readonly intake: string;
  readonly hours: string;
};

type Item = { key: "bootcamp" | "efc"; lead: string; detail: string; cta: string; href: string };

const ROTATE_MS = 5000;

export default function AnnouncementBar({ data, pathname }: { data: AnnouncementData; pathname: string }) {
  const efc = useEfcRegistration();
  const reduce = useReducedMotion();
  const [index, setIndex] = useState(0);

  const all: Record<Item["key"], Item> = {
    bootcamp: {
      key: "bootcamp",
      lead: `${data.name} ${data.intake}`,
      detail: data.hours === "" ? "now enrolling" : `now enrolling, ${data.hours}`,
      cta: "Apply",
      href: "/bootcamp/",
    },
    efc: {
      key: "efc",
      lead: EFC_REGISTRATION.name,
      detail: efc.kind === "open" ? "registration open" : "registration opens soon",
      cta: efc.kind === "open" ? "Register" : "Learn more",
      href: efc.kind === "open" ? EFC_REGISTRATION.registerHref : EFC_REGISTRATION.href,
    },
  };
  const items = announcementKeys(pathname).map((k) => all[k]);
  const count = items.length;

  useEffect(() => {
    if (count < 2 || reduce) return;
    const t = window.setInterval(() => setIndex((i) => (i + 1) % count), ROTATE_MS);
    return () => window.clearInterval(t);
  }, [count, reduce]);

  if (count === 0) return null;
  const current = items[index % count] ?? items[0]!;

  const link = (item: Item) => (
    <Link
      key={item.key}
      href={item.href}
      className="group inline-flex min-w-0 items-center gap-2 underline-offset-4 hover:underline focus-visible:underline"
    >
      <span className="truncate">
        <span className="font-semibold">{item.lead}</span> <span className="text-white/70 dark:text-black/65">{item.detail}</span>
      </span>
      <span className="inline-flex shrink-0 items-center gap-1 font-semibold">
        {item.cta} <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
      </span>
    </Link>
  );

  return (
    <div className="bg-[#0e0e0e] text-sm text-white dark:bg-[#ededea] dark:text-[#0e0e0e]" role="region" aria-label="Registration open">
      <div className="mx-auto flex h-10 w-full max-w-[1280px] items-center justify-center gap-8 px-6 lg:px-10">
        {/* desktop: everything */}
        <div className="hidden items-center gap-8 md:flex">
          {items.map((item, i) => (
            <span key={item.key} className="flex items-center gap-8">
              {i > 0 && <span aria-hidden="true" className="h-4 w-px bg-white/25 dark:bg-black/20" />}
              {link(item)}
            </span>
          ))}
        </div>
        {/* phone: one at a time */}
        <div className="relative flex h-10 w-full items-center justify-center overflow-hidden md:hidden">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={current.key}
              className="flex min-w-0 max-w-full"
              initial={reduce ? false : { y: 18, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={reduce ? { opacity: 0 } : { y: -18, opacity: 0 }}
              transition={{ type: "spring", stiffness: 320, damping: 30 }}
            >
              {link(current)}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
