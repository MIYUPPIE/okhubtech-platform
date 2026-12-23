/**
 * The content collections the PHP API serves, with the local copy each falls
 * back to. Names match contracts/content/registry.json.
 */

import type { BootcampProject } from "@/lib/bootcamp";
import type { SiteContact } from "@/lib/contact";
import type { HomeContent } from "@/lib/home";
import type { Kit } from "@/lib/kits";
import type { LabItem } from "@/lib/lab";
import type { PortfolioItem, PortfolioPageContent } from "@/lib/portfolio";
import type { Practice } from "@/lib/practices";
import type { CompanyPages } from "@/lib/pages";
import type { Product } from "@/lib/products";
import type { SecurityContent } from "@/lib/security";
import type { ServicePage } from "@/lib/service-pages";
import type { NfcContent } from "@/lib/nfc";
import type { BootcampContent } from "@/lib/bootcamp-page";
import type { SchoolsContent } from "@/lib/schools";
import type { StudioContent } from "@/lib/studio";

export type ContentMap = {
  products: readonly Product[];
  kits: readonly Kit[];
  lab: readonly LabItem[];
  practices: readonly Practice[];
  "bootcamp-projects": readonly BootcampProject[];
  security: SecurityContent;
  home: HomeContent;
  portfolio: readonly PortfolioItem[];
  "portfolio-page": PortfolioPageContent;
  services: readonly ServicePage[];
  pages: CompanyPages;
  site: SiteContact;
  nfc: NfcContent;
  bootcamp: BootcampContent;
  schools: SchoolsContent;
  studio: StudioContent;
};

export type ContentName = keyof ContentMap;

/** Where a page's content came from, for the page and for the build log. */
export type Loaded<K extends ContentName> = {
  readonly name: K;
  readonly data: ContentMap[K];
  /** The API's version for this content, or "local" for the copy in lib/. */
  readonly version: string;
  readonly source: "api" | "local";
};

export const DOCUMENTS: ReadonlySet<ContentName> = new Set<ContentName>(["security", "home", "portfolio-page", "pages", "site", "nfc", "bootcamp", "schools", "studio"]);
