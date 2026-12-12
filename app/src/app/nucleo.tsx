// NÚCLEO inmersivo: significado, estado y evolución. Representa el progreso en el programa, nunca cambios del cuerpo.
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NUCLEO_STATES, levelForXp, nucleoStateIndex, totalXp } from '../core/progress.ts';
import { NUCLEO_TEXT } from '../content/nucleo.ts';
import { useStore } from '../state/store.tsx';
import { Header } from '../ui/kit.tsx';
import { Nucleo } from '../ui/Nucleo.tsx';
import { Tap } from '../ui/motion.tsx';
import { color, font, size, space } from '../ui/theme.ts';

export default function NucleoScreen() {
  const { state } = useStore();
  const xp = totalXp(state.xp);
  const cur = nucleoStateIndex(xp);
  const [sel, setSel] = useState(cur);
  const st = NUCLEO_STATES[sel];
  const locked = sel > cur;
  const lvl = levelForXp(xp);
  const toNext = NUCLEO_STATES[cur + 1] ? NUCLEO_STATES[cur + 1].minLevel - lvl : 0;
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: color.bg }}>
      <Header title="NÚCLEO" />
      <ScrollView contentContainerStyle={{ paddingHorizontal: size.margin, paddingBottom: space(10), alignItems: 'center' }}>
        <View style={[s.hero, locked && { opacity: 0.35 }]}><Nucleo stage={sel} size={300} still={sel !== cur} /></View>
        <Text style={s.kicker}>Estado {sel + 1} de 8{sel === cur ? ' · el tuyo' : ''}</Text>
        <Text style={s.name}>{st.name}</Text>
        <Text style={s.text}>{NUCLEO_TEXT[sel]}</Text>
        <Text style={s.meta}>
          {sel < cur ? 'Conseguido.' : sel === cur ? (toNext > 0 ? `Nivel ${lvl}. Cambia al nivel ${NUCLEO_STATES[cur + 1].minLevel}.` : 'Es el último estado.') : `Se alcanza en el nivel ${st.minLevel}.`}
        </Text>

        <View style={s.strip}>
          {NUCLEO_STATES.map((x, i) => (
            <Tap key={x.name} accessibilityRole="button" accessibilityLabel={`Estado ${i + 1}, ${x.name}`} accessibilityState={{ selected: sel === i }} onPress={() => setSel(i)} style={[s.thumb, sel === i && { borderColor: color.accent }]}>
              <View style={{ opacity: i > cur ? 0.3 : 1 }}><Nucleo stage={i} size={34} still /></View>
            </Tap>
          ))}
        </View>
        <Text style={s.note}>El NÚCLEO es la imagen de tu progreso en el programa. No mide nada de tu cuerpo ni de tu mente.</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  hero: { marginTop: space(2) },
  kicker: { fontFamily: font.body, fontSize: 13, color: color.text2, marginTop: space(4) },
  name: { fontFamily: font.display, fontSize: 34, letterSpacing: -1.2, color: color.text, marginTop: space(1) },
  text: { fontFamily: font.body, fontSize: 16, lineHeight: 24, color: color.text2, textAlign: 'center', marginTop: space(2) },
  meta: { fontFamily: font.bodyMedium, fontSize: 14, color: color.accent, marginTop: space(3), textAlign: 'center' },
  strip: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: space(2), marginTop: space(8) },
  thumb: { width: 52, height: 52, borderRadius: 14, borderWidth: 1, borderColor: color.line, alignItems: 'center', justifyContent: 'center' },
  note: { fontFamily: font.body, fontSize: 12, lineHeight: 18, color: color.text2, textAlign: 'center', marginTop: space(6) },
});
