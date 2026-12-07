// Historial: todos los días desde que empezaste, agrupados por mes. Toca un día para ver qué registraste y escribiste.
import { SectionList, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { addDays, localDateKey } from '../core/dates.ts';
import { amountOn, goalAt, meets } from '../core/goals.ts';
import { cap } from '../core/text.ts';
import { useStore } from '../state/store.tsx';
import { Header } from '../ui/kit.tsx';
import { Icon } from '../ui/Icon.tsx';
import { Tap } from '../ui/motion.tsx';
import { color, font, size, space } from '../ui/theme.ts';

export default function Historial() {
  const { state } = useStore();
  const today = localDateKey(new Date());
  const start = Object.values(state.habitStart).sort()[0] ?? today;
  const byMonth: Record<string, string[]> = {};
  for (let d = today, n = 0; d >= start && n < 1500; d = addDays(d, -1), n++) (byMonth[d.slice(0, 7)] ??= []).push(d);
  const sections = Object.keys(byMonth).sort().reverse().map((m) => {
    const days = byMonth[m];
    const within = days.filter((d) => dayState(d) === 'ok').length;
    const title = cap(new Date(m + '-15T12:00:00').toLocaleDateString('es-ES', { month: 'long', year: 'numeric' }));
    return { title, within, data: days };
  });

  function dayState(d: string): 'ok' | 'out' | 'none' {
    let any = false; let all = true;
    for (const h of state.activeHabits) {
      const a = amountOn(state.logs, state.counts, state.amounts, h, d);
      if (a === undefined) continue;
      any = true;
      const g = goalAt(state.goals[h], d);
      if (!(g ? meets(g.kind, g.limit, a) : a === 0)) all = false;
    }
    return !any ? 'none' : all ? 'ok' : 'out';
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: color.bg }}>
      <Header title="Historial" />
      <SectionList sections={sections} keyExtractor={(d) => d} stickySectionHeadersEnabled={false}
        contentContainerStyle={{ paddingHorizontal: size.margin, paddingBottom: space(10) }}
        ListEmptyComponent={<Text style={s.empty}>Todavía no hay días.</Text>}
        renderSectionHeader={({ section }) => (
          <View style={s.head}><Text style={s.month}>{section.title}</Text><Text style={s.sum}>{section.within} en objetivo</Text></View>
        )}
        renderItem={({ item: d }) => {
          const st = dayState(d);
          const hasNote = !!state.journal[d];
          return (
            <Tap accessibilityRole="button" onPress={() => router.push({ pathname: '/dia', params: { day: d } })} style={s.row}>
              <Text style={s.date}>{cap(new Date(d + 'T12:00:00').toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric' }))}</Text>
              <Text style={[s.state, st === 'ok' && { color: color.accent }]}>{st === 'ok' ? 'En objetivo' : st === 'out' ? 'Fuera del objetivo' : 'Sin registro'}</Text>
              {hasNote ? <Icon name="book" size={16} tint={color.text2} /> : null}
              <Icon name="chev" size={16} tint={color.line} />
            </Tap>
          );
        }} />
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  head: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', paddingTop: space(6), paddingBottom: space(2) },
  month: { fontFamily: font.bodyMedium, fontSize: 16, color: color.text },
  sum: { fontFamily: font.body, fontSize: 13, color: color.text2 },
  row: { flexDirection: 'row', alignItems: 'center', gap: space(3), minHeight: 48, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: color.line },
  date: { width: 64, fontFamily: font.bodyMedium, fontSize: 14, color: color.text2 },
  state: { flex: 1, fontFamily: font.body, fontSize: 14, color: color.text2 },
  empty: { fontFamily: font.body, fontSize: 14, color: color.text2 },
});
