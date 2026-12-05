// Genera docs/brand/nucleo/estado-1..8.svg desde la misma geometría que usa la app.
// Uso (desde app/): node --experimental-strip-types ../tools/nucleo-svg.ts
import { writeFileSync } from 'node:fs';
import { nucleoSvg } from '../app/src/ui/nucleoShapes.ts';
const names = ['origen', 'activacion', 'expansion', 'estructura', 'equilibrio', 'evolucion', 'plenitud', 'autonomia'];
for (let i = 0; i < 8; i++) writeFileSync(new URL(`../docs/brand/nucleo/estado-${i + 1}-${names[i]}.svg`, import.meta.url), nucleoSvg(i));
