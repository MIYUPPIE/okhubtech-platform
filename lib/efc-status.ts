"use client";

/**
 * Whether Engineering Family Challenge registration is open right now, for
 * the header bar and the home page band. An organiser opens and closes it
 * in the organiser console, so it is asked of the API, never baked in.
 *
 * One request per tab: the answer is shared by every caller on the page and
 * kept in sessionStorage for ten minutes, so moving between pages does not
 * ask again. Anything but a clear "open" reads as "soon": the site never
 * sends a student to a form that will refuse them.
 */

import { useSyncExternalStore } from "react";

import { getCurrentEdition } from "@/lib/efc-api";
import { registrationState, type EfcRegistrationState } from "@/lib/registration";

export type { EfcRegistrationState };

const KEY = "okhub.efc.registration.v1";
const TTL_MS = 10 * 60 * 1000;

let inflight: Promise<EfcRegistrationState> | null = null;

function cached(): EfcRegistrationState | null {
  try {
    const raw = sessionStorage.getItem(KEY);
    if (raw === null) return null;
    const { at, state } = JSON.parse(raw) as { at: number; state: EfcRegistrationState };
    return Date.now() - at < TTL_MS ? state : null;
  } catch {
    return null;
  }
}

function load(): Promise<EfcRegistrationState> {
  inflight ??= getCurrentEdition()
    .then((e) => registrationState(e as never), () => registrationState(null))
    .then((state) => {
      try {
        sessionStorage.setItem(KEY, JSON.stringify({ at: Date.now(), state }));
      } catch {
        /* private mode: fine, just not cached */
      }
      return state;
    });
  return inflight;
}

const CHECKING: EfcRegistrationState = { kind: "checking" };
let current: EfcRegistrationState = CHECKING;
let started = false;
const listeners = new Set<() => void>();

function publish(state: EfcRegistrationState): void {
  current = state;
  for (const l of listeners) l();
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  if (!started) {
    started = true;
    const hit = cached();
    if (hit !== null) publish(hit);
    else void load().then(publish);
  }
  return () => {
    listeners.delete(listener);
  };
}

/** "checking" on the server and on the first paint, then the API's answer. */
export function useEfcRegistration(): EfcRegistrationState {
  return useSyncExternalStore(subscribe, () => current, () => CHECKING);
}
