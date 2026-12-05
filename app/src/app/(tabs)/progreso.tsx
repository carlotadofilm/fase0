import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { localDateKey } from '../../core/dates.ts';
import { accumulatedDays, currentStreak, unknownDays } from '../../core/streaks.ts';
import { NUCLEO_STATES, nucleoStateIndex, totalXp } from '../../core/progress.ts';
import { HABITS } from '../../content/habits.ts';
import { useStore } from '../../state/store.tsx';
import { Body, Label, Rule, Title } from '../../ui/kit.tsx';
import { color, font, space } from '../../ui/theme.ts';

function Stat({ value, label }: { value: number | string; label: string }) {
  return (
    <View style={{ flex: 1 }}>
      <Text style={s.value}>{value}</Text>
      <Text style={s.label}>{label}</Text>
    </View>
  );
}

export default function Progreso() {
  const { state } = useStore();
  const today = localDateKey(new Date());
  const xp = totalXp(state.xp);
  const stage = nucleoStateIndex(xp);
  const missionsDone = Object.values(state.done).reduce((n, a) => n + a.length, 0);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: color.bg }} edges={['top']}>
      <ScrollView contentContainerStyle={{ padding: space(6) }}>
        <Label>Progreso</Label>
        <Title style={{ marginTop: space(2) }}>{NUCLEO_STATES[stage].name}</Title>
        <Body dim>{stage < 7 ? `${NUCLEO_STATES[stage + 1].minXp - xp} XP para ${NUCLEO_STATES[stage + 1].name}` : 'Último estado del NÚCLEO'}</Body>
        <View style={{ flexDirection: 'row', marginTop: space(6) }}>
          <Stat value={xp} label="XP total" />
          <Stat value={missionsDone} label="Misiones" />
          <Stat value={state.urges.length} label="Impulsos atendidos" />
        </View>
        {state.activeHabits.map((id) => {
          const h = HABITS.find((x) => x.id === id)!;
          const log = state.logs[id] ?? {};
          const start = state.habitStart[id] ?? today;
          return (
            <View key={id}>
              <Rule />
              <Text style={s.habit}>{h.name}</Text>
              <View style={{ flexDirection: 'row', marginTop: space(3) }}>
                <Stat value={currentStreak(log, today, start)} label="Racha" />
                <Stat value={accumulatedDays(log)} label="Días acumulados" />
                <Stat value={unknownDays(log, today, start)} label="Sin registro" />
              </View>
            </View>
          );
        })}
        <Body dim style={{ fontSize: 13, marginTop: space(6) }}>Los días sin registro no cuentan como cumplidos.</Body>
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  value: { fontFamily: font.display, fontSize: 32, letterSpacing: -1, color: color.text },
  label: { fontFamily: font.displayMedium, fontSize: 11, letterSpacing: 1, textTransform: 'uppercase', color: color.text2, marginTop: 2 },
  habit: { fontFamily: font.display, fontSize: 20, color: color.text },
});
