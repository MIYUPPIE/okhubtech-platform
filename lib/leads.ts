/**
 * Orders and enquiries: send one to the PHP API, then hand the visitor to
 * WhatsApp with the reference typed in. Types and labels live in
 * lib/leads-contract.ts, mirrored from contracts/leads/lead.schema.json.
 */
import { whatsappLink } from "@/lib/contact";
import { postPhpApi } from "@/lib/php-api";

import {
  leadWhatsappText,
  type LeadKind,
  type LeadPayload,
  type LeadResponse,
  type LeadTextContext,
} from "./leads-contract";

export * from "./leads-contract";
export { PhpApiError } from "@/lib/php-api";

/** POST /api/v1/leads. Throws PhpApiError (status 0 offline, 422 with field errors). */
export function submitLead<K extends LeadKind>(kind: K, payload: Omit<LeadPayload<K>, "kind">): Promise<LeadResponse> {
  return postPhpApi<LeadResponse>("leads", { ...payload, kind });
}

/** wa.me link with the request, and the reference when there is one. */
export function leadWhatsappLink<K extends LeadKind>(
  kind: K,
  payload: Omit<LeadPayload<K>, "kind" | "source_page">,
  ref?: string,
  ctx?: LeadTextContext,
): string {
  return whatsappLink(leadWhatsappText(kind, payload, ref, ctx));
}
