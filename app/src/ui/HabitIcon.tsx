// Icono de un hábito: se ve donde se trabaja con él (registro, impulso, lista de hábitos).
import { View } from 'react-native';
import { habitById } from '../content/habits.ts';
import { Icon } from './Icon.tsx';
import { color } from './theme.ts';

export function HabitIcon({ id, size = 44 }: { id: string; size?: number }) {
  const h = habitById(id);
  return (
    <View style={{ width: size, height: size, borderRadius: size * 0.32, backgroundColor: color.surface, alignItems: 'center', justifyContent: 'center' }}>
      <Icon name={h?.icon ?? 'plus'} size={Math.round(size * 0.5)} tint={color.accent} width={1.6} />
    </View>
  );
}
