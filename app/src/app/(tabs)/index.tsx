import { useEffect, useMemo, useState } from 'react';
import Animated from 'react-native-reanimated';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { localDateKey } from '../../core/dates.ts';
import { NUCLEO_STATES, levelForXp, levelProgress, nucleoStateIndex, totalXp } from '../../core/progress.ts';
import { HABITS } from '../../content/habits.ts';
import { ANCHORS, planReminders } from '../../core/reminders.ts';
import { askPermission, nativeNotifications, syncReminders } from '../../services/notifications.ts';
import { useTodayMissions } from '../../state/useTodayMissions.ts';
import { ProgressBar, XpBurst, enter } from '../../ui/motion.tsx';
import { useStore } from '../../state/store.tsx';
import { Body, Button, Label, Rule } from '../../ui/kit.tsx';
import { Nucleo } from '../../ui/Nucleo.tsx';
import { color, font, space } from '../../ui/theme.ts';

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
  const complete = (id: string, xpAmount: number) => {
    dispatch({ type: 'completeMission', id, xp: xpAmount, day: today });
    setBurst(id);
    setPulse((n) => n + 1);
    setTimeout(() => setBurst((b) => (b === id ? null : b)), 1400);
  };
  const hour = new Date().getHours();
  const hello = hour < 6 ? 'Buenas noches' : hour < 14 ? 'Buenos días' : hour < 21 ? 'Buenas tardes' : 'Buenas noches';
  const canSwap = swapped.length < 1;
  const plans = state.plans[today] ?? {};
  const [openPlan, setOpenPlan] = useState<string | null>(null);
  const logged = state.activeHabits.every((h) => state.logs[h]?.[today]);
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

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: color.bg }} edges={['top']}>
      <ScrollView contentContainerStyle={{ padding: space(6), paddingBottom: space(12) }}>
        <Animated.View entering={enter(0)} style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
          <Text style={s.logo}>fase0<Text style={{ color: color.accent }}>.</Text></Text>
          <Text style={s.hello}>{hello}{state.profile.name ? `, ${state.profile.name}` : ''}</Text>
        </Animated.View>

        <Animated.View entering={enter(1)} style={{ alignItems: 'center', marginTop: space(4) }}>
          <Nucleo stage={stage} pulse={pulse} />
          <Label>{NUCLEO_STATES[stage].name}</Label>
          <Text style={s.big}>Nivel {levelForXp(xp)}</Text>
          <View style={{ marginTop: space(3) }}><ProgressBar value={levelProgress(xp)} /></View>
          <Body dim style={{ fontSize: 13, marginTop: space(2) }}>{xp} XP</Body>
        </Animated.View>

        <Button label="Tengo un impulso" onPress={() => router.push('/impulso')} style={{ marginTop: space(8) }} />

        <Rule />
        <Label>Misiones de hoy</Label>
        {missions.map((m, i) => {
          const isDone = done.includes(m.id);
          return (
            <Animated.View key={m.id} entering={enter(i + 2)} style={s.mission}>
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={[s.mTitle, isDone && { color: color.text2, textDecorationLine: 'line-through' }]}>{m.title}</Text>
                <Body dim style={{ fontSize: 14 }}>{m.detail}</Body>
                <Text style={s.meta}>{m.category} · {m.minutes} min · +{m.xp} XP</Text>
                {!isDone && (plans[m.id] && openPlan !== m.id ? (
                  <Pressable onPress={() => setOpenPlan(m.id)} hitSlop={8}>
                    <Text style={s.plan}>↳ Cuando sea {plans[m.id]}</Text>
                  </Pressable>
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
                  <Pressable onPress={() => setOpenPlan(m.id)} hitSlop={8}>
                    <Text style={s.planAsk}>¿Cuándo la harás?</Text>
                  </Pressable>
                ))}
              </View>
              <View style={{ gap: space(2), alignItems: 'flex-end' }}>
                {burst === m.id && <XpBurst amount={m.xp} />}
                <Pressable accessibilityRole="button" disabled={isDone} onPress={() => complete(m.id, m.xp)}
                  style={[s.check, isDone && { backgroundColor: color.accent, borderColor: color.accent }]}>
                  <Text style={{ color: isDone ? color.onAccent : color.text, fontFamily: font.bodyMedium }}>{isDone ? '✓' : 'Hecho'}</Text>
                </Pressable>
                {!isDone && canSwap && (
                  <Pressable onPress={() => dispatch({ type: 'swapMission', id: m.id, day: today })}>
                    <Text style={s.swap}>Cambiar</Text>
                  </Pressable>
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
          return (
            <View key={id} style={{ marginTop: space(4) }}>
              <Body>{h.question}</Body>
              <View style={{ flexDirection: 'row', gap: space(2), marginTop: space(2) }}>
                {(['no', 'yes'] as const).map((val) => (
                  <Pressable key={val} onPress={() => dispatch({ type: 'log', habitId: id, day: today, value: val })}
                    style={[s.choice, v === val && { borderColor: color.accent }]}>
                    <Text style={[s.choiceText, v === val && { color: color.accent }]}>{val === 'no' ? 'No' : 'Sí'}</Text>
                  </Pressable>
                ))}
              </View>
              {v === 'yes' && (
                <Animated.View entering={enter(0)}>
                  <Body dim style={{ fontSize: 14, marginTop: space(2) }}>
                    Un tropiezo no borra tu XP ni tus días acumulados. Lo que cuenta es lo que decidas ahora: elige cuándo harás tu próxima misión.
                  </Body>
                </Animated.View>
              )}
            </View>
          );
        })}

        <Rule />
        <Label>Cierre del día</Label>
        <View style={{ flexDirection: 'row', marginTop: space(3) }}>
          <View style={{ flex: 1 }}><Text style={s.stat}>{done.length}/3</Text><Text style={s.meta}>Misiones</Text></View>
          <View style={{ flex: 1 }}><Text style={s.stat}>{Object.keys(plans).length}</Text><Text style={s.meta}>Con momento decidido</Text></View>
          <View style={{ flex: 1 }}><Text style={[s.stat, { color: logged ? color.accent : color.text2 }]}>{logged ? 'Hecho' : 'Pendiente'}</Text><Text style={s.meta}>Registro</Text></View>
        </View>
        <Body dim style={{ fontSize: 14, marginTop: space(3) }}>
          {done.length === 3 ? 'Día completo. Ahora, descansa sin culpa.'
            : Object.keys(plans).length === 0 ? 'Decidir cuándo harás cada misión hace más probable que ocurra.'
            : 'Cuando llegue el momento que elegiste, haz la misión antes de pensarlo dos veces.'}
        </Body>

        <Rule />
        <Label>Avisos de hoy</Label>
        {!state.reminders.enabled ? (
          <View style={{ marginTop: space(3) }}>
            <Body dim>Te avisamos en el momento que decidas para cada misión y por la noche para el registro. Máximo 3 al día, sin sonido y sin nombrar tus hábitos.</Body>
            <Button variant="ghost" label="Activar avisos" onPress={enableReminders} style={{ marginTop: space(3) }} />
          </View>
        ) : reminders.length === 0 ? (
          <Body dim style={{ marginTop: space(3) }}>Nada pendiente. Elige "¿Cuándo la harás?" en una misión para programar su aviso.</Body>
        ) : (
          reminders.map((r, i) => (
            <Animated.View key={r.id} entering={enter(i)} style={s.reminder}>
              <Text style={s.time}>{r.time}</Text>
              <View style={{ flex: 1 }}>
                <Text style={s.rTitle}>{r.title}</Text>
                <Body dim style={{ fontSize: 13 }}>{r.body}</Body>
              </View>
            </Animated.View>
          ))
        )}
        {state.reminders.enabled && !nativeNotifications && (
          <Body dim style={{ fontSize: 12, marginTop: space(3) }}>Vista previa: aquí ves lo que se programaría. En la app instalada llegarán como notificación.</Body>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  plan: { fontFamily: font.bodyMedium, fontSize: 13, color: color.accent, marginTop: space(2) },
  planAsk: { fontFamily: font.body, fontSize: 13, color: color.text2, textDecorationLine: 'underline', marginTop: space(2) },
  anchors: { flexDirection: 'row', flexWrap: 'wrap', gap: space(2), marginTop: space(2) },
  anchor: { minHeight: 36, paddingHorizontal: space(3), borderRadius: 18, borderWidth: 1, borderColor: color.line, justifyContent: 'center' },
  anchorText: { fontFamily: font.body, fontSize: 13, color: color.text },
  stat: { fontFamily: font.display, fontSize: 22, color: color.text, letterSpacing: -0.5 },
  reminder: { flexDirection: 'row', gap: space(4), paddingVertical: space(3), borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: color.line },
  time: { fontFamily: font.display, fontSize: 18, color: color.accent, width: 56 },
  rTitle: { fontFamily: font.bodyMedium, fontSize: 15, color: color.text },
  logo: { fontFamily: font.display, fontSize: 22, letterSpacing: -1, color: color.text },
  big: { fontFamily: font.display, fontSize: 40, letterSpacing: -1.5, color: color.text, marginTop: space(1) },
  hello: { fontFamily: font.body, fontSize: 14, color: color.text2 },
  mission: { flexDirection: 'row', gap: space(4), paddingVertical: space(4), borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: color.line },
  mTitle: { fontFamily: font.display, fontSize: 18, color: color.text, letterSpacing: -0.3 },
  meta: { fontFamily: font.displayMedium, fontSize: 11, color: color.text2, textTransform: 'uppercase', letterSpacing: 1, marginTop: space(1) },
  check: { minHeight: 44, minWidth: 72, borderRadius: 10, borderWidth: 1, borderColor: color.line, alignItems: 'center', justifyContent: 'center', paddingHorizontal: space(3) },
  swap: { fontFamily: font.body, fontSize: 13, color: color.text2, textDecorationLine: 'underline', padding: space(1) },
  choice: { flex: 1, minHeight: 48, borderRadius: 10, borderWidth: 1, borderColor: color.line, alignItems: 'center', justifyContent: 'center' },
  choiceText: { fontFamily: font.bodyMedium, fontSize: 16, color: color.text },
});
