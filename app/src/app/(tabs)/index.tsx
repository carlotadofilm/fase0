import { useEffect, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { localDateKey } from '../../core/dates.ts';
import { previousMilestone, stageIndex, STAGES } from '../../core/milestones.ts';
import { NUCLEO_STATES, levelForXp, levelProgress, nucleoStateIndex, totalXp, xpForLevel } from '../../core/progress.ts';
import { planReminders } from '../../core/reminders.ts';
import { weekOneFor, weekReviewDue } from '../../core/firstWeek.ts';
import { combinedStreak, fulfilledDays } from '../../core/streaks.ts';
import { phraseFor } from '../../content/phrases.ts';
import { syncReminders } from '../../services/notifications.ts';
import { useStore } from '../../state/store.tsx';
import { useTodayMissions } from '../../state/useTodayMissions.ts';
import { Button } from '../../ui/kit.tsx';
import { Icon } from '../../ui/Icon.tsx';
import { Milestone } from '../../ui/Milestone.tsx';
import { ProgressBar, Tap, TapCheck, XpBurst, enter } from '../../ui/motion.tsx';
import { Toast } from '../../ui/Toast.tsx';
import { Typewriter } from '../../ui/Typewriter.tsx';
import { Nucleo } from '../../ui/Nucleo.tsx';
import { color, font, size, space } from '../../ui/theme.ts';
import { useTabBarBottom, useTabInset } from '../../ui/useTabInset.ts';

export default function Hoy() {
  const tabInset = useTabInset() + size.touch + 16; // deja sitio al botón fijo de impulso
  const tabBottom = useTabBarBottom();
  const { state, dispatch } = useStore();
  const today = localDateKey(new Date());
  const xp = totalXp(state.xp);
  const stage = nucleoStateIndex(xp);
  const level = levelForXp(xp);
  const done = state.done[today] ?? [];
  const swapped = state.swapped[today] ?? [];
  const missions = useTodayMissions(today, state.activeHabits, state.profile, swapped, state);
  const week = weekOneFor(state.level, state.firstMission, state.done, today, state.keepPace);
  const reviewDue = weekReviewDue(state.level, state.done, today, state.weekReviewed);
  const [burst, setBurst] = useState<string | null>(null);
  const [pulse, setPulse] = useState(0);
  const [undo, setUndo] = useState<string | null>(null);
  const plans = state.plans[today] ?? {};
  const pendingLogs = state.activeHabits.filter((h) => !state.logs[h]?.[today]).length;
  const days = fulfilledDays(state.logs, state.activeHabits);
  const start = Object.values(state.habitStart).sort()[0] ?? today;
  const streak = combinedStreak(state.logs, state.activeHabits, today, start);
  const prev = previousMilestone(days);
    const earned = prev > state.milestoneSeen && prev > 0 ? prev : null;
  const [open, setOpen] = useState(false);
  const phrase = phraseFor(today);
  const morning = state.phraseSeen !== today;
  const pending = [...state.urges].reverse().find((u) => u.alt && u.helped === undefined);
  const logged = pendingLogs === 0;

  const complete = (id: string, amount: number) => {
    dispatch({ type: 'completeMission', id, xp: amount, day: today });
    setBurst(id);
    setUndo(id);
    setPulse((n) => n + 1);
    setTimeout(() => setBurst((b) => (b === id ? null : b)), 1400);
    setTimeout(() => setUndo((u) => (u === id ? null : u)), 5000);
  };

  const nowHM = `${String(new Date().getHours()).padStart(2, '0')}:${String(new Date().getMinutes()).padStart(2, '0')}`;
  const reminders = useMemo(
    () => planReminders(today, plans, Object.fromEntries(missions.map((m) => [m.id, m.title])), done, logged, state.reminders, nowHM),
    [today, plans, missions, done, logged, state.reminders],
  );
  useEffect(() => { syncReminders(today, reminders).catch(() => {}); }, [reminders]);

  const hour = new Date().getHours();
  const hello = hour < 6 ? 'Buenas noches' : hour < 14 ? 'Buenos días' : hour < 21 ? 'Buenas tardes' : 'Buenas noches';
  const dateLabel = new Date().toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'short' });
  const lvFrom = xpForLevel(level), lvTo = xpForLevel(level + 1);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: color.bg }} edges={['top']}>
      <ScrollView contentContainerStyle={{ paddingHorizontal: size.margin, paddingTop: space(2), paddingBottom: tabInset }} showsVerticalScrollIndicator={false}>
        <Animated.View entering={enter(0)} style={s.head}>
          <Text style={s.logo}>f<Text style={{ color: color.accent }}>0</Text></Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: space(1) }}>
            <Text style={s.date}>{dateLabel}</Text>
            <Tap accessibilityRole="button" accessibilityLabel="Silencio: dejar el teléfono" onPress={() => router.push('/silencio')} style={s.moon}><Icon name="moon" size={20} tint={color.text2} /></Tap>
          </View>
        </Animated.View>

        <Animated.View entering={enter(1)} style={{ marginTop: space(4) }}>
          <Text style={s.greet}>{hello}{state.profile.name ? `, ${state.profile.name}` : ''}</Text>
        </Animated.View>

        <Animated.View entering={enter(2)}>
          <Tap haptic={false} accessibilityRole="button" accessibilityLabel={`NÚCLEO, ${NUCLEO_STATES[stage].name}. Abrir`} onPress={() => router.push('/nucleo')} style={s.hero}>
            <Nucleo stage={stage} pulse={pulse} size={160} />
          </Tap>
        </Animated.View>

        <View style={s.lv}>
          <Text style={s.lvMain}>Fase {stageIndex(days) + 1} · {STAGES[stageIndex(days)].name}</Text>
          <Text style={s.lvSub}>Nivel {level}</Text>
        </View>
        <View style={{ marginTop: space(2) }}><ProgressBar value={levelProgress(xp)} width="100%" /></View>
        <Text style={s.xpText}>{xp - lvFrom} / {lvTo - lvFrom} XP</Text>

        <View style={s.metrics}>
          <Metric value={streak} label="de racha" accent />
          <Metric value={days} label={days === 1 ? 'día cumplido' : 'días cumplidos'} />
          <Metric value={`${done.length}/${missions.length}`} label="misiones" />
        </View>

        {reviewDue ? (
          <View style={s.pending}>
            <Text style={s.weekCard}>Primera semana completada.</Text>
            <Text style={s.pendingText}>¿Cómo seguimos?</Text>
            <View style={{ flexDirection: 'row', gap: space(2), marginTop: space(3) }}>
              <Tap accessibilityRole="button" onPress={() => dispatch({ type: 'reviewWeek', keepPace: false })} style={s.pendingBtn}><Text style={s.choiceText}>Un poco más</Text></Tap>
              <Tap accessibilityRole="button" onPress={() => dispatch({ type: 'reviewWeek', keepPace: true })} style={s.pendingBtn}><Text style={s.choiceText}>Mismo ritmo</Text></Tap>
            </View>
          </View>
        ) : week && !state.weekReviewed ? <Text style={s.weekTag}>Primera semana · día {week.rampDay} de 7</Text> : null}

        <View style={s.ms}>
          {missions.map((m, i) => {
            const isDone = done.includes(m.id);
            return (
              <Animated.View key={m.id} entering={enter(i + 3)} style={s.mission}>
                <Tap accessibilityRole="button" accessibilityLabel={`${m.title}. ${m.minutes} minutos, ${m.xp} XP. Ver detalle`}
                  onPress={() => router.push({ pathname: '/mision', params: { id: m.id } })} haptic={false} style={s.missionMain}>
                  <View style={s.cat}><Icon name={m.category} size={18} tint={isDone ? color.text2 : color.text} /></View>
                  <View style={{ flex: 1 }}>
                    <Text style={[s.mTitle, isDone && { color: color.text2, textDecorationLine: 'line-through' }]} numberOfLines={1}>{m.title}</Text>
                    <Text style={s.meta}>{m.minutes} min · +{m.xp} XP{plans[m.id] && !isDone ? ` · ${plans[m.id]}` : ''}</Text>
                  </View>
                </Tap>
                <View>
                  {burst === m.id && <XpBurst amount={m.xp} />}
                  <TapCheck done={isDone} label={`Marcar como hecha: ${m.title}`} onConfirm={() => complete(m.id, m.xp)} />
                </View>
              </Animated.View>
            );
          })}
        </View>
        {undo && (
          <Animated.View entering={FadeIn.duration(200)} exiting={FadeOut.duration(200)} style={s.undo}>
            <Text style={s.undoText}>Misión hecha.</Text>
            <Tap haptic={false} accessibilityRole="button" onPress={() => { dispatch({ type: 'undoMission', id: undo, day: today }); setUndo(null); }} hitSlop={10}>
              <Text style={s.undoBtn}>Deshacer</Text>
            </Tap>
          </Animated.View>
        )}

        <Tap accessibilityRole="button" onPress={() => router.push('/registro')} style={s.logRow}>
          <Text style={s.logText}>Registro de hoy</Text>
          <Text style={s.logState}>{pendingLogs === 0 ? 'Completo' : pendingLogs === 1 ? '1 pendiente' : `${pendingLogs} pendientes`}</Text>
          <Icon name="chev" size={16} tint={color.line} />
        </Tap>

        {pending && (
          <View style={s.pending}>
            <Text style={s.pendingText}>Antes hiciste «{pending.alt}». ¿Te sirvió?</Text>
            <View style={{ flexDirection: 'row', gap: space(2), marginTop: space(2) }}>
              {[1, 2, 3, 4, 5].map((n) => (
                <Tap key={n} accessibilityLabel={`${n} de 5`} onPress={() => dispatch({ type: 'rateUrge', at: pending.at, helped: n })} style={s.pendingBtn}>
                  <Text style={{ color: color.text, fontFamily: font.display, fontSize: 16 }}>{n}</Text>
                </Tap>
              ))}
            </View>
          </View>
        )}

      </ScrollView>

      <Tap accessibilityRole="button" accessibilityLabel="Tengo un impulso" onPress={() => router.push('/impulso')} style={[s.urgeDock, { bottom: tabBottom + size.tabBar + 12 }]}>
        <View style={s.urgeDot} />
        <Text style={s.urgeText}>Tengo un impulso</Text>
      </Tap>

      {earned && !morning && !open && (
        <Toast days={earned} title="Insignia desbloqueada" body={`${earned} ${earned === 1 ? 'día' : 'días'} cumpliendo`}
          onPress={() => setOpen(true)} onDone={() => dispatch({ type: 'seeMilestone', n: earned })} />
      )}
      {earned && open && <Milestone day={earned} onClose={() => { setOpen(false); dispatch({ type: 'seeMilestone', n: earned }); if (earned >= 7 && state.plan === 'free' && !state.paywallSeen.milestone) { dispatch({ type: 'seePaywall', kind: 'milestone' }); router.push('/paywall?reason=milestone'); } }} />}
      {morning && (
        <Animated.View entering={FadeIn.duration(500)} exiting={FadeOut.duration(400)} style={s.morning}>
          <Text style={s.morningLabel}>{hello}{state.profile.name ? `, ${state.profile.name}` : ''}</Text>
          <Typewriter text={phrase} style={s.morningText} delay={400} speed={40} />
          <View style={{ alignSelf: 'stretch', marginTop: space(12) }}>
            <Button label="Empezar el día" onPress={() => dispatch({ type: 'seePhrase', day: today })} />
            <Button variant="ghost" label="Tengo un impulso" onPress={() => router.push('/impulso')} style={{ marginTop: space(2) }} />
          </View>
        </Animated.View>
      )}
    </SafeAreaView>
  );
}

