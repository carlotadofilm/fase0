import { ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { STAGES, milestones, nextMilestone, stageIndex } from '../../core/milestones.ts';
import { fulfilledDays } from '../../core/streaks.ts';
import { useStore } from '../../state/store.tsx';
import { AlignContext, Body, Label, Quote, Rule, Title } from '../../ui/kit.tsx';
import { enter } from '../../ui/motion.tsx';
import { TAB_SPACE, color, font, space } from '../../ui/theme.ts';

export default function Fases() {
  const { state } = useStore();
  const days = fulfilledDays(state.logs, state.activeHabits);
  const cur = stageIndex(days);
  const next = nextMilestone(days);
  const ms = milestones(Math.max(400, next));

  return (
    <AlignContext.Provider value="left">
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
              <Animated.View key={st.name} entering={enter(i + 3)} style={[s.phase, active && { borderLeftColor: color.accent }, past && { borderLeftColor: color.text2 }]}>
                <Text style={[s.num, active && { color: color.accent }]}>{String(i).padStart(2, '0')}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={[s.name, i > cur && { color: color.text2 }]}>{st.name}</Text>
                  <Body dim style={{ fontSize: 14 }}>{end ? `Días ${st.from + 1}–${end}` : `Día ${st.from + 1} en adelante`} · {st.text}</Body>
                </View>
                {past && <Text style={s.tick}>✓</Text>}
              </Animated.View>
            );
          })}
        </View>

        <Rule />
        <Label>Insignias</Label>
        <Body dim style={{ fontSize: 14, marginTop: space(2) }}>Cada hito de días cumplidos revela una insignia. Las demás siguen ocultas hasta que llegues.</Body>
        <View style={s.badges}>
          {ms.slice(0, 18).map((m, i) => {
            const on = days >= m, isNext = m === next;
            return (
              <Animated.View key={m} entering={enter(i * 0.3)} style={[s.badge, on && s.badgeOn, isNext && s.badgeNext]}
                accessibilityLabel={on ? `Insignia de ${m} días, conseguida` : isNext ? `Siguiente insignia: día ${m}` : 'Insignia oculta'}>
                {on ? (<>
                  <Text style={[s.badgeN, { color: color.onAccent }]}>{m}</Text>
                  <Text style={[s.badgeL, { color: color.onAccent }]}>{m === 1 ? 'día' : 'días'}</Text>
                </>) : isNext ? (<>
                  <Text style={[s.badgeN, { color: color.text2 }]}>?</Text>
                  <Text style={s.badgeL}>Día {m}</Text>
                </>) : (
                  <View style={s.lock}><View style={s.lockDot} /></View>
                )}
              </Animated.View>
            );
          })}
        </View>
        <Body dim style={{ fontSize: 13, marginTop: space(3) }}>Después del día 365, un hito nuevo cada 100 días.</Body>
      </ScrollView>
    </SafeAreaView>
    </AlignContext.Provider>
  );
}

const s = StyleSheet.create({
  phase: { flexDirection: 'row', alignItems: 'center', gap: space(4), paddingVertical: space(4), paddingLeft: space(4), borderLeftWidth: 2, borderLeftColor: color.line },
  num: { fontFamily: font.display, fontSize: 22, color: color.text2, width: 36 },
  name: { fontFamily: font.display, fontSize: 22, color: color.text, letterSpacing: -0.5 },
  tick: { fontFamily: font.display, fontSize: 16, color: color.text2 },
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: space(2), marginTop: space(4) },
  badge: { width: '31.5%', aspectRatio: 1.25, borderRadius: 18, borderWidth: 1, borderColor: color.line, alignItems: 'center', justifyContent: 'center' },
  badgeOn: { backgroundColor: color.accent, borderColor: color.accent },
  badgeNext: { borderColor: color.text, borderWidth: 1.5 },
  badgeN: { fontFamily: font.display, fontSize: 30, letterSpacing: -1, color: color.text },
  lock: { width: 22, height: 22, borderRadius: 11, borderWidth: 1, borderColor: color.line, alignItems: 'center', justifyContent: 'center' },
  lockDot: { width: 4, height: 4, borderRadius: 2, backgroundColor: color.text2, opacity: 0.6 },
  badgeL: { fontFamily: font.displayMedium, fontSize: 11, textTransform: 'uppercase', letterSpacing: 1, color: color.text2 },
});
