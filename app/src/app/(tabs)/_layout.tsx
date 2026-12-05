import { Redirect } from 'expo-router';
import { Tabs } from 'expo-router/tabs';
import type { BottomTabBarProps } from 'expo-router/build/react-navigation/bottom-tabs/types';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { useStore } from '../../state/store.tsx';
import { color, font, space } from '../../ui/theme.ts';

// Barra flotante, más alta y separada del borde inferior.
function TabBar({ state, descriptors, navigateToTab }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[s.wrap, { bottom: Math.max(insets.bottom, 12) + 8 }]} accessibilityRole="tablist">
      {state.routes.map((route, i) => {
        const focused = state.index === i;
        const label = (descriptors[route.key].options.title ?? route.name) as string;
        return (
          <Pressable key={route.key} accessibilityRole="tab" accessibilityState={{ selected: focused }}
            onPress={() => { Haptics.selectionAsync(); if (!focused) navigateToTab(route.key); }}
            style={[s.tab, focused && s.tabOn]}>
            <Text style={[s.label, focused && { color: color.onAccent }]}>{label}</Text>
          </Pressable>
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
    position: 'absolute', left: space(4), right: space(4), flexDirection: 'row', gap: space(1), padding: space(1.5),
    backgroundColor: 'rgba(28,32,29,0.96)', borderRadius: 28, borderWidth: 1, borderColor: color.line,
    shadowColor: '#000', shadowOpacity: 0.4, shadowRadius: 20, shadowOffset: { width: 0, height: 8 },
  },
  tab: { flex: 1, minHeight: 56, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  tabOn: { backgroundColor: color.accent },
  label: { fontFamily: font.display, fontSize: 16, letterSpacing: -0.2, color: color.text },
});
