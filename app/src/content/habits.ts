// Catálogo de hábitos. Cada hábito es configuración, no código.

export type Habit = {
  id: string;
  name: string;
  question: string; // pregunta del registro diario
  sensitive: boolean; // etiqueta discreta en notificaciones
  alternatives: string[]; // sugerencias para "Tengo un impulso"
  icon: string; // glifo de ui/Icon.tsx
  /** 'phone': el propio móvil podría detectarlo (Tiempo de uso). 'self': ocurre fuera del móvil; vale tu palabra. */
  tracking: 'phone' | 'self';
  /** Qué mediría el móvil. Solo informativo: la detección automática exige una versión nativa y aún NO existe. */
  via?: string;
  custom?: boolean;
  positive?: boolean; // hábito propio que se quiere hacer (no dejar)
};

export type CustomHabit = { id: string; name: string; positive: boolean };

export const HABITS: Habit[] = [
  { id: 'porn', name: 'Pornografía', question: '¿Has consumido pornografía hoy?', sensitive: true,
    alternatives: ['Sal de la habitación donde estás', 'Deja el móvil en otra estancia 15 minutos', 'Date una ducha'], icon: 'eyeoff', tracking: 'phone', via: 'Apps y webs en Safari' },
  { id: 'masturbation', name: 'Masturbación', question: '¿Te has masturbado hoy?', sensitive: true,
    alternatives: ['Cambia de espacio', 'Haz algo con las manos: escribir, dibujar, cocinar', 'Sal a caminar 10 minutos'], icon: 'drop', tracking: 'self' },
  { id: 'social', name: 'Redes sociales', question: '¿Has superado tu límite de redes hoy?', sensitive: false,
    alternatives: ['Escribe a alguien en lugar de mirar perfiles', 'Lee cinco páginas de un libro', 'Mira por la ventana dos minutos'], icon: 'chat', tracking: 'phone', via: 'Tiempo en apps' },
  { id: 'shorts', name: 'Vídeos cortos y scroll', question: '¿Has caído en el scroll hoy?', sensitive: false,
    alternatives: ['Cierra la app y pon el móvil boca abajo', 'Escucha una canción entera sin hacer nada más', 'Estírate durante tres minutos'], icon: 'play', tracking: 'phone', via: 'Tiempo en apps y webs' },
  { id: 'checking', name: 'Mirar el móvil sin motivo', question: '¿Has mirado el móvil sin motivo más de lo que querías?', sensitive: false,
    alternatives: ['Guarda el móvil en un cajón una hora', 'Respira y nombra tres cosas que ves', 'Bebe un vaso de agua despacio'], icon: 'phone', tracking: 'phone', via: 'Veces que lo desbloqueas' },
  { id: 'bedphone', name: 'Móvil en la cama', question: '¿Has usado el móvil en la cama hoy?', sensitive: false,
    alternatives: ['Deja el móvil cargando fuera del dormitorio', 'Lee en papel', 'Escribe tres líneas de lo que ha pasado hoy'], icon: 'bed', tracking: 'phone', via: 'Uso por la noche' },
  { id: 'latenight', name: 'Acostarse tarde', question: '¿Te has acostado más tarde de lo que querías?', sensitive: false,
    alternatives: ['Baja la luz de casa', 'Prepara la ropa de mañana', 'Apaga pantallas y pon música tranquila'], icon: 'moon', tracking: 'self' },
  { id: 'gaming', name: 'Videojuegos', question: '¿Has jugado más de lo que querías hoy?', sensitive: false,
    alternatives: ['Pon un temporizador antes de empezar', 'Llama a un amigo para veros', 'Haz algo físico 15 minutos'], icon: 'gamepad', tracking: 'phone', via: 'Tiempo en apps de juegos' },
  { id: 'series', name: 'Series en bucle', question: '¿Has encadenado episodios sin decidirlo?', sensitive: false,
    alternatives: ['Desactiva la reproducción automática', 'Sal a dar una vuelta', 'Cocina algo sencillo'], icon: 'tv', tracking: 'phone', via: 'Tiempo en apps de vídeo' },
  { id: 'procrastination', name: 'Procrastinación', question: '¿Has aplazado lo que te habías propuesto hoy?', sensitive: false,
    alternatives: ['Haz solo los primeros dos minutos', 'Escribe el siguiente paso en un papel', 'Ordena la mesa y empieza'], icon: 'hourglass', tracking: 'self' },
  { id: 'shopping', name: 'Compras impulsivas', question: '¿Has comprado algo por impulso hoy?', sensitive: false,
    alternatives: ['Deja el carrito 48 horas', 'Apunta qué sentías antes de querer comprar', 'Borra la tarjeta guardada'], icon: 'bag', tracking: 'phone', via: 'Apps de compras' },
  { id: 'sitting', name: 'Horas sentado y mala postura', question: '¿Has pasado más de 2 horas seguidas sentado sin levantarte?', sensitive: false,
    alternatives: ['Levántate y camina tres minutos', 'Estira cuello, hombros y espalda despacio', 'Sube la pantalla a la altura de los ojos y apoya la espalda'], icon: 'chair', tracking: 'self' },
];

export const MAX_ACTIVE_HABITS = 3;

// Hábitos propios: viven en el estado de la persona; este registro permite resolverlos igual que los del catálogo.
let CUSTOM: Habit[] = [];
export function setCustomHabits(list: CustomHabit[]) {
  CUSTOM = list.map((c) => ({
    id: c.id, name: c.name, sensitive: false, custom: true, positive: c.positive, icon: c.positive ? 'spark' : 'plus', tracking: 'self',
    question: c.positive ? `¿Lo has hecho hoy? (${c.name})` : `¿Has caído hoy en «${c.name}»?`,
    alternatives: ['Cambia de sitio', 'Bebe un vaso de agua despacio', 'Sal a caminar 10 minutos'],
  }));
}
export const habitById = (id: string): Habit | undefined => HABITS.find((h) => h.id === id) ?? CUSTOM.find((h) => h.id === id);
export const nameOf = (id: string) => habitById(id)?.name ?? 'Hábito';
export const PHONE_HABITS = HABITS.filter((h) => h.tracking === 'phone');
export const SELF_HABITS = HABITS.filter((h) => h.tracking === 'self');
