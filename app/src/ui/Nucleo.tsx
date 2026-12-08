// NÚCLEO: geometría abstracta que gana complejidad con cada estado (0–7).
import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withSequence, withSpring, withTiming } from 'react-native-reanimated';
import Svg, { Circle, Ellipse, G } from 'react-native-svg';
import { nucleoShapes } from './nucleoShapes.ts';

export function Nucleo({ stage, size = 220, pulse = 0, still = false }: { stage: number; size?: number; pulse?: number; still?: boolean }) {
  const reducedSystem = useReducedMotion();
  const reduce = reducedSystem || still;
  const spin = useSharedValue(0);
  const spinB = useSharedValue(0);
  const breath = useSharedValue(1);
  const kick = useSharedValue(1);
  useEffect(() => {
    if (reduce) return;
    // Dos capas de órbitas girando en sentidos opuestos y a ritmos distintos: el NÚCLEO nunca está quieto, pero siempre suave.
    spin.value = withRepeat(withTiming(360, { duration: 90000, easing: Easing.linear }), -1, false);
    spinB.value = withRepeat(withTiming(-360, { duration: 140000, easing: Easing.linear }), -1, false);
    breath.value = withRepeat(withSequence(
      withTiming(1.035, { duration: 3200, easing: Easing.inOut(Easing.sin) }),
      withTiming(1, { duration: 3200, easing: Easing.inOut(Easing.sin) }),
    ), -1, false);
  }, [reduce]);
  // Cada vez que cambia `pulse` (p. ej. al completar una misión) el NÚCLEO late una vez.
  useEffect(() => {
    if (reduce || pulse === 0) return;
    kick.value = withSequence(withTiming(1.12, { duration: 140 }), withSpring(1, { damping: 6 }));
  }, [pulse, reduce]);
  const style = useAnimatedStyle(() => ({ transform: [{ scale: breath.value * kick.value }] }));
  const styleA = useAnimatedStyle(() => ({ transform: [{ rotate: `${spin.value}deg` }] }));
  const styleB = useAnimatedStyle(() => ({ transform: [{ rotate: `${spinB.value}deg` }] }));

  const all = nucleoShapes(stage);
  let ei = 0;
  const layer = all.map((sh) => (sh.kind === 'ellipse' ? (ei++ % 2) : 2));
  const render = (want: number) => all.map((sh, i) => (layer[i] !== want ? null : renderShape(sh, i)));
  const renderShape = (sh: (typeof all)[number], i: number) => {
    if (sh.kind === 'ellipse') return <Ellipse key={i} cx={100} cy={100} rx={sh.rx} ry={sh.ry} rotation={sh.rot} origin="100, 100" stroke={sh.stroke} strokeWidth={sh.width} strokeOpacity={sh.opacity} fill="none" />;
    return <Circle key={i} cx={sh.cx} cy={sh.cy} r={sh.r} fill={sh.fill ?? 'none'} fillOpacity={sh.fillOpacity} stroke={sh.stroke} strokeWidth={sh.width} strokeDasharray={sh.dash} strokeOpacity={sh.opacity} />;
  };

  const box = { position: 'absolute' as const, width: size, height: size };
  const svg = (want: number) => <Svg width={size} height={size} viewBox="0 0 200 200"><G>{render(want)}</G></Svg>;
  return (
    <Animated.View style={[{ width: size, height: size }, style]} accessibilityLabel={`NÚCLEO, estado ${stage + 1} de 8`}>
      <Animated.View style={[box, styleA]}>{svg(0)}</Animated.View>
      <Animated.View style={[box, styleB]}>{svg(1)}</Animated.View>
      <View style={box}>{svg(2)}</View>
    </Animated.View>
  );
}
