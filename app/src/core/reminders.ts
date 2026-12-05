// Plan de avisos del día. Puro y determinista: la app nativa solo programa lo que devuelve.
// Principios: opt-in, máximo 3 al día, horas de silencio, textos discretos (nunca nombran el hábito).

export type Anchor = 'al despertar' | 'después de comer' | 'al llegar a casa' | 'después de cenar';

export const ANCHORS: { id: Anchor; time: string }[] = [
  { id: 'al despertar', time: '08:30' },
  { id: 'después de comer', time: '15:00' },
  { id: 'al llegar a casa', time: '19:00' },
  { id: 'después de cenar', time: '21:30' },
];

export type ReminderSettings = {
  enabled: boolean;
  maxPerDay: number;
  quietFrom: string; // 'HH:MM'
  quietTo: string;
  checkinTime: string;
};

export const DEFAULT_REMINDERS: ReminderSettings = {
  enabled: false, maxPerDay: 3, quietFrom: '23:00', quietTo: '08:00', checkinTime: '21:45',
};

export type Reminder = { id: string; time: string; title: string; body: string; kind: 'misión' | 'registro' };

const inQuiet = (t: string, from: string, to: string) => (from > to ? t >= from || t < to : t >= from && t < to);

/**
 * @param plans   misión -> momento elegido por el usuario
 * @param titles  misión -> título
 * @param done    misiones ya completadas hoy
 * @param logged  si el registro de hoy ya está completo
 * @param now     hora actual 'HH:MM' (no se programan avisos pasados)
 */
export function planReminders(
  day: string,
  plans: Record<string, Anchor>,
  titles: Record<string, string>,
  done: string[],
  logged: boolean,
  settings: ReminderSettings,
  now = '00:00',
): Reminder[] {
  if (!settings.enabled || settings.maxPerDay <= 0) return [];
  const out: Reminder[] = [];
  const valid = (t: string) => t > now && !inQuiet(t, settings.quietFrom, settings.quietTo);
  const checkin = !logged && valid(settings.checkinTime);
  const room = settings.maxPerDay - (checkin ? 1 : 0);

  const missionReminders = Object.entries(plans)
    .filter(([id]) => !done.includes(id) && titles[id])
    .map(([id, anchor]) => ({ id, anchor, time: ANCHORS.find((a) => a.id === anchor)!.time }))
    .filter((x) => valid(x.time))
    .sort((a, b) => (a.time < b.time ? -1 : a.time > b.time ? 1 : a.id < b.id ? -1 : 1))
    .slice(0, Math.max(0, room));

  for (const m of missionReminders) {
    out.push({
      id: `${day}:mission:${m.id}`, time: m.time, kind: 'misión',
      title: `Ahora: ${titles[m.id]}`,
      body: `Lo decidiste tú: ${m.anchor}.`,
    });
  }
  if (checkin) {
    out.push({ id: `${day}:checkin`, time: settings.checkinTime, kind: 'registro', title: 'Cierre del día', body: 'Un minuto para tu registro.' });
  }
  return out.sort((a, b) => (a.time < b.time ? -1 : 1));
}
