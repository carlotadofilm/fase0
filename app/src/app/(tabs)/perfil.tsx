import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { milestones } from '../../core/milestones.ts';
import { NUCLEO_STATES, levelForXp, nucleoStateIndex, totalXp } from '../../core/progress.ts';
import { fulfilledDays } from '../../core/streaks.ts';
import { useStore } from '../../state/store.tsx';
import { Group, Row } from '../../ui/kit.tsx';
import { Tap } from '../../ui/motion.tsx';
import { Nucleo } from '../../ui/Nucleo.tsx';
import { color, font, size, space } from '../../ui/theme.ts';
import { useTabInset } from '../../ui/useTabInset.ts';

export default function Perfil() {
  const tabInset = useTabInset();
  const { state, dispatch } = useStore();
  const p = state.profile;
  const xp = totalXp(state.xp);
  const stage = nucleoStateIndex(xp);
  const days = fulfilledDays(state.logs, state.activeHabits);
  const since = Object.values(state.habitStart).sort()[0];
  const reached = milestones(days).filter((m) => m <= days).length;
  const sinceText = since ? new Date(since + 'T12:00:00').toLocaleDateString('es-ES', { month: 'short', year: 'numeric' }) : '';

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: color.bg }} edges={['top']}>
      <ScrollView contentContainerStyle={{ paddingHorizontal: size.margin, paddingTop: space(2), paddingBottom: tabInset }} showsVerticalScrollIndicator={false}>
        <Text style={s.title}>Perfil</Text>
        <View style={s.header}>
          <Tap haptic={false} accessibilityRole="button" accessibilityLabel="Abrir NÚCLEO" onPress={() => router.push('/nucleo')}><Nucleo stage={stage} size={64} still /></Tap>
          <View style={{ flex: 1 }}>
            <Text style={s.name} numberOfLines={1}>{p.name || 'Tu perfil'}</Text>
            <Text style={s.sub}>Nivel {levelForXp(xp)} · {NUCLEO_STATES[stage].name}</Text>
            {sinceText ? <Text style={s.sub}>En fase0 desde {sinceText}</Text> : null}
          </View>
          <Tap accessibilityRole="button" onPress={() => router.push('/onboarding')} style={s.edit}><Text style={s.editText}>Editar</Text></Tap>
        </View>

        {p.motives.length > 0 && (
          <View style={s.intent}>
            <View style={s.rule} />
            <Text style={s.intentText}>Quiero recuperar {p.motives.length > 1 ? `${p.motives.slice(0, -1).join(', ')} y ${p.motives[p.motives.length - 1]}` : p.motives[0]}.</Text>
            <Text style={s.intentLabel}>Tu intención</Text>
          </View>
        )}

        <Group title="Personalización">
          <Row icon="list" title="Mis hábitos" value={String(state.activeHabits.length)} onPress={() => router.push('/habitos')} />
          <Row icon="target" title="Preferencias" value={`${p.availability} min`} onPress={() => router.push('/onboarding')} />
          <Row icon="progreso" title="Evolución de misiones" onPress={() => router.push('/evolucion')} />
          <Row icon="bell" title="Avisos" value={state.reminders.enabled ? 'Activados' : 'Desactivados'} onPress={() => router.push('/avisos')} />
          <Row icon="badge" title="Insignias" value={`${reached}`} onPress={() => router.push('/insignias')} last />
        </Group>

        <Group title="Comunidad">
          <Row icon="conexión" title="Club" value="En preparación" onPress={() => router.push('/club')} last />
        </Group>

        <Group title="Suscripción">
          <Row icon="card" title="Plan" value={state.plan === 'pro' ? 'PRO (prueba)' : 'Gratis'} onPress={() => router.push('/paywall?reason=profile')} last />
        </Group>

        <Group title="Privacidad y soporte">
          <Row icon="shield" title="Privacidad y seguridad" onPress={() => router.push('/privacidad')} />
          <Row icon="trash" title="Gestión de datos" onPress={() => router.push('/datos')} />
          <Row icon="help" title="Ayuda y contacto" onPress={() => router.push({ pathname: '/info', params: { tipo: 'ayuda' } })} />
          <Row icon="spark" title="Probar el onboarding" value="No guarda nada" onPress={() => router.push('/onboarding?demo=1')} />
          <Row icon="info" title="Acerca de fase0" onPress={() => router.push({ pathname: '/info', params: { tipo: 'acerca' } })} last />
        </Group>
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  title: { fontFamily: font.display, fontSize: 32, letterSpacing: -1.2, color: color.text },
  header: { flexDirection: 'row', alignItems: 'center', gap: space(4), marginTop: space(5) },
  name: { fontFamily: font.display, fontSize: 22, letterSpacing: -0.6, color: color.text },
  sub: { fontFamily: font.body, fontSize: 13, color: color.text2, marginTop: 1 },
  edit: { minHeight: 44, minWidth: 44, justifyContent: 'center', alignItems: 'flex-end' },
  editText: { fontFamily: font.bodyMedium, fontSize: 14, color: color.accent },
  intent: { marginTop: space(6) },
  rule: { width: 24, height: 2, backgroundColor: color.accent, marginBottom: space(3) },
  intentText: { fontFamily: font.displayMedium, fontSize: 17, lineHeight: 24, letterSpacing: -0.3, color: color.text },
  intentLabel: { fontFamily: font.body, fontSize: 12, color: color.text2, marginTop: space(1) },
});
