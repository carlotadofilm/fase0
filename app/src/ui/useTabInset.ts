import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { size } from './theme.ts';

/** Distancia entre el borde inferior de la pantalla y la parte baja de la barra flotante. */
export function useTabBarBottom() {
  const { bottom } = useSafeAreaInsets();
  return Math.max(bottom, 12) + 4;
}

/** Relleno inferior para que ningún contenido quede detrás de la barra flotante. */
export function useTabInset() {
  return useTabBarBottom() + size.tabBar + 24;
}
