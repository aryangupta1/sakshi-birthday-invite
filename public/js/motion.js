// ─────────────────────────────────────────────────────────────────────────────
// Motion layer — every anime.js animation lives here (anime.js v4.5.0, vendored
// at /vendor/anime-4.5.0.esm.min.js, MIT). app.js imports this module lazily:
// if it fails to load, or the visitor prefers reduced motion, the site falls
// back to the CSS-only transitions in styles.css. Keep it that way: never make
// content depend on an animation finishing.
//
// Structural motion (envelope flap, card rise, curtain drop) stays in CSS;
// this file adds choreography on top: entrances, springs, particles, fireworks.
// ─────────────────────────────────────────────────────────────────────────────
import {
  animate, createTimeline, stagger, splitText, createDrawable, random, utils,
} from '/vendor/anime-4.5.0.esm.min.js';

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const isVisible = (el) => getComputedStyle(el).display !== 'none';

const COLORS = ['#ff3d9a', '#ff7ac0', '#ffb8dc', '#8b3dff', '#c4a1ff', '#00e0c0', '#5ff5dc', '#19d98a', '#7cf2b5', '#fff0f7'];
const pickColor = () => COLORS[Math.floor(Math.random() * COLORS.length)];

const loops = { idle: null, glow: null, nudge: null, heart: null };

// ── Particles ────────────────────────────────────────────────────────────────

/** Radial spark burst at viewport coords (x, y). Returns the animation. */
export function burst(x, y, opts = {}) {
  const {
    count = 26, radius = 130, duration = 1300, gravity = 46, size = 4,
    host = '#fx', color = null,
  } = opts;
  const layer = $(host);
  if (!layer) return null;
  const parts = [];
  const vx = [];
  const vy = [];
  const tint = color ?? pickColor();
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2 + random(-0.12, 0.12, 3);
    const r = radius * random(0.55, 1, 2);
    vx.push(Math.cos(a) * r);
    vy.push(Math.sin(a) * r);
    const p = document.createElement('i');
    p.className = 'spark';
    p.style.cssText = `left:${x}px;top:${y}px;width:${size}px;height:${size}px;color:${Math.random() < 0.7 ? tint : pickColor()}`;
    layer.append(p);
    parts.push(p);
  }
  return animate(parts, {
    x: { to: (_, i) => vx[i], duration, ease: 'outExpo' },
    y: [
      { to: (_, i) => vy[i], duration: duration * 0.55, ease: 'outExpo' },
      { to: (_, i) => vy[i] + gravity, duration: duration * 0.45, ease: 'inQuad' },
    ],
    scale: [{ to: 1.6, duration: duration * 0.15 }, { to: 0, duration: duration * 0.85, ease: 'inQuad' }],
    opacity: { to: 0, duration, ease: 'inQuart' },
    onComplete: () => parts.forEach((p) => p.remove()),
  });
}

/** A rocket rises from the bottom edge and explodes at (x, y). */
export function firework(x, y, opts = {}) {
  const layer = $('#fx');
  if (!layer) return;
  const rocket = document.createElement('i');
  rocket.className = 'spark spark--rocket';
  const color = opts.color ?? pickColor();
  rocket.style.cssText = `left:${x}px;top:${window.innerHeight + 10}px;color:${color}`;
  layer.append(rocket);
  animate(rocket, {
    y: { to: y - window.innerHeight - 10, duration: random(700, 1000), ease: 'outQuad' },
    x: { to: random(-30, 30), duration: 900, ease: 'inOutSine' },
    opacity: [{ to: 1, duration: 700 }, { to: 0, duration: 200 }],
    onComplete: () => {
      rocket.remove();
      const big = opts.big ?? false;
      burst(x, y, { count: big ? 40 : 30, radius: random(big ? 150 : 90, big ? 220 : 160), color, size: big ? 5 : 4 });
      setTimeout(() => burst(x, y, { count: 16, radius: random(40, 70), color: pickColor(), size: 3, duration: 900 }), 120);
    },
  });
}

