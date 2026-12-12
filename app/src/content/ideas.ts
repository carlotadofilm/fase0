// Ideas para «Tengo un impulso»: pocas y fijas (5), para que se hagan en vez de buscar la mejor.

export const NEEDS: { id: string; label: string; ideas: string[] | null }[] = [
  { id: 'descansar', label: 'Descansar', ideas: ['Túmbate diez minutos, sin pantalla', 'Cierra los ojos y respira despacio', 'Bebe agua y siéntate junto a una ventana'] },
  { id: 'acompañado', label: 'Sentirme acompañado', ideas: ['Escribe o llama a alguien que te caiga bien', 'Sal a un sitio donde haya gente', 'Dile a alguien que hoy no es un buen día'] },
  { id: 'entorno', label: 'Cambiar de entorno', ideas: ['Sal de la habitación donde estás', 'Sal a la calle cinco minutos', 'Deja el móvil en otra estancia quince minutos'] },
  { id: 'pensar', label: 'Dejar de pensar', ideas: ['Haz algo con las manos: cocinar, ordenar, dibujar', 'Camina sin auriculares', 'Date una ducha'] },
  { id: 'actividad', label: 'Encontrar otra actividad', ideas: null },
  { id: 'nosé', label: 'No lo sé', ideas: null },
];

const GENERIC = ['Camina cinco minutos sin auriculares', 'Bebe un vaso de agua despacio', 'Estírate durante tres minutos', 'Haz diez respiraciones lentas', 'Sal a la calle un momento'];
/** Cinco ideas fijas: la de la necesidad elegida, las del hábito y unas generales, sin repetir. */
export function ideasFor(need: string | undefined, alternatives: string[]): string[] {
  const own = NEEDS.find((x) => x.id === need)?.ideas ?? [];
  return [...new Set([...own, ...alternatives, ...GENERIC])].slice(0, 5);
}

