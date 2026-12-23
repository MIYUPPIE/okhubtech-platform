/**
 * Entry point for the content contract generator.
 *
 * Every content type the PHP API stores is named here. The shapes themselves
 * live next to their data in lib/*.ts, with JSDoc tags (@minItems, @pattern,
 * @minLength) carrying the rules. scripts/content/build-contract.mjs turns
 * these into contracts/content/schemas/*.schema.json; the gate fails if the
 * committed schemas drift from the types.
 */

import type { BootcampProject } from "../../lib/bootcamp";
import type { SiteContact } from "../../lib/contact";
import type { HomeContent } from "../../lib/home";
import type { Kit } from "../../lib/kits";
import type { LabItem } from "../../lib/lab";
import type { PortfolioItem, PortfolioPageContent } from "../../lib/portfolio";
import type { Practice } from "../../lib/practices";
import type { CompanyPages } from "../../lib/pages";
import type { Product } from "../../lib/products";
import type { SecurityContent } from "../../lib/security";
import type { ServicePage } from "../../lib/service-pages";
import type { NfcContent } from "../../lib/nfc";
import type { BootcampContent } from "../../lib/bootcamp-page";
import type { SchoolsContent } from "../../lib/schools";
import type { StudioContent } from "../../lib/studio";

export type ProductsItem = Product;
export type KitsItem = Kit;
export type LabItemEntry = LabItem;
export type PracticesItem = Practice;
export type BootcampProjectsItem = BootcampProject;
export type SecurityDocument = SecurityContent;
export type HomeDocument = HomeContent;
export type PortfolioEntry = PortfolioItem;
export type PortfolioPageDocument = PortfolioPageContent;
export type ServicePagesItem = ServicePage;
export type CompanyPagesDocument = CompanyPages;
export type SiteDocument = SiteContact;
export type NfcDocument = NfcContent;
export type BootcampDocument = BootcampContent;
export type SchoolsDocument = SchoolsContent;
export type StudioDocument = StudioContent;
