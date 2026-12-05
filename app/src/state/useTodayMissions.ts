import { useMemo } from 'react';
import { pickDailyMissions, type Mission } from '../core/missions.ts';
import { rankForProfile, type Profile } from '../core/profile.ts';
import { MISSIONS } from '../content/missions.ts';

export function missionsFor(day: string, habits: string[], profile: Profile, exclude: string[] = []): Mission[] {
  const weights = new Map(rankForProfile(MISSIONS, profile).map((x) => [x.mission.id, x.score]));
  return pickDailyMissions(day, habits.join(','), MISSIONS, { exclude, weights });
}

export function useTodayMissions(day: string, habits: string[], profile: Profile, exclude: string[]) {
  return useMemo(() => missionsFor(day, habits, profile, exclude), [day, habits, profile, exclude]);
}
