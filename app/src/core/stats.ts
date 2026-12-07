// Estadísticas por hábito. Solo cuentan los días con registro; los días sin dato no son éxito ni fallo.
import { amountOn, goalAt, meets, type HabitGoal } from './goals.ts';
import type { HabitLog } from './streaks.ts';

export type StatsInput = {
  logs: Record<string, HabitLog>;
  counts: Record<string, Record<string, number>>;
  amounts: Record<string, Record<string, number>>;
  goals: Record<string, HabitGoal[]>;
};

export type HabitStats = { recorded: number; within: number; outside: number; total: number; average: number | null; max: number };

export function habitStats(habitId: string, days: string[], d: StatsInput): HabitStats {
  let recorded = 0, within = 0, total = 0, max = 0;
  for (const day of days) {
    const a = amountOn(d.logs, d.counts, d.amounts, habitId, day);
    if (a === undefined) continue;
    recorded++;
    total += a;
    max = Math.max(max, a);
    const g = goalAt(d.goals[habitId], day);
    if (g ? meets(g.kind, g.limit, a) : a === 0) within++;
  }
  return { recorded, within, outside: recorded - within, total, average: recorded ? Math.round(total / recorded) : null, max };
}

/** Valores por día (undefined = sin registro) para dibujar barras sin inventar nada. */
export function dailyAmounts(habitId: string, days: string[], d: StatsInput): (number | undefined)[] {
  return days.map((day) => amountOn(d.logs, d.counts, d.amounts, habitId, day));
}

/** Altura relativa 0–1 de una barra: proporcional al máximo; 0 → 0 (se dibuja como una marca fina). */
export function barRatio(value: number, max: number): number {
  return max > 0 ? Math.min(1, value / max) : 0;
}
