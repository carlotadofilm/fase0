// Detalle de una misión: explicación breve, cómo hacerla, duración, cuándo y confirmar con un toque.
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { localDateKey } from '../core/dates.ts';
import { ANCHORS } from '../core/reminders.ts';
import { MISSIONS } from '../content/missions.ts';
import { useStore } from '../state/store.tsx';
import { Body, Button, Header } from '../ui/kit.tsx';
import { Icon } from '../ui/Icon.tsx';
import { Tap } from '../ui/motion.tsx';
import { color, font, size, space } from '../ui/theme.ts';

const WHY: Record<string, string> = {
  movimiento: 'Mover el cuerpo, sin pantalla delante, ocupa el rato que solía llenar el automatismo.',
  concentración: 'Una sola cosa a la vez, sin saltar de una pantalla a otra.',
  entorno: 'Cambiar el entorno hace más fácil elegir sin esfuerzo.',
  conexión: 'Estar con otras personas en persona, sin pantallas de por medio.',
  creación: 'Hacer algo con las manos o con la cabeza, sin consumir.',
  descanso: 'Descansar no necesita justificarse. Es parte del día.',
  reflexión: 'Poner en palabras lo que pasa ayuda a verlo desde fuera.',
  hábitos: 'Una rutina pequeña y repetible pesa más que un gran esfuerzo aislado.',
};

export default function Mision() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { state, dispatch } = useStore();
  const today = localDateKey(new Date());
  const m = MISSIONS.find((x) => x.id === id);
  const done = (state.done[today] ?? []).includes(id ?? '');
  const swapsLeft = 3 - (state.swapped[today] ?? []).length;
  const plan = id ? state.plans[today]?.[id] : undefined;
  if (!m) return null;
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: color.bg }}>
      <Header />
      <ScrollView contentContainerStyle={{ paddingHorizontal: size.margin, paddingBottom: space(8) }}>
        <View style={s.cat}><Icon name={m.category} size={18} tint={color.text2} /><Text style={s.catText}>{m.category[0].toUpperCase() + m.category.slice(1)} · {m.minutes} min · +{m.xp} XP</Text></View>
        <Text style={s.title}>{m.title}</Text>
        <Text style={s.lead}>{m.detail}</Text>
        <Text style={s.h}>Por qué</Text>
        <Body dim style={s.p}>{WHY[m.category] ?? ''}</Body>
        <Text style={s.h}>Cuándo la harás</Text>
        <View style={s.anchors}>
          {ANCHORS.map((a) => (
            <Tap key={a.id} onPress={() => dispatch({ type: 'planMission', id: m.id, day: today, anchor: plan === a.id ? null : a.id })} style={[s.anchor, plan === a.id && { borderColor: color.accent }]}>
              <Text style={[s.anchorText, plan === a.id && { color: color.accent }]}>{a.id}</Text>
            </Tap>
          ))}
        </View>
        <Body dim style={{ fontSize: 12, marginTop: space(2) }}>Opcional. Si activas los avisos, te recordaremos solo a esa hora.</Body>
      </ScrollView>
      <View style={s.bottom}>
        {done ? (
          <Button variant="ghost" label="Hecha. Volver" onPress={() => router.back()} />
        ) : (<>
          <Button label="Marcar como hecha" onPress={() => { Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {}); dispatch({ type: 'completeMission', id: m.id, xp: m.xp, day: today }); router.back(); }} />
          {swapsLeft > 0 && (
            <Tap accessibilityRole="button" onPress={() => { dispatch({ type: 'swapMission', id: m.id, day: today }); router.back(); }} style={s.swap}>
              <Text style={s.swapText}>Cambiar de misión</Text>
            </Tap>
          )}
        </>)}
      </View>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  cat: { flexDirection: 'row', alignItems: 'center', gap: space(2), marginTop: space(4) },
  catText: { fontFamily: font.body, fontSize: 13, color: color.text2 },
  title: { fontFamily: font.display, fontSize: 32, lineHeight: 36, letterSpacing: -1.2, color: color.text, marginTop: space(3) },
  lead: { fontFamily: font.body, fontSize: 17, lineHeight: 26, color: color.text, marginTop: space(3) },
  h: { fontFamily: font.bodyMedium, fontSize: 13, color: color.text2, marginTop: space(8) },
  p: { textAlign: 'left', marginTop: space(2) },
  anchors: { flexDirection: 'row', flexWrap: 'wrap', gap: space(2), marginTop: space(3) },
  anchor: { minHeight: 40, paddingHorizontal: space(4), borderRadius: 20, borderWidth: 1, borderColor: color.line, justifyContent: 'center' },
  anchorText: { fontFamily: font.body, fontSize: 14, color: color.text },
  bottom: { paddingHorizontal: size.margin, paddingBottom: space(4), gap: space(1) },
  swap: { minHeight: size.touch, alignItems: 'center', justifyContent: 'center' },
  swapText: { fontFamily: font.body, fontSize: 14, color: color.text2 },
});