/** Confetti that shoots up from an origin point, then tumbles down. */
export function confetti(count = 80, origin = {}) {
  const host = $('#confetti');
  if (!host) return;
  const x = origin.x ?? window.innerWidth / 2;
  const y = origin.y ?? window.innerHeight * 0.45;
  const bits = [];
  for (let i = 0; i < count; i++) {
    const b = document.createElement('b');
    const w = random(6, 11);
    b.className = 'confetti-bit';
    b.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${Math.round(w * random(1.2, 2.2, 2))}px;background:${pickColor()};border-radius:${Math.random() < 0.3 ? '50%' : '2px'}`;
    host.append(b);
    bits.push(b);
  }
  const W = window.innerWidth;
  const H = window.innerHeight;
  animate(bits, {
    x: { to: () => random(-W * 0.55, W * 0.55), duration: 3000, ease: 'out(2)' },
    y: [
      { to: () => random(-H * 0.5, -H * 0.15), duration: 650, ease: 'outCirc' },
      { to: () => H * random(0.6, 1, 2), duration: 2300, ease: 'inQuad' },
    ],
    rotate: { to: () => random(-900, 900), duration: 2950, ease: 'linear' },
    scaleX: [{ to: -1, duration: 300 }, { to: 1, duration: 300 }, { to: -1, duration: 300 }, { to: 1, duration: 300 }],
    opacity: [{ to: 1, duration: 2300 }, { to: 0, duration: 600 }],
    delay: () => random(0, 160),
    onComplete: () => bits.forEach((b) => b.remove()),
  });
}

// ── Ambient fireworks ────────────────────────────────────────────────────────

const fw = { on: false, paused: false, timer: 0, range: [5000, 9000] };

function scheduleFirework() {
  clearTimeout(fw.timer);
  fw.timer = setTimeout(() => {
    if (fw.on && !fw.paused && !document.hidden) {
      firework(window.innerWidth * random(0.1, 0.9, 2), window.innerHeight * random(0.14, 0.42, 2));
    }
    scheduleFirework();
  }, random(fw.range[0], fw.range[1]));
}

export function startFireworks(range) {
  if (range) fw.range = range;
  fw.on = true;
  scheduleFirework();
}

export function pauseFireworks(paused) {
  fw.paused = paused;
}

// ── Ambient background ───────────────────────────────────────────────────────

export function ambient() {
  // Valance drops in with a bounce.
  animate('.valance', { y: ['-110%', '0%'], duration: 1500, ease: 'outBounce' });

  // Photo tiles pop in from the centre of the grid.
  const wall = $('#photo-wall');
  const cols = parseInt(getComputedStyle(wall).getPropertyValue('--cols'), 10) || 4;
  const tiles = $$('.photo-tile', wall).filter(isVisible);
  const rows = Math.ceil(tiles.length / cols);
  animate(tiles, {
    opacity: [0, 1],
    scale: [0.35, 1],
    rotate: [() => random(-28, 28), 0],
    duration: 1500,
    delay: stagger(65, { grid: [cols, rows], from: 'center' }),
    ease: 'outElastic(1, .75)',
  }).then(() => wall.classList.add('is-in'));

  // Aurora blobs drift around forever.
  $$('.blob').forEach((blob) => {
    const steps = 4;
    const leg = random(5000, 8000);
    const kf = (range, unit) => Array.from({ length: steps }, () => ({ to: `${random(-range, range)}${unit}`, duration: leg }));
    animate(blob, {
      x: kf(24, 'vw'),
      y: kf(20, 'vh'),
      scale: Array.from({ length: steps }, () => ({ to: random(0.75, 1.35, 2), duration: leg })),
      loop: true,
      alternate: true,
      ease: 'inOutSine',
    });
  });

  // Twinkling sparkles.
  const host = $('#sparkles');
  const n = window.innerWidth < 640 ? 14 : 28;
  for (let i = 0; i < n; i++) {
    const s = document.createElement('i');
    s.className = 'sparkle';
    const size = random(6, 15);
    s.style.cssText = `left:${random(2, 98)}%;top:${random(4, 96)}%;width:${size}px;height:${size}px`;
    host.append(s);
    utils.set(s, { scale: 0 });
    animate(s, {
      scale: [{ to: 1, duration: 600, ease: 'outBack(3)' }, { to: 0, duration: 900, ease: 'inQuad' }],
      rotate: { from: 0, to: 180, duration: 1500, ease: 'linear' },
      y: { from: 0, to: -random(10, 40), duration: 1500, ease: 'outSine' },
      loop: true,
      delay: random(0, 5000),
      loopDelay: random(1500, 5000),
    });
  }

  // Tiny sparkle burst wherever someone taps or clicks.
  document.addEventListener('pointerdown', (e) => {
    if (e.button > 0) return;
    burst(e.clientX, e.clientY, { count: 9, radius: 38, size: 5, duration: 650, gravity: 10, host: '#confetti' });
  }, { passive: true });
}

// ── Gate ─────────────────────────────────────────────────────────────────────

export function gateIn(form) {
  const eyebrow = $('.eyebrow', form);
  const chars = splitText(eyebrow, { chars: true }).chars;
  const rest = $$('.gate-card__for, .divider, .gate-card__label, .gate-card__input, .btn', form);
  utils.set([...chars, '#gate-title', ...rest], { opacity: 0 });
  createTimeline({ defaults: { ease: 'outExpo' } })
    .add(form, { opacity: [0, 1], y: [80, 0], scale: [0.8, 1], rotate: [-5, 0], duration: 1500, ease: 'outElastic(1, .7)' }, 150)
    .add(chars, { opacity: [0, 1], y: [-14, 0], duration: 600, delay: stagger(22) }, 400)
    .add('#gate-title', { opacity: [0, 1], scale: [0.55, 1], filter: ['blur(14px)', 'blur(0px)'], duration: 1100 }, 500)
    .add(rest, { opacity: [0, 1], y: [18, 0], duration: 800, delay: stagger(80) }, 750);
}

export function shake(el) {
  animate(el, {
    x: [{ to: -16, duration: 70 }, { to: 14, duration: 80 }, { to: -10, duration: 80 }, { to: 7, duration: 80 }, { to: -3, duration: 80 }, { to: 0, duration: 90 }],
    ease: 'inOutSine',
  });
}

export function gateOut(form) {
  const r = form.getBoundingClientRect();
  burst(r.left + r.width / 2, r.top + r.height / 2, { count: 34, radius: 220, size: 6, host: '#confetti' });
  return animate(form, { opacity: 0, scale: 1.1, y: -40, filter: 'blur(10px)', duration: 520, ease: 'inCubic' });
}

// ── Envelope & invite card ───────────────────────────────────────────────────

/** Card contents start hidden; revealCard() brings them in each time the envelope opens. */
function hideCardContents() {
  const panel = $('.invite-card__panel');
  utils.set([...panel.children], { opacity: 0 });
  utils.set('.invite-card__script span', { opacity: 0 });
  utils.set('.invite-card__sprig .fl', { scale: 0 });
  utils.set('.invite-card__sprig .lv > *', { opacity: 0 });
  utils.set(createDrawable('.invite-card__sprig .vine'), { draw: '0 0' });
}

/** Gentle bob of the sealed envelope + pulsing glow around the seal. */
function startIdle() {
  loops.idle?.pause();
  loops.glow?.pause();
  loops.idle = animate('#envelope', { y: [{ to: -10, duration: 1700 }, { to: 0, duration: 1700 }], rotate: [{ to: 0.8, duration: 1700 }, { to: 0, duration: 1700 }], ease: 'inOutSine', loop: true });
  loops.glow = animate('.seal__glow', { scale: [1, 1.9], opacity: [0.85, 0], duration: 1600, loop: true, loopDelay: 500, ease: 'outQuad' });
}

/** Called once after the invite card + curtain have been rendered. */
export function prepareInvite() {
  hideCardContents();
  // Curtain title words get their own spans for the springy entrance.
  splitText('#curtain-title', { words: { class: 'w' } });
}

export function envelopeIn() {
  const env = $('#envelope');
  utils.set(['.invite-head > *', '#invite-foot'], { opacity: 0 });
  utils.set('#seal', { scale: 0 });
  const tl = createTimeline()
    .add(env, { opacity: [0, 1], y: [-window.innerHeight * 0.55, 0], rotate: [-12, 0], duration: 1700, ease: 'outElastic(1, .6)' }, 0)
    .add('.invite-head > *', { opacity: [0, 1], y: [-18, 0], duration: 800, delay: stagger(140), ease: 'outExpo' }, 250)
    .add('#seal', { scale: [0, 1], rotate: [-220, 0], duration: 1100, ease: 'outBack(2.2)' }, 750)
    .add('#invite-foot', { opacity: [0, 1], y: [12, 0], duration: 900, ease: 'outExpo' }, 1000);
  tl.then(() => {
    if (!document.querySelector('#invite.is-open')) startIdle();
  });
}

function revealCard() {
  const panel = $('.invite-card__panel');
  const words = $$('.invite-card__script span');
  const plain = [...panel.children].filter((el) => !el.classList.contains('invite-card__script'));
  utils.set('.invite-card__script', { opacity: 1 });
  createTimeline({ defaults: { ease: 'outExpo' } })
    .add(createDrawable('.invite-card__sprig .vine'), { draw: ['0 0', '0 1'], duration: 1400, ease: 'inOutSine' }, 0)
    .add('.invite-card__sprig .lv > *', { opacity: [0, 1], duration: 500, delay: stagger(140) }, 350)
    .add('.invite-card__sprig .fl', { scale: [0, 1], rotate: [-120, 0], duration: 1000, delay: stagger(110, { from: 'center' }), ease: 'outBack(2.6)' }, 300)
    .add(plain, { opacity: [0, 1], y: [20, 0], duration: 850, delay: stagger(75) }, 200)
    .add(words, { opacity: [0, 1], scale: [0.3, 1], rotate: [-12, 0], y: [34, 0], duration: 1400, delay: stagger(170), ease: 'outElastic(1, .55)' }, 380)
    .add('.date', { rotateY: [100, 0], opacity: [0, 1], duration: 1000, delay: stagger(160), ease: 'outBack(1.7)' }, 650)
    .then(() => {
      loops.heart = animate('.dates__join', {
        scale: [{ to: 1.3, duration: 150 }, { to: 1, duration: 150 }, { to: 1.2, duration: 150 }, { to: 1, duration: 500 }],
        loop: true, loopDelay: 900, ease: 'outQuad',
      });
    });
}

let openToken = 0;
const stillOpen = (token) => token === openToken && document.querySelector('#invite.is-open');

export function openEnvelope({ audience }) {
  const token = ++openToken;
  loops.idle?.pause();
  loops.glow?.pause();
  utils.set('.seal__glow', { opacity: 0 });
  animate('#envelope', { y: 0, rotate: 0, duration: 350, ease: 'outQuad' });
  animate('.invite-head__hint', { opacity: 0, y: -12, duration: 450, ease: 'inQuad' });
  animate('#seal', {
    scale: [{ to: 1.35, duration: 180, ease: 'outQuad' }, { to: 1, duration: 1100, ease: 'outElastic(1, .35)' }],
    rotate: { to: '+=360', duration: 1200, ease: 'outExpo' },
  });
  const s = $('#seal').getBoundingClientRect();
  burst(s.left + s.width / 2, s.top + s.height / 2, { count: 22, radius: 110, size: 6, duration: 1000, host: '#confetti' });

  const isSakshi = audience === 'sakshi';
  setTimeout(() => { if (stillOpen(token)) revealCard(); }, 950);
  setTimeout(() => {
    if (!stillOpen(token)) return;
    const W = window.innerWidth;
    const H = window.innerHeight;
    const shots = fw.paused ? 0 : (isSakshi ? 7 : 3); // skip if the curtain is already down
    for (let i = 0; i < shots; i++) {
      setTimeout(() => firework(W * random(0.08, 0.92, 2), H * random(0.12, 0.4, 2), { big: isSakshi }), i * random(180, 380));
    }
    confetti(isSakshi ? 170 : 80, { x: W / 2, y: H * 0.35 });
  }, 1250);
  setTimeout(() => { if (stillOpen(token)) startFireworks(isSakshi ? [2200, 4200] : [5500, 10000]); }, 4500);
}

/** Reverse of openEnvelope: seal spins back, hint returns, card contents reset for the next reveal. */
export function closeEnvelope() {
  const token = ++openToken;
  loops.heart?.pause();
  animate('#seal', {
    scale: [{ to: 1.25, duration: 160, ease: 'outQuad' }, { to: 1, duration: 800, ease: 'outElastic(1, .4)' }],
    rotate: { to: '-=360', duration: 1000, ease: 'outExpo' },
  });
  animate('.invite-head__hint', { opacity: 1, y: 0, duration: 600, delay: 1000, ease: 'outExpo' });
  setTimeout(() => {
    if (token !== openToken) return; // reopened meanwhile
    hideCardContents();
    utils.set('.seal__glow', { opacity: 1 });
    startIdle();
  }, 1700);
}

// ── Tassel & curtain ─────────────────────────────────────────────────────────

export function tasselPull() {
  loops.nudge?.pause();
  utils.set('#tassel', { rotate: 0 });
  animate('#tassel', { rotate: [{ to: random(12, 18), duration: 150, ease: 'outQuad' }, { to: 0, duration: 1700, ease: 'outElastic(1, .2)' }] });
  animate('.tassel__icon', { y: [{ to: 18, duration: 150, ease: 'outQuad' }, { to: 0, duration: 1200, ease: 'outElastic(1, .3)' }] });
}

export function tasselNudge() {
  loops.nudge = animate('#tassel', {
    rotate: [{ to: 10, duration: 220 }, { to: -8, duration: 260 }, { to: 5, duration: 240 }, { to: 0, duration: 600, ease: 'outElastic(1, .4)' }],
    ease: 'inOutSine', loop: 4, loopDelay: 2200, delay: 600,
  });
}

/** Call BEFORE the curtain gets .is-open so the initial states are in place. */
export function curtainIn(curtain) {
  pauseFireworks(true);
  const cards = $$('.menu-card', curtain);
  const icons = $$('.menu-card__icon', curtain);
  const words = $$('#curtain-title .w');
  utils.set(cards, { opacity: 0, y: 90, rotateX: -70, scale: 0.85 });
  utils.set(icons, { scale: 0 });
  utils.set(['#curtain-dear', '#curtain-sub', '#curtain-close', ...words], { opacity: 0 });
  createTimeline({ defaults: { ease: 'outExpo' } })
    .add(['#curtain-dear', '#curtain-sub'], { opacity: [0, 1], y: [-26, 0], duration: 800, delay: stagger(130) }, 480)
    .add(words, { opacity: [0, 1], y: [46, 0], scale: [0.35, 1], rotate: [-16, 0], duration: 1400, delay: stagger(130), ease: 'outElastic(1, .6)' }, 560)
    .add(cards, { opacity: [0, 1], y: [90, 0], rotateX: [-70, 0], scale: [0.85, 1], duration: 1400, delay: stagger(95), ease: 'outElastic(1, .75)' }, 760)
    .add(icons, { scale: [0, 1], rotate: [-200, 0], duration: 900, delay: stagger(95), ease: 'outBack(2.4)' }, 980)
    .add('#curtain-close', { opacity: [0, 1], duration: 700 }, 1400);
}

export function curtainOut() {
  pauseFireworks(false);
}

export function bindMenuHovers(root) {
  $$('.menu-card', root).forEach((card) => {
    const icon = $('.menu-card__icon', card);
    card.addEventListener('pointerenter', () => {
      animate(icon, {
        rotate: [{ to: -18, duration: 110 }, { to: 14, duration: 110 }, { to: -7, duration: 110 }, { to: 0, duration: 500, ease: 'outElastic(1, .4)' }],
        scale: [{ to: 1.18, duration: 200 }, { to: 1, duration: 600, ease: 'outElastic(1, .4)' }],
      });
    });
  });
}

// ── Sheets & numbers ─────────────────────────────────────────────────────────

export function sheetIn(sheet) {
  pauseFireworks(true);
  animate($('.sheet__card', sheet), { opacity: [0, 1], scale: [0.86, 1], y: [60, 0], duration: 1000, ease: 'outElastic(1, .85)' });
  const items = $$('.sheet__body > .eyebrow, .sheet__title, .sheet__intro, .day__head, .stop, .place, .note__body p, .big-count__unit, .big-count__done', sheet);
  animate(items, { opacity: [0, 1], y: [24, 0], duration: 800, delay: stagger(55, { start: 140 }), ease: 'outExpo' });
  animate($$('.chip', sheet), { scale: [0.5, 1], opacity: [0, 1], duration: 700, delay: stagger(30, { start: 500 }), ease: 'outBack(2)' });
}

export function sheetOut() {
  if (!document.body.classList.contains('is-curtain-open')) pauseFireworks(false);
}

/** Little flip when a countdown digit changes. */
export function bump(el) {
  animate(el, { y: [-16, 0], opacity: [0, 1], scale: [1.3, 1], duration: 550, ease: 'outBack(2)' });
}
