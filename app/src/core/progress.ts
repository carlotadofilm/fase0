// Motor de progreso: XP, niveles y estados del NÚCLEO. Puro y determinista.

export const NUCLEO_STATES = [
  { name: 'Origen', minXp: 0 },
  { name: 'Activación', minXp: 1000 },
  { name: 'Expansión', minXp: 3000 },
  { name: 'Estructura', minXp: 7000 },
  { name: 'Equilibrio', minXp: 12000 },
  { name: 'Evolución', minXp: 20000 },
  { name: 'Plenitud', minXp: 30000 },
  { name: 'Autonomía', minXp: 42000 },
] as const;

/** XP acumulado necesario para alcanzar el nivel n (n >= 1). */
export function xpForLevel(n: number): number {
  return 250 * n * (n - 1);
}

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

export function nucleoStateIndex(xp: number): number {
  let i = 0;
  for (let k = 0; k < NUCLEO_STATES.length; k++) if (xp >= NUCLEO_STATES[k].minXp) i = k;
  return i;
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
