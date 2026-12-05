// Onboarding: crea el perfil para adaptar las misiones. Todo es opcional salvo la edad y los hábitos.
// Las frases son de fase0 (interpretaciones propias), no citas de terceros.
import { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import Animated, { FadeIn, FadeInDown, FadeInRight, ReduceMotion } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { localDateKey } from '../core/dates.ts';
import { EMPTY_PROFILE, type Availability, type Goal, type Moment, type Motive, type Profile, type Trigger } from '../core/profile.ts';
import { HABITS, MAX_ACTIVE_HABITS } from '../content/habits.ts';
import { useStore } from '../state/store.tsx';
import { missionsFor } from '../state/useTodayMissions.ts';
import { Body, Button, Label, Quote, Title } from '../ui/kit.tsx';
import { Option, enter } from '../ui/motion.tsx';
import { Nucleo } from '../ui/Nucleo.tsx';
import { color, font, space } from '../ui/theme.ts';

const MOMENTS: Moment[] = ['mañana', 'tarde', 'noche', 'madrugada'];
const TRIGGERS: Trigger[] = ['aburrimiento', 'estrés', 'soledad', 'cansancio', 'en la cama', 'tras usar el móvil'];
const LIKES: { id: string; label: string; hint: string }[] = [
  { id: 'movimiento', label: 'Moverme', hint: 'Caminar, entrenar, estirarme' },
  { id: 'concentración', label: 'Leer y aprender', hint: 'Libros, idiomas, un instrumento' },
  { id: 'creación', label: 'Crear', hint: 'Escribir, dibujar, cocinar, fotografiar' },
  { id: 'conexión', label: 'Estar con gente', hint: 'Llamar, quedar, conversar' },
  { id: 'descanso', label: 'Descansar', hint: 'No hacer nada, sin culpa' },
  { id: 'reflexión', label: 'Pensar y escribir', hint: 'Diario, preguntas, silencio' },
  { id: 'entorno', label: 'Ordenar mi espacio', hint: 'Casa, mesa, móvil' },
  { id: 'hábitos', label: 'Pequeñas rutinas', hint: 'Agua, comidas sin pantalla, mañanas' },
];
const TIMES: { v: Availability; label: string }[] = [{ v: 5, label: '5 minutos' }, { v: 15, label: '15 minutos' }, { v: 30, label: '30 minutos' }, { v: 60, label: 'Una hora o más' }];
const MOTIVES: Motive[] = ['tiempo', 'concentración', 'dormir mejor', 'relaciones', 'sentirme dueño de mí'];

const STEPS = [
  { k: 'nombre', label: 'Tu perfil', title: '¿Cómo quieres\nque te llamemos?', quote: 'Antes de cambiar un hábito, conviene saber quién lo está eligiendo.' },
  { k: 'hábitos', label: 'Hábitos', title: '¿Qué automatismo\nquieres cambiar?', quote: 'Un automatismo es una decisión que dejaste de tomar.' },
  { k: 'objetivo', label: 'Objetivo', title: '¿Reducir\no dejar?', quote: 'Las dos cosas son elegir. Y elegir es lo que estamos recuperando.' },
  { k: 'momentos', label: 'Momentos', title: '¿Cuándo suele\npasarte?', quote: 'El automatismo no aparece de la nada. Tiene hora.' },
  { k: 'desencadenantes', label: 'Desencadenantes', title: '¿Qué lo\ndispara?', quote: 'Lo que se nombra se puede mirar de frente.' },
  { k: 'gustos', label: 'Lo que te gusta', title: '¿Con qué\ndisfrutas?', quote: 'No se trata de quitar. Se trata de llenar ese espacio con algo tuyo.' },
  { k: 'tiempo', label: 'Tu día', title: '¿Cuánto tiempo\ntienes para ti?', quote: 'No hace falta mucho tiempo. Hace falta que sea tuyo.' },
  { k: 'motivo', label: 'Motivo', title: '¿Qué quieres\nrecuperar?', quote: 'Menos ruido. Más vida.' },
] as const;
const OPTIONAL = new Set(['nombre', 'momentos', 'desencadenantes', 'gustos', 'motivo']);

const toggle = <T,>(list: T[], v: T, max = 99) => (list.includes(v) ? list.filter((x) => x !== v) : list.length < max ? [...list, v] : list);
const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
const pad = (n: number) => String(n).padStart(2, '0');

export default function Onboarding() {
  const { state, dispatch } = useStore();
  const editing = state.activeHabits.length > 0;
  // -1 manifiesto, 0..7 pasos, 8 plan
  const [step, setStep] = useState(editing ? 0 : -1);
  const [habits, setHabits] = useState<string[]>(state.activeHabits);
  const [p, setP] = useState<Profile>(editing ? state.profile : EMPTY_PROFILE);
  const set = (patch: Partial<Profile>) => setP((x) => ({ ...x, ...patch }));
  const next = () => setStep((s) => Math.min(s + 1, STEPS.length));
  const back = () => setStep((s) => Math.max(s - 1, editing ? 0 : -1));

  const isPlan = step === STEPS.length;
  const cur = step >= 0 && !isPlan ? STEPS[step] : null;
  const plan = useMemo(() => (isPlan ? missionsFor(localDateKey(new Date()), habits, p) : []), [isPlan, habits, p]);
  const finish = () => { dispatch({ type: 'finishOnboarding', habits, profile: p }); router.replace('/'); };
  const canNext = cur?.k === 'hábitos' ? habits.length > 0 : cur?.k === 'objetivo' ? habits.every((h) => p.goals[h]) : true;

  if (step === -1) return <Manifesto onNext={next} />;

  return (
    <SafeAreaView style={s.safe}>
      <View style={s.top}>
        <Pressable onPress={back} hitSlop={14} accessibilityRole="button" accessibilityLabel="Atrás"><Text style={s.nav}>←</Text></Pressable>
        {cur ? <Text style={s.counter}><Text style={{ color: color.accent }}>{pad(step + 1)}</Text> / {pad(STEPS.length)}</Text> : <View />}
        {cur && OPTIONAL.has(cur.k) ? <Pressable onPress={next} hitSlop={14}><Text style={s.skip}>Saltar</Text></Pressable> : <View style={{ width: 48 }} />}
      </View>
      {cur && (
        <View style={s.track}>
          {STEPS.map((_, i) => <View key={i} style={[s.seg, i <= step && { backgroundColor: color.accent }]} />)}
        </View>
      )}

      <ScrollView contentContainerStyle={s.body} keyboardShouldPersistTaps="handled">
        <Animated.View key={step} entering={FadeInRight.duration(420).reduceMotion(ReduceMotion.System)}>
          {cur && (<>
            <Animated.View entering={enter(0)}><Label>{cur.label}</Label></Animated.View>
            <Animated.View entering={enter(1)}><Title style={{ marginTop: space(3) }}>{cur.title}</Title></Animated.View>
            <Animated.View entering={enter(2)}><Quote>{cur.quote}</Quote></Animated.View>
          </>)}

          {cur?.k === 'nombre' && (
            <Animated.View entering={enter(3)}>
              <TextInput value={p.name ?? ''} onChangeText={(t) => set({ name: t.slice(0, 30) })} placeholder="Tu nombre o un apodo"
                placeholderTextColor={color.text2} style={s.input} autoCapitalize="words" returnKeyType="next" onSubmitEditing={next} />
              <Body dim style={s.note}>Se queda en tu teléfono.</Body>
            </Animated.View>
          )}

          {cur?.k === 'hábitos' && (<>
            <Body dim style={s.note}>Elige hasta {MAX_ACTIVE_HABITS}. Mejor pocos y en serio.</Body>
            {HABITS.map((h, i) => (
              <Option key={h.id} i={i} label={h.name} on={habits.includes(h.id)} onPress={() => setHabits((x) => toggle(x, h.id, MAX_ACTIVE_HABITS))} />
            ))}
          </>)}

          {cur?.k === 'objetivo' && habits.map((id, i) => (
            <Animated.View key={id} entering={enter(i + 3)} style={{ marginBottom: space(6) }}>
              <Text style={s.sub}>{HABITS.find((h) => h.id === id)!.name}</Text>
              {(['reducir', 'dejar'] as Goal[]).map((g) => (
                <Option key={g} label={g === 'reducir' ? 'Reducir' : 'Dejarlo'} hint={g === 'reducir' ? 'Menos veces, a tu ritmo' : 'Cero, empezando hoy'}
                  on={p.goals[id] === g} onPress={() => set({ goals: { ...p.goals, [id]: g } })} />
              ))}
            </Animated.View>
          ))}

          {cur?.k === 'momentos' && MOMENTS.map((m, i) => <Option key={m} i={i} label={cap(m)} on={p.moments.includes(m)} onPress={() => set({ moments: toggle(p.moments, m) })} />)}
          {cur?.k === 'desencadenantes' && TRIGGERS.map((t, i) => <Option key={t} i={i} label={cap(t)} on={p.triggers.includes(t)} onPress={() => set({ triggers: toggle(p.triggers, t) })} />)}
          {cur?.k === 'gustos' && LIKES.map((l, i) => <Option key={l.id} i={i} label={l.label} hint={l.hint} on={p.likes.includes(l.id)} onPress={() => set({ likes: toggle(p.likes, l.id) })} />)}

          {cur?.k === 'tiempo' && (<>
            {TIMES.map((t, i) => <Option key={t.v} i={i} label={t.label} hint={i === 0 ? 'Por misión, un día normal' : undefined} on={p.availability === t.v} onPress={() => set({ availability: t.v })} />)}
            <Text style={[s.sub, { marginTop: space(10) }]}>Actividad física</Text>
            <Option label="Suave" hint="Nada exigente" on={p.intensity === 'suave'} onPress={() => set({ intensity: 'suave' })} />
            <Option label="Sin límite" hint="Me muevo sin problema" on={p.intensity === 'activa'} onPress={() => set({ intensity: 'activa' })} />
            <Text style={[s.sub, { marginTop: space(10) }]}>Misiones con otras personas</Text>
            <Option label="Sí, me apetece" on={p.social} onPress={() => set({ social: true })} />
            <Option label="Ahora no" on={!p.social} onPress={() => set({ social: false })} />
          </>)}

          {cur?.k === 'motivo' && MOTIVES.map((m, i) => <Option key={m} i={i} label={cap(m)} on={p.motives.includes(m)} onPress={() => set({ motives: toggle(p.motives, m) })} />)}

          {isPlan && (<>
            <Animated.View entering={FadeIn.duration(900)} style={{ alignItems: 'center', marginVertical: space(4) }}><Nucleo stage={1} size={180} /></Animated.View>
            <Animated.View entering={enter(1)}><Label>Tu punto de partida</Label></Animated.View>
            <Animated.View entering={enter(2)}><Title size="xl" style={{ marginTop: space(3) }}>{p.name ? `${p.name},\nempieza\nen cero.` : 'Todo\nempieza\nen cero.'}</Title></Animated.View>
            <Animated.View entering={enter(3)}>
              <Body dim style={{ marginTop: space(4) }}>
                {habits.map((h) => `${p.goals[h] === 'dejar' ? 'Dejar' : 'Reducir'} ${HABITS.find((x) => x.id === h)!.name.toLowerCase()}`).join('\n')}
              </Body>
            </Animated.View>
            <Animated.View entering={enter(4)}><Text style={[s.sub, { marginTop: space(10) }]}>Hoy, fuera de la pantalla</Text></Animated.View>
            {plan.map((m, i) => (
              <Animated.View key={m.id} entering={enter(i + 5)} style={s.planRow}>
                <Text style={s.planNum}>{pad(i + 1)}</Text>
                <View style={{ alignSelf: "stretch" }}>
                  <Text style={s.planTitle}>{m.title}</Text>
                  <Text style={s.meta}>{m.minutes} min · +{m.xp} XP</Text>
                </View>
              </Animated.View>
            ))}
          </>)}
        </Animated.View>
      </ScrollView>

      <View style={s.footer}>
        {isPlan
          ? <Button label="Empezar" onPress={finish} />
          : <Button label={cur?.k === 'hábitos' && !habits.length ? 'Elige al menos uno' : 'Continuar'} disabled={!canNext} onPress={next} />}
      </View>
    </SafeAreaView>
  );
}

// Manifiesto de entrada: frases que aparecen una a una.
function Manifesto({ onNext }: { onNext: () => void }) {
  const lines = ['Vivimos en automático.', 'Deslizamos, pulsamos, repetimos.', 'Sin decidirlo.', 'fase0 es una pausa para volver a elegir.'];
  const [ready, setReady] = useState(false);
  useEffect(() => { const t = setTimeout(() => setReady(true), 2400); return () => clearTimeout(t); }, []);
  return (
    <SafeAreaView style={s.safe}>
      <View style={{ flex: 1, padding: space(6) }}>
        <Animated.View entering={FadeIn.duration(1200)} style={{ position: 'absolute', right: -60, top: 40, opacity: 0.9 }}>
          <Nucleo stage={3} size={300} />
        </Animated.View>
        <View style={{ flex: 1, justifyContent: 'flex-end', paddingBottom: space(10) }}>
          <Animated.Text entering={FadeIn.duration(600)} style={s.logo}>fase0<Text style={{ color: color.accent }}>.</Text></Animated.Text>
          {lines.map((l, i) => (
            <Animated.Text key={l} entering={FadeInDown.duration(700).delay(400 + i * 450).reduceMotion(ReduceMotion.System)}
              style={[s.manifesto, i === lines.length - 1 && { color: color.accent }]}>{l}</Animated.Text>
          ))}
        </View>
        <Animated.View entering={FadeIn.duration(600).delay(2200)}>
          <Body dim style={{ fontSize: 13, marginBottom: space(4) }}>Para personas adultas. No es una herramienta médica ni psicológica.</Body>
          <Button label="Tengo 18 años o más" onPress={onNext} disabled={!ready} />
        </Animated.View>
      </View>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: color.bg },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: space(6), paddingTop: space(3), paddingBottom: space(3) },
  nav: { fontFamily: font.display, fontSize: 24, color: color.text, width: 48 },
  skip: { fontFamily: font.bodyMedium, fontSize: 15, color: color.text2, width: 48, textAlign: 'right' },
  counter: { fontFamily: font.display, fontSize: 15, letterSpacing: 1, color: color.text2 },
  track: { flexDirection: 'row', gap: 4, paddingHorizontal: space(6) },
  seg: { flex: 1, height: 2, borderRadius: 1, backgroundColor: color.line },
  body: { padding: space(6), paddingTop: space(8), paddingBottom: space(36) },
  logo: { textAlign: 'center', fontFamily: font.display, fontSize: 30, letterSpacing: -1.5, color: color.text, marginBottom: space(6) },
  manifesto: { textAlign: 'center', fontFamily: font.display, fontSize: 32, lineHeight: 38, letterSpacing: -1.2, color: color.text },
  sub: { textAlign: 'center', fontFamily: font.displayMedium, fontSize: 12, letterSpacing: 1.6, textTransform: 'uppercase', color: color.text2, marginBottom: space(1) },
  note: { fontSize: 14, marginBottom: space(2) },
  input: { textAlign: 'center', minHeight: 64, borderBottomWidth: 1, borderBottomColor: color.accent, color: color.text, fontFamily: font.display, fontSize: 32, letterSpacing: -1 },
  planRow: { gap: space(1), alignItems: 'center', paddingVertical: space(4), borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: color.line },
  planNum: { textAlign: 'center', fontFamily: font.display, fontSize: 15, color: color.accent },
  planTitle: { textAlign: 'center', fontFamily: font.display, fontSize: 21, letterSpacing: -0.5, color: color.text },
  meta: { textAlign: 'center', fontFamily: font.displayMedium, fontSize: 11, color: color.text2, textTransform: 'uppercase', letterSpacing: 1, marginTop: space(1) },
  footer: { position: 'absolute', left: 0, right: 0, bottom: 0, padding: space(6), paddingBottom: space(8), backgroundColor: color.bg },
});
