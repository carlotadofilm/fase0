import { test } from 'node:test';
import assert from 'node:assert/strict';
import { levelForXp, xpForLevel, nucleoStateIndex, nucleoStateForLevel, totalXp, levelProgress } from './progress.ts';
import { addDays, localDateKey } from './dates.ts';
import { currentStreak, accumulatedDays, unknownDays } from './streaks.ts';
import { pickDailyMissions, type Mission } from './missions.ts';

test('niveles: curva 250·n·(n−1)', () => {
  assert.equal(levelForXp(0), 1);
  assert.equal(levelForXp(499), 1);
  assert.equal(levelForXp(500), 2);
  assert.equal(levelForXp(xpForLevel(10)), 10);
  assert.ok(levelProgress(250) > 0.49 && levelProgress(250) < 0.51);
});

test('NÚCLEO: evoluciona con el nivel (8 estados, el primero cambia en el nivel 2)', () => {
  assert.equal(nucleoStateIndex(0), 0);
  assert.equal(nucleoStateIndex(xpForLevel(2) - 1), 0);
  assert.equal(nucleoStateIndex(xpForLevel(2)), 1);
  assert.equal(nucleoStateIndex(xpForLevel(15)), 7);
  assert.equal(nucleoStateIndex(1e9), 7);
  let prev = 0;
  for (let l = 1; l <= 40; l++) { const st = nucleoStateForLevel(l); assert.ok(st >= prev); prev = st; }
});

test('XP idempotente y nunca negativo', () => {
  assert.equal(totalXp([{ id: 'm1:2026-12-05', amount: 80 }, { id: 'm1:2026-12-05', amount: 80 }, { id: 'x', amount: -50 }]), 80);
});

test('fechas: suma de días cruzando mes y cambio de hora', () => {
  assert.equal(addDays('2026-10-24', 2), '2026-10-26');
  assert.equal(addDays('2026-03-01', -1), '2026-02-28');
  assert.equal(localDateKey(new Date(2026, 11, 5, 23, 59)), '2026-12-05');
});

test('rachas: sin dato se salta, tropiezo corta, acumulados no bajan', () => {
  const log = { '2026-12-01': 'no', '2026-12-02': 'yes', '2026-12-03': 'no', '2026-12-05': 'no' } as const;
  assert.equal(currentStreak({ ...log }, '2026-12-05', '2026-12-01'), 2);
  assert.equal(accumulatedDays({ ...log }), 3);
  assert.equal(unknownDays({ ...log }, '2026-12-05', '2026-12-01'), 1);
});

test('misiones: deterministas, sin repetir categoría, respetan exclusiones', () => {
  const pool: Mission[] = Array.from({ length: 12 }, (_, i) => ({ id: `m${i}`, title: '', detail: '', category: `c${i % 4}`, xp: 50, minutes: 10 }));
  const a = pickDailyMissions('2026-12-05', 's', pool);
  const b = pickDailyMissions('2026-12-05', 's', pool);
  assert.deepEqual(a.map((m) => m.id), b.map((m) => m.id));
  assert.equal(new Set(a.map((m) => m.category)).size, 3);
  const c = pickDailyMissions('2026-12-05', 's', pool, { exclude: [a[0].id] });
  assert.ok(!c.some((m) => m.id === a[0].id));
});

import { EMPTY_PROFILE, missionScore, rankForProfile, type Profile } from './profile.ts';

const POOL: Mission[] = [
  { id: 'run', title: '', detail: '', category: 'movimiento', xp: 100, minutes: 30, intensity: 'activa' },
  { id: 'walk', title: '', detail: '', category: 'movimiento', xp: 80, minutes: 20 },
  { id: 'call', title: '', detail: '', category: 'conexión', xp: 80, minutes: 10, social: true },
  { id: 'nothing', title: '', detail: '', category: 'descanso', xp: 80, minutes: 10 },
  { id: 'draw', title: '', detail: '', category: 'creación', xp: 60, minutes: 15 },
  { id: 'tidy', title: '', detail: '', category: 'entorno', xp: 60, minutes: 15 },
  { id: 'water', title: '', detail: '', category: 'hábitos', xp: 50, minutes: 1 },
  { id: 'journal', title: '', detail: '', category: 'reflexión', xp: 60, minutes: 5 },
];

test('perfil: filtra por tiempo, intensidad y preferencia social', () => {
  const p: Profile = { ...EMPTY_PROFILE, availability: 15, intensity: 'suave', social: false };
  assert.equal(missionScore(POOL[0], p), -Infinity); // 30 min y activa
  assert.equal(missionScore(POOL[2], p), -Infinity); // social
  assert.ok(missionScore(POOL[3], p) >= 0);
});

