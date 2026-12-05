// Onboarding: crea el perfil para adaptar las misiones. Todo es opcional salvo la edad y los hábitos.
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import Animated, { FadeInRight, ReduceMotion } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { localDateKey } from '../core/dates.ts';
import { EMPTY_PROFILE, type Availability, type Goal, type Moment, type Motive, type Profile, type Trigger } from '../core/profile.ts';
import { HABITS, MAX_ACTIVE_HABITS } from '../content/habits.ts';
import { useStore } from '../state/store.tsx';
import { missionsFor } from '../state/useTodayMissions.ts';
import { Body, Button, Label, Title } from '../ui/kit.tsx';
import { Chip, ProgressBar, enter } from '../ui/motion.tsx';
import { Nucleo } from '../ui/Nucleo.tsx';
import { color, font, space } from '../ui/theme.ts';

const MOMENTS: Moment[] = ['mañana', 'tarde', 'noche', 'madrugada'];
const TRIGGERS: Trigger[] = ['aburrimiento', 'estrés', 'soledad', 'cansancio', 'en la cama', 'tras usar el móvil'];
const LIKES: { id: string; label: string }[] = [
  { id: 'movimiento', label: 'Moverme' }, { id: 'concentración', label: 'Leer y aprender' }, { id: 'creación', label: 'Crear' },
  { id: 'conexión', label: 'Estar con gente' }, { id: 'descanso', label: 'Descansar' }, { id: 'reflexión', label: 'Pensar y escribir' },
  { id: 'entorno', label: 'Ordenar mi espacio' }, { id: 'hábitos', label: 'Pequeñas rutinas' },
];
const TIMES: { v: Availability; label: string }[] = [{ v: 5, label: '5 min' }, { v: 15, label: '15 min' }, { v: 30, label: '30 min' }, { v: 60, label: '1 hora o más' }];
const MOTIVES: Motive[] = ['tiempo', 'concentración', 'dormir mejor', 'relaciones', 'sentirme dueño de mí'];

const toggle = <T,>(list: T[], v: T, max = 99) => (list.includes(v) ? list.filter((x) => x !== v) : list.length < max ? [...list, v] : list);

