# MVP_PLAN — fase0, app de hábitos (Fase 0 · Paso 2)
_v1 · 2026-12-05 · alcance ampliado por Carlota: catálogo de ≥10 hábitos + hábito propio, varios a la vez_

## 0. Hábitos (nuevo alcance)
**Catálogo inicial (11 + propio):** 1 Pornografía · 2 Masturbación · 3 Redes sociales · 4 Vídeos cortos y scroll · 5 Mirar el móvil sin motivo · 6 Móvil en la cama · 7 Acostarse tarde · 8 Videojuegos · 9 Series en bucle · 10 Procrastinación · 11 Compras impulsivas · **+ Hábito propio** (nombre libre, misiones genéricas).
**Excluidos del MVP:** alcohol, tabaco, apuestas, drogas y comida. Pueden requerir apoyo clínico (abstinencia física, trastornos alimentarios); una app sin revisión profesional puede hacer daño. Si el usuario los escribe como hábito propio: aviso + recursos profesionales.
**Varios a la vez:** sí. Propuesta: máximo 3 activos simultáneos (foco; un check-in de más de 3 líneas empieza a ser otra tarea de pantalla). Free: 1 hábito activo; PRO: hasta 3 + hábito propio (hipótesis a validar).
**Cada hábito del catálogo = configuración, no código:** nombre, pregunta del check-in, modos (reducir con umbral / abandonar), desencadenantes típicos, 3–5 alternativas específicas para "Tengo un impulso", sensible sí/no. Sensibles (1 y 2): etiqueta discreta en notificaciones y widgets.
**Qué es global y qué va por hábito:** global = XP, nivel, NÚCLEO, misiones del día. Por hábito = objetivo, check-in, racha, días acumulados, estadísticas.
**CLUB (en proceso, fuera del MVP funcional):** en Perfil aparece "Club · en preparación" con una línea que explica la idea (personas que usan fase0 y quedan, hablan y comparten objetivos) y un enlace para apuntarse a la lista de interés en fase0.com. Sin chat, sin perfiles, sin backend en la app. Sirve para medir demanda real antes de construirlo. Construir comunidad requiere backend, moderación, normas, seguridad en quedadas y protección de identidad (usuarios de un hábito sensible), y revisión legal.
**Marca:** "CONTROL" deja de ser el producto y pasa a ser el nombre del hábito de pornografía (o desaparece). Los programas futuros ATENCIÓN, SILENCIO, etc. quedan absorbidos por el catálogo.
Complementa ARCHITECTURE.md (estructura y modelo de datos). Aquí: pantallas, reglas, stack verificado, riesgos y criterios de aceptación.

## 1. Pantallas
**Onboarding (6 pasos, ~2 min):** mayoría de edad → elegir hábitos del catálogo o escribir uno propio → objetivo por hábito (reducir/abandonar) → desencadenantes y horarios (opcional) → actividades preferidas y disponibilidad → resumen del plan + aviso "no es una herramienta médica".
**Hoy:** NÚCLEO + XP del nivel · 3 misiones del día (completar / sustituir) · check-in diario (una línea por hábito activo, independientes) · botón fijo **Tengo un impulso** (gratis).
**Tengo un impulso:** ¿de qué hábito? (se salta si solo hay uno) → pausa de 60 s → desencadenante (opcional) → 3 alternativas según contexto → hacerla → "¿te ha servido?" (1–5) → recursos de apoyo. Sin XP.
**Fases:** 00 Comienzo (días 1–7) activa; 01–04 visibles como estructura, contenido en PRO cuando exista (no se vende antes).
**Progreso:** racha actual y mejor por objetivo, días acumulados, días sin datos, misiones completadas, semana/mes.
**Perfil:** objetivos, preferencias, Face ID opcional, notificaciones (opt-in, texto neutro), suscripción, exportar/borrar todos los datos, privacidad y recursos.

