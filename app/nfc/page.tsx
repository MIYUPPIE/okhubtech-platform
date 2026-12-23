import type { Metadata } from "next";

import NfcPage from "@/components/nfc/NfcPage";
import { getContent } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";

/**
 * /nfc. Copy, card list and every price are the "nfc" content document:
 * edited in the admin, pulled at build time when it passes the gates
 * (scripts/verify-programmes.mjs checkNfcDocument), else lib/nfc.ts. The designer
 * itself is components/nfc/.
 */
const nfc = getContent("nfc");

export const metadata: Metadata = pageMetadata({
  path: "/nfc",
  ogSlug: "nfc",
  ogAlt: "Custom NFC cards from OKHub: design, price and order online",
  title: nfc.data.seo.title,
  description: nfc.data.seo.description,
});

export default function Page() {
  return <NfcPage initial={nfc} />;
}
