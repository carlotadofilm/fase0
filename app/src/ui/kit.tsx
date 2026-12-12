import { createContext, useContext } from 'react';
import { StyleSheet, Text, View, type TextProps, type ViewStyle } from 'react-native';
import { router } from 'expo-router';
import { Icon } from './Icon.tsx';
import { Tap } from './motion.tsx';
import { color, font, radius, size, space } from './theme.ts';

/** Alineación del texto por pantalla: centrada por defecto; Hoy y Fases van a la izquierda. */
export const AlignContext = createContext<'center' | 'left'>('center');
const useAlign = () => ({ textAlign: useContext(AlignContext) } as const);

export function Label({ children, dim }: { children: React.ReactNode; dim?: boolean }) {
  return <Text style={[s.label, useAlign(), dim && { color: color.text2 }]}>{children}</Text>;
}

export function Title({ children, style, size = 'l', ...p }: TextProps & { children: React.ReactNode; size?: 'xl' | 'l' | 'm' }) {
  return <Text {...p} style={[s.title, s[size], useAlign(), style]}>{children}</Text>;
}

export function Body({ children, dim, style, ...p }: TextProps & { children: React.ReactNode; dim?: boolean }) {
  return <Text {...p} style={[s.body, useAlign(), dim && { color: color.text2 }, style]}>{children}</Text>;
}

/** Frase editorial con filete de acento. */
export function Quote({ children }: { children: React.ReactNode }) {
  const a = useAlign();
  return (
    <View style={[s.quote, a.textAlign === 'left' && { alignItems: 'flex-start' }]}>
      <View style={s.quoteRule} />
      <Text style={[s.quoteText, a]}>{children}</Text>
    </View>
  );
}

export function Big({ value, label, accent }: { value: string | number; label: string; accent?: boolean }) {
  return (
    <View style={{ flex: 1 }}>
      <Text style={[s.bigValue, useAlign(), accent && { color: color.accent }]} adjustsFontSizeToFit numberOfLines={1}>{value}</Text>
      <Text style={[s.bigLabel, useAlign()]}>{label}</Text>
    </View>
  );
}

export function Button({ label, onPress, variant = 'primary', disabled, style }: {
  label: string; onPress: () => void; variant?: 'primary' | 'ghost'; disabled?: boolean; style?: ViewStyle;
}) {
  const primary = variant === 'primary';
  return (
    <Tap
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={[s.btn, primary ? s.btnPrimary : s.btnGhost, disabled && { opacity: 0.35 }, style]}
    >
      <Text style={[s.btnText, { color: primary ? color.onAccent : color.text }]}>{label}</Text>
    </Tap>
  );
}

/** Cabecera de pantalla secundaria: volver + título. */
export function Header({ title, right }: { title?: string; right?: React.ReactNode }) {
  return (
    <View style={s.header}>
      <Tap accessibilityRole="button" accessibilityLabel="Volver" onPress={() => router.back()} style={s.back} haptic={false}><Icon name="back" size={22} tint={color.text} /></Tap>
      {title ? <Text style={s.headerTitle} numberOfLines={1}>{title}</Text> : <View style={{ flex: 1 }} />}
      <View style={{ minWidth: 44, alignItems: 'flex-end' }}>{right}</View>
    </View>
  );
}

/** Título pequeño de grupo (sin mayúsculas). */
export function Group({ title, children }: { title?: string; children: React.ReactNode }) {
  return (
    <View style={{ marginTop: space(6) }}>
      {title ? <Text style={s.group}>{title}</Text> : null}
      <View style={s.groupBody}>{children}</View>
    </View>
  );
}

/** Fila de ajustes: icono, título, estado y flecha. */
export function Row({ icon, title, value, onPress, danger, last }: { icon?: string; title: string; value?: string; onPress?: () => void; danger?: boolean; last?: boolean }) {
  const inner = (
    <>
      {icon ? <Icon name={icon} size={20} tint={danger ? '#E08A7B' : color.text2} /> : null}
      <Text style={[s.rowTitle, danger && { color: '#E08A7B' }]}>{title}</Text>
      {value ? <Text style={s.rowValue} numberOfLines={1}>{value}</Text> : null}
      {onPress ? <Icon name="chev" size={16} tint={color.line} /> : null}
    </>
  );
  const st = [s.row, !last && s.rowLine];
  return onPress ? <Tap accessibilityRole="button" accessibilityLabel={value ? `${title}, ${value}` : title} onPress={onPress} style={st}>{inner}</Tap> : <View style={st}>{inner}</View>;
}

export function Rule({ gap = 8 }: { gap?: number }) {
  return <View style={{ height: StyleSheet.hairlineWidth, backgroundColor: color.line, marginVertical: space(gap) }} />;
}

const s = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', minHeight: size.touch, paddingHorizontal: space(3), gap: space(2) },
  back: { width: size.touch, height: size.touch, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { flex: 1, textAlign: 'center', fontFamily: font.display, fontSize: 17, letterSpacing: -0.3, color: color.text },
  group: { fontFamily: font.bodyMedium, fontSize: 13, color: color.text2, marginBottom: space(2) },
  groupBody: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: color.line },
  row: { flexDirection: 'row', alignItems: 'center', gap: space(3), minHeight: size.row },
  rowLine: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: color.line },
  rowTitle: { flex: 1, fontFamily: font.body, fontSize: 16, color: color.text },
  rowValue: { fontFamily: font.body, fontSize: 14, color: color.text2, maxWidth: '45%' },
  label: { textAlign: 'center', fontFamily: font.displayMedium, fontSize: 14, letterSpacing: -0.1, color: color.text2 },
  title: { textAlign: 'center', fontFamily: font.display, color: color.text },
  xl: { fontSize: 52, lineHeight: 54, letterSpacing: -2.4 },
  l: { fontSize: 38, lineHeight: 42, letterSpacing: -1.6 },
  m: { fontSize: 26, lineHeight: 30, letterSpacing: -0.8 },
  body: { textAlign: 'center', fontFamily: font.body, fontSize: 16, lineHeight: 24, color: color.text },
  quote: { alignItems: 'center', marginVertical: space(4) },
  quoteRule: { width: 28, height: 2, backgroundColor: color.accent, marginBottom: space(3) },
  quoteText: { textAlign: 'center', fontFamily: font.displayMedium, fontSize: 17, lineHeight: 25, color: color.text2, letterSpacing: -0.2 },
  bigValue: { textAlign: 'center', fontFamily: font.display, fontSize: 34, letterSpacing: -1.4, color: color.text },
  bigLabel: { textAlign: 'center', fontFamily: font.body, fontSize: 12, color: color.text2, marginTop: 2 },
  btn: { minHeight: size.button, borderRadius: radius.control, alignItems: 'center', justifyContent: 'center', paddingHorizontal: space(5) },
  btnPrimary: { backgroundColor: color.accent },
  btnGhost: { borderWidth: 1, borderColor: color.line },
  btnText: { fontFamily: font.display, fontSize: 17, letterSpacing: -0.2 },
});

/** Cerrar: una X en el color de la marca. */
export function CloseButton({ onPress, label = 'Cerrar' }: { onPress: () => void; label?: string }) {
  return (
    <Tap accessibilityRole="button" accessibilityLabel={label} onPress={onPress} haptic={false} hitSlop={8}
      style={{ width: 40, height: 40, borderRadius: 20, borderWidth: 1, borderColor: color.accent, alignItems: 'center', justifyContent: 'center' }}>
      <Icon name="close" size={18} tint={color.accent} width={2} />
    </Tap>
  );
}
