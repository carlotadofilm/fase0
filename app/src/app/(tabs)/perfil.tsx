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
        <Title style={{ marginTop: space(2) }}>{state.profile.name || 'Tu perfil'}</Title>
        {state.activeHabits.map((id) => (
          <Body key={id} style={{ marginTop: space(2) }}>
            {HABITS.find((h) => h.id === id)!.name}<Text style={{ color: color.text2 }}> · {state.profile.goals[id] === 'dejar' ? 'dejarlo' : 'reducir'}</Text>
          </Body>
        ))}
        {[
          ['Momentos', state.profile.moments.join(', ')],
          ['Desencadenantes', state.profile.triggers.join(', ')],
          ['Te gusta', state.profile.likes.join(', ')],
          ['Tiempo por misión', `${state.profile.availability} min · ${state.profile.intensity === 'suave' ? 'actividad suave' : 'sin límite de actividad'}${state.profile.social ? '' : ' · sin misiones sociales'}`],
          ['Quieres recuperar', state.profile.motives.join(', ')],
        ].filter(([, v]) => v).map(([k, v]) => (
          <View key={k} style={{ marginTop: space(3) }}>
            <Text style={s.k}>{k}</Text>
            <Body>{v}</Body>
          </View>
        ))}
        <Button variant="ghost" label="Editar perfil" style={{ marginTop: space(4) }}
          onPress={() => { dispatch({ type: 'editProfile' }); router.replace('/onboarding'); }} />

        <Rule />
        <Label>Avisos</Label>
        <Body dim style={{ marginTop: space(2) }}>
          {state.reminders.enabled
            ? `Activados. Máximo ${state.reminders.maxPerDay} al día, en silencio de ${state.reminders.quietFrom} a ${state.reminders.quietTo}. Nunca nombran tus hábitos.`
            : 'Desactivados. Puedes activarlos desde Hoy.'}
        </Body>
        {state.reminders.enabled && (
          <View style={{ flexDirection: 'row', gap: space(2), marginTop: space(3) }}>
            {[1, 2, 3].map((n) => (
              <Button key={n} variant={state.reminders.maxPerDay === n ? 'primary' : 'ghost'} label={`${n} al día`} style={{ flex: 1 }}
                onPress={() => dispatch({ type: 'setReminders', patch: { maxPerDay: n } })} />
            ))}
          </View>
        )}
        {state.reminders.enabled && (
          <Button variant="ghost" label="Desactivar avisos" style={{ marginTop: space(2) }} onPress={() => dispatch({ type: 'setReminders', patch: { enabled: false } })} />
        )}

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
  k: { fontFamily: font.displayMedium, fontSize: 11, letterSpacing: 1, textTransform: 'uppercase', color: color.text2 },
  version: { fontFamily: font.body, fontSize: 12, color: color.text2 },
});
