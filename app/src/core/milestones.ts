// Progreso sin fin: hitos de días cumplidos y etapas abiertas (no hay "fin del programa").

const BASE = [1, 3, 7, 14, 21, 30, 45, 60, 90, 120, 150, 180, 240, 300, 365];

/** Hitos hasta `limit`: la lista base y, después de 365, uno cada 100 días. */
export function milestones(limit: number): number[] {
  const out = BASE.filter((d) => d <= limit);
  for (let d = 400; d <= limit; d += 100) out.push(d);
  return out;
}

export function nextMilestone(days: number): number {
  const m = milestones(Math.max(days + 100, 400)).find((d) => d > days);
  return m!;
}

export function previousMilestone(days: number): number {
  const ms = milestones(days).filter((d) => d <= days);
  return ms.length ? ms[ms.length - 1] : 0;
}

/** Hito alcanzado justo al pasar de `before` a `after` días (o null). */
export function crossedMilestone(before: number, after: number): number | null {
  if (after <= before) return null;
  const hit = milestones(after).filter((d) => d > before && d <= after);
  return hit.length ? hit[hit.length - 1] : null;
}

export const STAGES = [
  { from: 0, name: 'Comienzo', text: 'Observar el automatismo. Ver cuándo aparece.' },
  { from: 7, name: 'Control', text: 'Interrumpirlo. Tener alternativas a mano.' },
  { from: 21, name: 'Construcción', text: 'Llenar el espacio que deja con algo propio.' },
  { from: 45, name: 'Evolución', text: 'Sostenerlo cuando la novedad se acaba.' },
  { from: 90, name: 'Libertad', text: 'Elegir sin esfuerzo constante.' },
  { from: 180, name: 'Autonomía', text: 'Mantener lo ganado. Cuidarlo sin vigilarlo.' },
] as const;

export function stageIndex(days: number): number {
  let i = 0;
  STAGES.forEach((s, k) => { if (days >= s.from) i = k; });
  return i;
}