test('perfil: desencadenantes y gustos suben la prioridad', () => {
  const p: Profile = { ...EMPTY_PROFILE, availability: 60, triggers: ['soledad'], likes: ['creación'] };
  assert.ok(missionScore(POOL[2], p) > missionScore(POOL[6], p));
  assert.ok(missionScore(POOL[4], p) > missionScore(POOL[6], p));
});

test('perfil: con una persona en soledad, la conexión aparece en sus misiones casi siempre', () => {
  const p: Profile = { ...EMPTY_PROFILE, availability: 60, triggers: ['soledad'], likes: ['conexión'] };
  const w = new Map(rankForProfile(POOL, p).map((x) => [x.mission.id, x.score]));
  let hits = 0;
  for (let d = 1; d <= 28; d++) {
    const day = `2026-12-${String(d).padStart(2, '0')}`;
    if (pickDailyMissions(day, 'x', POOL, { weights: w }).some((m) => m.id === 'call')) hits++;
  }
  assert.ok(hits >= 25, `solo ${hits}/28`);
});

test('perfil: si el filtro deja muy pocas, se relaja en vez de dejar el día vacío', () => {
  const p: Profile = { ...EMPTY_PROFILE, availability: 5, intensity: 'suave', social: false };
  const ranked = rankForProfile(POOL, p);
  assert.ok(ranked.length >= 3);
  assert.equal(pickDailyMissions('2026-12-05', 'x', POOL, { weights: new Map(ranked.map((x) => [x.mission.id, x.score])) }).length, 3);
});

import { DEFAULT_REMINDERS, planReminders } from './reminders.ts';

const ON = { ...DEFAULT_REMINDERS, enabled: true };
const TITLES = { a: 'Llama a alguien', b: 'Lee en papel', c: 'Camina', d: 'Escribe' };

test('avisos: apagados por defecto (opt-in)', () => {
  assert.deepEqual(planReminders('2026-12-05', { a: 'después de comer' }, TITLES, [], false, DEFAULT_REMINDERS), []);
});

test('avisos: máximo 3 al día, el registro siempre tiene sitio', () => {
  const r = planReminders('2026-12-05', { a: 'al despertar', b: 'después de comer', c: 'al llegar a casa', d: 'después de cenar' }, TITLES, [], false, ON);
  assert.equal(r.length, 3);
  assert.ok(r.some((x) => x.kind === 'registro'));
});

test('avisos: no avisa de misiones hechas, ni del registro hecho, ni en el pasado', () => {
  const r = planReminders('2026-12-05', { a: 'al despertar', b: 'al llegar a casa' }, TITLES, ['b'], true, ON, '10:00');
  assert.deepEqual(r, []);
});

test('avisos: respeta horas de silencio', () => {
  const r = planReminders('2026-12-05', { a: 'después de cenar' }, TITLES, [], true, { ...ON, quietFrom: '21:00', quietTo: '09:00' });
  assert.deepEqual(r, []);
});

test('avisos: textos discretos, nunca nombran el hábito', () => {
  const r = planReminders('2026-12-05', { a: 'después de comer' }, TITLES, [], false, ON);
  for (const x of r) assert.ok(!/porno|mastur/i.test(x.title + x.body));
  assert.deepEqual(planReminders('2026-12-05', { a: 'después de comer' }, TITLES, [], false, ON), r); // determinista
});

import { crossedMilestone, milestones, nextMilestone, previousMilestone, stageIndex } from './milestones.ts';

test('hitos: sin final, cada 100 días tras el año', () => {
  assert.deepEqual(milestones(30), [1, 3, 7, 14, 21, 30]);
  assert.equal(nextMilestone(0), 1);
  assert.equal(nextMilestone(7), 14);
  assert.equal(nextMilestone(365), 400);
  assert.equal(nextMilestone(1234), 1300);
  assert.equal(previousMilestone(10), 7);
});

test('hitos: detecta el hito cruzado una sola vez', () => {
  assert.equal(crossedMilestone(6, 7), 7);
  assert.equal(crossedMilestone(7, 8), null);
  assert.equal(crossedMilestone(8, 8), null);
});

test('etapas: abiertas, la última no termina', () => {
  assert.equal(stageIndex(0), 0);
  assert.equal(stageIndex(30), 2);
  assert.equal(stageIndex(5000), 5);
});

import { dayFulfilled, fulfilledDays } from './streaks.ts';

