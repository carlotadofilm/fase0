// NÚCLEO: geometría abstracta que gana complejidad con cada estado (0–7).
import { useEffect } from 'react';
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withSequence, withSpring, withTiming } from 'react-native-reanimated';
import Svg, { Circle, G, Polygon } from 'react-native-svg';
import { color } from './theme.ts';

function polygon(sides: number, r: number, rot = 0): string {
  return Array.from({ length: sides }, (_, i) => {
    const a = rot + (i * 2 * Math.PI) / sides - Math.PI / 2;
    return `${100 + r * Math.cos(a)},${100 + r * Math.sin(a)}`;
  }).join(' ');
}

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

  const rings = [
    stage === 0 && <Circle key="o0" cx={100} cy={100} r={34} stroke={color.text} strokeOpacity={0.18} strokeWidth={1} strokeDasharray="2 5" fill="none" />,
    stage === 0 && <Circle key="o1" cx={100} cy={66} r={2.5} fill={color.text} fillOpacity={0.5} />,
    stage >= 1 && <Circle key="r1" cx={100} cy={100} r={34} stroke={color.accent} strokeOpacity={0.9} strokeWidth={1.2} fill="none" />,
    stage >= 2 && <Polygon key="p3" points={polygon(3, 58)} stroke={color.text} strokeOpacity={0.55} strokeWidth={1} fill="none" />,
    stage >= 3 && <Polygon key="p4" points={polygon(4, 62, Math.PI / 4)} stroke={color.text} strokeOpacity={0.4} strokeWidth={1} fill="none" />,
    stage >= 4 && <Polygon key="p6" points={polygon(6, 74)} stroke={color.accent} strokeOpacity={0.5} strokeWidth={1} fill="none" />,
    stage >= 5 && <Circle key="r2" cx={100} cy={100} r={84} stroke={color.text} strokeOpacity={0.25} strokeWidth={1} strokeDasharray="2 6" fill="none" />,
    stage >= 6 && <Polygon key="p8" points={polygon(8, 92, Math.PI / 8)} stroke={color.text} strokeOpacity={0.3} strokeWidth={1} fill="none" />,
    stage >= 7 && <Polygon key="p12" points={polygon(12, 97)} stroke={color.accent} strokeOpacity={0.7} strokeWidth={1.2} fill="none" />,
  ];

  return (
    <Animated.View style={[{ width: size, height: size }, style]} accessibilityLabel={`NÚCLEO, estado ${stage + 1} de 8`}>
      <Svg width={size} height={size} viewBox="0 0 200 200">
        <G>
          {rings}
          <Circle cx={100} cy={100} r={stage === 0 ? 6 : 10} fill={color.accent} />
        </G>
      </Svg>
    </Animated.View>
  );
}
