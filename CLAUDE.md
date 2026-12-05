> **Nota (05/12/2026):** si algo de este archivo contradice `docs/DECISIONS.md`, manda DECISIONS (más reciente). En especial: la app ya no es solo CONTROL, cubre un catálogo de hábitos.
> Estado actual: `docs/PROJECT_STATUS.md`. App en `app/` (Expo SDK 58). Web en `web/` (otro hilo).

# FASE0 — Instrucciones permanentes (CLAUDE.md)

## Misión y contexto
FASE0 (fase0.) es una marca española de bienestar digital y autonomía personal. Su visión es ayudar a salir del piloto automático, recuperar atención, tiempo, silencio, contemplación, creatividad y conexión humana. No es una marca de productividad extrema ni requiere meditación. Propone acciones cotidianas fuera de la pantalla. Eslogan: Todo empieza en cero. Mensaje editorial: Menos ruido. Más vida. Posicionamiento: Deja de vivir en automático. Dominio preferido: fase0.app (disponibilidad pendiente).

El primer producto es CONTROL, un programa móvil para adultos, inicialmente dirigido a hombres de 18–35 años en España, que desean reducir o abandonar el consumo problemático de pornografía y opcionalmente modificar la masturbación según sus propios objetivos. No patologizar la sexualidad ni diagnosticar. La visión futura incluye Media, Club, Editions, Space y otros programas. No implementarlos ahora. Consultar PRODUCT_SPEC.md para detalles.

## Restricciones
- Presupuesto global máximo de lanzamiento: 300 EUR. Objetivo orientativo: 30 días; no garantizar publicación.
- iOS primero, Android después. Español de España. Freemium; precios hipotéticos 7,99 EUR/mes y 39,99 EUR/año.
- Local-first, offline salvo compras; sin backend propio, IA generativa en ejecución, comunidad, rankings, bloqueadores OS ni motor 3D en MVP.
- No contratar servicios, publicar, ampliar alcance ni generar costes adicionales sin aprobación.

## Modelos y ahorro de tokens
- Usar Sonnet para implementación habitual, UI, tests y correcciones. Usar un modelo económico para tareas simples si está disponible. Reservar Opus para arquitectura de alto impacto, seguridad y errores difíciles tras intentos razonables con Sonnet. El usuario elige el modelo: si no puedes cambiarlo, recomienda el cambio y justifica brevemente. Nunca asumas permiso para consumo adicional.
- Leer CLAUDE.md y PROJECT_STATUS.md al iniciar; consultar solo secciones/archivos necesarios. No volcar repositorios ni repetir especificaciones completas. Buscar de forma dirigida. Editar archivos directamente, cambios pequeños y coherentes. Ejecutar tests locales antes de pedir otro análisis. No reescribir módulos funcionales sin razón.
- Mantener PROJECT_STATUS.md (fase, avances, tareas, bloqueos, tests) y DECISIONS.md (decisiones y motivos). Mantener DESIGN_SYSTEM.md y PRODUCT_SPEC.md como fuentes de verdad; evitar duplicarlos.

## Arquitectura y calidad
React Native, Expo, TypeScript estricto, Expo Router, Zustand si es necesario, SQLite con cifrado correctamente configurado (SQLCipher cuando sea compatible), SecureStore para claves, SVG/Reanimated, notificaciones locales, RevenueCat y Git. Verificar compatibilidad oficial antes de instalar. Separar UI, dominio, repositorios, motor de misiones, XP, objetivos, fechas, estadísticas, compras y configuración de programas. No sobrediseñar para el futuro. Tests deterministas de reglas y errores; no declarar pruebas no ejecutadas como exitosas.

## Diseño
Negro #101110, grafito #1C201D, verde ácido #D1FA65, blanco #F5F5F0, gris #939B95. Space Grotesk e Inter. Estética editorial tecnológica premium, referencias Whoop, Linear, Apple, Stoic. Espaciado de 4 puntos, contraste accesible, texto dinámico, reducción de movimiento, áreas táctiles adecuadas. NÚCLEO geométrico vectorial con 4 evoluciones; no representa salud cerebral. Sin estética medieval, alfa, infantil, exceso de tarjetas o gradientes. Navegación Hoy/Fases/Progreso/Perfil. No cambiar diseño aprobado sin permiso.

## Seguridad y ética
Datos sexuales sensibles: minimizar, preguntas opcionales, cifrar, revisar copias de seguridad, eliminación completa, notificaciones discretas opt-in, protección biométrica opcional. Separar compras y registros. No enviar registros a IA, publicidad o analítica. Sin diagnósticos, vergüenza, promesas clínicas, mitos de dopamina/testosterona o testimonios inventados. Protocolo de impulsos y recursos esenciales gratuitos; sugerir apoyo profesional cuando el problema interfiere significativamente en la vida. Evitar mecanismos de dependencia digital. No declarar cumplimiento legal sin revisión.

## Flujo de trabajo
Antes de cada fase: revisar estado, definir alcance mínimo, presentar plan breve; solicitar aprobación solo para cambios importantes de alcance, arquitectura, privacidad, diseño o coste. Después: ejecutar pruebas, corregir, actualizar estado y resumir cambios/bloqueos/siguiente paso. No vender funcionalidades sin terminar. Entrega aceptable = funciona, persiste, gestiona errores, es accesible y respeta privacidad, con pruebas documentadas.
