// Un día del historial: qué registraste, qué misiones hiciste y qué escribiste. Se puede ir hacia atrás y hacia delante.
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { addDays, localDateKey } from '../core/dates.ts';
import { amountOn, goalAt, meets, unitOf } from '../core/goals.ts';
import { nameOf } from '../content/habits.ts';
import { MOODS } from '../content/moods.ts';
import { cap } from '../core/text.ts';
import { useStore } from '../state/store.tsx';
import { Button, Group, Header } from '../ui/kit.tsx';
import { Icon } from '../ui/Icon.tsx';
import { Tap } from '../ui/motion.tsx';
import { color, font, size, space } from '../ui/theme.ts';

export default function Dia() {
  const { state } = useStore();
  const today = localDateKey(new Date());
  const { day: p } = useLocalSearchParams<{ day?: string }>();
  const day = p && p <= today ? p : today;
  const start = Object.values(state.habitStart).sort()[0] ?? day;
  const canPrev = day > start;
  const entry = state.journal[day];
  const urges = state.urges.filter((u) => localDateKey(new Date(u.at)) === day);
  const missions = state.done[day]?.length ?? 0;
  const go = (d: string) => router.setParams({ day: d });
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: color.bg }}>
      <Header title="Día" />
      <ScrollView contentContainerStyle={{ paddingHorizontal: size.margin, paddingBottom: space(10) }}>
        <View style={s.nav}>
          <Tap accessibilityLabel="Día anterior" disabled={!canPrev} onPress={() => go(addDays(day, -1))} style={[s.arrow, !canPrev && { opacity: 0.3 }]}><Icon name="back" size={20} tint={color.text} /></Tap>
          <Text style={s.date}>{cap(new Date(day + 'T12:00:00').toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' }))}</Text>
          <Tap accessibilityLabel="Día siguiente" disabled={day >= today} onPress={() => go(addDays(day, 1))} style={[s.arrow, day >= today && { opacity: 0.3 }]}><View style={{ transform: [{ scaleX: -1 }] }}><Icon name="back" size={20} tint={color.text} /></View></Tap>
        </View>

        <Group title="Hábitos">
          {state.activeHabits.map((h) => {
            const a = amountOn(state.logs, state.counts, state.amounts, h, day);
            const g = goalAt(state.goals[h], day);
            const unit = unitOf(h);
            const ok = a !== undefined && (g ? meets(g.kind, g.limit, a) : a === 0);
            const extra = a !== undefined && unit === 'minutos' ? ` · ${a} min` : a !== undefined && unit === 'veces' && a > 0 ? ` · ${a} ${a === 1 ? 'vez' : 'veces'}` : '';
            return (
              <View key={h} style={s.line}>
                <Text style={s.name}>{nameOf(h)}</Text>
                <Text style={[s.val, a !== undefined && ok && { color: color.accent }]}>{a === undefined ? 'Sin registro' : `${ok ? 'En objetivo' : 'Fuera del objetivo'}${extra}`}</Text>
              </View>
            );
          })}
        </Group>
        <Button variant="ghost" label="Corregir el registro de este día" onPress={() => router.push({ pathname: '/registro', params: { day } })} style={{ marginTop: space(2) }} />

        <Group title="Ese día">
          <View style={s.line}><Text style={s.name}>Misiones hechas</Text><Text style={s.val}>{missions}</Text></View>
          <View style={s.line}><Text style={s.name}>Impulsos</Text><Text style={s.val}>{urges.length}</Text></View>
        </Group>

        <Group title="Diario">
          {entry ? (
            <View style={{ paddingVertical: space(3), gap: space(2) }}>
              <Text style={s.mood}>{[MOODS[entry.mood - 1], entry.audio ? 'Nota de voz' : ''].filter(Boolean).join(' · ') || 'Sin ánimo'}</Text>
              {entry.note ? <Text style={s.note}>{entry.note}</Text> : null}
            </View>
          ) : <Text style={[s.val, { paddingVertical: space(3) }]}>No escribiste nada este día.</Text>}
        </Group>
        <Button label={entry ? 'Editar la entrada' : 'Escribir sobre este día'} onPress={() => router.push({ pathname: '/entrada', params: { day } })} style={{ marginTop: space(2) }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  nav: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: space(3) },
  arrow: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  date: { flex: 1, textAlign: 'center', fontFamily: font.bodyMedium, fontSize: 16, color: color.text },
  line: { flexDirection: 'row', justifyContent: 'space-between', gap: space(3), paddingVertical: space(3) },
  name: { flex: 1, fontFamily: font.body, fontSize: 15, color: color.text },
  val: { fontFamily: font.body, fontSize: 14, color: color.text2, textAlign: 'right' },
  mood: { fontFamily: font.bodyMedium, fontSize: 14, color: color.accent },
  note: { fontFamily: font.body, fontSize: 15, lineHeight: 22, color: color.text },
});
