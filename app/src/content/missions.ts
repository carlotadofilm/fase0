import { missionXp, type Mission } from '../core/missions.ts';

// 30 misiones reutilizables. Suceden fuera de la pantalla.
const m = (id: string, category: string, title: string, detail: string, xp: number, minutes: number, extra: Partial<Mission> = {}): Mission =>
  ({ id, category, title, detail, xp, minutes, ...extra });
const A = { intensity: 'activa' as const };
const S = { social: true };

const RAW: Mission[] = [
  m('walk-noheadphones', 'movimiento', 'Camina sin auriculares', '20 minutos. Solo tú y la calle.', 80, 20),
  m('stairs', 'movimiento', 'Sube por las escaleras', 'Todas las veces de hoy.', 50, 5, A),
  m('stretch', 'movimiento', 'Estírate despacio', '10 minutos, sin pantalla delante.', 50, 10),
  m('exercise', 'movimiento', 'Mueve el cuerpo', '30 minutos de lo que te guste.', 100, 30, A),
  m('read-paper', 'concentración', 'Lee en papel', '15 páginas seguidas.', 80, 20),
  m('one-task', 'concentración', 'Una sola tarea', '25 minutos con el móvil en otra habitación.', 80, 25),
  m('learn', 'concentración', 'Aprende algo pequeño', 'Una palabra, un acorde, una receta.', 60, 15),
  m('tidy', 'entorno', 'Ordena un espacio', 'Un cajón, una mesa, una estantería.', 60, 15),
  m('phone-away', 'entorno', 'El móvil duerme fuera', 'Esta noche carga fuera del dormitorio.', 100, 1),
  m('notifications', 'entorno', 'Silencia una app', 'Quita las notificaciones de una app que no necesitas.', 50, 2),
  m('grayscale', 'entorno', 'Pantalla en gris', 'Activa la escala de grises durante el día.', 60, 2),
  m('call', 'conexión', 'Llama a alguien', 'Una llamada de voz, no un mensaje.', 80, 10, S),
  m('coffee', 'conexión', 'Queda con alguien', 'Un café, un paseo, sin móviles en la mesa.', 100, 45, S),
  m('thank', 'conexión', 'Da las gracias', 'Dile a alguien algo concreto que valoras.', 60, 5, S),
  m('listen', 'conexión', 'Escucha sin interrumpir', 'En tu próxima conversación.', 60, 10, S),
  m('nothing', 'descanso', 'No hagas nada', '10 minutos sentado. Sin objetivo.', 80, 10),
  m('window', 'descanso', 'Mira por la ventana', '5 minutos observando lo que pasa.', 50, 5),
  m('early-bed', 'descanso', 'Acuéstate antes', '30 minutos antes de lo habitual.', 80, 1),
  m('nap', 'descanso', 'Descansa sin culpa', 'Una pausa real a mitad del día.', 50, 15),
  m('journal', 'reflexión', 'Escribe tres líneas', '¿Qué ha pasado hoy? ¿Qué has elegido tú?', 60, 5),
  m('trigger', 'reflexión', 'Nombra un desencadenante', '¿Cuándo aparece el automatismo? Escríbelo en papel.', 60, 5),
  m('values', 'reflexión', 'Una pregunta', '¿En qué quieres gastar tu atención esta semana?', 60, 10),
  m('boredom', 'reflexión', 'Aburrirse a propósito', 'Espera una cola o un bus sin sacar el móvil.', 60, 10),
  m('draw', 'creación', 'Dibuja algo que veas', 'No importa cómo quede.', 60, 15),
  m('cook', 'creación', 'Cocina con calma', 'Una receta sencilla, de principio a fin.', 80, 30),
  m('write', 'creación', 'Escribe una página', 'Sobre cualquier cosa.', 80, 20),
  m('photo', 'creación', 'Una sola foto', 'Haz una foto pensada. Solo una.', 50, 10),
  m('no-phone-morning', 'hábitos', 'Primera hora sin móvil', 'No lo mires hasta 60 minutos después de despertar.', 100, 60),
  m('meal-no-screen', 'hábitos', 'Come sin pantallas', 'Una comida entera sin móvil ni tele.', 60, 20),
  m('water', 'hábitos', 'Bebe agua al despertar', 'Antes de mirar nada.', 50, 1),
];

// Esfuerzo por encima de lo que dice la duración (poca duración, pero cuesta).
const EFFORT: Record<string, number> = { 'early-bed': 2, 'phone-away': 2, 'no-phone-morning': 1.2, 'one-task': 1.2, cook: 1.1, exercise: 1.5, boredom: 1.2 };
export const MISSIONS: Mission[] = RAW.map((x) => {
  const m = { ...x, effort: EFFORT[x.id] ?? x.effort };
  return { ...m, xp: missionXp(m) };
});
