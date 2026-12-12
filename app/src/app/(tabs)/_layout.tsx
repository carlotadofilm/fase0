import { Redirect } from 'expo-router';
import { Tabs } from 'expo-router/tabs';
import type { BottomTabBarProps } from 'expo-router/build/react-navigation/bottom-tabs/types';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Icon } from '../../ui/Icon.tsx';
import * as Haptics from 'expo-haptics';
import { useStore } from '../../state/store.tsx';
import { color, font, size, space } from '../../ui/theme.ts';
import { useTabBarBottom } from '../../ui/useTabInset.ts';
import { SwipeTabs } from '../../ui/SwipeTabs.tsx';

// Barra flotante compacta: superficie oscura, borde fino; la pestaña activa en verde con una superficie apenas más clara.
function TabBar({ state, descriptors, navigateToTab }: BottomTabBarProps) {
  const bottom = useTabBarBottom();
  return (
    <View style={[s.wrap, { bottom }]} accessibilityRole="tablist">
      {state.routes.map((route, i) => {
        const focused = state.index === i;
        const label = (descriptors[route.key].options.title ?? route.name) as string;
        const tint = focused ? color.accent : color.text2;
        return (
          <Pressable key={route.key} accessibilityRole="tab" accessibilityLabel={label} accessibilityState={{ selected: focused }}
            onPress={() => { if (!focused) { Haptics.selectionAsync().catch(() => {}); navigateToTab(route.key); } }}
            style={[s.tab, focused && s.tabOn]}>
            <Icon name={route.name === 'index' ? 'hoy' : route.name} size={22} tint={tint} />
            <Text style={[s.label, { color: tint }]}>{label}</Text>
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
    <SwipeTabs><Tabs tabBar={(p) => <TabBar {...p} />} screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: color.bg } }}>
      <Tabs.Screen name="index" options={{ title: 'Hoy' }} />
      <Tabs.Screen name="fases" options={{ title: 'Fases' }} />
      <Tabs.Screen name="progreso" options={{ title: 'Progreso' }} />
      <Tabs.Screen name="perfil" options={{ title: 'Perfil' }} />
    </Tabs></SwipeTabs>
  );
}

const s = StyleSheet.create({
  wrap: {
    position: 'absolute', left: space(5), right: space(5), height: size.tabBar, flexDirection: 'row', padding: 4, gap: 2,
    backgroundColor: color.surface, borderRadius: 29, borderWidth: StyleSheet.hairlineWidth, borderColor: color.line,
  },
  tab: { flex: 1, borderRadius: 25, alignItems: 'center', justifyContent: 'center', gap: 2 },
  tabOn: { backgroundColor: '#262B27' },
  label: { fontFamily: font.bodyMedium, fontSize: 11 },
});
