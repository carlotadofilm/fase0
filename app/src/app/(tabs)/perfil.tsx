import { Linking, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import Constants from 'expo-constants';
import { HABITS } from '../../content/habits.ts';
import { useStore } from '../../state/store.tsx';
import { Body, Button, Label, Rule, Title } from '../../ui/kit.tsx';
import { color, font, space } from '../../ui/theme.ts';

export default function Perfil() {
  const { state, dispatch } = useStore();
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: color.bg }} edges={['top']}>
      <ScrollView contentContainerStyle={{ padding: space(6) }}>
        <Label>Perfil</Label>
        <Title style={{ marginTop: space(2) }}>Tus hábitos</Title>
        {state.activeHabits.map((id) => (
          <Body key={id} style={{ marginTop: space(2) }}>· {HABITS.find((h) => h.id === id)!.name}</Body>
        ))}

        <Rule />
        <Label>Club · en preparación</Label>
        <Body dim style={{ marginTop: space(2) }}>
          Personas que usan fase0 y quedan, conversan y se proponen objetivos juntas. Llegará después de la app.
        </Body>
        <Button variant="ghost" label="Quiero enterarme" style={{ marginTop: space(3) }} onPress={() => Linking.openURL('https://fase0.com')} />

        <Rule />
        <Label>Privacidad</Label>
        <Body dim style={{ marginTop: space(2) }}>
          Tus registros se quedan en este teléfono. En esta versión de prueba no se guardan: se borran al cerrar la app.
        </Body>
        <Button variant="ghost" label="Borrar todos mis datos" style={{ marginTop: space(3) }}
          onPress={() => { dispatch({ type: 'reset' }); router.replace('/onboarding'); }} />

        <Rule />
        <Text style={s.version}>Prototipo v{Constants.expoConfig?.version} · no es una herramienta médica</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  version: { fontFamily: font.body, fontSize: 12, color: color.text2 },
});
