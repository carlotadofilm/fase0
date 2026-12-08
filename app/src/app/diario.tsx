// Diario: lista de entradas. Se pueden abrir, editar y borrar. Todo se queda en el teléfono.
import { SectionList, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { localDateKey } from '../core/dates.ts';
import { MOODS } from '../content/moods.ts';
import { cap } from '../core/text.ts';
import { useStore } from '../state/store.tsx';
import { Body, Button, Header } from '../ui/kit.tsx';
import { Icon } from '../ui/Icon.tsx';
import { Tap } from '../ui/motion.tsx';
import { color, font, size, space } from '../ui/theme.ts';

export default function Diario() {
  const { state } = useStore();
  const today = localDateKey(new Date());
  const entries = Object.entries(state.journal).sort((a, b) => (a[0] < b[0] ? 1 : -1));
  const groups: Record<string, typeof entries> = {};
  for (const e of entries) (groups[e[0].slice(0, 7)] ??= []).push(e);
  const sections = Object.keys(groups).sort().reverse().map((m) => ({ title: cap(new Date(m + '-15T12:00:00').toLocaleDateString('es-ES', { month: 'long', year: 'numeric' })), data: groups[m] }));
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: color.bg }}>
      <Header title="Diario" />
      <SectionList
        sections={sections}
        stickySectionHeadersEnabled={false}
        renderSectionHeader={({ section }) => <Text style={s.month}>{section.title}</Text>}
        keyExtractor={([d]) => d}
        contentContainerStyle={{ paddingHorizontal: size.margin, paddingBottom: space(10) }}
        ListHeaderComponent={
          <View style={{ paddingBottom: space(4) }}>
            <Body dim style={{ textAlign: 'left' }}>Solo lo ves tú. No sale de tu teléfono.</Body>
            <Button label={state.journal[today] ? 'Editar la entrada de hoy' : 'Escribir hoy'} onPress={() => router.push({ pathname: '/entrada', params: { day: today } })} style={{ marginTop: space(4) }} />
          </View>
        }
        ListEmptyComponent={<Text style={s.empty}>Aún no hay entradas. Cuando escribas la primera, aparecerá aquí.</Text>}
        renderItem={({ item: [d, e] }) => (
          <Tap accessibilityRole="button" onPress={() => router.push({ pathname: '/dia', params: { day: d } })} style={s.row}>
            <View style={{ flex: 1 }}>
              <Text style={s.date}>{cap(new Date(d + 'T12:00:00').toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' }))}</Text>
              <Text style={s.mood}>{MOODS[e.mood - 1] ?? 'Sin ánimo'}</Text>
              {e.note ? <Text style={s.note} numberOfLines={2}>{e.note}</Text> : null}
            </View>
            <Icon name="chev" size={16} tint={color.line} />
          </Tap>
        )}
      />
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: space(3), paddingVertical: space(4), borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: color.line },
  date: { fontFamily: font.bodyMedium, fontSize: 15, color: color.text },
  mood: { fontFamily: font.body, fontSize: 13, color: color.accent, marginTop: 1 },
  note: { fontFamily: font.body, fontSize: 14, lineHeight: 20, color: color.text2, marginTop: space(1) },
  month: { fontFamily: font.bodyMedium, fontSize: 13, color: color.text2, paddingTop: space(4), paddingBottom: space(1) },
  empty: { fontFamily: font.body, fontSize: 14, color: color.text2, marginTop: space(4) },
});
