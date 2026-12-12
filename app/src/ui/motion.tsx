// Movimiento ligero y con propósito. Respeta "Reducir movimiento" del sistema.
import { useEffect, useRef } from 'react';
import { Pressable, StyleSheet, Text, View, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';
import Animated, {
  Easing, FadeIn, FadeInDown, FadeOutUp, ReduceMotion, useAnimatedStyle, useReducedMotion, useSharedValue,
  withRepeat, withSequence, withSpring, withTiming,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { Icon } from './Icon.tsx';
import { color, font, space } from './theme.ts';

/** Entrada escalonada para listas y bloques. */
export const enter = (i = 0) => FadeInDown.duration(420).delay(80 * i).reduceMotion(ReduceMotion.System);
export const fade = (i = 0) => FadeIn.duration(500).delay(80 * i).reduceMotion(ReduceMotion.System);

/** Barra de progreso que se llena con suavidad. */
export function ProgressBar({ value, width = 160 }: { value: number; width?: number | `${number}%` }) {
  const v = useSharedValue(0);
  useEffect(() => { v.value = withTiming(Math.max(0, Math.min(1, value)), { duration: 700, easing: Easing.out(Easing.cubic) }); }, [value]);
  const st = useAnimatedStyle(() => ({ width: `${v.value * 100}%` }));
  return (
    <View style={{ height: 3, width, backgroundColor: color.line, borderRadius: 2, overflow: 'hidden' }}>
      <Animated.View style={[{ height: 3, backgroundColor: color.accent }, st]} />
    </View>
  );
}

/** Chip seleccionable con pequeño rebote al marcarse. */
export function Chip({ label, on, onPress }: { label: string; on: boolean; onPress: () => void }) {
  const sc = useSharedValue(1);
  const st = useAnimatedStyle(() => ({ transform: [{ scale: sc.value }] }));
  return (
    <Animated.View style={st}>
      <Pressable
        accessibilityRole="checkbox"
        accessibilityState={{ checked: on }}
        onPress={() => {
          Haptics.selectionAsync();
          sc.value = withSequence(withTiming(0.97, { duration: 80 }), withTiming(1, { duration: 160 }));
          onPress();
        }}
        style={[s.chip, on && { borderColor: color.accent, backgroundColor: 'rgba(209,250,101,0.08)' }]}
      >
        <Text style={[s.chipText, on && { color: color.accent }]}>{label}</Text>
      </Pressable>
    </Animated.View>
  );
}

/** "+80 XP" que sube y se desvanece. */
export function XpBurst({ amount }: { amount: number }) {
  return (
    <Animated.Text entering={FadeInDown.duration(300).reduceMotion(ReduceMotion.System)} exiting={FadeOutUp.duration(600)} style={s.burst}>
      +{amount} XP
    </Animated.Text>
  );
}

/** Círculo que respira: 4 s inhalar, 4 s exhalar. */
export function Breath({ size = 220 }: { size?: number }) {
  const reduce = useReducedMotion();
  const v = useSharedValue(0.6);
  useEffect(() => {
    if (reduce) return;
    v.value = withRepeat(withSequence(
      withTiming(1, { duration: 4000, easing: Easing.inOut(Easing.sin) }),
      withTiming(0.6, { duration: 4000, easing: Easing.inOut(Easing.sin) }),
    ), -1, false);
  }, [reduce]);
  const st = useAnimatedStyle(() => ({ transform: [{ scale: v.value }], opacity: 0.25 + (v.value - 0.6) }));
  return <Animated.View style={[{ position: 'absolute', width: size, height: size, borderRadius: size / 2, borderWidth: 1, borderColor: color.accent }, st]} />;
}

const s = StyleSheet.create({
  chip: { minHeight: 44, paddingHorizontal: space(4), borderRadius: 22, borderWidth: 1, borderColor: color.line, justifyContent: 'center' },
  chipText: { fontFamily: font.bodyMedium, fontSize: 15, color: color.text },
  burst: { position: 'absolute', right: 0, top: -18, width: 90, textAlign: 'right', fontFamily: font.display, fontSize: 14, color: color.accent },
});

/** Fila de opción a ancho completo, estilo editorial, con marca circular. */
export function Option({ label, hint, on, onPress, i = 0, icon }: { label: string; hint?: string; on: boolean; onPress: () => void; i?: number; icon?: string }) {
  const sc = useSharedValue(1);
  const st = useAnimatedStyle(() => ({ transform: [{ scale: sc.value }] }));
  return (
    <Animated.View entering={fade(i * 0.4)} style={st}>
      <Pressable
        accessibilityRole="checkbox"
        accessibilityState={{ checked: on }}
        onPress={() => {
          Haptics.selectionAsync();
          sc.value = withSequence(withTiming(0.985, { duration: 80 }), withTiming(1, { duration: 160 }));
          onPress();
        }}
        style={[o.row, on && o.rowOn]}
      >
        <View style={{ width: 26, alignItems: 'center' }}>{icon ? <Icon name={icon} size={22} tint={on ? color.accent : color.text2} /> : null}</View>
        <View style={{ flex: 1, paddingHorizontal: space(2) }}>
          <Text style={[o.label, on && { color: color.accent }]}>{label}</Text>
          {hint ? <Text style={o.hint}>{hint}</Text> : null}
        </View>
        <View style={[o.mark, on && o.markOn]}>{on && <View style={o.dot} />}</View>
      </Pressable>
    </Animated.View>
  );
}

const o = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', minHeight: 64, paddingVertical: space(3), borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: color.line },
  rowOn: {},
  label: { textAlign: 'center', fontFamily: font.display, fontSize: 21, letterSpacing: -0.5, color: color.text },
  hint: { textAlign: 'center', fontFamily: font.body, fontSize: 13, color: color.text2, marginTop: 2 },
  mark: { width: 26, height: 26, borderRadius: 13, borderWidth: 1.5, borderColor: color.text2, alignItems: 'center', justifyContent: 'center' },
  markOn: { borderColor: color.accent },
  dot: { width: 12, height: 12, borderRadius: 6, backgroundColor: color.accent },
});

