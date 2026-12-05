// Texto que se escribe letra a letra sin mover nada: el hueco final ya está reservado.
import { useEffect, useState } from 'react';
import { Text, type StyleProp, type TextStyle } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';

export function Typewriter({ text, style, delay = 0, speed = 38, onDone }: {
  text: string; style?: StyleProp<TextStyle>; delay?: number; speed?: number; onDone?: () => void;
}) {
  const reduce = useReducedMotion();
  const [n, setN] = useState(reduce ? text.length : 0);
  useEffect(() => {
    if (reduce) { setN(text.length); onDone?.(); return; }
    setN(0);
    let i = 0, t: ReturnType<typeof setInterval> | undefined;
    const start = setTimeout(() => {
      t = setInterval(() => { i++; setN(i); if (i >= text.length) { clearInterval(t); onDone?.(); } }, speed);
    }, delay);
    return () => { clearTimeout(start); if (t) clearInterval(t); };
  }, [text, reduce]);
  return (
    <Text style={style} accessibilityLabel={text}>
      {text.slice(0, n)}
      <Text style={{ color: 'transparent' }}>{text.slice(n)}</Text>
    </Text>
  );
}
