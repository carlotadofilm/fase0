import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { addDays, localDateKey } from '../../core/dates.ts';
import { useStore } from '../../state/store.tsx';
import { Body, Label, Title } from '../../ui/kit.tsx';
import { color, font, space } from '../../ui/theme.ts';

const PHASES = [
  { n: '00', name: 'Comienzo', days: [1, 7], text: 'Observar el automatismo. Ver cuándo aparece.' },
  { n: '01', name: 'Control', days: [8, 21], text: 'Interrumpirlo. Tener alternativas a mano.' },
  { n: '02', name: 'Construcción', days: [22, 45], text: 'Llenar el espacio que deja con algo propio.' },
  { n: '03', name: 'Evolución', days: [46, 75], text: 'Sostenerlo cuando la novedad se acaba.' },
  { n: '04', name: 'Libertad', days: [76, 90], text: 'Elegir sin esfuerzo constante.' },
];

export default function Fases() {
  const { state } = useStore();
  const starts = Object.values(state.habitStart).sort();
  const start = starts[0] ?? localDateKey(new Date());
  const today = localDateKey(new Date());
  let day = 1;
  while (addDays(start, day) <= today) day++;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: color.bg }} edges={['top']}>
      <ScrollView contentContainerStyle={{ padding: space(6) }}>
        <Label>Programa · 90 días</Label>
        <Title style={{ marginTop: space(2) }}>Día {day}</Title>
        <View style={{ marginTop: space(6) }}>
          {PHASES.map((p) => {
            const active = day >= p.days[0] && day <= p.days[1];
            const locked = day < p.days[0];
            return (
              <View key={p.n} style={[s.phase, active && { borderLeftColor: color.accent }]}>
                <Text style={[s.num, active && { color: color.accent }]}>{p.n}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={[s.name, locked && { color: color.text2 }]}>{p.name}</Text>
                  <Body dim style={{ fontSize: 14 }}>Días {p.days[0]}–{p.days[1]} · {p.text}</Body>
                </View>
              </View>
            );
          })}
        </View>
        <Body dim style={{ fontSize: 13, marginTop: space(6) }}>Prototipo: el contenido de cada fase está en preparación.</Body>
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  phase: { flexDirection: 'row', gap: space(4), paddingVertical: space(4), paddingLeft: space(4), borderLeftWidth: 2, borderLeftColor: color.line },
  num: { fontFamily: font.display, fontSize: 22, color: color.text2, width: 36 },
  name: { fontFamily: font.display, fontSize: 20, color: color.text, letterSpacing: -0.4 },
});
