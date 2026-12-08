// Onboarding: crea el perfil para adaptar las misiones. Cada paso necesita respuesta para avanzar;
// en los pasos más personales existe "Prefiero no decirlo" (cuenta como respuesta y no guarda nada).
// Las frases son de fase0 (interpretaciones propias), no citas de terceros.
import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import Animated, { FadeIn, ReduceMotion } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { localDateKey } from '../core/dates.ts';
import { EMPTY_PROFILE, type Availability, type Goal, type Moment, type Motive, type Profile, type Trigger } from '../core/profile.ts';
import { MAX_ACTIVE_HABITS, PHONE_HABITS, SELF_HABITS, habitById, nameOf, setCustomHabits, type CustomHabit } from '../content/habits.ts';
import { MISSIONS } from '../content/missions.ts';
import { firstMissionOptions, type Level } from '../core/firstWeek.ts';
import { FREE_HABITS } from '../content/pricing.ts';
import { useStore } from '../state/store.tsx';
import { missionsFor } from '../state/useTodayMissions.ts';
import { Body, Button, Label, Quote } from '../ui/kit.tsx';
import { Option, Tap } from '../ui/motion.tsx';
import { Typewriter } from '../ui/Typewriter.tsx';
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

const LEVEL_LABEL: Record<Level, string> = { suave: 'Suave', medio: 'Medio', reto: 'Reto' };

