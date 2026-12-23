/**
 * Orders and enquiries ("leads"): what the site sends to POST /api/v1/leads.
 *
 * Mirrors contracts/leads/lead.schema.json, the source of truth that the
 * Laravel API turns into its validation rules. scripts/verify-leads.mjs fails
 * the build if any field, label, required flag or option here drifts from
 * that file.
 *
 * Deliberately import-free: the gate loads this file with Node directly.
 */

export const LEAD_KINDS = [
  "kit_order",
  "bootcamp_application",
  "school_proposal",
  "cctv_quote",
  "service_enquiry",
  "project_enquiry",
] as const;
export type LeadKind = (typeof LEAD_KINDS)[number];

/** Choices offered for an enum field, value then label, in the schema's order. */
export const LEAD_OPTIONS = {
  applicant: { parent: "A parent or guardian", student: "The student" },
  schedule: { saturdays: "Saturdays in term", holidays: "Weekdays in the holidays", either: "Either" },
  wants: { lab_pack: "Lab packs (kits)", training: "Staff training", both: "Both" },
  track: { training: "Training", purchase: "Equipment purchase", installation: "Installation" },
  site_type: {
    home: "Home",
    estate: "Estate",
    school: "School",
    office: "Office",
    shop: "Shop",
    warehouse: "Warehouse",
    other: "Other",
  },
} as const;
type Opt<F extends keyof typeof LEAD_OPTIONS> = keyof (typeof LEAD_OPTIONS)[F];

export type KitOrderItem = { slug: string; variant?: string; qty: number };

/** The `details` object for each kind. */
export type LeadDetails = {
  kit_order: { items: KitOrderItem[]; location?: string };
  bootcamp_application: {
    cohort: string;
    applicant: Opt<"applicant">;
    student_name?: string;
    age: number;
    schedule: Opt<"schedule">;
    has_laptop: boolean;
  };
  school_proposal: {
    school_name: string;
    role: string;
    location: string;
    student_count: number;
    wants: Opt<"wants">;
    teachers?: number;
    start?: string;
  };
  cctv_quote: { track: Opt<"track">; site_type?: Opt<"site_type">; location: string; people?: number };
  /** One of the /services/<slug> pages, or "general". Checked against lib/site.ts by the gate. */
  service_enquiry: { service: string };
  /** One of the /portfolio/<slug> pages. */
  project_enquiry: { project: string };
};

export type LeadPayload<K extends LeadKind = LeadKind> = {
  kind: K;
  name: string;
  phone: string;
  email?: string;
  message?: string;
  /** The page the visitor was on, e.g. "/kits/". */
  source_page: string;
  /** Honeypot: always empty from a person. */
  website?: string;
  details: LeadDetails[K];
};

export type LeadResponse = { ref: string; kind: LeadKind };

/** Labels for the fields every lead has. Equal to the schema's titles. */
export const LEAD_COMMON_FIELDS = {
  name: { label: "Your name", required: true },
  phone: { label: "Phone or WhatsApp number", required: true },
  email: { label: "Email", required: false },
  message: { label: "Message", required: false },
} as const;

type FieldSpec = { readonly label: string; readonly required: boolean };
type DetailFields = { readonly [K in LeadKind]: { readonly [F in keyof LeadDetails[K]]-?: FieldSpec } };

/**
 * Every details field of every kind, with its label and whether the API
 * requires it. The mapped type makes tsc fail if a field in LeadDetails is
 * missing here; the gate fails if this differs from the schema.
 */
