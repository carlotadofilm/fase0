// fase0.app — Worker: sirve la web estática y una API mínima.
// Rutas:
//   POST /api/join              inscripción a la lista del Club
//   POST /api/hit               visita agregada (día + ruta, sin IP ni cookies)
//   POST /api/admin/login       contraseña -> cookie de sesión firmada
//   POST /api/admin/logout
//   GET  /api/admin/data        inscripciones + tráfico (requiere sesión)
//   GET  /api/admin/export.csv  inscripciones en CSV (requiere sesión)
// Secretos (wrangler secret put): ADMIN_PASSWORD, SESSION_SECRET, NOTIFY_TO
// Variables: NOTIFY_FROM. Bindings: DB (D1), ASSETS, EMAIL (opcional).

const HABITS = [
  'Pornografía', 'Masturbación', 'Redes sociales', 'Vídeos cortos y scroll',
  'Mirar el móvil sin motivo', 'Móvil en la cama', 'Acostarse tarde', 'Videojuegos',
  'Series en bucle', 'Procrastinación', 'Compras impulsivas', 'Horas sentado y mala postura', 'Otro',
];
const SESSION_HOURS = 8;
const enc = new TextEncoder();

const json = (data, status = 200, extra = {}) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...extra },
  });

const clean = (v, max) => (typeof v === 'string' ? v.trim().replace(/\s+/g, ' ').slice(0, max) : '');
const isEmail = v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) && v.length <= 254;
const normTel = v => {
  const d = v.replace(/[\s.\-()]/g, '');
  const m = d.match(/^(?:\+34|0034)?([6-9]\d{8})$/);
  return m ? '+34' + m[1] : null;
};
const today = () => new Date().toISOString().slice(0, 10); // UTC, suficiente para agregados

async function hmac(secret, msg) {
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(msg));
  return btoa(String.fromCharCode(...new Uint8Array(sig))).replace(/[+/=]/g, c => ({ '+': '-', '/': '_', '=': '' }[c]));
}
// Comparación en tiempo constante (sobre HMAC de ambos valores, misma longitud)
async function safeEqual(secret, a, b) {
  const [x, y] = await Promise.all([hmac(secret, a), hmac(secret, b)]);
  let r = x.length ^ y.length;
  for (let i = 0; i < x.length; i++) r |= x.charCodeAt(i) ^ y.charCodeAt(i % y.length);
  return r === 0;
}
async function makeSession(env) {
  const exp = Date.now() + SESSION_HOURS * 3600e3;
  return `${exp}.${await hmac(env.SESSION_SECRET, 'admin:' + exp)}`;
}
async function isAdmin(req, env) {
  if (!env.SESSION_SECRET) return false;
  const m = (req.headers.get('cookie') || '').match(/(?:^|;\s*)f0s=([^;]+)/);
  if (!m) return false;
  const [exp, sig] = m[1].split('.');
  if (!exp || !sig || Number(exp) < Date.now()) return false;
  return safeEqual(env.SESSION_SECRET, sig, await hmac(env.SESSION_SECRET, 'admin:' + exp));
}
const cookie = (val, maxAge) =>
  `f0s=${val}; Path=/api/admin; HttpOnly; Secure; SameSite=Strict; Max-Age=${maxAge}`;

async function readJson(req) {
  if (!(req.headers.get('content-type') || '').includes('application/json')) return null;
  const t = await req.text();
  if (t.length > 4000) return null;
  try { return JSON.parse(t); } catch { return null; }
}
const sameOrigin = req => {
  const o = req.headers.get('origin');
  return !o || o === new URL(req.url).origin;
};

async function join(req, env, ctx) {
  const b = await readJson(req);
  if (!b) return json({ error: 'Solicitud no válida.' }, 400);
  if (b.website) return json({ ok: true }); // honeypot: bots
  const name = clean(b.name, 60);
  const via = b.via === 'tel' ? 'tel' : 'email';
  const raw = clean(b.contact, 254);
  const contact = via === 'tel' ? normTel(raw) : isEmail(raw) ? raw.toLowerCase() : null;
  const habit = HABITS.includes(b.habit) ? b.habit : '';
  if (!name) return json({ error: 'Escribe tu nombre.', field: 'name' }, 400);
  if (!contact) return json({ error: via === 'tel' ? 'Revisa el teléfono: 9 cifras, con o sin +34.' : 'Revisa el email.', field: 'contact' }, 400);
  if (b.consent !== true) return json({ error: 'Necesitamos tu consentimiento para guardar el dato.', field: 'consent' }, 400);

  try {
    await env.DB.prepare(
      'INSERT INTO signups (created_at, name, via, contact, habit, source) VALUES (?1, ?2, ?3, ?4, ?5, ?6)'
    ).bind(new Date().toISOString(), name, via, contact, habit || null, 'club').run();
  } catch (e) {
    if (String(e).includes('UNIQUE')) return json({ ok: true, already: true });
    console.error('join insert', e);
    return json({ error: 'No hemos podido guardar tus datos. Inténtalo más tarde.' }, 500);
  }

  // Aviso a la fundadora. Por privacidad NO incluye el hábito ni el contacto.
  if (env.EMAIL && env.NOTIFY_TO && env.NOTIFY_FROM) {
    ctx.waitUntil((async () => {
      try {
        const { results } = await env.DB.prepare('SELECT COUNT(*) AS n FROM signups').all();
        await env.EMAIL.send({
          to: String(env.NOTIFY_TO).trim().toLowerCase(),
          from: { email: env.NOTIFY_FROM, name: 'fase0' },
          subject: `Nueva inscripción en el Club (${results[0].n} en total)`,
          text: `${name} se ha apuntado a la lista del Club.\n\nTotal: ${results[0].n}.\nDetalles en el panel: https://fase0.app/admin\n`,
        });
      } catch (e) { console.error('notify failed: ' + (e && (e.code || '') + ' ' + (e && e.message))); }
    })());
  }
  return json({ ok: true });
}

