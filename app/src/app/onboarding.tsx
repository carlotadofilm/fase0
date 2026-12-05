import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { HABITS, MAX_ACTIVE_HABITS } from '../content/habits.ts';
import { useStore } from '../state/store.tsx';
import { Body, Button, Label, Title } from '../ui/kit.tsx';
import { color, font, space } from '../ui/theme.ts';

export default function Onboarding() {
  const { dispatch } = useStore();
  const [step, setStep] = useState(0);
  const [picked, setPicked] = useState<string[]>([]);

  const toggle = (id: string) =>
    setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : p.length < MAX_ACTIVE_HABITS ? [...p, id] : p));

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: color.bg }}>
      {step === 0 && (
        <View style={s.wrap}>
          <View style={{ flex: 1, justifyContent: 'center', gap: space(4) }}>
            <Text style={s.logo}>fase0<Text style={{ color: color.accent }}>.</Text></Text>
            <Title>Deja de vivir{'\n'}en automático.</Title>
            <Body dim>Todo empieza en cero.</Body>
          </View>
          <Body dim style={{ fontSize: 13, marginBottom: space(4) }}>
            fase0 es para personas adultas. No es una herramienta médica ni psicológica.
          </Body>
          <Button label="Tengo 18 años o más" onPress={() => setStep(1)} />
        </View>
      )}
      {step === 1 && (
        <View style={{ flex: 1 }}>
          <ScrollView contentContainerStyle={[s.wrap, { paddingBottom: space(30) }]}>
            <Label>Paso 1 de 1</Label>
            <Title style={{ marginTop: space(3) }}>¿Qué automatismo{'\n'}quieres cambiar?</Title>
            <Body dim style={{ marginTop: space(2), marginBottom: space(6) }}>
              Elige hasta {MAX_ACTIVE_HABITS}. Mejor pocos y en serio.
            </Body>
            {HABITS.map((h) => {
              const on = picked.includes(h.id);
              return (
                <Pressable key={h.id} onPress={() => toggle(h.id)} accessibilityRole="checkbox" accessibilityState={{ checked: on }}
                  style={[s.row, on && { borderColor: color.accent }]}>
                  <Text style={[s.rowText, on && { color: color.accent }]}>{h.name}</Text>
                  <View style={[s.dot, on && { backgroundColor: color.accent, borderColor: color.accent }]} />
                </Pressable>
              );
            })}
          </ScrollView>
          <View style={s.footer}>
            <Button label={picked.length ? `Empezar con ${picked.length}` : 'Elige al menos uno'} disabled={!picked.length}
              onPress={() => { dispatch({ type: 'finishOnboarding', habits: picked }); router.replace('/'); }} />
          </View>
        </View>
      )}
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  wrap: { flexGrow: 1, padding: space(6) },
  logo: { fontFamily: font.display, fontSize: 28, letterSpacing: -1.5, color: color.text },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 56, paddingHorizontal: space(4),
    borderWidth: 1, borderColor: color.line, borderRadius: 12, marginBottom: space(2) },
  rowText: { fontFamily: font.bodyMedium, fontSize: 16, color: color.text },
  dot: { width: 18, height: 18, borderRadius: 9, borderWidth: 1, borderColor: color.text2 },
  footer: { position: 'absolute', left: 0, right: 0, bottom: 0, padding: space(6), backgroundColor: color.bg },
});
