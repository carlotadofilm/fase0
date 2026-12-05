// Geometría del NÚCLEO, sin dependencias de React Native: la usan la app y la web (tools/nucleo-svg.ts).
// Regla de diseño: triángulos anidados que apuntan TODOS hacia arriba (nunca uno invertido ni girado 60°),
// así no se forma ninguna estrella ni símbolo religioso o político (p. ej. estrella de seis puntas).

export const ACCENT = '#D1FA65';
export const INK = '#F5F5F0';

export type Shape =
  | { kind: 'circle'; r: number; cx?: number; cy?: number; stroke?: string; fill?: string; opacity: number; width?: number; dash?: string }
  | { kind: 'polygon'; sides: number; r: number; rot: number; stroke: string; opacity: number; width?: number; dash?: string; fill?: string; fillOpacity?: number };

export function polygonPoints(sides: number, r: number, rot = 0): string {
  return Array.from({ length: sides }, (_, i) => {
    const a = rot + (i * 2 * Math.PI) / sides - Math.PI / 2;
    return `${(100 + r * Math.cos(a)).toFixed(2)},${(100 + r * Math.sin(a)).toFixed(2)}`;
  }).join(' ');
}

/** Capas del estado `stage` (0–7), de dentro a fuera, en un lienzo de 200×200. */
export function nucleoShapes(stage: number): Shape[] {
  const out: Shape[] = [];
  const tri = (r: number, stroke: string, opacity: number, extra: Partial<Extract<Shape, { kind: 'polygon' }>> = {}) =>
    out.push({ kind: 'polygon', sides: 3, r, rot: 0, stroke, opacity, ...extra });
  // Puntos sobre los vértices y puntos medios de un triángulo de radio r. Todos comparten centro: así gira sobre sí mismo.
  const dots = (r: number) => {
    const v = [0, 1, 2].map((i) => { const a = (i * 2 * Math.PI) / 3 - Math.PI / 2; return [100 + r * Math.cos(a), 100 + r * Math.sin(a)]; });
    const pts = [...v, ...v.map((p, i) => [(p[0] + v[(i + 1) % 3][0]) / 2, (p[1] + v[(i + 1) % 3][1]) / 2])];
    for (const [cx, cy] of pts) out.push({ kind: 'circle', r: 2.4, cx, cy, fill: ACCENT, opacity: 0.85 });
  };
  if (stage === 0) tri(30, INK, 0.25, { dash: '3 5' });
  if (stage >= 1) tri(30, ACCENT, 0.95, { width: 1.4, fill: stage >= 7 ? ACCENT : undefined, fillOpacity: 0.12 });
  if (stage >= 2) tri(44, INK, 0.5);
  if (stage >= 3) tri(57, ACCENT, 0.5);
  if (stage >= 4) tri(69, INK, 0.25, { dash: '2 6' });
  if (stage >= 5) tri(81, INK, 0.3);
  if (stage >= 6) dots(81);
  if (stage >= 7) tri(96, ACCENT, 0.6, { width: 1.2 });
  out.push({ kind: 'circle', r: stage === 0 ? 5 : 8, fill: ACCENT, opacity: 1 });
  return out;
}

/** SVG independiente (para la web o exportar). */
export function nucleoSvg(stage: number, size = 200): string {
  const body = nucleoShapes(stage).map((s) => s.kind === 'circle'
    ? `<circle cx="${(s.cx ?? 100).toFixed(2)}" cy="${(s.cy ?? 100).toFixed(2)}" r="${s.r}" fill="${s.fill ?? 'none'}"${s.fill ? ` fill-opacity="${s.opacity}"` : ''}${s.stroke ? ` stroke="${s.stroke}" stroke-opacity="${s.opacity}" stroke-width="${s.width ?? 1}"` : ''}${s.dash ? ` stroke-dasharray="${s.dash}"` : ''}/>`
    : `<polygon points="${polygonPoints(s.sides, s.r, s.rot)}" fill="${s.fill ?? 'none'}"${s.fill ? ` fill-opacity="${s.fillOpacity ?? 0.1}"` : ''} stroke="${s.stroke}" stroke-opacity="${s.opacity}" stroke-width="${s.width ?? 1}"${s.dash ? ` stroke-dasharray="${s.dash}"` : ''} stroke-linejoin="round"/>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 200 200">${body}</svg>`;
}
