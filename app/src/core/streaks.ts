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
