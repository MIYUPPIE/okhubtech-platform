"use client";

/**
 * The order / enquiry form every "order", "apply", "quote" and "talk about a
 * project" button opens (through LeadButton).
 *
 * Flow: a short form, POST /api/v1/leads, then a real link that opens
 * WhatsApp with the details and the reference typed in. If the API cannot be
 * reached or fails, the same link is offered without a reference and the
 * dialog says the record was not saved: the visitor can always reach us.
 *
 * WhatsApp is always a link the visitor clicks, never window.open after an
 * await, so popup blockers have nothing to block.
 *
 * Accessibility: a native <dialog> opened with showModal() (the rest of the
 * page is inert, Escape closes it), a heading that labels it, a <label> for
 * every field, errors tied to their field with aria-describedby, and focus
 * back on the button that opened it when it closes.
 */

import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Minus, Plus, X } from "lucide-react";

import { discountRate, naira, type Kit } from "@/lib/kits";
import {
  LEAD_COMMON_FIELDS,
  LEAD_DETAIL_FIELDS,
  LEAD_OPTIONS,
  MESSAGE_REQUIRED,
  PhpApiError,
  leadWhatsappLink,
  submitLead,
  type KitOrderItem,
  type LeadDetails,
  type LeadKind,
  type LeadPayload,
  type LeadTextContext,
} from "@/lib/leads";

export type Option = { readonly value: string; readonly label: string };

export type LeadDialogProps<K extends LeadKind = LeadKind> = {
  kind: K;
  /** Values filled in before the visitor types: a kit, a CCTV track, the service or project the page is about. */
  prefill?: Partial<LeadDetails[K]>;
  /** The live kit catalogue, for kit orders. */
  kits?: readonly Kit[];
  /** For a service enquiry from a page that covers several services: what they can pick. */
  services?: readonly Option[];
  /** Names for slugs in the WhatsApp text and the "About" line. */
  titles?: Readonly<Record<string, string>>;
  /** First line of the WhatsApp message, when the page has its own (often edited in the admin). */
  opener?: string;
  onClose: () => void;
};

const HEADINGS: { readonly [K in LeadKind]: string } = {
  kit_order: "Order kits",
  bootcamp_application: "Apply for the bootcamp",
  school_proposal: "Request a proposal",
  cctv_quote: "Get a CCTV quote",
  service_enquiry: "Tell us about your project",
  project_enquiry: "Talk about a build",
};

const MESSAGE_LABELS: { readonly [K in LeadKind]: string } = {
  kit_order: "Anything else, such as delivery notes",
  bootcamp_application: "Anything we should know",
  school_proposal: "Anything else",
  cctv_quote: "What you have in mind",
  service_enquiry: "What do you need?",
  project_enquiry: "What should it do?",
};

/** Whole numbers on the wire. */
const INTEGER_FIELDS = new Set(["age", "student_count", "teachers", "people"]);

/** Same pattern as the contract's phone field. */
const PHONE = /^\+?[0-9][0-9 ()-]{6,30}$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type ItemRow = { slug: string; variant: string; qty: string };
type Phase =
  | { step: "form" }
  | { step: "sending" }
  | { step: "saved"; ref: string; link: string }
  | { step: "unsaved"; reason: string; link: string };

const label = "block text-sm font-medium text-[#0e0e0e] dark:text-white";
const field =
  "mt-1.5 block w-full rounded-lg border border-[#d6d6d1] bg-white px-3.5 py-2.5 text-base text-[#0e0e0e] placeholder:text-black/45 focus:border-[#0e0e0e] focus:outline-none aria-[invalid=true]:border-red-700 disabled:opacity-60 dark:border-white/15 dark:bg-[#0b0b0b] dark:text-white dark:placeholder:text-white/40 dark:focus:border-white dark:aria-[invalid=true]:border-red-400";
const errorText = "mt-1.5 text-sm text-red-700 dark:text-red-400";
const muted = "text-black/60 dark:text-white/60";
const textButton =
  "inline-flex items-center gap-1.5 text-sm font-medium text-[#0e0e0e] underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 dark:text-white";

