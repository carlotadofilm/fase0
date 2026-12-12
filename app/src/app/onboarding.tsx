// Onboarding: crea el perfil para adaptar las misiones. Cada paso necesita respuesta para avanzar;
// en los pasos más personales existe "Prefiero no decirlo" (cuenta como respuesta y no guarda nada).
// Las frases son de fase0 (interpretaciones propias), no citas de terceros.
import { useEffect, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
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
import { Body, Button, CloseButton, Label } from '../ui/kit.tsx';
import { HabitIcon } from '../ui/HabitIcon.tsx';
import { Slider } from '../ui/Slider.tsx';
import { unitOf } from '../core/goals.ts';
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
  // `demo`: recorrido de prueba desde Perfil. Empieza de cero y NO guarda nada.
  const { demo } = useLocalSearchParams<{ demo?: string }>();
  const isDemo = demo === '1';
  const editing = !isDemo && state.activeHabits.length > 0;
  const leave = () => { if (isDemo) setCustomHabits(state.customHabits); router.back(); };
  // -1 manifiesto, 0..7 pasos, 8 plan
  const [step, setStep] = useState(editing ? 0 : -1);
  const [habits, setHabits] = useState<string[]>(isDemo ? [] : state.activeHabits);
  const [p, setP] = useState<Profile>(editing ? state.profile : EMPTY_PROFILE);
  const [customs, setCustoms] = useState<CustomHabit[]>(isDemo ? [] : state.customHabits);
  setCustomHabits(customs);
  const [adding, setAdding] = useState(false);
  const [newName, setNewName] = useState('');
  const [newPositive, setNewPositive] = useState(false);
  const [first, setFirst] = useState<{ id: string; level: Level } | null>(null);
  const set = (patch: Partial<Profile>) => setP((x) => ({ ...x, ...patch }));
  const doing = habits.filter((h) => !habitById(h)?.positive); // los hábitos «para hacer» no se reducen ni tienen desencadenantes
  const skipGoal = doing.length === 0;
  const hop = (n: number, dir: 1 | -1): number => (['objetivo', 'momentos', 'desencadenantes'].includes(STEPS[n]?.k) && skipGoal ? hop(n + dir, dir) : n);
  const next = () => setStep((s) => Math.min(hop(s + 1, 1), STEPS.length));
  const back = () => { if (editing && step <= 0) { leave(); return; } setStep((s) => Math.max(hop(s - 1, -1), editing ? 0 : -1)); };

  const isPlan = step === STEPS.length;
  const cur = step >= 0 && !isPlan ? STEPS[step] : null;
  const plan = useMemo(() => (isPlan && editing ? missionsFor(localDateKey(new Date()), habits, p) : []), [isPlan, editing, habits, p]);
  const needFirst = !editing || !state.level;
  const options = useMemo(() => (isPlan && needFirst ? firstMissionOptions(MISSIONS, p, `${p.name ?? ''}|${habits.join(',')}`) : []), [isPlan, needFirst, habits, p]);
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
    if (isDemo) { leave(); return; }
    dispatch({ type: 'finishOnboarding', habits, profile: p, custom: customs.filter((c) => habits.includes(c.id)), level: first?.level, firstMission: first?.id });
    router.replace('/');
    if (!state.paywallSeen.start && !isPro) { dispatch({ type: 'seePaywall', kind: 'start' }); setTimeout(() => router.push('/paywall?reason=start'), 500); }
  };
  const [private_, setPrivate] = useState<Record<string, boolean>>(editing ? { momentos: state.profile.moments.length === 0, desencadenantes: state.profile.triggers.length === 0 } : {});
  const per = (h: string) => p.perHabit?.[h] ?? { moments: [] as Moment[], triggers: [] as Trigger[] };
  const togglePer = (h: string, field: 'moments' | 'triggers', v: string) => setP((x) => {
    const cur = x.perHabit?.[h] ?? { moments: [], triggers: [] };
    const perHabit = { ...x.perHabit, [h]: { ...cur, [field]: toggle(cur[field] as string[], v) } } as NonNullable<Profile['perHabit']>;
    const all = Object.values(perHabit);
    return { ...x, perHabit, moments: [...new Set(all.flatMap((a) => a.moments))], triggers: [...new Set(all.flatMap((a) => a.triggers))] };
  });
  const answered: Record<string, boolean> = {
    nombre: !!p.name?.trim(),
    hábitos: habits.length > 0,
    objetivo: doing.every((h) => p.goals[h]),
    momentos: doing.every((h) => per(h).moments.length > 0) || !!private_.momentos,
    desencadenantes: doing.every((h) => per(h).triggers.length > 0) || !!private_.desencadenantes,
    gustos: p.likes.length > 0,
    tiempo: !!p.availability && !!p.intensity && p.social !== undefined,
    motivo: p.motives.length > 0,
  };
  const canNext = cur ? answered[cur.k] : true;
  const hint = cur?.k === 'nombre' ? 'Escribe tu nombre' : cur?.k === 'objetivo' ? 'Elige una opción por hábito' : 'Elige al menos una opción';
  const skipPrivate = (k: string) => {
    setPrivate((x) => ({ ...x, [k]: !x[k] }));
    if (k === 'momentos') setP((x) => ({ ...x, moments: [], perHabit: Object.fromEntries(Object.entries(x.perHabit ?? {}).map(([h, v]) => [h, { ...v, moments: [] }])) }));
    else setP((x) => ({ ...x, triggers: [], perHabit: Object.fromEntries(Object.entries(x.perHabit ?? {}).map(([h, v]) => [h, { ...v, triggers: [] }])) }));
  };

  if (step === -1) return <Manifesto onNext={() => { if (!isDemo) dispatch({ type: 'confirmAdult' }); next(); }} onClose={isDemo ? leave : undefined} />;

  return (
    <SafeAreaView style={s.safe}>
      <View style={s.top}>
        <Tap onPress={back} hitSlop={14} accessibilityRole="button" accessibilityLabel="Atrás"><Text style={s.nav}>←</Text></Tap>
        {cur ? <Text style={s.counter}><Text style={{ color: color.accent }}>{pad(step + 1)}</Text> / {pad(STEPS.length)}</Text> : <View />}
        {editing || isDemo ? <CloseButton onPress={leave} label="Cerrar sin guardar" /> : <View style={{ width: 48 }} />}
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
            </View>
          )}

          {cur?.k === 'hábitos' && (<>
            <Text style={s.group}>Medibles desde el móvil</Text>
            <Body dim style={s.groupNote}>Hoy los registras tú.</Body>
            {PHONE_HABITS.map((h, i) => (
              <Option key={h.id} i={i} icon={h.icon} label={h.name} hint={h.via ? `Podrá medir: ${h.via[0].toLowerCase()}${h.via.slice(1)}` : undefined} on={habits.includes(h.id)} onPress={() => pickHabit(h.id)} />
            ))}
            <Text style={s.group}>Por tu palabra</Text>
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

          {cur?.k === 'objetivo' && doing.map((id) => (
            <GoalPicker key={id} id={id} p={p} set={set} />
          ))}

          {cur?.k === 'momentos' && doing.map((id) => (
            <View key={id} style={s.goalGroup}>
              <View style={s.habHead}><HabitIcon id={id} size={32} /><Text style={s.goalHabit}>{nameOf(id)}</Text></View>
              {MOMENTS.map((m, i) => <Option key={m} i={i} label={cap(m)} on={per(id).moments.includes(m)} onPress={() => { setPrivate((x) => ({ ...x, momentos: false })); togglePer(id, 'moments', m); }} />)}
            </View>
          ))}
          {cur?.k === 'desencadenantes' && doing.map((id) => (
            <View key={id} style={s.goalGroup}>
              <View style={s.habHead}><HabitIcon id={id} size={32} /><Text style={s.goalHabit}>{nameOf(id)}</Text></View>
              {TRIGGERS.map((t, i) => <Option key={t} i={i} label={cap(t)} on={per(id).triggers.includes(t)} onPress={() => { setPrivate((x) => ({ ...x, desencadenantes: false })); togglePer(id, 'triggers', t); }} />)}
            </View>
          ))}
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
                {habits.map((h) => `${h === 'procrastination' ? 'Concentrarte: ' : habitById(h)?.positive ? 'Hacer' : p.goals[h] === 'dejar' ? 'Dejar' : 'Reducir'} ${nameOf(h).toLowerCase()}`).join('\n')}
              </Body>
            </View>
            {editing && state.level ? (<>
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
              <Text style={[s.sub, { marginTop: space(10) }]}>Tu primera misión · elige con sinceridad</Text>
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
          ? <Button label={!needFirst || first ? 'Empezar' : 'Elige tu primera misión'} disabled={needFirst && !first} onPress={finish} />
          : <Button label={canNext ? 'Continuar' : hint} disabled={!canNext} onPress={next} />}
      </View>
    </SafeAreaView>
  );
}

// Objetivo por hábito: deslizador de % de reducción (100 % = dejarlo) y punto de partida cuando se mide en veces o minutos.
function GoalPicker({ id, p, set }: { id: string; p: Profile; set: (patch: Partial<Profile>) => void }) {
  const unit = unitOf(id);
  const sliderable = (unit === 'veces' || unit === 'minutos') && id !== 'procrastination';
  const cur = p.reduce?.[id];
  const mode = p.goals[id] as Goal | undefined;
  const pct = cur?.pct && cur.pct < 100 ? cur.pct : 50;
  const base = cur?.base ?? (unit === 'veces' ? 3 : 60);
  const pick = (g: Goal) => set({ goals: { ...p.goals, [id]: g }, ...(g === 'reducir' && sliderable ? { reduce: { ...p.reduce, [id]: { pct, base } } } : {}) });
  const apply = (nextPct: number, nextBase: number) => set({ goals: { ...p.goals, [id]: 'reducir' }, reduce: { ...p.reduce, [id]: { pct: nextPct, base: nextBase } } });
  const stepB = unit === 'veces' ? 1 : 15;
  const maxB = unit === 'veces' ? 20 : 600;
  const target = Math.round(base * (1 - pct / 100));
  useEffect(() => { if (id === 'procrastination' && !p.goals[id]) set({ goals: { ...p.goals, [id]: 'reducir' }, reduce: { ...p.reduce, [id]: { pct: 0, base: 45 } } }); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  if (id === 'procrastination') {
    const min = cur?.base ?? 45;
    const setMin = (m: number) => set({ goals: { ...p.goals, [id]: 'reducir' }, reduce: { ...p.reduce, [id]: { pct: 0, base: m } } });
    return (
      <View style={s.goalGroup}>
        <View style={s.habHead}><HabitIcon id={id} size={32} /><Text style={s.goalHabit}>{nameOf(id)}</Text></View>
        <Text style={s.pct}>Tiempo concentrado al día</Text>
        <View style={s.baseRow}>
          <Text style={s.baseLabel}>Al menos</Text>
          <Tap accessibilityLabel="Menos" onPress={() => setMin(Math.max(10, min - 5))} style={s.step}><Text style={s.stepText}>−</Text></Tap>
          <Text style={s.baseVal}>{min} min</Text>
          <Tap accessibilityLabel="Más" onPress={() => setMin(Math.min(240, min + 5))} style={s.step}><Text style={s.stepText}>+</Text></Tap>
        </View>
      </View>
    );
  }
  return (
    <View style={s.goalGroup}>
      <View style={s.habHead}><HabitIcon id={id} size={32} /><Text style={s.goalHabit}>{nameOf(id)}</Text></View>
      {(['reducir', 'dejar'] as Goal[]).map((g) => (
        <Option key={g} label={g === 'reducir' ? 'Reducir' : 'Dejarlo'} on={mode === g} onPress={() => pick(g)} />
      ))}
      {sliderable && mode === 'reducir' && (<>
        <Text style={s.pct}>Reducir un {pct} %</Text>
        <Slider value={pct} min={10} max={90} step={10} label={`Porcentaje de reducción de ${nameOf(id)}`} unit=" %" onChange={(v) => apply(v, base)} />
        <View style={s.baseRow}>
          <Text style={s.baseLabel}>Ahora, al día</Text>
          <Tap accessibilityLabel="Menos" onPress={() => apply(pct, Math.max(1, base - stepB))} style={s.step}><Text style={s.stepText}>−</Text></Tap>
          <Text style={s.baseVal}>{base} {unit === 'veces' ? (base === 1 ? 'vez' : 'veces') : 'min'}</Text>
          <Tap accessibilityLabel="Más" onPress={() => apply(pct, Math.min(maxB, base + stepB))} style={s.step}><Text style={s.stepText}>+</Text></Tap>
        </View>
        <Text style={s.target}>Tu límite: {target} {unit === 'veces' ? (target === 1 ? 'vez' : 'veces') : 'min'} al día</Text>
      </>)}
    </View>
  );
}

// Entrada: una pregunta y una respuesta, escritas en su sitio.
function Manifesto({ onNext, onClose }: { onNext: () => void; onClose?: () => void }) {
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
      {onClose ? <View style={{ alignSelf: 'flex-end', padding: space(4) }}><CloseButton onPress={onClose} label="Cerrar sin guardar" /></View> : null}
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
  pct: { fontFamily: font.display, fontSize: 24, letterSpacing: -0.6, color: color.text, marginBottom: space(1) },
  baseRow: { flexDirection: 'row', alignItems: 'center', gap: space(3), marginTop: space(3) },
  baseLabel: { flex: 1, fontFamily: font.body, fontSize: 15, color: color.text2 },
  baseVal: { minWidth: 72, textAlign: 'center', fontFamily: font.displayMedium, fontSize: 16, color: color.text },
  step: { width: 44, height: 44, borderRadius: 22, borderWidth: 1, borderColor: color.line, alignItems: 'center', justifyContent: 'center' },
  stepText: { fontFamily: font.display, fontSize: 22, color: color.text },
  target: { fontFamily: font.bodyMedium, fontSize: 13, color: color.accent, marginTop: space(2) },
  goalHabit: { textAlign: 'center', fontFamily: font.display, fontSize: 24, letterSpacing: -0.6, color: color.accent, marginBottom: space(2) },
  manifesto: { textAlign: 'center', fontFamily: font.display, fontSize: 32, lineHeight: 38, letterSpacing: -1.2, color: color.text },
  sub: { textAlign: 'center', fontFamily: font.displayMedium, fontSize: 12, letterSpacing: 1.6, textTransform: 'uppercase', color: color.text2, marginBottom: space(1) },
  note: { fontSize: 14, marginBottom: space(2) },
  close: { fontFamily: font.body, fontSize: 14, color: color.text2 },
  habHead: { flexDirection: 'row', alignItems: 'center', gap: space(3), marginBottom: space(2) },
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
