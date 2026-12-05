// Frase de la mañana. Frases propias de fase0 (no son citas de terceros).
export const PHRASES = [
  'Hoy no hace falta hacerlo todo. Basta con elegir.',
  'El aburrimiento no es un problema. Es espacio.',
  'Mira algo durante un minuto sin hacerle una foto.',
  'Descansar también cuenta. No tiene que servir para nada.',
  'Lo que haces sin pensar también te está haciendo a ti.',
  'Una pausa antes de actuar ya es una decisión.',
  'Hoy, un rato sin pantalla. Lo demás puede esperar.',
  'No tienes que optimizar el día. Tienes que vivirlo.',
  'La atención es tuya. Decide dónde la pones.',
  'Camina un rato sin auriculares. Escucha lo que hay.',
  'Menos ruido. Más vida.',
  'Un tropiezo es un dato, no una sentencia.',
  'Elegir despacio también es avanzar.',
  'Conversar con alguien vale más que mirar a muchos.',
  'Hoy empieza en cero. Y eso es una buena noticia.',
  'No eres tus impulsos. Eres lo que decides después.',
  'El tiempo que recuperas no hay que llenarlo.',
  'Deja el móvil en otra habitación y mira qué pasa.',
  'Lo pequeño, repetido, es lo que cambia las cosas.',
  'Hoy no compites con nadie. Ni siquiera contigo.',
  'Hacer nada un rato también es una forma de estar.',
];

/** La misma frase todo el día; cambia cada día, sin azar. */
export function phraseFor(dateKey: string): string {
  let h = 0;
  for (const c of dateKey) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return PHRASES[h % PHRASES.length];
}