function initialValues(kind: LeadKind, prefill: Record<string, unknown>): Record<string, string> {
  const v: Record<string, string> = { name: "", phone: "", email: "", message: "", website: "" };
  for (const f of Object.keys(LEAD_DETAIL_FIELDS[kind])) {
    if (f === "items") continue;
    const p = prefill[f];
    v[`details.${f}`] = p === undefined ? "" : String(p);
  }
  if (kind === "bootcamp_application") {
    v["details.applicant"] ||= "parent";
    v["details.schedule"] ||= "either";
    v["details.has_laptop"] ||= "false";
  }
  if (kind === "school_proposal") v["details.wants"] ||= "both";
  if (kind === "cctv_quote") v["details.track"] ||= "installation";
  return v;
}

function initialItems(prefill: Record<string, unknown>, kits: readonly Kit[]): ItemRow[] {
  const items = (prefill.items as KitOrderItem[] | undefined) ?? [];
  if (items.length > 0) return items.map((i) => ({ slug: i.slug, variant: i.variant ?? "", qty: String(i.qty) }));
  return [{ slug: kits[0]?.slug ?? "", variant: "", qty: "1" }];
}

/** Which details fields this form shows, given what has been picked so far. */
function visibleFields(kind: LeadKind, values: Record<string, string>, prefill: Record<string, unknown>, hasServices: boolean): Set<string> {
  const out = new Set(Object.keys(LEAD_DETAIL_FIELDS[kind]));
  if (kind === "cctv_quote") {
    if (values["details.track"] === "training") out.delete("site_type");
    else out.delete("people");
  }
  // Fixed by the page the button sits on.
  if (kind === "bootcamp_application" && prefill.cohort !== undefined) out.delete("cohort");
  if (kind === "service_enquiry" && !hasServices) out.delete("service");
  if (kind === "project_enquiry") out.delete("project");
  return out;
}

