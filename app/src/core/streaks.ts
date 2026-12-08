// Rachas y días acumulados por hábito.
// Regla: 'no' = día cumplido, 'yes' = tropiezo, ausente = sin dato.
// Sin dato nunca cuenta como éxito ni rompe la racha: se salta.

import { addDays } from './dates.ts';

export type DayValue = 'yes' | 'no';
export type HabitLog = Record<string, DayValue>; // clave: fecha local

export function currentStreak(log: HabitLog, today: string, start: string, maxLookback = 3650): number {
  let streak = 0;
  let day = today;
  for (let i = 0; i < maxLookback && day >= start; i++, day = addDays(day, -1)) {
    const v = log[day];
    if (v === 'no') streak++;
    else if (v === 'yes') break;
  }
  return streak;
}

export function accumulatedDays(log: HabitLog): number {
  return Object.values(log).filter((v) => v === 'no').length;
}

export function unknownDays(log: HabitLog, today: string, start: string): number {
  let n = 0;
  for (let day = start; day <= today; day = addDays(day, 1)) if (!(day in log)) n++;
  return n;
}

/** Día cumplido para el conjunto: todos los hábitos registrados y ninguno con tropiezo. */
export function dayFulfilled(logs: Record<string, HabitLog>, habits: string[], day: string): boolean | null {
  if (!habits.length) return null;
  const vals = habits.map((h) => logs[h]?.[day]);
  if (vals.some((v) => v === 'yes')) return false;
  if (vals.some((v) => v === undefined)) return null;
  return true;
}

/** Días cumplidos acumulados (nunca bajan). */
export function fulfilledDays(logs: Record<string, HabitLog>, habits: string[]): number {
  const days = new Set<string>();
  for (const h of habits) for (const d of Object.keys(logs[h] ?? {})) days.add(d);
  let n = 0;
  for (const d of days) if (dayFulfilled(logs, habits, d) === true) n++;
  return n;
}

/** Racha del conjunto de hábitos: días seguidos cumplidos. Un tropiezo la corta; un día sin datos se salta. */
export function combinedStreak(logs: Record<string, HabitLog>, habits: string[], today: string, start: string, maxLookback = 3650): number {
  let n = 0;
  let day = today;
  for (let i = 0; i < maxLookback && day >= start; i++, day = addDays(day, -1)) {
    const f = dayFulfilled(logs, habits, day);
    if (f === true) n++;
    else if (f === false) break;
  }
  return n;
}

/** Mejor racha histórica del conjunto de hábitos. */
export function bestStreak(logs: Record<string, HabitLog>, habits: string[], today: string, start: string): number {
  let best = 0, run = 0;
  for (let day = start; day <= today; day = addDays(day, 1)) {
    const f = dayFulfilled(logs, habits, day);
    if (f === true) { run++; best = Math.max(best, run); } else if (f === false) run = 0;
  }
  return best;
}
