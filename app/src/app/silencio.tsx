// Silencio: una invitación a dejar el teléfono. Sin temporizador, sin XP, sin estadísticas, sin registro.
import { StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import Animated, { FadeIn, ReduceMotion } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Tap } from '../ui/motion.tsx';
import { color, font, size, space } from '../ui/theme.ts';

const fade = (ms: number) => FadeIn.duration(1200).delay(ms).reduceMotion(ReduceMotion.System);

export default function Silencio() {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#0A0B0A' }}>
      <View style={s.wrap}>
        <Animated.Text entering={fade(300)} style={s.small}>Por ahora, no necesitas nada más.</Animated.Text>
        <Animated.Text entering={fade(2200)} style={s.big}>Deja el teléfono.{'\n'}El tiempo es tuyo.</Animated.Text>
        <Animated.Text entering={fade(4200)} style={s.small}>Sin objetivos. Sin puntos. Sin prisas.</Animated.Text>
      </View>
      <Animated.View entering={fade(5500)} style={{ alignItems: 'center', paddingBottom: space(6) }}>
        <Tap accessibilityRole="button" accessibilityLabel="Cerrar" haptic={false} onPress={() => router.back()} style={s.close}>
          <Text style={s.closeText}>Cerrar</Text>
        </Tap>
      </Animated.View>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  wrap: { flex: 1, paddingHorizontal: size.margin + space(2), justifyContent: 'center', gap: space(8) },
  big: { fontFamily: font.display, fontSize: 38, lineHeight: 42, letterSpacing: -1.4, color: color.text },
  small: { fontFamily: font.body, fontSize: 16, lineHeight: 24, color: color.text2 },
  close: { minHeight: size.touch, minWidth: 96, alignItems: 'center', justifyContent: 'center' },
  closeText: { fontFamily: font.body, fontSize: 14, color: color.text2 },
});
