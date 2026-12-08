// Diario del día: cómo te has sentido, con el resumen de impulsos y misiones. Se queda en el teléfono.
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import Animated from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { localDateKey } from '../core/dates.ts';
import { nameOf } from '../content/habits.ts';
import { useStore } from '../state/store.tsx';
import { Big, Body, Button, Header, Title } from '../ui/kit.tsx';
import { Tap, enter } from '../ui/motion.tsx';
import { AudioNote } from '../ui/AudioNote.tsx';
import { removeAudio, storeAudio } from '../services/audio.ts';
import { color, font, space } from '../ui/theme.ts';

import { MOODS } from '../content/moods.ts';

export default function Entrada() {
  const { state, dispatch } = useStore();
  const { day } = useLocalSearchParams<{ day?: string }>();
  const today = day ?? localDateKey(new Date());
  const [confirmDel, setConfirmDel] = useState(false);
  const entry = state.journal[today];
  const [mood, setMood] = useState<number>(entry?.mood ?? 0);
  const [note, setNote] = useState(entry?.note ?? '');
  const [saved, setSaved] = useState(false);
  const [audio, setAudio] = useState<string | undefined>(entry?.audio); // archivo ya guardado
  const [pending, setPending] = useState<string | null>(null); // grabación nueva sin guardar
  const [err, setErr] = useState('');
  const [typing, setTyping] = useState(!!entry?.note); // la voz va primero; escribir es la alternativa
  const hasContent = !!mood || !!note.trim() || !!audio || !!pending;
  const urges = state.urges.filter((u) => localDateKey(new Date(u.at)) === today);
  const helped = urges.filter((u) => (u.helped ?? 0) >= 4).length;
  const done = state.done[today]?.length ?? 0;
  const dateLabel = new Date(today + 'T12:00:00').toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: color.bg }}>
      <Header title={dateLabel} />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={{ paddingHorizontal: space(5), paddingBottom: space(16) }} keyboardShouldPersistTaps="handled">
          <Animated.View entering={enter(1)}><Title style={{ marginTop: space(3), textAlign: 'left' }}>{today === localDateKey(new Date()) ? '¿Cómo ha sido hoy?' : '¿Cómo fue ese día?'}</Title></Animated.View>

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
              Impulsos de hoy: {urges.map((u) => `${new Date(u.at).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })} (${nameOf(u.habitId).toLowerCase()})`).join(', ')}.
            </Body>
          )}

          <Animated.View entering={enter(5)}>
            <AudioNote saved={audio} pending={pending} onRecorded={(u) => { setPending(u); setSaved(false); }}
              onRemove={() => { setPending(null); setAudio(undefined); setSaved(false); }} />
            {typing ? (
              <TextInput value={note} onChangeText={(t) => { setNote(t); setSaved(false); }} multiline placeholder="¿Qué ha pasado? ¿Qué te ha ayudado?"
                placeholderTextColor={color.text2} style={s.input} maxLength={1000} textAlignVertical="top" />
            ) : (
              <Tap accessibilityRole="button" onPress={() => setTyping(true)} style={{ minHeight: 44, justifyContent: 'center', marginTop: space(2) }}>
                <Body dim style={{ fontSize: 14 }}>Prefiero escribir</Body>
              </Tap>
            )}
          </Animated.View>

          {saved && <Animated.Text entering={enter(0)} style={s.saved}>Guardado. Solo en tu teléfono.</Animated.Text>}
          <Button label={saved ? 'Volver' : 'Guardar'} disabled={!saved && !hasContent} style={{ marginTop: space(4) }}
            onPress={async () => {
              if (saved) { router.back(); return; }
              try {
                let file = audio;
                if (pending) { if (audio && audio !== `${today}.m4a`) removeAudio(audio); file = await storeAudio(today, pending); setPending(null); }
                else if (!audio && entry?.audio) removeAudio(entry.audio); // la persona quitó la nota
                setAudio(file);
                dispatch({ type: 'journal', day: today, mood, note, audio: file });
                setErr(''); setSaved(true);
              } catch { setErr('No se ha podido guardar el audio. Inténtalo de nuevo.'); }
            }} />
          {err ? <Body dim style={{ fontSize: 13, marginTop: space(2) }}>{err}</Body> : null}
          {entry && (confirmDel ? (
            <View style={{ marginTop: space(4), gap: space(2) }}>
              <Body dim>Se borra esta entrada. No se puede deshacer.</Body>
              <Button label="Sí, borrar" onPress={() => { removeAudio(entry?.audio); dispatch({ type: 'deleteJournal', day: today }); router.back(); }} />
              <Button variant="ghost" label="Cancelar" onPress={() => setConfirmDel(false)} />
            </View>
          ) : <Button variant="ghost" label="Borrar entrada" style={{ marginTop: space(3) }} onPress={() => setConfirmDel(true)} />)}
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
