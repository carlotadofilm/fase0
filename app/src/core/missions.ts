// Selección determinista de misiones diarias.

export type Mission = {
  id: string;
  title: string;
  detail: string;
  category: string;
  xp: number;
  minutes: number;
  intensity?: 'suave' | 'activa';
  social?: boolean;
};

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/**
 * Elige `count` misiones para un día: mismo resultado para la misma fecha y semilla,
 * categorías distintas, evitando las usadas recientemente y las excluidas (sustituidas).
 * `weights` (opcional) prioriza misiones: más peso = antes, a igualdad decide el hash.
 */
export function pickDailyMissions(
  dateKey: string,
  seed: string,
  pool: Mission[],
  opts: { count?: number; recent?: string[]; exclude?: string[]; weights?: Map<string, number> } = {},
): Mission[] {
  const count = opts.count ?? 3;
  const recent = new Set(opts.recent ?? []);
  const exclude = new Set(opts.exclude ?? []);
  const w = opts.weights;
  // El peso se mezcla con algo de azar determinista para que no salgan siempre las mismas.
  const ranked = pool
    .filter((m) => !exclude.has(m.id) && (!w || w.has(m.id)))
    .map((m) => {
      const h = hash(`${dateKey}|${seed}|${m.id}`) / 2 ** 32; // 0..1
      const weight = w?.get(m.id) ?? 0;
      return { m, r: (recent.has(m.id) ? 100 : 0) - weight - h * 2.5 };
    })
    .sort((a, b) => a.r - b.r)
    .map((x) => x.m);
  const out: Mission[] = [];
  const cats = new Set<string>();
  for (const m of ranked) {
    if (out.length >= count) break;
    if (cats.has(m.category)) continue;
    out.push(m);
    cats.add(m.category);
  }
  for (const m of ranked) if (out.length < count && !out.includes(m)) out.push(m);
  return out;
}
