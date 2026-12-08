// Geometría del NÚCLEO, sin dependencias de React Native: la usan la app, las insignias y la web.
// Nunca hay estrellas de seis puntas (decisión de Carlota, 05/12): desde la versión 2.0 solo hay elipses y círculos.

export const ACCENT = '#D1FA65';
export const INK = '#F5F5F0';
const T2 = '#939B95';
const LN = '#2A2F2B';

export type Shape =
  | { kind: 'circle'; cx: number; cy: number; r: number; fill?: string; fillOpacity?: number; stroke?: string; width?: number; dash?: string; opacity?: number }
  | { kind: 'ellipse'; rx: number; ry: number; rot: number; stroke: string; width: number; opacity: number };

// NÚCLEO 2.0 (06/12): órbitas elípticas finas, giradas, que ganan densidad con cada estado. Sin polígonos, sin
// triángulos y sin estrellas: solo elipses y círculos. Lienzo 200×200 con centro en (100,100).
// [elipses, radio mayor, radio menor, giro total (°), anillos exteriores, radio del punto, opacidad]
const LEVELS: [number, number, number, number, number[], number, number][] = [
  [0, 0, 0, 0, [], 6.5, 0],
  [4, 46, 14, 40, [], 7, 0.6],
  [8, 54, 30, 180, [], 8, 0.55],
  [12, 62, 40, 180, [72], 9, 0.5],
  [14, 68, 44, 180, [77], 10, 0.5],
  [20, 74, 50, 180, [79], 11, 0.5],
  [28, 78, 54, 180, [82, 85], 12, 0.5],
  [36, 82, 58, 180, [86, 89], 14, 0.55],
];

/** Capas del estado `stage` (0–7). */
export function nucleoShapes(stage: number): Shape[] {
  const out: Shape[] = [];
  const [n, rx, ry, span, rings, core, op] = LEVELS[Math.max(0, Math.min(7, stage))];
  if (stage === 0) out.push({ kind: 'circle', cx: 100, cy: 100, r: 78, stroke: LN, width: 0.8, dash: '1 7' });
  for (let i = 0; i < n; i++) {
    // Giro desigual (proporción áurea) para que las órbitas no se agrupen en rayos.
    // Del estado 3 en adelante, ángulo áureo y excentricidad variable: las líneas se cruzan también por el centro.
    const f = (i * 0.618034 + 0.3) % 1;
    const rot = stage === 1 ? ((i * span) / n) % 180 : (i * 137.508) % 180;
    const eRy = stage === 1 ? ry : Math.min(rx * 0.97, ry * (0.4 + 1.2 * f));
    out.push({ kind: 'ellipse', rx, ry: eRy, rot, stroke: ACCENT, width: 0.8, opacity: op });
  }
  rings.forEach((r, k) => out.push({ kind: 'circle', cx: 100, cy: 100, r, stroke: ACCENT, width: k === rings.length - 1 && stage === 7 ? 1.6 : 1, opacity: 0.6 + k * 0.25 }));
  out.push({ kind: 'circle', cx: 100, cy: 100, r: core, fill: ACCENT });
  return out;
}

/** Cuerpo SVG (sin etiqueta svg) en el lienzo 200×200, para incrustarlo en otros dibujos. */
export function nucleoBody(stage: number): string {
  return nucleoShapes(stage).map((s) => {
    if (s.kind === 'ellipse') return `<ellipse cx="100" cy="100" rx="${s.rx}" ry="${s.ry}" transform="rotate(${s.rot.toFixed(1)} 100 100)" fill="none" stroke="${s.stroke}" stroke-width="${s.width}" stroke-opacity="${s.opacity}"/>`;
    const fill = `fill="${s.fill ?? 'none'}"`;
    const stroke = s.stroke ? ` stroke="${s.stroke}" stroke-width="${s.width}"${s.opacity !== undefined ? ` stroke-opacity="${s.opacity}"` : ''}` : '';
    return `<circle cx="${s.cx}" cy="${s.cy}" r="${s.r}" ${fill}${stroke}${s.dash ? ` stroke-dasharray="${s.dash}"` : ''}/>`;
  }).join('');
}

/** SVG independiente (para la web o exportar). */
export function nucleoSvg(stage: number, size = 200): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 200 200">${nucleoBody(stage)}</svg>`;
}
