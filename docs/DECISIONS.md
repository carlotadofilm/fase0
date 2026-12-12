# DECISIONS — FASE0
Formato: fecha · decisión · motivo · estado.

- 2026-12-05 · Ambos dominios (fase0.app, fase0.com) adquiridos; sin redirección entre ellos. · Instrucciones del proyecto (más recientes que CLAUDE_FASE0.md, que decía "disponibilidad pendiente"). · Firme.
- 2026-12-05 · fase0.app = web estática one-page (HTML/CSS sin framework). · Coste 0, carga instantánea, sin mantenimiento, sin cookies. Se migra a framework solo si hace falta. · Propuesta.
- 2026-12-05 · La web no muestra capturas, precios ni funciones hasta que existan y funcionen. · Calidad y honestidad comercial (instr. 13 y 20). · Firme.
- 2026-12-05 · Sin analítica de terceros en la web; si se mide, solo agregada y sin cookies (p. ej. Cloudflare Web Analytics). · Privacidad. · Propuesta.
- 2026-12-05 · App: Expo + TypeScript + Expo Router; desarrollo en Expo Go/simulador antes de pagar Apple Developer. · Retrasar los 99 € hasta tener prototipo funcional. · Propuesta.
- 2026-12-05 · Repo único (monorepo simple): `/app`, `/web/fase0-app`, `/web/fase0-com`, `/docs`. · Una sola fuente de verdad y tokens de diseño compartidos. · Propuesta.
- 2026-12-05 · Público inicial: hombres de 18 a 35 años en España. · Decisión de Carlota. · Firme.
- 2026-12-05 · Sin Mac: desarrollo con Expo (Expo Go en iPhone / vista web para revisión) y compilación iOS en la nube con EAS Build. · Carlota no tiene Mac ni Xcode; evita comprar hardware. · Firme.
- 2026-12-05 · Claude construye; Carlota revisa y aprueba. Cuentas a su nombre (GitHub, Apple Developer, Expo) las crea ella: requieren su identidad y pago. · Decisión de Carlota + límites legales. · Firme.
- 2026-12-05 · Web y MVP se construyen sin Xcode ni Apple Developer; no se paga Apple hasta conocer y validar el producto. Carlota tiene iPhone (Expo Go). · Validar antes de vender. · Firme.
- 2026-12-05 · Dominios: 9,99 $ y 11,90 $ (USD, no EUR). · Corrección de Carlota. · Firme.
- 2026-12-05 · Alcance: la app cubre un catálogo de ≥10 hábitos + hábito propio, varios activos a la vez. Sustituye a "CONTROL primero" de las instrucciones y PRODUCT_SPEC. · Decisión de Carlota (más reciente). Claude advirtió del riesgo de posicionamiento difuso. · Firme. Límite de simultáneos (propuesta 3) y reparto Free/PRO pendientes.
- 2026-12-05 · NÚCLEO pasa de 4 a 8 estados (mismos nombres que la web) y la curva de niveles se endurece. · Carlota: subir de nivel no debe ser fácil. · Firme; umbrales a ajustar con datos.
- 2026-12-05 · CLUB (comunidad, quedadas, objetivos juntos) se muestra en la app como "en preparación" con lista de interés en fase0.com; no se construye en el MVP. · Comunidad exige backend, moderación, seguridad y revisión legal; primero medir demanda. · Propuesta de Claude, pendiente de OK.
- 2026-12-05 · Seguimiento de misiones (prioridad de Carlota: que la gente lo deje de verdad): cada misión puede tener un momento decidido ("Cuando sea después de comer…", intención de implementación), cierre del día y avisos locales. Avisos opt-in, máximo 3/día (configurable 1–3), horas de silencio 23:00–08:00, sin sonido y sin nombrar hábitos. El registro nocturno siempre tiene prioridad. · Reforzar el cumplimiento sin notificaciones invasivas. · Firme.
- 2026-12-05 · Sin programa cerrado de 90 días: progresión abierta por días cumplidos con hitos (1, 3, 7, 14, 21, 30, 45, 60, 90, 120, 150, 180, 240, 300, 365 y luego cada 100) y etapas sin final (Comienzo, Control, Construcción, Evolución, Libertad, Autonomía). Un día cuenta como cumplido solo si todos los hábitos activos se registran "No"; los días sin datos no cuentan; el total nunca baja. · Carlota: un plan de 90 días invita a dejar de pagar al terminarlo. Claude: el valor debe seguir más allá del hito, no retener artificialmente. · Firme.
- 2026-12-05 · Registro con número de veces (1–20) al marcar Sí; diario diario opcional (ánimo de 5 niveles + nota ≤1000 caracteres), solo local. · Más información útil sin juicio; datos sensibles en el dispositivo. · Firme.
- 2026-12-05 · NÚCLEO: se mantiene el diseño de la versión 1 de la web (anillos, triángulo, cuadrado, hexágonos, radios y puntos), con un cambio: ningún triángulo invertido (Equilibrio ahora apunta hacia arriba), para que ningún estado ni transición forme la estrella de seis puntas. · Carlota: le gusta la versión 1 pero no la estrella, que evocaba la estrella de David. Fuente única: app/src/ui/nucleoShapes.ts (app y web). · Firme.
- 2026-12-05 · Alineación: textos centrados en la app salvo Hoy y Fases, que van a la izquierda. · Decisión de Carlota. · Firme.
- 2026-12-05 · Onboarding: no se avanza sin responder; las preguntas personales (momentos, desencadenantes) ofrecen "Prefiero no decirlo" para seguir siendo opcionales. · Carlota quiere respuestas reales; las instrucciones piden preguntas sensibles opcionales. · Firme.
- 2026-12-06 · Misiones: se confirman manteniendo pulsado el círculo (~1 s), no con un toque. No se puede verificar una acción fuera de la pantalla sin vigilar al usuario (choca con la privacidad), así que se usa fricción deliberada y autoinforme honesto. · Carlota dudaba del check instantáneo. · Propuesta, a probar.
- 2026-12-06 · Círculo de amigos: solo vista previa con datos de ejemplo. Compara días cumpliendo y racha, nunca hábitos. Contradice la regla inicial "sin rankings competitivos ni comparaciones sociales" y exige cuentas + backend (hoy no hay). · Petición de Carlota; decisión sobre cuentas/nube pendiente de ella. · Pendiente.
- 2026-12-06 · Onboarding: se muestra solo la primera vez; el perfil queda guardado en el dispositivo. En la versión de prueba no persiste (guardado cifrado pendiente de la build nativa). · Aclaración a Carlota. · Firme.
- 2026-12-06 · Insignias: combinación de las tres ideas (baldosa con marco verde + NÚCLEO del estado + marcos que se acumulan). Geometría en app/src/ui/badgeShapes.ts; ocultas hasta conseguirlas (la siguiente muestra "?"). · Elección de Carlota. · Firme.
- 2026-12-06 · Paywall en el prototipo: cuándo aparece (fin de onboarding una vez, 2.º hábito, estadísticas completas, día 7 una vez, Perfil), siempre con "Seguir gratis" igual de visible, sin urgencia ni descuentos falsos, solo funciones que existen. Reparto Free/PRO propuesto: Free 1 hábito + calendario 2 semanas; PRO 3 hábitos + 5 semanas + barras. "Tengo un impulso", avisos, diario y NÚCLEO siguen gratis (ayudan a dejar el hábito). · Carlota: hay que conseguir suscripciones. Reparto y precios pendientes de su confirmación; el cobro real exige Apple Developer + RevenueCat (coste aún no autorizado). · Propuesta.

