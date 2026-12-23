"use client";

/**
 * Keeps a statically built page in step with the admin panel.
 *
 * The page renders with the content baked in at build time. Once it is on
 * screen, this asks the PHP API for the latest published version and swaps
 * it in if it changed and passes the same contract the API enforces. The
 * browser's HTTP cache revalidates with the API's ETag, so an unchanged
 * collection costs one small 304.
 *
 * Any failure (API down, old browser, content that fails the check) keeps
 * the built copy. Visitors never see an error from here.
 */

import { useEffect, useState } from "react";

import { PHP_API_URL } from "@/lib/php-api";

import type { ContentMap, ContentName, Loaded } from "./types";
import { DOCUMENTS } from "./types";
import * as validators from "./validators.generated.mjs";

type Validator = (value: unknown) => boolean;

const VALIDATE: Record<ContentName, Validator> = {
  products: validators.validate_products,
  kits: validators.validate_kits,
  lab: validators.validate_lab,
  practices: validators.validate_practices,
  "bootcamp-projects": validators.validate_bootcamp_projects,
  security: validators.validate_security,
  home: validators.validate_home,
  portfolio: validators.validate_portfolio,
  "portfolio-page": validators.validate_portfolio_page,
  services: validators.validate_services,
  pages: validators.validate_pages,
  site: validators.validate_site,
  nfc: validators.validate_nfc,
  bootcamp: validators.validate_bootcamp,
  schools: validators.validate_schools,
  studio: validators.validate_studio,
};

const LOOPBACK = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;

/** A site built without NEXT_PUBLIC_PHP_API_URL must not send visitors to their own machine. */
export function apiReachable(apiUrl: string, pageHost: string): boolean {
  if (!apiUrl) return false;
  if (LOOPBACK.test(apiUrl)) return pageHost === "localhost" || pageHost === "127.0.0.1";
  return true;
}

/** The API payload as page data, or null if it must not be shown. */
export function acceptPayload<K extends ContentName>(name: K, payload: unknown): { data: ContentMap[K]; version: string } | null {
  if (!payload || typeof payload !== "object") return null;
  const p = payload as { collection?: unknown; version?: unknown; items?: unknown; document?: unknown };
  if (p.collection !== name || typeof p.version !== "string") return null;
  const validate = VALIDATE[name];
  if (DOCUMENTS.has(name)) {
    return validate(p.document) ? { data: p.document as ContentMap[K], version: p.version } : null;
  }
  if (!Array.isArray(p.items) || p.items.length === 0) return null;
  return p.items.every((item) => validate(item)) ? { data: p.items as unknown as ContentMap[K], version: p.version } : null;
}

export function useLiveContent<K extends ContentName>(initial: Loaded<K>): ContentMap[K] {
  const [data, setData] = useState<ContentMap[K]>(initial.data);

  useEffect(() => {
    if (!apiReachable(PHP_API_URL, window.location.hostname)) return;
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 8000);

    fetch(`${PHP_API_URL}/api/v1/content/${initial.name}`, {
      headers: { Accept: "application/json" },
      signal: controller.signal,
    })
      .then((response) => (response.ok ? response.json() : null))
      .then((payload) => {
        const accepted = acceptPayload(initial.name, payload);
        if (accepted && accepted.version !== initial.version) setData(accepted.data);
      })
      .catch(() => undefined)
      .finally(() => window.clearTimeout(timer));

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [initial.name, initial.version]);

  return data;
}
