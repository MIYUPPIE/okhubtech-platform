/**
 * Canonical contact details for OKHub Technology.
 *
 * Single source of truth. Before this file the site shipped four different
 * answers to "how do I reach OKHub": the footer had info@okhubtech.com and
 * +2349069958990, ContactSection had hello@okhub.tech, FloatingContact dialled
 * +2348081130222, and /contact listed partners@/capital@/press@/talent@/legal@
 * on okhub.tech plus an "Abuja HQ": a domain OKHub does not own and an office
 * that does not exist.
 *
 * Every component that renders a phone number, an email address or a location
 * must import from here. scripts/verify-contact.test.mjs fails the build if a
 * literal reappears anywhere in the source tree.
 */

/**
 * The contact details as one document, "site", that the admin edits under
 * Site content > Contact details. They change rarely and are read by client
 * components, JSON-LD and the NFC order PDF alike, so they are applied at
 * BUILD time, not refreshed in the browser:
 *
 *   scripts/content/sync-content.mjs checks the API's copy against the
 *   contract and scripts/verify-pages.mjs (checkSiteContact) and writes what
 *   passed to .content/snapshot.json; next.config.ts hands that to the build
 *   as OKHUB_SITE_CONTACT; this file applies it. With no API, a refused copy
 *   or no build at all (tests, tsc, Node gates) the defaults below are used.
 *
 * Either way this file stays the one place the code reads a contact detail
 * from, and CONTACT_DEFAULTS stays the only place one is typed.
 */
export type SiteContact = {
  /**
   * The only monitored inbox.
   * @pattern ^[^\s@]+@[^\s@]+\.[a-z]{2,}$
   */
  readonly email: string;
  /**
   * Dialable form, E.164, e.g. +2349069958990. Used for tel: and as the WhatsApp identity.
   * @pattern ^\+[1-9]\d{7,14}$
   */
  readonly phoneE164: string;
  /**
   * The same number grouped for reading. Display only, never in a link.
   * @pattern ^\+?[\d ]{8,20}$
   */
  readonly phoneDisplay: string;
  /** Where OKHub operates from, in full. @minLength 5 */
  readonly location: string;
  /** Short form for tight spaces (footer, cards). @minLength 2 */
  readonly locationShort: string;
  /** @pattern ^https://www\.facebook\.com/[A-Za-z0-9.]+$ */
  readonly facebook: string;
  /** @pattern ^https://www\.instagram\.com/[A-Za-z0-9._]+$ */
  readonly instagram: string;
  /**
   * Bank transfer details for course fees and invoices.
   *
   * Public by design: an account name, bank and account number are what you
   * hand out to *receive* money, not credentials. Nothing here authorises a
   * debit. Keep the account name exact: payers match it before they send.
   */
  readonly bank: {
    /** @minLength 2 */
    readonly name: string;
    /** @minLength 2 */
    readonly accountName: string;
    /** NUBAN, ten digits. @pattern ^\d{10}$ */
    readonly accountNumber: string;
  };
};

/** The details as typed here; the seed the API imports and the build's fallback. */
export const CONTACT_DEFAULTS: SiteContact = {
  email: "info@okhubtech.com",
  phoneE164: "+2349069958990",
  phoneDisplay: "+234 906 995 8990",
  location: "Mokola, Ibadan, Oyo State, Nigeria",
  locationShort: "Ibadan, Nigeria",
  // www.facebook.com and web.facebook.com serve the same page; www is the
  // canonical one to publish. Every social link was requested and answered
  // 200 before it was put here: the footer once carried linkedin.com and
  // twitter.com, those sites' own front pages and not OKHub at all.
  facebook: "https://www.facebook.com/okhubtech",
  instagram: "https://www.instagram.com/okhubtech",
  bank: {
    name: "Paystack MFB",
    accountName: "OKHUB TECHNOLOGY",
    accountNumber: "0102106463",
  },
};

const filled = (v: unknown): v is string => typeof v === "string" && v.trim() !== "";

/**
 * The build's copy of the details (a JSON string), if it has every field,
 * else the defaults. Never half of each: a partial copy is a broken one.
 */
export function applySiteContact(raw: string | undefined, defaults: SiteContact): SiteContact {
  if (!raw) return defaults;
  let v: unknown;
  try {
    v = JSON.parse(raw);
  } catch {
    return defaults;
  }
  if (!v || typeof v !== "object") return defaults;
  const c = v as Record<string, unknown>;
  const bank = (c.bank ?? {}) as Record<string, unknown>;
  const fields = [c.email, c.phoneE164, c.phoneDisplay, c.location, c.locationShort, c.facebook, c.instagram];
  if (!fields.every(filled) || ![bank.name, bank.accountName, bank.accountNumber].every(filled)) return defaults;
  return v as SiteContact;
}

