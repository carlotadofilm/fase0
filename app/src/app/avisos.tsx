// Avisos: opt-in, discretos (nunca nombran el hábito), con límite diario y horas de silencio.
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { askPermission, nativeNotifications } from '../services/notifications.ts';
import { useStore } from '../state/store.tsx';
import { Body, Button, Group, Header, Row } from '../ui/kit.tsx';
import { Tap } from '../ui/motion.tsx';
import { color, font, size, space } from '../ui/theme.ts';

export default function Avisos() {
  const { state, dispatch } = useStore();
  const r = state.reminders;
  const enable = async () => {
    const ok = nativeNotifications ? await askPermission() : true;
    if (ok) dispatch({ type: 'setReminders', patch: { enabled: true } });
  };
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: color.bg }}>
      <Header title="Avisos" />
      <ScrollView contentContainerStyle={{ paddingHorizontal: size.margin, paddingBottom: space(10) }}>
        <Body dim style={{ textAlign: 'left', marginTop: space(2) }}>Un aviso discreto por misión y uno de cierre de día. Nunca dicen de qué hábito se trata.</Body>
        {!r.enabled ? (
          <Button label="Activar avisos" onPress={enable} style={{ marginTop: space(6) }} />
        ) : (<>
          <Group title="Máximo al día">
            <View style={s.opts}>
              {[1, 2, 3].map((n) => (
                <Tap key={n} accessibilityRole="radio" accessibilityState={{ selected: r.maxPerDay === n }} onPress={() => dispatch({ type: 'setReminders', patch: { maxPerDay: n } })} style={[s.opt, r.maxPerDay === n && { borderColor: color.accent }]}>
                  <Text style={[s.optText, r.maxPerDay === n && { color: color.accent }]}>{n}</Text>
                </Tap>
              ))}
            </View>
          </Group>
          <Group title="Silencio">
            <Row title="Sin avisos entre" value={`${r.quietFrom} y ${r.quietTo}`} last />
          </Group>
          <Button variant="ghost" label="Desactivar avisos" style={{ marginTop: space(6) }} onPress={() => dispatch({ type: 'setReminders', patch: { enabled: false } })} />
          {!nativeNotifications && <Body dim style={{ fontSize: 12, marginTop: space(3), textAlign: 'left' }}>En la vista previa web los avisos no se envían; sí en la app del móvil.</Body>}
        </>)}
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  opts: { flexDirection: 'row', gap: space(2), paddingTop: space(3) },
  opt: { flex: 1, minHeight: size.button, borderRadius: 16, borderWidth: 1, borderColor: color.line, alignItems: 'center', justifyContent: 'center' },
  optText: { fontFamily: font.display, fontSize: 20, color: color.text },
});
