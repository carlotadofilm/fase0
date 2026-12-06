import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import Animated from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { addDays, localDateKey } from '../../core/dates.ts';
import { milestones, nextMilestone } from '../../core/milestones.ts';
import { totalXp } from '../../core/progress.ts';
import { currentStreak, dayFulfilled, fulfilledDays } from '../../core/streaks.ts';
import { HABITS } from '../../content/habits.ts';
import { MOODS } from '../../content/moods.ts';
import { useStore } from '../../state/store.tsx';
import { remainingDays, shortDay } from '../../core/text.ts';
import { Big, Body, Label, Rule, Title } from '../../ui/kit.tsx';
import { Tap, enter } from '../../ui/motion.tsx';
import { color, font, space } from '../../ui/theme.ts';
import { useTabInset } from '../../ui/useTabInset.ts';

const WEEKDAYS = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];

export default function Progreso() {
  const tabInset = useTabInset();
  const { state } = useStore();
  const pro = state.plan === 'pro';
  const today = localDateKey(new Date());
  const habits = state.activeHabits;
  const days = fulfilledDays(state.logs, habits);
  const next = nextMilestone(days);
  const track = milestones(Math.max(next, 30)).slice(0, 10);
  const start = Object.values(state.habitStart).sort()[0] ?? today;

  // Calendario: 5 semanas terminando en la semana actual (lunes a domingo).
  const dow = (new Date().getDay() + 6) % 7;
  const gridStart = addDays(today, -dow - 28);
  const cells = Array.from({ length: 35 }, (_, i) => addDays(gridStart, i));
  const total = (d: string) => habits.reduce((n, h) => n + (state.logs[h]?.[d] === 'yes' ? state.counts[h]?.[d] ?? 1 : 0), 0);
  const counted = cells.filter((d) => d <= today && d >= start);
  const ok = counted.filter((d) => dayFulfilled(state.logs, habits, d) === true).length;
  const slips = counted.filter((d) => dayFulfilled(state.logs, habits, d) === false).length;
  const unknown = counted.length - ok - slips;

  // Veces por semana, últimas 6 semanas, por hábito.
  const weekStart = addDays(today, -dow);
  const weeks = Array.from({ length: 6 }, (_, i) => addDays(weekStart, -7 * (5 - i)));
  const perWeek = (h: string, ws: string) => Array.from({ length: 7 }, (_, k) => addDays(ws, k))
    .reduce((n, d) => n + (state.logs[h]?.[d] === 'yes' ? state.counts[h]?.[d] ?? 1 : 0), 0);

  const entries = Object.entries(state.journal).sort((a, b) => (a[0] < b[0] ? 1 : -1)).slice(0, 5);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: color.bg }} edges={['top']}>
      <ScrollView contentContainerStyle={{ padding: space(6), paddingBottom: tabInset }}>
        <Animated.View entering={enter(0)}><Label>Progreso</Label></Animated.View>
        <Animated.View entering={enter(1)} style={{ alignItems: 'center', marginTop: space(2) }}>
          <Text style={s.huge}>{days}</Text>
          <Text style={s.hugeUnit}>días cumpliendo</Text>
        </Animated.View>

        {/* Camino de hitos */}
        <Animated.View entering={enter(2)} style={s.track}>
          <View style={s.trackLine} />
          {track.map((m) => {
            const reached = days >= m;
            const isNext = m === next;
            return (
              <View key={m} style={{ alignItems: 'center', flex: 1 }}>
                <View style={[s.node, reached && s.nodeOn, isNext && s.nodeNext]} />
                <Text style={[s.nodeText, (reached || isNext) && { color: reached ? color.accent : color.text }]}>{m}</Text>
              </View>
            );
          })}
        </Animated.View>
        <Body dim style={{ fontSize: 14 }}>{days === 0 ? 'Tu primer día cumplido aparecerá con tu primer registro.' : `${remainingDays(next - days)} para llegar a ${next} días.`}</Body>

        <Rule />
        <Label>{pro ? 'Últimas 5 semanas' : 'Últimas 2 semanas'}</Label>
        <View style={s.week}>{WEEKDAYS.map((w) => <Text key={w} style={s.wd}>{w}</Text>)}</View>
        <Animated.View entering={enter(3)} style={s.grid}>
          {(pro ? cells : cells.slice(-14)).map((d) => {
            const f = d > today || d < start ? undefined : dayFulfilled(state.logs, habits, d);
            const n = total(d);
            return (
              <View key={d} style={s.cellWrap} accessibilityLabel={`${d}: ${f === true ? 'cumplido' : f === false ? `${n} veces` : 'sin registro'}`}>
                <View style={[s.cell, f === true && s.cellOk, f === false && s.cellSlip, f === null && s.cellUnknown, d === today && s.cellToday]}>
                  {f === false ? <Text style={s.cellN}>{n}</Text> : null}
                </View>
              </View>
            );
          })}
        </Animated.View>
        <View style={s.legend}>
          <Legend style={s.cellOk} label={`${ok} cumplidos`} />
          <Legend style={s.cellSlip} label={`${slips} con tropiezo`} />
          <Legend style={s.cellUnknown} label={`${unknown} sin registro`} />
        </View>

        {habits.map((h) => {
          const name = HABITS.find((x) => x.id === h)!.name;
          const counts = weeks.map((w) => perWeek(h, w));
          const lock = !pro;
          const max = Math.max(3, ...counts);
          const thisW = counts[5], lastW = counts[4];
          return (
            <View key={h}>
              <Rule />
              <Text style={s.habit}>{name}</Text>
              <Text style={s.habitGoal}>{state.profile.goals[h] === 'dejar' ? 'Objetivo: dejarlo' : 'Objetivo: reducir'}</Text>
              <View style={{ flexDirection: 'row', marginTop: space(4) }}>
                <Big value={currentStreak(state.logs[h] ?? {}, today, state.habitStart[h] ?? today)} label="Racha" accent />
                <Big value={thisW} label="Veces esta semana" />
                <Big value={lastW} label="La anterior" />
              </View>
              {lock ? (
                <Tap onPress={() => router.push('/paywall?reason=stats')} accessibilityRole="button" style={s.lockCard}>
                  <Text style={s.lockTitle}>Barras de 6 semanas · PRO</Text>
                  <Text style={s.lockSub}>Mira cómo evoluciona cada hábito semana a semana.</Text>
                </Tap>
              ) : (<>
              <View style={s.bars}>
                {counts.map((c, i) => (
                  <View key={i} style={{ flex: 1, alignItems: 'center', gap: space(1) }}>
                    <Text style={s.barN}>{c}</Text>
                    <View style={s.barTrack}>{c > 0 ? <View style={[s.barFill, { height: `${(c / max) * 100}%` }, i === 5 && { backgroundColor: color.text }]} /> : <View style={s.barZero} />}</View>
                    <Text style={s.barL}>{shortDay(weeks[i])}</Text>
                  </View>
                ))}
              </View>
              <Body dim style={{ fontSize: 13 }}>
                {thisW < lastW ? `${lastW - thisW} veces menos que la semana pasada.` : thisW === 0 ? 'Ninguna vez esta semana.' : 'Veces registradas por semana.'}
              </Body>
              </>)}
            </View>
          );
        })}

        <Rule />
        <Label>Diario</Label>
        {entries.length === 0 ? (
          <Body dim style={{ marginTop: space(3) }}>Aún no hay entradas.</Body>
        ) : entries.map(([d, e]) => (
          <View key={d} style={s.entry}>
            <Text style={s.entryDate}>{new Date(d + 'T12:00:00').toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric', month: 'short' })}</Text>
            <View style={{ alignSelf: 'stretch' }}>
              <Text style={s.entryMood}>{MOODS[e.mood - 1] ?? 'Sin valorar'}</Text>
              {e.note ? <Body dim style={{ fontSize: 14 }} numberOfLines={3}>{e.note}</Body> : null}
            </View>
          </View>
        ))}

        {state.urges.length > 0 && (() => {
          const tally = (key: 'trigger' | 'alt') => {
            const m: Record<string, number> = {};
            state.urges.forEach((u) => { const v = u[key]; if (v) m[v] = (m[v] ?? 0) + 1; });
            return Object.entries(m).sort((a, b) => b[1] - a[1])[0];
          };
          const top = tally('trigger');
          const rated = state.urges.filter((u) => u.alt && u.helped);
          const best: Record<string, number[]> = {};
          rated.forEach((u) => { (best[u.alt!] ??= []).push(u.helped!); });
          const bestAlt = Object.entries(best).map(([k, v]) => [k, v.reduce((a, b) => a + b, 0) / v.length] as const).sort((a, b) => b[1] - a[1])[0];
          if (!top && !bestAlt) return null;
          return (
            <>
              <Rule />
              <Label>Tus impulsos</Label>
              {top && <Body dim style={{ marginTop: space(2) }}>Lo que más los dispara: {top[0]} ({top[1]} {top[1] === 1 ? 'vez' : 'veces'}).</Body>}
              {bestAlt && <Body dim style={{ marginTop: space(2) }}>Lo que mejor te ha funcionado: «{bestAlt[0]}» ({bestAlt[1].toFixed(1)} de 5).</Body>}
            </>
          );
        })()}
        <Rule />
        <View style={{ flexDirection: 'row' }}>
          <Big value={totalXp(state.xp)} label="XP total" />
          <Big value={Object.values(state.done).reduce((n, a) => n + a.length, 0)} label="Misiones" />
          <Big value={state.urges.length} label="Impulsos atendidos" />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function Legend({ style, label }: { style: object; label: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: space(2) }}>
      <View style={[{ width: 12, height: 12, borderRadius: 3 }, style]} />
      <Text style={s.legendText}>{label}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  huge: { textAlign: 'center', fontFamily: font.display, fontSize: 96, lineHeight: 100, letterSpacing: -5, color: color.accent },
  hugeUnit: { textAlign: 'center', fontFamily: font.display, fontSize: 20, lineHeight: 24, color: color.text, letterSpacing: -0.4, paddingBottom: space(3) },
  track: { flexDirection: 'row', marginTop: space(8), marginBottom: space(4) },
  trackLine: { position: 'absolute', left: '5%', right: '5%', top: 6, height: 1, backgroundColor: color.line },
  node: { width: 13, height: 13, borderRadius: 7, borderWidth: 1, borderColor: color.text2, backgroundColor: color.bg },
  nodeOn: { backgroundColor: color.accent, borderColor: color.accent },
  nodeNext: { borderColor: color.text, borderWidth: 2 },
  nodeText: { fontFamily: font.displayMedium, fontSize: 11, color: color.text2, marginTop: space(2) },
  week: { flexDirection: 'row', marginTop: space(4) },
  wd: { flex: 1, textAlign: 'center', fontFamily: font.displayMedium, fontSize: 11, color: color.text2 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', marginTop: space(2) },
  cellWrap: { width: `${100 / 7}%`, padding: 3 },
  cell: { aspectRatio: 1, borderRadius: 8, alignItems: 'center', justifyContent: 'center', backgroundColor: 'transparent' },
  cellOk: { backgroundColor: color.accent },
  cellSlip: { borderWidth: 1, borderColor: color.text2, backgroundColor: color.surface },
  cellUnknown: { borderWidth: 1, borderColor: color.line, borderStyle: 'dashed' },
  cellToday: { borderWidth: 2, borderColor: color.text },
  cellN: { fontFamily: font.display, fontSize: 14, color: color.text },
  lockCard: { marginTop: space(4), padding: space(4), borderRadius: 16, borderWidth: 1, borderColor: color.accent, borderStyle: 'dashed' },
  lockTitle: { fontFamily: font.display, fontSize: 16, color: color.accent },
  lockSub: { fontFamily: font.body, fontSize: 13, color: color.text2, marginTop: 2 },
  legend: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: space(4), marginTop: space(3) },
  legendText: { fontFamily: font.body, fontSize: 13, color: color.text2 },
  habit: { textAlign: 'center', fontFamily: font.display, fontSize: 24, letterSpacing: -0.6, color: color.text },
  habitGoal: { textAlign: 'center', fontFamily: font.body, fontSize: 14, color: color.text2, marginTop: 2 },
  bars: { flexDirection: 'row', gap: space(2), height: 130, marginTop: space(5), marginBottom: space(2) },
  barN: { fontFamily: font.displayMedium, fontSize: 12, color: color.text2 },
  barTrack: { flex: 1, width: '70%', justifyContent: 'flex-end' },
  barZero: { width: '100%', height: 2, borderRadius: 1, backgroundColor: color.line },
  barFill: { width: '100%', backgroundColor: color.text2, borderRadius: 4 },
  barL: { fontFamily: font.displayMedium, fontSize: 11, color: color.text2 },
  entry: { alignItems: 'center', gap: space(1), paddingVertical: space(4), borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: color.line },
  entryDate: { textAlign: 'center', fontFamily: font.displayMedium, fontSize: 12, color: color.text2, textTransform: 'uppercase', letterSpacing: 0.5 },
  entryMood: { textAlign: 'center', fontFamily: font.display, fontSize: 18, color: color.text },
});
