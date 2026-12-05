// NÚCLEO: geometría abstracta que gana complejidad con cada estado (0–7).
import { useEffect } from 'react';
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withSequence, withSpring, withTiming } from 'react-native-reanimated';
import Svg, { Circle, G, Polygon } from 'react-native-svg';
import { nucleoShapes, polygonPoints } from './nucleoShapes.ts';

export function Nucleo({ stage, size = 220, pulse = 0 }: { stage: number; size?: number; pulse?: number }) {
  const reduce = useReducedMotion();
  const spin = useSharedValue(0);
  const breath = useSharedValue(1);
  const kick = useSharedValue(1);
  useEffect(() => {
    if (reduce) return;
    spin.value = withRepeat(withTiming(360, { duration: 60000, easing: Easing.linear }), -1, false);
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
  const style = useAnimatedStyle(() => ({ transform: [{ rotate: `${spin.value}deg` }, { scale: breath.value * kick.value }] }));

  const shapes = nucleoShapes(stage).map((sh, i) => sh.kind === 'circle'
    ? <Circle key={i} cx={sh.cx ?? 100} cy={sh.cy ?? 100} r={sh.r} fill={sh.fill ?? 'none'} fillOpacity={sh.fill ? sh.opacity : undefined}
        stroke={sh.stroke} strokeOpacity={sh.stroke ? sh.opacity : undefined} strokeWidth={sh.width ?? 1} strokeDasharray={sh.dash} />
    : <Polygon key={i} points={polygonPoints(sh.sides, sh.r, sh.rot)} stroke={sh.stroke} strokeOpacity={sh.opacity} strokeWidth={sh.width ?? 1}
        strokeDasharray={sh.dash} strokeLinejoin="round" fill={sh.fill ?? 'none'} fillOpacity={sh.fill ? sh.fillOpacity ?? 0.1 : undefined} />);

  return (
    <Animated.View style={[{ width: size, height: size }, style]} accessibilityLabel={`NÚCLEO, estado ${stage + 1} de 8`}>
      <Svg width={size} height={size} viewBox="0 0 200 200">
        <G>{shapes}</G>
      </Svg>
    </Animated.View>
  );
}
