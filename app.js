import { $ } from './kit.js';
import { game, W, H, MISSIONS } from './table.js';
import { stage } from './draw.js';
import { surface, loop, sparks, screen, clear, covered, saves, keys, away, buzz } from './play.js';
import { hud } from './hud.js';
import { tone, noise, chord } from './sound.js';

const canvas = $('canvas'), s = surface(canvas), fx = sparks(320), save = saves('pinball', { best: 0, games: 0 });
let g = game(), draw = null, view = { k: 1, x: 0, y: 0 }, shown = 0, shake = 0, live = false, texts = [], demo = true;

function layout() {
  const top = s.w > 760 ? 14 : 104, k = Math.min((s.w - 4) / W, (s.h - top - 4) / (H - 26));
  view = { k, x: (s.w - W * k) / 2, y: s.h - (H - 26) * k };
  if (s.w <= 760) view.y = Math.min(view.y, top + (s.h - top - (H - 26) * k) / 2 + 10);
  draw = stage(Math.min(3, k * s.k));
}
const text = (value, x, y, color = '#fff') => { texts.push({ value, x, y, color, age: 0 }); if (texts.length > 14) texts.shift(); };
let line = '';
function say(t, long = 2.4) { line = t; say.till = performance.now() + long * 1000; }
function board() {
  shown += (g.score - shown) * 0.18;
  if (g.score - shown < 5) shown = g.score;
  $('.score').textContent = Math.round(shown).toLocaleString('ru-RU');
  const m = MISSIONS[g.mission], news = performance.now() < (say.till || 0) ? line : g.waiting() && live ? 'Держите и отпустите, чтобы пустить шар' : `${m.text}${m.need > 1 ? `: ${g.done} из ${m.need}` : ''}`;
  if ($('.task').textContent !== news) $('.task').textContent = news;
  const balls = '●'.repeat(Math.max(0, g.left)) + '○'.repeat(3 - Math.max(0, g.left));
  if ($('.balls').textContent !== balls) $('.balls').textContent = balls;
  $('.times').textContent = `×${g.times}`;
}

const DO = {
  flip: () => { noise(0.05, 1400, 500, { loud: 0.35 }); tone(120, 80, 0.05, { type: 'square', loud: 0.08 }); },
  launch: () => { noise(0.35, 400, 3000, { loud: 0.4 }); tone(180, 900, 0.35, { type: 'triangle', loud: 0.25 }); buzz(20); },
  wall: (e) => noise(0.03, 2600, 900, { loud: Math.min(0.25, e.p / 2600) }),
  sling: (e) => { tone(520, 260, 0.1, { type: 'square', loud: 0.14 }); fx.burst(e.x, e.y, 8, ['#fff7cc', '#ff3d8b'], { speed: 190 }); buzz(8); },
  bumper: (e) => { const n = [523, 659, 784, 988][Math.floor(Math.random() * 4)]; tone(n, n * 1.5, 0.14, { type: 'triangle', loud: 0.35 }); noise(0.04, 1800, 600, { loud: 0.4 }); fx.burst(e.x, e.y, 12, ['#fff', '#ffd23f', '#2ee6d6'], { speed: 260, size: 4 }); fx.add({ x: e.x, y: e.y, shape: 'ring', size: 16, life: 0.3, color: '#fff' }); text(`+${100 * g.times}`, e.x, e.y - 30, '#ffd23f'); shake = 0.35; buzz(8); },
  target: (e) => { tone(700, 350, 0.16, { type: 'square', loud: 0.16 }); fx.burst(e.x, e.y, 14, ['#ffd23f', '#ff3d8b'], { shape: 'chip', speed: 240, g: 400, size: 6 }); text(`+${500 * g.times}`, e.x + (e.x < 200 ? 34 : -34), e.y); },
  bank: () => { chord([523, 659, 784, 1047], 0.06, 0.25, { type: 'triangle', loud: 0.25 }); say('Все мишени выбиты'); },
  lane: () => chord([880, 1175], 0.05, 0.14, { loud: 0.25 }),
  lanes: () => { chord([659, 784, 988, 1319], 0.07, 0.3, { type: 'triangle', loud: 0.25 }); say('Три огня горят: +3000'); },
  spin: () => tone(900, 700, 0.03, { type: 'square', loud: 0.07 }),
  hole: (e) => { chord([200, 300, 450, 675, 1012], 0.09, 0.3, { type: 'sawtooth', loud: 0.1 }); fx.burst(e.x, e.y, 30, ['#2ee6d6', '#fff', '#ff3d8b'], { speed: 230, life: 0.9 }); say('Портал!'); },
  out: () => { noise(0.3, 600, 3500, { loud: 0.4 }); shake = 0.6; },
  mission: (e) => { chord([523, 659, 784, 1047, 1319], 0.08, 0.4, { type: 'triangle', loud: 0.3 }); say(`Задание выполнено: +${e.prize.toLocaleString('ru-RU')}`, 3); for (let i = 0; i < 4; i++) fx.burst(60 + Math.random() * 250, 200 + Math.random() * 300, 20, ['#ffd23f', '#ff3d8b', '#2ee6d6', '#fff'], { shape: 'chip', g: 300, speed: 280, size: 7, life: 1.2 }); buzz(60); },
  multi: () => say('Три шара сразу!', 3),
  saved: () => { say('Шар возвращается'); chord([392, 523], 0.1, 0.2, { type: 'triangle' }); },
  drain: () => { chord([392, 330, 262, 196], 0.12, 0.3, { type: 'triangle', loud: 0.25 }); shake = 0.8; buzz(50); if (g.left > 1) say('Следующий шар'); },
  over: () => { if (live) setTimeout(finish, 700); },
};

