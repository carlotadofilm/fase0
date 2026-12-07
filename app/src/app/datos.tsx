// Gestión de datos: qué se guarda y cómo borrarlo todo.
import { useState } from 'react';
import { ScrollView, Text, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useStore } from '../state/store.tsx';
import { Body, Button, Header } from '../ui/kit.tsx';
import { color, font, size, space } from '../ui/theme.ts';

export default function Datos() {
  const { wipeAll } = useStore();
  const [confirm, setConfirm] = useState(false);
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: color.bg }}>
      <Header title="Gestión de datos" />
      <ScrollView contentContainerStyle={{ paddingHorizontal: size.margin, paddingBottom: space(10) }}>
        <Text style={s.h}>Qué se guarda</Text>
        <Body dim style={s.p}>Tus hábitos, registros, misiones, diario e impulsos. Solo en este teléfono: no hay cuenta ni servidor y nada se envía a analítica, publicidad ni IA.</Body>
        <Text style={s.h}>Borrarlo todo</Text>
        <Body dim style={s.p}>Elimina todo lo guardado y los avisos programados. No se puede deshacer.</Body>
        {confirm ? (
          <>
            <Body style={[s.p, { marginTop: space(6) }]}>¿Seguro? Se borrará todo.</Body>
            <Button label="Sí, borrar todo" onPress={async () => { await wipeAll(); router.replace('/onboarding'); }} style={{ marginTop: space(3) }} />
            <Button variant="ghost" label="Cancelar" onPress={() => setConfirm(false)} style={{ marginTop: space(2) }} />
          </>
        ) : (
          <Button variant="ghost" label="Borrar todos mis datos" onPress={() => setConfirm(true)} style={{ marginTop: space(6) }} />
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
const s = StyleSheet.create({
  h: { fontFamily: font.bodyMedium, fontSize: 13, color: color.text2, marginTop: space(6) },
  p: { textAlign: 'left', marginTop: space(2) },
});
