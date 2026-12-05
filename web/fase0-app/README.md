# fase0.app

One-page pública + lista del Club + panel privado (`/admin`). Un único Worker de Cloudflare: sirve `public/` y una API mínima en `src/worker.js`. Datos en Cloudflare D1. Coste previsto: 0 € (plan gratuito).

## Qué hace
- `/` web pública. El formulario del Club guarda nombre, email o teléfono y, de forma opcional, el hábito principal.
- `/admin` panel con contraseña: personas apuntadas, búsqueda, exportación a CSV, visitas de los últimos 30 días y hábitos más elegidos.
- Visitas: se cuentan de forma agregada (día y ruta). Sin cookies, sin IP y sin identificadores.
- Aviso por email a la fundadora en cada inscripción. Por privacidad, el email **no** incluye ni el hábito ni el contacto; esos datos se consultan en el panel.

## Publicación (una sola vez)
1. Cuenta gratuita en Cloudflare. Añadir `fase0.app` y cambiar los nameservers en el registrador.
2. Base de datos: `npx wrangler d1 create fase0-app`. Copiar el `database_id` en `wrangler.jsonc` y ejecutar `npm run db:remote`.
3. Secretos (los escribe la titular; nunca se guardan en el repositorio):
   - `npx wrangler secret put ADMIN_PASSWORD` (contraseña del panel, de 16 caracteres o más)
   - `npx wrangler secret put SESSION_SECRET` (cadena aleatoria larga)
   - `npx wrangler secret put NOTIFY_TO` (email que recibe los avisos)
4. Email: activar Cloudflare Email Service para `fase0.app` y verificar el email de destino.
5. Despliegue: en Cloudflare → Workers → Create → Import a repository (GitHub `fase0`). Ruta raíz del proyecto: `web/fase0-app`. Cada push a `main` publica la web.

## Desarrollo local
```
npm install
cp .dev.vars.example .dev.vars   # rellenar
npm run db:local
npm run dev                      # http://localhost:8787
```

## Pendiente antes de recoger datos reales
- Página `/privacidad`: titular, finalidad, base legal (consentimiento), plazo de conservación, derechos y forma de darse de baja. Necesita revisión profesional: el hábito puede revelar datos sobre la vida sexual (art. 9 RGPD).
- Páginas `/terminos` y `/soporte`.
- Fuentes autoalojadas, en lugar de Google Fonts, para no enviar la IP de los visitantes a terceros.
