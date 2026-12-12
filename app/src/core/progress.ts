// Motor de progreso: XP, niveles y estados del NÚCLEO. Puro y determinista.

/** XP acumulado necesario para alcanzar el nivel n (n >= 1). */
export function xpForLevel(n: number): number {
  return 250 * n * (n - 1);
}

/**
 * El NÚCLEO evoluciona con el NIVEL: cada estado se alcanza en un nivel concreto.
 * Con las misiones de la primera semana (≈ 20–40 XP) el nivel 2 llega hacia el día 7–9, así que el primer cambio se ve pronto.
 */
export const NUCLEO_LEVELS = [1, 2, 3, 4, 6, 8, 11, 15] as const;
const NAMES = ['Origen', 'Activación', 'Expansión', 'Estructura', 'Equilibrio', 'Evolución', 'Plenitud', 'Autonomía'] as const;
export const NUCLEO_STATES = NAMES.map((name, i) => ({ name, minLevel: NUCLEO_LEVELS[i], minXp: xpForLevel(NUCLEO_LEVELS[i]) }));

export function levelForXp(xp: number): number {
  let n = 1;
  while (xpForLevel(n + 1) <= xp) n++;
  return n;
}

/** Progreso dentro del nivel actual, de 0 a 1. */
export function levelProgress(xp: number): number {
  const n = levelForXp(xp);
  const from = xpForLevel(n);
  const to = xpForLevel(n + 1);
  return (xp - from) / (to - from);
}

export function nucleoStateForLevel(level: number): number {
  let i = 0;
  for (let k = 0; k < NUCLEO_LEVELS.length; k++) if (level >= NUCLEO_LEVELS[k]) i = k;
  return i;
}

export function nucleoStateIndex(xp: number): number {
  return nucleoStateForLevel(levelForXp(xp));
}

export type XpEvent = { id: string; amount: number };

/** Suma XP ignorando eventos duplicados (mismo id). Nunca resta. */
export function totalXp(events: XpEvent[]): number {
  const seen = new Set<string>();
  let sum = 0;
  for (const e of events) {
    if (seen.has(e.id) || e.amount <= 0) continue;
    seen.add(e.id);
    sum += e.amount;
  }
  return sum;
}
