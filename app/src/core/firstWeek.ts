// Primera semana: deliberadamente fácil, para que la primera racha de 7 días sea alcanzable pero real.
// Determinista, sin azar ni castigos: la semana avanza con los días en que SÍ hubo alguna misión hecha,
// así que saltarse un día no empuja a misiones más duras ni "rompe" nada.
import type { Mission } from './missions.ts';
import { missionScore, type Profile } from './profile.ts';

export type Level = 'suave' | 'medio' | 'reto';
export const LEVELS: Level[] = ['suave', 'medio', 'reto'];
export const WEEK_DAYS = 7;

/** Minutos máximos por misión en cada día de la primera semana, según el nivel elegido con sinceridad. */
const CAP: Record<Level, number[]> = {
  suave: [3, 5, 5, 5, 10, 10, 10],
  medio: [10, 10, 10, 15, 15, 15, 15],
  reto: [20, 20, 25, 30, 30, 30, 30],
};
/** Cuántas misiones se muestran cada día de la semana (el día 1 es solo la que elegiste). */
const COUNT = [1, 2, 2, 2, 3, 3, 3];
/** Rango de minutos de las 3 opciones del día 0. */
const BUCKET: Record<Level, [number, number]> = { suave: [1, 3], medio: [5, 10], reto: [15, 30] };

export type WeekOne = { level: Level; rampDay: number; firstId: string | null; cap?: number; count?: number };

/** Tras la primera semana: el tope crece un 35 % cada 7 días con misión hecha (exponencial), hasta 60 min. */
export const GROWTH = 1.35;
export const MAX_CAP = 60;
export function growthCap(level: Level, doneDays: number): number {
  const base = CAP[level][WEEK_DAYS - 1];
  const weeks = Math.max(0, doneDays - WEEK_DAYS) / 7;
  return Math.min(MAX_CAP, Math.round(base * GROWTH ** weeks));
}
/** Tope «Mismo ritmo»: se queda donde acabó la primera semana. */
export const steadyCap = (level: Level) => CAP[level][WEEK_DAYS - 1];

export const capFor = (level: Level, rampDay: number) => CAP[level][Math.min(Math.max(rampDay, 1), WEEK_DAYS) - 1];
export const countFor = (rampDay: number) => COUNT[Math.min(Math.max(rampDay, 1), WEEK_DAYS) - 1];

/** Días anteriores a `today` con al menos una misión hecha. */
export function doneDaysBefore(done: Record<string, string[]>, today: string): number {
  return Object.keys(done).filter((d) => d < today && (done[d]?.length ?? 0) > 0).length;
}

/**
 * Contexto de la primera semana, o null si no aplica (sin nivel elegido = usuarios anteriores,
 * o semana ya completada y la persona prefirió subir el ritmo).
 */
export function weekOneFor(level: Level | null, firstId: string | null, done: Record<string, string[]>, today: string, keepPace: boolean): WeekOne | null {
  if (!level) return null;
  const before = doneDaysBefore(done, today);
  if (before >= WEEK_DAYS) {
    return keepPace
      ? { level, rampDay: WEEK_DAYS, firstId: null, cap: steadyCap(level), count: 3 }
      : { level, rampDay: WEEK_DAYS, firstId: null, cap: growthCap(level, before), count: 3 };
  }
  return { level, rampDay: before + 1, firstId };
}

/** ¿Hay que preguntar cómo seguir tras la primera semana? */
export const weekReviewDue = (level: Level | null, done: Record<string, string[]>, today: string, reviewed: boolean) =>
  !!level && !reviewed && doneDaysBefore(done, today) >= WEEK_DAYS;

export const levelOfMission = (m: Pick<Mission, 'minutes'>): Level => (m.minutes <= 3 ? 'suave' : m.minutes <= 10 ? 'medio' : 'reto');

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

/** Las 3 opciones del día 0: una por nivel, la que mejor encaja con el perfil dentro de cada rango. */
export function firstMissionOptions(pool: Mission[], profile: Profile, seed: string): { level: Level; mission: Mission }[] {
  const out: { level: Level; mission: Mission }[] = [];
  const used = new Set<string>();
  for (const level of LEVELS) {
    const [lo, hi] = BUCKET[level];
    const inBucket = pool.filter((m) => m.minutes >= lo && m.minutes <= hi && !used.has(m.id));
    const fits = inBucket.filter((m) => missionScore(m, profile) > -Infinity);
    const cands = fits.length ? fits : inBucket;
    const best = [...cands].sort((a, b) => (missionScore(b, profile) - missionScore(a, profile)) || (hash(`${seed}|${a.id}`) - hash(`${seed}|${b.id}`)))[0];
    if (best) { out.push({ level, mission: best }); used.add(best.id); }
  }
  return out;
}
