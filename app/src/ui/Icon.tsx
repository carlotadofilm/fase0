// Iconos lineales (trazo 1,6, sin relleno). Una sola fuente para toda la app.
import Svg, { Circle, Path } from 'react-native-svg';
import { color } from './theme.ts';

const P: Record<string, string> = {
  hoy: 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z',
  fases: 'M4 19h5v-5h5V9h6',
  progreso: 'M6 19v-7M12 19V5M18 19v-10',
  perfil: 'M12 4.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7zM5 20c1-4 4-5.5 7-5.5s6 1.5 7 5.5',
  chev: 'M9 6l6 6-6 6',
  back: 'M15 6l-6 6 6 6',
  close: 'M6 6l12 12M18 6L6 18',
  check: 'M5 12.5l4.5 4.5L19 7.5',
  movimiento: 'M13 3L5 14h6l-1 7 8-11h-6z',
  conexión: 'M9 6a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM16.5 8a2.5 2.5 0 1 0 0 5M3 20c.8-3 3-4.5 6-4.5s5.2 1.5 6 4.5',
  creación: 'M4 20l1-5L16 4l4 4L9 19z',
  concentración: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z',
  descanso: 'M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z',
  reflexión: 'M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM8 8h7M8 12h7',
  entorno: 'M4 11l8-7 8 7v9H4zM10 20v-6h4v6',
  hábitos: 'M5 12a7 7 0 0 1 12-5l2 2M19 4v5h-5M19 12a7 7 0 0 1-12 5l-2-2M5 20v-5h5',
  list: 'M8 6h12M8 12h12M8 18h12M4 6h.1M4 12h.1M4 18h.1',
  bell: 'M6 16v-5a6 6 0 0 1 12 0v5l2 2H4zM10 21h4',
  card: 'M5 6h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2zM3 10h18',
  shield: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z',
  trash: 'M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13',
  help: 'M9.5 9.5a2.5 2.5 0 0 1 5 .5c0 1.5-2.5 2-2.5 3.5M12 17v.1M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z',
  info: 'M12 11v6M12 7.5v.1M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z',
  badge: 'M12 3l8 4.5v9L12 21l-8-4.5v-9z',
  nucleo: 'M12 11a1 1 0 1 0 0 2 1 1 0 0 0 0-2zM12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16z',
  book: 'M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM8 8h7',
  clock: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 2',
  moon: 'M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z',
  target: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z',
};
export type IconName = keyof typeof P;

export function Icon({ name, size = 20, tint = color.text2, width = 1.6 }: { name: string; size?: number; tint?: string; width?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={tint} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Path d={P[name] ?? P.info} />
    </Svg>
  );
}
export { Circle };
