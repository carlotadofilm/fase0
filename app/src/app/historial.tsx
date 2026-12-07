// Historial: los últimos 60 días, con el estado de cada hábito. Un día sin registro no es éxito ni fallo.
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { addDays, localDateKey } from '../core/dates.ts';
import { amountOn, goalAt, meets, unitOf } from '../core/goals.ts';
import { HABITS } from '../content/habits.ts';
import { useStore } from '../state/store.tsx';
import { Header } from '../ui/kit.tsx';
import { color, font, size, space } from '../ui/theme.ts';

export default function Historial() {
  const { state } = useStore();
  const today = localDateKey(new Date());
  const start = Object.values(state.habitStart).sort()[0] ?? today;
  const days: string[] = [];
  for (let i = 0; i < 60; i++) { const d = addDays(today, -i); if (d < start) break; days.push(d); }
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: color.bg }}>
      <Header title="Historial" />
      <FlatList data={days} keyExtractor={(d) => d} contentContainerStyle={{ paddingHorizontal: size.margin, paddingBottom: space(10) }}
        ListEmptyComponent={<Text style={s.empty}>Todavía no hay días.</Text>}
        renderItem={({ item: d }) => (
          <View style={s.row}>
            <Text style={s.date}>{new Date(d + 'T12:00:00').toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric', month: 'short' })}</Text>
            <View style={{ flex: 1, gap: 2 }}>
              {state.activeHabits.map((h) => {
                const a = amountOn(state.logs, state.counts, state.amounts, h, d);
                const g = goalAt(state.goals[h], d);
                const unit = unitOf(h);
                const name = HABITS.find((x) => x.id === h)!.name;
                const ok = a !== undefined && (g ? meets(g.kind, g.limit, a) : a === 0);
                const txt = a === undefined ? 'Sin registro' : `${ok ? 'En objetivo' : 'Fuera del objetivo'}${unit === 'minutos' ? ` · ${a} min` : unit === 'veces' && a > 0 ? ` · ${a} ${a === 1 ? 'vez' : 'veces'}` : ''}`;
                return <Text key={h} style={s.line} numberOfLines={1}><Text style={{ color: color.text }}>{name}</Text>  {txt}</Text>;
              })}
            </View>
          </View>
        )} />
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  row: { flexDirection: 'row', gap: space(4), paddingVertical: space(3), borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: color.line },
  date: { width: 84, fontFamily: font.bodyMedium, fontSize: 13, color: color.text2, textTransform: 'capitalize' },
  line: { fontFamily: font.body, fontSize: 13, color: color.text2 },
  empty: { fontFamily: font.body, fontSize: 14, color: color.text2 },
});
