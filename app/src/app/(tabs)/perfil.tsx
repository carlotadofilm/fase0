import { useEffect, useState } from 'react';
import { Linking, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import Animated from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import Constants from 'expo-constants';
import { milestones } from '../../core/milestones.ts';
import { NUCLEO_STATES, levelForXp, nucleoStateIndex, totalXp } from '../../core/progress.ts';
import { fulfilledDays } from '../../core/streaks.ts';
import { HABITS } from '../../content/habits.ts';
import { useStore } from '../../state/store.tsx';
import { authenticate, canUseLock, lockSupported } from '../../services/lock.ts';
import { Big, Body, Button, Label, Rule } from '../../ui/kit.tsx';
import { enter } from '../../ui/motion.tsx';
import { Insignia } from '../../ui/Insignia.tsx';
import { Nucleo } from '../../ui/Nucleo.tsx';
import { TAB_SPACE, color, font, space } from '../../ui/theme.ts';

const LIKE_LABEL: Record<string, string> = {
  movimiento: 'Moverme', concentración: 'Leer y aprender', creación: 'Crear', conexión: 'Estar con gente',
  descanso: 'Descansar', reflexión: 'Pensar y escribir', entorno: 'Ordenar mi espacio', hábitos: 'Pequeñas rutinas',
};

export default function Perfil() {
  const { state, dispatch, wipeAll } = useStore();
  const [canLock, setCanLock] = useState(false);
  const [confirmDel, setConfirmDel] = useState(false);
  useEffect(() => { canUseLock().then(setCanLock); }, []);
  const toggleLock = async () => {
    if (state.lock) { dispatch({ type: 'setLock', on: false }); return; }
    if (await authenticate('Activar el bloqueo de fase0')) dispatch({ type: 'setLock', on: true });
  };
  const p = state.profile;
  const xp = totalXp(state.xp);
  const stage = nucleoStateIndex(xp);
  const days = fulfilledDays(state.logs, state.activeHabits);
  const missions = Object.values(state.done).reduce((n, a) => n + a.length, 0);
  const since = Object.values(state.habitStart).sort()[0];
  const reached = milestones(days).filter((m) => m <= days);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: color.bg }} edges={['top']}>
      <ScrollView contentContainerStyle={{ padding: space(6), paddingBottom: TAB_SPACE }}>
        {/* Cabecera tipo perfil */}
        <Animated.View entering={enter(0)} style={s.header}>
          <View style={s.avatar}><Nucleo stage={stage} size={104} /></View>
          <View style={{ alignSelf: 'stretch' }}>
            <Text style={s.name} numberOfLines={1}>{p.name || 'Tu perfil'}</Text>
            <Text style={s.handle}>Nivel {levelForXp(xp)} · {NUCLEO_STATES[stage].name}</Text>
            {since && <Text style={s.handle}>En fase0 desde {new Date(since + 'T12:00:00').toLocaleDateString('es-ES', { day: 'numeric', month: 'long' })}</Text>}
          </View>
        </Animated.View>

        <Animated.View entering={enter(1)} style={s.stats}>
          <Big value={days} label="Días" accent />
          <Big value={missions} label="Misiones" />
          <Big value={state.urges.length} label="Impulsos" />
          <Big value={reached.length} label="Hitos" />
        </Animated.View>

        {p.motives.length > 0 && (
          <Animated.View entering={enter(2)}>
            <Text style={s.bio}>Quiero recuperar {p.motives.join(', ')}.</Text>
          </Animated.View>
        )}

        <Button variant="ghost" label="Editar perfil" style={{ marginTop: space(4) }}
          onPress={() => { dispatch({ type: 'editProfile' }); router.replace('/onboarding'); }} />

        <Rule />
        <Label>Hábitos</Label>
        <View style={s.pills}>
          {state.activeHabits.map((id) => (
            <View key={id} style={s.pill}>
              <Text style={s.pillText}>{HABITS.find((h) => h.id === id)!.name}</Text>
              <Text style={s.pillSub}>{p.goals[id] === 'dejar' ? 'Dejarlo' : 'Reducir'}</Text>
            </View>
          ))}
        </View>

        <Rule />
        <Label>Insignias</Label>
        <View style={s.pills}>
          {reached.length === 0 ? <Body dim>El primero llega con tu primer día cumplido.</Body> : reached.map((m) => (
            <Insignia key={m} days={m} size={84} />
          ))}
        </View>

        {(p.likes.length > 0 || p.triggers.length > 0 || p.moments.length > 0) && (<>
          <Rule />
          <Label>Cómo funcionas</Label>
          {p.likes.length > 0 && <Row k="Te gusta" v={p.likes.map((l) => LIKE_LABEL[l] ?? l).join(' · ')} />}
          {p.moments.length > 0 && <Row k="Momentos delicados" v={p.moments.join(' · ')} />}
          {p.triggers.length > 0 && <Row k="Desencadenantes" v={p.triggers.join(' · ')} />}
          <Row k="Tiempo por misión" v={`${p.availability} min · ${p.intensity === 'suave' ? 'actividad suave' : 'sin límite de actividad'}${p.social ? '' : ' · sin misiones sociales'}`} />
        </>)}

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
        <Label>Tu plan</Label>
        <Body dim style={{ marginTop: space(2) }}>{state.plan === 'pro' ? 'PRO activo (simulación): hasta 3 hábitos a la vez y estadísticas completas.' : 'Gratis: seguimiento diario, 1 hábito a la vez, NÚCLEO, diario, avisos y "Tengo un impulso".'}</Body>
        <Button variant={state.plan === 'pro' ? 'ghost' : 'primary'} label={state.plan === 'pro' ? 'Ver mi plan' : 'Ver fase0 PRO'} style={{ marginTop: space(3) }} onPress={() => router.push('/paywall?reason=profile')} />

        <Rule />
        <Label>Círculo de amigos · vista previa</Label>
        <Body dim style={{ marginTop: space(2) }}>Compara tus días cumpliendo con los de tus amigos sin revelar qué hábito trabaja cada uno. Mira cómo sería.</Body>
        <Button variant="ghost" label="Ver el círculo" style={{ marginTop: space(3) }} onPress={() => router.push('/circulo')} />

        <Rule />
        <Label>Club · en preparación</Label>
        <Body dim style={{ marginTop: space(2) }}>Personas que usan fase0 y quedan, conversan y se proponen objetivos juntas. Llegará después de la app.</Body>
        <Button variant="ghost" label="Quiero enterarme" style={{ marginTop: space(3) }} onPress={() => Linking.openURL('https://fase0.app/#club')} />

        <Rule />
        <Label>Privacidad</Label>
        <Body dim style={{ marginTop: space(2) }}>Tus registros, tu diario y tus impulsos se quedan en este teléfono. Sin cuenta, sin analítica.</Body>
        <Button variant="ghost" label="Cómo cuidamos tus datos" style={{ marginTop: space(3) }} onPress={() => router.push('/privacidad')} />
        {lockSupported ? (
          <>
            <Body dim style={{ marginTop: space(4) }}>{canLock ? 'Pide Face ID o el código del teléfono al abrir la app.' : 'El bloqueo necesita Face ID o un código activado en este teléfono.'}</Body>
            <Button variant="ghost" label={state.lock ? 'Bloqueo activado · desactivar' : 'Activar bloqueo'} disabled={!canLock && !state.lock} style={{ marginTop: space(3) }} onPress={toggleLock} />
          </>
        ) : (
          <Body dim style={{ marginTop: space(4), fontSize: 13 }}>El bloqueo con Face ID solo está en la app instalada, no en la vista previa web.</Body>
        )}
        {confirmDel ? (
          <View style={{ marginTop: space(4), gap: space(2) }}>
            <Body style={{ textAlign: 'center' }}>Se borrará todo de este teléfono y no se puede deshacer.</Body>
            <Button label="Sí, borrar todo" onPress={async () => { await wipeAll(); router.replace('/onboarding'); }} />
            <Button variant="ghost" label="Cancelar" onPress={() => setConfirmDel(false)} />
          </View>
        ) : (
          <Button variant="ghost" label="Borrar todos mis datos" style={{ marginTop: space(3) }} onPress={() => setConfirmDel(true)} />
        )}

        <Text style={s.version}>Prototipo v{Constants.expoConfig?.version} · no es una herramienta médica</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <View style={{ marginTop: space(4) }}>
      <Text style={s.k}>{k}</Text>
      <Body style={{ marginTop: 2 }}>{v.charAt(0).toUpperCase() + v.slice(1)}</Body>
    </View>
  );
}

