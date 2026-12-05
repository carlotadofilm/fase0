import { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import Animated from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { localDateKey } from '../../core/dates.ts';
import { nextMilestone, previousMilestone } from '../../core/milestones.ts';
import { NUCLEO_STATES, levelForXp, nucleoStateIndex, totalXp } from '../../core/progress.ts';
import { ANCHORS, planReminders } from '../../core/reminders.ts';
import { fulfilledDays } from '../../core/streaks.ts';
import { HABITS } from '../../content/habits.ts';
import { askPermission, nativeNotifications, syncReminders } from '../../services/notifications.ts';
import { useStore } from '../../state/store.tsx';
import { useTodayMissions } from '../../state/useTodayMissions.ts';
import { Big, Body, Button, Label, Rule } from '../../ui/kit.tsx';
import { Milestone } from '../../ui/Milestone.tsx';
import { ProgressBar, XpBurst, enter } from '../../ui/motion.tsx';
import { Nucleo } from '../../ui/Nucleo.tsx';
import { TAB_SPACE, color, font, space } from '../../ui/theme.ts';

export default function Hoy() {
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
  const celebrate = prev > state.milestoneSeen && prev > 0 ? prev : null;
  const canSwap = swapped.length < 1;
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
    <SafeAreaView style={{ flex: 1, backgroundColor: color.bg }} edges={['top']}>
      <ScrollView contentContainerStyle={{ padding: space(6), paddingBottom: TAB_SPACE }}>
        <Animated.View entering={enter(0)} style={s.head}>
          <Text style={s.logo}>fase0<Text style={{ color: color.accent }}>.</Text></Text>
          <Text style={s.hello}>{hello}{state.profile.name ? `, ${state.profile.name}` : ''}</Text>
        </Animated.View>

        {/* Contador de días cumplidos: el centro de la pantalla */}
        <Animated.View entering={enter(1)} style={s.hero}>
          <Nucleo stage={stage} pulse={pulse} size={150} />
          <Label>Días cumpliendo</Label>
          <Text style={s.days} accessibilityLabel={`${days} días cumplidos`}>{days}</Text>
          <View style={{ marginTop: space(2) }}><ProgressBar value={(days - prev) / Math.max(1, next - prev)} width={180} /></View>
          <Body dim style={{ fontSize: 14, marginTop: space(2) }}>Próximo hito: día {next}</Body>
          <Text style={s.level}>Nivel {levelForXp(xp)} · {NUCLEO_STATES[stage].name} · {xp} XP</Text>
        </Animated.View>

        <Button label="Tengo un impulso" onPress={() => router.push('/impulso')} style={{ marginTop: space(8) }} />

        <Rule />
        <Label>Misiones de hoy</Label>
        {missions.map((m, i) => {
          const isDone = done.includes(m.id);
          return (
            <Animated.View key={m.id} entering={enter(i + 2)} style={s.mission}>
              <Text style={s.mNum}>0{i + 1}</Text>
              <View style={{ alignSelf: 'stretch', gap: 2, alignItems: 'center' }}>
                <Text style={[s.mTitle, isDone && { color: color.text2, textDecorationLine: 'line-through' }]}>{m.title}</Text>
                <Body dim style={{ fontSize: 14 }}>{m.detail}</Body>
                <Text style={s.meta}>{m.category} · {m.minutes} min · +{m.xp} XP</Text>
                {!isDone && (plans[m.id] && openPlan !== m.id ? (
                  <Pressable onPress={() => setOpenPlan(m.id)} hitSlop={8}><Text style={s.plan}>↳ Cuando sea {plans[m.id]}</Text></Pressable>
                ) : openPlan === m.id ? (
                  <Animated.View entering={enter(0)} style={s.anchors}>
                    {ANCHORS.map((a) => (
                      <Pressable key={a.id} onPress={() => { dispatch({ type: 'planMission', id: m.id, day: today, anchor: a.id }); setOpenPlan(null); }}
                        style={[s.anchor, plans[m.id] === a.id && { borderColor: color.accent }]}>
                        <Text style={[s.anchorText, plans[m.id] === a.id && { color: color.accent }]}>{a.id}</Text>
                      </Pressable>
                    ))}
                  </Animated.View>
                ) : (
                  <Pressable onPress={() => setOpenPlan(m.id)} hitSlop={8}><Text style={s.planAsk}>¿Cuándo la harás?</Text></Pressable>
                ))}
              </View>
              <View style={{ gap: space(2), alignItems: 'center', marginTop: space(3) }}>
                {burst === m.id && <XpBurst amount={m.xp} />}
                <Pressable accessibilityRole="button" disabled={isDone} onPress={() => complete(m.id, m.xp)}
                  style={[s.check, isDone && { backgroundColor: color.accent, borderColor: color.accent }]}>
                  <Text style={{ color: isDone ? color.onAccent : color.text, fontFamily: font.display }}>{isDone ? '✓' : 'Hecho'}</Text>
                </Pressable>
                {!isDone && canSwap && (
                  <Pressable onPress={() => dispatch({ type: 'swapMission', id: m.id, day: today })}><Text style={s.swap}>Cambiar</Text></Pressable>
                )}
              </View>
            </Animated.View>
          );
        })}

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
                  <Pressable key={val} onPress={() => dispatch({ type: 'log', habitId: id, day: today, value: val })}
                    style={[s.choice, v === val && { borderColor: val === 'no' ? color.accent : color.text2, backgroundColor: val === 'no' ? 'rgba(209,250,101,0.08)' : 'transparent' }]}>
                    <Text style={[s.choiceText, v === val && { color: val === 'no' ? color.accent : color.text }]}>{val === 'no' ? 'No' : 'Sí'}</Text>
                  </Pressable>
                ))}
              </View>
              {v === 'yes' && (
                <Animated.View entering={enter(0)}>
                  <Text style={s.counterLabel}>¿Cuántas veces?</Text>
                  <View style={s.counter}>
                    <Pressable accessibilityLabel="Una menos" onPress={() => dispatch({ type: 'count', habitId: id, day: today, n: n - 1 })} style={s.step}><Text style={s.stepText}>−</Text></Pressable>
                    <Text style={s.count}>{n}</Text>
                    <Pressable accessibilityLabel="Una más" onPress={() => dispatch({ type: 'count', habitId: id, day: today, n: n + 1 })} style={s.step}><Text style={s.stepText}>+</Text></Pressable>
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
            <Body dim>Te avisamos en el momento que elijas para cada misión y por la noche para el registro. Máximo 3 al día, sin sonido y sin nombrar tus hábitos.</Body>
            <Button variant="ghost" label="Activar avisos" onPress={enableReminders} style={{ marginTop: space(3) }} />
          </View>
        ) : reminders.length === 0 ? (
          <Body dim style={{ marginTop: space(3) }}>Nada pendiente. Elige "¿Cuándo la harás?" en una misión para programar su aviso.</Body>
        ) : reminders.map((r, i) => (
          <Animated.View key={r.id} entering={enter(i)} style={s.reminder}>
            <Text style={s.time}>{r.time}</Text>
            <View style={{ alignSelf: 'stretch' }}>
              <Text style={s.rTitle}>{r.title}</Text>
              <Body dim style={{ fontSize: 13 }}>{r.body}</Body>
            </View>
          </Animated.View>
        ))}
        {state.reminders.enabled && !nativeNotifications && (
          <Body dim style={{ fontSize: 12, marginTop: space(3) }}>Vista previa: aquí ves lo que se programaría. En la app instalada llegarán como notificación.</Body>
        )}
      </ScrollView>

      {celebrate && <Milestone day={celebrate} onClose={() => dispatch({ type: 'seeMilestone', n: celebrate })} />}
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  head: { alignItems: 'center', gap: space(1) },
  logo: { textAlign: 'center', fontFamily: font.display, fontSize: 24, letterSpacing: -1, color: color.text },
  hello: { textAlign: 'center', fontFamily: font.body, fontSize: 14, color: color.text2 },
  hero: { marginTop: space(6), alignItems: 'center' },
  days: { textAlign: 'center', fontFamily: font.display, fontSize: 112, lineHeight: 116, letterSpacing: -6, color: color.text, marginTop: space(1) },
  level: { textAlign: 'center', fontFamily: font.displayMedium, fontSize: 12, letterSpacing: 1, textTransform: 'uppercase', color: color.text2, marginTop: space(4) },
  mission: { alignItems: 'center', gap: space(1), paddingVertical: space(5), borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: color.line },
  mNum: { textAlign: 'center', fontFamily: font.display, fontSize: 14, color: color.accent },
  mTitle: { textAlign: 'center', fontFamily: font.display, fontSize: 21, color: color.text, letterSpacing: -0.5 },
  meta: { textAlign: 'center', fontFamily: font.displayMedium, fontSize: 11, color: color.text2, textTransform: 'uppercase', letterSpacing: 1, marginTop: space(1) },
  check: { minHeight: 44, minWidth: 76, borderRadius: 12, borderWidth: 1, borderColor: color.line, alignItems: 'center', justifyContent: 'center', paddingHorizontal: space(3) },
  swap: { fontFamily: font.body, fontSize: 13, color: color.text2, textDecorationLine: 'underline', padding: space(1) },
  plan: { textAlign: 'center', fontFamily: font.bodyMedium, fontSize: 13, color: color.accent, marginTop: space(2) },
  planAsk: { textAlign: 'center', fontFamily: font.body, fontSize: 13, color: color.text2, textDecorationLine: 'underline', marginTop: space(2) },
  anchors: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: space(2), marginTop: space(2) },
  anchor: { minHeight: 36, paddingHorizontal: space(3), borderRadius: 18, borderWidth: 1, borderColor: color.line, justifyContent: 'center' },
  anchorText: { fontFamily: font.body, fontSize: 13, color: color.text },
  choice: { flex: 1, minHeight: 54, borderRadius: 14, borderWidth: 1, borderColor: color.line, alignItems: 'center', justifyContent: 'center' },
  choiceText: { fontFamily: font.display, fontSize: 18, color: color.text },
  counter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space(3), marginVertical: space(3) },
  counterLabel: { textAlign: 'center', marginTop: space(4), fontFamily: font.bodyMedium, fontSize: 15, color: color.text },
  step: { width: 44, height: 44, borderRadius: 22, borderWidth: 1, borderColor: color.line, alignItems: 'center', justifyContent: 'center' },
  stepText: { fontFamily: font.display, fontSize: 22, color: color.text },
  count: { fontFamily: font.display, fontSize: 26, color: color.text, minWidth: 28, textAlign: 'center' },
  reminder: { alignItems: 'center', gap: space(1), paddingVertical: space(3), borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: color.line },
  time: { textAlign: 'center', fontFamily: font.display, fontSize: 18, color: color.accent },
  rTitle: { textAlign: 'center', fontFamily: font.bodyMedium, fontSize: 15, color: color.text },
});
