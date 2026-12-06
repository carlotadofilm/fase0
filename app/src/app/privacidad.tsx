// Textos de privacidad, en lenguaje llano. Sin promesas legales: pendiente de revisión profesional.
import { ScrollView, Text, View } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Body, Button, Label, Title } from '../ui/kit.tsx';
import { color, font, space } from '../ui/theme.ts';

const BLOCKS: [string, string][] = [
  ['Dónde viven tus datos', 'Todo lo que escribes (hábitos, registros, diario, impulsos) se guarda solo en este teléfono. fase0 no tiene servidor ni cuenta: no podemos verlo.'],
  ['Qué no hacemos', 'No usamos publicidad ni analítica, y no enviamos tus registros, tu diario ni tus desencadenantes a ningún servicio ni a ninguna inteligencia artificial.'],
  ['Avisos discretos', 'Los avisos son opcionales y no nombran tu hábito. Los puedes apagar cuando quieras en Perfil.'],
  ['Bloqueo', 'Puedes pedir Face ID o el código del teléfono para abrir la app (Perfil → Bloqueo). Solo funciona en la app instalada.'],
  ['Borrar todo', 'Perfil → Borrar todos mis datos elimina de este teléfono tu perfil, registros, diario e impulsos y cancela los avisos. No se puede deshacer.'],
  ['Versión de prueba', 'En esta versión de prueba los datos se guardan en el espacio privado de la app, aún sin cifrado propio. El cifrado de la base de datos llegará antes de publicar. Las copias de seguridad del teléfono podrían incluirlos: revisaremos ese comportamiento antes del lanzamiento.'],
  ['Qué es fase0', 'No es una herramienta médica ni psicológica y no diagnostica. Si sientes que esto interfiere mucho en tu vida, hablar con un profesional puede ayudarte.'],
];

export default function Privacidad() {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: color.bg }}>
      <ScrollView contentContainerStyle={{ padding: space(6), paddingBottom: space(12), gap: space(2) }}>
        <Label>Privacidad</Label>
        <Title>Tus datos son tuyos.</Title>
        {BLOCKS.map(([t, b]) => (
          <View key={t} style={{ marginTop: space(5) }}>
            <Text style={{ textAlign: 'center', fontFamily: font.display, fontSize: 17, color: color.accent, marginBottom: space(1) }}>{t}</Text>
            <Body dim>{b}</Body>
          </View>
        ))}
        <Button label="Entendido" onPress={() => router.back()} style={{ marginTop: space(8) }} />
      </ScrollView>
    </SafeAreaView>
  );
}
