import { Pressable, StyleSheet, Text, View, type TextProps, type ViewStyle } from 'react-native';
import * as Haptics from 'expo-haptics';
import { color, font, space } from './theme.ts';

export function Label({ children }: { children: React.ReactNode }) {
  return <Text style={s.label}>{children}</Text>;
}

export function Title({ children, style, ...p }: TextProps & { children: React.ReactNode }) {
  return <Text {...p} style={[s.title, style]}>{children}</Text>;
}

export function Body({ children, dim, style, ...p }: TextProps & { children: React.ReactNode; dim?: boolean }) {
  return <Text {...p} style={[s.body, dim && { color: color.text2 }, style]}>{children}</Text>;
}

export function Button({ label, onPress, variant = 'primary', disabled, style }: {
  label: string; onPress: () => void; variant?: 'primary' | 'ghost'; disabled?: boolean; style?: ViewStyle;
}) {
  const primary = variant === 'primary';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={() => { Haptics.selectionAsync(); onPress(); }}
      style={({ pressed }) => [s.btn, primary ? s.btnPrimary : s.btnGhost, (pressed || disabled) && { opacity: disabled ? 0.35 : 0.7 }, style]}
    >
      <Text style={[s.btnText, { color: primary ? color.onAccent : color.text }]}>{label}</Text>
    </Pressable>
  );
}

export function Rule() {
  return <View style={{ height: StyleSheet.hairlineWidth, backgroundColor: color.line, marginVertical: space(4) }} />;
}

const s = StyleSheet.create({
  label: { fontFamily: font.displayMedium, fontSize: 11, letterSpacing: 1.6, textTransform: 'uppercase', color: color.accent },
  title: { fontFamily: font.display, fontSize: 34, letterSpacing: -1.2, color: color.text, lineHeight: 38 },
  body: { fontFamily: font.body, fontSize: 16, lineHeight: 24, color: color.text },
  btn: { minHeight: 52, borderRadius: 12, alignItems: 'center', justifyContent: 'center', paddingHorizontal: space(5) },
  btnPrimary: { backgroundColor: color.accent },
  btnGhost: { borderWidth: 1, borderColor: color.line },
  btnText: { fontFamily: font.bodyMedium, fontSize: 16 },
});