export const LEAD_DETAIL_FIELDS = {
  kit_order: {
    items: { label: "Kits", required: true },
    location: { label: "Delivery town or city", required: false },
  },
  bootcamp_application: {
    cohort: { label: "Cohort", required: true },
    applicant: { label: "Who is applying", required: true },
    student_name: { label: "Student's name", required: false },
    age: { label: "Student's age", required: true },
    schedule: { label: "When they can attend", required: true },
    has_laptop: { label: "Has their own laptop", required: true },
  },
  school_proposal: {
    school_name: { label: "School name", required: true },
    role: { label: "Your role", required: true },
    location: { label: "Town or city", required: true },
    student_count: { label: "Number of students", required: true },
    wants: { label: "What you want", required: true },
    teachers: { label: "Teachers you can release", required: false },
    start: { label: "When you want to start", required: false },
  },
  cctv_quote: {
    track: { label: "What you need", required: true },
    // Required for purchase and installation; the API says so per track.
    site_type: { label: "Kind of site", required: false },
    location: { label: "Town or city", required: true },
    people: { label: "People to train", required: false },
  },
  service_enquiry: { service: { label: "Service", required: true } },
  project_enquiry: { project: { label: "Project", required: true } },
} as const satisfies DetailFields;

/** Kinds whose message is required (an enquiry with nothing in it is not one). */
export const MESSAGE_REQUIRED: readonly LeadKind[] = ["service_enquiry", "project_enquiry"];

export const KIND_LABELS: { readonly [K in LeadKind]: string } = {
  kit_order: "Kit order",
  bootcamp_application: "Bootcamp application",
  school_proposal: "School proposal",
  cctv_quote: "CCTV quote",
  service_enquiry: "Service enquiry",
  project_enquiry: "Project enquiry",
};

/** First line of the WhatsApp message, per kind. */
const OPENERS: { readonly [K in LeadKind]: string } = {
  kit_order: "Hello OKHub, I would like to order kits.",
  bootcamp_application: "Hello OKHub, I would like to apply for the 4IR Bootcamp.",
  school_proposal: "Hello OKHub, I would like a proposal for our school.",
  cctv_quote: "Hello OKHub, I would like a quote for CCTV and access control.",
  service_enquiry: "Hello OKHub, I would like to talk about a project.",
  project_enquiry: "Hello OKHub, I would like to talk about a build like one of your projects.",
};

/** Optional names the caller knows: kit names by slug, service and project titles by slug. */
export type LeadTextContext = {
  /** First line instead of the kind's default, e.g. the admin-edited enquiry text of a practice. */
  opener?: string;
  kitNames?: Readonly<Record<string, string>>;
  titles?: Readonly<Record<string, string>>;
};

function valueText(field: string, value: unknown, ctx: LeadTextContext): string {
  if (typeof value === "boolean") return value ? "Yes" : "No";
  const options = (LEAD_OPTIONS as Record<string, Record<string, string> | undefined>)[field];
  const text = String(value);
  return options?.[text] ?? ctx.titles?.[text] ?? text;
}

/**
 * The message typed into WhatsApp after the form: the request in words, and
 * the reference when the API stored it, so the team can find the record.
 */
export function leadWhatsappText<K extends LeadKind>(
  kind: K,
  payload: Omit<LeadPayload<K>, "kind" | "source_page">,
  ref?: string,
  ctx: LeadTextContext = {},
): string {
  const lines: string[] = [ctx.opener?.trim() || OPENERS[kind]];
  if (ref !== undefined) lines.push(`Reference: ${ref}`);
  lines.push(`Name: ${payload.name}`, `Phone: ${payload.phone}`);
  if (payload.email) lines.push(`Email: ${payload.email}`);

  const specs = LEAD_DETAIL_FIELDS[kind] as Record<string, FieldSpec>;
  for (const [field, value] of Object.entries(payload.details as Record<string, unknown>)) {
    if (value === undefined || value === "" || value === null) continue;
    if (field === "items" && Array.isArray(value)) {
      for (const item of value as KitOrderItem[]) {
        const name = ctx.kitNames?.[item.slug] ?? item.slug;
        lines.push(`${item.qty} x ${name}${item.variant ? ` (${item.variant})` : ""}`);
      }
      continue;
    }
    lines.push(`${specs[field]?.label ?? field}: ${valueText(field, value, ctx)}`);
  }
  if (payload.message) lines.push("", payload.message);
  return lines.join("\n");
}

/** OKH-261223-K4F9: the shape of a reference the API hands out. */
export const LEAD_REF = /^OKH-\d{6}-[ABCDEFGHJKMNPQRSTUVWXYZ23456789]{4}$/;
