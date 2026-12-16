/*
 * Festive drawings as inline SVG (the icon font is a fixed subset, so these aren't icons there).
 * All decorative: aria-hidden. Colours come from `currentColor` unless noted.
 */

type P = { className?: string };

export function Snowflake({ className = "" }: P) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round">
      <path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7" />
      <path d="m9.5 3.5 2.5 2 2.5-2M9.5 20.5l2.5-2 2.5 2M4.2 10.1l3-.8-.9-3M19.8 13.9l-3 .8.9 3M4.2 13.9l3 .8-.9 3M19.8 10.1l-3-.8.9-3" />
    </svg>
  );
}

/** Four-point sparkle. */
export function Sparkle({ className = "" }: P) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={className} fill="currentColor">
      <path d="M12 1.5c.7 5.3 2.7 7.6 9 9-6.3 1.4-8.3 3.7-9 12-.7-8.3-2.7-10.6-9-12 6.3-1.4 8.3-3.7 9-9Z" />
    </svg>
  );
}

/** Firework burst. */
export function Burst({ className = "" }: P) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round">
      <path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M5.6 18.4l2.8-2.8M15.6 8.4l2.8-2.8" />
      <circle cx="12" cy="12" r="1.6" fill="currentColor" stroke="none" />
    </svg>
  );
}

/** Santa's sleigh pulled by a reindeer, facing right. */
export function Sleigh({ className = "" }: P) {
  return (
    <svg aria-hidden="true" viewBox="0 0 72 34" className={className} fill="currentColor">
      {/* reindeer */}
      <path d="M50 15.5c1.6-2.3 5-3 8.4-2.4l2.2-3.2c-.5-.6-.6-1.4-.1-2l1.6-1.6c.6-.6 1.7-.4 2 .4l.4 1.4c.2.6-.1 1.2-.6 1.5L61 13.4c.4 1.2.1 2.5-.9 3.4l.8 4.6c.1.6-.3 1.1-.9 1.1s-1-.3-1.1-.9l-.8-3.8c-1.2.2-2.5.2-3.7-.1l-1.6 4c-.2.6-.9.8-1.4.5-.5-.2-.7-.8-.5-1.3l1.4-3.6c-.7-.4-1.4-.9-1.9-1.6l-2.9 2.5c-.4.4-1.1.3-1.4-.1-.4-.4-.3-1.1.1-1.4Z" />
      <path d="M62.6 6.2 60.4 2.4M62.6 6.2l3.6-2.8M60.9 3.6l-2.5.4M65.3 4.1l.3-2.6" fill="none" stroke="currentColor" strokeWidth={1.2} strokeLinecap="round" />
      {/* reins */}
      <path d="M30 14c6 0 12 .5 19 1.6" fill="none" stroke="currentColor" strokeWidth={1} opacity={0.7} />
      {/* Santa: hat, head, body */}
      <path d="M13.5 6.2c1.6-3 4.6-4.6 7.6-3.4l-1.2 2.6c-.4.8-1.2 1.3-2.1 1.3h-4.3Z" />
      <circle cx="22" cy="2.6" r="1.3" />
      <circle cx="16.4" cy="9.2" r="2.6" />
      <path d="M11.6 12.2c1.4-.9 3-1.3 4.8-1.3s3.4.4 4.8 1.3l.6 3.8H11Z" />
      {/* sleigh body and runner */}
      <path d="M5 14.8h24.6c1.3 0 2.2 1.2 1.9 2.5l-.9 3.6c-.4 1.6-1.9 2.8-3.6 2.8H10.3c-2.2 0-4.1-1.6-4.6-3.7Z" />
      <path d="M4 27.5h24.5c2.4 0 4.3-1.5 5-3.6" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" />
      <path d="M9.5 23.6v3.9M25.5 23.6v3.9" stroke="currentColor" strokeWidth={1.6} />
      <path d="M3.2 27.5c-1.6 0-2.4-1.9-1.3-3" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" />
    </svg>
  );
}

/** Ribbon bow (red, with gold edges). */
export function Bow({ className = "" }: P) {
  return (
    <svg aria-hidden="true" viewBox="0 0 48 34" className={className}>
      <path d="M22 16c-6-8-17-12-19-6-2 5.6 7.5 9.5 19 6Z" fill="#D23A33" stroke="#F2C14E" strokeWidth={1.2} />
      <path d="M26 16c6-8 17-12 19-6 2 5.6-7.5 9.5-19 6Z" fill="#D23A33" stroke="#F2C14E" strokeWidth={1.2} />
      <path d="M21.5 17.5 14 31l5.4-1.2L23 33l.8-15.4Z" fill="#D23A33" stroke="#F2C14E" strokeWidth={1} />
      <path d="M26.5 17.5 34 31l-5.4-1.2L25 33l-.8-15.4Z" fill="#D23A33" stroke="#F2C14E" strokeWidth={1} />
      <rect x="20" y="12" width="8" height="8" rx="2.5" fill="#C42B2B" stroke="#F2C14E" strokeWidth={1.2} />
    </svg>
  );
}

export function FestivalGlyph({ id, className = "" }: { id: string; className?: string }) {
  return id === "christmas" ? <Snowflake className={className} /> : <Burst className={className} />;
}