export default function LeadDialog<K extends LeadKind>({ kind, prefill, kits = [], services, titles = {}, opener, onClose }: LeadDialogProps<K>) {
  const pre = (prefill ?? {}) as Record<string, unknown>;
  const dialogRef = useRef<HTMLDialogElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const id = useId();
  const [values, setValues] = useState(() => initialValues(kind, pre));
  const [items, setItems] = useState<ItemRow[]>(() => initialItems(pre, kits));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [phase, setPhase] = useState<Phase>({ step: "form" });
  const [skipLink, setSkipLink] = useState<string | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog === null) return;
    if (!dialog.open) dialog.showModal();
    const root = document.documentElement;
    const overflow = root.style.overflow;
    root.style.overflow = "hidden";
    return () => {
      root.style.overflow = overflow;
    };
  }, []);

  const hasServices = services !== undefined && services.length > 0;
  const visible = visibleFields(kind, values, pre, hasServices);
  const messageRequired = MESSAGE_REQUIRED.includes(kind);
  const kitNames = Object.fromEntries(kits.map((k) => [k.slug, k.name]));
  const ctx: LeadTextContext = { ...(opener !== undefined ? { opener } : {}), kitNames, titles: { ...titles, ...Object.fromEntries((services ?? []).map((s) => [s.value, s.label])) } };
  const busy = phase.step === "sending";
  const set = (name: string, value: string) => setValues((v) => ({ ...v, [name]: value }));
  const errorId = (name: string) => `${id}-${name}-error`;

  function buildPayload(): Omit<LeadPayload<K>, "kind"> {
    const details: Record<string, unknown> = {};
    for (const f of Object.keys(LEAD_DETAIL_FIELDS[kind])) {
      if (f === "items") {
        details.items = items.map((r) => ({
          slug: r.slug,
          ...(r.variant !== "" ? { variant: r.variant } : {}),
          qty: Number(r.qty),
        }));
        continue;
      }
      if (!visible.has(f) && pre[f] === undefined) continue;
      const raw = (values[`details.${f}`] ?? "").trim();
      if (raw === "") continue;
      details[f] = INTEGER_FIELDS.has(f) ? Number(raw) : f === "has_laptop" ? raw === "true" : raw;
    }
    const text = (name: string) => (values[name] ?? "").trim();
    return {
      name: text("name"),
      phone: text("phone"),
      ...(text("email") !== "" ? { email: text("email") } : {}),
      ...(text("message") !== "" ? { message: text("message") } : {}),
      ...(values.website ? { website: values.website } : {}),
      source_page: window.location.pathname,
      details: details as LeadDetails[K],
    } as Omit<LeadPayload<K>, "kind">;
  }

  /** What the browser can tell before asking the server. */
  function check(): Record<string, string> {
    const out: Record<string, string> = {};
    const need = (name: string, text: string) => {
      // Same wording as the API's messages.
      if ((values[name] ?? "").trim() === "") out[name] = `${text} is required.`;
    };
    need("name", LEAD_COMMON_FIELDS.name.label);
    need("phone", LEAD_COMMON_FIELDS.phone.label);
    const phone = (values.phone ?? "").trim();
    const email = (values.email ?? "").trim();
    if (out.phone === undefined && !PHONE.test(phone)) out.phone = "Enter a phone number, digits only, e.g. 0803 123 4567.";
    if (email !== "" && !EMAIL.test(email)) out.email = "Enter a valid email address, or leave it empty.";
    if (messageRequired) need("message", LEAD_COMMON_FIELDS.message.label);
    const specs = LEAD_DETAIL_FIELDS[kind] as Record<string, { label: string; required: boolean }>;
    for (const [f, spec] of Object.entries(specs)) {
      if (f === "items" || !visible.has(f)) continue;
      const required = spec.required || (kind === "cctv_quote" && f === "site_type");
      if (required) need(`details.${f}`, spec.label);
    }
    items.forEach((r, i) => {
      if (kind !== "kit_order") return;
      const q = Number(r.qty);
      if (!Number.isInteger(q) || q < 1 || q > 500) out[`details.items.${i}.qty`] = "Enter a quantity from 1 to 500.";
      if (r.slug === "") out[`details.items.${i}.slug`] = "Choose a kit.";
    });
    return out;
  }

  function focusFirstError(found: Record<string, string>) {
    const first = Object.keys(found)[0];
    if (first === undefined) return;
    requestAnimationFrame(() => {
      const el = formRef.current?.querySelector<HTMLElement>(`[name="${CSS.escape(first)}"]`);
      el?.focus();
    });
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const found = check();
    setErrors(found);
    if (Object.keys(found).length > 0) {
      focusFirstError(found);
      return;
    }
    const payload = buildPayload();
    const fallback = leadWhatsappLink(kind, payload, undefined, ctx);
    setPhase({ step: "sending" });
    setSkipLink(null);
    try {
      const { ref } = await submitLead(kind, payload);
      setPhase({ step: "saved", ref, link: leadWhatsappLink(kind, payload, ref, ctx) });
    } catch (error) {
      if (error instanceof PhpApiError && error.status === 422) {
        const fromServer = Object.fromEntries(
          Object.entries(error.errors).map(([k, list]) => [k, list[0] ?? "Check this field."]),
        );
        setErrors(fromServer);
        setPhase({ step: "form" });
        // The visitor can still reach us if the form will not take what they have.
        setSkipLink(fallback);
        focusFirstError(fromServer);
        return;
      }
      const reason = error instanceof PhpApiError && error.status === 429
        ? "Too many requests from this connection in the last minute."
        : error instanceof PhpApiError && error.status === 0
          ? "We could not reach our server."
          : "Our server had a problem.";
      setPhase({ step: "unsaved", reason, link: fallback });
    }
  }

  function close() {
    dialogRef.current?.close();
  }

  const fieldError = (name: string): ReactNode =>
    errors[name] !== undefined ? (
      <p id={errorId(name)} className={errorText}>
        {errors[name]}
      </p>
    ) : null;
  const a11y = (name: string) => ({
    id: `${id}-${name}`,
    name,
    "aria-invalid": errors[name] !== undefined,
    "aria-describedby": errors[name] !== undefined ? errorId(name) : undefined,
    disabled: busy,
  });

  const textField = (name: string, text: string, opts: { type?: string; required?: boolean; autoComplete?: string; inputMode?: "numeric" | "tel" | "email"; min?: number; max?: number } = {}) => (
    <div key={name}>
      <label htmlFor={`${id}-${name}`} className={label}>
        {text}
        {opts.required === false && <span className={`font-normal ${muted}`}> (optional)</span>}
      </label>
      <input
        {...a11y(name)}
        type={opts.type ?? "text"}
        value={values[name] ?? ""}
        onChange={(e) => set(name, e.target.value)}
        autoComplete={opts.autoComplete ?? "off"}
        inputMode={opts.inputMode}
        min={opts.min}
        max={opts.max}
        className={field}
      />
      {fieldError(name)}
    </div>
  );

  const selectField = (name: string, text: string, options: readonly Option[], placeholder?: string) => (
    <div key={name}>
      <label htmlFor={`${id}-${name}`} className={label}>
        {text}
      </label>
      <select {...a11y(name)} value={values[name] ?? ""} onChange={(e) => set(name, e.target.value)} className={field}>
        {placeholder !== undefined && <option value="">{placeholder}</option>}
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      {fieldError(name)}
    </div>
  );

  const optionsOf = (f: keyof typeof LEAD_OPTIONS): Option[] =>
    Object.entries(LEAD_OPTIONS[f]).map(([value, text]) => ({ value, label: text }));

  const detailField = (f: string): ReactNode => {
    if (!visible.has(f)) return null;
    const spec = (LEAD_DETAIL_FIELDS[kind] as Record<string, { label: string; required: boolean }>)[f];
    if (spec === undefined) return null;
    const name = `details.${f}`;
    if (f in LEAD_OPTIONS) {
      const placeholder = f === "site_type" ? "Choose one" : undefined;
      return selectField(name, spec.label, optionsOf(f as keyof typeof LEAD_OPTIONS), placeholder);
    }
    if (f === "service") return selectField(name, spec.label, services ?? [], "Choose a service");
    if (f === "has_laptop") {
      return (
        <div key={name} className="flex items-start gap-3">
          <input
            {...a11y(name)}
            type="checkbox"
            checked={values[name] === "true"}
            onChange={(e) => set(name, e.target.checked ? "true" : "false")}
            className="mt-1 h-5 w-5 rounded border-[#d6d6d1] accent-[#0e0e0e] dark:accent-white"
          />
          <label htmlFor={`${id}-${name}`} className={label}>
            The student has their own laptop <span className={`font-normal ${muted}`}>(needed for admission)</span>
          </label>
        </div>
      );
    }
    if (INTEGER_FIELDS.has(f)) {
      return textField(name, spec.label, { type: "number", inputMode: "numeric", required: spec.required, min: f === "teachers" ? 0 : 1 });
    }
    const required = spec.required || (kind === "cctv_quote" && f === "site_type");
    return textField(name, spec.label, { required, autoComplete: f === "location" ? "address-level2" : "off" });
  };

  // ------------------------------------------------------------------ kits
  const kitBySlug = new Map(kits.map((k) => [k.slug, k]));
  const unit = (r: ItemRow): number | undefined => {
    const kit = kitBySlug.get(r.slug);
    if (kit === undefined) return undefined;
    return r.variant === "" ? kit.price : kit.variants.find((v) => v.label === r.variant)?.price;
  };
  const qtyTotal = items.reduce((n, r) => n + (Number(r.qty) || 0), 0);
  const gross = items.reduce((n, r) => n + (unit(r) ?? 0) * (Number(r.qty) || 0), 0);
  const rate = discountRate(qtyTotal);
  const net = Math.round(gross * (1 - rate));
  const setItem = (i: number, patch: Partial<ItemRow>) => setItems((rows) => rows.map((r, j) => (j === i ? { ...r, ...patch } : r)));

  const kitRows = (
    <fieldset className="space-y-4">
      <legend className={label}>{LEAD_DETAIL_FIELDS.kit_order.items.label}</legend>
      {items.map((r, i) => {
        const kit = kitBySlug.get(r.slug);
        const base = `details.items.${i}`;
        return (
          <div key={i} className="grid grid-cols-[minmax(0,1fr)_5.5rem_auto] items-end gap-3 border-t border-[#d6d6d1] pt-4 dark:border-white/10">
            <div className="col-span-3 sm:col-span-1">
              <label htmlFor={`${id}-${base}.slug`} className="sr-only">
                Kit {i + 1}
              </label>
              <select
                {...a11y(`${base}.slug`)}
                value={r.slug}
                onChange={(e) => setItem(i, { slug: e.target.value, variant: "" })}
                className={field}
              >
                {kits.map((k) => (
                  <option key={k.slug} value={k.slug}>
                    {k.name}, {naira(k.price)}
                  </option>
                ))}
              </select>
              {fieldError(`${base}.slug`)}
              {kit !== undefined && kit.variants.length > 0 && (
                <>
                  <label htmlFor={`${id}-${base}.variant`} className="sr-only">
                    Option for kit {i + 1}
                  </label>
                  <select
                    {...a11y(`${base}.variant`)}
                    value={r.variant}
                    onChange={(e) => setItem(i, { variant: e.target.value })}
                    className={field}
                  >
                    <option value="">Base kit, {naira(kit.price)}</option>
                    {kit.variants.map((v) => (
                      <option key={v.label} value={v.label}>
                        {v.label}, {naira(v.price)}
                      </option>
                    ))}
                  </select>
                  {fieldError(`${base}.variant`)}
                </>
              )}
            </div>
            <div className="col-start-1 sm:col-start-2">
              <label htmlFor={`${id}-${base}.qty`} className="text-sm text-black/60 dark:text-white/60">
                Quantity
              </label>
              <input
                {...a11y(`${base}.qty`)}
                type="number"
                inputMode="numeric"
                min={1}
                max={500}
                value={r.qty}
                onChange={(e) => setItem(i, { qty: e.target.value })}
                className={field}
              />
            </div>
            <div className="pb-2.5">
              {items.length > 1 && (
                <button
                  type="button"
                  className={textButton}
                  onClick={() => setItems((rows) => rows.filter((_, j) => j !== i))}
                  disabled={busy}
                >
                  <Minus className="h-4 w-4" aria-hidden="true" /> Remove<span className="sr-only"> kit {i + 1}</span>
                </button>
              )}
            </div>
            {errors[`${base}.qty`] !== undefined && <div className="col-span-3">{fieldError(`${base}.qty`)}</div>}
          </div>
        );
      })}
      {items.length < 20 && kits.length > 0 && (
        <button
          type="button"
          className={textButton}
          onClick={() => setItems((rows) => [...rows, { slug: kits[0]?.slug ?? "", variant: "", qty: "1" }])}
          disabled={busy}
        >
          <Plus className="h-4 w-4" aria-hidden="true" /> Add another kit
        </button>
      )}
      {fieldError("details.items")}
      <p className="border-t border-[#d6d6d1] pt-4 text-base text-[#0e0e0e] dark:border-white/10 dark:text-white" aria-live="polite">
        Estimate: <span className="font-semibold tabular-nums">{naira(net)}</span> for {qtyTotal} kit{qtyTotal === 1 ? "" : "s"}
        {rate > 0 && <span className={muted}> after the {Math.round(rate * 100)}% school discount</span>}.{" "}
        <span className={`text-sm ${muted}`}>We confirm the price when we reply.</span>
      </p>
    </fieldset>
  );

  // ----------------------------------------------------------------- about
  const about =
    kind === "service_enquiry" && !hasServices && pre.service !== undefined
      ? titles[String(pre.service)] ?? String(pre.service)
      : kind === "project_enquiry" && pre.project !== undefined
        ? titles[String(pre.project)] ?? String(pre.project)
        : kind === "bootcamp_application" && pre.cohort !== undefined
          ? String(pre.cohort)
          : undefined;

  const headingId = `${id}-heading`;
  // Errors for fields this form does not show (a prefilled service, say) are listed at the top.
  const shown = new Set(["name", "phone", "email", "message", ...[...visible].map((f) => `details.${f}`)]);
  const unmatched = Object.entries(errors).filter(([k]) => !shown.has(k) && !k.startsWith("details.items"));

  const dialog = (
    <dialog
      ref={dialogRef}
      aria-labelledby={headingId}
      data-lead-dialog={kind}
      onClose={onClose}
      className="m-auto max-h-[92vh] w-[min(36rem,calc(100vw-2rem))] overflow-y-auto rounded-xl border border-[#d6d6d1] bg-white p-0 text-[#0e0e0e] backdrop:bg-black/60 dark:border-white/10 dark:bg-[#141414] dark:text-white"
    >
      <div className="p-6 sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <h2 id={headingId} className="font-display text-2xl font-semibold tracking-[-0.02em]">
            {HEADINGS[kind]}
          </h2>
          <button type="button" onClick={close} className={`${textButton} -mr-1 p-1`} aria-label="Close">
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {phase.step === "saved" ? (
          <div className="mt-6" role="status">
            <p className="text-lg">Saved. Your reference is</p>
            <p className="mt-2 font-display text-3xl font-semibold tracking-[-0.01em] tabular-nums" data-lead-ref>
              {phase.ref}
            </p>
            <p className={`mt-4 text-base ${muted}`}>
              Continue on WhatsApp to send us the details. The reference is already in the message, so we can find your
              request straight away.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href={phase.link} target="_blank" rel="noreferrer" className="btn-primary" data-lead-whatsapp="saved">
                Continue on WhatsApp
              </a>
              <button type="button" onClick={close} className="btn-secondary">
                Close
              </button>
            </div>
          </div>
        ) : phase.step === "unsaved" ? (
          <div className="mt-6" role="alert">
            <p className="text-lg">We could not save this just now.</p>
            <p className={`mt-2 text-base ${muted}`}>
              {phase.reason} Your details are not lost: continue on WhatsApp and they go to us in the message.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href={phase.link} target="_blank" rel="noreferrer" className="btn-primary" data-lead-whatsapp="unsaved">
                Continue on WhatsApp
              </a>
              <button type="button" onClick={() => setPhase({ step: "form" })} className="btn-secondary">
                Try again
              </button>
            </div>
          </div>
        ) : (
          <form ref={formRef} noValidate onSubmit={submit} className="mt-2" aria-busy={busy}>
            <p className={`text-base ${muted}`}>
              We save your request, then WhatsApp opens with the details typed in.
              {about !== undefined && (
                <>
                  {" "}
                  About: <span className="font-medium text-[#0e0e0e] dark:text-white">{about}</span>.
                </>
              )}
            </p>

            {unmatched.length > 0 && (
              <ul className={`mt-4 space-y-1 ${errorText}`} role="alert">
                {unmatched.map(([k, msg]) => (
                  <li key={k}>{msg}</li>
                ))}
              </ul>
            )}

            <div className="mt-6 space-y-5">
              {kind === "kit_order" && kits.length > 0 && kitRows}
              {Object.keys(LEAD_DETAIL_FIELDS[kind])
                .filter((f) => f !== "items")
                .map(detailField)}

              <div className="grid gap-5 border-t border-[#d6d6d1] pt-5 sm:grid-cols-2 dark:border-white/10">
                {textField("name", LEAD_COMMON_FIELDS.name.label, { autoComplete: "name" })}
                {textField("phone", LEAD_COMMON_FIELDS.phone.label, { type: "tel", autoComplete: "tel", inputMode: "tel" })}
                <div className="sm:col-span-2">
                  {textField("email", LEAD_COMMON_FIELDS.email.label, { type: "email", autoComplete: "email", required: false })}
                </div>
              </div>

              <div>
                <label htmlFor={`${id}-message`} className={label}>
                  {MESSAGE_LABELS[kind]}
                  {!messageRequired && <span className={`font-normal ${muted}`}> (optional)</span>}
                </label>
                <textarea
                  {...a11y("message")}
                  rows={messageRequired ? 4 : 3}
                  value={values.message ?? ""}
                  onChange={(e) => set("message", e.target.value)}
                  className={field}
                />
                {fieldError("message")}
              </div>

              {/* Honeypot: off-screen and out of the tab order; people never fill it. */}
              <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
                <label htmlFor={`${id}-website`}>Leave this empty</label>
                <input
                  id={`${id}-website`}
                  name="website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={values.website ?? ""}
                  onChange={(e) => set("website", e.target.value)}
                />
              </div>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3">
              <button type="submit" className="btn-primary" disabled={busy}>
                {busy ? "Saving…" : "Save and continue"}
              </button>
              {skipLink !== null && (
                <a href={skipLink} target="_blank" rel="noreferrer" className={textButton} data-lead-whatsapp="skip">
                  Skip the form and continue on WhatsApp
                </a>
              )}
            </div>
          </form>
        )}
      </div>
    </dialog>
  );

  return createPortal(dialog, document.body);
}
