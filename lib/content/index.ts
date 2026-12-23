/**
 * Build-time content for the static pages.
 *
 * `npm run build` first runs scripts/content/sync-content.mjs, which pulls
 * each collection from the PHP API, checks it against the contract and the
 * same gates that guard lib/*.ts, and writes what passed to
 * .content/snapshot.json. Pages read that here. Anything missing or refused
 * falls back to the copy in lib/, so a build never fails because the API is
 * down, and never ships content the gates would reject.
 *
 * Server only: it reads the file system while pages render at build time.
 */

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { BOOTCAMP_PROJECTS } from "@/lib/bootcamp";
import { CONTACT_DEFAULTS } from "@/lib/contact";
import { HOME } from "@/lib/home";
import { KITS } from "@/lib/kits";
import { LAB } from "@/lib/lab";
import { PORTFOLIO, PORTFOLIO_PAGE } from "@/lib/portfolio";
import { PRACTICES } from "@/lib/practices";
import { PAGES } from "@/lib/pages";
import { PRODUCTS } from "@/lib/products";
import { SECURITY_CONTENT } from "@/lib/security";
import { SERVICE_PAGES } from "@/lib/service-pages";
import { NFC } from "@/lib/nfc";
import { BOOTCAMP_PAGE } from "@/lib/bootcamp-page";
import { SCHOOLS } from "@/lib/schools";
import { STUDIO } from "@/lib/studio";

import type { ContentMap, ContentName, Loaded } from "./types";

export type { ContentMap, ContentName, Loaded } from "./types";

export const LOCAL: ContentMap = {
  products: PRODUCTS,
  kits: KITS,
  lab: LAB,
  practices: PRACTICES,
  "bootcamp-projects": BOOTCAMP_PROJECTS,
  security: SECURITY_CONTENT,
  home: HOME,
  portfolio: PORTFOLIO,
  "portfolio-page": PORTFOLIO_PAGE,
  services: SERVICE_PAGES,
  pages: PAGES,
  site: CONTACT_DEFAULTS,
  nfc: NFC,
  bootcamp: BOOTCAMP_PAGE,
  schools: SCHOOLS,
  studio: STUDIO,
};

type Snapshot = {
  collections: Partial<Record<ContentName, { version: string; data: unknown }>>;
};

export const SNAPSHOT_PATH = join(process.cwd(), ".content", "snapshot.json");

let snapshot: Snapshot | null | undefined;

function readSnapshot(): Snapshot | null {
  if (snapshot === undefined) {
    snapshot = existsSync(SNAPSHOT_PATH) ? (JSON.parse(readFileSync(SNAPSHOT_PATH, "utf8")) as Snapshot) : null;
  }
  return snapshot;
}

export function getContent<K extends ContentName>(name: K): Loaded<K> {
  const entry = readSnapshot()?.collections[name];
  if (entry) {
    return { name, data: entry.data as ContentMap[K], version: entry.version, source: "api" };
  }
  return { name, data: LOCAL[name], version: "local", source: "local" };
}
