// Estado de la app. v0.1: solo en memoria (se borra al cerrar la app).
// La persistencia cifrada (SQLite + SQLCipher) llega cuando haya development build.
import { createContext, useContext, useMemo, useReducer } from 'react';
import { localDateKey } from '../core/dates.ts';
import type { HabitLog, DayValue } from '../core/streaks.ts';
import type { XpEvent } from '../core/progress.ts';
import { EMPTY_PROFILE, type Profile } from '../core/profile.ts';
import { DEFAULT_REMINDERS, type Anchor, type ReminderSettings } from '../core/reminders.ts';

type State = {
  onboarded: boolean;
  profile: Profile;
  reminders: ReminderSettings;
  plans: Record<string, Record<string, Anchor>>; // fecha -> misión -> momento
  activeHabits: string[];
  habitStart: Record<string, string>;
  logs: Record<string, HabitLog>;
  xp: XpEvent[];
  done: Record<string, string[]>; // fecha -> misiones completadas
  swapped: Record<string, string[]>; // fecha -> misiones sustituidas
  urges: { at: string; habitId: string; helped?: number }[];
  counts: Record<string, Record<string, number>>; // hábito -> fecha -> veces
  journal: Record<string, { mood: number; note: string }>; // fecha -> entrada
  milestoneSeen: number;
  phraseSeen: string; // último día en que se vio la frase de la mañana
  plan: 'free' | 'pro'; // en la prueba, PRO es una simulación sin cobro
  paywallSeen: { start: boolean; milestone: boolean };
};

type Action =
  | { type: 'finishOnboarding'; habits: string[]; profile: Profile }
  | { type: 'log'; habitId: string; day: string; value: DayValue }
  | { type: 'completeMission'; id: string; xp: number; day: string }
  | { type: 'swapMission'; id: string; day: string }
  | { type: 'urge'; habitId: string; helped?: number }
  | { type: 'editProfile' }
  | { type: 'count'; habitId: string; day: string; n: number }
  | { type: 'journal'; day: string; mood: number; note: string }
  | { type: 'seeMilestone'; n: number }
  | { type: 'seePhrase'; day: string }
  | { type: 'setPlan'; plan: 'free' | 'pro' }
  | { type: 'seePaywall'; kind: 'start' | 'milestone' }
  | { type: 'planMission'; id: string; day: string; anchor: Anchor | null }
  | { type: 'setReminders'; patch: Partial<ReminderSettings> }
  | { type: 'reset' };

const initial: State = { onboarded: false, profile: EMPTY_PROFILE, reminders: DEFAULT_REMINDERS, plans: {}, activeHabits: [], habitStart: {}, logs: {}, xp: [], done: {}, swapped: {}, urges: [], counts: {}, journal: {}, milestoneSeen: 0, phraseSeen: '', plan: 'free', paywallSeen: { start: false, milestone: false } };

function reducer(s: State, a: Action): State {
  switch (a.type) {
    case 'finishOnboarding': {
      const today = localDateKey(new Date());
      return { ...s, onboarded: true, profile: a.profile, activeHabits: a.habits, habitStart: Object.fromEntries(a.habits.map((h) => [h, s.habitStart[h] ?? today])) };
    }
    case 'editProfile': {
      return { ...s, onboarded: false };
    }
    case 'log': {
      const counts = { ...s.counts, [a.habitId]: { ...s.counts[a.habitId] } };
      if (a.value === 'yes') counts[a.habitId][a.day] = counts[a.habitId][a.day] ?? 1;
      else delete counts[a.habitId][a.day];
      return { ...s, counts, logs: { ...s.logs, [a.habitId]: { ...s.logs[a.habitId], [a.day]: a.value } } };
    }
    case 'count':
      return { ...s, counts: { ...s.counts, [a.habitId]: { ...s.counts[a.habitId], [a.day]: Math.max(1, Math.min(20, a.n)) } } };
    case 'journal':
      return { ...s, journal: { ...s.journal, [a.day]: { mood: a.mood, note: a.note.slice(0, 1000) } } };
    case 'setPlan':
      return { ...s, plan: a.plan };
    case 'seePaywall':
      return { ...s, paywallSeen: { ...s.paywallSeen, [a.kind]: true } };
    case 'seePhrase':
      return { ...s, phraseSeen: a.day };
    case 'seeMilestone':
      return { ...s, milestoneSeen: Math.max(s.milestoneSeen, a.n) };
    case 'completeMission': {
      const id = `mission:${a.id}:${a.day}`;
      if (s.xp.some((e) => e.id === id)) return s; // idempotente
      return { ...s, xp: [...s.xp, { id, amount: a.xp }], done: { ...s.done, [a.day]: [...(s.done[a.day] ?? []), a.id] } };
    }
    case 'swapMission':
      return { ...s, swapped: { ...s.swapped, [a.day]: [...(s.swapped[a.day] ?? []), a.id] } };
    case 'urge':
      return { ...s, urges: [...s.urges, { at: new Date().toISOString(), habitId: a.habitId, helped: a.helped }] };
    case 'planMission': {
      const day = { ...(s.plans[a.day] ?? {}) };
      if (a.anchor) day[a.id] = a.anchor; else delete day[a.id];
      return { ...s, plans: { ...s.plans, [a.day]: day } };
    }
    case 'setReminders':
      return { ...s, reminders: { ...s.reminders, ...a.patch } };
    case 'reset':
      return initial;
  }
}

const Ctx = createContext<{ state: State; dispatch: React.Dispatch<Action> } | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initial);
  const value = useMemo(() => ({ state, dispatch }), [state]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const c = useContext(Ctx);
  if (!c) throw new Error('StoreProvider missing');
  return c;
}
