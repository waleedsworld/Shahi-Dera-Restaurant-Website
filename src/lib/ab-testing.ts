// Lightweight, dependency-free A/B testing harness.
//
// Design goals:
//   * Zero external dependencies — runs on any browser with localStorage.
//   * Deterministic assignment — a given visitor always lands in the same
//     variant for a given experiment, even across reloads and sessions.
//   * SSR / no-DOM safe — degrades gracefully to the first (control) variant
//     when window/localStorage are unavailable.
//   * Pluggable analytics sink — exposure and conversion events are forwarded
//     to whatever tooling the site already ships (gtag / dataLayer) and also
//     re-emitted as a DOM CustomEvent so tests or bespoke listeners can hook in.
//
// Typical usage lives in ./experiments.ts (experiment catalogue) and the
// React binding in ./useExperiment.ts.

import { useEffect, useMemo, useRef, useState } from "react";

/** A single experiment definition: an id plus its weighted variants. */
export interface Experiment<V extends string = string> {
  /** Stable, unique identifier used for bucketing and analytics. */
  id: string;
  /** Ordered list of variant keys. The first entry is treated as control. */
  variants: readonly V[];
  /**
   * Optional relative weights, aligned by index with `variants`.
   * Defaults to an even split when omitted. Values need not sum to 1.
   */
  weights?: readonly number[];
}

/** Payload shared by every analytics event the harness emits. */
export interface AbEvent {
  /** "exposure" when a variant is shown, "conversion" for a tracked goal. */
  type: "exposure" | "conversion";
  experimentId: string;
  variant: string;
  /** Conversion goal name, present on "conversion" events. */
  goal?: string;
  /** Arbitrary extra context (e.g. { placement: "hero" }). */
  props?: Record<string, unknown>;
  /** Stable per-browser visitor identifier. */
  visitorId: string;
  /** Epoch milliseconds when the event was created. */
  timestamp: number;
}

const VISITOR_STORAGE_KEY = "sd_ab_visitor";
const ASSIGNMENT_PREFIX = "sd_ab_exp:";
const DOM_EVENT_NAME = "sd:ab";

const hasWindow = typeof window !== "undefined";

function safeLocalStorage(): Storage | null {
  if (!hasWindow) return null;
  try {
    // Accessing localStorage can throw in private-mode / sandboxed frames.
    return window.localStorage;
  } catch {
    return null;
  }
}

/** FNV-1a 32-bit hash — small, fast and stable across engines. */
function fnv1a(input: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    // 32-bit FNV prime multiply via shifts to stay in integer range.
    hash = (hash + ((hash << 1) + (hash << 4) + (hash << 7) + (hash << 8) + (hash << 24))) >>> 0;
  }
  return hash >>> 0;
}

