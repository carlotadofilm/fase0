// Celebración a pantalla completa al alcanzar un hito de días.
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, FadeInDown, ReduceMotion, ZoomIn } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { nextMilestone } from '../core/milestones.ts';
import { Body, Button, Label } from './kit.tsx';
import { Nucleo } from './Nucleo.tsx';
import { color, font, space } from './theme.ts';

const LINES: Record<number, string> = {
  1: 'El primer día es el que nadie ve. Ya está hecho.',
  3: 'Tres días eligiendo. Empieza a notarse.',
  7: 'Una semana. El automatismo ya no decide solo.',
  14: 'Dos semanas. Estás construyendo algo tuyo.',
  21: 'Tres semanas. Lo que era esfuerzo empieza a ser costumbre.',
  30: 'Un mes. Mira cuánto tiempo has recuperado.',
};

export function Milestone({ day, onClose }: { day: number; onClose: () => void }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    const steps = Math.min(day, 30);
    let i = 0;
    const t = setInterval(() => { i++; setN(Math.round((day * i) / steps)); if (i >= steps) clearInterval(t); }, 40);
    return () => clearInterval(t);
  }, [day]);
  return (
    <Animated.View entering={FadeIn.duration(400)} style={s.wrap} accessibilityViewIsModal>
      <Animated.View entering={ZoomIn.duration(700).reduceMotion(ReduceMotion.System)} style={{ alignItems: 'center' }}>
        <Nucleo stage={Math.min(7, Math.floor(Math.log2(day + 1)))} size={220} pulse={day} />
      </Animated.View>
      <Label>Hito alcanzado</Label>
      <Text style={s.num}>{n}</Text>
      <Text style={s.unit}>{day === 1 ? 'día cumpliendo' : 'días cumpliendo'}</Text>
      <Animated.View entering={FadeInDown.delay(900).duration(600)}>
        <Body dim style={{ textAlign: 'center', marginTop: space(4), fontSize: 17 }}>{LINES[day] ?? 'Sigues eligiendo. Eso es lo que cuenta.'}</Body>
        <Body dim style={{ textAlign: 'center', marginTop: space(2), fontSize: 13 }}>Siguiente hito: día {nextMilestone(day)}</Body>
      </Animated.View>
      <View style={{ alignSelf: 'stretch', marginTop: space(10) }}><Button label="Seguir" onPress={onClose} /></View>
    </Animated.View>
  );
}

const s = StyleSheet.create({
  wrap: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: color.bg, alignItems: 'center', justifyContent: 'center', padding: space(8), zIndex: 10 },
  num: { fontFamily: font.display, fontSize: 140, lineHeight: 140, letterSpacing: -8, color: color.accent, marginTop: space(2) },
  unit: { fontFamily: font.display, fontSize: 22, color: color.text, letterSpacing: -0.5 },
});
