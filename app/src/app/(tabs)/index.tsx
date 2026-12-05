import { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { localDateKey } from '../../core/dates.ts';
import { pickDailyMissions } from '../../core/missions.ts';
import { NUCLEO_STATES, levelForXp, levelProgress, nucleoStateIndex, totalXp } from '../../core/progress.ts';
import { HABITS } from '../../content/habits.ts';
import { MISSIONS } from '../../content/missions.ts';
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
  const missions = useMemo(
    () => pickDailyMissions(today, state.activeHabits.join(','), MISSIONS, { exclude: swapped }),
    [today, state.activeHabits, swapped],
  );
  const canSwap = swapped.length < 1;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: color.bg }} edges={['top']}>
      <ScrollView contentContainerStyle={{ padding: space(6), paddingBottom: space(12) }}>
        <Text style={s.logo}>fase0<Text style={{ color: color.accent }}>.</Text></Text>

        <View style={{ alignItems: 'center', marginTop: space(4) }}>
          <Nucleo stage={stage} />
          <Label>{NUCLEO_STATES[stage].name}</Label>
          <Text style={s.big}>Nivel {levelForXp(xp)}</Text>
          <View style={s.bar}><View style={[s.barFill, { width: `${Math.round(levelProgress(xp) * 100)}%` }]} /></View>
          <Body dim style={{ fontSize: 13, marginTop: space(2) }}>{xp} XP</Body>
        </View>

        <Button label="Tengo un impulso" onPress={() => router.push('/impulso')} style={{ marginTop: space(8) }} />

        <Rule />
        <Label>Misiones de hoy</Label>
        {missions.map((m) => {
          const isDone = done.includes(m.id);
          return (
            <View key={m.id} style={s.mission}>
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={[s.mTitle, isDone && { color: color.text2, textDecorationLine: 'line-through' }]}>{m.title}</Text>
                <Body dim style={{ fontSize: 14 }}>{m.detail}</Body>
                <Text style={s.meta}>{m.category} · {m.minutes} min · +{m.xp} XP</Text>
              </View>
              <View style={{ gap: space(2), alignItems: 'flex-end' }}>
                <Pressable accessibilityRole="button" disabled={isDone} onPress={() => dispatch({ type: 'completeMission', id: m.id, xp: m.xp, day: today })}
                  style={[s.check, isDone && { backgroundColor: color.accent, borderColor: color.accent }]}>
                  <Text style={{ color: isDone ? color.onAccent : color.text, fontFamily: font.bodyMedium }}>{isDone ? '✓' : 'Hecho'}</Text>
                </Pressable>
                {!isDone && canSwap && (
                  <Pressable onPress={() => dispatch({ type: 'swapMission', id: m.id, day: today })}>
                    <Text style={s.swap}>Cambiar</Text>
                  </Pressable>
                )}
              </View>
            </View>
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
            </View>
          );
        })}
        <Body dim style={{ fontSize: 13, marginTop: space(4) }}>Un tropiezo no borra tu XP ni tus días acumulados.</Body>
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  logo: { fontFamily: font.display, fontSize: 22, letterSpacing: -1, color: color.text },
  big: { fontFamily: font.display, fontSize: 40, letterSpacing: -1.5, color: color.text, marginTop: space(1) },
  bar: { height: 3, width: 160, backgroundColor: color.line, borderRadius: 2, marginTop: space(3), overflow: 'hidden' },
  barFill: { height: 3, backgroundColor: color.accent },
  mission: { flexDirection: 'row', gap: space(4), paddingVertical: space(4), borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: color.line },
  mTitle: { fontFamily: font.display, fontSize: 18, color: color.text, letterSpacing: -0.3 },
  meta: { fontFamily: font.displayMedium, fontSize: 11, color: color.text2, textTransform: 'uppercase', letterSpacing: 1, marginTop: space(1) },
  check: { minHeight: 44, minWidth: 72, borderRadius: 10, borderWidth: 1, borderColor: color.line, alignItems: 'center', justifyContent: 'center', paddingHorizontal: space(3) },
  swap: { fontFamily: font.body, fontSize: 13, color: color.text2, textDecorationLine: 'underline', padding: space(1) },
  choice: { flex: 1, minHeight: 48, borderRadius: 10, borderWidth: 1, borderColor: color.line, alignItems: 'center', justifyContent: 'center' },
  choiceText: { fontFamily: font.bodyMedium, fontSize: 16, color: color.text },
});
