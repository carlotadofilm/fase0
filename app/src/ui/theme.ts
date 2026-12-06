export const color = {
  bg: '#101110',
  surface: '#1C201D',
  line: '#2A2F2B',
  accent: '#D1FA65',
  text: '#F5F5F0',
  text2: '#939B95',
  onAccent: '#101110',
};

export const font = {
  display: 'SpaceGrotesk_600SemiBold',
  displayMedium: 'SpaceGrotesk_500Medium',
  body: 'Inter_400Regular',
  bodyMedium: 'Inter_500Medium',
};

export const space = (n: number) => n * 4;

/** Radios y medidas comunes. Una sola fuente para todas las pantallas. */
export const radius = { control: 16, card: 20, pill: 999 };
export const size = { button: 52, row: 52, touch: 44, margin: 20, tabBar: 58 };
export const type = {
  screen: { fontFamily: font.display, fontSize: 32, letterSpacing: -1.2 },
  section: { fontFamily: font.display, fontSize: 20, letterSpacing: -0.5 },
  body: { fontFamily: font.body, fontSize: 16, lineHeight: 24 },
  small: { fontFamily: font.body, fontSize: 13, lineHeight: 18 },
} as const;