- 06/12 Persistencia interina con AsyncStorage (Expo Go no admite SQLCipher); migrar a SQLite cifrado antes de publicar. Círculo de amigos fuera del MVP hasta validar.

- 06/12 Carlota: sin Face ID (quitado, daba bucle) y sin círculo/competición de amigos (contradice la filosofía). Si se retoma lo social: círculo de apoyo sin ranking.

## 08/12 · Primera semana fácil y feedback de Mercè (aprobado por Carlota)
- La primera semana imita la sensación de Duolingo: nivel elegido con honestidad el día 0, misiones deliberadamente fáciles y progresión por días hechos (no por calendario) para que nunca haya culpa.
- Hábitos: «medibles desde el móvil» frente a «por tu palabra». Se muestra la diferencia sin simular medición que no existe.
- Hábito propio permitido (para dejar o para hacer).
- Diario por voz, local; transcripción y Screen Time aplazados hasta tener build nativa y Apple Developer (no autorizado).

## 12/12 · NÚCLEO por nivel y XP por esfuerzo
Decidido tras el feedback de Carlota: el NÚCLEO cambia con el nivel (no con XP bruto) y cada misión paga XP según duración y esfuerzo. Motivo: que subir de nivel se note y que 5 min de calma no valgan como 20 min exigentes.
