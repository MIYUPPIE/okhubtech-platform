import type { Metadata } from "next";

import CertificateCheck from "@/components/efc/CertificateCheck";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  path: "/efc/verify",
  title: "Verify an Engineering Family Challenge certificate",
  description: "Check that an Engineering Family Challenge certificate is genuine using the code printed on it.",
  ogSlug: "efc",
  ogAlt: "Verify an Engineering Family Challenge certificate",
  noindex: true,
});

export default function EfcVerifyPage() {
  return (
    <div className="container-default pb-24 pt-14 sm:pt-20"><div className="max-w-3xl">
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-black/55 dark:text-white/55">Engineering Family Challenge</p>
      <h1 className="mt-3 font-display text-[clamp(2.4rem,4.6vw,3.75rem)] font-semibold leading-[1.04] tracking-[-0.04em] text-[#0e0e0e] dark:text-white">Verify a certificate</h1>
      <p className="mt-4 text-lg text-black/70 dark:text-white/70">
        Employers and institutions can confirm who earned a certificate, in which seat and for which team.
      </p>
      <div className="mt-8">
        <CertificateCheck />
      </div>
    </div></div>
  );
}
