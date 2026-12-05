import { test } from 'node:test';
import assert from 'node:assert/strict';
import { levelForXp, xpForLevel, nucleoStateIndex, totalXp, levelProgress } from './progress.ts';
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

test('NÚCLEO: 8 estados por umbral', () => {
  assert.equal(nucleoStateIndex(0), 0);
  assert.equal(nucleoStateIndex(999), 0);
  assert.equal(nucleoStateIndex(1000), 1);
  assert.equal(nucleoStateIndex(42000), 7);
  assert.equal(nucleoStateIndex(1e9), 7);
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
