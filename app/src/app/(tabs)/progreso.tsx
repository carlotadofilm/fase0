import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import Animated from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { addDays, localDateKey } from '../../core/dates.ts';
import { describeGoal, goalAt, unitOf } from '../../core/goals.ts';
import { habitStats, dailyAmounts, barRatio } from '../../core/stats.ts';
import { bestStreak, combinedStreak, dayFulfilled, fulfilledDays } from '../../core/streaks.ts';
import { shortDay } from '../../core/text.ts';
import { HabitIcon } from '../../ui/HabitIcon.tsx';
import { nameOf } from '../../content/habits.ts';
import { MOODS } from '../../content/moods.ts';
import { useStore } from '../../state/store.tsx';
import { Row, Group } from '../../ui/kit.tsx';
import { Icon } from '../../ui/Icon.tsx';
import { Tap, enter } from '../../ui/motion.tsx';
import { color, font, size, space } from '../../ui/theme.ts';
import { useTabInset } from '../../ui/useTabInset.ts';

type Mode = 'semana' | 'mes' | 'total';
const WD = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];
const CELL = 30;

export default function Progreso() {
  const tabInset = useTabInset();
  const { state } = useStore();
  const [mode, setMode] = useState<Mode>('semana');
  const today = localDateKey(new Date());
  const pro = state.plan === 'pro';
  const habits = state.activeHabits;
  const start = Object.values(state.habitStart).sort()[0] ?? today;
  const dow = (new Date().getDay() + 6) % 7;
  const weekStart = addDays(today, -dow);
  const wantWeeks = mode === 'semana' ? 2 : mode === 'mes' ? 5 : 12;
  const weeks = pro ? wantWeeks : Math.min(wantWeeks, 2);
  const gridStart = addDays(weekStart, -7 * (weeks - 1));
  const cells = Array.from({ length: weeks * 7 }, (_, i) => addDays(gridStart, i));
  const statStart = mode === 'semana' ? addDays(today, -6) : mode === 'mes' ? addDays(today, -29) : start;
  const range = Array.from({ length: Math.round((Date.parse(today) - Date.parse(statStart)) / 86400000) + 1 }, (_, i) => addDays(statStart, i)).filter((d) => d >= start);
  const ok = range.filter((d) => dayFulfilled(state.logs, habits, d) === true).length;
  const off = range.filter((d) => dayFulfilled(state.logs, habits, d) === false).length;
  const none = range.length - ok - off;
  const streak = combinedStreak(state.logs, habits, today, start);
  const best = bestStreak(state.logs, habits, today, start);
  const total = fulfilledDays(state.logs, habits);
  const data = { logs: state.logs, counts: state.counts, amounts: state.amounts, goals: state.goals };
  const lastEntry = Object.entries(state.journal).sort((a, b) => (a[0] < b[0] ? 1 : -1))[0];
  const hasData = ok + off > 0;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: color.bg }} edges={['top']}>
      <ScrollView contentContainerStyle={{ paddingHorizontal: size.margin, paddingTop: space(2), paddingBottom: tabInset }} showsVerticalScrollIndicator={false}>
        <Animated.View entering={enter(0)}><Text style={s.title}>Progreso</Text></Animated.View>

        <View style={s.seg} accessibilityRole="tablist">
          {(['semana', 'mes', 'total'] as Mode[]).map((m) => (
            <Tap key={m} haptic accessibilityRole="tab" accessibilityState={{ selected: mode === m }} onPress={() => setMode(m)} style={[s.segItem, mode === m && s.segOn]}>
              <Text style={[s.segText, mode === m && { color: color.text }]}>{m === 'semana' ? 'Semana' : m === 'mes' ? 'Mes' : 'Total'}</Text>
            </Tap>
          ))}
        </View>

        <Animated.View entering={enter(1)} style={s.summary}>
          <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: space(2) }}>
            <Text style={s.big}>{mode === 'total' ? total : ok}</Text>
            <Text style={s.bigUnit}>{mode === 'total' ? (total === 1 ? 'día cumplido en total' : 'días cumplidos en total') : `${ok === 1 ? 'día en objetivo' : 'días en objetivo'} · ${mode === 'semana' ? 'últimos 7 días' : 'últimos 30 días'}`}</Text>
          </View>
          <View style={s.stats}>
            <Stat value={streak} label="racha" accent />
            <Stat value={best} label="mejor racha" />
            <Stat value={off} label="fuera del objetivo" />
            <Stat value={none} label="sin registro" />
          </View>
        </Animated.View>

        <View style={s.wd}>{WD.map((w) => <Text key={w} style={s.wdText}>{w}</Text>)}</View>
        <View style={s.grid}>
          {cells.map((d) => {
            const f = d > today || d < start ? null : dayFulfilled(state.logs, habits, d);
            const future = d > today;
            return <Cell key={d} day={d} state={future ? 'future' : d < start ? 'future' : f === true ? 'ok' : f === false ? 'off' : 'none'} />;
          })}
        </View>
        <View style={s.legend}>
          <Legend state="ok" label="En objetivo" /><Legend state="off" label="Fuera" /><Legend state="none" label="Sin registro" /><Legend state="future" label="Futuro" />
        </View>
        {!pro && wantWeeks > 2 && (
          <Tap accessibilityRole="button" onPress={() => router.push('/paywall?reason=stats')} style={{ marginTop: space(3) }}>
            <Text style={s.proNote}>Calendario completo con PRO</Text>
          </Tap>
        )}

        {!hasData && (
          <Text style={s.empty}>Las estadísticas aparecerán a medida que hagas registros. Mientras tanto, no se muestra nada que no sea real.</Text>
        )}

        {habits.map((h) => {
          const name = nameOf(h);
          const unit = unitOf(h);
          const g = goalAt(state.goals[h], today);
          const weekDays = Array.from({ length: 7 }, (_, i) => addDays(today, i - 6)).filter((d) => d >= start);
          const periodDays = range;
          const st = habitStats(h, periodDays, data);
          // Barras: por día en la semana; por semana en mes y total.
          const bars = mode === 'semana'
            ? weekDays.map((d) => ({ label: WD[(new Date(d + 'T12:00:00').getDay() + 6) % 7], v: dailyAmounts(h, [d], data)[0] }))
            : Array.from({ length: weeks }, (_, i) => { const ws = addDays(gridStart, i * 7); const days = Array.from({ length: 7 }, (_, k) => addDays(ws, k)).filter((d) => d <= today); const a = dailyAmounts(h, days, data); const rec = a.filter((x) => x !== undefined) as number[]; return { label: shortDay(ws), v: rec.length ? rec.reduce((x, y) => x + y, 0) : undefined }; });
          const limit = g && g.kind !== 'abstain' && mode === 'semana' ? g.limit : 0;
          const max = Math.max(limit, ...bars.map((b) => b.v ?? 0), 1);
          const showBars = pro && bars.some((b) => b.v !== undefined);
          const unitLabel = unit === 'minutos' ? 'min' : unit === 'veces' ? 'veces' : '';
          return (
            <View key={h} style={s.habit}>
              <View style={s.habitHead}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: space(2) }}><HabitIcon id={h} size={28} /><Text style={s.habitName}>{name}</Text></View>
                <Text style={s.habitGoal}>{describeGoal(g, h)}</Text>
              </View>
              {st.recorded === 0 ? (
                <Text style={s.habitLine}>Sin registros en este periodo.</Text>
              ) : (
                <Text style={s.habitLine}>
                  {st.within} de {st.recorded} {st.recorded === 1 ? 'día registrado' : 'días registrados'} dentro del objetivo
                  {unit !== 'sino' ? ` · ${unit === 'minutos' ? `media ${st.average} min` : `${st.total} ${st.total === 1 ? 'vez' : 'veces'} en total`}` : ''}.
                </Text>
              )}
              {!pro && st.recorded > 0 ? (
                <Tap accessibilityRole="button" onPress={() => router.push('/paywall?reason=stats')}><Text style={s.proNote}>Gráficos por hábito con PRO</Text></Tap>
              ) : showBars ? (
                <View style={s.bars}>
                  {limit > 0 && <View style={[s.limit, { bottom: 18 + barRatio(limit, max) * 80 }]} />}
                  {bars.map((b, i) => (
                    <View key={i} style={s.barCol} accessibilityLabel={`${b.label}: ${b.v === undefined ? 'sin registro' : `${b.v} ${unitLabel}`}`}>
                      <Text style={s.barN}>{b.v ?? ''}</Text>
                      <View style={s.barTrack}>
                        {b.v === undefined ? <View style={s.barNone} /> : b.v === 0 ? <View style={s.barZero} /> : <View style={[s.barFill, { height: Math.max(3, barRatio(b.v, max) * 80) }]} />}
                      </View>
                      <Text style={s.barL}>{b.label}</Text>
                    </View>
                  ))}
                </View>
              ) : null}
            </View>
          );
        })}

        <Group title="Más">
          <Row icon="clock" title="Historial" onPress={() => router.push('/historial')} />
          <Row icon="book" title="Diario" value={lastEntry ? `${shortDay(lastEntry[0])} · ${MOODS[lastEntry[1].mood - 1] ?? 'sin ánimo'}` : 'Sin entradas'} onPress={() => router.push('/diario')} last />
        </Group>
        <Group title="Impulsos">
          <Row title="Atendidos" value={String(state.urges.length)} />
          <Row title="Te ayudaron (4–5 de 5)" value={String(state.urges.filter((u) => (u.helped ?? 0) >= 4).length)} last />
        </Group>
      </ScrollView>
    </SafeAreaView>
  );
}