test('días cumplidos: todos en no; un tropiezo no resta los anteriores', () => {
  const logs = { a: { d1: 'no', d2: 'yes', d3: 'no' }, b: { d1: 'no', d2: 'no', d3: 'no' } } as const;
  assert.equal(dayFulfilled({ ...logs }, ['a', 'b'], 'd2'), false);
  assert.equal(dayFulfilled({ ...logs }, ['a', 'b'], 'd4'), null);
  assert.equal(fulfilledDays({ ...logs }, ['a', 'b']), 2);
});

import { MISSIONS } from '../content/missions.ts';

test('30 misiones únicas y varias categorías', () => {
  assert.equal(MISSIONS.length, 30);
  assert.equal(new Set(MISSIONS.map((m) => m.id)).size, 30);
  assert.ok(new Set(MISSIONS.map((m) => m.category)).size >= 6);
});

test('sustituir misiones: determinista, sin repetir las ya cambiadas', () => {
  const day = '2026-12-06';
  const first = pickDailyMissions(day, 's', MISSIONS).map((m) => m.id);
  assert.deepEqual(first, pickDailyMissions(day, 's', MISSIONS).map((m) => m.id));
  const swapped: string[] = [];
  let shown = [...first];
  for (let i = 0; i < 3; i++) {
    swapped.push(shown[0]);
    shown = pickDailyMissions(day, 's', MISSIONS, { exclude: swapped }).map((m) => m.id);
    assert.equal(shown.length, 3);
    assert.ok(swapped.every((id) => !shown.includes(id)));
  }
});

test('textos: plural correcto y fechas cortas', async () => {
  const { remainingDays, plural, shortDay } = await import('./text.ts');
  assert.equal(remainingDays(1), 'Falta 1 día');
  assert.equal(remainingDays(7), 'Faltan 7 días');
  assert.equal(plural(1, 'día', 'días'), '1 día');
  assert.equal(shortDay('2026-11-30'), '30 nov');
});

test('objetivos: cumplimiento por tipo y objetivo vigente por fecha', async () => {
  const { meets, goalAt, withGoal, defaultGoal, amountOn } = await import('./goals.ts');
  assert.equal(meets('abstain', 0, 0), true);
  assert.equal(meets('abstain', 0, 1), false);
  assert.equal(meets('maxMinutes', 30, 30), true);
  assert.equal(meets('maxMinutes', 30, 31), false);
  assert.equal(meets('minMinutes', 45, 44), false);
  assert.equal(meets('maxCount', 2, 2), true);
  const h = withGoal([{ kind: 'maxMinutes', limit: 60, from: '2026-12-01' }], { kind: 'maxMinutes', limit: 30, from: '2026-12-10' });
  assert.equal(goalAt(h, '2026-12-05')?.limit, 60); // el pasado no cambia
  assert.equal(goalAt(h, '2026-12-10')?.limit, 30);
  assert.equal(defaultGoal('social', 'reducir', '2026-12-07').kind, 'maxMinutes');
  assert.equal(defaultGoal('porn', 'dejar', '2026-12-07').kind, 'abstain');
  const logs = { porn: { a: 'no' as const, b: 'yes' as const } };
  assert.equal(amountOn(logs, { porn: { b: 3 } }, {}, 'porn', 'a'), 0);
  assert.equal(amountOn(logs, { porn: { b: 3 } }, {}, 'porn', 'b'), 3);
  assert.equal(amountOn(logs, {}, {}, 'porn', 'c'), undefined);
});

test('migración v2: conserva registros y es idempotente', async () => {
  const { migrateSaved } = await import('./migrate.ts');
  const saved = { activeHabits: ['porn', 'social'], habitStart: { porn: '2026-12-01', social: '2026-12-01' },
    logs: { porn: { '2026-12-02': 'no' } }, xp: [{ id: 'x', amount: 10 }], profile: { goals: { social: 'reducir' as const } } };
  const m = migrateSaved(saved, '2026-12-07');
  assert.deepEqual(m.logs, saved.logs);
  assert.deepEqual(m.xp, saved.xp);
  assert.equal(m.goals.porn[0].kind, 'abstain');
  assert.equal(m.goals.porn[0].from, '2026-12-01'); // igual que antes: el historial no cambia
  assert.equal(m.goals.social[0].kind, 'maxMinutes');
  assert.equal(m.goals.social[0].from, '2026-12-07');
  assert.deepEqual(migrateSaved(m, '2026-12-08'), m);
});

