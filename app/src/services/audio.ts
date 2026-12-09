// Audio del diario: se guarda solo en el espacio privado de la app (Paths.document/journal-audio).
// Nunca se envía a ningún sitio. La transcripción en el dispositivo necesita una versión nativa (ver docs/PROJECT_STATUS.md).
import { Directory, File, Paths } from 'expo-file-system';

const dir = () => new Directory(Paths.document, 'journal-audio');

export const audioUri = (name: string): string => new File(dir(), name).uri;

/** Copia la grabación temporal al espacio privado y devuelve el nombre del archivo. */
export async function storeAudio(day: string, tempUri: string): Promise<string> {
  const d = dir();
  d.create({ idempotent: true, intermediates: true });
  const name = `${day}.m4a`;
  const target = new File(d, name);
  if (target.exists) target.delete();
  await new File(tempUri).copy(target);
  return name;
}

export function removeAudio(name?: string) {
  if (!name) return;
  try { const f = new File(dir(), name); if (f.exists) f.delete(); } catch { /* ya no existe */ }
}

export function removeAllAudio() {
  try { const d = dir(); if (d.exists) d.delete(); } catch { /* nada que borrar */ }
}
