import type { Metadata } from "next";
import Link from "next/link";

import RegisterForm from "@/components/efc/RegisterForm";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  path: "/efc/register",
  title: "Register for the Engineering Family Challenge",
  description:
    "Register as an engineering, technology, technician or craft student for the Engineering Family Challenge. Free to enter, with or without a team.",
  ogSlug: "efc",
  ogAlt: "Engineering Family Challenge registration",
});

export default function EfcRegisterPage() {
  return (
    <div className="container-default pb-24 pt-14 sm:pt-20"><div className="max-w-5xl">
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-black/55 dark:text-white/55">Engineering Family Challenge</p>
      <h1 className="mt-3 font-display text-[clamp(2.4rem,4.6vw,3.75rem)] font-semibold leading-[1.04] tracking-[-0.04em] text-[#0e0e0e] dark:text-white">Register as a student</h1>
      <p className="mt-4 max-w-2xl text-lg text-black/70 dark:text-white/70">
        Takes about five minutes. Have a link to your proof of study ready.{" "}
        <Link href="/efc/" className="font-medium text-[#0e0e0e] underline underline-offset-4 dark:text-white">Read the rules</Link> first if you have not.
      </p>
      <div className="mt-10">
        <RegisterForm />
      </div>
    </div></div>
  );
}