/** Pulsable con un rebote corto y sutil y una vibración ligera. Úsalo para cualquier botón. */
export function Tap({ style, onPress, onPressIn, onPressOut, haptic = true, children, ...p }: Omit<PressableProps, 'style'> & { style?: StyleProp<ViewStyle>; haptic?: boolean }) {
  const reduce = useReducedMotion();
  const sc = useSharedValue(1);
  const st = useAnimatedStyle(() => ({ transform: [{ scale: sc.value }] }));
  return (
    <Animated.View style={[st, flatOuter(style)]}>
      <Pressable
        {...p}
        onPressIn={(e) => { if (!reduce) sc.value = withTiming(0.96, { duration: 90 }); onPressIn?.(e); }}
        onPressOut={(e) => { sc.value = withTiming(1, { duration: 180, easing: Easing.out(Easing.quad) }); onPressOut?.(e); }}
        onPress={(e) => { if (haptic) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {}); onPress?.(e); }}
        style={innerStyle(style)}
      >
        {children}
      </Pressable>
    </Animated.View>
  );
}
// El contenedor animado recibe solo lo que afecta al lugar que ocupa; el resto va al pulsable.
const OUTER = ['flex', 'alignSelf', 'margin', 'marginTop', 'marginBottom', 'marginLeft', 'marginRight', 'marginHorizontal', 'marginVertical', 'width', 'position', 'top', 'left', 'right', 'bottom'];
function flatOuter(style: StyleProp<ViewStyle>) {
  const f = (StyleSheet.flatten(style) ?? {}) as Record<string, unknown>;
  const o: Record<string, unknown> = {};
  for (const k of OUTER) if (k in f) o[k] = f[k];
  return o as ViewStyle;
}
function innerStyle(style: StyleProp<ViewStyle>) {
  const f = { ...((StyleSheet.flatten(style) ?? {}) as Record<string, unknown>) };
  for (const k of OUTER) delete f[k];
  if ('width' in (StyleSheet.flatten(style) ?? {}) || 'flex' in (StyleSheet.flatten(style) ?? {})) f.flexGrow = 1;
  return f as ViewStyle;
}

/** Círculo de confirmación: hay que mantenerlo pulsado un momento. Evita marcar por error o a la carrera.
 *  Con lector de pantalla basta una pulsación (accesibilidad). */
