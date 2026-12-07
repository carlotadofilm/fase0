// Colección de insignias: las conseguidas, la siguiente y las demás atenuadas. Al tocar una, su significado y progreso.
import { ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { milestones, nextMilestone } from '../core/milestones.ts';
import { fulfilledDays } from '../core/streaks.ts';
import { useStore } from '../state/store.tsx';
import { BadgeCard } from '../ui/BadgeCard.tsx';
import { Header } from '../ui/kit.tsx';
import { color, font, size, space } from '../ui/theme.ts';

export default function Insignias() {
  const { state } = useStore();
  const { width } = useWindowDimensions();
  const days = fulfilledDays(state.logs, state.activeHabits);
  const next = nextMilestone(days);
  const ms = milestones(Math.max(400, next));
  const reached = ms.filter((m) => m <= days).length;
  const w = Math.floor((Math.min(width, 430) - size.margin * 2 - space(2) * 2) / 3);
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: color.bg }}>
      <Header title="Insignias" />
      <ScrollView contentContainerStyle={{ paddingHorizontal: size.margin, paddingBottom: space(10) }}>
        <Text style={s.count}>{reached} de {ms.length}</Text>
        <Text style={s.sub}>Hitos de días cumplidos. Los días no tienen que ser seguidos y no se pierden.</Text>
        <View style={s.grid}>
          {ms.map((m, i) => (
            <View key={m}><BadgeCard days={m} index={i} size={w} currentDays={days} state={days >= m ? 'on' : m === next ? 'next' : 'hidden'} /></View>
          ))}
        </View>
        <Text style={s.sub}>Tras el día 365, una nueva cada 100.</Text>
      </ScrollView>
    </SafeAreaView>
  );
}
const s = StyleSheet.create({
  count: { fontFamily: font.display, fontSize: 32, letterSpacing: -1.2, color: color.text, marginTop: space(2) },
  sub: { fontFamily: font.body, fontSize: 13, lineHeight: 19, color: color.text2, marginTop: space(2) },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: space(2), marginVertical: space(5) },
});
