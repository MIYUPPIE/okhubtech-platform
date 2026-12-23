import { ArrowUpRight, Facebook, Instagram, Landmark, Mail, MapPin, MessageCircle, Phone, type LucideIcon } from "lucide-react";

import SectionHeader from "@/components/site/SectionHeader";

export type Channel = {
  /** Picks the icon (lib/pages.ts ContactChannel). Without one, the title does. */
  kind?: string;
  title: string;
  detail: string;
  meta: string;
  /** Makes the row a link. mailto:, tel: and https: are all fine. */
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

const ICONS_BY_KIND: Record<string, LucideIcon> = {
  email: Mail,
  phone: Phone,
  whatsapp: MessageCircle,
  visit: MapPin,
  instagram: Instagram,
  facebook: Facebook,
  bank: Landmark,
};

/**
 * Every direct way to reach OKHub, as a plain two-column list on hairlines
 * (docs/design/industrial-clarity.md: lists are rows, not card grids). The
 * details come from lib/contact.ts through the page; nothing is typed in here
 * (scripts/verify-contact.mjs).
 */
export default function ChannelGrid({ channels }: { channels: readonly Channel[] }) {
  return (
    <section className="container-default pb-24" aria-labelledby="channels">
      <SectionHeader id="channels" eyebrow="Contact" title="Direct channels" />
      <ul className="mt-10 grid gap-x-10 border-b border-[#d6d6d1] sm:grid-cols-2 dark:border-white/10">
        {channels.map((channel) => {
          const Icon = (channel.kind !== undefined ? ICONS_BY_KIND[channel.kind] : undefined) ?? ICONS[channel.title] ?? ArrowUpRight;
          const body = (
            <div className="grid grid-cols-[2rem_1fr_auto] items-start gap-x-4">
              <Icon className="mt-0.5 h-5 w-5 text-black/60 dark:text-white/60" aria-hidden="true" />
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-black/55 dark:text-white/55">{channel.title}</p>
                <p className="mt-2 break-words font-display text-xl font-semibold tracking-[-0.01em] text-[#0e0e0e] group-hover:underline group-hover:underline-offset-4 sm:text-2xl dark:text-white">
                  {channel.detail}
                </p>
                <p className="mt-1 text-base text-black/65 dark:text-white/65">{channel.meta}</p>
              </div>
              {channel.href !== undefined ? (
                <ArrowUpRight
                  className="mt-0.5 h-5 w-5 text-black/50 transition-colors group-hover:text-[#0e0e0e] dark:text-white/50 dark:group-hover:text-white"
                  aria-hidden="true"
                />
              ) : (
                <span aria-hidden="true" />
              )}
            </div>
          );

          return (
            <li
              key={channel.title}
              className={`border-t border-[#d6d6d1] py-7 dark:border-white/10 ${
                channel.kind === "bank" || channel.title === "Bank transfer" ? "sm:col-span-2" : ""
              }`}
            >
              {channel.href !== undefined ? (
                <a
                  href={channel.href}
                  {...(channel.external ? { target: "_blank", rel: "noreferrer" } : {})}
                  className="group block rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0e0e0e] dark:focus-visible:outline-white"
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
