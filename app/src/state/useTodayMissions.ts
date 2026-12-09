import { useMemo } from 'react';
import { pickDailyMissions, type Mission } from '../core/missions.ts';
import { capFor, countFor, weekOneFor, type WeekOne } from '../core/firstWeek.ts';
import { rankForProfile, type Profile } from '../core/profile.ts';
import { MISSIONS } from '../content/missions.ts';

export function missionsFor(day: string, habits: string[], profile: Profile, exclude: string[] = [], week: WeekOne | null = null): Mission[] {
  if (week) {
    // Día 1: solo la misión elegida el día 0 (si no se ha sustituido).
    const first = week.rampDay === 1 && week.firstId && !exclude.includes(week.firstId) ? MISSIONS.find((m) => m.id === week.firstId) : undefined;
    if (first) return [first];
    const pool = MISSIONS.filter((m) => m.minutes <= (week.cap ?? capFor(week.level, week.rampDay)));
    const weights = new Map(rankForProfile(pool, profile, 3).map((x) => [x.mission.id, x.score]));
    return pickDailyMissions(day, `${habits.join(',')}|w1`, pool, {
      count: week.count ?? countFor(week.rampDay), exclude, weights, recent: week.firstId && week.rampDay > 1 ? [week.firstId] : [],
    });
  }
  const weights = new Map(rankForProfile(MISSIONS, profile).map((x) => [x.mission.id, x.score]));
  return pickDailyMissions(day, habits.join(','), MISSIONS, { exclude, weights });
}

type WeekState = { level: Parameters<typeof weekOneFor>[0]; firstMission: string | null; done: Record<string, string[]>; keepPace: boolean };

export function useTodayMissions(day: string, habits: string[], profile: Profile, exclude: string[], w?: WeekState) {
  // Los días anteriores no cambian durante el día, así que el resultado es estable.
  const week = w ? weekOneFor(w.level, w.firstMission, w.done, day, w.keepPace) : null;
  const key = week ? `${week.level}|${week.rampDay}|${week.firstId}|${week.cap ?? ''}` : '';
  return useMemo(() => missionsFor(day, habits, profile, exclude, week), [day, habits, profile, exclude, key]); // eslint-disable-line react-hooks/exhaustive-deps
}
