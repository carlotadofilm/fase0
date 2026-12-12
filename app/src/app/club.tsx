// Club: en preparación. Solo dice lo que hay: nada de funciones simuladas ni fechas prometidas.
import { Linking, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Body, Button, Header } from '../ui/kit.tsx';
import { Icon } from '../ui/Icon.tsx';
import { color, font, size, space } from '../ui/theme.ts';

const IDEAS: { icon: string; title: string; text: string }[] = [
  { icon: 'conexión', title: 'Encuentros', text: 'Quedadas sin pantallas: paseos, cenas, talleres.' },
  { icon: 'chat', title: 'Consejos entre personas', text: 'Un espacio por hábito para compartir lo que funciona.' },
  { icon: 'reflexión', title: 'Lecturas y charlas', text: 'Para pensar juntos sin prisa.' },
];

export default function Club() {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: color.bg }}>
      <Header title="Club" />
      <ScrollView contentContainerStyle={{ paddingHorizontal: size.margin, paddingBottom: space(10) }}>
        <Text style={s.lead}>En preparación.</Text>
        <Body dim style={s.p}>El Club será el lado presencial y humano de fase0. Todavía no existe: esto es lo que estamos pensando.</Body>
        {IDEAS.map((x) => (
          <View key={x.title} style={s.row}>
            <View style={s.ic}><Icon name={x.icon} size={20} tint={color.accent} /></View>
            <View style={{ flex: 1 }}><Text style={s.t}>{x.title}</Text><Text style={s.d}>{x.text}</Text></View>
          </View>
        ))}
        <Button variant="ghost" label="Más en fase0.com" onPress={() => Linking.openURL('https://fase0.com')} style={{ marginTop: space(6) }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  lead: { fontFamily: font.display, fontSize: 28, letterSpacing: -0.9, color: color.text, marginTop: space(2) },
  p: { marginTop: space(2), textAlign: 'left' },
  row: { flexDirection: 'row', alignItems: 'center', gap: space(3), paddingVertical: space(4), borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: color.line, marginTop: space(2) },
  ic: { width: 40, height: 40, borderRadius: 14, backgroundColor: color.surface, alignItems: 'center', justifyContent: 'center' },
  t: { fontFamily: font.bodyMedium, fontSize: 16, color: color.text },
  d: { fontFamily: font.body, fontSize: 13, color: color.text2, marginTop: 1 },
});
