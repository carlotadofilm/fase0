// Nota de voz del diario: grabar, escuchar, regrabar y quitar. El audio se queda en el teléfono.
import { useEffect, useState } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { RecordingPresets, requestRecordingPermissionsAsync, setAudioModeAsync, useAudioPlayer, useAudioPlayerStatus, useAudioRecorder, useAudioRecorderState } from 'expo-audio';
import { audioUri } from '../services/audio.ts';
import { Icon } from './Icon.tsx';
import { Tap } from './motion.tsx';
import { color, font, size, space } from './theme.ts';

const mmss = (ms: number) => { const t = Math.floor(ms / 1000); return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`; };

type Props = { saved?: string; pending: string | null; onRecorded: (uri: string) => void; onRemove: () => void };

export function AudioNote(props: Props) {
  if (Platform.OS === 'web') return null; // la vista previa web no graba
  return <Inner {...props} />;
}

function Inner({ saved, pending, onRecorded, onRemove }: Props) {
  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const rec = useAudioRecorderState(recorder);
  const player = useAudioPlayer(null);
  const status = useAudioPlayerStatus(player);
  const [error, setError] = useState<string | null>(null);
  const source = pending ?? (saved ? audioUri(saved) : null);

  useEffect(() => { try { player.pause(); } catch { /* sin audio cargado */ } }, [source]); // eslint-disable-line react-hooks/exhaustive-deps

  const start = async () => {
    setError(null);
    try {
      const { granted } = await requestRecordingPermissionsAsync();
      if (!granted) { setError('Sin permiso de micrófono. Puedes activarlo en Ajustes del iPhone.'); return; }
      await setAudioModeAsync({ playsInSilentMode: true, allowsRecording: true });
      await recorder.prepareToRecordAsync();
      recorder.record();
    } catch { setError('No se ha podido empezar a grabar.'); }
  };
  const stop = async () => {
    try {
      await recorder.stop();
      await setAudioModeAsync({ allowsRecording: false }).catch(() => {});
      if (recorder.uri) onRecorded(recorder.uri); else setError('No se ha guardado la grabación.');
    } catch { setError('No se ha podido parar la grabación.'); }
  };
  const toggle = () => {
    if (!source) return;
    try {
      if (status.playing) { player.pause(); return; }
      player.replace({ uri: source });
      player.play();
    } catch { setError('No se puede reproducir.'); }
  };

  return (
    <View style={s.box}>
      {rec.isRecording ? (
        <Tap accessibilityRole="button" accessibilityLabel="Parar la grabación" onPress={stop} style={[s.main, { borderColor: color.accent }]}>
          <Icon name="stop" size={20} tint={color.accent} /><Text style={s.label}>Grabando · {mmss(rec.durationMillis ?? 0)}</Text><Text style={s.action}>Parar</Text>
        </Tap>
      ) : source ? (
        <View style={s.row}>
          <Tap accessibilityRole="button" accessibilityLabel={status.playing ? 'Pausar' : 'Escuchar la nota de voz'} onPress={toggle} style={[s.main, { flex: 1 }]}>
            <Icon name={status.playing ? 'stop' : 'playtri'} size={20} tint={color.accent} /><Text style={s.label}>Nota de voz</Text><Text style={s.action}>{status.playing ? 'Pausar' : 'Escuchar'}</Text>
          </Tap>
          <Tap accessibilityRole="button" accessibilityLabel="Grabar de nuevo" onPress={start} style={s.small}><Icon name="mic" size={18} tint={color.text} /></Tap>
          <Tap accessibilityRole="button" accessibilityLabel="Quitar la nota de voz" onPress={() => { try { player.pause(); } catch { /* */ } onRemove(); }} style={s.small}><Icon name="trash" size={18} tint={color.text} /></Tap>
        </View>
      ) : (
        <Tap accessibilityRole="button" accessibilityLabel="Grabar una nota de voz" onPress={start} style={s.main}>
          <Icon name="mic" size={20} tint={color.accent} /><Text style={s.label}>Grabar una nota de voz</Text>
        </Tap>
      )}
      {error ? <Text style={s.error}>{error}</Text> : null}
      <Text style={s.hint}>Se guarda solo en tu teléfono. La transcripción llegará más adelante.</Text>
    </View>
  );
}

const s = StyleSheet.create({
  box: { marginTop: space(4) },
  row: { flexDirection: 'row', gap: space(2), alignItems: 'center' },
  main: { flexDirection: 'row', alignItems: 'center', gap: space(3), minHeight: size.button, paddingHorizontal: space(4), borderRadius: 16, borderWidth: 1, borderColor: color.line },
  label: { flex: 1, fontFamily: font.bodyMedium, fontSize: 15, color: color.text },
  action: { fontFamily: font.bodyMedium, fontSize: 14, color: color.accent },
  small: { width: size.button, height: size.button, borderRadius: 16, borderWidth: 1, borderColor: color.line, alignItems: 'center', justifyContent: 'center' },
  error: { fontFamily: font.body, fontSize: 13, color: color.text2, marginTop: space(2) },
  hint: { fontFamily: font.body, fontSize: 12, color: color.text2, marginTop: space(2) },
});
