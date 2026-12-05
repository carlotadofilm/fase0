// Geometría del NÚCLEO, sin dependencias de React Native: la usan la app y la web (tools/nucleo-svg.ts).
// Regla de diseño: solo círculos, cuadrado, hexágono y octógono sueltos y puntos. Nada de triángulos
// superpuestos ni estrellas: evitan cualquier lectura religiosa o política (p. ej. estrella de seis puntas).

export const ACCENT = '#D1FA65';
export const INK = '#F5F5F0';

export type Shape =
  | { kind: 'circle'; r: number; cx?: number; cy?: number; stroke?: string; fill?: string; opacity: number; width?: number; dash?: string }
  | { kind: 'polygon'; sides: number; r: number; rot: number; stroke: string; opacity: number; width?: number };

export function polygonPoints(sides: number, r: number, rot = 0): string {
  return Array.from({ length: sides }, (_, i) => {
    const a = rot + (i * 2 * Math.PI) / sides - Math.PI / 2;
    return `${(100 + r * Math.cos(a)).toFixed(2)},${(100 + r * Math.sin(a)).toFixed(2)}`;
  }).join(' ');
}

/** Capas del estado `stage` (0–7), de dentro a fuera, en un lienzo de 200×200. */
export function nucleoShapes(stage: number): Shape[] {
  const out: Shape[] = [];
  if (stage === 0) {
    out.push({ kind: 'circle', r: 34, stroke: INK, opacity: 0.18, dash: '2 5' });
    out.push({ kind: 'circle', r: 2.5, cy: 66, fill: INK, opacity: 0.5 });
  }
  if (stage >= 1) out.push({ kind: 'circle', r: 34, stroke: ACCENT, opacity: 0.9, width: 1.2 });
  if (stage >= 2) out.push({ kind: 'polygon', sides: 4, r: 58, rot: Math.PI / 4, stroke: INK, opacity: 0.5 });
  if (stage >= 3) out.push({ kind: 'polygon', sides: 6, r: 68, rot: Math.PI / 6, stroke: ACCENT, opacity: 0.45 });
  if (stage >= 4) out.push({ kind: 'circle', r: 80, stroke: INK, opacity: 0.25, dash: '2 6' });
  if (stage >= 5) out.push({ kind: 'polygon', sides: 8, r: 90, rot: Math.PI / 8, stroke: INK, opacity: 0.3 });
  if (stage >= 6) {
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      out.push({ kind: 'circle', r: 2.2, cx: 100 + 97 * Math.cos(a), cy: 100 + 97 * Math.sin(a), fill: ACCENT, opacity: 0.8 });
    }
  }
  if (stage >= 7) {
    out.push({ kind: 'circle', r: 97, stroke: ACCENT, opacity: 0.55, width: 1 });
    out.push({ kind: 'circle', r: 46, stroke: ACCENT, opacity: 0.35, width: 1 });
  }
  out.push({ kind: 'circle', r: stage === 0 ? 6 : 10, fill: ACCENT, opacity: 1 });
  return out;
}

/** SVG independiente (para la web o exportar). */
export function nucleoSvg(stage: number, size = 200): string {
  const body = nucleoShapes(stage).map((s) => s.kind === 'circle'
    ? `<circle cx="${(s.cx ?? 100).toFixed(2)}" cy="${(s.cy ?? 100).toFixed(2)}" r="${s.r}" fill="${s.fill ?? 'none'}"${s.fill ? ` fill-opacity="${s.opacity}"` : ''}${s.stroke ? ` stroke="${s.stroke}" stroke-opacity="${s.opacity}" stroke-width="${s.width ?? 1}"` : ''}${s.dash ? ` stroke-dasharray="${s.dash}"` : ''}/>`
    : `<polygon points="${polygonPoints(s.sides, s.r, s.rot)}" fill="none" stroke="${s.stroke}" stroke-opacity="${s.opacity}" stroke-width="${s.width ?? 1}"/>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 200 200">${body}</svg>`;
}