export function HoldCheck({ done, onConfirm, label, ms = 1100 }: { done: boolean; onConfirm: () => void; label: string; ms?: number }) {
  const fill = useSharedValue(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const fillStyle = useAnimatedStyle(() => ({ transform: [{ scale: fill.value }], opacity: 0.25 + fill.value * 0.75 }));
  const cancel = () => {
    if (timer.current) { clearTimeout(timer.current); timer.current = null; }
    fill.value = withTiming(0, { duration: 220 });
  };
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);
  return (
    <Pressable
      accessibilityRole="checkbox" accessibilityState={{ checked: done }} accessibilityLabel={label}
      accessibilityHint="Mantén pulsado para confirmar" onAccessibilityTap={() => { if (!done) onConfirm(); }}
      disabled={done} hitSlop={10}
      onPressIn={() => {
        fill.value = withTiming(1, { duration: ms, easing: Easing.linear });
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
        timer.current = setTimeout(() => { timer.current = null; Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {}); onConfirm(); }, ms);
      }}
      onPressOut={cancel}
      style={[h.ring, done && h.ringOn]}
    >
      {!done && <Animated.View style={[h.fill, fillStyle]} />}
      {done && <Text style={h.tick}>✓</Text>}
    </Pressable>
  );
}
const h = StyleSheet.create({
  ring: { width: 30, height: 30, borderRadius: 15, borderWidth: 1.5, borderColor: color.text2, alignItems: 'center', justifyContent: 'center', overflow: 'hidden', marginTop: 0 },
  ringOn: { backgroundColor: color.accent, borderColor: color.accent },
  fill: { position: 'absolute', width: 30, height: 30, borderRadius: 15, backgroundColor: color.accent },
  tick: { fontFamily: font.display, fontSize: 14, color: color.onAccent },
});

/** Casilla que se confirma con un toque: háptico suave, un latido breve y el check aparece. Accesible con VoiceOver. */
export const UNDO_HOLD_MS = 5000; // misiones
export const HABIT_UNDO_HOLD_MS = 7000; // registro de hábitos

export function TapCheck({ done, onConfirm, onUndo, label, size = 28, holdMs = UNDO_HOLD_MS }: { done: boolean; onConfirm: () => void; onUndo?: () => void; label: string; size?: number; holdMs?: number }) {
  const reduce = useReducedMotion();
  const sc = useSharedValue(1);
  const hold = useSharedValue(0); // 0..1 mientras se mantiene pulsado para deshacer
  const st = useAnimatedStyle(() => ({ transform: [{ scale: sc.value }], opacity: 1 - 0.65 * hold.value }));
  const canUndo = done && !!onUndo;
  return (
    <Pressable
      accessibilityRole="checkbox" accessibilityState={{ checked: done }} accessibilityLabel={canUndo ? `${label}. Mantén pulsado ${Math.round(holdMs / 1000)} segundos para deshacer` : label}
      accessibilityActions={canUndo ? [{ name: 'undo', label: 'Deshacer' }] : undefined}
      onAccessibilityAction={(e) => { if (e.nativeEvent.actionName === 'undo') onUndo?.(); }}
      disabled={done && !canUndo} hitSlop={8}
      delayLongPress={holdMs}
      onPressIn={() => { if (canUndo) hold.value = withTiming(1, { duration: holdMs, easing: Easing.linear }); }}
      onPressOut={() => { hold.value = withTiming(0, { duration: 150 }); }}
      onLongPress={() => { if (canUndo) { Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {}); onUndo?.(); } }}
      onPress={() => {
        if (done) return;
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
        if (!reduce) sc.value = withSequence(withTiming(1.25, { duration: 110 }), withTiming(1, { duration: 200 }));
        onConfirm();
      }}
      style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}
    >
      <Animated.View style={[{ width: size, height: size, borderRadius: size / 2, borderWidth: 1.5, borderColor: done ? color.accent : color.text2, backgroundColor: done ? color.accent : 'transparent', alignItems: 'center', justifyContent: 'center' }, st]}>
        {done ? <Animated.View entering={FadeIn.duration(180).reduceMotion(ReduceMotion.System)}><Icon name="check" size={size - 12} tint={color.onAccent} width={2.4} /></Animated.View> : null}
      </Animated.View>
    </Pressable>
  );
}
