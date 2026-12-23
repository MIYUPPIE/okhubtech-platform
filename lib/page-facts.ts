/**
 * The values /about and /contact fill their {tokens} with, each read from a
 * data file, never typed. lib/pages.ts (or the admin's "pages" document)
 * writes "{productCount}" or "{email}"; the page fills them from here.
 *
 * Split in two so the browser can refill after a live update: the counts are
 * computed at build time from the content the page loaded (API or lib/) and
 * passed down; the contact details come from lib/contact.ts, which the client
 * bundle carries anyway.
 */

import { BANK, EMAIL, FACEBOOK, INSTAGRAM, LOCATION, LOCATION_SHORT, MAILTO, PHONE_DISPLAY, TEL, whatsappLink } from "@/lib/contact";
import type { PageToken } from "@/lib/pages";

/** The build-time half: counts and lists from the catalogue. */
export type PageCounts = Readonly<Pick<Record<PageToken, string>, "productCount" | "sectorCount" | "sectors" | "bootcampCount" | "guideSize">>;

/** "a, b, and c": the sectors, in the order products were added. */
function sectorList(sectors: readonly string[]): string {
  if (sectors.length <= 1) return sectors[0] ?? "";
  return `${sectors.slice(0, -1).join(", ")}, and ${sectors[sectors.length - 1]}`;
}

/**
 * Every sector represented in the real catalogue, in the order products were
 * added, so /about's claim about what OKHub builds is the actual list, not
 * five sectors picked to sound good.
 */
export function pageCounts(input: {
  products: readonly { readonly sector: string }[];
  bootcamp: readonly unknown[];
  /** The robotics guide PDF's size, e.g. "1.2 MB" (lib/media.ts, kept out of the browser bundle). */
  guideSize: string;
}): PageCounts {
  const sectors = [...new Set(input.products.map((p) => p.sector))].map((s) => s.toLowerCase());
  return {
    productCount: String(input.products.length),
    sectorCount: String(sectors.length),
    sectors: sectorList(sectors),
    bootcampCount: String(input.bootcamp.length),
    guideSize: input.guideSize,
  };
}

/** Every token's value: the counts plus the contact details and links. */
export function pageFacts(counts: PageCounts, whatsappMessage: string): Readonly<Record<PageToken, string>> {
  return {
    ...counts,
    email: EMAIL,
    phone: PHONE_DISPLAY,
    location: LOCATION,
    locationShort: LOCATION_SHORT,
    bankName: BANK.name,
    bankAccountName: BANK.accountName,
    bankAccountNumber: BANK.accountNumber,
    mailto: MAILTO,
    tel: TEL,
    // The admin form trims what it saves; the space lets the visitor carry on typing.
    whatsapp: whatsappLink(`${whatsappMessage.trimEnd()} `),
    instagram: INSTAGRAM,
    facebook: FACEBOOK,
  };
}
