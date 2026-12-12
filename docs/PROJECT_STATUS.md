# PROJECT_STATUS — FASE0
_Última actualización: 2026-12-05_

## Fase actual
**0 · Planificación** (en curso). Pendiente de aprobación de Carlota para pasar a Fase 1 (Design System).

## Hecho
- App v0.7 (06/12): pantalla de planes (paywall) con precios provisionales 39,99 €/año (equivale a 3,33 €/mes) y 7,99 €/mes. SIMULADA: no cobra. Aparece al terminar el onboarding (una vez), al elegir un 2.º hábito, al tocar las estadísticas completas, al llegar al día 7 (una vez) y desde Perfil. Gratis = 1 hábito, calendario de 2 semanas; PRO = hasta 3 hábitos, calendario de 5 semanas y barras de 6 semanas. Siempre gratis: impulso, diario, avisos, NÚCLEO e insignias.
- App v0.6 (06/12): Hoy con la estética de la web; Fases = galería deslizable de los 8 estados del NÚCLEO (los bloqueados en tenue) + etapas por días; las misiones se confirman manteniendo pulsado el círculo (~1 s); pantalla "Círculo" (vista previa con datos de ejemplo, solo compara días cumpliendo y racha, nunca hábitos). Insignias combinadas aplicadas en v0.6.1 (Fases, Perfil, aviso y celebración). Pendiente: decidir cuentas/nube.
- App v0.5 (05/12): entrada "¿Vives en automático? / Empieza de nuevo." con texto que se escribe en su sitio; onboarding obligatorio (nombre y respuestas; "Prefiero no decirlo" en momentos y desencadenantes); Hoy y Fases alineados a la izquierda (resto centrado); saludo con nombre y frase del día (pantalla al primer uso de cada día); diario se puede guardar solo con nota; insignias ocultas hasta conseguirlas con aviso en pantalla; barra de pestañas con píldora deslizante y arrastre; rebote y vibración ligera en botones; NÚCLEO sin estrella de seis puntas (geometría compartida en app/src/ui/nucleoShapes.ts, SVG en docs/brand/nucleo/). 19 tests en verde.
- App v0.4 (05/12): onboarding premium (manifiesto + 8 pasos con frases propias de fase0, no citas), pestañas flotantes más grandes, contador "Días cumpliendo" con hitos abiertos (1, 3, 7, 14, 21, 30… 365 y luego cada 100; etapas Comienzo→Autonomía, sin final), celebración de hito, "¿Cuántas veces?" al marcar Sí, diario del día (ánimo, impulsos, misiones, nota), Progreso con calendario de 5 semanas y barras semanales por hábito, Perfil estilo red social. 19 tests en verde, tsc OK, flujo UI headless sin errores. Vista previa actualizada.
- App v0.3 (05/12): seguimiento de misiones (momento decidido por misión, cierre del día, avisos locales con expo-notifications calculados por core/reminders.ts). 15 tests en verde. En la vista web los avisos se muestran como lista; reales solo en app nativa (Expo Go o build).
- App v0.2 (05/12): onboarding de 9 pasos con perfil (core/profile.ts adapta misiones), editar perfil, animaciones con Reanimated respetando Reducir movimiento. 10 tests en verde. Vista previa web privada: https://claude.ai/artifact/5K2ZwurwXUofGdfcjwqyBA (la forma en que Carlota prueba en el móvil).
- App prototipo v0.1 en `app/` del repo carlotadofilm/fase0 (Expo SDK 58): onboarding con hábitos, Hoy (NÚCLEO, 3 misiones, registro), Tengo un impulso, Fases, Progreso, Perfil con Club en preparación. Estado solo en memoria. Motor `src/core` con 6 tests (pasan en local y en GitHub Actions).
- Publicación de pruebas: workflow `.github/workflows/app-preview.yml` publica con EAS Update para Expo Go en cada push a main. Falta el secreto EXPO_TOKEN (Carlota).
- Dominios pagados: 21,89 $. Público fijado: hombres 18–35, España. Sin Mac: Expo + EAS Build.
- Plan técnico del MVP: `docs/MVP_PLAN.md` (v0, pendiente de aprobación).
- Documentación base creada en `docs/`: PROJECT_STATUS, DECISIONS, ARCHITECTURE, DESIGN_SYSTEM, ROADMAP, BUDGET, BACKLOG.
- Propuesta visual v0 de la one-page fase0.app: `web/fase0-app/index.html` (HTML estático, sin dependencias, sin cookies, sin formularios).
- Documentos previos de referencia: `CLAUDE_FASE0.md` (→ CLAUDE.md), `PRODUCT_SPEC_FASE0.md` (→ PRODUCT_SPEC.md), `FASE0_Master_Board.html`.

