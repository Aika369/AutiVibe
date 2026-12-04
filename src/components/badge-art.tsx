import type { BadgeId } from "@/lib/badges";

/** Simple, calm badge emblems drawn in SVG. Colour comes from the theme. */
const GLYPH: Record<BadgeId, string> = {
  first_try: "M20 10 L23 17 L30 17 L24.5 21.5 L26.5 28.5 L20 24.5 L13.5 28.5 L15.5 21.5 L10 17 L17 17 Z",
  first_week: "M11 14 H29 V29 H11 Z M11 18 H29 M15 11 V15 M25 11 V15 M15 23 H18 M22 23 H25",
  whole_plan: "M12 20 L18 26 L29 14",
  tries_10: "M13 27 V13 M18 13 H27 V27 H18 Z",
  tries_25: "M10 26 L16 18 L21 23 L30 12",
  tries_50: "M20 10 L22.5 16 L29 16.5 L24 20.5 L25.5 27 L20 23.5 L14.5 27 L16 20.5 L11 16.5 L17.5 16 Z M20 30 V33",
  family_team: "M15 18 A3 3 0 1 0 15 12 A3 3 0 1 0 15 18 M25 18 A3 3 0 1 0 25 12 A3 3 0 1 0 25 18 M9 29 C9 23 21 23 21 29 M19 29 C19 23 31 23 31 29",
  note_writer: "M12 28 L14 22 L25 11 L29 15 L18 26 Z M23 13 L27 17",
  moving_together: "M20 11 A2.5 2.5 0 1 0 20 16 A2.5 2.5 0 1 0 20 11 M20 17 V24 M13 19 L20 18 L27 19 M20 24 L15 31 M20 24 L25 31",
  four_weeks: "M20 11 V20 L26 24 M20 9 A11 11 0 1 0 20.01 9",
};

export function BadgeArt({ id, earned }: { id: BadgeId; earned: boolean }) {
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true">
      <circle cx="20" cy="20" r="19" fill={earned ? "var(--accent-soft)" : "var(--surface-2)"} stroke={earned ? "var(--accent)" : "var(--line-2)"} strokeWidth="1.5" />
      <path d={GLYPH[id]} fill="none" stroke={earned ? "var(--accent-ink)" : "var(--muted)"} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Child-facing stickers: bright, friendly shapes. Fixed colours on purpose (they are pictures). */
const STICKERS: { shape: string; fill: string }[] = [
  { shape: "M50 8 L61 38 L93 38 L67 57 L77 89 L50 70 L23 89 L33 57 L7 38 L39 38 Z", fill: "#F2B33D" },
  { shape: "M50 88 C20 66 6 50 6 32 C6 18 17 8 30 8 C39 8 46 13 50 20 C54 13 61 8 70 8 C83 8 94 18 94 32 C94 50 80 66 50 88 Z", fill: "#E86F5A" },
  { shape: "M50 28 A22 22 0 1 0 50.01 28 M50 4 V16 M50 84 V96 M4 50 H16 M84 50 H96 M17 17 L26 26 M74 74 L83 83 M83 17 L74 26 M26 74 L17 83", fill: "#F5C542" },
  { shape: "M50 30 C58 14 80 18 74 36 C92 34 94 58 76 60 C86 76 66 90 56 74 C50 92 26 88 32 70 C12 74 8 50 26 46 C10 34 26 12 42 28 Z", fill: "#9B7BD4" },
  { shape: "M64 12 A38 38 0 1 0 88 66 A30 30 0 1 1 64 12 Z", fill: "#4E9BC6" },
  { shape: "M8 50 C24 26 60 22 78 42 L94 28 L94 72 L78 58 C60 78 24 74 8 50 Z", fill: "#3DA58A" },
  { shape: "M28 76 C12 76 6 62 14 52 C8 38 22 26 36 32 C40 18 64 16 70 30 C86 26 98 42 88 54 C96 66 86 78 72 76 Z", fill: "#7FB8E6" },
];

export function Sticker({ index }: { index: number }) {
  const s = STICKERS[index % STICKERS.length]!;
  const isSun = index % STICKERS.length === 2;
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <path d={s.shape} fill={isSun ? "none" : s.fill} stroke={isSun ? s.fill : "rgba(0,0,0,0.12)"} strokeWidth={isSun ? 7 : 2} strokeLinecap="round" />
      {isSun && <circle cx="50" cy="50" r="20" fill={s.fill} />}
    </svg>
  );
}
