/**
 * Maps common Indian ethnic fabric color names from MongoDB to CSS swatch hexes.
 * Falls back gracefully to the primary crimson token when unmapped.
 */
const COLOR_SWATCH_MAP: Record<string, string> = {
  red: '#991B1B',
  crimson: '#C81E1E',
  'crimson red': '#991B1B',
  maroon: '#6B141A',
  wine: '#7F1D3A',
  burgundy: '#6B141A',
  pink: '#DB2777',
  'rani pink': '#BE185D',
  rose: '#E11D48',
  emerald: '#14532D',
  green: '#166534',
  'bottle green': '#14532D',
  navy: '#1E3A8A',
  blue: '#1D4ED8',
  royal: '#1D4ED8',
  'royal blue': '#1D4ED8',
  gold: '#B45309',
  golden: '#B45309',
  mustard: '#A16207',
  yellow: '#CA8A04',
  orange: '#C2410C',
  peach: '#FB923C',
  purple: '#6B21A8',
  violet: '#7C3AED',
  black: '#1A1415',
  white: '#F8FAFC',
  ivory: '#F5F0E6',
  cream: '#F5F0E6',
  beige: '#D6C7B2',
  grey: '#64748B',
  gray: '#64748B',
  silver: '#94A3B8',
  brown: '#78350F',
  teal: '#0F766E',
  turquoise: '#0D9488',
  magenta: '#A21CAF',
};

export function resolveColorSwatch(colorName: string): string {
  const key = colorName.trim().toLowerCase();
  if (COLOR_SWATCH_MAP[key]) return COLOR_SWATCH_MAP[key];

  for (const [name, hex] of Object.entries(COLOR_SWATCH_MAP)) {
    if (key.includes(name)) return hex;
  }
  return '#C81E1E';
}