test('rachas del conjunto: sin dato se salta, tropiezo corta, mejor racha', async () => {
  const { combinedStreak, bestStreak } = await import('./streaks.ts');
  const logs = { a: { '2026-12-01': 'no', '2026-12-02': 'no', '2026-12-03': 'yes', '2026-12-05': 'no', '2026-12-06': 'no' } as Record<string, 'yes' | 'no'> };
  assert.equal(combinedStreak(logs, ['a'], '2026-12-07', '2026-12-01'), 2); // el 7 no tiene dato: se salta
  assert.equal(bestStreak(logs, ['a'], '2026-12-07', '2026-12-01'), 2);
  assert.equal(combinedStreak(logs, [], '2026-12-07', '2026-12-01'), 0);
});

test('estadísticas por hábito: solo días con registro y proporciones exactas', async () => {
  const { habitStats, dailyAmounts, barRatio } = await import('./stats.ts');
  const d = {
    logs: { social: { a: 'no', b: 'yes', c: 'no' } as Record<string, 'yes' | 'no'> }, counts: {},
    amounts: { social: { a: 20, b: 45, c: 0 } },
    goals: { social: [{ kind: 'maxMinutes' as const, limit: 30, from: '0000-00-00' }] },
  };
  const st = habitStats('social', ['a', 'b', 'c', 'd'], d);
  assert.deepEqual([st.recorded, st.within, st.outside, st.total, st.average, st.max], [3, 2, 1, 65, 22, 45]);
  assert.deepEqual(dailyAmounts('social', ['a', 'd'], d), [20, undefined]);
  assert.equal(barRatio(0, 45), 0);
  assert.equal(barRatio(45, 45), 1);
  assert.equal(barRatio(0, 0), 0);
});

// ── Primera semana ──
import { capFor, countFor, doneDaysBefore, firstMissionOptions, levelOfMission, weekOneFor, weekReviewDue, WEEK_DAYS } from './firstWeek.ts';
import { missionsFor } from '../state/useTodayMissions.ts';

test('primera semana: 3 opciones del día 0, una por nivel y en su rango, deterministas', () => {
  const a = firstMissionOptions(MISSIONS, EMPTY_PROFILE, 'x');
  assert.deepEqual(a.map((o) => o.level), ['suave', 'medio', 'reto']);
  for (const o of a) assert.equal(levelOfMission(o.mission), o.level);
  assert.equal(new Set(a.map((o) => o.mission.id)).size, 3);
  assert.deepEqual(a.map((o) => o.mission.id), firstMissionOptions(MISSIONS, EMPTY_PROFILE, 'x').map((o) => o.mission.id));
});

test('primera semana: el límite de minutos nunca baja y siempre es menor o igual al de un nivel superior', () => {
  for (const lv of ['suave', 'medio', 'reto'] as const) {
    for (let d = 2; d <= WEEK_DAYS; d++) assert.ok(capFor(lv, d) >= capFor(lv, d - 1));
  }
  for (let d = 1; d <= WEEK_DAYS; d++) assert.ok(capFor('suave', d) <= capFor('medio', d) && capFor('medio', d) <= capFor('reto', d));
  assert.equal(countFor(1), 1);
  assert.ok(countFor(7) <= 3);
});

test('primera semana: avanza solo con días con misión hecha; saltarse un día no endurece nada', () => {
  const done = { '2026-12-01': ['water'], '2026-12-02': [], '2026-12-05': ['stretch'] };
  assert.equal(doneDaysBefore(done, '2026-12-08'), 2);
  assert.equal(weekOneFor('suave', 'water', done, '2026-12-08', false)?.rampDay, 3);
  assert.equal(weekOneFor(null, null, done, '2026-12-08', false), null); // usuarios anteriores: sin cambios
  // hoy no cuenta, así que el resultado es estable durante el día
  assert.equal(doneDaysBefore({ ...done, '2026-12-08': ['x'] }, '2026-12-08'), 2);
});

test('primera semana: día 1 = solo la misión elegida; días 2-7 respetan el límite; determinista', () => {
  const week = { level: 'suave' as const, rampDay: 1, firstId: 'water' };
  assert.deepEqual(missionsFor('2026-12-08', ['social'], EMPTY_PROFILE, [], week).map((m) => m.id), ['water']);
  for (let d = 2; d <= WEEK_DAYS; d++) {
    const w = { ...week, rampDay: d };
    const ms = missionsFor('2026-12-08', ['social'], EMPTY_PROFILE, [], w);
    assert.ok(ms.length > 0 && ms.length <= countFor(d));
    for (const m of ms) assert.ok(m.minutes <= capFor('suave', d), `${m.id} excede el límite del día ${d}`);
    assert.deepEqual(ms.map((m) => m.id), missionsFor('2026-12-08', ['social'], EMPTY_PROFILE, [], w).map((m) => m.id));
    if (d > 1) assert.ok(!ms.some((m) => m.id === 'water'));
  }
  // si se sustituye la misión elegida, no se queda vacío
  assert.ok(missionsFor('2026-12-08', ['social'], EMPTY_PROFILE, ['water'], week).length === 1);
});

