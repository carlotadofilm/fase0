// Textos con plural correcto en español.

export const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** «Falta 1 día» / «Faltan 7 días». */
export const remainingDays = (n: number) => (n === 1 ? 'Falta 1 día' : `Faltan ${n} días`);

const MONTHS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

/** «30 nov» a partir de una fecha local 'YYYY-MM-DD'. */
export function shortDay(key: string): string {
  const [, m, d] = key.split('-').map(Number);
  return `${d} ${MONTHS[m - 1]}`;
}

/** Primera letra en mayúscula (sin tocar «de», «del»…). */
export const cap = (t: string): string => t.charAt(0).toUpperCase() + t.slice(1);
