// Protocolo "Tengo un impulso": interrumpir, elegir alternativa, valorar. Sin XP. Siempre gratis.
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { HABITS } from '../content/habits.ts';
import { useStore } from '../state/store.tsx';
import { Body, Button, Label, Title } from '../ui/kit.tsx';
import { Breath } from '../ui/motion.tsx';
import { color, font, space } from '../ui/theme.ts';

const PAUSE = 60;

export default function Impulso() {
  const { state, dispatch } = useStore();
  const [habitId, setHabitId] = useState<string | null>(state.activeHabits.length === 1 ? state.activeHabits[0] : null);
  const [step, setStep] = useState<'habit' | 'pause' | 'choose' | 'rate' | 'end'>(habitId ? 'pause' : 'habit');
  const [left, setLeft] = useState(PAUSE);
  const habit = HABITS.find((h) => h.id === habitId);

  useEffect(() => {
    if (step !== 'pause') return;
    if (left <= 0) { setStep('choose'); return; }
    const t = setTimeout(() => setLeft((n) => n - 1), 1000);
    return () => clearTimeout(t);
  }, [step, left]);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: color.bg }}>
      <View style={{ flex: 1, padding: space(6) }}>
        <Pressable onPress={() => router.back()} style={{ alignSelf: 'flex-end', padding: space(2) }}>
          <Text style={{ color: color.text2, fontFamily: font.body }}>Cerrar</Text>
        </Pressable>

        {step === 'habit' && (
          <View style={{ gap: space(3) }}>
            <Label>Tengo un impulso</Label>
            <Title>¿De qué se trata?</Title>
            {state.activeHabits.map((id) => (
              <Button key={id} variant="ghost" label={HABITS.find((h) => h.id === id)!.name}
                onPress={() => { setHabitId(id); setStep('pause'); }} />
            ))}
          </View>
        )}

        {step === 'pause' && (
          <View style={s.center}>
            <Label>Pausa</Label>
            <View style={{ width: 240, height: 240, alignItems: 'center', justifyContent: 'center' }}>
              <Breath size={240} />
              <Text style={s.count} accessibilityLiveRegion="polite">{left}</Text>
            </View>
            <Body dim style={{ textAlign: 'center' }}>Respira con el círculo: entra cuando crece,{'\n'}sale cuando se encoge.</Body>
            <Pressable onPress={() => setStep('choose')} style={{ marginTop: space(8) }}>
              <Text style={{ color: color.text2, textDecorationLine: 'underline', fontFamily: font.body }}>Saltar pausa</Text>
            </Pressable>
          </View>
        )}

        {step === 'choose' && habit && (
          <View style={{ gap: space(3) }}>
            <Label>Elige una alternativa</Label>
            <Title>Haz esto ahora.</Title>
            {habit.alternatives.map((a) => (
              <Button key={a} variant="ghost" label={a} onPress={() => setStep('rate')} />
            ))}
          </View>
        )}

        {step === 'rate' && habitId && (
          <View style={{ gap: space(4) }}>
            <Label>Después</Label>
            <Title>¿Te ha servido?</Title>
            <View style={{ flexDirection: 'row', gap: space(2) }}>
              {[1, 2, 3, 4, 5].map((n) => (
                <Pressable key={n} accessibilityLabel={`${n} de 5`} onPress={() => { dispatch({ type: 'urge', habitId, helped: n }); setStep('end'); }} style={s.rate}>
                  <Text style={{ color: color.text, fontFamily: font.display, fontSize: 20 }}>{n}</Text>
                </Pressable>
              ))}
            </View>
            <Body dim style={{ fontSize: 13 }}>Esto no da XP. Sirve para saber qué te funciona.</Body>
          </View>
        )}

        {step === 'end' && (
          <View style={s.center}>
            <Title style={{ textAlign: 'center' }}>Has elegido tú.</Title>
            <Body dim style={{ textAlign: 'center', marginTop: space(3) }}>
              El impulso puede volver. No pasa nada: vuelve aquí cuando lo necesites.{'\n\n'}
              Si sientes que esto interfiere mucho en tu vida, hablar con un profesional puede ayudarte.
            </Body>
            <Button label="Volver" onPress={() => router.back()} style={{ marginTop: space(8), alignSelf: 'stretch' }} />
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: space(3) },
  count: { fontFamily: font.display, fontSize: 96, letterSpacing: -5, color: color.accent },
  rate: { flex: 1, minHeight: 56, borderRadius: 12, borderWidth: 1, borderColor: color.line, alignItems: 'center', justifyContent: 'center' },
});
