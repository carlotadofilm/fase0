// Registro diario por hábito: cada uno con su unidad (veces, minutos o sí/no) y su objetivo.
import { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { addDays, localDateKey } from '../core/dates.ts';
import { amountOn, describeGoal, goalAt, meets, unitOf } from '../core/goals.ts';
import { shortDay } from '../core/text.ts';
import { habitById } from '../content/habits.ts';
import { useStore } from '../state/store.tsx';
import { Button, Header } from '../ui/kit.tsx';
import { Icon } from '../ui/Icon.tsx';
import { HabitIcon } from '../ui/HabitIcon.tsx';
import { HABIT_UNDO_HOLD_MS, Tap, TapCheck } from '../ui/motion.tsx';
import { color, font, size, space } from '../ui/theme.ts';

const BACK_DAYS = 90;

export default function Registro() {
  const { state } = useStore();
  const today = localDateKey(new Date());
  const { day: dayParam } = useLocalSearchParams<{ day?: string }>();
  const [day, setDay] = useState(dayParam && dayParam <= today ? dayParam : today);
  const idx = Math.round((Date.parse(today) - Date.parse(day)) / 86400000);
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: color.bg }}>
      <Header title="Registro" />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={{ paddingHorizontal: size.margin, paddingBottom: space(10) }} keyboardShouldPersistTaps="handled">
          <View style={s.days}>
            <Tap accessibilityLabel="Día anterior" disabled={idx >= BACK_DAYS} onPress={() => setDay(addDays(day, -1))} style={[s.arrow, idx >= BACK_DAYS && { opacity: 0.3 }]}><Icon name="back" size={20} tint={color.text} /></Tap>
            <Text style={s.dayText}>{day === today ? 'Hoy' : shortDay(day)}</Text>
            <Tap accessibilityLabel="Día siguiente" disabled={day === today} onPress={() => setDay(addDays(day, 1))} style={[s.arrow, day === today && { opacity: 0.3 }]}><View style={{ transform: [{ scaleX: -1 }] }}><Icon name="back" size={20} tint={color.text} /></View></Tap>
          </View>
          {state.activeHabits.map((id) => <HabitEntry key={`${id}:${day}`} habitId={id} day={day} />)}
          <Text style={s.note}>Lo que no registres no cuenta como éxito ni como fallo.</Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function HabitEntry({ habitId, day }: { habitId: string; day: string }) {
  const { state, dispatch } = useStore();
  const habit = habitById(habitId)!;
  const unit = habit.tracking === 'phone' && !habit.positive ? 'sino' : unitOf(habitId);
  const phone = habit.tracking === 'phone';
  const pos = !!habit.positive;
  const goal = goalAt(state.goals[habitId], day);
  const saved = amountOn(state.logs, state.counts, state.amounts, habitId, day);
  const [text, setText] = useState(saved !== undefined ? String(saved) : '');
  useEffect(() => { setText(saved !== undefined ? String(saved) : ''); }, [saved]);
  const n = text === '' ? undefined : Math.max(0, Math.min(unit === 'minutos' ? 1440 : 99, parseInt(text, 10) || 0));
  const save = (v: number) => dispatch({ type: 'logAmount', habitId, day, amount: v });
  const logged = state.logs[habitId]?.[day] !== undefined;
  const slip = state.logs[habitId]?.[day] === 'yes';
  const ok = saved !== undefined && !!goal && meets(goal.kind, goal.limit, saved);
  const result = saved === undefined || !goal ? null : pos ? (ok ? 'Hecho' : 'Hoy no') : ok ? 'Dentro del objetivo' : 'Fuera del objetivo';
  return (
    <View style={s.card}>
      <View style={s.cardHead}>
        <View style={s.title}><HabitIcon id={habitId} size={36} /><Text style={s.name}>{habit.name}</Text></View>
        <Text style={s.goal}>{pos ? 'Cada día' : describeGoal(goal, habitId)}</Text>
      </View>
      {unit === 'sino' ? (
        <>
          <Text style={s.q}>{phone ? '¿Has respetado tu objetivo hoy?' : habit.question}</Text>
          {phone ? (
            <>
              <View style={s.yn}>
                {(['no', 'yes'] as const).map((v) => (
                  <Tap key={v} accessibilityRole="radio" accessibilityState={{ selected: logged && (v === 'yes') === slip }} onPress={() => dispatch({ type: 'log', habitId, day, value: v })} style={[s.choice, logged && (v === 'yes') === slip && { borderColor: v === 'no' ? color.accent : color.text2 }]}>
                    <Text style={[s.choiceText, logged && (v === 'yes') === slip && v === 'no' && { color: color.accent }]}>{v === 'no' ? 'Sí' : 'No'}</Text>
                  </Tap>
                ))}
              </View>
              <Text style={s.auto}>Manual por ahora: cuando pueda medirse solo desde el iPhone, se rellenará sin que hagas nada.</Text>
            </>
          ) : (
          <View style={s.yn}>
            {([0, 1] as const).map((v) => (
              <Tap key={v} accessibilityRole="radio" accessibilityState={{ selected: saved === v }} onPress={() => save(v)} style={[s.choice, saved === v && { borderColor: v === 0 ? color.accent : color.text2 }]}>
                <Text style={[s.choiceText, saved === v && v === 0 && { color: color.accent }]}>{(v === 0) === pos ? 'Sí' : 'No'}</Text>
              </Tap>
            ))}
          </View>
          )}
        </>
      ) : (
        <>
          <Text style={s.q}>{unit === 'minutos' ? (habitId === 'procrastination' ? '¿Cuántos minutos has estado concentrado?' : '¿Cuántos minutos has dedicado?') : '¿Cuántas veces?'}</Text>
          <View style={s.inputRow}>
            <TextInput value={text} onChangeText={(t) => setText(t.replace(/[^0-9]/g, '').slice(0, 4))} keyboardType="number-pad" placeholder="0" placeholderTextColor={color.text2}
              accessibilityLabel={unit === 'minutos' ? 'Minutos' : 'Veces'} style={s.input} maxLength={4} />
            <Text style={s.unit}>{unit === 'minutos' ? 'min' : 'veces'}</Text>
            <View style={{ flex: 1 }} />
            <Button label={saved !== undefined && n === saved ? 'Guardado' : 'Guardar'} disabled={n === undefined || n === saved} onPress={() => n !== undefined && save(n)} style={s.save} />
          </View>
          {unit === 'minutos' && (
            <View style={s.chips}>
              {[0, 15, 30, 60, 120].map((v) => (
                <Tap key={v} onPress={() => setText(String(v))} style={s.chip}><Text style={s.chipText}>{v === 0 ? 'Nada' : `${v} min`}</Text></Tap>
              ))}
            </View>
          )}
        </>
      )}
      {(logged || saved !== undefined) && (
        <View style={s.undoRow}>
          <TapCheck done label={`${habit.name} registrado`} onConfirm={() => {}} onUndo={() => dispatch({ type: 'clearLog', habitId, day })} holdMs={HABIT_UNDO_HOLD_MS} size={22} />
          <Text style={s.undoTxt}>Mantén 7 s para borrar el registro</Text>
        </View>
      )}
      {result && <Text style={[s.result, (result.startsWith('Dentro') || result === 'Hecho') && { color: color.accent }]}>{result}{saved !== undefined && unit !== 'sino' ? ` · ${saved} ${unit === 'minutos' ? 'min' : saved === 1 ? 'vez' : 'veces'}` : ''}</Text>}
    </View>
  );
}

