import type { Metadata } from "next";

import StudentDashboard from "@/components/efc/StudentDashboard";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  path: "/efc/dashboard",
  title: "Student dashboard: Engineering Family Challenge",
  description: "Sign in with your access token to manage your team, log your work and track milestones in the Engineering Family Challenge.",
  ogSlug: "efc",
  ogAlt: "Engineering Family Challenge student dashboard",
  noindex: true,
});

export default function EfcDashboardPage() {
  return (
    <div className="container-default pb-24 pt-14 sm:pt-20"><div className="max-w-6xl">
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-black/55 dark:text-white/55">Engineering Family Challenge</p>
      <h1 className="mt-3 font-display text-[clamp(2.4rem,4.6vw,3.75rem)] font-semibold leading-[1.04] tracking-[-0.04em] text-[#0e0e0e] dark:text-white">Student dashboard</h1>
      <div className="mt-8">
        <StudentDashboard />
      </div>
    </div></div>
  );
}
