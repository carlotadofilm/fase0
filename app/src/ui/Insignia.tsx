// Insignia de un hito de días (ver badgeShapes.ts). Una sola fuente de dibujo para app, web y tablero.
import { SvgXml } from 'react-native-svg';
import { badgeSvg, type BadgeState } from './badgeShapes.ts';

export function Insignia({ days, state = 'on', size = 96 }: { days: number; state?: BadgeState; size?: number }) {
  return <SvgXml xml={badgeSvg(days, state, size)} width={size} height={size}
    accessibilityLabel={state === 'on' ? `Insignia de ${days} días, conseguida` : state === 'next' ? `Siguiente insignia: día ${days}` : 'Insignia oculta'} />;
}
