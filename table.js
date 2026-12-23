// Стол и физика шарика. Размер стола 400×760, всё в его единицах, время в секундах.
export const W = 400, H = 760, BALL = 9, G = 640, MID = 184;
const flip = (p) => [2 * MID - p[0], p[1]];
const seg = (a, b, o = {}) => ({ a, b, bounce: 0.42, ...o });

export function build() {
  const walls = [], top = [];
  for (let i = 0; i <= 44; i++) { const t = Math.PI + (Math.PI * i) / 44; top.push([200 + Math.cos(t) * 186, 200 + Math.sin(t) * 186]); }
  const line = (pts, o) => { for (let i = 1; i < pts.length; i++) walls.push(seg(pts[i - 1], pts[i], o)); };
  line(top); // купол
  line([[14, 200], [14, 760]]);
  line([[386, 200], [386, 760]]);
  line([[354, 236], [354, 760]]); // стенка дорожки пуска
  walls.push(seg([354, 236], [386, 178], { only: [-0.876, -0.483], bounce: 0.3 })); // калитка: выпускает, но не пускает обратно
  for (const f of [(p) => p, flip]) {
    line([f([44, 530]), f([44, 600]), f([108, 640])], { bounce: 0.3 });
    line([f([74, 512]), f([74, 570])]);
    line([f([74, 570]), f([112, 596])]);
  }
  for (const x of [82, 150, 218, 286]) walls.push(seg([x, 100], [x, 134], { fat: 4 }));
  return {
    walls,
    slings: [seg([74, 512], [112, 596], { kick: 430, id: 0 }), seg(flip([74, 512]), flip([112, 596]), { kick: 430, id: 1 })],
    bumpers: [{ x: 122, y: 222, r: 25 }, { x: 246, y: 222, r: 25 }, { x: MID, y: 306, r: 25 }].map((b) => ({ ...b, hit: -9 })),
    lanes: [116, 184, 252].map((x) => ({ x, y: 118, on: false })),
    targets: [0, 1, 2].map((i) => ({ a: [24, 348 + i * 34], b: [24, 376 + i * 34], down: false, hit: -9 })).concat([0, 1, 2].map((i) => ({ a: [344, 392 + i * 34], b: [344, 420 + i * 34], down: false, right: true, hit: -9 }))),
    hole: { x: 300, y: 334, r: 13, ball: null, wait: 0 },
    spinner: { x: 38, y: 262, turn: 0, speed: 0 },
    flips: [{ x: 114, y: 644, dir: 1, a: 0.5, v: 0, up: false }, { x: 254, y: 644, dir: -1, a: 0.5, v: 0, up: false }],
  };
}
export const LONG = 60;
/** Конец лапки. a — угол вниз от горизонтали. */
export const tip = (f) => [f.x + Math.cos(f.a) * LONG * f.dir, f.y + Math.sin(f.a) * LONG];

export const MISSIONS = [
  { text: 'Выбейте три мишени слева', need: 3, on: 'left', prize: 5000 },
  { text: 'Прокатите шар через три огня наверху', need: 3, on: 'lane', prize: 6000 },
  { text: 'Двадцать ударов о грибы', need: 20, on: 'bumper', prize: 8000 },
  { text: 'Выбейте мишени справа', need: 3, on: 'right', prize: 8000 },
  { text: 'Загоните шар в портал', need: 1, on: 'hole', prize: 10000, multi: true },
];