function randomId(): string {
  if (hasWindow && window.crypto && "randomUUID" in window.crypto) {
    return window.crypto.randomUUID();
  }
  return `v-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

/**
 * Returns a stable identifier for the current browser, generating and
 * persisting one on first use. Falls back to a per-page-load id when storage
 * is unavailable so bucketing still works within the session.
 */
export function getVisitorId(): string {
  const store = safeLocalStorage();
  if (!store) return randomId();
  let id = store.getItem(VISITOR_STORAGE_KEY);
  if (!id) {
    id = randomId();
    try {
      store.setItem(VISITOR_STORAGE_KEY, id);
    } catch {
      /* ignore write failures — id stays valid for this page load */
    }
  }
  return id;
}

/**
 * Deterministically maps a [0, 1) roll onto a weighted variant list.
 * Exported for unit testing.
 */
export function pickWeighted<V extends string>(
  variants: readonly V[],
  roll: number,
  weights?: readonly number[],
): V {
  const w = weights && weights.length === variants.length ? weights : variants.map(() => 1);
  const total = w.reduce((sum, value) => sum + Math.max(0, value), 0);
  if (total <= 0) return variants[0];
  let threshold = roll * total;
  for (let i = 0; i < variants.length; i++) {
    threshold -= Math.max(0, w[i]);
    if (threshold < 0) return variants[i];
  }
  return variants[variants.length - 1];
}

/**
 * Computes (and caches) the variant for `experiment` and the given visitor.
 * Assignment is a pure function of experimentId + visitorId, so it is stable
 * without needing to read storage; storage is only used to honour a manual
 * override (see `forceVariant`).
 */
export function assignVariant<V extends string>(
  experiment: Experiment<V>,
  visitorId: string = getVisitorId(),
): V {
  const override = readOverride(experiment.id, experiment.variants);
  if (override) return override;
  const roll = (fnv1a(`${experiment.id}:${visitorId}`) % 100000) / 100000;
  return pickWeighted(experiment.variants, roll, experiment.weights);
}

function readOverride<V extends string>(
  experimentId: string,
  variants: readonly V[],
): V | null {
  const store = safeLocalStorage();
  if (!store) return null;
  const forced = store.getItem(ASSIGNMENT_PREFIX + experimentId);
  return forced && (variants as readonly string[]).includes(forced) ? (forced as V) : null;
}

/**
 * Pins a visitor to a specific variant (handy for QA / preview links).
 * Pass `null` to clear the override and return to natural bucketing.
 */
export function forceVariant(experimentId: string, variant: string | null): void {
  const store = safeLocalStorage();
  if (!store) return;
  try {
    if (variant === null) store.removeItem(ASSIGNMENT_PREFIX + experimentId);
    else store.setItem(ASSIGNMENT_PREFIX + experimentId, variant);
  } catch {
    /* ignore */
  }
}

type SinkFn = (event: AbEvent) => void;
const customSinks = new Set<SinkFn>();

/**
 * Registers an additional analytics sink. Returns an unsubscribe function.
 * Useful for wiring the harness to a bespoke backend without touching the
 * built-in gtag / dataLayer / DOM-event forwarding.
 */
export function registerSink(sink: SinkFn): () => void {
  customSinks.add(sink);
  return () => customSinks.delete(sink);
}

function emit(event: AbEvent): void {
  // 1) Google Analytics (gtag) if present.
  const w = hasWindow ? (window as unknown as Record<string, unknown>) : undefined;
  if (w && typeof w.gtag === "function") {
    (w.gtag as (...args: unknown[]) => void)("event", `ab_${event.type}`, {
      experiment_id: event.experimentId,
      variant: event.variant,
      goal: event.goal,
    });
  }
  // 2) GTM dataLayer if present.
  if (w && Array.isArray(w.dataLayer)) {
    (w.dataLayer as unknown[]).push({ event: DOM_EVENT_NAME, ...event });
  }
  // 3) DOM CustomEvent so anything on the page can observe assignments.
  if (hasWindow && typeof window.dispatchEvent === "function") {
    window.dispatchEvent(new CustomEvent<AbEvent>(DOM_EVENT_NAME, { detail: event }));
  }
  // 4) Any programmatically registered sinks.
  customSinks.forEach((sink) => {
    try {
      sink(event);
    } catch {
      /* a broken sink must never break the page */
    }
  });
}

function baseEvent(
  experimentId: string,
  variant: string,
  type: AbEvent["type"],
): AbEvent {
  return {
    type,
    experimentId,
    variant,
    visitorId: getVisitorId(),
    timestamp: Date.now(),
  };
}

/** Records that `variant` of `experimentId` was shown to the visitor. */
export function trackExposure(
  experimentId: string,
  variant: string,
  props?: Record<string, unknown>,
): void {
  emit({ ...baseEvent(experimentId, variant, "exposure"), props });
}

/** Records a conversion goal (e.g. "order_click") for the active variant. */
export function trackConversion(
  experimentId: string,
  variant: string,
  goal: string,
  props?: Record<string, unknown>,
): void {
  emit({ ...baseEvent(experimentId, variant, "conversion"), goal, props });
}

/** The DOM CustomEvent name the harness dispatches on `window`. */
export const AB_DOM_EVENT = DOM_EVENT_NAME;

export interface UseExperimentResult<V extends string> {
  /** The variant assigned to this visitor. */
  variant: V;
  /** True once the exposure event has fired (post first paint). */
  isReady: boolean;
  /** Convenience: fire a conversion for this experiment's active variant. */
  convert: (goal: string, props?: Record<string, unknown>) => void;
}

/**
 * React binding for an experiment. Assigns the variant on mount, fires exactly
 * one exposure event, and returns a `convert` helper bound to the active
 * variant so callers never have to thread the variant through by hand.
 *
 * The assignment is computed synchronously on first render (deterministic, no
 * flicker), while the exposure event is deferred to an effect so it never runs
 * during SSR or double-fires under React StrictMode.
 */
export function useExperiment<V extends string>(
  experiment: Experiment<V>,
): UseExperimentResult<V> {
  const variant = useMemo(
    () => assignVariant(experiment),
    // Re-bucket only when the experiment identity changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [experiment.id],
  );
  const [isReady, setIsReady] = useState(false);
  const exposedRef = useRef(false);

  useEffect(() => {
    if (!exposedRef.current) {
      exposedRef.current = true;
      trackExposure(experiment.id, variant);
    }
    setIsReady(true);
  }, [experiment.id, variant]);

  const convert = (goal: string, props?: Record<string, unknown>) =>
    trackConversion(experiment.id, variant, goal, props);

  return { variant, isReady, convert };
}
