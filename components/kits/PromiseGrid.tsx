import { BookOpen, CheckCircle2, MessageCircle, ShieldCheck, Truck, Wallet, type LucideIcon } from "lucide-react";

import { KIT_PROMISES } from "@/lib/kits";

const ICONS: Record<string, LucideIcon> = {
  Tested: ShieldCheck,
  Tutorial: BookOpen,
  Support: MessageCircle,
  Delivery: Truck,
  Payment: Wallet,
};

/** What every kit ships with, straight from KIT_PROMISES: five plain columns, each under a hairline. */
export default function PromiseGrid() {
  return (
    <ul className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-5">
      {KIT_PROMISES.map((p) => {
        const Icon = ICONS[p.title] ?? CheckCircle2;
        return (
          <li key={p.title} className="border-t border-[#d6d6d1] pt-6 dark:border-white/10">
            <Icon className="h-5 w-5 text-black/60 dark:text-white/60" aria-hidden="true" />
            <h3 className="mt-5 font-display text-2xl font-semibold tracking-[-0.02em] text-[#0e0e0e] dark:text-white">
              {p.title}
            </h3>
            <p className="mt-2 text-base text-black/70 dark:text-white/70">{p.detail}</p>
          </li>
        );
      })}
    </ul>
  );
}
