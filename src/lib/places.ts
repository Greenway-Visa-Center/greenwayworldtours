/**
 * Sri Lankan place names for island tours.
 *
 * Island tours show full place names ("Sigiriya → Kandy"), never airport-style codes:
 * codes only make sense for flights abroad (CMB → DXB). Older tour data stored codes
 * ("SIG·KDY·ELLA", "BIA → NEG"), so known codes are expanded when shown; anything
 * else (names typed in the console) is shown exactly as written.
 */
const SL_PLACES: Record<string, string> = {
  ADM: "Adam's Peak",
  ANU: "Anuradhapura",
  ARU: "Arugam Bay",
  BAT: "Batticaloa",
  BENT: "Bentota",
  BIA: "Airport",
  CHW: "Chilaw",
  CMB: "Colombo",
  DAM: "Dambulla",
  ELLA: "Ella",
  GAL: "Galle",
  GALLE: "Galle",
  HAB: "Habarana",
  HAP: "Haputale",
  HIK: "Hikkaduwa",
  JAF: "Jaffna",
  KAL: "Kalpitiya",
  KDY: "Kandy",
  KLN: "Kelaniya",
  KTG: "Kataragama",
  MIN: "Minneriya",
  MIR: "Mirissa",
  NEG: "Negombo",
  NUW: "Nuwara Eliya",
  PAS: "Pasikudah",
  PNW: "Pinnawala",
  POL: "Polonnaruwa",
  SIG: "Sigiriya",
  SNJ: "Sinharaja",
  TAN: "Tangalle",
  TRN: "Trincomalee",
  UDW: "Udawalawe",
  UNA: "Unawatuna",
  WEL: "Weligama",
  WIL: "Wilpattu",
  YALA: "Yala",
};

/** Replaces known Sri Lankan place codes in a label with full names, e.g. "SIG → KDY" → "Sigiriya → Kandy". */
export function placeText(text: string): string {
  return text.replace(/\b[A-Z]{2,5}\b/g, (c) => SL_PLACES[c] ?? c);
}

/** A tour's "via" list as full names, e.g. "SIG·KDY·ELLA" → ["Sigiriya", "Kandy", "Ella"]. */
export function viaPlaces(via: string): string[] {
  return via
    .split(/\s*[·,]\s*/)
    .map((s) => placeText(s.trim()))
    .filter(Boolean);
}
