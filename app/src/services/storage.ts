// Guardado local del estado. Todo se queda en el teléfono; no hay ninguna llamada de red.
// IMPORTANTE (versión de prueba): se guarda en el espacio privado de la app del iPhone (protegido por el sistema
// mientras el móvil está bloqueado), pero SIN cifrado propio de la app. El cifrado (SQLite + SQLCipher, clave en
// el llavero) llega con la build nativa, antes de cualquier lanzamiento. Las copias de seguridad de iCloud
// pueden incluir este espacio: pendiente de revisar.
// Si el guardado no está disponible (p. ej. la vista previa web), la app sigue funcionando solo en memoria.
import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY = 'fase0.state.v1';
let memory: string | null = null;

export async function loadSaved(): Promise<unknown | null> {
  try {
    const raw = (await AsyncStorage.getItem(KEY)) ?? memory;
    return raw ? JSON.parse(raw) : null;
  } catch {
    return memory ? JSON.parse(memory) : null;
  }
}

export async function save(value: unknown): Promise<void> {
  const raw = JSON.stringify(value);
  memory = raw;
  try { await AsyncStorage.setItem(KEY, raw); } catch { /* sin guardado disponible: queda en memoria */ }
}

export async function wipe(): Promise<void> {
  memory = null;
  try { await AsyncStorage.removeItem(KEY); } catch { /* nada que borrar */ }
}
