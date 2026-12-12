// Deslizar a izquierda/derecha cambia de pestaña. Solo captura gestos claramente horizontales,
// así que el desplazamiento vertical de cada pantalla sigue funcionando.
// dx/dy se calculan desde el punto donde empezó el toque (no desde gestureState, que en el móvil
// acumula movimientos de scrolls anteriores y hacía fallar el gesto).
import { useMemo, useRef } from 'react';
import { PanResponder, View } from 'react-native';
import { router, usePathname } from 'expo-router';
import * as Haptics from 'expo-haptics';

const TABS = ['/', '/fases', '/progreso', '/perfil'] as const;

export function SwipeTabs({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const idx = useRef(0);
  idx.current = Math.max(0, TABS.findIndex((t) => (t === '/' ? path === '/' || path === '/index' : path.startsWith(t))));
  const start = useRef({ x: 0, y: 0, t: 0 });
  const pan = useMemo(() => PanResponder.create({
    onStartShouldSetPanResponderCapture: (e) => {
      start.current = { x: e.nativeEvent.pageX, y: e.nativeEvent.pageY, t: Date.now() };
      return false;
    },
    onMoveShouldSetPanResponderCapture: (e) => {
      const dx = e.nativeEvent.pageX - start.current.x;
      const dy = e.nativeEvent.pageY - start.current.y;
      return Math.abs(dx) > 28 && Math.abs(dx) > Math.abs(dy) * 1.8;
    },
    onPanResponderTerminationRequest: () => false,
    onPanResponderRelease: (e) => {
      const dx = e.nativeEvent.pageX - start.current.x;
      const dy = e.nativeEvent.pageY - start.current.y;
      if (Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
      const to = idx.current + (dx < 0 ? 1 : -1);
      if (to < 0 || to >= TABS.length) return;
      Haptics.selectionAsync().catch(() => {});
      router.navigate(TABS[to]);
    },
  }), []);
  return <View style={{ flex: 1 }} {...pan.panHandlers}>{children}</View>;
}