const s = StyleSheet.create({
  days: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginVertical: space(2) },
  arrow: { width: size.touch, height: size.touch, alignItems: 'center', justifyContent: 'center' },
  dayText: { fontFamily: font.display, fontSize: 20, letterSpacing: -0.5, color: color.text },
  card: { paddingVertical: space(5), borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: color.line },
  cardHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: space(3) },
  title: { flexDirection: 'row', alignItems: 'center', gap: space(3), flexShrink: 1 },
  name: { fontFamily: font.display, fontSize: 20, letterSpacing: -0.5, color: color.text, flexShrink: 1 },
  goal: { fontFamily: font.body, fontSize: 12, color: color.text2 },
  q: { fontFamily: font.body, fontSize: 15, color: color.text2, marginTop: space(2) },
  yn: { flexDirection: 'row', gap: space(2), marginTop: space(3) },
  choice: { flex: 1, minHeight: size.button, borderRadius: 16, borderWidth: 1, borderColor: color.line, alignItems: 'center', justifyContent: 'center' },
  choiceText: { fontFamily: font.display, fontSize: 17, color: color.text },
  inputRow: { flexDirection: 'row', alignItems: 'center', gap: space(2), marginTop: space(3) },
  input: { width: 96, height: size.button, borderRadius: 16, borderWidth: 1, borderColor: color.line, paddingHorizontal: space(4), color: color.text, fontFamily: font.display, fontSize: 24 },
  unit: { fontFamily: font.body, fontSize: 15, color: color.text2 },
  save: { minHeight: 44, paddingHorizontal: space(5) },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space(2), marginTop: space(3) },
  chip: { minHeight: 36, paddingHorizontal: space(3), borderRadius: 18, borderWidth: 1, borderColor: color.line, justifyContent: 'center' },
  chipText: { fontFamily: font.body, fontSize: 13, color: color.text },
  result: { fontFamily: font.bodyMedium, fontSize: 13, color: color.text2, marginTop: space(3) },
  auto: { fontFamily: font.body, fontSize: 12, lineHeight: 18, color: color.text2, marginTop: space(2) },
  undoRow: { flexDirection: 'row', alignItems: 'center', gap: space(2), marginTop: space(2) },
  undoTxt: { fontFamily: font.body, fontSize: 12, color: color.text2 },
  note: { fontFamily: font.body, fontSize: 12, lineHeight: 18, color: color.text2, marginTop: space(4) },
});
