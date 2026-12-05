// Catálogo de hábitos. Cada hábito es configuración, no código.

export type Habit = {
  id: string;
  name: string;
  question: string; // pregunta del registro diario
  sensitive: boolean; // etiqueta discreta en notificaciones
  alternatives: string[]; // sugerencias para "Tengo un impulso"
};

export const HABITS: Habit[] = [
  { id: 'porn', name: 'Pornografía', question: '¿Has consumido pornografía hoy?', sensitive: true,
    alternatives: ['Sal de la habitación donde estás', 'Deja el móvil en otra estancia 15 minutos', 'Date una ducha'] },
  { id: 'masturbation', name: 'Masturbación', question: '¿Te has masturbado hoy?', sensitive: true,
    alternatives: ['Cambia de espacio', 'Haz algo con las manos: escribir, dibujar, cocinar', 'Sal a caminar 10 minutos'] },
  { id: 'social', name: 'Redes sociales', question: '¿Has superado tu límite de redes hoy?', sensitive: false,
    alternatives: ['Escribe a alguien en lugar de mirar perfiles', 'Lee cinco páginas de un libro', 'Mira por la ventana dos minutos'] },
  { id: 'shorts', name: 'Vídeos cortos y scroll', question: '¿Has caído en el scroll hoy?', sensitive: false,
    alternatives: ['Cierra la app y pon el móvil boca abajo', 'Escucha una canción entera sin hacer nada más', 'Estírate durante tres minutos'] },
  { id: 'checking', name: 'Mirar el móvil sin motivo', question: '¿Has mirado el móvil sin motivo más de lo que querías?', sensitive: false,
    alternatives: ['Guarda el móvil en un cajón una hora', 'Respira y nombra tres cosas que ves', 'Bebe un vaso de agua despacio'] },
  { id: 'bedphone', name: 'Móvil en la cama', question: '¿Has usado el móvil en la cama hoy?', sensitive: false,
    alternatives: ['Deja el móvil cargando fuera del dormitorio', 'Lee en papel', 'Escribe tres líneas de lo que ha pasado hoy'] },
  { id: 'latenight', name: 'Acostarse tarde', question: '¿Te has acostado más tarde de lo que querías?', sensitive: false,
    alternatives: ['Baja la luz de casa', 'Prepara la ropa de mañana', 'Apaga pantallas y pon música tranquila'] },
  { id: 'gaming', name: 'Videojuegos', question: '¿Has jugado más de lo que querías hoy?', sensitive: false,
    alternatives: ['Pon un temporizador antes de empezar', 'Llama a un amigo para veros', 'Haz algo físico 15 minutos'] },
  { id: 'series', name: 'Series en bucle', question: '¿Has encadenado episodios sin decidirlo?', sensitive: false,
    alternatives: ['Desactiva la reproducción automática', 'Sal a dar una vuelta', 'Cocina algo sencillo'] },
  { id: 'procrastination', name: 'Procrastinación', question: '¿Has aplazado lo que te habías propuesto hoy?', sensitive: false,
    alternatives: ['Haz solo los primeros dos minutos', 'Escribe el siguiente paso en un papel', 'Ordena la mesa y empieza'] },
  { id: 'shopping', name: 'Compras impulsivas', question: '¿Has comprado algo por impulso hoy?', sensitive: false,
    alternatives: ['Deja el carrito 48 horas', 'Apunta qué sentías antes de querer comprar', 'Borra la tarjeta guardada'] },
  { id: 'sitting', name: 'Horas sentado y mala postura', question: '¿Has pasado más de 2 horas seguidas sentado sin levantarte?', sensitive: false,
    alternatives: ['Levántate y camina tres minutos', 'Estira cuello, hombros y espalda despacio', 'Sube la pantalla a la altura de los ojos y apoya la espalda'] },
];

export const MAX_ACTIVE_HABITS = 3;
