// Diario del día: cómo te has sentido, con el resumen de impulsos y misiones. Se queda en el teléfono.
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import Animated from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { localDateKey } from '../core/dates.ts';
import { HABITS } from '../content/habits.ts';
import { useStore } from '../state/store.tsx';
import { Big, Body, Button, Label, Quote, Title } from '../ui/kit.tsx';
import { Tap, enter } from '../ui/motion.tsx';
import { color, font, space } from '../ui/theme.ts';

import { MOODS } from '../content/moods.ts';

export default function Diario() {
  const { state, dispatch } = useStore();
  const today = localDateKey(new Date());
  const entry = state.journal[today];
  const [mood, setMood] = useState<number>(entry?.mood ?? 0);
  const [note, setNote] = useState(entry?.note ?? '');
  const [saved, setSaved] = useState(false);
  const urges = state.urges.filter((u) => localDateKey(new Date(u.at)) === today);
  const helped = urges.filter((u) => (u.helped ?? 0) >= 4).length;
  const done = state.done[today]?.length ?? 0;
  const dateLabel = new Date().toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: color.bg }}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={{ padding: space(6), paddingBottom: space(16) }} keyboardShouldPersistTaps="handled">
          <Tap onPress={() => router.back()} style={{ alignSelf: 'flex-end', padding: space(2) }}>
            <Text style={{ color: color.text2, fontFamily: font.body }}>Cerrar</Text>
          </Tap>
          <Animated.View entering={enter(0)}><Label>Diario · {dateLabel}</Label></Animated.View>
          <Animated.View entering={enter(1)}><Title style={{ marginTop: space(3) }}>¿Cómo ha{'\n'}sido hoy?</Title></Animated.View>
          <Animated.View entering={enter(2)}><Quote>Escribir lo que pasó es la forma más simple de dejar de vivirlo en automático.</Quote></Animated.View>

          <Animated.View entering={enter(3)} style={s.moods}>
            {MOODS.map((m, i) => (
              <Tap key={m} onPress={() => { setMood(i + 1); setSaved(false); }} style={[s.mood, mood === i + 1 && s.moodOn]} accessibilityRole="radio" accessibilityState={{ selected: mood === i + 1 }}>
                <View style={[s.bar, { height: 10 + i * 8 }, mood === i + 1 && { backgroundColor: color.accent }]} />
                <Text style={[s.moodText, mood === i + 1 && { color: color.accent }]}>{m}</Text>
              </Tap>
            ))}
          </Animated.View>

          <Animated.View entering={enter(4)} style={{ flexDirection: 'row', marginTop: space(8) }}>
            <Big value={`${done}/3`} label="Misiones" />
            <Big value={urges.length} label="Impulsos" />
            <Big value={helped} label="Superados con ayuda" />
          </Animated.View>
          {urges.length > 0 && (
            <Body dim style={{ fontSize: 13, marginTop: space(2) }}>
              Impulsos de hoy: {urges.map((u) => `${new Date(u.at).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })} (${HABITS.find((h) => h.id === u.habitId)?.name.toLowerCase()})`).join(', ')}.
            </Body>
          )}

          <Animated.View entering={enter(5)}>
            <TextInput value={note} onChangeText={(t) => { setNote(t); setSaved(false); }} multiline placeholder="¿Qué ha pasado? ¿Qué te ha ayudado? ¿Qué harías distinto mañana?"
              placeholderTextColor={color.text2} style={s.input} maxLength={1000} textAlignVertical="top" />
            <Body dim style={{ fontSize: 12 }}>Solo lo ves tú. No sale de tu teléfono.</Body>
          </Animated.View>

          {saved && <Animated.Text entering={enter(0)} style={s.saved}>Guardado. Solo en tu teléfono.</Animated.Text>}
          <Button label={saved ? 'Volver a Hoy' : 'Guardar'} disabled={!saved && !mood && !note.trim()} style={{ marginTop: space(4) }}
            onPress={() => { if (saved) { router.back(); return; } dispatch({ type: 'journal', day: today, mood, note }); setSaved(true); }} />
          {!mood && !note.trim() && !saved && <Body dim style={{ fontSize: 12, marginTop: space(2) }}>Elige cómo te has sentido o escribe algo para guardar.</Body>}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  moods: { flexDirection: 'row', gap: space(2), marginTop: space(4) },
  mood: { flex: 1, alignItems: 'center', justifyContent: 'flex-end', gap: space(2), paddingVertical: space(3), borderRadius: 14, borderWidth: 1, borderColor: color.line, minHeight: 104 },
  moodOn: { borderColor: color.accent },
  bar: { width: 6, borderRadius: 3, backgroundColor: color.text2 },
  moodText: { textAlign: 'center', fontFamily: font.bodyMedium, fontSize: 12, color: color.text },
  saved: { fontFamily: font.bodyMedium, fontSize: 14, color: color.accent, textAlign: 'center', marginTop: space(6) },
  input: { marginTop: space(8), marginBottom: space(2), minHeight: 160, borderRadius: 16, borderWidth: 1, borderColor: color.line, padding: space(4), color: color.text, fontFamily: font.body, fontSize: 16, lineHeight: 24 },
});
