// Deslizar a izquierda/derecha cambia de pestaña. Solo captura gestos claramente horizontales,
// así que el desplazamiento vertical de cada pantalla sigue funcionando.
import { useMemo, useRef } from 'react';
import { PanResponder, View } from 'react-native';
import { router, usePathname } from 'expo-router';
import * as Haptics from 'expo-haptics';

const TABS = ['/', '/fases', '/progreso', '/perfil'] as const;

export function SwipeTabs({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const idx = useRef(0);
  idx.current = Math.max(0, TABS.findIndex((t) => (t === '/' ? path === '/' || path === '/index' : path.startsWith(t))));
  const pan = useMemo(() => PanResponder.create({
    onMoveShouldSetPanResponderCapture: (_, g) => Math.abs(g.dx) > 24 && Math.abs(g.dx) > Math.abs(g.dy) * 2.2,
    onPanResponderTerminationRequest: () => false,
    onPanResponderRelease: (_, g) => {
      if (Math.abs(g.dx) < 64 && Math.abs(g.vx) < 0.6) return;
      const to = idx.current + (g.dx < 0 ? 1 : -1);
      if (to < 0 || to >= TABS.length) return;
      Haptics.selectionAsync().catch(() => {});
      router.navigate(TABS[to]);
    },
  }), []);
  return <View style={{ flex: 1 }} {...pan.panHandlers}>{children}</View>;
}