const auto = { t: 0 };
/** На заставке играет сам стол. */
function self() {
  if (g.over) { g = game(); shown = 0; }
  if (g.waiting()) { g.charge = true; if (g.power > 0.8) g.launch(); }
  g.t.flips.forEach((f, i) => g.flip(i, g.balls.some((b) => b.x < 354 && b.y > 618 && b.y < 672 && (b.x - f.x) * f.dir > 22 && (b.x - f.x) * f.dir < 66 && b.vy > -40)));
}
const run = loop({
  step: 1 / 480,
  update(dt) {
    if (demo && (auto.t = (auto.t + 1) % 2) === 0) self();
    g.step(dt);
    if (g.events.length) { for (const e of g.events) if (!demo || ['bumper', 'target', 'sling'].includes(e.type)) DO[e.type]?.(e); g.events.length = 0; }
  },
  draw(dt, now) {
    if (s.begin() || !draw) { layout(); s.begin(); }
    const c = s.ctx;
    c.fillStyle = '#ff5a9e'; c.fillRect(0, 0, s.w, s.h);
    rays(c, now);
    fx.step(run.on ? dt : 0);
    shake *= Math.exp(-dt * 9);
    c.save();
    c.translate(view.x + (Math.random() - 0.5) * shake * 9, view.y + (Math.random() - 0.5) * shake * 9);
    c.scale(view.k, view.k);
    draw(c, g, now, { mission: MISSIONS[g.mission] });
    fx.draw(c);
    c.textAlign = 'center'; c.font = '800 15px Unbounded, sans-serif'; c.lineJoin = 'round';
    for (const t of texts) { t.age += dt; c.globalAlpha = Math.max(0, 1 - t.age * 1.3); c.lineWidth = 5; c.strokeStyle = '#150a3d'; c.strokeText(t.value, t.x, t.y - t.age * 40); c.fillStyle = t.color; c.fillText(t.value, t.x, t.y - t.age * 40); }
    texts = texts.filter((t) => t.age < 0.75);
    c.restore();
    board();
  },
}).run();
function rays(c, now) {
  const x = s.w / 2, y = view.y + 200 * view.k, r = Math.hypot(s.w, s.h);
  c.fillStyle = '#ff74ae';
  for (let i = 0; i < 12; i++) { const a = now * 0.05 + (i * Math.PI) / 6; c.beginPath(); c.moveTo(x, y); c.arc(x, y, r, a, a + Math.PI / 12); c.fill(); }
}

// ---- управление ----
const touches = new Map();
const side = (i, up) => { if (live && run.on) g.flip(i, up); };
canvas.addEventListener('pointerdown', (e) => {
  if (!live || !run.on) return;
  e.preventDefault();
  if (g.waiting()) { g.charge = true; touches.set(e.pointerId, 'shot'); return; }
  const i = e.clientX < s.w / 2 ? 0 : 1;
  touches.set(e.pointerId, i);
  side(i, true);
});
const up = (e) => { const i = touches.get(e.pointerId); if (i === undefined) return; touches.delete(e.pointerId); if (i === 'shot') g.launch(); else if (![...touches.values()].includes(i)) g.flip(i, false); };
addEventListener('pointerup', up);
addEventListener('pointercancel', up);
canvas.addEventListener('contextmenu', (e) => e.preventDefault());
keys({ ArrowLeft: 'l', KeyZ: 'l', KeyA: 'l', ShiftLeft: 'l', ArrowRight: 'r', KeyM: 'r', KeyD: 'r', ShiftRight: 'r', Slash: 'r', Space: 's', ArrowDown: 's', Enter: 's', Escape: 'p', KeyP: 'p' }, {
  press(k) { if (k === 'p') return live && (run.on ? pause() : resume()); if (!live || !run.on) return; if (k === 's') { if (g.waiting()) g.charge = true; } else side(k === 'l' ? 0 : 1, true); },
  release(k) { if (k === 's') { if (g.charge) g.launch(); } else if (k !== 'p') g.flip(k === 'l' ? 0 : 1, false); },
});

// ---- экраны ----
function begin() { g = game(); demo = false; live = true; shown = 0; fx.list.length = 0; texts = []; say.till = 0; touches.clear(); clear(); run.on = true; document.body.dataset.live = 1; chord([392, 523, 659], 0.08, 0.25, { type: 'triangle' }); }
function pause() { if (!live || g.over || covered()) return; run.on = false; screen('pause', { title: 'Пауза', actions: [{ label: 'Продолжить', main: true, icon: 'play', run: resume }, { label: 'Начать заново', run: begin }, { label: 'В меню', run: menu }] }); }
function resume() { clear(); run.on = true; }
function menu() {
  live = false; demo = true; g = game(); run.on = true; delete document.body.dataset.live;
  screen('menu', { title: 'Комета', text: `Нажимайте слева и справа, чтобы бить лапками.${save.data.best ? ` Рекорд ${save.data.best.toLocaleString('ru-RU')}.` : ''}`, actions: [{ label: 'Играть', main: true, run: begin }] });
}
function finish() {
  live = false;
  const fresh = g.score > save.data.best;
  save.put({ best: Math.max(g.score, save.data.best), games: save.data.games + 1 });
  if (fresh) chord([523, 659, 784, 1047, 1319], 0.1, 0.5, { type: 'triangle', loud: 0.3 });
  screen('end', { title: g.score.toLocaleString('ru-RU'), text: fresh ? 'Новый рекорд!' : `Рекорд ${save.data.best.toLocaleString('ru-RU')}`, actions: [{ label: 'Ещё раз', main: true, run: begin }, { label: 'В меню', run: menu }] });
}
hud(pause);
away(pause);
document.fonts?.ready.then(() => { if (s.w) layout(); });
menu();
