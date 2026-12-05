import { Pressable, StyleSheet, Text, View, type TextProps, type ViewStyle } from 'react-native';
import * as Haptics from 'expo-haptics';
import { color, font, space } from './theme.ts';

export function Label({ children, dim }: { children: React.ReactNode; dim?: boolean }) {
  return <Text style={[s.label, dim && { color: color.text2 }]}>{children}</Text>;
}

export function Title({ children, style, size = 'l', ...p }: TextProps & { children: React.ReactNode; size?: 'xl' | 'l' | 'm' }) {
  return <Text {...p} style={[s.title, s[size], style]}>{children}</Text>;
}

export function Body({ children, dim, style, ...p }: TextProps & { children: React.ReactNode; dim?: boolean }) {
  return <Text {...p} style={[s.body, dim && { color: color.text2 }, style]}>{children}</Text>;
}

/** Frase editorial con filete de acento. */
export function Quote({ children }: { children: React.ReactNode }) {
  return (
    <View style={s.quote}>
      <View style={s.quoteRule} />
      <Text style={s.quoteText}>{children}</Text>
    </View>
  );
}

export function Big({ value, label, accent }: { value: string | number; label: string; accent?: boolean }) {
  return (
    <View style={{ flex: 1 }}>
      <Text style={[s.bigValue, accent && { color: color.accent }]} adjustsFontSizeToFit numberOfLines={1}>{value}</Text>
      <Text style={s.bigLabel}>{label}</Text>
    </View>
  );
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
      style={({ pressed }) => [s.btn, primary ? s.btnPrimary : s.btnGhost, (pressed || disabled) && { opacity: disabled ? 0.35 : 0.75 }, style]}
    >
      <Text style={[s.btnText, { color: primary ? color.onAccent : color.text }]}>{label}</Text>
    </Pressable>
  );
}

export function Rule({ gap = 8 }: { gap?: number }) {
  return <View style={{ height: StyleSheet.hairlineWidth, backgroundColor: color.line, marginVertical: space(gap) }} />;
}

const s = StyleSheet.create({
  label: { textAlign: 'center', fontFamily: font.displayMedium, fontSize: 12, letterSpacing: 1.8, textTransform: 'uppercase', color: color.accent },
  title: { textAlign: 'center', fontFamily: font.display, color: color.text },
  xl: { fontSize: 52, lineHeight: 54, letterSpacing: -2.4 },
  l: { fontSize: 38, lineHeight: 42, letterSpacing: -1.6 },
  m: { fontSize: 26, lineHeight: 30, letterSpacing: -0.8 },
  body: { textAlign: 'center', fontFamily: font.body, fontSize: 16, lineHeight: 24, color: color.text },
  quote: { alignItems: 'center', marginVertical: space(4) },
  quoteRule: { width: 28, height: 2, backgroundColor: color.accent, marginBottom: space(3) },
  quoteText: { textAlign: 'center', fontFamily: font.displayMedium, fontSize: 17, lineHeight: 25, color: color.text2, letterSpacing: -0.2 },
  bigValue: { textAlign: 'center', fontFamily: font.display, fontSize: 34, letterSpacing: -1.4, color: color.text },
  bigLabel: { textAlign: 'center', fontFamily: font.displayMedium, fontSize: 11, letterSpacing: 1.2, textTransform: 'uppercase', color: color.text2, marginTop: 2 },
  btn: { minHeight: 58, borderRadius: 16, alignItems: 'center', justifyContent: 'center', paddingHorizontal: space(5) },
  btnPrimary: { backgroundColor: color.accent },
  btnGhost: { borderWidth: 1, borderColor: color.line },
  btnText: { fontFamily: font.display, fontSize: 17, letterSpacing: -0.2 },
});
