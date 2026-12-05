# ARCHITECTURE — FASE0
Fuente de reglas de producto: PRODUCT_SPEC.md. Aquí solo estructura técnica.

## Repositorio
```
fase0/
  app/            Expo (iOS primero)
  web/fase0-app/  one-page producto (estático)
  web/fase0-com/  presentación de marca (estático, más tarde)
  design/         tokens compartidos (colores, tipografía, espaciado) → JSON
  docs/
```

## App (versiones exactas a verificar en Fase 1 antes de instalar)
- React Native + Expo (SDK estable vigente), TypeScript estricto, Expo Router.
- Estado: Zustand (solo estado de UI/sesión). Datos persistentes en SQLite.
- Persistencia: expo-sqlite con SQLCipher si es compatible con la SDK; clave aleatoria en SecureStore. Verificar exclusión de backups/iCloud.
- UI: react-native-svg + Reanimated (NÚCLEO). Notificaciones locales opt-in, texto neutro.
- Compras: RevenueCat (Fase 7). Ningún dato sensible viaja a RevenueCat.

## Capas
```
src/
  core/          motor común (sin UI, 100% testeable)
    dates/       día local, zonas horarias, ediciones históricas
    missions/    selección determinista, sustitución, idempotencia de XP
    progress/    XP, niveles, estados del NÚCLEO, rachas, días acumulados
    goals/       reducción (umbral) / abstinencia, un objetivo por hábito activo
    stats/       agregados semanales/mensuales
  habits/        catálogo: un archivo de configuración por hábito (≥11) + plantilla para hábito propio
  programs/
    control/     contenido: misiones, desencadenantes, fases, textos
  data/          repositorios SQLite, migraciones, borrado total
  features/      pantallas: today, phases, progress, profile, urge, onboarding
  ui/            design system (componentes, tokens)
  services/      purchases, notifications, security (biometría)
```
Regla: `core` no importa nada de `programs`; los programas se inyectan como configuración.

## Modelo de datos (borrador)
- `profile` (preferencias, disponibilidad; preguntas sensibles opcionales)
- `habit` (id, catalog_id | null si es propio, nombre, sensible, activo, inicio, fin)
- `goal` (habit_id, modo: reduce|abstain, umbral, inicio)
- `habit_log` (fecha_local, habit_id, valor: yes|no|null, recuento opcional) — único por (fecha_local, habit_id)
- `daily_note` (fecha_local, nota cifrada)
- `mission_assignment` (fecha_local, mission_id, estado, sustituida_por)
- `xp_event` (id único = origen+fecha → idempotente, cantidad)
- `urge_event` (hora, desencadenante?, actividad elegida, utilidad 1–5) — sin XP repetible
Sin registro ⇒ día desconocido (nunca cuenta como éxito).

## Web
HTML + CSS propios, fuentes autoalojadas (Space Grotesk, Inter: licencia OFL), sin JS salvo animación ligera opcional. Hosting estático gratuito.
