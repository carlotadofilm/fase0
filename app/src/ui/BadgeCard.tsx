// Insignia como carta: aparece repartida con un giro sutil; al tocarla se abre su explicación.
import { useEffect, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';
import { remainingDays } from '../core/text.ts';
import { Insignia } from './Insignia.tsx';
import { Button } from './kit.tsx';
import { Tap } from './motion.tsx';
import type { BadgeState } from './badgeShapes.ts';
import { color, font, space } from './theme.ts';

export function BadgeCard({ days, state, size, index = 0, currentDays }: { days: number; state: BadgeState; size: number; index?: number; currentDays: number }) {
  const [open, setOpen] = useState(false);
  const p = useSharedValue(0);
  useEffect(() => { p.value = withDelay(index * 70, withTiming(1, { duration: 520, easing: Easing.out(Easing.cubic) })); }, []);
  const st = useAnimatedStyle(() => ({
    opacity: p.value,
    transform: [{ translateY: (1 - p.value) * 18 }, { rotate: `${(1 - p.value) * (index % 2 ? 5 : -5)}deg` }, { scale: 0.94 + 0.06 * p.value }],
  }));
  return (
    <>
      <Animated.View style={[{ marginBottom: space(2) }, st]}>
        <Tap onPress={() => setOpen(true)} accessibilityRole="button" accessibilityLabel={`Insignia de ${days} días`}>
          <Insignia days={days} state={state} size={size} />
        </Tap>
      </Animated.View>
      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <Pressable style={s.backdrop} onPress={() => setOpen(false)}>
          <Pressable style={s.sheet} onPress={() => {}}>
            <Insignia days={days} state={state === 'hidden' ? 'next' : state} size={200} />
            {state !== 'on' && <View style={{ alignSelf: 'stretch', height: 3, borderRadius: 2, backgroundColor: color.line, marginTop: space(4) }}><View style={{ width: `${Math.min(100, (currentDays / days) * 100)}%`, height: 3, borderRadius: 2, backgroundColor: color.accent }} /></View>}
            <Text style={s.title}>{days === 1 ? 'Día 1' : `${days} días cumpliendo`}</Text>
            <Text style={s.body}>{explain(days, state, currentDays)}</Text>
            <Button variant="ghost" label="Cerrar" onPress={() => setOpen(false)} style={{ alignSelf: 'stretch', marginTop: space(4) }} />
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
}

function explain(days: number, state: BadgeState, current: number) {
  if (state === 'on') return 'Conseguida. Es tuya y no se pierde, aunque tengas un tropiezo.';
  const left = Math.max(0, days - current);
  return `Se consigue al sumar ${days} ${days === 1 ? 'día' : 'días'} cumpliendo. Llevas ${current} de ${days}. ${remainingDays(left)}. Los días no tienen que ser seguidos.`;
}

const s = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.72)', alignItems: 'center', justifyContent: 'center', padding: space(6) },
  sheet: { width: '100%', maxWidth: 360, borderRadius: 28, backgroundColor: color.surface, borderWidth: 1, borderColor: color.line, padding: space(6), alignItems: 'center' },
  title: { fontFamily: font.display, fontSize: 24, letterSpacing: -0.8, color: color.text, marginTop: space(4), textAlign: 'center' },
  body: { fontFamily: font.body, fontSize: 15, lineHeight: 22, color: color.text2, marginTop: space(2), textAlign: 'center' },
});
