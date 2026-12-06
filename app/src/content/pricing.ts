// Planes y precios PROVISIONALES (instrucciones del proyecto). En la app real el precio sale de la tienda (RevenueCat).
// Solo se anuncia lo que existe y funciona hoy.
export const PRICES = { monthly: 7.99, yearly: 39.99 } as const;
export const fmt = (n: number) => n.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €';
export const yearlyPerMonth = PRICES.yearly / 12;

export const FREE_HABITS = 1;
export const FREE_FEATURES = [
  'Seguimiento diario y misiones',
  '1 hábito a la vez',
  'Tu NÚCLEO y tus insignias',
  'Diario y avisos',
  'Tengo un impulso, siempre gratis',
];
export const PRO_FEATURES = [
  'Hasta 3 hábitos a la vez',
  'Calendario de 5 semanas',
  'Barras de 6 semanas por hábito',
];
export type PaywallReason = 'start' | 'habits' | 'stats' | 'milestone' | 'profile';
export const REASON_TEXT: Record<PaywallReason, string> = {
  start: 'Empieza gratis. PRO está aquí por si quieres ir más lejos.',
  habits: 'Trabajar varios hábitos a la vez es parte de PRO.',
  stats: 'Las estadísticas completas son parte de PRO.',
  milestone: 'Ya llevas una semana. Si te está sirviendo, PRO te da más.',
  profile: 'Esto incluye cada plan.',
};
