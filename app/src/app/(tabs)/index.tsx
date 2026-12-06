import { useEffect, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { localDateKey } from '../../core/dates.ts';
import { nextMilestone, previousMilestone, stageIndex } from '../../core/milestones.ts';
import { NUCLEO_STATES, levelForXp, levelProgress, nucleoStateIndex, totalXp } from '../../core/progress.ts';
import { ANCHORS, planReminders } from '../../core/reminders.ts';
import { fulfilledDays } from '../../core/streaks.ts';
import { HABITS } from '../../content/habits.ts';
import { phraseFor } from '../../content/phrases.ts';
import { askPermission, nativeNotifications, syncReminders } from '../../services/notifications.ts';
import { useStore } from '../../state/store.tsx';
import { useTodayMissions } from '../../state/useTodayMissions.ts';
import { AlignContext, Big, Body, Button, Label, Quote, Rule, Title } from '../../ui/kit.tsx';
import { Milestone } from '../../ui/Milestone.tsx';
import { HoldCheck, ProgressBar, Tap, XpBurst, enter } from '../../ui/motion.tsx';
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
  const done = state.done[today] ?? [];
  const swapped = state.swapped[today] ?? [];
  const missions = useTodayMissions(today, state.activeHabits, state.profile, swapped);
  const [burst, setBurst] = useState<string | null>(null);
  const [pulse, setPulse] = useState(0);
  const [openPlan, setOpenPlan] = useState<string | null>(null);
  const plans = state.plans[today] ?? {};
  const logged = state.activeHabits.every((h) => state.logs[h]?.[today]);
  const days = fulfilledDays(state.logs, state.activeHabits);
  const prev = previousMilestone(days);
  const next = nextMilestone(days);
  const earned = prev > state.milestoneSeen && prev > 0 ? prev : null;
  const [open, setOpen] = useState(false);
  const [openDetail, setOpenDetail] = useState<string | null>(null);
  const phrase = phraseFor(today);
  const morning = state.phraseSeen !== today;
  const canSwap = swapped.length < 3;
  const pending = [...state.urges].reverse().find((u) => u.alt && u.helped === undefined);
  const urgesToday = state.urges.filter((u) => localDateKey(new Date(u.at)) === today).length;

  const complete = (id: string, amount: number) => {
    dispatch({ type: 'completeMission', id, xp: amount, day: today });
    setBurst(id);
    setPulse((n) => n + 1);
    setTimeout(() => setBurst((b) => (b === id ? null : b)), 1400);
  };

  const nowHM = `${String(new Date().getHours()).padStart(2, '0')}:${String(new Date().getMinutes()).padStart(2, '0')}`;
  const reminders = useMemo(
    () => planReminders(today, plans, Object.fromEntries(missions.map((m) => [m.id, m.title])), done, logged, state.reminders, nowHM),
    [today, plans, missions, done, logged, state.reminders],
  );
  useEffect(() => { syncReminders(today, reminders).catch(() => {}); }, [reminders]);
  const enableReminders = async () => {
    const ok = nativeNotifications ? await askPermission() : true;
    if (ok) dispatch({ type: 'setReminders', patch: { enabled: true } });
  };
  const hour = new Date().getHours();
  const hello = hour < 6 ? 'Buenas noches' : hour < 14 ? 'Buenos días' : hour < 21 ? 'Buenas tardes' : 'Buenas noches';

  return (
    <AlignContext.Provider value="left">
    <SafeAreaView style={{ flex: 1, backgroundColor: color.bg }} edges={['top']}>
      <ScrollView contentContainerStyle={{ padding: space(6), paddingBottom: tabInset }}>
        {/* Cabecera y NÚCLEO, como en la web */}
        <Animated.View entering={enter(0)} style={s.head}>
          <Text style={s.hoy}>Hoy</Text>
          <Text style={s.hello}>{days === 0 ? 'Primer día' : `Día ${days}`} · Fase {stageIndex(days) + 1}</Text>
        </Animated.View>
        <Animated.View entering={enter(1)}>
          <Text style={s.greet}>{hello}{state.profile.name ? `, ${state.profile.name}` : ''}</Text>
          <Text style={s.phrase}>{phrase}</Text>
        </Animated.View>
        <Animated.View entering={enter(1)} style={s.hero}>
          <Nucleo stage={stage} pulse={pulse} size={190} />
        </Animated.View>
        <View style={s.lv}>
          <Text style={s.lvText}>NÚCLEO · <Text style={s.lvB}>{NUCLEO_STATES[stage].name}</Text></Text>
          <Text style={s.lvText}>Nivel {levelForXp(xp)} · <Text style={s.lvB}>{xp} XP</Text></Text>
        </View>
        <View style={{ marginTop: space(2), marginBottom: space(1) }}><ProgressBar value={levelProgress(xp)} width="100%" /></View>
        <Text style={s.next}>Próximo hito: día {next}</Text>

        <Text style={s.hold}>Mantén pulsado el círculo para confirmar que la has hecho.</Text>
        <View style={s.ms}>
          {missions.map((m, i) => {
            const isDone = done.includes(m.id);
            return (
              <Animated.View key={m.id} entering={enter(i + 2)} style={s.mission}>
                <HoldCheck done={isDone} label={`Marcar hecha: ${m.title}`} onConfirm={() => complete(m.id, m.xp)} />
                <View style={{ flex: 1, gap: 2 }}>
                  <Tap onPress={() => setOpenDetail((d) => (d === m.id ? null : m.id))} hitSlop={6}><Text style={[s.mTitle, isDone && { color: color.text2, textDecorationLine: 'line-through' }]}>{m.title}</Text></Tap>
                  {!isDone && openDetail === m.id && <Body dim style={{ fontSize: 14 }}>{m.detail}</Body>}
                  <Text style={s.meta}>{m.category} · {m.minutes} min</Text>
                  {!isDone && (plans[m.id] && openPlan !== m.id ? (
                    <Tap onPress={() => setOpenPlan(m.id)} hitSlop={8}><Text style={s.plan}>↳ Cuando sea {plans[m.id]}</Text></Tap>
                  ) : openPlan === m.id ? (
                    <Animated.View entering={enter(0)} style={s.anchors}>
                      {ANCHORS.map((a) => (
                        <Tap key={a.id} onPress={() => { dispatch({ type: 'planMission', id: m.id, day: today, anchor: a.id }); setOpenPlan(null); }}
                          style={[s.anchor, plans[m.id] === a.id && { borderColor: color.accent }]}>
                          <Text style={[s.anchorText, plans[m.id] === a.id && { color: color.accent }]}>{a.id}</Text>
                        </Tap>
                      ))}
                    </Animated.View>
                  ) : (
                    <Tap onPress={() => setOpenPlan(m.id)} hitSlop={8}><Text style={s.planAsk}>¿Cuándo la harás?</Text></Tap>
                  ))}
                  {!isDone && canSwap && (
                    <Tap onPress={() => dispatch({ type: 'swapMission', id: m.id, day: today })} hitSlop={8}><Text style={s.swap}>Cambiar</Text></Tap>
                  )}
                </View>
                <View>
                  {burst === m.id && <XpBurst amount={m.xp} />}
                  <Text style={s.xp}>+{m.xp}</Text>
                </View>
              </Animated.View>
            );
          })}
        </View>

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
        <Button variant="ghost" label={state.journal[today] ? 'Diario de hoy ✓' : 'Escribir en mi diario'} onPress={() => router.push('/diario')} style={{ marginTop: space(3) }} />

        <Rule />
        <Label>Registro de hoy</Label>
        {state.activeHabits.map((id) => {
          const h = HABITS.find((x) => x.id === id)!;
          const v = state.logs[id]?.[today];
          const n = state.counts[id]?.[today] ?? 1;
          return (
            <View key={id} style={{ marginTop: space(5) }}>
              <Body>{h.question}</Body>
              <View style={{ flexDirection: 'row', gap: space(2), marginTop: space(3) }}>
                {(['no', 'yes'] as const).map((val) => (
                  <Tap key={val} onPress={() => dispatch({ type: 'log', habitId: id, day: today, value: val })}
                    style={[s.choice, v === val && { borderColor: val === 'no' ? color.accent : color.text2, backgroundColor: val === 'no' ? 'rgba(209,250,101,0.08)' : 'transparent' }]}>
                    <Text style={[s.choiceText, v === val && { color: val === 'no' ? color.accent : color.text }]}>{val === 'no' ? 'No' : 'Sí'}</Text>
                  </Tap>
                ))}
              </View>
              {v === 'yes' && (
                <Animated.View entering={enter(0)}>
                  <View style={s.counter}>
                    <Text style={s.counterLabel}>¿Cuántas veces?</Text>
                    <Tap accessibilityLabel="Una menos" onPress={() => dispatch({ type: 'count', habitId: id, day: today, n: n - 1 })} style={s.step}><Text style={s.stepText}>−</Text></Tap>
                    <Text style={s.count}>{n}</Text>
                    <Tap accessibilityLabel="Una más" onPress={() => dispatch({ type: 'count', habitId: id, day: today, n: n + 1 })} style={s.step}><Text style={s.stepText}>+</Text></Tap>
                  </View>
                  <Body dim style={{ fontSize: 14 }}>
                    Un tropiezo no borra tus días cumplidos ni tu XP. Lo que cuenta es lo que decidas ahora: elige cuándo harás tu próxima misión.
                  </Body>
                </Animated.View>
              )}
            </View>
          );
        })}

        <Rule />
        <Label>Cierre del día</Label>
        <View style={{ flexDirection: 'row', marginTop: space(4) }}>
          <Big value={`${done.length}/3`} label="Misiones" accent={done.length === 3} />
          <Big value={urgesToday} label="Impulsos atendidos" />
          <Big value={logged ? '✓' : '—'} label="Registro" accent={logged} />
        </View>
        <Button variant="ghost" label={state.journal[today] ? 'Ver mi diario de hoy' : 'Escribir en mi diario'} onPress={() => router.push('/diario')} style={{ marginTop: space(5) }} />

        <Rule />
        <Label>Avisos de hoy</Label>
        {!state.reminders.enabled ? (
          <View style={{ marginTop: space(3) }}>
            <Body dim>Un aviso discreto por misión. Máximo 3 al día.</Body>
            <Button variant="ghost" label="Activar avisos" onPress={enableReminders} style={{ marginTop: space(3) }} />
          </View>
        ) : reminders.length === 0 ? (
          <Body dim style={{ marginTop: space(3) }}>Nada pendiente.</Body>
        ) : reminders.map((r, i) => (
          <Animated.View key={r.id} entering={enter(i)} style={s.reminder}>
            <Text style={s.time}>{r.time}</Text>
            <View style={{ flex: 1 }}>
              <Text style={s.rTitle}>{r.title}</Text>
              <Body dim style={{ fontSize: 13 }}>{r.body}</Body>
            </View>
          </Animated.View>
        ))}
        {state.reminders.enabled && !nativeNotifications && (
          <Body dim style={{ fontSize: 12, marginTop: space(3) }}>Vista previa.</Body>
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
          </View>
        </Animated.View>
      )}
    </SafeAreaView>
    </AlignContext.Provider>
  );
}

