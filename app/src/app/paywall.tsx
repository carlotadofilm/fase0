// Pantalla de planes. En esta versión de prueba el botón SIMULA la suscripción: no se cobra nada.
// En la app real: RevenueCat, precios de la tienda, "Restaurar compras" y cancelación desde la cuenta de Apple.
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import Animated from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FREE_FEATURES, PRICES, PRO_FEATURES, REASON_TEXT, fmt, yearlyPerMonth, type PaywallReason } from '../content/pricing.ts';
import { useStore } from '../state/store.tsx';
import { Body, Button, Label, Title } from '../ui/kit.tsx';
import { Tap, enter } from '../ui/motion.tsx';
import { color, font, space } from '../ui/theme.ts';

export default function Paywall() {
  const { state, dispatch } = useStore();
  const { reason } = useLocalSearchParams<{ reason?: string }>();
  const r = (reason as PaywallReason) in REASON_TEXT ? (reason as PaywallReason) : 'profile';
  const [plan, setPlan] = useState<'yearly' | 'monthly'>('yearly');
  const isPro = state.plan === 'pro';
  const close = () => router.back();

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: color.bg }}>
      <ScrollView contentContainerStyle={{ padding: space(6), paddingBottom: space(16) }}>
        <Tap onPress={close} style={{ alignSelf: 'flex-end', padding: space(2) }} accessibilityRole="button" accessibilityLabel="Cerrar">
          <Text style={{ color: color.text2, fontFamily: font.body }}>Cerrar</Text>
        </Tap>
        <Animated.View entering={enter(0)}><Label>fase0 PRO</Label></Animated.View>
        <Animated.View entering={enter(1)}><Title size="l" style={{ marginTop: space(3) }}>Lo esencial{'\n'}es gratis.</Title></Animated.View>
        <Body dim style={{ marginTop: space(3) }}>{REASON_TEXT[r]}</Body>

        <View style={{ marginTop: space(6) }} />
        {isPro ? (
          <View style={s.active}><Text style={s.activeText}>PRO activo (simulación). Gracias por probarlo.</Text></View>
        ) : (<>
          <Tap accessibilityRole="radio" accessibilityState={{ selected: plan === 'yearly' }} onPress={() => setPlan('yearly')} style={[s.plan, plan === 'yearly' && s.planOn]}>
            <View style={{ flex: 1 }}>
              <Text style={s.planName}>Anual</Text>
              <Text style={s.planSub}>Equivale a {fmt(yearlyPerMonth)} al mes</Text>
            </View>
            <Text style={s.price}>{fmt(PRICES.yearly)}<Text style={s.per}> /año</Text></Text>
          </Tap>
          <Tap accessibilityRole="radio" accessibilityState={{ selected: plan === 'monthly' }} onPress={() => setPlan('monthly')} style={[s.plan, plan === 'monthly' && s.planOn]}>
            <View style={{ flex: 1 }}>
              <Text style={s.planName}>Mensual</Text>
              <Text style={s.planSub}>Sin permanencia</Text>
            </View>
            <Text style={s.price}>{fmt(PRICES.monthly)}<Text style={s.per}> /mes</Text></Text>
          </Tap>
          <Button label="Probar PRO (simulación)" onPress={() => { dispatch({ type: 'setPlan', plan: 'pro' }); close(); }} style={{ marginTop: space(5) }} />
        </>)}
        <Button variant="ghost" label={isPro ? 'Volver' : 'Seguir gratis'} onPress={close} style={{ marginTop: space(3) }} />

        <View style={[s.cols, { marginTop: space(8) }]}>
          <View style={s.col}>
            <Text style={s.colTitle}>Gratis</Text>
            {FREE_FEATURES.map((f) => <Row key={f} text={f} />)}
          </View>
          <View style={[s.col, s.colPro]}>
            <Text style={[s.colTitle, { color: color.accent }]}>PRO</Text>
            <Text style={s.plus}>Todo lo gratis, y además:</Text>
            {PRO_FEATURES.map((f) => <Row key={f} text={f} on />)}
          </View>
        </View>

        <Body dim style={{ fontSize: 12, marginTop: space(5), lineHeight: 18 }}>
          Precios provisionales. En esta versión de prueba no se cobra nada ni se activa ninguna compra. En la app real el pago se gestiona desde tu cuenta de Apple y podrás cancelar cuando quieras, con el mismo esfuerzo con el que te suscribes.
        </Body>
        {isPro && <Button variant="ghost" label="Volver a Gratis (solo en la prueba)" onPress={() => dispatch({ type: 'setPlan', plan: 'free' })} style={{ marginTop: space(3) }} />}
      </ScrollView>
    </SafeAreaView>
  );
}

function Row({ text, on }: { text: string; on?: boolean }) {
  return (
    <View style={s.row}>
      <Text style={[s.check, on && { color: color.accent }]}>✓</Text>
      <Text style={s.rowText}>{text}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  cols: { marginVertical: space(6), gap: space(3) },
  col: { borderRadius: 20, borderWidth: 1, borderColor: color.line, padding: space(5) },
  colPro: { borderColor: color.accent, backgroundColor: 'rgba(209,250,101,0.05)' },
  colTitle: { fontFamily: font.display, fontSize: 22, letterSpacing: -0.6, color: color.text, marginBottom: space(2) },
  plus: { fontFamily: font.body, fontSize: 13, color: color.text2, marginBottom: space(2) },
  row: { flexDirection: 'row', gap: space(3), paddingVertical: space(1.5) },
  check: { fontFamily: font.display, fontSize: 15, color: color.text2, width: 16 },
  rowText: { fontFamily: font.body, fontSize: 15, color: color.text, flex: 1 },
  plan: { flexDirection: 'row', alignItems: 'center', borderRadius: 18, borderWidth: 1, borderColor: color.line, padding: space(4), marginBottom: space(2) },
  planOn: { borderColor: color.accent },
  planName: { fontFamily: font.display, fontSize: 18, color: color.text },
  planSub: { fontFamily: font.body, fontSize: 13, color: color.text2, marginTop: 2 },
  price: { fontFamily: font.display, fontSize: 20, color: color.text },
  per: { fontFamily: font.body, fontSize: 13, color: color.text2 },
  active: { padding: space(4), borderRadius: 16, borderWidth: 1, borderColor: color.accent },
  activeText: { fontFamily: font.bodyMedium, fontSize: 14, color: color.accent },
});
