// "Tengo un impulso": calma y respuesta inmediata. Pausa → qué necesitas (opcional) → una acción → valorar. Sin XP. Siempre gratis.
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { habitById, nameOf } from '../content/habits.ts';
import { useStore } from '../state/store.tsx';
import { Body, Button } from '../ui/kit.tsx';
import { HabitIcon } from '../ui/HabitIcon.tsx';
import { Breath, Tap } from '../ui/motion.tsx';
import { color, font, size, space } from '../ui/theme.ts';

const NEEDS: { id: string; label: string; ideas: string[] | null }[] = [
  { id: 'descansar', label: 'Descansar', ideas: ['Túmbate diez minutos, sin pantalla', 'Cierra los ojos y respira despacio', 'Bebe agua y siéntate junto a una ventana'] },
  { id: 'acompañado', label: 'Sentirme acompañado', ideas: ['Escribe o llama a alguien que te caiga bien', 'Sal a un sitio donde haya gente', 'Dile a alguien que hoy no es un buen día'] },
  { id: 'entorno', label: 'Cambiar de entorno', ideas: ['Sal de la habitación donde estás', 'Sal a la calle cinco minutos', 'Deja el móvil en otra estancia quince minutos'] },
  { id: 'pensar', label: 'Dejar de pensar', ideas: ['Haz algo con las manos: cocinar, ordenar, dibujar', 'Camina sin auriculares', 'Date una ducha'] },
  { id: 'actividad', label: 'Encontrar otra actividad', ideas: null },
  { id: 'nosé', label: 'No lo sé', ideas: null },
];

type Step = 'habit' | 'pause' | 'need' | 'idea' | 'rate' | 'end';

