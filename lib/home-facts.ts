/**
 * The figures the home page shows, each read from a data file, never typed.
 *
 * The home copy (lib/home.ts, or the admin's "home" document) writes
 * {tokens} such as "From {kitFrom}"; the page fills them from here. Counts
 * for the numbers band come from here too. Pass the content the page loaded
 * (API or lib/), so the home page agrees with /kits, /products and the rest.
 */

import type { BootcampProject } from "@/lib/bootcamp";
import { EMAIL, LOCATION, PHONE_DISPLAY } from "@/lib/contact";
import type { HomeToken, ProofItem } from "@/lib/home";
import { DISCOUNT_TIERS, KIT_PROMISES, naira, type Kit } from "@/lib/kits";
import { PRICING } from "@/lib/nfc";
import type { Product } from "@/lib/products";
import type { Course } from "@/lib/security";

export type HomeFacts = Readonly<Record<HomeToken, string>>;
export type HomeCounts = Readonly<Record<ProofItem["count"], number>>;

const promise = (title: string) => KIT_PROMISES.find((p) => p.title === title)?.detail ?? "";
const percent = (rate: number) => `${Math.round(rate * 100)}%`;

export function homeFacts(input: {
  kits: readonly Kit[];
  products: readonly Product[];
  bootcamp: readonly BootcampProject[];
  courses: readonly Course[];
  /** Portfolio projects, including any added in the admin. */
  portfolio: readonly unknown[];
}): { facts: HomeFacts; counts: HomeCounts } {
  const { kits, products, bootcamp, courses, portfolio } = input;
  const nfcFrom = Math.min(...Object.values(PRICING.breaks).flatMap((b) => b.map((x) => x.unit)));
  const [topTier] = DISCOUNT_TIERS;

  const facts: HomeFacts = {
    kitFrom: naira(Math.min(...kits.map((k) => k.price))),
    kitCount: String(kits.length),
    kitTopDiscount: percent(topTier?.rate ?? 0),
    kitDiscounts: [...DISCOUNT_TIERS]
      .reverse()
      .map((t) => `${percent(t.rate)} off ${t.minQty} or more`)
      .join(", "),
    kitSupport: promise("Support"),
    kitDelivery: promise("Delivery"),
    kitPayment: promise("Payment"),
    nfcFrom: naira(nfcFrom),
    courses: courses.map((c) => `an ${c.title.toLowerCase()}`).join(" and "),
    bootcampBuilds: bootcamp.map((p) => p.title).join(", "),
    location: LOCATION,
    phone: PHONE_DISPLAY,
    email: EMAIL,
  };

  const counts: HomeCounts = {
    products: products.length,
    portfolio: portfolio.length,
    kits: kits.length,
    bootcamp: bootcamp.length,
  };

  return { facts, counts };
}
