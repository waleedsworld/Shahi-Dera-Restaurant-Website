// Central catalogue of running experiments.
//
// Keep every live experiment here so assignment logic, analytics dashboards and
// code touch-points share one source of truth. Adding an experiment is just a
// new entry; retiring one is deleting it (and the `useExperiment` call site).

import type { Experiment } from "./ab-testing";

/**
 * Hero primary call-to-action copy test.
 *
 * Hypothesis: a more action-oriented, appetite-driven label converts better
 * than the neutral "View Menu". Split evenly across three variants.
 */
export const HERO_CTA_EXPERIMENT = {
  id: "hero_primary_cta_copy",
  variants: ["view_menu", "explore_menu", "order_now"],
} as const satisfies Experiment;

/** Human-readable label for each hero-CTA variant. */
export const HERO_CTA_LABELS: Record<
  (typeof HERO_CTA_EXPERIMENT)["variants"][number],
  string
> = {
  view_menu: "View Menu",
  explore_menu: "Explore Our Menu",
  order_now: "Order Now",
};
