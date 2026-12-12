// Objetivos por hábito. Motor común: cada hábito tiene un tipo de objetivo, un límite o meta y una unidad.
// Los registros siguen guardándose como 'no' = día cumplido / 'yes' = tropiezo (ver streaks.ts); lo que cambia
// es cómo se decide qué día es cumplido: se compara la cantidad real con el objetivo vigente ese día.

export type GoalKind = 'abstain' | 'maxCount' | 'maxMinutes' | 'minMinutes';
export type HabitGoal = { kind: GoalKind; limit: number; from: string }; // `from`: primer día en que rige

/** Unidad con la que se registra cada hábito del catálogo. */
export type Unit = 'veces' | 'minutos' | 'sino';
export const UNIT: Record<string, Unit> = {
  porn: 'veces', masturbation: 'veces', shopping: 'veces',
  social: 'minutos', shorts: 'minutos', checking: 'minutos', gaming: 'minutos', series: 'minutos', procrastination: 'minutos',
  bedphone: 'sino', latenight: 'sino', sitting: 'sino',
};
export const unitOf = (habitId: string): Unit => UNIT[habitId] ?? 'sino';

/** ¿Cumple la cantidad registrada el objetivo? */
export function meets(kind: GoalKind, limit: number, amount: number): boolean {
  if (kind === 'abstain') return amount === 0;
  if (kind === 'minMinutes') return amount >= limit;
  return amount <= limit; // maxCount y maxMinutes
}

/** Objetivo por defecto para un hábito nuevo según el tipo de objetivo que eligió la persona. */
export function reducedLimit(base: number, pct: number): number {
  return Math.max(0, Math.round(base * (1 - Math.min(100, Math.max(0, pct)) / 100)));
}

export function defaultGoal(habitId: string, want: 'reducir' | 'dejar' | undefined, from: string, reduce?: { pct: number; base: number }): HabitGoal {
  const unit = unitOf(habitId);
  if (want === 'reducir' && reduce && habitId !== 'procrastination' && (unit === 'veces' || unit === 'minutos')) {
    const limit = reducedLimit(reduce.base, reduce.pct);
    if (limit === 0) return { kind: 'abstain', limit: 0, from };
    return { kind: unit === 'veces' ? 'maxCount' : 'maxMinutes', limit, from };
  }
  if (habitId === 'procrastination') return { kind: 'minMinutes', limit: Math.max(10, Math.min(240, reduce?.base ?? 45)), from };
  if (unit === 'minutos') return want === 'dejar' ? { kind: 'abstain', limit: 0, from } : { kind: 'maxMinutes', limit: 30, from };
  if (unit === 'veces') return want === 'reducir' ? { kind: 'maxCount', limit: 1, from } : { kind: 'abstain', limit: 0, from };
  return { kind: 'abstain', limit: 0, from };
}

/** Objetivo vigente un día concreto (el último cuyo `from` es ≤ día). */
export function goalAt(history: HabitGoal[] | undefined, day: string): HabitGoal | undefined {
  if (!history?.length) return undefined;
  let g: HabitGoal | undefined;
  for (const x of history) if (x.from <= day && (!g || x.from >= g.from)) g = x;
  return g ?? history[0];
}

/** Añade un cambio de objetivo desde `from` sin tocar el pasado. */
export function withGoal(history: HabitGoal[] | undefined, g: HabitGoal): HabitGoal[] {
  return [...(history ?? []).filter((x) => x.from !== g.from), g].sort((a, b) => (a.from < b.from ? -1 : 1));
}

/** Cantidad registrada un día: la guardada, o la deducida de los registros anteriores a esta versión. */
export function amountOn(
  logs: Record<string, Record<string, 'yes' | 'no'>>, counts: Record<string, Record<string, number>>,
  amounts: Record<string, Record<string, number>>, habitId: string, day: string,
): number | undefined {
  const a = amounts[habitId]?.[day];
  if (a !== undefined) return a;
  const v = logs[habitId]?.[day];
  if (v === 'no') return 0;
  if (v === 'yes') return counts[habitId]?.[day] ?? 1;
  return undefined;
}

export function describeGoal(g: HabitGoal | undefined, habitId: string): string {
  if (!g) return 'Sin objetivo';
  const u = unitOf(habitId);
  switch (g.kind) {
    case 'abstain': return 'Dejarlo';
    case 'maxCount': return `Máximo ${g.limit} ${g.limit === 1 ? 'vez' : 'veces'} al día`;
    case 'maxMinutes': return `Máximo ${g.limit} min al día`;
    case 'minMinutes': return `Al menos ${g.limit} min al día`;
  }
  return u;
}
