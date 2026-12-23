import test from 'node:test';
import assert from 'node:assert/strict';
import { game, tip, BALL, MISSIONS } from '../table.js';

const dice = (seed) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
/** Простой игрок: бьёт лапкой, когда шар над ней. */
function play(seed, seconds, watch = () => {}) {
  const g = game(dice(seed));
  for (let t = 0; t < seconds && !g.over; t += 1 / 480) {
    if (g.waiting()) { g.charge = true; if (g.power > 0.72 + (seed % 5) * 0.05) g.launch(); }
    g.t.flips.forEach((f, i) => { const near = g.balls.some((b) => b.x < 354 && b.y > 618 && b.y < 672 && (b.x - f.x) * f.dir > 22 && (b.x - f.x) * f.dir < 66 && b.vy > -40); g.flip(i, near); });
    g.step(1 / 480);
    watch(g);
    g.events.length = 0;
  }
  return g;
}
test('шар не вылетает со стола и не проходит сквозь стены', () => {
  for (let s = 1; s < 9; s++) play(s, 40, (g) => { for (const b of g.balls) assert.ok(b.x > 8 && b.x < 392 && b.y > 5 && Number.isFinite(b.vx), `зерно ${s}: ${b.x} ${b.y}`); });
});
test('пуск выводит шар на поле', () => {
  for (const power of [0.6, 1]) { const g = game(dice(3)); g.power = power; g.launch(); let out = false; for (let i = 0; i < 480 * 4; i++) { g.step(1 / 480); if (g.balls[0].x < 340) out = true; } assert.ok(out, `сила ${power}`); }
});
test('слабый пуск возвращает шар на пружину', () => { const g = game(dice(3)); g.launch(); for (let i = 0; i < 480 * 5; i++) g.step(1 / 480); assert.ok(g.waiting()); assert.equal(g.left, 3); });
test('партия кончается после трёх шаров, очки набираются', () => {
  const list = Array.from({ length: 6 }, (_, i) => play(i + 1, 400));
  assert.ok(list.filter((g) => g.over).length >= 4, 'партии заканчиваются');
  assert.ok(list.every((g) => g.score > 1500), list.map((g) => g.score).join());
});
test('лапка подбрасывает шар высоко', () => {
  const g = game(dice(1)); const f = g.t.flips[0]; g.balls = [{ x: f.x + 40, y: 640, vx: 0, vy: 0, still: 0 }];
  for (let i = 0; i < 60; i++) g.step(1 / 480);
  g.flip(0, true); let top = 999;
  for (let i = 0; i < 480; i++) { g.step(1 / 480); top = Math.min(top, g.balls[0]?.y ?? top); }
  assert.ok(top < 420, `поднялся до ${top}`);
  assert.ok(tip(f)[1] < f.y);
});
test('задания идут по порядку, портал даёт три шара', () => {
  const g = game(dice(2)); g.balls = [{ x: 60, y: 362, vx: -300, vy: 0, still: 0 }];
  g.step(1 / 480); for (let i = 0; i < 90; i++) g.step(1 / 480);
  assert.equal(g.done, 1); assert.ok(g.t.targets.some((q) => q.down));
  g.mission = MISSIONS.length - 1; g.done = 0; g.balls = [{ x: 300, y: 334, vx: 0, vy: 0, still: 0 }]; g.step(1 / 480);
  assert.equal(g.balls.length, 3); assert.equal(g.times, 2); assert.equal(g.mission, 0);
});
test('шар нигде не залипает надолго', () => {
  for (let s = 20; s < 26; s++) { let at = [0, 0], since = 0; play(s, 60, (g) => { const b = g.balls[0]; if (!b || g.waiting() || g.t.hole.ball) { since = g.time; return; } if (Math.hypot(b.x - at[0], b.y - at[1]) > BALL * 2) { at = [b.x, b.y]; since = g.time; } assert.ok(g.time - since < 6, `зерно ${s}: стоит в ${at.map(Math.round)}`); }); }
});
