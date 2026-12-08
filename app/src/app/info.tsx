// Ayuda y contacto / Acerca de fase0.
import { Linking, ScrollView, StyleSheet, Text } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import Constants from 'expo-constants';
import { Body, Button, Header } from '../ui/kit.tsx';
import { color, font, size, space } from '../ui/theme.ts';

export default function Info() {
  const { tipo } = useLocalSearchParams<{ tipo?: string }>();
  const ayuda = tipo === 'ayuda';
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: color.bg }}>
      <Header title={ayuda ? 'Ayuda y contacto' : 'Acerca de fase0'} />
      <ScrollView contentContainerStyle={{ paddingHorizontal: size.margin, paddingBottom: space(10) }}>
        {ayuda ? (<>
          <Text style={s.lead}>Si algo no funciona o tienes una duda, escríbenos.</Text>
          <Button variant="ghost" label="hola@fase0.app" onPress={() => Linking.openURL('mailto:hola@fase0.app')} style={{ marginTop: space(4) }} />
          <Text style={s.h}>Apoyo profesional</Text>
          <Body dim style={s.p}>fase0 no es una herramienta médica ni psicológica. Si sientes que esto interfiere mucho en tu vida, hablar con un profesional de la salud puede ayudarte. En una urgencia, llama al 112.</Body>
        </>) : (<>
          <Text style={s.lead}>Todo empieza en cero.</Text>
          <Body dim style={s.p}>fase0 propone acciones cotidianas fuera de la pantalla para salir del piloto automático: recuperar atención, tiempo y silencio. Menos ruido. Más vida.</Body>
          <Body dim style={s.p}>No es una herramienta médica ni diagnostica nada. No hay rankings ni comparaciones, y tus datos no salen de tu teléfono.</Body>
          <Text style={s.h}>Versión</Text>
          <Body dim style={s.p}>{Constants.expoConfig?.version ?? '—'} (versión de prueba)</Body>
          <Button variant="ghost" label="fase0.app" onPress={() => Linking.openURL('https://fase0.app')} style={{ marginTop: space(6) }} />
        </>)}
      </ScrollView>
    </SafeAreaView>
  );
}
const s = StyleSheet.create({
  lead: { fontFamily: font.display, fontSize: 26, lineHeight: 30, letterSpacing: -0.8, color: color.text, marginTop: space(4) },
  h: { fontFamily: font.bodyMedium, fontSize: 13, color: color.text2, marginTop: space(6) },
  p: { textAlign: 'left', marginTop: space(3) },
});
