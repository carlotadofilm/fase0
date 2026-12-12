// Deslizador sencillo (sin dependencias nativas). Valores enteros con paso; accesible con ajuste de VoiceOver.
import { useRef, useState } from 'react';
import { PanResponder, View, type LayoutChangeEvent } from 'react-native';
import * as Haptics from 'expo-haptics';
import { color } from './theme.ts';

type Props = { value: number; min?: number; max?: number; step?: number; onChange: (v: number) => void; label: string; unit?: string };

export function Slider({ value, min = 0, max = 100, step = 5, onChange, label, unit = '' }: Props) {
  const [w, setW] = useState(1);
  const wRef = useRef(1);
  const last = useRef(value);
  const props = useRef({ min, max, step, onChange });
  props.current = { min, max, step, onChange };
  const setFrom = (x: number) => {
    const { min: lo, max: hi, step: st, onChange: cb } = props.current;
    const raw = lo + Math.min(1, Math.max(0, x / wRef.current)) * (hi - lo);
    const v = Math.round(raw / st) * st;
    if (v !== last.current) { last.current = v; Haptics.selectionAsync().catch(() => {}); cb(v); }
  };
  const pan = useRef(PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder: () => true,
    onPanResponderTerminationRequest: () => false,
    onPanResponderGrant: (e) => setFrom(e.nativeEvent.locationX),
    onPanResponderMove: (e) => setFrom(e.nativeEvent.locationX),
  })).current;
  const pct = (value - min) / (max - min);
  const x = pct * w;
  return (
    <View
      accessible accessibilityRole="adjustable" accessibilityLabel={label} accessibilityValue={{ min, max, now: value, text: `${value}${unit}` }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={(e) => onChange(Math.min(max, Math.max(min, value + (e.nativeEvent.actionName === 'increment' ? step : -step))))}
      onLayout={(e: LayoutChangeEvent) => { wRef.current = e.nativeEvent.layout.width; setW(e.nativeEvent.layout.width); }}
      style={{ height: 44, justifyContent: 'center' }} {...pan.panHandlers}
    >
      <View pointerEvents="none" style={{ height: 3, borderRadius: 2, backgroundColor: color.line }} />
      <View pointerEvents="none" style={{ position: 'absolute', left: 0, width: x, height: 3, borderRadius: 2, backgroundColor: color.accent }} />
      <View pointerEvents="none" style={{ position: 'absolute', left: Math.max(0, Math.min(w - 22, x - 11)), width: 22, height: 22, borderRadius: 11, backgroundColor: color.accent }} />
    </View>
  );
}
