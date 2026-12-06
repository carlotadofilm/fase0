// Bloqueo opcional con Face ID / código del teléfono. Solo en la app nativa.
import { Platform } from 'react-native';

export const lockSupported = Platform.OS !== 'web';

export async function canUseLock(): Promise<boolean> {
  if (!lockSupported) return false;
  try {
    const LA = await import('expo-local-authentication');
    return (await LA.hasHardwareAsync()) && (await LA.isEnrolledAsync());
  } catch { return false; }
}

export async function authenticate(reason = 'Desbloquear fase0'): Promise<boolean> {
  if (!lockSupported) return true;
  try {
    const LA = await import('expo-local-authentication');
    const r = await LA.authenticateAsync({ promptMessage: reason, cancelLabel: 'Cancelar' });
    return r.success;
  } catch { return false; }
}
