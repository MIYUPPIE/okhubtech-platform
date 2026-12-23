import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

import type { NextConfig } from "next";

/**
 * The admin's contact details ("site" content), when the prebuild content
 * sync (scripts/content/sync-content.mjs) fetched them and they passed the
 * contract and scripts/verify-pages.mjs. lib/contact.ts applies them; an
 * empty string means it keeps CONTACT_DEFAULTS. Build-time only: contact
 * details are inlined into every page and the client bundle.
 */
function siteContact(): string {
  const file = join(process.cwd(), ".content", "snapshot.json");
  if (!existsSync(file)) return "";
  try {
    const snapshot = JSON.parse(readFileSync(file, "utf8")) as { collections?: { site?: { data?: unknown } } };
    const data = snapshot.collections?.site?.data;
    return data ? JSON.stringify(data) : "";
  } catch {
    return "";
  }
}

const nextConfig: NextConfig = {
  // Static HTML export for LiteSpeed/Apache shared hosting (cPanel).
  output: 'export',

  // REQUIRED for Apache/LiteSpeed. Without it the export writes
  // `services/cctv-surveillance.html` next to a real `services/cctv-surveillance/`
  // directory holding only RSC `.txt` payloads. mod_dir then 301s
  // `/services/cctv-surveillance` -> `/services/cctv-surveillance/`, finds no
  // index.html in that directory, and serves an autoindex listing instead of the
  // page. With trailingSlash the HTML is written as
  // `services/cctv-surveillance/index.html`, which the directory request serves.
  trailingSlash: true,

  env: {
    OKHUB_SITE_CONTACT: siteContact(),
  },

  // No Image Optimization server exists on static hosting.
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
