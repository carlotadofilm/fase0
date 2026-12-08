// Migración de datos guardados a la versión 2 (objetivos por hábito). Pura, idempotente y sin perder nada:
// los registros, contadores, XP y diario se dejan tal cual; solo se añaden `goals`, `amounts` y `schema`.
import { defaultGoal, type HabitGoal, unitOf } from './goals.ts';

export const SCHEMA = 2;

type Saved = {
  schema?: number;
  activeHabits?: string[];
  habitStart?: Record<string, string>;
  profile?: { goals?: Record<string, 'reducir' | 'dejar'> };
  goals?: Record<string, HabitGoal[]>;
  amounts?: Record<string, Record<string, number>>;
  [k: string]: unknown;
};

export function migrateSaved<T extends Saved>(saved: T, today: string): T & { schema: number; goals: Record<string, HabitGoal[]>; amounts: Record<string, Record<string, number>> } {
  const goals: Record<string, HabitGoal[]> = { ...(saved.goals ?? {}) };
  for (const h of saved.activeHabits ?? []) {
    if (goals[h]?.length) continue;
    const want = saved.profile?.goals?.[h];
    // Hasta ahora «Sí» = tropiezo con cualquier cantidad: los hábitos de veces y de sí/no conservan ese criterio
    // (dejarlo). Los de minutos empiezan hoy con un límite que se puede cambiar; los días anteriores no se tocan.
    const legacy: HabitGoal = unitOf(h) === 'minutos' || h === 'procrastination'
      ? defaultGoal(h, want, today)
      : { kind: 'abstain', limit: 0, from: saved.habitStart?.[h] ?? '0000-00-00' };
    goals[h] = [legacy];
  }
  return { ...saved, schema: SCHEMA, goals, amounts: saved.amounts ?? {} };
}
