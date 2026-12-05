// NÚCLEO: geometría abstracta que gana complejidad con cada estado (0–7).
import { useEffect } from 'react';
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import Svg, { Circle, G, Polygon } from 'react-native-svg';
import { color } from './theme.ts';

function polygon(sides: number, r: number, rot = 0): string {
  return Array.from({ length: sides }, (_, i) => {
    const a = rot + (i * 2 * Math.PI) / sides - Math.PI / 2;
    return `${100 + r * Math.cos(a)},${100 + r * Math.sin(a)}`;
  }).join(' ');
}

export function Nucleo({ stage, size = 220 }: { stage: number; size?: number }) {
  const reduce = useReducedMotion();
  const spin = useSharedValue(0);
  useEffect(() => {
    if (reduce) return;
    spin.value = withRepeat(withTiming(360, { duration: 60000, easing: Easing.linear }), -1, false);
  }, [reduce]);
  const style = useAnimatedStyle(() => ({ transform: [{ rotate: `${spin.value}deg` }] }));

  const rings = [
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