## Bloqueos / decisiones pendientes de Carlota
1. Expo: Carlota crea cuenta gratuita en expo.dev, token de acceso y secreto EXPO_TOKEN en el repo; instala Expo Go en el iPhone.
2. Hosting web (propuesta: Cloudflare Pages, gratis). Registrador de los dominios y DNS.
3. Alcance decidido: catálogo de ≥10 hábitos + propio, varios a la vez (ver MVP_PLAN §0). Pendiente: aprobar la lista, el máximo de 3 simultáneos y Free = 1 hábito / PRO = 3.
4. Apple Developer: no se paga hasta validar. Cuando toque: individual (nombre real visible como vendedor) u organización (empresa + D-U-N-S).
5. Captación previa al lanzamiento: ¿lista de espera con email o solo "Próximamente"?
6. Datos legales para privacidad/términos: titular (persona física/autónoma/sociedad), email de contacto.
7. Aprobación (o cambios) de la dirección visual v0 de la web.

Resuelto: dominios 21,89 $ (USD); público hombres 18–35; sin Mac → Expo; tiene iPhone (Expo Go); Apple no se paga hasta validar.

## Siguiente paso
Con 1 y 3 resueltos: crear repo, mover docs, iniciar Fase 1 (tokens de diseño + NÚCLEO en SVG + web publicable).

## Tests
`cd app && npm test`: 19/19 en verde (05/12, v0.5). `npx tsc --noEmit` sin errores.

## v0.8 (06/12) — los 5 puntos del MVP
- Persistencia local real (AsyncStorage en el espacio privado de la app; sin cifrado propio todavía, SQLCipher llegará con la build nativa). En la vista previa web puede no persistir.
- Mayoría de edad confirmada y guardada (`adultConfirmedAt`); camino "Soy menor de 18" sin guardar nada. Borrar datos en dos pasos (`wipeAll`: estado, almacenamiento y avisos).
- "Tengo un impulso": pausa → desencadenante (opcional) → alternativa → "Ya lo he hecho" → valoración, o valorar más tarde (aviso en Hoy). Resumen "Tus impulsos" en Progreso.
- Misiones: 30 únicas (test), hasta 3 cambios al día sin repetir.
- Bloqueo opcional Face ID/código (solo app nativa) y pantalla /privacidad con textos honestos.
- Pendiente: probar en iPhone vía Expo Go (falta EXPO_TOKEN), cifrado SQLCipher, revisión legal de textos.

## UI 2.0 (07/12) — rediseño completo en una entrega
Hecho (26 tests en verde, tsc sin errores, capturas web a 390×844): tokens + barra flotante + safe areas; Hoy nueva (NÚCLEO, XP, métricas, filas de misión, impulso fijo, Silencio en la cabecera); detalle de misión y confirmación por toque con «Deshacer»; datos v2 (objetivo y unidad por hábito, migración sin pérdida `core/migrate.ts`, `core/goals.ts`, `core/stats.ts`); registro por hábito (veces / minutos / sí-no, hasta 7 días atrás); Progreso con selector semana/mes/total, mapa de constancia con 4 estados no solo por color, mejor racha, barras proporcionales y estados vacíos; diario con lista, edición y borrado; historial; Perfil estilo ajustes con subpantallas; Fases con línea de tiempo; colección de insignias (bloqueadas atenuadas); NÚCLEO «de líneas» (8 estados; vista inmersiva); impulso inmersivo; modo Silencio.
Pendiente: probar en iPhone (Expo Go); Face ID no se reintroduce; metas por franjas horarias y periodos de concentración con inicio/fin quedan para después; cifrado SQLCipher y RevenueCat siguen pendientes.
Aviso web: la geometría del NÚCLEO cambió (`app/src/ui/nucleoShapes.ts`); los SVG de `docs/brand/nucleo/` están regenerados y la web debe actualizarse.