export default function Impulso() {
  const { state, dispatch } = useStore();
  const [habitId, setHabitId] = useState<string | null>(state.activeHabits.length === 1 ? state.activeHabits[0] : null);
  const [step, setStep] = useState<Step>(habitId ? 'pause' : 'habit');
  const [need, setNeed] = useState<string | undefined>();
  const [n, setN] = useState(0);
  const [at] = useState(() => new Date().toISOString());
  const [logged, setLogged] = useState(false);
  const habit = habitId ? habitById(habitId) : undefined;
  const ideas = (NEEDS.find((x) => x.id === need)?.ideas) ?? habit?.alternatives ?? [];
  const idea = ideas.length ? ideas[n % ideas.length] : 'Sal de la habitación donde estás';

  const accept = () => {
    if (!logged && habit) { dispatch({ type: 'urge', at, habitId: habit.id, trigger: need, alt: idea }); setLogged(true); }
    setStep('rate');
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: color.bg }}>
      <View style={s.top}>
        <Tap accessibilityRole="button" accessibilityLabel="Cerrar" haptic={false} onPress={() => router.back()} style={s.close}><Text style={s.closeText}>Cerrar</Text></Tap>
      </View>
      <View style={s.body}>
        {habit && step !== 'habit' && <View style={{ alignSelf: 'flex-start' }}><HabitIcon id={habit.id} size={48} /></View>}
        {step === 'habit' && (
          <View>
            <Text style={s.big}>¿De qué se trata?</Text>
            <View style={{ marginTop: space(6), gap: space(2) }}>
              {state.activeHabits.filter((id) => !habitById(id)?.positive).map((id) => (
                <Button key={id} variant="ghost" label={nameOf(id)} onPress={() => { setHabitId(id); setStep('pause'); }} />
              ))}
            </View>
          </View>
        )}

        {step === 'pause' && (
          <View style={{ flex: 1, justifyContent: 'space-between' }}>
            <View style={{ alignItems: 'center', marginTop: space(8) }}><Breath size={200} /></View>
            <View>
              <Text style={s.big}>Antes de actuar.</Text>
              <Text style={s.sub}>No tienes que decidir ahora.</Text>
            </View>
            <View style={{ gap: space(1) }}>
              <Button label="Seguir" onPress={() => setStep('need')} />
              <Tap accessibilityRole="button" onPress={() => setStep('idea')} style={s.link}><Text style={s.linkText}>Ir directo a una actividad</Text></Tap>
            </View>
          </View>
        )}

        {step === 'need' && (
          <View>
            <Text style={s.mid}>¿Qué necesitas realmente en este momento?</Text>
            <View style={{ marginTop: space(5), borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: color.line }}>
              {NEEDS.map((x) => (
                <Tap key={x.id} accessibilityRole="button" onPress={() => { setNeed(x.id); setN(0); setStep('idea'); }} style={s.need}>
                  <Text style={s.needText}>{x.label}</Text>
                </Tap>
              ))}
            </View>
          </View>
        )}

        {step === 'idea' && (
          <View style={{ flex: 1, justifyContent: 'space-between' }}>
            <View style={{ marginTop: space(10) }}>
              <Text style={s.sub}>Una idea para ahora</Text>
              <Text style={s.big}>{idea}.</Text>
              <Text style={[s.sub, { marginTop: space(4) }]}>El impulso puede seguir ahí. Tú no tienes que seguirlo.</Text>
            </View>
            <View style={{ gap: space(1) }}>
              <Button label="Lo hago ahora" onPress={accept} />
              <Tap accessibilityRole="button" onPress={() => setN(n + 1)} style={s.link}><Text style={s.linkText}>Otra idea</Text></Tap>
            </View>
          </View>
        )}

        {step === 'rate' && (
          <View>
            <Text style={s.big}>¿Te ha servido?</Text>
            <View style={{ flexDirection: 'row', gap: space(2), marginTop: space(6) }}>
              {[1, 2, 3, 4, 5].map((v) => (
                <Tap key={v} accessibilityLabel={`${v} de 5`} onPress={() => { dispatch({ type: 'rateUrge', at, helped: v }); setStep('end'); }} style={s.rate}>
                  <Text style={{ color: color.text, fontFamily: font.display, fontSize: 20 }}>{v}</Text>
                </Tap>
              ))}
            </View>
            <Body dim style={{ fontSize: 13, textAlign: 'left', marginTop: space(3) }}>No da XP. Sirve para saber qué te funciona.</Body>
            <Tap accessibilityRole="button" onPress={() => router.back()} style={s.link}><Text style={s.linkText}>Valorar más tarde</Text></Tap>
          </View>
        )}

        {step === 'end' && (
          <View style={{ flex: 1, justifyContent: 'space-between' }}>
            <View style={{ marginTop: space(10) }}>
              <Text style={s.big}>Has elegido tú.</Text>
              <Text style={[s.sub, { marginTop: space(3) }]}>El impulso puede volver, y no pasa nada. Aquí estará esto cuando lo necesites.</Text>
              <Text style={[s.sub, { marginTop: space(4), fontSize: 13 }]}>Si sientes que esto interfiere mucho en tu vida, hablar con un profesional puede ayudarte.</Text>
            </View>
            <Button label="Volver" onPress={() => router.back()} />
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  top: { alignItems: 'flex-end', paddingHorizontal: size.margin },
  close: { minHeight: size.touch, minWidth: size.touch, alignItems: 'flex-end', justifyContent: 'center' },
  closeText: { fontFamily: font.body, fontSize: 14, color: color.text2 },
  body: { flex: 1, paddingHorizontal: size.margin, paddingBottom: space(4) },
  big: { fontFamily: font.display, fontSize: 36, lineHeight: 40, letterSpacing: -1.4, color: color.text },
  mid: { fontFamily: font.display, fontSize: 28, lineHeight: 32, letterSpacing: -1, color: color.text },
  sub: { fontFamily: font.body, fontSize: 16, lineHeight: 24, color: color.text2, marginTop: space(2) },
  link: { minHeight: size.touch, alignItems: 'center', justifyContent: 'center' },
  linkText: { fontFamily: font.body, fontSize: 14, color: color.text2 },
  need: { minHeight: 56, justifyContent: 'center', borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: color.line },
  needText: { fontFamily: font.body, fontSize: 17, color: color.text },
  rate: { flex: 1, minHeight: 56, borderRadius: 14, borderWidth: 1, borderColor: color.line, alignItems: 'center', justifyContent: 'center' },
});
