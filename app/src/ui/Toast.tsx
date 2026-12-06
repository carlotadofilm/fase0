// Aviso dentro de la app (no es una notificación del sistema): baja desde arriba y se va solo.
import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeOutUp, ReduceMotion, SlideInUp } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { Insignia } from './Insignia.tsx';
import { Tap } from './motion.tsx';
import { color, font, space } from './theme.ts';

export function Toast({ days, title, body, onPress, onDone, ms = 6000 }: { days: number; title: string; body: string; onPress: () => void; onDone: () => void; ms?: number }) {
  const insets = useSafeAreaInsets();
  useEffect(() => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    const t = setTimeout(onDone, ms);
    return () => clearTimeout(t);
  }, []);
  return (
    <Animated.View entering={SlideInUp.duration(450).reduceMotion(ReduceMotion.System)} exiting={FadeOutUp.duration(300)}
      style={[s.wrap, { top: insets.top + space(2) }]} accessibilityLiveRegion="polite">
      <Tap onPress={onPress} style={s.card} accessibilityRole="button" accessibilityLabel={`${title}. ${body}. Toca para verla.`}>
        <Insignia days={days} size={48} />
        <View style={{ flex: 1 }}>
          <Text style={s.title}>{title}</Text>
          <Text style={s.body}>{body}</Text>
        </View>
        <Text style={s.cta}>Ver</Text>
      </Tap>
    </Animated.View>
  );
}

const s = StyleSheet.create({
  wrap: { position: 'absolute', left: space(4), right: space(4), zIndex: 50 },
  card: { flexDirection: 'row', alignItems: 'center', gap: space(3), padding: space(3), paddingRight: space(4), borderRadius: 22, backgroundColor: color.surface, borderWidth: 1, borderColor: color.accent },
  badge: { width: 44, height: 44, borderRadius: 22, backgroundColor: color.accent, alignItems: 'center', justifyContent: 'center' },
  badgeT: { fontSize: 20, color: color.onAccent },
  title: { fontFamily: font.display, fontSize: 16, color: color.text },
  body: { fontFamily: font.body, fontSize: 13, color: color.text2, marginTop: 2 },
  cta: { fontFamily: font.display, fontSize: 15, color: color.accent },
});