const s = StyleSheet.create({
  head: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  hoy: { fontFamily: font.display, fontSize: 34, letterSpacing: -1.4, color: color.text },
  hello: { fontFamily: font.body, fontSize: 14, color: color.text2 },
  greet: { fontFamily: font.display, fontSize: 20, letterSpacing: -0.5, color: color.text, marginTop: space(3) },
  phrase: { fontFamily: font.body, fontSize: 14, lineHeight: 21, color: color.text2, marginTop: space(1) },
  hero: { marginTop: space(2), marginBottom: space(2), alignItems: 'center' },
  lv: { flexDirection: 'row', justifyContent: 'space-between' },
  lvText: { fontFamily: font.displayMedium, fontSize: 14, color: color.text2 },
  lvB: { color: color.text },
  next: { fontFamily: font.body, fontSize: 12, color: color.text2, marginBottom: space(4) },
  hold: { fontFamily: font.body, fontSize: 12, color: color.text2, marginBottom: space(3) },
  ms: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: color.line },
  mission: { flexDirection: 'row', alignItems: 'flex-start', gap: space(3), paddingVertical: space(4), borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: color.line },
  dot: { width: 26, height: 26, borderRadius: 13, borderWidth: 1.5, borderColor: color.text2, alignItems: 'center', justifyContent: 'center', marginTop: 1 },
  dotOn: { backgroundColor: color.accent, borderColor: color.accent },
  dotTick: { fontFamily: font.display, fontSize: 14, color: color.onAccent },
  xp: { fontFamily: font.body, fontSize: 14, color: color.text2, marginTop: 3 },
  urgeDock: { position: 'absolute', left: space(5), height: size.touch + 4, paddingHorizontal: space(4), borderRadius: 24, borderWidth: 1, borderColor: color.accent, backgroundColor: color.bg, flexDirection: 'row', alignItems: 'center', gap: space(2) },
  urgeDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: color.accent },
  pending: { marginTop: space(5), padding: space(4), borderRadius: 16, borderWidth: 1, borderColor: color.line },
  pendingText: { fontFamily: font.body, fontSize: 14, color: color.text2 },
  pendingBtn: { flex: 1, minHeight: 44, borderRadius: 10, borderWidth: 1, borderColor: color.line, alignItems: 'center', justifyContent: 'center' },
  urgeText: { fontFamily: font.bodyMedium, fontSize: 14, color: color.accent },
  mTitle: { fontFamily: font.display, fontSize: 18, color: color.text, letterSpacing: -0.3 },
  meta: { fontFamily: font.displayMedium, fontSize: 11, color: color.text2, textTransform: 'uppercase', letterSpacing: 1, marginTop: space(1) },
  swap: { fontFamily: font.body, fontSize: 13, color: color.text2, textDecorationLine: 'underline', paddingVertical: space(1) },
  morning: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: color.bg, padding: space(8), justifyContent: 'center', alignItems: 'center', zIndex: 40 },
  morningLabel: { fontFamily: font.displayMedium, fontSize: 13, letterSpacing: 1.6, textTransform: 'uppercase', color: color.accent, textAlign: 'center', marginBottom: space(6) },
  morningText: { fontFamily: font.display, fontSize: 30, lineHeight: 36, letterSpacing: -1, color: color.text, textAlign: 'center' },
  check: { minHeight: 44, minWidth: 76, borderRadius: 12, borderWidth: 1, borderColor: color.line, alignItems: 'center', justifyContent: 'center', paddingHorizontal: space(3) },
  plan: { fontFamily: font.bodyMedium, fontSize: 13, color: color.accent, marginTop: space(2) },
  planAsk: { fontFamily: font.body, fontSize: 13, color: color.text2, textDecorationLine: 'underline', marginTop: space(2) },
  anchors: { flexDirection: 'row', flexWrap: 'wrap', gap: space(2), marginTop: space(2) },
  anchor: { minHeight: 36, paddingHorizontal: space(3), borderRadius: 18, borderWidth: 1, borderColor: color.line, justifyContent: 'center' },
  anchorText: { fontFamily: font.body, fontSize: 13, color: color.text },
  choice: { flex: 1, minHeight: 54, borderRadius: 14, borderWidth: 1, borderColor: color.line, alignItems: 'center', justifyContent: 'center' },
  choiceText: { fontFamily: font.display, fontSize: 18, color: color.text },
  counter: { flexDirection: 'row', alignItems: 'center', gap: space(3), marginVertical: space(3) },
  counterLabel: { flex: 1, fontFamily: font.bodyMedium, fontSize: 15, color: color.text },
  step: { width: 44, height: 44, borderRadius: 22, borderWidth: 1, borderColor: color.line, alignItems: 'center', justifyContent: 'center' },
  stepText: { fontFamily: font.display, fontSize: 22, color: color.text },
  count: { fontFamily: font.display, fontSize: 26, color: color.text, minWidth: 28, textAlign: 'center' },
  reminder: { flexDirection: 'row', gap: space(4), paddingVertical: space(3), borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: color.line },
  time: { fontFamily: font.display, fontSize: 18, color: color.accent, width: 56 },
  rTitle: { fontFamily: font.bodyMedium, fontSize: 15, color: color.text },
});
