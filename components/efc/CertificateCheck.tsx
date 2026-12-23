"use client";

import { type FormEvent, useEffect, useState } from "react";
import { BadgeCheck } from "lucide-react";
import { clsx } from "clsx";

import { cadreLabel, formatDate } from "@/lib/efc";
import { type Certificate, EfcApiError, getCertificate } from "@/lib/efc-api";

import { card, errorMessage, Field, inputClass, kicker, muted, Notice } from "./ui";

/** Certificate codes look like EFC27-ABCD-EFGH. */
export const CERTIFICATE_CODE = /^EFC\d{2}-[A-Z2-9]{4}-[A-Z2-9]{4}$/;

export default function CertificateCheck() {
  const [code, setCode] = useState("");
  const [result, setResult] = useState<Certificate | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function check(value: string) {
    const normalized = value.trim().toUpperCase();
    setResult(null);
    setError(null);
    if (!CERTIFICATE_CODE.test(normalized)) {
      setError("That does not look like a certificate code. Codes look like EFC27-ABCD-EFGH.");
      return;
    }
    setBusy(true);
    try {
      setResult(await getCertificate(normalized));
      window.history.replaceState(null, "", `?code=${encodeURIComponent(normalized)}`);
    } catch (err) {
      setError(err instanceof EfcApiError && err.status === 404 ? "No certificate has this code. Check it against the certificate and try again." : errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    const fromUrl = new URLSearchParams(window.location.search).get("code");
    if (fromUrl) {
      setCode(fromUrl.toUpperCase());
      void check(fromUrl);
    }
  }, []);

  return (
    <div className="space-y-6">
      <form
        className={card}
        onSubmit={(e: FormEvent) => {
          e.preventDefault();
          void check(code);
        }}
      >
        <Field label="Certificate code" htmlFor="cert-code" hint="Printed at the bottom of every EFC certificate.">
          <input
            id="cert-code"
            className={clsx(inputClass, "font-mono uppercase tracking-wider")}
            placeholder="EFC27-ABCD-EFGH"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            autoComplete="off"
            required
            disabled={busy}
          />
        </Field>
        <button type="submit" className="btn-primary mt-4" disabled={busy}>
          {busy ? "Checking..." : "Check certificate"}
        </button>
      </form>

      {error ? <Notice tone="error">{error}</Notice> : null}

      {result ? (
        <div className={clsx(card, "border-emerald-600/40")} data-testid="certificate">
          <div className="flex items-center gap-3">
            <BadgeCheck className="h-8 w-8 text-emerald-600" aria-hidden />
            <div>
              <p className={kicker}>Genuine certificate</p>
              <p className="font-display text-2xl font-semibold text-black dark:text-white">{result.full_name}</p>
            </div>
          </div>
          <dl className="mt-5 grid gap-4 text-sm sm:grid-cols-2">
            <div>
              <dt className={muted}>Recognition</dt>
              <dd className="font-semibold text-black dark:text-white">
                {result.award ?? (result.kind === "completion" ? "Completion: built and demonstrated a working solution" : "Participation")}
              </dd>
            </div>
            <div>
              <dt className={muted}>Seat</dt>
              <dd className="font-semibold text-black dark:text-white">{cadreLabel(result.cadre)}, {result.institution_name}</dd>
            </div>
            <div>
              <dt className={muted}>Team</dt>
              <dd className="font-semibold text-black dark:text-white">{result.team}</dd>
            </div>
            <div>
              <dt className={muted}>Edition</dt>
              <dd className="font-semibold text-black dark:text-white">{result.edition}, issued {formatDate(result.issued_at)}</dd>
            </div>
          </dl>
          <p className={clsx("mt-4 font-mono text-xs", muted)}>{result.code}</p>
        </div>
      ) : null}
    </div>
  );
}