## 2. Reglas (motor `core/`, deterministas y con tests)
- **Día local:** la fecha de un registro es la del calendario del usuario al registrarlo; se guarda `fecha_local` + zona. Cambiar de zona no reescribe días pasados.
- **Check-in:** cada objetivo es `sí | no | sin dato`. "Sin dato" nunca cuenta como éxito ni rompe la racha: la congela y se muestra.
- **Rachas:** días consecutivos con `no` (abstinencia) o dentro del umbral (reducción, p. ej. ≤2/semana). Editar un día pasado recalcula todo desde ese día.
- **Días acumulados:** total de días con éxito; nunca baja por un tropiezo.
- **Misiones:** 3 al día en total (no por hábito), elegidas por hash(fecha + perfil) entre las aptas, priorizando las que sustituyen los desencadenantes de los hábitos activos (preferencias, disponibilidad, categoría no repetida, no usadas en los últimos 5 días). 1 sustitución gratis/día (PRO: 3). La sustituida no da XP.
- **XP:** misión 50–100, reflexión diaria 50. Cada evento tiene id único `origen:fecha` → imposible duplicar. Máximo ~350 XP/día. El XP nunca se resta.
- **NÚCLEO, 8 estados (más lento, petición de Carlota; nombres provisionales, alineados con la web):** Origen 0 · Activación 1.000 XP (~1 semana) · Expansión 3.000 (~3 semanas) · Estructura 7.000 (~6 semanas) · Equilibrio 12.000 (~10 semanas) · Evolución 20.000 (~4 meses) · Plenitud 30.000 (~6 meses) · Autonomía 42.000 (~8 meses). Estimado con ~170 XP/día de media realista (máx. ~350). Se ajusta con datos de uso.
- **Niveles:** curva más exigente, nivel n requiere 250·n·(n−1) XP (2: 500, 5: 5.000, 10: 22.500, 13: 39.000).
- **Impulsos:** registro opcional, sin XP, sin racha.

## 3. Stack verificado (05/12/2026)
- **Expo SDK 58** (15/10/2026, React Native 0.88) + TypeScript estricto + Expo Router. Versiones exactas de Reanimated/SVG se fijan con `npx expo install` (elige las compatibles).
- **expo-sqlite con SQLCipher:** opción `useSQLCipher` del config plugin + `PRAGMA key`. **No funciona en Expo Go**: necesita una development build.
- **EAS Build (gratis):** builds de baja prioridad y cupo mensual limitado (cifra exacta no publicada en la doc de planes; se verifica al crear la cuenta Expo).
- Zustand, expo-secure-store, expo-local-authentication, expo-notifications, RevenueCat (`react-native-purchases`, Fase 7).

## 4. Consecuencia clave de no tener Mac
Una development build en un iPhone físico requiere cuenta de Apple Developer (99 €). Por eso:
1. **Fases 1–6 sin pagar:** UI en Expo Go en el iPhone de Carlota, con **datos de prueba**, nunca datos reales. El motor `core/` se prueba con tests automáticos en la nube (GitHub Actions, gratis en privado dentro del cupo).
2. **Cifrado y compras:** se activan y prueban en una development build solo cuando Carlota decida pagar Apple, tras validar el producto (decisión 05/12). Hasta entonces el MVP corre en Expo Go con datos de prueba y no es publicable.

## 5. Riesgos principales
| Riesgo | Impacto | Mitigación |
|---|---|---|
| Revisión de Apple (tema sexual, 17+) | rechazo o retraso | lenguaje no explícito, sin imágenes, clasificación por edad correcta, notas para el revisor |
| Nombre real visible como vendedor | privacidad de Carlota | decidir individual vs organización antes de pagar |
| Sin device build hasta pagar Apple | cifrado y bugs nativos se prueban tarde | reservar 1 semana de pruebas reales tras pagar |
| Revisión legal no presupuestada | RGPD, datos de categoría especial | textos borrador + revisión profesional antes de publicar |
| Presupuesto Claude (105 €) | se agota a mitad | sesiones acotadas, Sonnet por defecto |
| 30 días es justo | lanzamiento tardío | MVP estricto, nada fuera de alcance |

## 6. Criterios de aceptación del MVP
- Instalar → onboarding → primer día completo sin conexión.
- Datos en SQLite cifrado; borrar todo elimina base de datos y clave.
- Tests del motor verdes: fechas/zonas, rachas, sin dato, ediciones históricas, idempotencia de XP, selección determinista.
- "Tengo un impulso" accesible en ≤1 toque desde Hoy y siempre gratis.
- Compra, restauración y caducidad probadas en sandbox, con precios reales de la tienda.
- Ningún dato sensible sale del dispositivo (revisado en red).
- VoiceOver, texto dinámico y Reducir movimiento funcionan en las pantallas principales.

## 7. Decisiones que necesito de Carlota
1. Umbrales de NÚCLEO y niveles (aceptar la hipótesis o ajustarla).
2. Sustituciones de misión: 1 gratis/día y 3 en PRO.
3. ~~Pago de Apple~~ → resuelto: no se paga hasta validar.
4. Cuenta de Apple: individual u organización.

Fuentes: [Expo SDK 58](https://expo.dev/changelog/sdk-58) · [expo-sqlite](https://docs.expo.dev/versions/v57.0.0/sdk/sqlite/) · [Planes EAS](https://docs.expo.dev/billing/plans/)
