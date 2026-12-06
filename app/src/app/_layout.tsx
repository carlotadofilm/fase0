import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useFonts, SpaceGrotesk_500Medium, SpaceGrotesk_600SemiBold } from '@expo-google-fonts/space-grotesk';
import { Inter_400Regular, Inter_500Medium } from '@expo-google-fonts/inter';
import { AppState, Text, View } from 'react-native';
import { useEffect, useRef, useState } from 'react';
import { StoreProvider, useStore } from '../state/store.tsx';
import { authenticate, lockSupported } from '../services/lock.ts';
import { Button } from '../ui/kit.tsx';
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
        <Stack.Screen name="impulso" options={{ presentation: 'modal' }} />
        <Stack.Screen name="diario" options={{ presentation: 'modal' }} />
        <Stack.Screen name="paywall" options={{ presentation: 'modal' }} />
        <Stack.Screen name="circulo" options={{ presentation: 'modal' }} />
        <Stack.Screen name="privacidad" options={{ presentation: 'modal' }} />
      </Stack>
      </Gate>
    </StoreProvider>
  );
}

/** Espera a cargar lo guardado y, si el bloqueo está activo, pide Face ID / código al abrir y al volver. */
function Gate({ children }: { children: React.ReactNode }) {
  const { state, hydrated } = useStore();
  const wants = lockSupported && state.lock;
  const [locked, setLocked] = useState(true);
  const busy = useRef(false);
  const unlock = async () => {
    if (busy.current) return;
    busy.current = true;
    const ok = await authenticate();
    busy.current = false;
    if (ok) setLocked(false);
  };
  useEffect(() => { if (hydrated && wants && locked) unlock(); }, [hydrated, wants]);
  useEffect(() => {
    if (!wants) return;
    const sub = AppState.addEventListener('change', (st) => { if (st === 'background') setLocked(true); else if (st === 'active') unlock(); });
    return () => sub.remove();
  }, [wants]);
  if (!hydrated) return <View style={{ flex: 1, backgroundColor: color.bg }} />;
  if (wants && locked) {
    return (
      <View style={{ flex: 1, backgroundColor: color.bg, alignItems: 'center', justifyContent: 'center', padding: space(6), gap: space(4) }}>
        <Text style={{ fontFamily: font.display, fontSize: 44, letterSpacing: -2, color: color.text }}>fase0<Text style={{ color: color.accent }}>.</Text></Text>
        <Button label="Desbloquear" onPress={unlock} />
      </View>
    );
  }
  return <>{children}</>;
}
