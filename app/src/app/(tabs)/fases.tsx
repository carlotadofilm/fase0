import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Animated from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { STAGES, milestones, nextMilestone, stageIndex } from '../../core/milestones.ts';
import { NUCLEO_STATES, nucleoStateIndex, totalXp } from '../../core/progress.ts';
import { NUCLEO_TEXT } from '../../content/nucleo.ts';
import { Nucleo } from '../../ui/Nucleo.tsx';
import { fulfilledDays } from '../../core/streaks.ts';
import { useStore } from '../../state/store.tsx';
import { AlignContext, Body, Label, Rule, Title } from '../../ui/kit.tsx';
import { ProgressBar, enter } from '../../ui/motion.tsx';
import { TAB_SPACE, color, font, space } from '../../ui/theme.ts';

export default function Fases() {
  const { state } = useStore();
  const { width } = useWindowDimensions();
  const days = fulfilledDays(state.logs, state.activeHabits);
  const xp = totalXp(state.xp);
  const cur = nucleoStateIndex(xp);
  const stage = stageIndex(days);
  const next = nextMilestone(days);
  const ms = milestones(Math.max(400, next));
  const cardW = Math.min(width - space(12), 330);
  const gap = space(3);
  const [sel, setSel] = useState(cur);
  const nextXp = NUCLEO_STATES[cur + 1]?.minXp;
  const into = nextXp ? (xp - NUCLEO_STATES[cur].minXp) / (nextXp - NUCLEO_STATES[cur].minXp) : 1;

  return (
    <AlignContext.Provider value="left">
    <SafeAreaView style={{ flex: 1, backgroundColor: color.bg }} edges={['top']}>
      <ScrollView contentContainerStyle={{ paddingBottom: TAB_SPACE }}>
        <View style={{ paddingHorizontal: space(6), paddingTop: space(2) }}>
          <Animated.View entering={enter(0)}><Label>Fases del NÚCLEO</Label></Animated.View>
          <Animated.View entering={enter(1)}><Title size="l" style={{ marginTop: space(3) }}>Tu NÚCLEO{'\n'}evoluciona contigo.</Title></Animated.View>
          <Body dim style={{ marginTop: space(2) }}>Cada estado se gana con experiencia. Desliza para ver los ocho.</Body>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} snapToInterval={cardW + gap} decelerationRate="fast"
          contentContainerStyle={{ paddingHorizontal: space(6), gap, paddingVertical: space(5) }}
          contentOffset={{ x: cur * (cardW + gap), y: 0 }}
          onScroll={(e) => setSel(Math.max(0, Math.min(7, Math.round(e.nativeEvent.contentOffset.x / (cardW + gap)))))} scrollEventThrottle={32}>
          {NUCLEO_STATES.map((st, i) => {
            const here = i === cur, got = i < cur, locked = i > cur;
            return (
              <View key={st.name} style={[s.card, { width: cardW }, here && { borderColor: color.accent }]}
                accessibilityLabel={`Estado ${i + 1}, ${st.name}. ${here ? 'Estás aquí' : got ? 'Conseguido' : `Se desbloquea con ${st.minXp} XP`}`}>
                <Text style={s.cardN}>Estado {i + 1} de 8</Text>
                <View style={[s.art, locked && { opacity: 0.2 }]}><Nucleo stage={i} size={cardW - space(16)} still={!here} /></View>
                <Text style={[s.cardName, locked && { color: color.text2 }]}>{st.name}</Text>
                <Text style={s.cardText}>{NUCLEO_TEXT[i]}</Text>
                <View style={[s.pill, here && s.pillOn]}>
                  <Text style={[s.pillText, here && { color: color.onAccent }]}>{here ? `Estás aquí · ${xp} XP` : got ? 'Conseguido ✓' : `Con ${st.minXp.toLocaleString('es-ES')} XP`}</Text>
                </View>
              </View>
            );
          })}
        </ScrollView>
        <View style={s.dots}>
          {NUCLEO_STATES.map((_, i) => <View key={i} style={[s.dotp, i === sel && { backgroundColor: color.accent, width: 18 }]} />)}
        </View>

        <View style={{ paddingHorizontal: space(6) }}>
          <View style={s.lv}>
            <Text style={s.lvText}>Hacia {NUCLEO_STATES[cur + 1]?.name ?? 'tu mejor versión'}</Text>
            <Text style={s.lvText}>{nextXp ? `${xp} / ${nextXp} XP` : `${xp} XP`}</Text>
          </View>
          <View style={{ marginTop: space(2) }}><ProgressBar value={into} width="100%" /></View>

          <Rule />
          <Label>Etapas del camino</Label>
          <Body dim style={{ fontSize: 14, marginTop: space(2) }}>Avanzan con tus días cumpliendo. No hay final: la última se cuida, no se termina.</Body>
          <View style={s.stages}>
            {STAGES.map((st, i) => (
              <View key={st.name} style={[s.stage, i === stage && { borderColor: color.accent }]}>
                <Text style={[s.stageName, i === stage ? { color: color.accent } : i > stage && { color: color.text2 }]}>{st.name}</Text>
                <Text style={s.stageDay}>{i === stage ? 'Estás aquí' : i < stage ? '✓' : `Día ${st.from}`}</Text>
              </View>
            ))}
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
        </View>
      </ScrollView>
    </SafeAreaView>
    </AlignContext.Provider>
  );
}

