import { BookOpen, CheckCircle2, MessageCircle, ShieldCheck, Truck, Wallet, type LucideIcon } from "lucide-react";

import SpotlightCard from "@/components/site/SpotlightCard";
import { KIT_PROMISES } from "@/lib/kits";

const ICONS: Record<string, LucideIcon> = {
  Tested: ShieldCheck,
  Tutorial: BookOpen,
  Support: MessageCircle,
  Delivery: Truck,
  Payment: Wallet,
};

/** What every kit ships with, straight from KIT_PROMISES. */
export default function PromiseGrid() {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
      {KIT_PROMISES.map((p) => {
        const Icon = ICONS[p.title] ?? CheckCircle2;
        return (
          <li key={p.title}>
            <SpotlightCard className="h-full">
              <span className="grid h-10 w-10 place-items-center rounded-xl border border-black/10 bg-[#f4f1e8] dark:border-white/10 dark:bg-white/5">
                <Icon className="h-5 w-5 text-gold-ink" aria-hidden="true" />
              </span>
              <h3 className="mt-4 font-display text-lg font-semibold text-black dark:text-white">{p.title}</h3>
              <p className="mt-1.5 text-sm text-black/70 dark:text-white/70">{p.detail}</p>
            </SpotlightCard>
          </li>
        );
      })}
    </ul>
  );
}
