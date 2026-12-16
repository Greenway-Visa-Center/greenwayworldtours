/*
 * Website launch (Admin → Launch).
 *
 *  - "holding": visitors see the "Boarding soon" page instead of the website.
 *  - "open":    the normal website.
 *
 * Staff switch the holding page on before the opening, then press Launch at the
 * ceremony: every open holding page (and the big "stage" screen at the venue) plays
 * the opening show and reveals the website. Shared by server and browser.
 */

export const LAUNCH_PHASES = ["open", "holding"] as const;
export type LaunchPhase = (typeof LAUNCH_PHASES)[number];

export interface LaunchState {
  phase: LaunchPhase;
  /** When Launch was pressed (ISO), or null. */
  launchedAt: string | null;
  /** Bumped by "Rehearse": stage screens play the show without opening the site (ISO), or null. */
  rehearsal: string | null;
  /** The opening day shown on the holding page (YYYY-MM-DD). */
  openingDate: string;
}

/** Staff who preview the website while the holding page is on carry this cookie. */
export const LAUNCH_PREVIEW_COOKIE = "gwt_launch_preview";

/** The open website is the default, so nothing is ever hidden by accident. */
export function defaultLaunch(): LaunchState {
  return { phase: "open", launchedAt: null, rehearsal: null, openingDate: "2027-01-01" };
}

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

/** "2027-01-01" → { long: "1 January 2027", board: "01 JAN", year: 2027 } */
export function openingLabels(ymd: string) {
  const [y, m, d] = ymd.split("-").map(Number);
  const month = MONTHS[(m || 1) - 1] ?? MONTHS[0];
  return {
    long: `${d} ${month} ${y}`,
    board: `${String(d).padStart(2, "0")} ${month.slice(0, 3).toUpperCase()}`,
    stamp: `${String(d).padStart(2, "0")} ${month.slice(0, 3).toUpperCase()} ${y}`,
    year: y,
  };
}