function Stat({ value, label, accent }: { value: number; label: string; accent?: boolean }) {
  return (
    <View style={{ flex: 1 }}>
      <Text style={[s.sVal, accent && { color: color.accent }]}>{value}</Text>
      <Text style={s.sLabel}>{label}</Text>
    </View>
  );
}

type CellState = 'ok' | 'off' | 'none' | 'future';
// Cada estado se distingue por la forma, no solo por el color: relleno con check, borde con aspa, borde discontinuo, punto.
function Cell({ day, state }: { day: string; state: CellState }) {
  const label = { ok: 'en objetivo', off: 'fuera del objetivo', none: 'sin registro', future: 'futuro' }[state];
  return (
    <View style={s.cellWrap} accessible accessibilityLabel={`${shortDay(day)}: ${label}`}>
      {state === 'ok' && <View style={[s.cell, { backgroundColor: color.accent }]}><Icon name="check" size={14} tint={color.onAccent} width={2.4} /></View>}
      {state === 'off' && <View style={[s.cell, { borderWidth: 1.5, borderColor: color.text2 }]}><Icon name="close" size={12} tint={color.text2} /></View>}
      {state === 'none' && <View style={[s.cell, { borderWidth: 1.5, borderColor: color.line, borderStyle: 'dashed' }]} />}
      {state === 'future' && <View style={s.dot} />}
    </View>
  );
}
function Legend({ state, label }: { state: CellState; label: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: space(1) }}>
      <View style={{ transform: [{ scale: 0.55 }], width: 18, height: 18, alignItems: 'center', justifyContent: 'center' }}><Cell day="2026-01-01" state={state} /></View>
      <Text style={s.legendText}>{label}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  title: { fontFamily: font.display, fontSize: 32, letterSpacing: -1.2, color: color.text },
  seg: { flexDirection: 'row', backgroundColor: color.surface, borderRadius: 12, padding: 3, marginTop: space(4) },
  segItem: { flex: 1, minHeight: 36, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  segOn: { backgroundColor: color.line },
  segText: { fontFamily: font.bodyMedium, fontSize: 13, color: color.text2 },
  summary: { marginTop: space(5) },
  big: { fontFamily: font.display, fontSize: 48, letterSpacing: -2, color: color.text },
  bigUnit: { fontFamily: font.body, fontSize: 14, color: color.text2, flexShrink: 1 },
  stats: { flexDirection: 'row', marginTop: space(3), marginBottom: space(5) },
  sVal: { fontFamily: font.display, fontSize: 22, letterSpacing: -0.6, color: color.text },
  sLabel: { fontFamily: font.body, fontSize: 11, color: color.text2, marginTop: 1 },
  wd: { flexDirection: 'row' },
  wdText: { flex: 1, textAlign: 'center', fontFamily: font.body, fontSize: 11, color: color.text2, marginBottom: space(1) },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  cellWrap: { width: `${100 / 7}%`, alignItems: 'center', paddingVertical: 3 },
  cell: { width: CELL, height: CELL, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  dot: { width: 4, height: 4, borderRadius: 2, backgroundColor: color.line, marginVertical: CELL / 2 - 2 },
  legend: { flexDirection: 'row', flexWrap: 'wrap', gap: space(3), marginTop: space(2) },
  legendText: { fontFamily: font.body, fontSize: 11, color: color.text2 },
  proNote: { fontFamily: font.bodyMedium, fontSize: 13, color: color.accent, minHeight: 32, paddingTop: space(1) },
  empty: { fontFamily: font.body, fontSize: 14, lineHeight: 21, color: color.text2, marginTop: space(6) },
  habit: { marginTop: space(6), paddingTop: space(5), borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: color.line },
  habitHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', gap: space(3) },
  habitName: { fontFamily: font.display, fontSize: 20, letterSpacing: -0.5, color: color.text, flexShrink: 1 },
  habitGoal: { fontFamily: font.body, fontSize: 12, color: color.text2 },
  habitLine: { fontFamily: font.body, fontSize: 13, lineHeight: 19, color: color.text2, marginTop: space(2) },
  bars: { flexDirection: 'row', gap: space(2), marginTop: space(3), height: 130, alignItems: 'flex-end' },
  limit: { position: 'absolute', left: 0, right: 0, borderTopWidth: 1, borderTopColor: color.text2, borderStyle: 'dashed', opacity: 0.6 },
  barCol: { flex: 1, alignItems: 'center', justifyContent: 'flex-end', gap: 2, height: '100%' },
  barN: { fontFamily: font.body, fontSize: 10, color: color.text2, height: 14 },
  barTrack: { width: '70%', height: 80, justifyContent: 'flex-end' },
  barFill: { width: '100%', backgroundColor: color.text2, borderRadius: 4 },
  barZero: { width: "100%", height: 2, borderRadius: 1, backgroundColor: color.text2 },
  barNone: { width: '100%', height: 0, borderTopWidth: 1, borderTopColor: color.line, borderStyle: 'dashed' },
  barL: { fontFamily: font.body, fontSize: 10, color: color.text2, height: 16 },
});