export default function Onboarding() {
  const { state, dispatch } = useStore();
  const editing = state.activeHabits.length > 0;
  const [step, setStep] = useState(editing ? 1 : 0);
  const [habits, setHabits] = useState<string[]>(state.activeHabits);
  const [p, setP] = useState<Profile>(editing ? state.profile : EMPTY_PROFILE);
  const set = (patch: Partial<Profile>) => setP((x) => ({ ...x, ...patch }));

  const steps = ['edad', 'nombre', 'hábitos', 'objetivo', 'momentos', 'desencadenantes', 'gustos', 'tiempo', 'motivo', 'plan'] as const;
  const kind = steps[step];
  const total = steps.length - 2; // sin contar bienvenida ni plan
  const next = () => setStep((s) => Math.min(s + 1, steps.length - 1));
  const back = () => setStep((s) => Math.max(s - 1, 0));

  const plan = useMemo(() => (kind === 'plan' ? missionsFor(localDateKey(new Date()), habits, p) : []), [kind, habits, p]);
  const finish = () => { dispatch({ type: 'finishOnboarding', habits, profile: p }); router.replace('/'); };

  const canNext =
    kind === 'hábitos' ? habits.length > 0 :
    kind === 'objetivo' ? habits.every((h) => p.goals[h]) : true;
  const optional = ['nombre', 'momentos', 'desencadenantes', 'gustos', 'motivo'].includes(kind);

  if (kind === 'edad') {
    return (
      <SafeAreaView style={s.safe}>
        <View style={s.wrap}>
          <View style={{ flex: 1, justifyContent: 'center', gap: space(4) }}>
            <Animated.View entering={enter(0)} style={{ alignItems: 'flex-start' }}><Nucleo stage={0} size={120} /></Animated.View>
            <Animated.Text entering={enter(1)} style={s.logo}>fase0<Text style={{ color: color.accent }}>.</Text></Animated.Text>
            <Animated.View entering={enter(2)}><Title>Deja de vivir{'\n'}en automático.</Title></Animated.View>
            <Animated.View entering={enter(3)}><Body dim>Todo empieza en cero.</Body></Animated.View>
          </View>
          <Body dim style={{ fontSize: 13, marginBottom: space(4) }}>
            fase0 es para personas adultas. No es una herramienta médica ni psicológica.
          </Body>
          <Button label="Tengo 18 años o más" onPress={next} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={s.safe}>
      <View style={s.top}>
        <Pressable onPress={back} hitSlop={12} accessibilityRole="button"><Text style={s.link}>Atrás</Text></Pressable>
        {kind !== 'plan' && <ProgressBar value={step / total} width={120} />}
        {optional ? <Pressable onPress={next} hitSlop={12}><Text style={s.link}>Saltar</Text></Pressable> : <View style={{ width: 40 }} />}
      </View>

      <ScrollView contentContainerStyle={s.body} keyboardShouldPersistTaps="handled">
        <Animated.View key={kind} entering={FadeInRight.duration(380).reduceMotion(ReduceMotion.System)}>
          {kind === 'nombre' && (<>
            <Label>Tu perfil</Label>
            <Title style={s.h}>¿Cómo quieres{'\n'}que te llamemos?</Title>
            <Body dim>Un nombre o un apodo. Se queda en tu teléfono.</Body>
            <TextInput value={p.name ?? ''} onChangeText={(t) => set({ name: t.slice(0, 30) })} placeholder="Opcional"
              placeholderTextColor={color.text2} style={s.input} autoCapitalize="words" returnKeyType="next" onSubmitEditing={next} />
          </>)}

          {kind === 'hábitos' && (<>
            <Label>Hábitos</Label>
            <Title style={s.h}>¿Qué automatismo{'\n'}quieres cambiar?</Title>
            <Body dim>Elige hasta {MAX_ACTIVE_HABITS}. Mejor pocos y en serio.</Body>
            <View style={s.chips}>
              {HABITS.map((h, i) => (
                <Animated.View key={h.id} entering={enter(i * 0.5)}>
                  <Chip label={h.name} on={habits.includes(h.id)} onPress={() => setHabits((x) => toggle(x, h.id, MAX_ACTIVE_HABITS))} />
                </Animated.View>
              ))}
            </View>
          </>)}

          {kind === 'objetivo' && (<>
            <Label>Objetivo</Label>
            <Title style={s.h}>¿Reducir o dejar?</Title>
            <Body dim>Puedes cambiarlo cuando quieras. Las dos opciones valen.</Body>
            {habits.map((id, i) => (
              <Animated.View key={id} entering={enter(i)} style={{ marginTop: space(6) }}>
                <Text style={s.sub}>{HABITS.find((h) => h.id === id)!.name}</Text>
                <View style={[s.chips, { marginTop: space(2) }]}>
                  {(['reducir', 'dejar'] as Goal[]).map((g) => (
                    <Chip key={g} label={g === 'reducir' ? 'Reducir' : 'Dejarlo'} on={p.goals[id] === g} onPress={() => set({ goals: { ...p.goals, [id]: g } })} />
                  ))}
                </View>
              </Animated.View>
            ))}
          </>)}

          {kind === 'momentos' && (<>
            <Label>Momentos</Label>
            <Title style={s.h}>¿Cuándo suele{'\n'}pasarte?</Title>
            <Body dim>Marca todos los que encajen.</Body>
            <View style={s.chips}>{MOMENTS.map((m) => <Chip key={m} label={cap(m)} on={p.moments.includes(m)} onPress={() => set({ moments: toggle(p.moments, m) })} />)}</View>
          </>)}

          {kind === 'desencadenantes' && (<>
            <Label>Desencadenantes</Label>
            <Title style={s.h}>¿Qué lo{'\n'}dispara?</Title>
            <Body dim>Saberlo es la mitad del trabajo.</Body>
            <View style={s.chips}>{TRIGGERS.map((t) => <Chip key={t} label={cap(t)} on={p.triggers.includes(t)} onPress={() => set({ triggers: toggle(p.triggers, t) })} />)}</View>
          </>)}

          {kind === 'gustos' && (<>
            <Label>Lo que te gusta</Label>
            <Title style={s.h}>¿Con qué{'\n'}disfrutas?</Title>
            <Body dim>Tus misiones saldrán sobre todo de aquí.</Body>
            <View style={s.chips}>{LIKES.map((l) => <Chip key={l.id} label={l.label} on={p.likes.includes(l.id)} onPress={() => set({ likes: toggle(p.likes, l.id) })} />)}</View>
          </>)}

          {kind === 'tiempo' && (<>
            <Label>Tu día</Label>
            <Title style={s.h}>¿Cuánto tiempo{'\n'}tienes para ti?</Title>
            <Body dim>Para cada misión, un día normal.</Body>
            <View style={s.chips}>{TIMES.map((t) => <Chip key={t.v} label={t.label} on={p.availability === t.v} onPress={() => set({ availability: t.v })} />)}</View>
            <Text style={[s.sub, { marginTop: space(8) }]}>Actividad física</Text>
            <View style={s.chips}>
              <Chip label="Suave" on={p.intensity === 'suave'} onPress={() => set({ intensity: 'suave' })} />
              <Chip label="Me muevo sin problema" on={p.intensity === 'activa'} onPress={() => set({ intensity: 'activa' })} />
            </View>
            <Text style={[s.sub, { marginTop: space(8) }]}>Misiones con otras personas</Text>
            <View style={s.chips}>
              <Chip label="Sí, me apetece" on={p.social} onPress={() => set({ social: true })} />
              <Chip label="Ahora no" on={!p.social} onPress={() => set({ social: false })} />
            </View>
          </>)}

          {kind === 'motivo' && (<>
            <Label>Motivo</Label>
            <Title style={s.h}>¿Qué quieres{'\n'}recuperar?</Title>
            <Body dim>Te lo recordaremos cuando cueste.</Body>
            <View style={s.chips}>{MOTIVES.map((m) => <Chip key={m} label={cap(m)} on={p.motives.includes(m)} onPress={() => set({ motives: toggle(p.motives, m) })} />)}</View>
          </>)}

          {kind === 'plan' && (<>
            <View style={{ alignItems: 'center', marginBottom: space(4) }}><Nucleo stage={0} size={140} /></View>
            <Label>Tu plan</Label>
            <Title style={s.h}>{p.name ? `${p.name}, empezamos.` : 'Empezamos.'}</Title>
            <Body dim>
              {habits.map((h) => `${p.goals[h] === 'dejar' ? 'Dejar' : 'Reducir'} ${HABITS.find((x) => x.id === h)!.name.toLowerCase()}`).join(' · ')}
            </Body>
            <Text style={[s.sub, { marginTop: space(8) }]}>Tus misiones de hoy</Text>
            {plan.map((m, i) => (
              <Animated.View key={m.id} entering={enter(i + 1)} style={s.planRow}>
                <Text style={s.planTitle}>{m.title}</Text>
                <Text style={s.meta}>{m.minutes} min · +{m.xp} XP</Text>
              </Animated.View>
            ))}
            <Body dim style={{ fontSize: 13, marginTop: space(6) }}>Cambiarán cada día según tu perfil. Puedes editarlo en Perfil.</Body>
          </>)}
        </Animated.View>
      </ScrollView>

      <View style={s.footer}>
        {kind === 'plan'
          ? <Button label="Empezar" onPress={finish} />
          : <Button label={kind === 'hábitos' && !habits.length ? 'Elige al menos uno' : 'Continuar'} disabled={!canNext} onPress={next} />}
      </View>
    </SafeAreaView>
  );
}

const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: color.bg },
  wrap: { flex: 1, padding: space(6) },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: space(6), paddingVertical: space(3) },
  link: { fontFamily: font.body, fontSize: 15, color: color.text2, minWidth: 40 },
  body: { padding: space(6), paddingBottom: space(32) },
  logo: { fontFamily: font.display, fontSize: 28, letterSpacing: -1.5, color: color.text },
  h: { marginTop: space(3), marginBottom: space(2) },
  sub: { fontFamily: font.display, fontSize: 18, color: color.text, letterSpacing: -0.3 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space(2), marginTop: space(6) },
  input: { marginTop: space(6), minHeight: 52, borderBottomWidth: 1, borderBottomColor: color.line, color: color.text, fontFamily: font.display, fontSize: 24 },
  planRow: { paddingVertical: space(4), borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: color.line },
  planTitle: { fontFamily: font.display, fontSize: 18, color: color.text },
  meta: { fontFamily: font.displayMedium, fontSize: 11, color: color.text2, textTransform: 'uppercase', letterSpacing: 1, marginTop: space(1) },
  footer: { position: 'absolute', left: 0, right: 0, bottom: 0, padding: space(6), paddingBottom: space(8), backgroundColor: color.bg },
});