/** What this build uses. next.config.ts inlines OKHUB_SITE_CONTACT; elsewhere it is unset. */
export const SITE_CONTACT: SiteContact = applySiteContact(process.env.OKHUB_SITE_CONTACT, CONTACT_DEFAULTS);

/** The only monitored inbox. */
export const EMAIL = SITE_CONTACT.email;

/** Dialable form, E.164. Used for tel: and as the WhatsApp identity. */
export const PHONE_E164 = SITE_CONTACT.phoneE164;

/** Human-readable grouping of PHONE_E164. Display only, never in an href. */
export const PHONE_DISPLAY = SITE_CONTACT.phoneDisplay;

/** wa.me wants the E.164 digits with no "+" and no separators. */
export const WHATSAPP_NUMBER = PHONE_E164.replace(/\D/g, "");

/** Where OKHub actually operates from. */
export const LOCATION = SITE_CONTACT.location;

/** Short form for tight spaces (footer, cards). */
export const LOCATION_SHORT = SITE_CONTACT.locationShort;

export const MAILTO = `mailto:${EMAIL}`;
export const TEL = `tel:${PHONE_E164}`;

/** Chat link for any number (digits only, country code first). The customer's own number on an NFC card, not OKHub's. */
export const whatsappChatUrl = (digits: string) => `https://wa.me/${digits}`;

/** Deep link into WhatsApp, optionally with the message pre-filled. */
export const whatsappLink = (message?: string) =>
  `https://wa.me/${WHATSAPP_NUMBER}${message ? `?text=${encodeURIComponent(message)}` : ""}`;

/** Social accounts (see CONTACT_DEFAULTS for how they were checked). */
export const FACEBOOK = SITE_CONTACT.facebook;
export const INSTAGRAM = SITE_CONTACT.instagram;

/**
 * Reels published on the Instagram account, newest first.
 *
 * Stored by shortcode, not by full permalink, because the two Instagram URL
 * forms are not interchangeable: the account-scoped one people copy from the
 * app (/okhubtech/reel/<id>/) is what a human shares, while the embed only
 * takes the bare /reel/<id>/embed/ form. Deriving both from the shortcode
 * means the link and the player can never disagree.
 *
 * Titles are the opening line of each reel's own caption, read off the embed
 * payload rather than written here: see scripts/verify-contact.mjs for why
 * nothing on this site gets a caption somebody invented.
 */
/**
 * Which permalink form Instagram serves a clip under. Reels sit at /reel/,
 * feed videos at /p/. Both accept the /embed/ suffix, but the link a reader
 * clicks should be the one Instagram itself hands out for that post.
 */
export type ReelKind = "reel" | "post";

export type Reel = {
  /** Instagram shortcode: the segment after /reel/ or /p/. */
  id: string;
  /** Defaults to "reel". */
  kind?: ReelKind;
  title: string;
  blurb: string;
  /** Runtime in seconds, from the post's own metadata. */
  seconds: number;
};

export const REELS: readonly Reel[] = [
  {
    id: "DbjAWTsgMuh",
    title: "A hands-free voting kiosk",
    blurb:
      "Biometric voter registration and a voting kiosk with no keyboard and no mouse: pick a language, look at the camera, point at a party.",
    seconds: 151,
  },
  {
    id: "DbdIjVDlIxe",
    title: "A robot that takes orders in Yoruba",
    blurb:
      "Yoruba Live Voice wired to an ESP32-S3 with motor drivers: spoken Yoruba to understanding to movement, with no English in the middle.",
    seconds: 164,
  },
  {
    id: "C5nPiNiNdc9",
    kind: "post",
    title: "A submersible pump, drawn part by part",
    blurb:
      "Bearing, impeller stack and housing modelled in SolidWorks 2023: the CAD that has to be right before anything gets cut or printed.",
    seconds: 15,
  },
  {
    id: "DaSXdAOitWP",
    title: "Making CCTV cameras think",
    blurb:
      "Most Nigerian businesses already own cameras that only record problems. SmartEyes is the edge-AI layer that makes them prevent one.",
    seconds: 95,
  },
];

/** What a person opens when they tap the post. */
const reelSegment = (kind: ReelKind = "reel") => (kind === "post" ? "p" : "reel");

export const reelPermalink = (id: string, kind: ReelKind = "reel") =>
  `${INSTAGRAM}/${reelSegment(kind)}/${id}/`;

/** What the iframe player loads. Only the bare form works here. */
export const reelEmbed = (id: string, kind: ReelKind = "reel") =>
  `https://www.instagram.com/${reelSegment(kind)}/${id}/embed/`;

/** Bank transfer details for course fees and invoices (see SiteContact.bank). */
export const BANK = SITE_CONTACT.bank;
