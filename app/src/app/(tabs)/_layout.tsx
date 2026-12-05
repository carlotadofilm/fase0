import { Redirect } from 'expo-router';
import { Tabs } from 'expo-router/tabs';
import type { BottomTabBarProps } from 'expo-router/build/react-navigation/bottom-tabs/types';
import { useEffect, useMemo, useRef, useState } from 'react';
import { PanResponder, StyleSheet, Text, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withSequence, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { useStore } from '../../state/store.tsx';
import { color, font, space } from '../../ui/theme.ts';

const LEFT = space(4), PAD = space(1.5), GAP = 0;

// Barra flotante. La píldora verde se desliza a la pestaña activa; se puede arrastrar el dedo por la barra
// para cambiar de pestaña, con una vibración ligera en cada cambio y un rebote sutil al tocar.
function TabBar({ state, descriptors, navigateToTab }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const reduce = useReducedMotion();
  const [w, setW] = useState(0);
  const n = state.routes.length;
  const tabW = w > 0 ? (w - PAD * 2) / n : 0;
  const x = useSharedValue(0);
  const sc = useSharedValue(1);
  const hover = useRef(state.index);
  useEffect(() => {
    hover.current = state.index;
    x.value = reduce ? state.index * tabW : withTiming(state.index * tabW, { duration: 260, easing: Easing.out(Easing.cubic) });
  }, [state.index, tabW]);
  const pill = useAnimatedStyle(() => ({ width: tabW - GAP, transform: [{ translateX: x.value }, { scale: sc.value }] }));

  const indexAt = (pageX: number) => Math.max(0, Math.min(n - 1, Math.floor((pageX - LEFT - PAD) / Math.max(1, tabW))));
  const go = (i: number) => {
    if (i === hover.current) return;
    hover.current = i;
    Haptics.selectionAsync().catch(() => {});
    navigateToTab(state.routes[i].key);
  };
  const pan = useMemo(() => PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder: () => true,
    onPanResponderGrant: (e) => {
      if (!reduce) sc.value = withSequence(withTiming(0.94, { duration: 90 }), withTiming(1, { duration: 200 }));
      const i = indexAt(e.nativeEvent.pageX);
      if (i === hover.current) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
      go(i);
    },
    onPanResponderMove: (e) => go(indexAt(e.nativeEvent.pageX)),
  }), [tabW, n, state.routes, reduce]);

  return (
    <View style={[s.wrap, { bottom: Math.max(insets.bottom, 12) + 8 }]} accessibilityRole="tablist"
      onLayout={(e) => setW(e.nativeEvent.layout.width)} {...pan.panHandlers}>
      {tabW > 0 && <Animated.View pointerEvents="none" style={[s.pill, pill]} />}
      {state.routes.map((route, i) => {
        const focused = state.index === i;
        const label = (descriptors[route.key].options.title ?? route.name) as string;
        return (
          <View key={route.key} accessible accessibilityRole="tab" accessibilityLabel={label} accessibilityState={{ selected: focused }}
            onAccessibilityTap={() => navigateToTab(route.key)} style={s.tab}>
            <Text style={[s.label, focused && { color: color.onAccent }]}>{label}</Text>
          </View>
        );
      })}
    </View>
  );
}

export default function TabsLayout() {
  const { state } = useStore();
  if (!state.onboarded) return <Redirect href="/onboarding" />;
  return (
    <Tabs tabBar={(p) => <TabBar {...p} />} screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: color.bg } }}>
      <Tabs.Screen name="index" options={{ title: 'Hoy' }} />
      <Tabs.Screen name="fases" options={{ title: 'Fases' }} />
      <Tabs.Screen name="progreso" options={{ title: 'Progreso' }} />
      <Tabs.Screen name="perfil" options={{ title: 'Perfil' }} />
    </Tabs>
  );
}

const s = StyleSheet.create({
  wrap: {
    position: 'absolute', left: space(4), right: space(4), flexDirection: 'row', padding: PAD,
    backgroundColor: 'rgba(28,32,29,0.96)', borderRadius: 28, borderWidth: 1, borderColor: color.line,
    shadowColor: '#000', shadowOpacity: 0.4, shadowRadius: 20, shadowOffset: { width: 0, height: 8 },
  },
  tab: { flex: 1, minHeight: 56, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  pill: { position: 'absolute', left: PAD, top: PAD, bottom: PAD, borderRadius: 22, backgroundColor: color.accent },
  label: { fontFamily: font.display, fontSize: 16, letterSpacing: -0.2, color: color.text },
});
