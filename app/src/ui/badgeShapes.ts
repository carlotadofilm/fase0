// Insignias de hitos: combinación de tres ideas (elegida por Carlota, 06/12).
//  · baldosa de esquinas redondeadas con marco fino verde,
//  · el NÚCLEO del estado que corresponde al hito como dibujo central,
//  · marcos concéntricos que se acumulan con el nivel (más días, más marcos).
// Todos los triángulos del NÚCLEO apuntan hacia arriba (sin estrellas). Función pura: la usan la app y el tablero.
import { ACCENT, INK, nucleoBody } from './nucleoShapes.ts';

const T2 = '#939B95', LN = '#2A2F2B', SF = '#1C201D';

/** Nivel 0–7 de un hito de días (el 365 y los posteriores son el 7). */
export function badgeTier(days: number): number {
  const t: [number, number][] = [[1, 0], [3, 1], [7, 1], [14, 2], [21, 2], [30, 3], [45, 3], [60, 4], [90, 4], [120, 5], [150, 5], [180, 5], [240, 6], [300, 6], [365, 7]];
  let tier = 0;
  for (const [d, k] of t) if (days >= d) tier = k;
  return tier;
}

export type BadgeState = 'on' | 'next' | 'hidden';

export function badgeSvg(days: number, state: BadgeState = 'on', size = 140): string {
  const head = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 140 140">`;
  if (state === 'hidden') {
    return `${head}<rect x="12" y="12" width="116" height="116" rx="28" fill="none" stroke="${LN}" stroke-width="1.5" stroke-dasharray="3 6"/><circle cx="70" cy="70" r="4" fill="${T2}" fill-opacity="0.45"/></svg>`;
  }
  if (state === 'next') {
    return `${head}<rect x="12" y="12" width="116" height="116" rx="28" fill="none" stroke="${INK}" stroke-opacity="0.7" stroke-width="1.5" stroke-dasharray="3 6"/><text x="70" y="82" text-anchor="middle" font-family="Space Grotesk, SpaceGrotesk_600SemiBold" font-weight="600" font-size="38" fill="${T2}">?</text><text x="70" y="104" text-anchor="middle" font-family="Inter, Inter_400Regular" font-size="9" letter-spacing="2" fill="${T2}">DÍA ${days}</text></svg>`;
  }
  const tier = badgeTier(days);
  const n = (tier >> 1) + 1; // 1 a 4 marcos
  const frames = Array.from({ length: n }, (_, k) => {
    const o = 12 + k * 4, w = 116 - k * 8;
    return `<rect x="${o}" y="${o}" width="${w}" height="${w}" rx="${28 - k * 3}" fill="${k === 0 ? SF : 'none'}" stroke="${ACCENT}" stroke-opacity="${(0.9 - k * 0.2).toFixed(2)}" stroke-width="${k === 0 ? 1.6 : 1}"/>`;
  }).join('');
  const a = 58, fs = days >= 100 ? 25 : 29;
  return `${head}${frames}<g transform="translate(${70 - a / 2} 30) scale(${(a / 200).toFixed(3)})">${nucleoBody(tier)}</g>` +
    `<text x="70" y="106" text-anchor="middle" font-family="Space Grotesk, SpaceGrotesk_600SemiBold" font-weight="600" font-size="${fs}" letter-spacing="-1.5" fill="${ACCENT}">${days}</text></svg>`;
}
