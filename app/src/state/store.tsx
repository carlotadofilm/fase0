// Estado de la app. Se guarda en el teléfono (services/storage.ts) y se carga al abrir.
import { createContext, useContext, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { loadSaved, save, wipe } from '../services/storage.ts';
import { syncReminders } from '../services/notifications.ts';
import { localDateKey } from '../core/dates.ts';
import type { HabitLog, DayValue } from '../core/streaks.ts';
import type { XpEvent } from '../core/progress.ts';
import { EMPTY_PROFILE, type Profile } from '../core/profile.ts';
import { SCHEMA, migrateSaved } from '../core/migrate.ts';
import { defaultGoal, goalAt, meets, unitOf, withGoal, type GoalKind, type HabitGoal } from '../core/goals.ts';
import { DEFAULT_REMINDERS, type Anchor, type ReminderSettings } from '../core/reminders.ts';
import type { Level } from '../core/firstWeek.ts';
import { setCustomHabits, type CustomHabit } from '../content/habits.ts';
import { removeAllAudio } from '../services/audio.ts';

export type Urge = { at: string; habitId: string; trigger?: string; alt?: string; helped?: number };

type State = {
  adultConfirmedAt: string | null; // fecha en que confirmó ser mayor de edad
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
  urges: Urge[];
  counts: Record<string, Record<string, number>>; // hábito -> fecha -> veces
  journal: Record<string, { mood: number; note: string; audio?: string }>; // fecha -> entrada (audio: archivo local)
  milestoneSeen: number;
  phraseSeen: string; // último día en que se vio la frase de la mañana
  plan: 'free' | 'pro'; // en la prueba, PRO es una simulación sin cobro
  paywallSeen: { start: boolean; milestone: boolean };
  schema: number;
  goals: Record<string, HabitGoal[]>; // hábito -> historial de objetivos
  amounts: Record<string, Record<string, number>>; // hábito -> fecha -> cantidad real (veces o minutos)
  customHabits: CustomHabit[]; // hábitos propios (el nombre lo escribe la persona)
  level: Level | null; // nivel elegido el día 0 (null = sin primera semana guiada)
  firstMission: string | null; // misión elegida el día 0
  weekReviewed: boolean; // ya respondió cómo seguir tras la primera semana
  keepPace: boolean; // prefiere mantener el ritmo suave tras la primera semana
};

type Action =
  | { type: 'finishOnboarding'; habits: string[]; profile: Profile; custom?: CustomHabit[]; level?: Level; firstMission?: string }
  | { type: 'reviewWeek'; keepPace: boolean }
  | { type: 'setLevel'; level: Level }
  | { type: 'log'; habitId: string; day: string; value: DayValue }
  | { type: 'completeMission'; id: string; xp: number; day: string }
  | { type: 'swapMission'; id: string; day: string }
  | { type: 'urge'; at: string; habitId: string; trigger?: string; alt?: string }
  | { type: 'rateUrge'; at: string; helped: number }
  | { type: 'confirmAdult' }
  | { type: 'hydrate'; saved: Partial<State> }
  | { type: 'editProfile' }
  | { type: 'count'; habitId: string; day: string; n: number }
  | { type: 'journal'; day: string; mood: number; note: string; audio?: string }
  | { type: 'seeMilestone'; n: number }
  | { type: 'seePhrase'; day: string }
  | { type: 'setPlan'; plan: 'free' | 'pro' }
  | { type: 'seePaywall'; kind: 'start' | 'milestone' }
  | { type: 'planMission'; id: string; day: string; anchor: Anchor | null }
  | { type: 'setReminders'; patch: Partial<ReminderSettings> }
  | { type: 'deleteJournal'; day: string }
  | { type: 'logAmount'; habitId: string; day: string; amount: number }
  | { type: 'setGoal'; habitId: string; kind: GoalKind; limit: number; from: string }
  | { type: 'undoMission'; id: string; day: string }
  | { type: 'clearLog'; habitId: string; day: string }
  | { type: 'reset' };

const initial: State = { adultConfirmedAt: null, onboarded: false, profile: EMPTY_PROFILE, reminders: DEFAULT_REMINDERS, plans: {}, activeHabits: [], habitStart: {}, logs: {}, xp: [], done: {}, swapped: {}, urges: [], counts: {}, journal: {}, milestoneSeen: 0, phraseSeen: '', plan: 'free', paywallSeen: { start: false, milestone: false }, schema: SCHEMA, goals: {}, amounts: {}, customHabits: [], level: null, firstMission: null, weekReviewed: false, keepPace: false };

function reducer(s: State, a: Action): State {
  switch (a.type) {
    case 'finishOnboarding': {
      const today = localDateKey(new Date());
      const goals = { ...s.goals };
      for (const h of a.habits) {
        const g = defaultGoal(h, a.profile.goals[h], today, a.profile.reduce?.[h]);
        if (!goals[h]?.length) goals[h] = [g];
        else if (a.profile.reduce?.[h]) { // al editar el perfil, el nuevo % rige desde hoy; el pasado no se toca
          const cur = goalAt(goals[h], today);
          if (!cur || cur.kind !== g.kind || cur.limit !== g.limit) goals[h] = withGoal(goals[h], g);
        }
      }
      const customHabits = a.custom ?? s.customHabits;
      const first = !s.level && a.level; // solo la primera vez
      return { ...s, goals, customHabits, level: first ? a.level! : s.level, firstMission: first ? a.firstMission ?? null : s.firstMission, onboarded: true, profile: a.profile, activeHabits: a.habits, habitStart: Object.fromEntries(a.habits.map((h) => [h, s.habitStart[h] ?? today])) };
    }
    case 'editProfile': {
      return { ...s, onboarded: false };
    }
    case 'setLevel':
      return { ...s, level: a.level };
    case 'log': {
      const counts = { ...s.counts, [a.habitId]: { ...s.counts[a.habitId] } };
      if (a.value === 'yes') counts[a.habitId][a.day] = counts[a.habitId][a.day] ?? 1;
      else delete counts[a.habitId][a.day];
      return { ...s, counts, logs: { ...s.logs, [a.habitId]: { ...s.logs[a.habitId], [a.day]: a.value } } };
    }
    case 'logAmount': {
      const g = goalAt(s.goals[a.habitId], a.day);
      const amount = Math.max(0, Math.min(1440, Math.round(a.amount)));
      const ok = g ? meets(g.kind, g.limit, amount) : amount === 0;
      const counts = { ...s.counts, [a.habitId]: { ...s.counts[a.habitId] } };
      if (!ok && unitOf(a.habitId) === 'veces') counts[a.habitId][a.day] = Math.max(1, amount); else delete counts[a.habitId][a.day];
      return { ...s, counts,
        amounts: { ...s.amounts, [a.habitId]: { ...s.amounts[a.habitId], [a.day]: amount } },
        logs: { ...s.logs, [a.habitId]: { ...s.logs[a.habitId], [a.day]: ok ? 'no' : 'yes' } } };
    }
    case 'setGoal':
      return { ...s, goals: { ...s.goals, [a.habitId]: withGoal(s.goals[a.habitId], { kind: a.kind, limit: a.limit, from: a.from }) } };
    case 'clearLog': {
      const rm = <T,>(o: Record<string, Record<string, T>>) => { const c = { ...o, [a.habitId]: { ...o[a.habitId] } }; delete c[a.habitId][a.day]; return c; };
      return { ...s, logs: rm(s.logs), counts: rm(s.counts), amounts: rm(s.amounts) };
    }
    case 'undoMission': {
      const id = `mission:${a.id}:${a.day}`;
      return { ...s, xp: s.xp.filter((e) => e.id !== id), done: { ...s.done, [a.day]: (s.done[a.day] ?? []).filter((m) => m !== a.id) } };
    }
    case 'count':
      return { ...s, counts: { ...s.counts, [a.habitId]: { ...s.counts[a.habitId], [a.day]: Math.max(1, Math.min(20, a.n)) } } };
    case 'journal':
      return { ...s, journal: { ...s.journal, [a.day]: { mood: a.mood, note: a.note.slice(0, 1000), ...(a.audio ? { audio: a.audio } : {}) } } };
    case 'reviewWeek':
      return { ...s, weekReviewed: true, keepPace: a.keepPace };
    case 'deleteJournal': { const j = { ...s.journal }; delete j[a.day]; return { ...s, journal: j }; }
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
      return { ...s, urges: [...s.urges, { at: a.at, habitId: a.habitId, trigger: a.trigger, alt: a.alt }] };
    case 'rateUrge':
      return { ...s, urges: s.urges.map((u) => (u.at === a.at ? { ...u, helped: Math.max(1, Math.min(5, a.helped)) } : u)) };
    case 'confirmAdult':
      return { ...s, adultConfirmedAt: s.adultConfirmedAt ?? new Date().toISOString() };
    case 'hydrate':
      return { ...initial, ...migrateSaved(a.saved as never, localDateKey(new Date())) as Partial<State>, profile: { ...EMPTY_PROFILE, ...a.saved.profile }, reminders: { ...DEFAULT_REMINDERS, ...a.saved.reminders }, paywallSeen: { ...initial.paywallSeen, ...a.saved.paywallSeen } };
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

const Ctx = createContext<{ state: State; dispatch: React.Dispatch<Action>; hydrated: boolean; wipeAll: () => Promise<void> } | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initial);
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => {
    let live = true;
    loadSaved().then((saved) => {
      if (!live) return;
      if (saved && typeof saved === 'object') dispatch({ type: 'hydrate', saved: saved as Partial<State> });
      setHydrated(true);
    });
    return () => { live = false; };
  }, []);
  // Guarda tras cada cambio (con un pequeño margen para no escribir en cada pulsación).
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    if (!hydrated || state === initial) return;
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => { save(state).catch(() => {}); }, 400);
    return () => { if (timer.current) clearTimeout(timer.current); };
  }, [state, hydrated]);
  /** Borra TODO: estado, copia guardada y avisos programados. */
  const wipeAll = async () => {
    if (timer.current) clearTimeout(timer.current);
    await wipe();
    removeAllAudio();
    await syncReminders(localDateKey(new Date()), []).catch(() => {});
    dispatch({ type: 'reset' });
  };
  setCustomHabits(state.customHabits);
  const value = useMemo(() => ({ state, dispatch, hydrated, wipeAll }), [state, hydrated]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const c = useContext(Ctx);
  if (!c) throw new Error('StoreProvider missing');
  return c;
}
