import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useFonts, SpaceGrotesk_500Medium, SpaceGrotesk_600SemiBold } from '@expo-google-fonts/space-grotesk';
import { Inter_400Regular, Inter_500Medium } from '@expo-google-fonts/inter';
import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import { StoreProvider, useStore } from '../state/store.tsx';
import { font, space } from '../ui/theme.ts';
import { color } from '../ui/theme.ts';

export default function RootLayout() {
  const [loaded] = useFonts({ SpaceGrotesk_500Medium, SpaceGrotesk_600SemiBold, Inter_400Regular, Inter_500Medium });
  if (!loaded) return <View style={{ flex: 1, backgroundColor: color.bg }} />;
  return (
    <StoreProvider>
      <StatusBar style="light" />
      <Gate>
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: color.bg } }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="onboarding" options={{ gestureEnabled: false }} />
        <Stack.Screen name="impulso" options={{ presentation: 'fullScreenModal', animation: 'fade' }} />
        <Stack.Screen name="silencio" options={{ presentation: 'fullScreenModal', animation: 'fade' }} />
        <Stack.Screen name="mision" options={{ presentation: 'modal' }} />
        <Stack.Screen name="nucleo" options={{ presentation: 'modal' }} />
        <Stack.Screen name="registro" />
        <Stack.Screen name="evolucion" />
        <Stack.Screen name="club" />
        <Stack.Screen name="diario" />
        <Stack.Screen name="entrada" />
        <Stack.Screen name="dia" />
        <Stack.Screen name="paywall" options={{ presentation: 'modal' }} />
        <Stack.Screen name="privacidad" options={{ presentation: 'modal' }} />
      </Stack>
      </Gate>
    </StoreProvider>
  );
}

/** Espera a cargar lo guardado antes de mostrar la app. */
function Gate({ children }: { children: React.ReactNode }) {
  const { hydrated } = useStore();
  const [minShown, setMinShown] = useState(false); // el logo se ve un instante aunque cargue rápido
  useEffect(() => { const t = setTimeout(() => setMinShown(true), 900); return () => clearTimeout(t); }, []);
  if (!hydrated || !minShown) return <Splash />;
  return <>{children}</>;
}

/** Logo f0: la f en blanco, el 0 en verde. */
function Logo({ size = 72 }: { size?: number }) {
  return (
    <Text style={{ fontFamily: font.display, fontSize: size, letterSpacing: -size / 18, color: color.text }}>f<Text style={{ color: color.accent }}>0</Text></Text>
  );
}

/** Pantalla de carga: solo el logo, que respira suavemente. */
function Splash() {
  const reduce = useReducedMotion();
  const o = useSharedValue(1);
  useEffect(() => {
    if (!reduce) o.value = withRepeat(withSequence(withTiming(0.45, { duration: 900, easing: Easing.inOut(Easing.sin) }), withTiming(1, { duration: 900, easing: Easing.inOut(Easing.sin) })), -1, false);
  }, [reduce]);
  const st = useAnimatedStyle(() => ({ opacity: o.value }));
  return <View style={{ flex: 1, backgroundColor: color.bg, alignItems: 'center', justifyContent: 'center' }}><Animated.View style={st}><Logo size={88} /></Animated.View></View>;
}