const s = StyleSheet.create({
  header: { alignItems: 'center', gap: space(4), marginTop: space(4) },
  avatar: { width: 112, height: 112, borderRadius: 56, borderWidth: 1, borderColor: color.line, backgroundColor: color.surface, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  name: { textAlign: 'center', fontFamily: font.display, fontSize: 34, letterSpacing: -1.4, color: color.text },
  handle: { textAlign: 'center', fontFamily: font.body, fontSize: 14, color: color.text2, marginTop: 2 },
  stats: { flexDirection: 'row', marginTop: space(8), paddingVertical: space(5), borderTopWidth: StyleSheet.hairlineWidth, borderBottomWidth: StyleSheet.hairlineWidth, borderColor: color.line },
  bio: { textAlign: 'center', fontFamily: font.displayMedium, fontSize: 17, lineHeight: 25, color: color.text, marginTop: space(5) },
  pills: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: space(2), marginTop: space(4) },
  pill: { paddingVertical: space(3), paddingHorizontal: space(4), borderRadius: 16, backgroundColor: color.surface, borderWidth: 1, borderColor: color.line },
  pillText: { textAlign: 'center', fontFamily: font.display, fontSize: 16, color: color.text },
  pillSub: { textAlign: 'center', fontFamily: font.body, fontSize: 12, color: color.accent, marginTop: 2 },
  medal: { width: 56, height: 56, borderRadius: 28, backgroundColor: color.accent, alignItems: 'center', justifyContent: 'center' },
  medalN: { fontFamily: font.display, fontSize: 18, color: color.onAccent },
  k: { textAlign: 'center', fontFamily: font.displayMedium, fontSize: 11, letterSpacing: 1.2, textTransform: 'uppercase', color: color.text2 },
  version: { textAlign: 'center', fontFamily: font.body, fontSize: 12, color: color.text2, marginTop: space(10) },
});
