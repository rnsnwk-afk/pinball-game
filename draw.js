// Рисование стола. Всё неподвижное готовится один раз, поверх живут лапки, огни и шар.
import { W, H, BALL, MID, tip } from './table.js';
import { random } from './rng.js';
import { sprite, mix, clamp } from './play.js';

const PINK = '#ff3d8b', YELLOW = '#ffd23f', CYAN = '#2ee6d6', WHITE = '#fff', ORANGE = '#ff7a2f';
const path = (c, pts) => { c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p))); };
const round = (c, x, y, r) => { c.beginPath(); c.arc(x, y, r, 0, 7); };
const dome = (c) => { c.beginPath(); c.moveTo(14, 780); c.lineTo(14, 200); c.arc(200, 200, 186, Math.PI, 0); c.lineTo(386, 780); c.closePath(); };

/** Картина на поле: комета летит между планет. */
function field(c) {
  const r = random('комета');
  c.save(); dome(c); c.clip();
  const sky = c.createLinearGradient(0, 0, 0, H);
  [[0, '#5b2be0'], [0.38, '#3a1aa8'], [0.72, '#7a1e9c'], [1, '#d42a78']].forEach(([a, b]) => sky.addColorStop(a, b));
  c.fillStyle = sky; c.fillRect(0, 0, W, H + 30);
  for (let i = 0; i < 90; i++) { c.globalAlpha = 0.25 + r() * 0.6; c.fillStyle = r.pick([WHITE, '#ffe9a8', '#a8f4ff']); round(c, r() * W, r() * H, 0.5 + r() * 1.5); c.fill(); }
  c.globalAlpha = 1;
  // большая планета с кольцом внизу
  c.save(); c.translate(MID, 470); c.rotate(-0.25);
  c.lineWidth = 15; c.strokeStyle = '#ffb3d4'; c.beginPath(); c.ellipse(0, 0, 116, 28, 0, Math.PI, 0); c.stroke();
  const p = c.createLinearGradient(-50, -60, 50, 60); p.addColorStop(0, '#ffcf4a'); p.addColorStop(0.55, ORANGE); p.addColorStop(1, '#b3224f');
  c.fillStyle = p; round(c, 0, 0, 68); c.fill();
  c.save(); round(c, 0, 0, 68); c.clip(); c.globalAlpha = 0.3; c.fillStyle = '#fff3c2'; for (const [y, h] of [[-38, 9], [-14, 6], [8, 13], [38, 7]]) c.fillRect(-80, y, 160, h); c.restore();
  c.strokeStyle = '#ffb3d4'; c.beginPath(); c.ellipse(0, 0, 116, 28, 0, 0, Math.PI); c.stroke();
  c.lineWidth = 3; c.strokeStyle = PINK; c.beginPath(); c.ellipse(0, 0, 116, 28, 0, 0, Math.PI); c.stroke();
  c.restore();
  // комета с хвостом
  c.save(); c.translate(96, 168); c.rotate(-0.62);
  [[20, 250, CYAN, 0.28], [13, 190, '#b9fff6', 0.4], [7, 130, WHITE, 0.6]].forEach(([w, l, col, a]) => { c.globalAlpha = a; c.fillStyle = col; c.beginPath(); c.moveTo(0, -w); c.quadraticCurveTo(l * 0.5, -w * 0.7, l, 0); c.quadraticCurveTo(l * 0.5, w * 0.7, 0, w); c.arc(0, 0, w, Math.PI / 2, -Math.PI / 2); c.fill(); });
  c.restore();
  c.globalAlpha = 0.5;
  for (const [x, y, rad, a, b] of [[314, 268, 17, '#4fe39a', '#118a6b'], [70, 440, 13, '#7fd0ff', '#2a62d9'], [306, 506, 10, YELLOW, '#e0761c']]) { const g = c.createLinearGradient(x - rad, y - rad, x + rad, y + rad); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; round(c, x, y, rad); c.fill(); }
  c.globalAlpha = 1;
  // дорожка пуска
  c.fillStyle = '#12083a'; c.fillRect(354, 236, 32, 560);
  c.restore();
}
function rail(c, pts, w = 9) {
  c.lineJoin = c.lineCap = 'round';
  path(c, pts); c.lineWidth = w + 5; c.strokeStyle = '#150a3d'; c.stroke();
  path(c, pts); c.lineWidth = w; c.strokeStyle = CYAN; c.stroke();
  c.save(); c.translate(-0.8, -1.6); path(c, pts); c.lineWidth = w * 0.3; c.strokeStyle = '#d6fffa'; c.stroke(); c.restore();
}

