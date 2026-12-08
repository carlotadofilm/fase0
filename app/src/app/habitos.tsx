// Mis hábitos: objetivo y unidad de cada uno. Los cambios rigen desde hoy; los días anteriores no se tocan.
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { localDateKey } from '../core/dates.ts';
import { describeGoal, goalAt, unitOf, type GoalKind } from '../core/goals.ts';
import { habitById } from '../content/habits.ts';
import { useStore } from '../state/store.tsx';
import { Button, Header, Row } from '../ui/kit.tsx';
import { Tap } from '../ui/motion.tsx';
import { HabitIcon } from '../ui/HabitIcon.tsx';
import { color, font, size, space } from '../ui/theme.ts';

const KINDS: Record<string, { kind: GoalKind; label: string }[]> = {
  veces: [{ kind: 'abstain', label: 'Dejarlo' }, { kind: 'maxCount', label: 'Máximo de veces' }],
  minutos: [{ kind: 'abstain', label: 'Dejarlo' }, { kind: 'maxMinutes', label: 'Máximo de minutos' }],
  minutosMin: [{ kind: 'minMinutes', label: 'Mínimo de minutos' }],
};

export default function Habitos() {
  const { state, dispatch } = useStore();
  const today = localDateKey(new Date());
  const [open, setOpen] = useState<string | null>(null);
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: color.bg }}>
      <Header title="Mis hábitos" />
      <ScrollView contentContainerStyle={{ paddingHorizontal: size.margin, paddingBottom: space(10) }}>
        {state.activeHabits.map((id) => {
          const h = habitById(id)!;
          const g = goalAt(state.goals[id], today);
          const unit = unitOf(id);
          return (
            <View key={id}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: space(3) }}>
                <HabitIcon id={id} size={36} />
                <View style={{ flex: 1 }}><Row title={h.name} value={h.positive ? 'Cada día' : describeGoal(g, id)} onPress={h.positive ? undefined : () => setOpen(open === id ? null : id)} /></View>
              </View>
              {open === id && !h.positive && <GoalEditor habitId={id} />}
            </View>
          );
        })}
        <Text style={s.note}>Los cambios rigen desde hoy. Los días anteriores se quedan como estaban.</Text>
        <Button variant="ghost" label="Cambiar mis hábitos" style={{ marginTop: space(6) }} onPress={() => { dispatch({ type: 'editProfile' }); router.replace('/onboarding'); }} />
      </ScrollView>
    </SafeAreaView>
  );
}

function GoalEditor({ habitId }: { habitId: string }) {
  const { state, dispatch } = useStore();
  const today = localDateKey(new Date());
  const unit = unitOf(habitId);
  const g = goalAt(state.goals[habitId], today);
  const options = habitId === 'procrastination' ? KINDS.minutosMin : KINDS[unit] ?? [{ kind: 'abstain' as GoalKind, label: 'Dejarlo' }];
  const [kind, setKind] = useState<GoalKind>(g?.kind ?? options[0].kind);
  const [limit, setLimit] = useState(g?.limit || (kind === 'maxCount' ? 1 : kind === 'minMinutes' ? 45 : 30));
  const step = kind === 'maxCount' ? 1 : 5;
  const needsLimit = kind !== 'abstain';
  const suffix = kind === 'maxCount' ? (limit === 1 ? 'vez al día' : 'veces al día') : 'min al día';
  return (
    <View style={s.editor}>
      {options.length > 1 && (
        <View style={s.kinds}>
          {options.map((o) => (
            <Tap key={o.kind} accessibilityRole="radio" accessibilityState={{ selected: kind === o.kind }} onPress={() => { setKind(o.kind); if (o.kind !== 'abstain' && !limit) setLimit(o.kind === 'maxCount' ? 1 : 30); }} style={[s.kind, kind === o.kind && { borderColor: color.accent }]}>
              <Text style={[s.kindText, kind === o.kind && { color: color.accent }]}>{o.label}</Text>
            </Tap>
          ))}
        </View>
      )}
      {needsLimit && (
        <View style={s.stepper}>
          <Tap accessibilityLabel="Menos" onPress={() => setLimit(Math.max(kind === 'maxCount' ? 1 : 5, limit - step))} style={s.stepBtn}><Text style={s.stepText}>−</Text></Tap>
          <Text style={s.limit}>{limit} <Text style={s.suffix}>{suffix}</Text></Text>
          <Tap accessibilityLabel="Más" onPress={() => setLimit(Math.min(kind === 'maxCount' ? 20 : 600, limit + step))} style={s.stepBtn}><Text style={s.stepText}>+</Text></Tap>
        </View>
      )}
      <Button label="Guardar desde hoy" onPress={() => dispatch({ type: 'setGoal', habitId, kind, limit: needsLimit ? limit : 0, from: today })} style={{ marginTop: space(3) }} />
    </View>
  );
}

const s = StyleSheet.create({
  editor: { paddingBottom: space(5) },
  kinds: { flexDirection: 'row', gap: space(2) },
  kind: { flex: 1, minHeight: 44, borderRadius: 14, borderWidth: 1, borderColor: color.line, alignItems: 'center', justifyContent: 'center', paddingHorizontal: space(2) },
  kindText: { fontFamily: font.bodyMedium, fontSize: 13, color: color.text, textAlign: 'center' },
  stepper: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: space(4) },
  stepBtn: { width: 48, height: 48, borderRadius: 24, borderWidth: 1, borderColor: color.line, alignItems: 'center', justifyContent: 'center' },
  stepText: { fontFamily: font.display, fontSize: 24, color: color.text },
  limit: { fontFamily: font.display, fontSize: 28, letterSpacing: -0.8, color: color.text },
  suffix: { fontFamily: font.body, fontSize: 14, letterSpacing: 0, color: color.text2 },
  note: { fontFamily: font.body, fontSize: 12, lineHeight: 18, color: color.text2, marginTop: space(4) },
});