async function hit(req, env) {
  const ua = req.headers.get('user-agent') || '';
  if (/bot|crawl|spider|preview|headless/i.test(ua)) return new Response(null, { status: 204 });
  const b = await readJson(req);
  const path = b && typeof b.p === 'string' && /^\/[\w\-/]{0,60}$/.test(b.p) ? b.p : '/';
  if (path.startsWith('/admin')) return new Response(null, { status: 204 });
  await env.DB.prepare(
    'INSERT INTO visits (day, path, n) VALUES (?1, ?2, 1) ON CONFLICT(day, path) DO UPDATE SET n = n + 1'
  ).bind(today(), path).run();
  return new Response(null, { status: 204 });
}

async function login(req, env) {
  if (!env.ADMIN_PASSWORD || !env.SESSION_SECRET) return json({ error: 'Panel sin configurar.' }, 503);
  const b = await readJson(req);
  const pw = b && typeof b.password === 'string' ? b.password : '';
  if (!(await safeEqual(env.SESSION_SECRET, pw, env.ADMIN_PASSWORD))) {
    await new Promise(r => setTimeout(r, 800)); // frena intentos por fuerza bruta
    return json({ error: 'Contraseña incorrecta.' }, 401);
  }
  return json({ ok: true }, 200, { 'set-cookie': cookie(await makeSession(env), SESSION_HOURS * 3600) });
}

async function data(env) {
  const [s, v, tot] = await env.DB.batch([
    env.DB.prepare('SELECT id, created_at, name, via, contact, habit FROM signups ORDER BY id DESC LIMIT 1000'),
    env.DB.prepare("SELECT day, SUM(n) AS n FROM visits WHERE day >= date('now','-29 day') GROUP BY day ORDER BY day"),
    env.DB.prepare("SELECT path, SUM(n) AS n FROM visits WHERE day >= date('now','-29 day') GROUP BY path ORDER BY n DESC LIMIT 10"),
  ]);
  return json({ signups: s.results, visitsByDay: v.results, topPaths: tot.results });
}

async function exportCsv(env) {
  const { results } = await env.DB.prepare('SELECT created_at, name, via, contact, habit FROM signups ORDER BY id').all();
  // Texto libre (nombre, email): neutraliza fórmulas de Excel. Teléfono: normalizado por nosotros (+34 y cifras).
  const q = (x, guard = true) => {
    let s = String(x ?? '');
    if (guard && /^[=+\-@\t\r]/.test(s)) s = "'" + s;
    return '"' + s.replace(/"/g, '""') + '"';
  };
  const csv = ['fecha,nombre,canal,contacto,habito', ...results.map(r =>
    [q(r.created_at), q(r.name), q(r.via), q(r.contact, r.via !== 'tel'), q(r.habit)].join(','))].join('\n');
  return new Response('﻿' + csv, {
    headers: { 'content-type': 'text/csv; charset=utf-8', 'content-disposition': 'attachment; filename="fase0-club.csv"', 'cache-control': 'no-store' },
  });
}

export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url);
    const p = url.pathname;
    if (!p.startsWith('/api/')) {
      const res = await env.ASSETS.fetch(req);
      if (p.startsWith('/admin')) {
        const h = new Headers(res.headers);
        h.set('x-robots-tag', 'noindex, nofollow');
        h.set('cache-control', 'no-store');
        return new Response(res.body, { status: res.status, headers: h });
      }
      return res;
    }
    if (req.method === 'POST' && !sameOrigin(req)) return json({ error: 'Origen no permitido.' }, 403);
    try {
      if (p === '/api/join' && req.method === 'POST') return await join(req, env, ctx);
      if (p === '/api/hit' && req.method === 'POST') return await hit(req, env);
      if (p === '/api/admin/login' && req.method === 'POST') return await login(req, env);
      if (p === '/api/admin/logout' && req.method === 'POST') return json({ ok: true }, 200, { 'set-cookie': cookie('', 0) });
      if (p.startsWith('/api/admin/')) {
        if (!(await isAdmin(req, env))) return json({ error: 'Sesión no válida.' }, 401);
        if (p === '/api/admin/data' && req.method === 'GET') return await data(env);
        if (p === '/api/admin/export.csv' && req.method === 'GET') return await exportCsv(env);
      }
      return json({ error: 'No encontrado.' }, 404);
    } catch (e) {
      console.error(e);
      return json({ error: 'Error interno.' }, 500);
    }
  },
};