export function stage(k) {
  const back = sprite(W, H + 20, (c) => {
    field(c);
    const top = []; for (let i = 0; i <= 60; i++) { const t = Math.PI + (Math.PI * i) / 60; top.push([200 + Math.cos(t) * 191, 200 + Math.sin(t) * 191]); }
    rail(c, [[9, 790], ...top, [391, 790]], 9);
    rail(c, [[354, 238], [354, 790]], 5);
    for (const f of [(p) => p, ([x, y]) => [2 * MID - x, y]]) {
      rail(c, [[44, 530], [44, 600], [108, 641]].map(f), 5);
      path(c, [[76, 516], [76, 569], [109, 592]].map(f)); c.closePath(); c.lineJoin = 'round'; c.fillStyle = PINK; c.strokeStyle = '#150a3d'; c.lineWidth = 11; c.stroke(); c.strokeStyle = PINK; c.lineWidth = 6; c.stroke(); c.fill();
      c.fillStyle = YELLOW; const [sx, sy] = f([86, 562]); c.save(); c.translate(sx, sy); c.beginPath(); for (let i = 0; i < 10; i++) { const a = (i * Math.PI) / 5, q = i % 2 ? 3.6 : 8; c.lineTo(Math.sin(a) * q, -Math.cos(a) * q); } c.fill(); c.restore();
    }
    for (const x of [82, 150, 218, 286]) rail(c, [[x, 100], [x, 134]], 6);
    c.font = '700 11px Unbounded, sans-serif'; c.textAlign = 'center'; c.fillStyle = '#ffffffc8';
    c.save(); c.translate(29, 560); c.rotate(-Math.PI / 2); c.fillText('ОЙ', 0, 4); c.restore();
    c.save(); c.translate(339, 560); c.rotate(Math.PI / 2); c.fillText('ОЙ', 0, 4); c.restore();
  }, k);
  const glow = (color, r) => sprite(r * 2, r * 2, (c) => { const g = c.createRadialGradient(r, r, 0, r, r, r); g.addColorStop(0, color); g.addColorStop(1, `${color}00`); c.fillStyle = g; c.fillRect(0, 0, r * 2, r * 2); }, 1);
  const light = { pink: glow('#ff3d8b', 60), yellow: glow('#ffd23f', 60), cyan: glow('#2ee6d6', 60), white: glow('#ffffff', 60) };

  function lamp(c, x, y, r, on, color) {
    if (on) { c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.75; c.drawImage(light[color], x - r * 3, y - r * 3, r * 6, r * 6); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; }
    round(c, x, y, r); c.fillStyle = on ? { pink: '#ff86b8', yellow: '#fff0a0', cyan: '#b9fff6' }[color] : '#2a1470'; c.fill(); c.lineWidth = 2.5; c.strokeStyle = { pink: PINK, yellow: YELLOW, cyan: CYAN }[color]; c.stroke();
  }

  /** Один кадр. now — время для мигания. */
  return function draw(c, g, now, fx) {
    const { t } = g;
    c.drawImage(back, 0, 0, W, H + 20);
    const blink = Math.sin(now * 7) > 0, want = fx.mission.on;
    t.lanes.forEach((l) => lamp(c, l.x, 118, 9, l.on || (want === 'lane' && blink), 'yellow'));
    // стрелки задания в середине
    for (let i = 0; i < fx.mission.need && fx.mission.need < 6; i++) lamp(c, MID + (i - (fx.mission.need - 1) / 2) * 24, 580, 7, i < g.done || (i === g.done && blink), 'cyan');
    if (fx.mission.need > 5) { c.fillStyle = '#2a1470'; c.beginPath(); c.roundRect(MID - 52, 574, 104, 12, 6); c.fill(); c.fillStyle = CYAN; c.beginPath(); c.roundRect(MID - 52, 574, Math.max(12, (104 * g.done) / fx.mission.need), 12, 6); c.fill(); }
    // портал
    const h = t.hole, hot = want === 'hole' || h.ball;
    if (hot) { c.globalCompositeOperation = 'lighter'; c.drawImage(light.cyan, h.x - 48, h.y - 48, 96, 96); c.globalCompositeOperation = 'source-over'; }
    for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(h.x, h.y, 21 - i * 4, now * (hot ? 5 : 1.4) * (i % 2 ? -1 : 1) + i, now * (hot ? 5 : 1.4) * (i % 2 ? -1 : 1) + i + 4.4); c.lineWidth = 3; c.lineCap = 'round'; c.strokeStyle = [CYAN, PINK, YELLOW, WHITE][i]; c.stroke(); }
    round(c, h.x, h.y, 8); c.fillStyle = '#080320'; c.fill();
    // мишени
    for (const q of t.targets) {
      const x = q.a[0], y = q.a[1], up = want === (q.right ? 'right' : 'left') && blink;
      c.beginPath(); c.roundRect(x - 5, y, 10, 28, 4);
      if (q.down) { c.globalAlpha = 0.35; c.fillStyle = '#150a3d'; c.fill(); c.globalAlpha = 1; continue; }
      c.fillStyle = up ? '#fff7cc' : YELLOW; c.fill(); c.lineWidth = 3; c.strokeStyle = '#150a3d'; c.stroke();
      c.fillStyle = PINK; round(c, x, y + 14, 3.2); c.fill();
      lamp(c, x + (q.right ? -22 : 22), y + 14, 4.5, up, 'pink');
    }
    // вертушка
    const s = t.spinner, sh = Math.abs(Math.cos(s.turn)) * 15 + 1.5;
    c.fillStyle = Math.cos(s.turn) > 0 ? YELLOW : ORANGE; c.strokeStyle = '#150a3d'; c.lineWidth = 2.5; c.beginPath(); c.roundRect(s.x - 19, s.y - sh / 2, 40, sh, 2); c.fill(); c.stroke();
    // калитка
    c.lineWidth = 3; c.strokeStyle = '#ffffff90'; path(c, [[357, 234], [383, 184]]); c.stroke();
    // отбойники
    for (const w of t.slings) { const a = g.time - (w.hit ?? -9); if (a < 0.16) { const d = w.id ? -1 : 1, q = Math.sin((a / 0.16) * Math.PI) * 9; c.lineWidth = 6; c.lineCap = 'round'; c.strokeStyle = '#fff7cc'; c.beginPath(); c.moveTo(...w.a); c.quadraticCurveTo((w.a[0] + w.b[0]) / 2 + d * q, (w.a[1] + w.b[1]) / 2 - q, ...w.b); c.stroke(); } }
    // лапки
    for (const f of t.flips) {
      const [x, y] = tip(f), a = Math.atan2(y - f.y, x - f.x), body = (grow, color) => { c.fillStyle = color; c.beginPath(); c.arc(f.x, f.y, 9 + grow, a + Math.PI / 2, a - Math.PI / 2); c.arc(x, y, 5.5 + grow, a - Math.PI / 2, a + Math.PI / 2); c.closePath(); c.fill(); };
      c.save(); c.translate(0, 5); c.globalAlpha = 0.35; body(1, '#000'); c.restore();
      body(3, '#150a3d'); body(0, YELLOW);
      c.lineCap = 'round'; c.lineWidth = 3; c.strokeStyle = '#fff7cc'; path(c, [[f.x + (x - f.x) * 0.15, f.y + (y - f.y) * 0.15 - 3], [f.x + (x - f.x) * 0.85, f.y + (y - f.y) * 0.85 - 2]]); c.stroke();
      round(c, f.x, f.y, 4); c.fillStyle = PINK; c.fill();
    }
    // пружина
    const py = 712 + g.power * 34; c.strokeStyle = '#c9c4ff'; c.lineWidth = 3; c.beginPath(); for (let i = 0; i <= 8; i++) c.lineTo(370 + (i % 2 ? 9 : -9), mix(py + 4, 772, i / 8)); c.stroke();
    c.fillStyle = PINK; c.beginPath(); c.roundRect(359, py - 3, 22, 8, 3); c.fill();
    if (g.power) { c.fillStyle = '#2a1470'; c.fillRect(362, 560, 16, 120); const q = 120 * g.power; c.fillStyle = g.power > 0.85 ? PINK : g.power > 0.5 ? YELLOW : CYAN; c.fillRect(362, 680 - q, 16, q); }
    // шары
    for (const b of g.balls) {
      const y = b.x > 354 && b.y > 690 ? b.y + g.power * 34 : b.y, v = Math.hypot(b.vx, b.vy);
      (b.trail ||= []).push([b.x, y]); if (b.trail.length > 10) b.trail.shift();
      if (v > 200) b.trail.forEach(([x, q], i) => { c.globalAlpha = i * 0.045 * clamp(v / 800, 0, 1); c.fillStyle = CYAN; round(c, x, q, BALL * (0.3 + i * 0.07)); c.fill(); });
      c.globalAlpha = 0.35; c.fillStyle = '#000'; round(c, b.x + 4, y + 6, BALL); c.fill(); c.globalAlpha = 1;
      const q = c.createRadialGradient(b.x - 3, y - 4, 1, b.x, y, BALL + 1); q.addColorStop(0, '#fff'); q.addColorStop(0.45, '#d5d9ee'); q.addColorStop(0.8, '#7a7fa8'); q.addColorStop(1, '#c9b6ff');
      round(c, b.x, y, BALL); c.fillStyle = q; c.fill();
    }
    // грибы поверх шара: у них есть высота
    t.bumpers.forEach((b, i) => {
      const a = clamp(1 - (g.time - b.hit) / 0.22, 0, 1), s = 1 + a * 0.16, color = [PINK, CYAN, YELLOW][i];
      if (a || (want === 'bumper' && blink)) { c.globalCompositeOperation = 'lighter'; c.globalAlpha = Math.max(a, 0.5); c.drawImage(light[['pink', 'cyan', 'yellow'][i]], b.x - 70, b.y - 70, 140, 140); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; }
      round(c, b.x + 3, b.y + 6, b.r); c.fillStyle = '#0006'; c.fill();
      round(c, b.x, b.y, b.r); c.fillStyle = '#150a3d'; c.fill();
      round(c, b.x, b.y - 2, (b.r - 3) * s); c.fillStyle = WHITE; c.fill();
      round(c, b.x, b.y - 2, (b.r - 7) * s); c.fillStyle = a ? '#fff' : color; c.fill();
      c.save(); c.translate(b.x, b.y - 2); c.scale(s, s); c.fillStyle = a ? color : '#fff'; c.beginPath(); for (let j = 0; j < 10; j++) { const q = (j * Math.PI) / 5 + now * 0.4, m = j % 2 ? 4.6 : 10; c.lineTo(Math.sin(q) * m, -Math.cos(q) * m); } c.fill(); c.restore();
      c.globalAlpha = 0.6; c.fillStyle = '#fff'; c.beginPath(); c.ellipse(b.x - 9, b.y - 13, 5, 2.6, -0.6, 0, 7); c.fill(); c.globalAlpha = 1;
    });
  };
}