export function game(random = Math.random) {
  const t = build();
  const g = { t, balls: [], score: 0, left: 3, time: 0, times: 1, save: 0, mission: 0, done: 0, rounds: 0, power: 0, charge: false, over: false, events: [], best: 0, lit: false };
  const say = (type, d) => g.events.push({ type, ...d });
  const add = (n) => { g.score += n * g.times; };
  const put = (x, y, vx = 0, vy = 0) => { const b = { x, y, vx, vy, still: 0, trail: [] }; g.balls.push(b); return b; };
  g.serve = () => { put(370, 700); g.save = 12; g.ready = true; say('serve'); };
  g.waiting = () => g.balls.find((b) => b.x > 354 && b.y > 600 && Math.abs(b.vy) < 30);
  g.launch = () => { const b = g.waiting(); g.charge = false; if (!b) { g.power = 0; return; } b.vy = -(640 + g.power * 660); b.vx = 0; g.power = 0; say('launch'); };
  g.flip = (i, up) => { const f = t.flips[i]; if (f.up !== up) { f.up = up; if (up) { say('flip', { i }); t.lanes.push(t.lanes.shift()); const on = t.lanes.map((l) => l.on); t.lanes.sort((a, b) => a.x - b.x).forEach((l, k) => { l.on = on[k]; }); } } };

  function goal(kind) {
    const m = MISSIONS[g.mission];
    if (m.on !== kind) return;
    if (++g.done < m.need) { say('step'); return; }
    add(m.prize);
    g.done = 0;
    say('mission', { text: m.text, prize: m.prize * g.times });
    if (m.multi) { g.save = 15; for (const x of [130, 240]) put(x, 160, (random() - 0.5) * 200, 60); say('multi'); }
    if (++g.mission === MISSIONS.length) { g.mission = 0; g.rounds++; g.times = Math.min(5, g.times + 1); say('times'); }
  }

  /** Отбивает шар от отрезка. Возвращает силу удара или 0. */
  function hit(b, s, fat = s.fat || 0) {
    const dx = s.b[0] - s.a[0], dy = s.b[1] - s.a[1], k = Math.max(0, Math.min(1, ((b.x - s.a[0]) * dx + (b.y - s.a[1]) * dy) / (dx * dx + dy * dy)));
    let nx = b.x - s.a[0] - dx * k, ny = b.y - s.a[1] - dy * k, d = Math.hypot(nx, ny) || 0.001;
    const r = BALL + fat;
    if (d >= r) return 0;
    nx /= d; ny /= d;
    if (s.only && (b.vx * s.only[0] + b.vy * s.only[1] > 0 || nx * s.only[0] + ny * s.only[1] < 0)) return 0;
    b.x += nx * (r - d); b.y += ny * (r - d);
    const v = b.vx * nx + b.vy * ny;
    if (v >= 0) return 0;
    b.vx -= (1 + s.bounce) * v * nx; b.vy -= (1 + s.bounce) * v * ny;
    if (s.kick && -v > 40) { b.vx += nx * s.kick; b.vy += ny * s.kick; }
    return -v;
  }
  function paddle(b, f) {
    const [ex, ey] = tip(f), dx = ex - f.x, dy = ey - f.y, k = Math.max(0, Math.min(1, ((b.x - f.x) * dx + (b.y - f.y) * dy) / (LONG * LONG)));
    let nx = b.x - f.x - dx * k, ny = b.y - f.y - dy * k;
    const d = Math.hypot(nx, ny) || 0.001, r = BALL + 9 - 3.5 * k;
    if (d >= r) return;
    nx /= d; ny /= d;
    b.x += nx * (r - d); b.y += ny * (r - d);
    // скорость самой лапки в точке касания
    const w = f.v * f.dir, cx = b.x - nx * BALL - f.x, cy = b.y - ny * BALL - f.y, sx = -w * cy, sy = w * cx, v = (b.vx - sx) * nx + (b.vy - sy) * ny;
    if (v < 0) { const e = f.v ? 0.55 : 0.28; b.vx -= (1 + e) * v * nx; b.vy -= (1 + e) * v * ny; }
  }

  function move(b, dt) {
    b.vy += G * dt;
    const v = Math.hypot(b.vx, b.vy), cap = v > 1350 ? 1350 / v : 1 - 0.06 * dt;
    b.vx *= cap; b.vy *= cap;
    b.x += b.vx * dt; b.y += b.vy * dt;
    for (const s of t.walls) { const p = hit(b, s); if (p > 160) say('wall', { x: b.x, y: b.y, p }); }
    for (const s of t.slings) if (hit(b, s) > 40) { add(50); s.hit = g.time; say('sling', { x: b.x, y: b.y, id: s.id }); }
    for (const p of t.bumpers) {
      const dx = b.x - p.x, dy = b.y - p.y, d = Math.hypot(dx, dy) || 0.001;
      if (d >= p.r + BALL) continue;
      const nx = dx / d, ny = dy / d, along = b.vx * nx + b.vy * ny;
      b.x = p.x + nx * (p.r + BALL); b.y = p.y + ny * (p.r + BALL);
      if (along < 0) { b.vx -= 1.7 * along * nx; b.vy -= 1.7 * along * ny; }
      b.vx += nx * 230 + (random() - 0.5) * 30; b.vy += ny * 230;
      if (g.time - p.hit > 0.05) { p.hit = g.time; add(100); say('bumper', { x: p.x, y: p.y }); goal('bumper'); }
    }
    for (const q of t.targets) if (!q.down && hit(b, { a: q.a, b: q.b, bounce: 0.6 }, 4) > 30) {
      q.down = true; q.hit = g.time; add(500); say('target', { x: b.x, y: b.y }); goal(q.right ? 'right' : 'left');
      const bank = t.targets.filter((o) => o.right === q.right);
      if (bank.every((o) => o.down)) { add(2000); bank.forEach((o) => { o.back = g.time + 1.2; }); say('bank', { x: b.x, y: b.y }); }
    }
    for (const l of t.lanes) { const near = Math.abs(b.x - l.x) < 24 && Math.abs(b.y - l.y) < 12; if (near && l.ball !== b) { l.ball = b; add(200); if (!l.on) { l.on = true; say('lane', { x: l.x, y: l.y }); goal('lane'); if (t.lanes.every((o) => o.on)) { add(3000); t.lanes.forEach((o) => { o.on = false; }); say('lanes'); } } } else if (!near && l.ball === b) l.ball = null; }
    if (Math.abs(b.x - t.spinner.x) < 24 && Math.abs(b.y - t.spinner.y) < 5 && Math.abs(b.vy) > 60) t.spinner.speed = b.vy / 22;
    const h = t.hole;
    if (!h.ball && g.time > h.wait && Math.hypot(b.x - h.x, b.y - h.y) < h.r && Math.hypot(b.vx, b.vy) < 760) { h.ball = b; h.until = g.time + 1.1; b.vx = b.vy = 0; add(1500); say('hole', { x: h.x, y: h.y }); goal('hole'); }
    for (const f of t.flips) paddle(b, f);
    if (b.x > 354 && b.y > 700) { b.y = 700; if (b.vy > 0) b.vy = b.vy > 60 ? -b.vy * 0.2 : 0; b.vx = 0; b.x = 370; }
    // шар застрял — легонько толкнуть
    b.still = Math.hypot(b.vx, b.vy) < 14 && !(b.x > 354) ? b.still + dt : 0;
    if (b.still > 1.6) { b.vx = (random() - 0.5) * 260; b.vy = -260; b.still = 0; }
  }

  g.step = (dt) => {
    if (g.over) return;
    g.time += dt;
    if (g.charge && g.waiting()) g.power = Math.min(1, g.power + dt * 0.95);
    for (const f of t.flips) { const to = f.up ? -0.52 : 0.5, was = f.a, sp = f.up ? 19 : 11; f.a = f.up ? Math.max(to, f.a - sp * dt) : Math.min(to, f.a + sp * dt); f.v = (f.a - was) / dt; }
    for (const q of t.targets) if (q.back && g.time > q.back) { q.down = false; q.back = 0; }
    const sp = t.spinner, before = Math.floor(sp.turn / Math.PI);
    sp.turn += sp.speed * dt * 6; sp.speed *= Math.exp(-1.5 * dt);
    if (Math.floor(sp.turn / Math.PI) !== before && Math.abs(sp.speed) > 0.3) { add(40); say('spin'); }
    const h = t.hole;
    for (const b of g.balls) {
      if (b === h.ball) { b.x += (h.x - b.x) * 0.1; b.y += (h.y - b.y) * 0.1; if (g.time > h.until) { h.ball = null; h.wait = g.time + 1.5; b.vx = -260 - random() * 90; b.vy = 190; say('out', { x: h.x, y: h.y }); } } else move(b, dt);
    }
    for (let i = 0; i < g.balls.length; i++) for (let j = i + 1; j < g.balls.length; j++) {
      const a = g.balls[i], b = g.balls[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 0.001;
      if (d < BALL * 2) { const nx = dx / d, ny = dy / d, p = (BALL * 2 - d) / 2, v = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny; a.x -= nx * p; a.y -= ny * p; b.x += nx * p; b.y += ny * p; if (v < 0) { a.vx += v * nx; a.vy += v * ny; b.vx -= v * nx; b.vy -= v * ny; } }
    }
    if (!g.waiting()) g.save -= dt;
    const lost = g.balls.filter((b) => b.y > H + 20);
    if (!lost.length) return;
    g.balls = g.balls.filter((b) => b.y <= H + 20);
    if (g.balls.length) return;
    if (g.save > 0) { say('saved'); const keep = g.save; g.serve(); g.save = keep; return; }
    say('drain');
    if (--g.left) g.serve(); else { g.over = true; say('over'); }
  };
  g.serve();
  return g;
}
