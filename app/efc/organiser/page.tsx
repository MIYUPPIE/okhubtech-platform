import type { Metadata } from "next";

import OrganiserConsole from "@/components/efc/OrganiserConsole";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  path: "/efc/organiser",
  title: "Organisers: Engineering Family Challenge",
  description: "Organiser console for the Engineering Family Challenge: verification, teams, milestones, judges and results.",
  ogSlug: "efc",
  ogAlt: "Engineering Family Challenge organiser console",
  noindex: true,
});

export default function EfcOrganiserPage() {
  return (
    <div className="container-default pb-24 pt-14 sm:pt-20"><div className="max-w-7xl">
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-black/55 dark:text-white/55">Engineering Family Challenge</p>
      <h1 className="mt-3 font-display text-[clamp(2.4rem,4.6vw,3.75rem)] font-semibold leading-[1.04] tracking-[-0.04em] text-[#0e0e0e] dark:text-white">Organiser console</h1>
      <div className="mt-8">
        <OrganiserConsole />
      </div>
    </div></div>
  );
}
