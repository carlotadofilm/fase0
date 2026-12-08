# DESIGN_SYSTEM — FASE0 (v0, pendiente de aprobación)

## Color
| Token | Hex | Uso |
|---|---|---|
| bg | #101110 | fondo |
| surface | #1C201D | superficies, separadores rellenos |
| accent | #D1FA65 | acción principal, NÚCLEO, un acento por pantalla |
| text | #F5F5F0 | texto principal |
| text-2 | #939B95 | texto secundario (contraste ~6.9:1 sobre bg, AA) |
| line | #2A2F2B | líneas finas |
Texto sobre acento siempre #101110. Sin gradientes.

## Tipografía
- Display: Space Grotesk 500–700, tracking negativo (−2 a −4 %), cifras grandes.
- Texto: Inter 400–500, 16 px base web / 17 pt app; interlineado 1.5.
- Etiquetas: Space Grotesk 500, mayúsculas, tracking +12 %, 11–12 px.
- Soporte de texto dinámico en la app.

## Espaciado y forma
Escala 4 pt: 4, 8, 12, 16, 24, 32, 48, 64, 96, 128. Radios: 0 (editorial) y 12 (controles). Área táctil mínima 44 pt. Preferir líneas y espacio negativo a tarjetas.

## Movimiento
Ligero, 200–600 ms, easing suave. Respetar `prefers-reduced-motion` / Reducir movimiento.

## NÚCLEO (v0)
Geometría vectorial: punto → anillo → polígonos concéntricos → estructura compleja.
1 Origen · 2 Activación · 3 Expansión · 4 Evolución. Representa progreso en el programa, nunca salud.

## Voz
Español de España, tuteo, frases cortas, sin moralizar, sin promesas, sin jerga de autoayuda.

## UI 2.0 — bloque 1 (06/12)
- Tokens en `app/src/ui/theme.ts`: `radius` (16/20), `size` (botón 52, fila 52, táctil 44, margen 20, barra 58), `type`. Etiquetas ya sin mayúsculas.
- Barra inferior: flotante, 58 pt, icono + etiqueta, activa en verde con superficie #262B27 (sin relleno verde). Hueco bajo el contenido con `useTabInset()` (safe areas reales).
- Verde solo para acción principal, pestaña activa y progreso.
- NÚCLEO = diseño «de líneas» (referencia de Carlota, imagen «El núcleo», 8 estados): órbitas elípticas finas que se cruzan, excentricidad y ángulo variables (ángulo áureo), anillos exteriores, punto verde central que crece; solo elipses y círculos. Fuente única: app/src/ui/nucleoShapes.ts (tabla LEVELS). Giro lento y respiración suave; quieto con «Reducir movimiento». Las versiones «triángulos/hexágonos» y las «elipses 2.0» sueltas se descartaron.
- Componentes: `Icon`, `Header`, `Group`/`Row` (filas de ajustes), `TapCheck` (confirmar con un toque + háptico).
- Mapa de constancia: en objetivo (relleno + check), fuera (borde + aspa), sin registro (borde discontinuo), futuro (punto).