const STEPS = [
  { k: 'nombre', label: 'Tu perfil', title: '¿Cómo quieres\nque te llamemos?', quote: 'Antes de cambiar un hábito, conviene saber quién lo está eligiendo.' },
  { k: 'hábitos', label: 'Hábitos', title: '¿Qué quieres\ndejar atrás?', quote: 'Un automatismo es una decisión que dejaste de tomar.' },
  { k: 'objetivo', label: 'Objetivo', title: '¿Reducir\no dejar?', quote: 'Las dos cosas son elegir. Y elegir es lo que estamos recuperando.' },
  { k: 'momentos', label: 'Momentos', title: '¿Cuándo suele\npasarte?', quote: 'El automatismo no aparece de la nada. Tiene hora.' },
  { k: 'desencadenantes', label: 'Desencadenantes', title: '¿Qué lo\ndispara?', quote: 'Lo que se nombra se puede mirar de frente.' },
  { k: 'gustos', label: 'Lo que te gusta', title: '¿Con qué\ndisfrutas?', quote: 'No se trata de quitar. Se trata de llenar ese espacio con algo tuyo.' },
  { k: 'tiempo', label: 'Tu día', title: '¿Cuánto tiempo\ntienes para ti?', quote: 'No hace falta mucho tiempo. Hace falta que sea tuyo.' },
  { k: 'motivo', label: 'Motivo', title: '¿Qué quieres\nrecuperar?', quote: 'Menos ruido. Más vida.' },
] as const;
const PRIVATE_OK = new Set(['momentos', 'desencadenantes']); // admiten "Prefiero no decirlo"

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
  const [customs, setCustoms] = useState<CustomHabit[]>(state.customHabits);
  setCustomHabits(customs);
  const [adding, setAdding] = useState(false);
  const [newName, setNewName] = useState('');
  const [newPositive, setNewPositive] = useState(false);
  const [first, setFirst] = useState<{ id: string; level: Level } | null>(null);
  const set = (patch: Partial<Profile>) => setP((x) => ({ ...x, ...patch }));
  const skipGoal = habits.every((h) => habitById(h)?.positive); // solo hábitos «para hacer»: no hay nada que reducir
  const hop = (n: number, dir: 1 | -1) => (STEPS[n]?.k === 'objetivo' && skipGoal ? n + dir : n);
  const next = () => setStep((s) => Math.min(hop(s + 1, 1), STEPS.length));
  const back = () => setStep((s) => Math.max(hop(s - 1, -1), editing ? 0 : -1));

  const isPlan = step === STEPS.length;
  const cur = step >= 0 && !isPlan ? STEPS[step] : null;
  const plan = useMemo(() => (isPlan && editing ? missionsFor(localDateKey(new Date()), habits, p) : []), [isPlan, editing, habits, p]);
  const options = useMemo(() => (isPlan && !editing ? firstMissionOptions(MISSIONS, p, `${p.name ?? ''}|${habits.join(',')}`) : []), [isPlan, editing, habits, p]);
  const isPro = state.plan === 'pro';
  const maxHabits = isPro ? MAX_ACTIVE_HABITS : FREE_HABITS;
  const addCustom = () => {
    const name = newName.trim().slice(0, 40);
    if (!name) return;
    const n = customs.reduce((m, c) => Math.max(m, parseInt(c.id.replace('custom-', ''), 10) || 0), 0) + 1;
    const c: CustomHabit = { id: `custom-${n}`, name, positive: newPositive };
    setCustoms((x) => [...x, c]);
    setCustomHabits([...customs, c]);
    if (c.positive) set({ goals: { ...p.goals, [c.id]: 'dejar' } });
    setNewName(''); setAdding(false);
    pickHabit(c.id);
  };
  const pickHabit = (id: string) => {
    if (!habits.includes(id) && habits.length >= maxHabits && maxHabits < MAX_ACTIVE_HABITS) { router.push('/paywall?reason=habits'); return; }
    setHabits((x) => toggle(x, id, maxHabits));
  };
  const finish = () => {
    dispatch({ type: 'finishOnboarding', habits, profile: p, custom: customs.filter((c) => habits.includes(c.id)), level: first?.level, firstMission: first?.id });
    router.replace('/');
    if (!state.paywallSeen.start && !isPro) { dispatch({ type: 'seePaywall', kind: 'start' }); setTimeout(() => router.push('/paywall?reason=start'), 500); }
  };
  const [private_, setPrivate] = useState<Record<string, boolean>>(editing ? { momentos: true, desencadenantes: true } : {});
  const answered: Record<string, boolean> = {
    nombre: !!p.name?.trim(),
    hábitos: habits.length > 0,
    objetivo: habits.every((h) => p.goals[h] || habitById(h)?.positive),
    momentos: p.moments.length > 0 || !!private_.momentos,
    desencadenantes: p.triggers.length > 0 || !!private_.desencadenantes,
    gustos: p.likes.length > 0,
    tiempo: !!p.availability && !!p.intensity && p.social !== undefined,
    motivo: p.motives.length > 0,
  };
  const canNext = cur ? answered[cur.k] : true;
  const hint = cur?.k === 'nombre' ? 'Escribe tu nombre' : cur?.k === 'objetivo' ? 'Elige una opción por hábito' : 'Elige al menos una opción';
  const skipPrivate = (k: string) => {
    setPrivate((x) => ({ ...x, [k]: !x[k] }));
    if (k === 'momentos') set({ moments: [] }); else set({ triggers: [] });
  };

  if (step === -1) return <Manifesto onNext={() => { dispatch({ type: 'confirmAdult' }); next(); }} />;

  return (
    <SafeAreaView style={s.safe}>
      <View style={s.top}>
        <Tap onPress={back} hitSlop={14} accessibilityRole="button" accessibilityLabel="Atrás"><Text style={s.nav}>←</Text></Tap>
        {cur ? <Text style={s.counter}><Text style={{ color: color.accent }}>{pad(step + 1)}</Text> / {pad(STEPS.length)}</Text> : <View />}
        <View style={{ width: 48 }} />
      </View>
      {cur && (
        <View style={s.track}>
          {STEPS.map((_, i) => <View key={i} style={[s.seg, i <= step && { backgroundColor: color.accent }]} />)}
        </View>
      )}

      <ScrollView contentContainerStyle={s.body} keyboardShouldPersistTaps="handled">
        <Animated.View key={step} entering={FadeIn.duration(260).reduceMotion(ReduceMotion.System)}>
          {cur && (<>
            <Label>{cur.label}</Label>
            <Typewriter key={cur.k} text={cur.title} style={s.stepTitle} speed={30} />
            <View style={s.divider} />
          </>)}

          {cur?.k === 'nombre' && (
            <View>
              <TextInput value={p.name ?? ''} onChangeText={(t) => set({ name: t.slice(0, 30) })} placeholder="Tu nombre o un apodo"
                placeholderTextColor={color.text2} style={s.input} autoCapitalize="words" returnKeyType="next" onSubmitEditing={() => answered.nombre && next()} />
              <Body dim style={s.note}>Se queda en tu teléfono.</Body>
            </View>
          )}

          {cur?.k === 'hábitos' && (<>
            <Body dim style={s.note}>{isPro ? `Elige hasta ${MAX_ACTIVE_HABITS}.` : 'Elige 1. Varios a la vez es PRO.'}</Body>
            <Text style={s.group}>Medibles desde el móvil</Text>
            <Body dim style={s.groupNote}>Hoy los registras tú. La medición automática llegará con la versión de la App Store.</Body>
            {PHONE_HABITS.map((h, i) => (
              <Option key={h.id} i={i} icon={h.icon} label={h.name} hint={h.via ? `Podrá medir: ${h.via[0].toLowerCase()}${h.via.slice(1)}` : undefined} on={habits.includes(h.id)} onPress={() => pickHabit(h.id)} />
            ))}
            <Text style={s.group}>Por tu palabra</Text>
            <Body dim style={s.groupNote}>Pasan fuera del móvil. Nadie lo comprueba, solo tú.</Body>
            {[...SELF_HABITS, ...customs.map((c) => habitById(c.id)!)].map((h, i) => (
              <Option key={h.id} i={i} icon={h.icon} label={h.name} hint={h.custom ? (h.positive ? 'Tuyo · para hacer' : 'Tuyo · para dejar') : undefined} on={habits.includes(h.id)} onPress={() => pickHabit(h.id)} />
            ))}
            {adding ? (
              <View style={s.addBox}>
                <TextInput value={newName} onChangeText={setNewName} placeholder="Nombre del hábito" placeholderTextColor={color.text2} style={s.inputSm} maxLength={40} autoFocus returnKeyType="done" onSubmitEditing={addCustom} />
                <Option label="Quiero dejarlo o reducirlo" on={!newPositive} onPress={() => setNewPositive(false)} />
                <Option label="Quiero hacerlo cada día" hint="Ej.: escuchar sin interrumpir" on={newPositive} onPress={() => setNewPositive(true)} />
                <Button label="Añadir" disabled={!newName.trim()} onPress={addCustom} style={{ marginTop: space(3) }} />
              </View>
            ) : (
              <Option label="Añadir un hábito propio" icon="plus" on={false} onPress={() => setAdding(true)} />
            )}
          </>)}

          {cur?.k === 'objetivo' && habits.filter((id) => !habitById(id)?.positive).map((id, i) => (
            <View key={id} style={s.goalGroup}>
              <Text style={s.goalHabit}>{nameOf(id)}</Text>
              {(['reducir', 'dejar'] as Goal[]).map((g) => (
                <Option key={g} label={g === 'reducir' ? 'Reducir' : 'Dejarlo'} hint={g === 'reducir' ? 'Menos veces, a tu ritmo' : 'Cero, empezando hoy'}
                  on={p.goals[id] === g} onPress={() => set({ goals: { ...p.goals, [id]: g } })} />
              ))}
            </View>
          ))}

          {cur?.k === 'momentos' && MOMENTS.map((m, i) => <Option key={m} i={i} label={cap(m)} on={p.moments.includes(m)} onPress={() => { setPrivate((x) => ({ ...x, momentos: false })); set({ moments: toggle(p.moments, m) }); }} />)}
          {cur?.k === 'desencadenantes' && TRIGGERS.map((t, i) => <Option key={t} i={i} label={cap(t)} on={p.triggers.includes(t)} onPress={() => { setPrivate((x) => ({ ...x, desencadenantes: false })); set({ triggers: toggle(p.triggers, t) }); }} />)}
          {cur && PRIVATE_OK.has(cur.k) && <Option label="Prefiero no decirlo" hint="Las misiones serán más generales" on={!!private_[cur.k]} onPress={() => skipPrivate(cur.k)} />}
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
            <Animated.View entering={FadeIn.duration(900)} style={{ alignItems: 'center', marginVertical: space(4) }}><Nucleo stage={1} size={160} /></Animated.View>
            <Label>{p.name ? `${p.name}, este es tu punto de partida` : 'Tu punto de partida'}</Label>
            <Typewriter text="Todo empieza en cero." style={s.oneLine} speed={45} />
            <View>
              <Body dim style={{ marginTop: space(4) }}>
                {habits.map((h) => `${habitById(h)?.positive ? 'Hacer' : p.goals[h] === 'dejar' ? 'Dejar' : 'Reducir'} ${nameOf(h).toLowerCase()}`).join('\n')}
              </Body>
            </View>
            {editing ? (<>
              <Text style={[s.sub, { marginTop: space(10) }]}>Hoy, fuera de la pantalla</Text>
              {plan.map((m, i) => (
                <Animated.View key={m.id} entering={FadeIn.duration(400).delay(300 + i * 120)} style={s.planRow}>
                  <Text style={s.planNum}>{pad(i + 1)}</Text>
                  <View style={{ alignSelf: 'stretch' }}>
                    <Text style={s.planTitle}>{m.title}</Text>
                    <Text style={s.meta}>{m.minutes} min · +{m.xp} XP</Text>
                  </View>
                </Animated.View>
              ))}
            </>) : (<>
              <Text style={[s.sub, { marginTop: space(10) }]}>Tu primera misión</Text>
              <Body dim style={s.note}>Elige con sinceridad. Empezar fácil también cuenta.</Body>
              {options.map((o, i) => (
                <Option key={o.mission.id} i={i} icon={o.mission.category} label={o.mission.title}
                  hint={`${LEVEL_LABEL[o.level]} · ${o.mission.minutes} min`}
                  on={first?.id === o.mission.id} onPress={() => setFirst({ id: o.mission.id, level: o.level })} />
              ))}
            </>)}
          </>)}
        </Animated.View>
      </ScrollView>

      <View style={s.footer}>
        {isPlan
          ? <Button label={editing || first ? 'Empezar' : 'Elige tu primera misión'} disabled={!editing && !first} onPress={finish} />
          : <Button label={canNext ? 'Continuar' : hint} disabled={!canNext} onPress={next} />}
      </View>
    </SafeAreaView>
  );
}