const s = StyleSheet.create({
  card: { borderRadius: 24, borderWidth: 1, borderColor: color.line, backgroundColor: color.surface, padding: space(5), alignItems: 'center' },
  cardN: { fontFamily: font.displayMedium, fontSize: 11, letterSpacing: 1.4, textTransform: 'uppercase', color: color.text2 },
  art: { marginVertical: space(3) },
  cardName: { fontFamily: font.display, fontSize: 28, letterSpacing: -1, color: color.text, textAlign: 'center' },
  cardText: { fontFamily: font.body, fontSize: 14, lineHeight: 20, color: color.text2, textAlign: 'center', marginTop: space(1), minHeight: 40 },
  pill: { marginTop: space(3), paddingVertical: space(2), paddingHorizontal: space(4), borderRadius: 16, borderWidth: 1, borderColor: color.line },
  pillOn: { backgroundColor: color.accent, borderColor: color.accent },
  pillText: { fontFamily: font.displayMedium, fontSize: 13, color: color.text2 },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: space(1.5), marginBottom: space(5) },
  dotp: { width: 6, height: 6, borderRadius: 3, backgroundColor: color.line },
  lv: { flexDirection: 'row', justifyContent: 'space-between' },
  lvText: { fontFamily: font.displayMedium, fontSize: 14, color: color.text2 },
  stages: { flexDirection: 'row', flexWrap: 'wrap', gap: space(2), marginTop: space(4) },
  stage: { borderWidth: 1, borderColor: color.line, borderRadius: 16, paddingVertical: space(2), paddingHorizontal: space(3) },
  stageName: { fontFamily: font.display, fontSize: 16, color: color.text },
  stageDay: { fontFamily: font.body, fontSize: 12, color: color.text2, marginTop: 1 },
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: space(2), marginTop: space(4) },
  badge: { width: '31.5%', aspectRatio: 1.25, borderRadius: 18, borderWidth: 1, borderColor: color.line, alignItems: 'center', justifyContent: 'center' },
  badgeOn: { backgroundColor: color.accent, borderColor: color.accent },
  badgeNext: { borderColor: color.text, borderWidth: 1.5 },
  badgeN: { fontFamily: font.display, fontSize: 30, letterSpacing: -1, color: color.text },
  lock: { width: 22, height: 22, borderRadius: 11, borderWidth: 1, borderColor: color.line, alignItems: 'center', justifyContent: 'center' },
  lockDot: { width: 4, height: 4, borderRadius: 2, backgroundColor: color.text2, opacity: 0.6 },
  badgeL: { fontFamily: font.displayMedium, fontSize: 11, textTransform: 'uppercase', letterSpacing: 1, color: color.text2 },
});