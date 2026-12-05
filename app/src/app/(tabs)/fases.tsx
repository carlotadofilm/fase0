import { ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { STAGES, milestones, nextMilestone, stageIndex } from '../../core/milestones.ts';
import { fulfilledDays } from '../../core/streaks.ts';
import { useStore } from '../../state/store.tsx';
import { Body, Label, Quote, Rule, Title } from '../../ui/kit.tsx';
import { enter } from '../../ui/motion.tsx';
import { TAB_SPACE, color, font, space } from '../../ui/theme.ts';

export default function Fases() {
  const { state } = useStore();
  const days = fulfilledDays(state.logs, state.activeHabits);
  const cur = stageIndex(days);
  const next = nextMilestone(days);
  const ms = milestones(Math.max(400, next));

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: color.bg }} edges={['top']}>
      <ScrollView contentContainerStyle={{ padding: space(6), paddingBottom: TAB_SPACE }}>
        <Animated.View entering={enter(0)}><Label>Fase {String(cur).padStart(2, '0')}</Label></Animated.View>
        <Animated.View entering={enter(1)}><Title size="xl" style={{ marginTop: space(3) }}>{STAGES[cur].name}</Title></Animated.View>
        <Animated.View entering={enter(2)}><Quote>{STAGES[cur].text}</Quote></Animated.View>
        <Body dim>Las fases avanzan con tus días cumplidos. No hay final: la última se cuida, no se termina.</Body>

        <View style={{ marginTop: space(8) }}>
          {STAGES.map((st, i) => {
            const end = STAGES[i + 1]?.from;
            const active = i === cur, past = i < cur;
            return (
              <Animated.View key={st.name} entering={enter(i + 3)} style={[s.phase, active && { borderTopColor: color.accent }, past && { borderTopColor: color.text2 }]}>
                <Text style={[s.num, active && { color: color.accent }]}>{String(i).padStart(2, '0')}</Text>
                <View style={{ alignSelf: 'stretch' }}>
                  <Text style={[s.name, i > cur && { color: color.text2 }]}>{st.name}</Text>
                  <Body dim style={{ fontSize: 14 }}>{end ? `Días ${st.from + 1}–${end}` : `Día ${st.from + 1} en adelante`} · {st.text}</Body>
                </View>
                {past && <Text style={s.tick}>✓</Text>}
              </Animated.View>
            );
          })}
        </View>

        <Rule />
        <Label>Hitos</Label>
        <View style={s.badges}>
          {ms.slice(0, 18).map((m, i) => {
            const on = days >= m, isNext = m === next;
            return (
              <Animated.View key={m} entering={enter(i * 0.3)} style={[s.badge, on && s.badgeOn, isNext && s.badgeNext]}>
                <Text style={[s.badgeN, on && { color: color.onAccent }]}>{m}</Text>
                <Text style={[s.badgeL, on && { color: color.onAccent }]}>{m === 1 ? 'día' : 'días'}</Text>
              </Animated.View>
            );
          })}
        </View>
        <Body dim style={{ fontSize: 13, marginTop: space(3) }}>Después del día 365, un hito nuevo cada 100 días.</Body>
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  phase: { alignItems: 'center', gap: space(1), paddingVertical: space(4), borderTopWidth: 2, borderTopColor: color.line },
  num: { textAlign: 'center', fontFamily: font.display, fontSize: 22, color: color.text2 },
  name: { textAlign: 'center', fontFamily: font.display, fontSize: 22, color: color.text, letterSpacing: -0.5 },
  tick: { fontFamily: font.display, fontSize: 16, color: color.text2 },
  badges: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: space(2), marginTop: space(4) },
  badge: { width: '31.5%', aspectRatio: 1.25, borderRadius: 18, borderWidth: 1, borderColor: color.line, alignItems: 'center', justifyContent: 'center' },
  badgeOn: { backgroundColor: color.accent, borderColor: color.accent },
  badgeNext: { borderColor: color.text, borderWidth: 1.5 },
  badgeN: { textAlign: 'center', fontFamily: font.display, fontSize: 30, letterSpacing: -1, color: color.text },
  badgeL: { textAlign: 'center', fontFamily: font.displayMedium, fontSize: 11, textTransform: 'uppercase', letterSpacing: 1, color: color.text2 },
});
