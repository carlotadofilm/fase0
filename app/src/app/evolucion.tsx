// Cómo evolucionan las misiones: una primera semana fácil y después un crecimiento gradual (exponencial, con tope).
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { localDateKey } from '../core/dates.ts';
import { GROWTH, LEVELS, MAX_CAP, WEEK_DAYS, capFor, countFor, doneDaysBefore, growthCap, steadyCap, type Level } from '../core/firstWeek.ts';
import { useStore } from '../state/store.tsx';
import { Header } from '../ui/kit.tsx';
import { Option } from '../ui/motion.tsx';
import { color, font, size, space } from '../ui/theme.ts';

const LABEL: Record<Level, string> = { suave: 'Suave', medio: 'Medio', reto: 'Reto' };

export default function Evolucion() {
  const { state, dispatch } = useStore();
  const today = localDateKey(new Date());
  const chosen = state.level;
  const [view, setView] = useState<Level>(chosen ?? 'medio');
  const level = chosen ?? view;
  const done = doneDaysBefore(state.done, today);
  const weeks = Array.from({ length: 8 }, (_, i) => ({ n: i + 2, cap: state.keepPace && chosen ? steadyCap(level) : growthCap(level, WEEK_DAYS * (i + 1)), from: WEEK_DAYS * (i + 1) }));
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: color.bg }}>
      <Header title="Evolución de tus misiones" />
      <ScrollView contentContainerStyle={{ paddingHorizontal: size.margin, paddingBottom: space(10) }}>
        {LEVELS.map((l) => (
          <Option key={l} label={LABEL[l]} on={level === l} onPress={() => { if (chosen) dispatch({ type: 'setLevel', level: l }); else setView(l); }} />
        ))}

        <Text style={s.h}>Primera semana</Text>
        {Array.from({ length: WEEK_DAYS }, (_, i) => i + 1).map((d) => {
          const here = chosen && done < WEEK_DAYS && done + 1 === d;
          return (
            <Row key={d} left={`Día ${d}`} right={d === 1 ? '1 misión · la que elijas' : `hasta ${capFor(level, d)} min · ${countFor(d)} misiones`} pct={capFor(level, d) / MAX_CAP} here={!!here} />
          );
        })}

        <Text style={s.h}>Después</Text>
        {weeks.map((w) => (
          <Row key={w.n} left={`Semana ${w.n}`} right={`hasta ${w.cap} min · 3 misiones`} pct={w.cap / MAX_CAP} here={!!chosen && done >= w.from && done < w.from + 7 && done >= WEEK_DAYS} />
        ))}
        <Text style={s.note}>
          Sube un {Math.round((GROWTH - 1) * 100)} % cada 7 días con misión hecha, hasta {MAX_CAP} min. Los días que te saltes no cuentan ni empeoran nada. Al acabar la primera semana puedes elegir «Mismo ritmo».
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

function Row({ left, right, pct, here }: { left: string; right: string; pct: number; here: boolean }) {
  return (
    <View style={s.row}>
      <Text style={[s.left, here && { color: color.accent }]}>{left}</Text>
      <View style={{ flex: 1 }}>
        <Text style={[s.right, here && { color: color.text }]}>{right}</Text>
        <View style={s.track}><View style={[s.fill, { width: `${Math.max(6, Math.round(pct * 100))}%`, backgroundColor: here ? color.accent : color.text2 }]} /></View>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  h: { fontFamily: font.displayMedium, fontSize: 15, color: color.text, marginTop: space(6), marginBottom: space(2) },
  row: { flexDirection: 'row', gap: space(3), paddingVertical: space(2), borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: color.line },
  left: { width: 74, fontFamily: font.bodyMedium, fontSize: 14, color: color.text2 },
  right: { fontFamily: font.body, fontSize: 14, color: color.text2 },
  track: { height: 3, borderRadius: 2, backgroundColor: color.line, marginTop: 6 },
  fill: { height: 3, borderRadius: 2 },
  note: { fontFamily: font.body, fontSize: 12, lineHeight: 18, color: color.text2, marginTop: space(5) },
});
