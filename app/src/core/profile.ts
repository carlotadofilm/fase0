// Perfil del usuario y personalización determinista de misiones.
// Todas las preguntas son opcionales; nada de esto sale del dispositivo.
import type { Mission } from './missions.ts';

export type Goal = 'reducir' | 'dejar';
export type Moment = 'mañana' | 'tarde' | 'noche' | 'madrugada';
export type Trigger = 'aburrimiento' | 'estrés' | 'soledad' | 'cansancio' | 'en la cama' | 'tras usar el móvil';
export type Availability = 5 | 15 | 30 | 60;
export type Motive = 'tiempo' | 'concentración' | 'dormir mejor' | 'relaciones' | 'sentirme dueño de mí';

export type Profile = {
  name?: string;
  goals: Record<string, Goal>; // por hábito
  moments: Moment[];
  triggers: Trigger[];
  likes: string[]; // categorías de misión preferidas
  availability: Availability; // minutos libres al día para misiones
  intensity: 'suave' | 'activa';
  social: boolean; // le apetecen misiones con otras personas
  motives: Motive[];
  /** Cuándo y por qué le pasa cada hábito (cada uno tiene los suyos). Moments/triggers son la unión. */
  perHabit?: Record<string, { moments: Moment[]; triggers: Trigger[] }>;
  /** Reducción elegida por hábito: porcentaje y punto de partida (veces o minutos al día). */
  reduce?: Record<string, { pct: number; base: number }>;
};

export const EMPTY_PROFILE: Profile = {
  goals: {}, moments: [], triggers: [], likes: [], availability: 15, intensity: 'activa', social: true, motives: [],
};

// Qué categorías ayudan con cada desencadenante (interpretación de fase0, no clínica).
const TRIGGER_HELPS: Record<Trigger, string[]> = {
  aburrimiento: ['creación', 'concentración', 'movimiento'],
  estrés: ['movimiento', 'descanso', 'reflexión'],
  soledad: ['conexión'],
  cansancio: ['descanso', 'hábitos'],
  'en la cama': ['entorno', 'descanso'],
  'tras usar el móvil': ['entorno', 'hábitos'],
};

const MOTIVE_HELPS: Record<Motive, string[]> = {
  tiempo: ['creación', 'concentración'],
  concentración: ['concentración', 'entorno'],
  'dormir mejor': ['descanso', 'entorno'],
  relaciones: ['conexión'],
  'sentirme dueño de mí': ['reflexión', 'hábitos'],
};

/** Puntuación de una misión para un perfil. Mayor = más adecuada. -Infinity = no apta. */
export function missionScore(m: Mission, p: Profile): number {
  if (m.minutes > p.availability) return -Infinity;
  if (p.intensity === 'suave' && m.intensity === 'activa') return -Infinity;
  if (!p.social && m.social) return -Infinity;
  let score = 0;
  if (p.likes.includes(m.category)) score += 3;
  for (const t of p.triggers) if ((TRIGGER_HELPS[t] ?? []).includes(m.category)) score += 2;
  for (const mo of p.motives) if ((MOTIVE_HELPS[mo] ?? []).includes(m.category)) score += 1;
  if (p.moments.includes('noche') || p.moments.includes('madrugada')) {
    if (m.category === 'descanso' || m.category === 'entorno') score += 1;
  }
  return score;
}

/** Misiones aptas para el perfil con su peso; si quedan menos de `min`, se relajan los filtros. */
export function rankForProfile(pool: Mission[], p: Profile, min = 6): { mission: Mission; score: number }[] {
  const scored = pool.map((mission) => ({ mission, score: missionScore(mission, p) }));
  const fit = scored.filter((x) => x.score > -Infinity);
  if (fit.length >= min) return fit;
  return pool.map((mission) => ({ mission, score: Math.max(0, missionScore({ ...mission, minutes: 0, intensity: undefined, social: false }, p)) }));
}
