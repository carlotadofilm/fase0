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
  const lockedRef = useRef(true);
  const leftAt = useRef(0);
  lockedRef.current = locked;
  const unlock = async () => {
    if (busy.current || !lockedRef.current) return;
    busy.current = true;
    const ok = await authenticate();
    setTimeout(() => { busy.current = false; }, 800);
    if (ok) setLocked(false);
  };
  useEffect(() => { if (hydrated && wants && locked) unlock(); }, [hydrated, wants]);
  useEffect(() => {
    if (!wants) return;
    // Solo se bloquea tras estar en segundo plano de verdad (no cuando sale el aviso de Face ID).
    const sub = AppState.addEventListener('change', (st) => {
      if (busy.current) return;
      if (st === 'background') leftAt.current = Date.now();
      else if (st === 'active' && leftAt.current && Date.now() - leftAt.current > 20000) { leftAt.current = 0; setLocked(true); setTimeout(unlock, 50); }
      else if (st === 'active') leftAt.current = 0;
    });
    return () => sub.remove();
  }, [wants]);
  useEffect(() => { if (!wants) setLocked(false); else if (!hydrated) setLocked(true); }, [wants]);
  if (!hydrated) return <Splash />;
  if (wants && locked) {
    return (
      <View style={{ flex: 1, backgroundColor: color.bg, alignItems: 'center', justifyContent: 'center', padding: space(6), gap: space(8) }}>
        <Logo />
        <Button label="Desbloquear" onPress={unlock} />
      </View>
    );
  }
  return <>{children}</>;
}

/** Logo f0: la f en blanco, el 0 en verde. */
function Logo({ size = 72 }: { size?: number }) {
  return (
    <Text style={{ fontFamily: font.display, fontSize: size, letterSpacing: -size / 18, color: color.text }}>f<Text style={{ color: color.accent }}>0</Text></Text>
  );
}

function Splash() {
  return <View style={{ flex: 1, backgroundColor: color.bg, alignItems: 'center', justifyContent: 'center' }}><Logo size={88} /></View>;
}
