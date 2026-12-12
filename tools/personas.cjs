// Pruebas tipo usuario: recorre el onboarding con varios perfiles y visita todas las pantallas.
// Uso: (en app/) npx expo export -p web --output-dir /tmp/webexp && NODE_PATH=$(npm root -g) node ../tools/personas.cjs
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const root = process.env.WEBEXP || '/tmp/webexp';
const PORT = 8140 + Math.floor(Math.random() * 800);
const srv = http.createServer((q, r) => { let f = path.join(root, q.url.split('?')[0]); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(root, 'index.html'); r.setHeader('content-type', { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json' }[path.extname(f)] || 'application/octet-stream'); fs.createReadStream(f).pipe(r); }).listen(PORT);

// mode: 'Reducir' | 'Dejarlo' por hábito, en el orden en que aparecen
const ONLY = process.argv[2];
const PERSONAS = [
  { name: 'Álex · porno + masturbación, dejarlo', habits: ['Pornografía', 'Masturbación'], modes: ['Dejarlo', 'Dejarlo'] },
  { name: 'Biel · redes y scroll, reducir', habits: ['Redes sociales', 'Vídeos cortos y scroll'], modes: ['Reducir', 'Reducir'] },
  { name: 'Carla · procrastinación', habits: ['Procrastinación'], modes: ['Reducir'] },
  { name: 'Dani · compras + videojuegos + acostarse tarde', habits: ['Compras impulsivas', 'Videojuegos', 'Acostarse tarde'], modes: ['Reducir', 'Reducir', 'Dejarlo'] },
  { name: 'Eli · hábito propio (hacer) + móvil en cama', habits: ['Móvil en la cama'], modes: ['Dejarlo'], custom: { name: 'Leer 15 minutos', positive: true } },
  { name: 'Fran · hábito propio (dejar) + procrastinación', habits: ['Procrastinación'], modes: ['Dejarlo'], custom: { name: 'Morderme las uñas', positive: false } },
];
const SCREENS = ['/', '/fases', '/progreso', '/perfil', '/registro', '/habitos', '/nucleo', '/evolucion', '/club', '/diario', '/impulso', '/silencio', '/historial'];
const BAD = /Something went wrong|Unhandled|undefined|NaN|\[object Object\]|Cannot read/;

(async () => {
  const b = await chromium.launch(); const out = [];
  for (const P of PERSONAS.filter((x) => !ONLY || x.name.startsWith(ONLY))) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true }); const p = await ctx.newPage();
    const errs = []; p.on('pageerror', (e) => errs.push('pageerror: ' + e.message)); p.on('console', (m) => { if (m.type() === 'error') errs.push('console: ' + m.text().slice(0, 160)); });
    const click = async (t, o = {}) => { try { await p.getByText(t, { exact: o.exact ?? true }).first().click({ timeout: 6000 }); } catch (e) { await p.screenshot({ path: `/tmp/persona-fail-${P.name.split(' ')[0]}.png` }); throw new Error(`no se pudo pulsar «${t}»`); } await p.waitForTimeout(o.wait ?? 600); };
    const txt = () => p.evaluate(() => document.body.innerText);
    const res = { persona: P.name, steps: [], problems: [] };
    try {
      await p.goto(`http://localhost:${PORT}/`); await p.waitForTimeout(3500);
      await click('Tengo 18 años o más', { wait: 1000 });
      await p.fill('input', P.name.split(' ')[0]); await click('Continuar');
      for (const h of P.habits) { await click(h); if (await p.getByText('Probar PRO (simulación)').count()) { await click('Probar PRO (simulación)', { wait: 900 }); await click(h); } }
      if (P.custom) {
        await click('Añadir un hábito propio'); await p.locator('input').last().fill(P.custom.name);
        await click(P.custom.positive ? 'Quiero hacerlo cada día' : 'Quiero dejarlo o reducirlo', { exact: false }); await click('Añadir'); if (await p.getByText('Probar PRO (simulación)').count()) { await click('Probar PRO (simulación)', { wait: 900 }); }
      }
      await click('Continuar');
      const doing = P.modes.length;
      for (let i = 0; i < doing; i++) { await p.getByText(P.modes[i], { exact: true }).nth(P.modes[i] === 'Reducir' ? i : i).click().catch(() => {}); await p.waitForTimeout(300); }
      res.steps.push('objetivo OK');
      // resto de pasos (opciones conocidas; si un paso no aparece se salta)
      const done = new Set();
      for (let g = 0; g < 14 && !/tu primera misión/i.test(await txt()); g++) {
        const cont = p.getByText('Continuar', { exact: true });
        if (await cont.count()) { await cont.first().click({ timeout: 2000 }).catch(() => {}); await p.waitForTimeout(700); continue; }
        const key = ((await txt()).match(/\d\d\s*\/\s*\d\d/) || ['?'])[0];
        if (done.has(key)) { await p.waitForTimeout(600); continue; }
        done.add(key); let matched = false;
        for (const o of ['Noche', 'Aburrimiento', 'Moverme', '15 minutos', 'Tiempo']) {
          const els = p.getByText(o, { exact: true }); const n = await els.count();
          for (let i = 0; i < n; i++) await els.nth(i).click({ timeout: 1500 }).catch(() => {});
          if (n) { matched = true; break; }
        }
        const cb = p.getByRole('checkbox'); if (!matched && await cb.count()) await cb.first().click({ timeout: 1000 }).catch(() => {});
        await p.waitForTimeout(500);
      }
      const t = await txt(); if (!/tu primera misión/i.test(t)) { res.problems.push('no se llegó a «Tu primera misión»'); await p.screenshot({ path: '/tmp/persona-step-' + P.name.split(' ')[0] + '.png' }); }
      await p.getByText(/^(Suave|Medio|Reto) · /).first().click({ timeout: 4000 }).catch(() => res.problems.push('no hay opciones de primera misión')); await p.waitForTimeout(400);
      await p.getByText('Empezar', { exact: true }).first().click({ timeout: 4000 }); await p.waitForTimeout(2200);
      res.steps.push('onboarding completo');
      await p.getByLabel('Cerrar').first().click({ timeout: 1500 }).catch(() => {});
      for (const s of SCREENS) {
        await p.goto(`http://localhost:${PORT}${s}`); await p.waitForTimeout(1800);
        if (process.env.SHOTS && ['/', '/nucleo', '/registro', '/evolucion'].includes(s)) await p.screenshot({ path: `${process.env.SHOTS}/${P.name.split(' ')[0]}-${s === '/' ? 'hoy' : s.slice(1)}.png` });
        const tt = await txt(); const m = tt.match(BAD); if (m) res.problems.push(`${s}: texto sospechoso «${m[0]}»`);
        if (tt.trim().length < 15) res.problems.push(`${s}: pantalla vacía`);
        if (s === '/registro') {
          const yes = p.getByText('Sí', { exact: true }).first(); if (await yes.count()) await yes.click().catch(() => {});
          const inp = p.locator('input[inputmode="numeric"], input').first(); if (await inp.count()) { await inp.fill('20').catch(() => {}); await p.getByText('Guardar', { exact: true }).first().click().catch(() => {}); }
          await p.waitForTimeout(500); const r = await txt(); if (BAD.test(r)) res.problems.push('/registro tras registrar: ' + r.match(BAD)[0]);
        }
        if (s === '/habitos') { await p.getByText('Objetivo', { exact: false }).first().click().catch(() => {}); await p.waitForTimeout(500); if (BAD.test(await txt())) res.problems.push('/habitos GoalEditor con texto sospechoso'); }
      }
      res.steps.push(`${SCREENS.length} pantallas visitadas`);
    } catch (e) { res.problems.push('EXCEPCIÓN: ' + e.message.split('\n')[0]); }
    res.problems.push(...errs.slice(0, 5));
    out.push(res); await ctx.close();
  }
  for (const r of out) console.log(`\n${r.problems.length ? '✗' : '✓'} ${r.persona}\n   ${r.steps.join(' · ')}${r.problems.length ? '\n   - ' + r.problems.join('\n   - ') : ''}`);
  await b.close(); srv.close();
})();