function Metric({ value, label, accent }: { value: string | number; label: string; accent?: boolean }) {
  return (
    <View style={{ flex: 1 }}>
      <Text style={[s.mVal, accent && { color: color.accent }]}>{value}</Text>
      <Text style={s.mLabel}>{label}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  head: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  logo: { fontFamily: font.display, fontSize: 24, letterSpacing: -1.2, color: color.text },
  date: { fontFamily: font.body, fontSize: 13, color: color.text2 },
  greet: { fontFamily: font.display, fontSize: 24, letterSpacing: -0.7, color: color.text },
  weekTag: { fontFamily: font.bodyMedium, fontSize: 13, color: color.accent, marginBottom: space(2) },
  weekCard: { fontFamily: font.display, fontSize: 18, letterSpacing: -0.4, color: color.text, marginBottom: space(1) },
  choiceText: { fontFamily: font.displayMedium, fontSize: 15, color: color.text },
  hero: { alignItems: 'center', marginVertical: space(2) },
  lv: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginTop: space(2) },
  lvMain: { fontFamily: font.displayMedium, fontSize: 15, color: color.text },
  lvSub: { fontFamily: font.displayMedium, fontSize: 14, color: color.text2 },
  xpText: { fontFamily: font.body, fontSize: 12, color: color.text2, marginTop: space(1) },
  metrics: { flexDirection: 'row', marginTop: space(5), marginBottom: space(4) },
  mVal: { fontFamily: font.display, fontSize: 26, letterSpacing: -0.8, color: color.text },
  mLabel: { fontFamily: font.body, fontSize: 12, color: color.text2 },
  ms: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: color.line },
  mission: { flexDirection: 'row', alignItems: 'center', minHeight: size.row + 8, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: color.line },
  missionMain: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: space(3), minHeight: size.row + 8 },
  cat: { width: 36, height: 36, borderRadius: 18, backgroundColor: color.surface, alignItems: 'center', justifyContent: 'center' },
  mTitle: { fontFamily: font.bodyMedium, fontSize: 16, color: color.text },
  meta: { fontFamily: font.body, fontSize: 12, color: color.text2, marginTop: 1 },
  undo: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: space(2) },
  undoText: { fontFamily: font.body, fontSize: 13, color: color.text2 },
  undoBtn: { fontFamily: font.bodyMedium, fontSize: 13, color: color.accent },
  logRow: { flexDirection: 'row', alignItems: 'center', gap: space(3), minHeight: size.row, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: color.line },
  logText: { flex: 1, fontFamily: font.bodyMedium, fontSize: 16, color: color.text },
  logState: { fontFamily: font.body, fontSize: 14, color: color.text2 },
  pending: { marginTop: space(4), padding: space(4), borderRadius: 16, borderWidth: 1, borderColor: color.line },
  pendingText: { fontFamily: font.body, fontSize: 14, color: color.text2 },
  pendingBtn: { flex: 1, minHeight: 44, borderRadius: 10, borderWidth: 1, borderColor: color.line, alignItems: 'center', justifyContent: 'center' },
  moon: { width: size.touch, height: size.touch, alignItems: 'center', justifyContent: 'center', marginRight: -12 },
  urgeDock: { position: 'absolute', left: size.margin, height: size.touch + 4, paddingHorizontal: space(4), borderRadius: 24, borderWidth: 1, borderColor: color.accent, backgroundColor: color.bg, flexDirection: 'row', alignItems: 'center', gap: space(2) },
  urgeDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: color.accent },
  urgeText: { fontFamily: font.bodyMedium, fontSize: 14, color: color.accent },
  morning: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: color.bg, padding: space(8), justifyContent: 'center', alignItems: 'center', zIndex: 40 },
  morningLabel: { fontFamily: font.displayMedium, fontSize: 14, color: color.accent, textAlign: 'center', marginBottom: space(6) },
  morningText: { fontFamily: font.display, fontSize: 30, lineHeight: 36, letterSpacing: -1, color: color.text, textAlign: 'center' },
});
