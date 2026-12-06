// Geometría del NÚCLEO (versión 1 de la web), sin dependencias de React Native: la usan la app y la web
// (tools/nucleo-svg.ts genera los SVG). Lienzo 200×200 con centro en (100,100).
// Regla: ningún triángulo invertido. Todos apuntan hacia arriba, también en Equilibrio, para que ni un estado
// ni la transición entre dos estados formen una estrella de seis puntas (decisión de Carlota, 05/12).

export const ACCENT = '#D1FA65';
export const INK = '#F5F5F0';
const T2 = '#939B95';
const LN = '#2A2F2B';

export type Shape =
  | { kind: 'circle'; cx: number; cy: number; r: number; fill?: string; fillOpacity?: number; stroke?: string; width?: number; dash?: string }
  | { kind: 'polygon'; points: string; stroke: string; width: number; fill?: string; fillOpacity?: number }
  | { kind: 'line'; x2: number; y2: number; stroke: string; width: number };

type Pt = [number, number];
const K = 0.5; // la versión 1 se dibujó en un lienzo de 400: se escala a 200
const W = 0.55; // grosor de trazo relativo
const X = (v: number) => 100 + v * K;
const poly = (n: number, r: number, rot = 0): Pt[] =>
  Array.from({ length: n }, (_, i) => { const a = rot + (i * 2 * Math.PI) / n - Math.PI / 2; return [r * Math.cos(a), r * Math.sin(a)]; });
const P = (pts: Pt[]) => pts.map(([x, y]) => `${X(x).toFixed(2)},${X(y).toFixed(2)}`).join(' ');

/** Capas del estado `stage` (0–7). */
export function nucleoShapes(stage: number): Shape[] {
  const out: Shape[] = [];
  const ring = (r: number, c: string, w: number, dash?: string) => out.push({ kind: 'circle', cx: 100, cy: 100, r: r * K, stroke: c, width: w * W, dash });
  const pg = (pts: Pt[], c: string, w: number, fill?: string, fo?: number) => out.push({ kind: 'polygon', points: P(pts), stroke: c, width: w * W, fill, fillOpacity: fo });
  const spokes = (pts: Pt[], c: string, w: number) => pts.forEach(([x, y]) => out.push({ kind: 'line', x2: X(x), y2: X(y), stroke: c, width: w * W }));
  const dots = (pts: Pt[], r: number, c: string) => pts.forEach(([x, y]) => out.push({ kind: 'circle', cx: X(x), cy: X(y), r: r * K, fill: c }));
  const core = (r: number) => out.push({ kind: 'circle', cx: 100, cy: 100, r: r * K, fill: ACCENT });

  switch (stage) {
    case 0: ring(150, LN, 1.5, '2 8'); core(14); break;
    case 1: { const t = poly(3, 110); ring(150, LN, 1.5); ring(110, T2, 1.5); spokes(t, T2, 1); dots(t, 7, INK); core(14); break; }
    case 2: { const t = poly(3, 110); ring(150, LN, 1.5); pg(t, T2, 1.5); ring(60, LN, 1.5); spokes(t, LN, 1); dots(t, 7, INK); core(15); break; }
    case 3: { const q = poly(4, 130), d = poly(4, 130, Math.PI / 4); ring(150, LN, 1.5); pg(q, T2, 1.5); pg(d, LN, 1.5); spokes(q, LN, 1); dots(q, 6, INK); dots(d, 4, T2); core(15); break; }
    // Equilibrio: en la versión 1 el triángulo iba invertido; ahora apunta hacia arriba.
    case 4: { const h = poly(6, 140), t = poly(3, 80); ring(150, LN, 1.5); pg(h, T2, 1.5); pg(t, ACCENT, 2); spokes(h, LN, 1); dots(h, 6, INK); dots(t, 5, ACCENT); core(16); break; }
    case 5: { const h = poly(6, 130), h2 = poly(6, 130, Math.PI / 6), t = poly(3, 72); ring(160, LN, 1.5); pg(h, T2, 1.5); pg(h2, T2, 1.5); pg(t, ACCENT, 2, ACCENT, 0.12); spokes(h, LN, 1); dots(h, 6, INK); dots(t, 6, ACCENT); core(17); break; }
    case 6: { const o = poly(12, 160), h = poly(6, 120), h2 = poly(6, 120, Math.PI / 6), t = poly(3, 70); pg(o, LN, 1.5); pg(h, T2, 1.5); pg(h2, T2, 1.5); pg(t, ACCENT, 2, ACCENT, 0.12); spokes(o, LN, 1); dots(o, 4, T2); dots(h, 6, INK); dots(t, 6, ACCENT); core(18); break; }
    default: {
      const o = poly(12, 160), r24 = poly(24, 185), h = poly(6, 120), h2 = poly(6, 120, Math.PI / 6), c = poly(12, 70);
      dots(r24, 2.5, T2); pg(o, T2, 1.5); pg(h, T2, 1.5); pg(h2, T2, 1.5);
      out.push({ kind: 'circle', cx: 100, cy: 100, r: 70 * K, fill: ACCENT, fillOpacity: 0.14, stroke: ACCENT, width: 2 * W });
      dots(c, 3, ACCENT); spokes(o, LN, 1); dots(o, 4, INK); dots(h, 6, INK); core(20);
    }
  }
  return out;
}

/** Cuerpo SVG (sin etiqueta svg) en el lienzo 200×200, para incrustarlo en otros dibujos. */
export function nucleoBody(stage: number): string {
  return nucleoShapes(stage).map((s) => {
    if (s.kind === 'line') return `<line x1="100" y1="100" x2="${s.x2.toFixed(2)}" y2="${s.y2.toFixed(2)}" stroke="${s.stroke}" stroke-width="${s.width}"/>`;
    const fill = `fill="${s.fill ?? 'none'}"${s.fill && s.fillOpacity !== undefined ? ` fill-opacity="${s.fillOpacity}"` : ''}`;
    const stroke = s.stroke ? ` stroke="${s.stroke}" stroke-width="${s.width}"` : '';
    if (s.kind === 'polygon') return `<polygon points="${s.points}" ${fill}${stroke} stroke-linejoin="round"/>`;
    return `<circle cx="${s.cx.toFixed(2)}" cy="${s.cy.toFixed(2)}" r="${s.r}" ${fill}${stroke}${s.dash ? ` stroke-dasharray="${s.dash}"` : ''}/>`;
  }).join('');
}

/** SVG independiente (para la web o exportar). */
export function nucleoSvg(stage: number, size = 200): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 200 200">${nucleoBody(stage)}</svg>`;
}