test('primera semana: tras 7 días hechos se pregunta una vez; "mismo ritmo" mantiene el límite, "más" sigue creciendo', () => {
  const done: Record<string, string[]> = {};
  for (let i = 1; i <= 7; i++) done[`2026-12-0${i}`] = ['a'];
  assert.equal(weekReviewDue('medio', done, '2026-12-08', false), true);
  assert.equal(weekReviewDue('medio', done, '2026-12-08', true), false);
  assert.equal(weekOneFor('medio', 'a', done, '2026-12-08', false)?.cap, growthCap('medio', 7)); // «un poco más»: crece
  assert.equal(weekOneFor('medio', 'a', done, '2026-12-08', true)?.cap, 15); // «mismo ritmo»: se queda
});

// ── Crecimiento tras la primera semana, reducción por % e ideas del impulso ──
import { growthCap, steadyCap, MAX_CAP } from './firstWeek.ts';
import { defaultGoal, reducedLimit } from './goals.ts';
import { ideasFor } from '../content/ideas.ts';

test('crecimiento: exponencial (35 %/semana), nunca baja y tiene tope', () => {
  for (const lv of ['suave', 'medio', 'reto'] as const) {
    assert.equal(growthCap(lv, 7), steadyCap(lv)); // empieza donde acaba la primera semana
    let prev = 0;
    for (let d = 7; d <= 400; d += 7) { const c = growthCap(lv, d); assert.ok(c >= prev && c <= MAX_CAP); prev = c; }
    assert.equal(growthCap(lv, 4000), MAX_CAP);
  }
  assert.equal(growthCap('suave', 14), Math.round(10 * 1.35));
});

test('reducción por porcentaje: límite = punto de partida × (1 − %), 100 % = dejarlo', () => {
  assert.equal(reducedLimit(10, 50), 5);
  assert.equal(reducedLimit(3, 100), 0);
  assert.deepEqual(defaultGoal('porn', 'reducir', '2026-12-08', { pct: 50, base: 4 }), { kind: 'maxCount', limit: 2, from: '2026-12-08' });
  assert.deepEqual(defaultGoal('social', 'reducir', '2026-12-08', { pct: 50, base: 120 }), { kind: 'maxMinutes', limit: 60, from: '2026-12-08' });
  assert.equal(defaultGoal('social', 'reducir', '2026-12-08', { pct: 100, base: 120 }).kind, 'abstain');
  assert.equal(defaultGoal('latenight', 'reducir', '2026-12-08', { pct: 50, base: 3 }).kind, 'abstain'); // sí/no: sin %
});

test('impulso: siempre 5 ideas fijas, sin repetir', () => {
  for (const need of [undefined, 'descansar', 'entorno', 'nosé']) {
    const a = ideasFor(need, ['x1', 'x2', 'x3']);
    assert.equal(a.length, 5);
    assert.equal(new Set(a).size, 5);
    assert.deepEqual(a, ideasFor(need, ['x1', 'x2', 'x3']));
  }
});

import { missionXp } from './missions.ts';
test('XP por misión: crece con la duración y el esfuerzo; descansar vale menos; con tope', () => {
  const calm = missionXp({ minutes: 5, category: 'descanso' });
  const effort = missionXp({ minutes: 20, category: 'movimiento', intensity: 'activa' });
  assert.ok(effort >= calm * 3, `${effort} vs ${calm}`);
  assert.ok(missionXp({ minutes: 10, category: 'descanso' }) < missionXp({ minutes: 10, category: 'creación' }));
  assert.ok(missionXp({ minutes: 600, category: 'x', effort: 1 }) <= 120);
  for (const m of MISSIONS) assert.equal(m.xp % 5, 0);
});

test('la primera semana: el nivel 2 llega hacia el día 7-9 con las misiones fáciles', () => {
  let xp = 0;
  for (let d = 1; d <= 7; d++) {
    const ms = missionsFor('2026-12-0' + d, ['social'], EMPTY_PROFILE, [], { level: 'suave', rampDay: d, firstId: 'water' });
    xp += ms.reduce((a, m) => a + m.xp, 0);
  }
  assert.ok(xp >= 350 && xp <= 700, `XP de la semana 1: ${xp}`);
});