// Entrada: una pregunta y una respuesta, escritas en su sitio.
function Manifesto({ onNext }: { onNext: () => void }) {
  const [stage, setStage] = useState(0); // 0 pregunta, 1 respuesta, 2 listo
  const [minor, setMinor] = useState(false);
  if (minor) {
    return (
      <SafeAreaView style={s.safe}>
        <View style={{ flex: 1, padding: space(6), justifyContent: 'center', gap: space(4) }}>
          <Text style={s.logo}>fase0<Text style={{ color: color.accent }}>.</Text></Text>
          <Text style={s.manifesto}>Esta app es solo para personas adultas.</Text>
          <Body dim style={{ textAlign: 'center' }}>No hemos guardado nada. Si necesitas hablar con alguien, el 116 111 (ayuda a menores) es gratuito.</Body>
        </View>
        <View style={{ padding: space(6), paddingBottom: space(8) }}>
          <Button variant="ghost" label="Volver" onPress={() => setMinor(false)} />
        </View>
      </SafeAreaView>
    );
  }
  return (
    <SafeAreaView style={s.safe}>
      <View style={{ flex: 1, padding: space(6), justifyContent: 'center' }}>
        <Text style={s.logo}>fase0<Text style={{ color: color.accent }}>.</Text></Text>
        <Typewriter text="¿Vives en automático?" style={s.manifesto} delay={500} speed={55} onDone={() => setStage(1)} />
        {stage >= 1
          ? <Typewriter text="Empieza de 0." style={[s.manifesto, { color: color.accent, marginTop: space(3) }]} delay={500} speed={55} onDone={() => setStage(2)} />
          : <Text style={[s.manifesto, { color: 'transparent', marginTop: space(3) }]}>Empieza de 0.</Text>}
      </View>
      <View style={{ padding: space(6), paddingBottom: space(8), opacity: stage === 2 ? 1 : 0 }} pointerEvents={stage === 2 ? 'auto' : 'none'}>
        <Body dim style={{ fontSize: 13, marginBottom: space(4) }}>Solo para adultos. No es una herramienta médica.</Body>
        <Button label="Tengo 18 años o más" onPress={onNext} disabled={stage < 2} />
        <Tap onPress={() => setMinor(true)} style={{ alignSelf: 'center', padding: space(3) }}>
          <Text style={{ color: color.text2, fontFamily: font.body, fontSize: 14, textDecorationLine: 'underline' }}>Soy menor de 18</Text>
        </Tap>
        <Tap onPress={() => router.push('/privacidad')} style={{ alignSelf: 'center', padding: space(1) }}>
          <Text style={{ color: color.text2, fontFamily: font.body, fontSize: 13, textDecorationLine: 'underline' }}>Cómo cuidamos tus datos</Text>
        </Tap>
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
  logo: { textAlign: 'center', fontFamily: font.display, fontSize: 44, letterSpacing: -2, color: color.text, marginBottom: space(10) },
  stepTitle: { textAlign: 'center', fontFamily: font.display, color: color.text, fontSize: 38, lineHeight: 42, letterSpacing: -1.6, marginTop: space(3) },
  oneLine: { textAlign: 'center', fontFamily: font.display, color: color.text, fontSize: 28, letterSpacing: -1.2, marginTop: space(3) },
  divider: { height: StyleSheet.hairlineWidth, backgroundColor: color.line, marginTop: space(2), marginBottom: space(4) },
  goalGroup: { marginBottom: space(8), paddingTop: space(5), borderTopWidth: 1, borderTopColor: color.line },
  goalHabit: { textAlign: 'center', fontFamily: font.display, fontSize: 24, letterSpacing: -0.6, color: color.accent, marginBottom: space(2) },
  manifesto: { textAlign: 'center', fontFamily: font.display, fontSize: 32, lineHeight: 38, letterSpacing: -1.2, color: color.text },
  sub: { textAlign: 'center', fontFamily: font.displayMedium, fontSize: 12, letterSpacing: 1.6, textTransform: 'uppercase', color: color.text2, marginBottom: space(1) },
  note: { fontSize: 14, marginBottom: space(2) },
  group: { fontFamily: font.displayMedium, fontSize: 15, color: color.text, marginTop: space(6) },
  groupNote: { fontSize: 13, marginTop: 2, marginBottom: space(2), textAlign: 'left' },
  addBox: { marginTop: space(3), paddingTop: space(3), borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: color.line },
  inputSm: { minHeight: 52, borderBottomWidth: 1, borderBottomColor: color.accent, color: color.text, fontFamily: font.display, fontSize: 20, marginBottom: space(3) },
  input: { textAlign: 'center', minHeight: 64, borderBottomWidth: 1, borderBottomColor: color.accent, color: color.text, fontFamily: font.display, fontSize: 32, letterSpacing: -1 },
  planRow: { gap: space(1), alignItems: 'center', paddingVertical: space(4), borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: color.line },
  planNum: { textAlign: 'center', fontFamily: font.display, fontSize: 15, color: color.accent },
  planTitle: { textAlign: 'center', fontFamily: font.display, fontSize: 21, letterSpacing: -0.5, color: color.text },
  meta: { textAlign: 'center', fontFamily: font.displayMedium, fontSize: 11, color: color.text2, textTransform: 'uppercase', letterSpacing: 1, marginTop: space(1) },
  footer: { position: 'absolute', left: 0, right: 0, bottom: 0, padding: space(6), paddingBottom: space(8), backgroundColor: color.bg },
});
