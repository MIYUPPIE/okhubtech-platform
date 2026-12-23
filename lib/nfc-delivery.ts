/**
 * Gets the finished PDF to OKHub's WhatsApp.
 *
 * okhubtech.com is a static export on shared hosting, so the WhatsApp token
 * lives in the Laravel API (services/api), never in the browser. Two routes,
 * tried in order:
 *
 *  1. DIRECT. The page POSTs the PDF to the API (POST /api/v1/nfc-orders). The
 *     API stores the order with its PDF (visible in the admin under NFC
 *     orders), then sends it to OKHub's WhatsApp. No tap needed. Contract:
 *     services/api/app/Http/Controllers/Api/NfcOrderController.php.
 *
 *  2. HAND-OFF. If the API is not configured for this build, unreachable, or
 *     WhatsApp refused (502), the browser's share sheet is offered (phones can
 *     attach the PDF straight into WhatsApp) and otherwise the PDF downloads
 *     and a wa.me chat opens with the order summary typed in. The customer has
 *     to press send, which is the most a browser can do.
 */

import { whatsappLink } from "./contact";
import { whatsappCaption, whatsappFallbackText, type Order } from "./nfc";
import { PHP_API_URL } from "./php-api";

export const ENDPOINT = `${PHP_API_URL}/api/v1/nfc-orders`;

const LOOPBACK = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?(\/|$)/;

/** A build without NEXT_PUBLIC_PHP_API_URL points at localhost: never call that from a visitor's machine. */
export function endpointUsable(endpoint: string, pageHost: string): boolean {
  if (!endpoint) return false;
  if (LOOPBACK.test(endpoint)) return pageHost === "localhost" || pageHost === "127.0.0.1";
  return true;
}

export type DeliveryResult =
  | { via: "direct" }
  | { via: "share" }
  | { via: "whatsapp-link"; url: string };

export function buildForm(o: Order, pdf: Blob, fileName: string): FormData {
  const f = new FormData();
  f.set("ref", o.ref);
  f.set("name", o.customer.name);
  f.set("phone", o.customer.phone);
  f.set("caption", whatsappCaption(o));
  f.set("website", ""); // honeypot: real visitors never fill this
  f.set("pdf", new File([pdf], fileName, { type: "application/pdf" }));
  return f;
}

export async function deliver(o: Order, pdf: Blob, fileName: string, endpoint = ENDPOINT): Promise<DeliveryResult> {
  const host = typeof window !== "undefined" ? window.location.hostname : "";
  if (endpointUsable(endpoint, host)) {
    try {
      const res = await fetch(endpoint, { method: "POST", headers: { Accept: "application/json" }, body: buildForm(o, pdf, fileName) });
      if (res.ok) return { via: "direct" };
    } catch {
      /* fall through to hand-off */
    }
  }

  const file = new File([pdf], fileName, { type: "application/pdf" });
  const nav = typeof navigator !== "undefined" ? navigator : undefined;
  if (nav?.canShare?.({ files: [file] })) {
    try {
      await nav.share({ files: [file], text: whatsappCaption(o), title: o.ref });
      return { via: "share" };
    } catch {
      /* user cancelled the sheet: fall through to the link */
    }
  }

  const url = URL.createObjectURL(pdf);
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
  return { via: "whatsapp-link", url: whatsappLink(whatsappFallbackText(o)) };
}
