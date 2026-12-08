import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import Animated from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { STAGES, milestones, stageIndex } from '../../core/milestones.ts';
import { NUCLEO_STATES, nucleoStateIndex, totalXp } from '../../core/progress.ts';
import { remainingDays } from '../../core/text.ts';
import { fulfilledDays } from '../../core/streaks.ts';
import { useStore } from '../../state/store.tsx';
import { Icon } from '../../ui/Icon.tsx';
import { Nucleo } from '../../ui/Nucleo.tsx';
import { ProgressBar, Tap, enter } from '../../ui/motion.tsx';
import { color, font, size, space } from '../../ui/theme.ts';
import { useTabInset } from '../../ui/useTabInset.ts';

export default function Fases() {
  const tabInset = useTabInset();
  const { state } = useStore();
  const days = fulfilledDays(state.logs, state.activeHabits);
  const xp = totalXp(state.xp);
  const cur = stageIndex(days);
  const nuc = nucleoStateIndex(xp);
  const stage = STAGES[cur];
  const next = STAGES[cur + 1];
  const into = next ? (days - stage.from) / (next.from - stage.from) : 1;
  const reached = milestones(days).filter((m) => m <= days).length;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: color.bg }} edges={['top']}>
      <ScrollView contentContainerStyle={{ paddingHorizontal: size.margin, paddingTop: space(2), paddingBottom: tabInset }} showsVerticalScrollIndicator={false}>
        <Animated.View entering={enter(0)}><Text style={s.title}>Tu camino</Text></Animated.View>

        <Animated.View entering={enter(1)} style={{ marginTop: space(6) }}>
          <Text style={s.kicker}>Fase actual</Text>
          <Text style={s.phase}>{cur + 1} · {stage.name}</Text>
          <Text style={s.purpose}>{stage.text}</Text>
          <View style={{ marginTop: space(4) }}><ProgressBar value={Math.max(0, Math.min(1, into))} width="100%" /></View>
          <Text style={s.progressText}>{next ? `${remainingDays(Math.max(0, next.from - days))} para la fase ${cur + 2}` : 'Última fase: se cuida, no termina.'}</Text>
        </Animated.View>

        <View style={s.timeline}>
          {STAGES.map((st, i) => {
            const done = i < cur, here = i === cur;
            return (
              <Animated.View key={st.name} entering={enter(i + 2)} style={[s.step, !done && !here && { opacity: 0.6 }]}
                accessible accessibilityLabel={`Fase ${i + 1}, ${st.name}. ${here ? 'En curso' : done ? 'Completada' : `Se desbloquea al llegar al día ${st.from}`}. ${st.text}`}>
                <View style={s.rail}>
                  <View style={[s.node, done && { backgroundColor: color.accent, borderColor: color.accent }, here && { borderColor: color.accent, borderWidth: 2 }]}>
                    {done && <Icon name="check" size={9} tint={color.onAccent} width={3} />}
                  </View>
                  {i < STAGES.length - 1 && <View style={s.line} />}
                </View>
                <View style={{ flex: 1, paddingBottom: space(5) }}>
                  <Text style={s.stepName}>{i + 1} · {st.name}  <Text style={[s.stepState, here && { color: color.accent }]}>{here ? 'En curso' : done ? 'Completada' : `Desde el día ${st.from}`}</Text></Text>
                  <Text style={s.stepText}>{st.text}</Text>
                </View>
              </Animated.View>
            );
          })}
        </View>

        <Tap accessibilityRole="button" onPress={() => router.push('/nucleo')} style={s.link}>
          <Nucleo stage={nuc} size={36} still />
          <View style={{ flex: 1 }}><Text style={s.linkTitle}>Evoluciones del NÚCLEO</Text><Text style={s.linkSub}>{NUCLEO_STATES[nuc].name} · estado {nuc + 1} de 8</Text></View>
          <Icon name="chev" size={16} tint={color.line} />
        </Tap>
        <Tap accessibilityRole="button" onPress={() => router.push('/insignias')} style={s.link}>
          <View style={s.linkIcon}><Icon name="badge" size={20} tint={color.text2} /></View>
          <View style={{ flex: 1 }}><Text style={s.linkTitle}>Insignias</Text><Text style={s.linkSub}>{reached} conseguidas</Text></View>
          <Icon name="chev" size={16} tint={color.line} />
        </Tap>

        <Tap accessibilityRole="button" onPress={() => router.push('/club')} style={s.link}>
          <View style={s.linkIcon}><Icon name="conexión" size={20} tint={color.accent} /></View>
          <View style={{ flex: 1 }}><Text style={s.linkTitle}>Club</Text><Text style={s.linkSub}>En preparación</Text></View>
          <Icon name="chev" size={16} tint={color.line} />
        </Tap>
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  title: { fontFamily: font.display, fontSize: 32, letterSpacing: -1.2, color: color.text },
  kicker: { fontFamily: font.bodyMedium, fontSize: 13, color: color.accent },
  phase: { fontFamily: font.display, fontSize: 28, letterSpacing: -0.9, color: color.text, marginTop: space(1) },
  purpose: { fontFamily: font.body, fontSize: 15, lineHeight: 22, color: color.text2, marginTop: space(1) },
  progressText: { fontFamily: font.body, fontSize: 12, color: color.text2, marginTop: space(2) },
  timeline: { marginTop: space(8) },
  step: { flexDirection: 'row', gap: space(4) },
  rail: { alignItems: 'center', width: 14 },
  node: { width: 14, height: 14, borderRadius: 7, borderWidth: 1.5, borderColor: color.line, backgroundColor: color.bg, alignItems: 'center', justifyContent: 'center', marginTop: 3 },
  line: { flex: 1, width: 1, backgroundColor: color.line, marginTop: 4 },
  stepName: { fontFamily: font.display, fontSize: 17, letterSpacing: -0.3, color: color.text },
  stepState: { fontFamily: font.body, fontSize: 12, letterSpacing: 0, color: color.text2 },
  stepText: { fontFamily: font.body, fontSize: 13, lineHeight: 19, color: color.text2, marginTop: 2 },
  link: { flexDirection: 'row', alignItems: 'center', gap: space(3), minHeight: 60, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: color.line },
  linkIcon: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  linkTitle: { fontFamily: font.bodyMedium, fontSize: 16, color: color.text },
  linkSub: { fontFamily: font.body, fontSize: 12, color: color.text2, marginTop: 1 },
  legend: { fontFamily: font.body, fontSize: 12, lineHeight: 18, color: color.text2, marginTop: space(6) },
});
