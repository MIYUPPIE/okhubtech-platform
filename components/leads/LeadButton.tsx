"use client";

/**
 * The trigger for an order or enquiry: renders a button with the page's own
 * button style and opens LeadDialog for one kind of lead. Every order,
 * apply, quote and "talk about a project" button on the site goes through
 * this, so each one leaves a record in the admin before WhatsApp opens.
 * scripts/verify-leads.mjs fails the build if one of those flows links
 * straight to WhatsApp instead.
 */

import { useRef, useState, type ReactNode } from "react";

import type { LeadKind } from "@/lib/leads";

import LeadDialog, { type LeadDialogProps } from "./LeadDialog";

export type LeadButtonProps<K extends LeadKind> = Omit<LeadDialogProps<K>, "onClose"> & {
  /** The page's button classes, e.g. "btn-primary". */
  className: string;
  children: ReactNode;
};

export default function LeadButton<K extends LeadKind>({ className, children, ...dialog }: LeadButtonProps<K>) {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);

  return (
    <>
      <button
        ref={trigger}
        type="button"
        className={className}
        aria-haspopup="dialog"
        data-lead-kind={dialog.kind}
        onClick={() => setOpen(true)}
      >
        {children}
      </button>
      {open && (
        <LeadDialog
          {...(dialog as LeadDialogProps<K>)}
          onClose={() => {
            setOpen(false);
            trigger.current?.focus();
          }}
        />
      )}
    </>
  );
}
