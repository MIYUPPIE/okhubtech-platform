import { ArrowUpRight, Facebook, Instagram, Landmark, Mail, MapPin, MessageCircle, Phone, type LucideIcon } from "lucide-react";

import SectionHeader from "@/components/site/SectionHeader";
import SpotlightCard from "@/components/site/SpotlightCard";

export type Channel = {
  title: string;
  detail: string;
  meta: string;
  /** Makes the card a link. mailto:, tel: and https: are all fine. */
  href?: string;
  external?: boolean;
};

const ICONS: Record<string, LucideIcon> = {
  Email: Mail,
  Call: Phone,
  WhatsApp: MessageCircle,
  Visit: MapPin,
  Instagram,
  Facebook,
  "Bank transfer": Landmark,
};

/**
 * Every direct way to reach OKHub, as cards that light up under the pointer.
 * The details come from lib/contact.ts through the page; nothing is typed in
 * here (scripts/verify-contact.mjs).
 */
export default function ChannelGrid({ channels }: { channels: readonly Channel[] }) {
  return (
    <section className="container-default pb-16" aria-labelledby="channels">
      <SectionHeader id="channels" eyebrow="Contact" title="Direct channels" />
      <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {channels.map((channel) => {
          const Icon = ICONS[channel.title] ?? ArrowUpRight;
          const body = (
            <SpotlightCard className="flex h-full flex-col">
              <div className="flex items-center justify-between gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-2xl border border-black/10 bg-gold-primary/15 text-gold-ink dark:border-white/10">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                {channel.href !== undefined && (
                  <ArrowUpRight
                    className="h-4 w-4 text-black/40 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-black motion-reduce:transition-none dark:text-white/40 dark:group-hover:text-white"
                    aria-hidden="true"
                  />
                )}
              </div>
              <p className="mt-5 text-xs uppercase tracking-[0.18em] text-black/50 dark:text-white/50">{channel.title}</p>
              <p className="mt-1 break-words font-display text-xl font-semibold text-black dark:text-white">{channel.detail}</p>
              <p className="mt-2 text-sm text-black/65 dark:text-white/65">{channel.meta}</p>
            </SpotlightCard>
          );

          return (
            <li key={channel.title} className={channel.title === "Bank transfer" ? "sm:col-span-2 lg:col-span-1" : ""}>
              {channel.href !== undefined ? (
                <a
                  href={channel.href}
                  {...(channel.external ? { target: "_blank", rel: "noreferrer" } : {})}
                  className="group block h-full rounded-3xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--gold-primary)]"
                >
                  {body}
                </a>
              ) : (
                body
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