## 07/12 · Historial y movimiento
- NÚCLEO (08/12): rehecho fiel a la imagen de referencia de Carlota («El núcleo», líneas elípticas cruzadas). Antes se había restaurado por error la versión triángulos/hexágonos. Giro lento y respiración suave.
- Historial: pantalla `dia` (hábitos, misiones, impulsos y diario de cualquier día, con flechas), Historial por meses desde el primer día, Diario por meses; el registro de días pasados llega a 90 días.
- Pantalla del saludo diario con acceso a «Tengo un impulso».
- Pruebas de usuario simuladas (Playwright, 15 comprobaciones): nuevo, 40 días de historial, impulso, datos.

## 08/12 · Primeros 7 días + feedback de Mercè (v1.0-pre)
- **Primera semana guiada** (`core/firstWeek.ts`, determinista, sin azar ni castigo): el día 0 la persona elige su primera misión entre 3 (suave ≤3 min · medio 5–10 · reto 15–30) con sinceridad; día 1 = solo esa misión; días 2–7 con tope de minutos creciente según su nivel (2-3 misiones). La semana avanza con los días en que SÍ hubo misión hecha: saltarse un día no endurece nada. Tras 7 días hechos, una pregunta única en Hoy: «Un poco más» (motor normal) o «Mismo ritmo» (mantiene el tope). Usuarios anteriores (sin nivel): sin cambios.
- **Iconos por hábito** (`ui/HabitIcon.tsx`, glifos lineales en `ui/Icon.tsx`): en onboarding, registro, impulso, Mis hábitos y Progreso.
- **Medibles desde el móvil / por tu palabra**: cada hábito tiene `tracking: 'phone' | 'self'` (+ `via`). En el onboarding aparecen en dos grupos. HOY NO HAY MEDICIÓN AUTOMÁTICA: el texto lo dice («Podrá medir…», «La medición automática llegará con la versión de la App Store»); todo se registra a mano.
- **Hábito propio** («Añadir un hábito propio», para dejar o para hacer cada día; los «para hacer» no tienen impulso ni objetivo reducir/dejar). Se guarda en `customHabits`.
- **Diario con nota de voz** (`expo-audio` + `expo-file-system`, ambos incluidos en Expo Go): graba, escucha, regraba, quita. El archivo vive en `Paths.document/journal-audio` y se borra con la entrada o con «Borrar todos mis datos». No se envía a ningún sitio. Sin transcripción todavía. No funciona en la vista previa web (oculto).
- Texto de relleno recortado: citas del onboarding, frase bajo el saludo de Hoy, avisos repetidos de privacidad en Diario/Registro/Entrada.
- Tests: 31/31 en verde (+5 de primera semana), `tsc` sin errores. Flujo web a 390 px comprobado con Playwright (onboarding con hábito propio, primera misión, Hoy, registro, impulso). NO probado en iPhone: grabar/escuchar audio y háptica hay que verificarlos en Expo Go.

