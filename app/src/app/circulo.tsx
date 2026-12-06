// Círculo de amigos: VISTA PREVIA con datos de ejemplo. Aún no existe (necesita cuentas y una nube).
// Principio: se compara la constancia, nunca el hábito. Nadie ve qué hábitos tiene otra persona.
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import Animated from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { localDateKey } from '../core/dates.ts';
import { currentStreak, fulfilledDays } from '../core/streaks.ts';
import { useStore } from '../state/store.tsx';
import { Body, Button, Label, Rule, Title } from '../ui/kit.tsx';
import { Tap, enter } from '../ui/motion.tsx';
import { Nucleo } from '../ui/Nucleo.tsx';
import { color, font, space } from '../ui/theme.ts';

const EXAMPLE = [
  { name: 'Marta', days: 64, streak: 21 },
  { name: 'Dani', days: 41, streak: 9 },
  { name: 'Lucía', days: 27, streak: 27 },
  { name: 'Hugo', days: 12, streak: 3 },
  { name: 'Nora', days: 8, streak: 8 },
];
const stageFor = (days: number) => Math.min(7, Math.floor(Math.log2(days + 1)));

export default function Circulo() {
  const { state } = useStore();
  const today = localDateKey(new Date());
  const days = fulfilledDays(state.logs, state.activeHabits);
  const streak = state.activeHabits.length
    ? Math.min(...state.activeHabits.map((h) => currentStreak(state.logs[h] ?? {}, today, state.habitStart[h] ?? today)))
    : 0;
  const rows = [...EXAMPLE.map((e) => ({ ...e, me: false })), { name: state.profile.name || 'Tú', days, streak, me: true }]
    .sort((a, b) => b.days - a.days || b.streak - a.streak);
  const max = Math.max(1, ...rows.map((r) => r.days));

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: color.bg }}>
      <ScrollView contentContainerStyle={{ padding: space(6), paddingBottom: space(16) }}>
        <Tap onPress={() => router.back()} style={{ alignSelf: 'flex-end', padding: space(2) }}><Text style={{ color: color.text2, fontFamily: font.body }}>Cerrar</Text></Tap>
        <Animated.View entering={enter(0)}><Label>Círculo · vista previa</Label></Animated.View>
        <Animated.View entering={enter(1)}><Title size="l" style={{ marginTop: space(3) }}>Constancia,{'\n'}no hábitos.</Title></Animated.View>
        <Body dim style={{ marginTop: space(3) }}>Cada persona elige los suyos. En el círculo solo se ve cuántos días lleva cumpliendo y su racha. Nadie sabe qué hábito es.</Body>

        <View style={s.notice}>
          <Text style={s.noticeText}>Datos de ejemplo. El círculo todavía no existe: necesita cuentas y una nube, y lo decidiremos antes de construirlo.</Text>
        </View>

        <Label>Quién lleva más días</Label>
        {rows.map((r, i) => (
          <Animated.View key={r.name} entering={enter(i + 2)} style={[s.row, r.me && s.rowMe]}>
            <Text style={s.pos}>{i + 1}</Text>
            <Nucleo stage={stageFor(r.days)} size={44} still />
            <View style={{ flex: 1 }}>
              <View style={s.nameLine}>
                <Text style={s.name}>{r.me ? `${r.name} (tú)` : r.name}</Text>
                {i === 0 && <View style={s.crown}><Text style={s.crownText}>Más detox</Text></View>}
              </View>
              <View style={s.track}><View style={[s.fill, { width: `${(r.days / max) * 100}%` }, r.me && { backgroundColor: color.accent }]} /></View>
              <Text style={s.meta}>{r.days} días cumpliendo · racha {r.streak}{r.me ? '' : ' · ejemplo'}</Text>
            </View>
          </Animated.View>
        ))}

        <Rule />
        <Label>Cómo lo cuidaremos</Label>
        {['Solo se comparten dos números: días cumpliendo y racha. Nunca el hábito, el diario ni los impulsos.',
          'Tú eliges con quién: solo personas a las que invitas o que te invitan.',
          'Puedes usar fase0 sin círculo, y salir del círculo cuando quieras sin perder nada.',
          'Sin presión: un tropiezo no te quita días cumplidos y no avisa a nadie.'].map((t, i) => (
          <View key={i} style={s.point}><View style={s.bullet} /><Body dim style={{ flex: 1, textAlign: 'left' }}>{t}</Body></View>
        ))}
        <Button variant="ghost" label="Volver" onPress={() => router.back()} style={{ marginTop: space(6) }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  notice: { marginVertical: space(5), padding: space(4), borderRadius: 16, borderWidth: 1, borderColor: color.accent, borderStyle: 'dashed' },
  noticeText: { fontFamily: font.bodyMedium, fontSize: 13, lineHeight: 19, color: color.accent },
  row: { flexDirection: 'row', alignItems: 'center', gap: space(3), paddingVertical: space(3), borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: color.line },
  rowMe: { backgroundColor: 'rgba(209,250,101,0.06)', borderRadius: 14, paddingHorizontal: space(2), marginHorizontal: -space(2) },
  pos: { width: 18, fontFamily: font.display, fontSize: 16, color: color.text2, textAlign: 'center' },
  nameLine: { flexDirection: 'row', alignItems: 'center', gap: space(2) },
  name: { fontFamily: font.display, fontSize: 17, color: color.text },
  crown: { paddingHorizontal: space(2), paddingVertical: 2, borderRadius: 8, backgroundColor: color.accent },
  crownText: { fontFamily: font.displayMedium, fontSize: 10, letterSpacing: 0.6, textTransform: 'uppercase', color: color.onAccent },
  track: { height: 3, borderRadius: 2, backgroundColor: color.line, marginTop: space(2), overflow: 'hidden' },
  fill: { height: 3, borderRadius: 2, backgroundColor: color.text2 },
  meta: { fontFamily: font.body, fontSize: 12, color: color.text2, marginTop: space(1) },
  point: { flexDirection: 'row', gap: space(3), marginTop: space(3), alignItems: 'flex-start' },
  bullet: { width: 6, height: 6, borderRadius: 3, backgroundColor: color.accent, marginTop: 8 },
});
