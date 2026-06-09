// Shared restaurant details — single source of truth so every "Call" / "Directions"
// button across the site actually goes somewhere useful. Kept framework-agnostic and
// side-effect-free (except the two action helpers) so the values can be unit-tested.

export const PHONE_DISPLAY = "+61 412 655 561";
export const PHONE_TEL = "tel:+61412655561";
export const ADDRESS = "969-971 Canterbury Road, Lakemba NSW 2195";

/**
 * Build a Google Maps "directions to" URL for an arbitrary destination.
 * The destination is URL-encoded so addresses with spaces/commas survive.
 */
export function buildMapsUrl(destination: string): string {
  return (
    "https://www.google.com/maps/dir/?api=1&destination=" +
    encodeURIComponent(destination)
  );
}

export const MAPS_URL = buildMapsUrl(ADDRESS + ", Australia");

/** Open turn-by-turn directions to the restaurant in a new, safe tab. */
export const openMaps = (): void => {
  window.open(MAPS_URL, "_blank", "noopener,noreferrer");
};

/** Start a phone call to the restaurant. */
export const callRestaurant = (): void => {
  window.location.href = PHONE_TEL;
};