### Requisitos para lo que NO se ha hecho (no se gasta nada sin OK)
- **Medición real (Screen Time)**: API `FamilyControls`/`DeviceActivity` de Apple (aperturas, tiempo en apps, dominios de Safari). Exige build nativa (EAS Build, no Expo Go), el *entitlement* Family Controls (solicitud a Apple, no garantizada) y Apple Developer (99 €/año, sin autorizar). El usuario debe dar permiso y el informe lo ve la app mediante una extensión; Apple no permite leer el historial de Safari en bruto, solo uso por dominio con la selección del propio usuario. Android: `UsageStatsManager` (permiso de acceso a uso), más sencillo.
- **Transcripción en el dispositivo**: `expo-speech-recognition` (Apple Speech con reconocimiento en el dispositivo) o Whisper local; ambas requieren build nativa. Sin envío a servidores (privacidad).
- Copias de seguridad: los audios están en el directorio de documentos (entra en la copia de iCloud del iPhone). Pendiente decidir si se excluyen.

## 08/12 tarde · Feedback de Carlota sobre la app (sobre la PR 3)
- **Hoy**: todo visible al entrar (sin dock flotante; «Tengo un impulso» va debajo del registro) con aire debajo; sin frase bajo el saludo; métricas centradas; **deshacer una misión manteniendo pulsado 5 s el check** (barra se atenúa mientras se mantiene; acción de accesibilidad «Deshacer»; se quitó el aviso «Deshacer»).
- **Editar perfil**: ya no pone `onboarded=false`; se abre encima con «Cerrar» (y ←) sin perder nada. **Probar el onboarding** (Perfil → Privacidad y soporte): recorrido completo que no guarda nada.
- **Onboarding**: sin subtítulos bajo los títulos; **deslizador de % de reducción por hábito** (100 % = dejarlo; en hábitos de veces/minutos, límite = punto de partida × (1 − %), rige desde hoy al editar); **momento y desencadenante por hábito** (`profile.perHabit`; `moments/triggers` = unión); primera misión a elegir (día 0).
- **Evolución de misiones** (`/evolucion`, Perfil): primera semana (día 1 = 1 misión, topes 3→10 / 10→15 / 20→30 min) y después crecimiento exponencial +35 % cada 7 días con misión hecha, tope 60 min; «Mismo ritmo» lo congela. Se puede cambiar de nivel.
- **Deslizar entre pestañas** (PanResponder, sin dependencias nativas; solo gestos horizontales).
- **Impulso**: 5 ideas fijas por necesidad (sin «otra idea» infinito); se elige una y se hace.
- **Diario**: la voz va primero; escribir es «Prefiero escribir». Transcripción: NO viable sin build nativa (reconocimiento en el dispositivo = módulo nativo; enviar el audio a un servicio externo rompe la regla de privacidad). Pendiente con Apple Developer.
- **Club**: fila en Perfil y hueco en Fases → pantalla «En preparación» (sin funciones simuladas).
- Tests 34/34 en verde, `tsc` limpio, flujo web a 390 px sin errores. Sin probar en iPhone: audio, háptica y el gesto de deslizar con el dedo.

## 12/12 · Feedback 2 de Carlota (PR 3)
- NÚCLEO evoluciona por **nivel** (niveles 1·2·3·4·6·8·11·15 → 8 estados), no por umbrales de XP. Nivel n requiere 250·n·(n−1) XP.
- XP por misión según esfuerzo: `15 + 2,5·min` (máx. 120) × esfuerzo (×1,4 activas, ×0,8 descanso, ajustes por misión). Semana 1 ≈ nivel 2.
- Hoy cabe en una pantalla (NÚCLEO elástico); sin frase de apertura; logo f0 como pantalla de carga; «Cerrar» = X verde.
- Deshacer: misión 5 s, registro de hábito 7 s (`clearLog`). Swipe entre pestañas calculado desde el punto de inicio del toque.
- Registro: hábitos medibles desde el móvil piden solo Sí/No (provisional) hasta que exista medición automática (requiere build nativa + entitlement Family Controls + Apple Developer, sin autorizar).
- Onboarding: Reducir/Dejarlo por hábito, slider 10–90 % si reduces; Procrastinación = «al menos X min concentrado»; primera misión elegible siempre que no haya nivel.
- Pruebas tipo usuario: `tools/personas.cjs` (Playwright, 6 perfiles).
