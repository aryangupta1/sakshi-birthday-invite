// Sakshi's 27th — invitation app (vanilla ES module, no build step).
// Flow: route (/:slug) → passcode gate → envelope → tassel curtain → detail sheets.
// Content lives in data.js; this file only renders + wires behaviour.

import {
  CELEBRANT, COUNTDOWN, GUESTS, INVITE_CARD, SCREEN_COPY, DAYS, LOCATIONS, PHOTOS,
} from './data.js';

const STORAGE_KEY = 'sakshi27:unlocked';

/** anime.js motion layer (./motion.js), loaded lazily in init(); null = CSS-only fallback. */
let motion = null;
const DEFAULT_FOR = ['guest', 'sakshi'];
const $ = (sel) => document.querySelector(sel);

// ── Helpers ────────────────────────────────────────────────────────────────

/** Must match scripts/hash-passcode.mjs exactly. Obfuscation only, not security. */
export function hashPasscode(input) {
  const str = String(input).trim().toLowerCase();
  let h1 = 0xdeadbeef ^ 7, h2 = 0x41c6ce57 ^ 7;
  for (let i = 0; i < str.length; i++) {
    const ch = str.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(16).padStart(14, '0');
}

/** Resolve a per-audience text field (string or { guest, sakshi, family }). */
const pick = (value, audience) =>
  value == null || typeof value !== 'object' ? value : (value[audience] ?? value.guest);

const visibleTo = (thing, audience) => (thing.for ?? DEFAULT_FOR).includes(audience);

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const isGuest = (slug) => Object.prototype.hasOwnProperty.call(GUESTS, slug);

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const storage = {
  read() {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {}; } catch { return {}; }
  },
  remember(slug, hash) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...storage.read(), [slug]: hash })); } catch { /* private mode */ }
  },
};

// ── Icons & decorative SVG ────────────────────────────────────────────────

const ICONS = {
  calendar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>',
  timer: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><circle cx="12" cy="13.5" r="7.5"/><path d="M12 13.5V9.5M9.5 2.5h5M18.5 6.5l1.5-1.5"/></svg>',
  pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M12 21s-6.5-6.1-6.5-11a6.5 6.5 0 1 1 13 0c0 4.9-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.4"/></svg>',
  heart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"><path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.4 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z"/></svg>',
  camera: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3"><path d="M4 8h3l1.6-2.2h6.8L17 8h3v11H4z"/><circle cx="12" cy="13.3" r="3.4"/></svg>',
};

const HEART_JOIN = '<svg class="dates__join" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.4 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z"/></svg>';

const SPRIG = `
<svg class="invite-card__sprig" viewBox="0 0 220 40" aria-hidden="true">
  <path class="vine" d="M10 26 C 50 6, 80 34, 110 18 C 140 34, 170 6, 210 26" fill="none" stroke="#12b981" stroke-width="1.6" stroke-linecap="round"/>
  <g class="lv" fill="#7cf2b5" stroke="#0e9f6e" stroke-width=".6">
    <ellipse cx="38" cy="16" rx="7" ry="3" transform="rotate(-30 38 16)"/>
    <ellipse cx="66" cy="27" rx="7" ry="3" transform="rotate(25 66 27)"/>
    <ellipse cx="154" cy="27" rx="7" ry="3" transform="rotate(-25 154 27)"/>
    <ellipse cx="182" cy="16" rx="7" ry="3" transform="rotate(30 182 16)"/>
  </g>
  ${[[110, 18, 8, '#ff3d9a'], [76, 20, 5.5, '#8b3dff'], [144, 20, 5.5, '#8b3dff'], [24, 22, 4, '#00c2a8'], [196, 22, 4, '#00c2a8']]
    .map(([x, y, r, c]) => `<g class="fl" fill="${c}">${[0, 72, 144, 216, 288].map((a) =>
      `<circle cx="${(x + Math.cos((a - 90) * Math.PI / 180) * r * .62).toFixed(1)}" cy="${(y + Math.sin((a - 90) * Math.PI / 180) * r * .62).toFixed(1)}" r="${(r * .48).toFixed(1)}" opacity=".9"/>`).join('')}<circle cx="${x}" cy="${y}" r="${(r * .3).toFixed(1)}" fill="#fff4b8"/></g>`).join('')}
</svg>`;

function sealSvg(letter) {
  const pts = [];
  for (let i = 0; i <= 180; i++) {
    const t = (i / 180) * Math.PI * 2;
    const r = 46 + 2.6 * Math.cos(t * 14);
    pts.push(`${(50 + r * Math.cos(t)).toFixed(2)},${(50 + r * Math.sin(t)).toFixed(2)}`);
  }
  return `
<svg viewBox="0 0 100 100">
  <defs>
    <radialGradient id="wax" cx="38%" cy="32%" r="75%">
      <stop offset="0" stop-color="#ffc2e2"/><stop offset=".45" stop-color="#ff3d9a"/><stop offset="1" stop-color="#9c0f57"/>
    </radialGradient>
  </defs>
  <polygon points="${pts.join(' ')}" fill="url(#wax)"/>
  <circle cx="50" cy="50" r="33" fill="none" stroke="#9c0f57" stroke-opacity=".5" stroke-width="2"/>
  <circle cx="50" cy="50" r="30" fill="none" stroke="#fde7ef" stroke-opacity=".25" stroke-width="1"/>
  <text x="50" y="63" text-anchor="middle" font-family="Great Vibes, cursive" font-size="40" fill="#7a0b44" fill-opacity=".85">${esc(letter)}</text>
  <text x="49.2" y="62.2" text-anchor="middle" font-family="Great Vibes, cursive" font-size="40" fill="#fde7ef" fill-opacity=".35">${esc(letter)}</text>
</svg>`;
}

// ── Photo wall ─────────────────────────────────────────────────────────────

const TILE_GRADIENTS = [
  'linear-gradient(135deg, #00c2a8, #8b3dff)',
  'linear-gradient(135deg, #19d98a, #00a3c4)',
  'linear-gradient(135deg, #ff3d9a, #8b3dff)',
  'linear-gradient(135deg, #8b3dff, #00c2a8)',
  'linear-gradient(135deg, #ff7ac0, #6a1fd1)',
  'linear-gradient(135deg, #00e0c0, #19c37d)',
];

function buildPhotoWall() {
  const wall = $('#photo-wall');
  const tiles = 15; // 4×3 on desktop (extras hidden via CSS), 3×5 on phones
  const frag = document.createDocumentFragment();
  for (let i = 0; i < tiles; i++) {
    const n = String((i % PHOTOS.count) + 1).padStart(2, '0');
    const tile = document.createElement('div');
    tile.className = 'photo-tile';
    tile.style.setProperty('--tile-bg', TILE_GRADIENTS[i % TILE_GRADIENTS.length]);
    tile.style.setProperty('--delay', `${(i * 0.07).toFixed(2)}s`);
    tile.innerHTML = `<span class="photo-tile__ph">${ICONS.camera}<span>${n}</span></span>`;
    const img = new Image();
    img.alt = '';
    img.decoding = 'async';
    img.onload = () => { tile.prepend(img); tile.classList.add('has-photo'); };
    img.src = `${PHOTOS.dir}${n}${PHOTOS.ext}`;
    frag.append(tile);
  }
  wall.append(frag);
}

// ── Countdown ──────────────────────────────────────────────────────────────

function remaining(targetISO) {
  const ms = Math.max(0, new Date(targetISO).getTime() - Date.now());
  const s = Math.floor(ms / 1000);
  return { done: ms === 0, d: Math.floor(s / 86400), h: Math.floor((s % 86400) / 3600), m: Math.floor((s % 3600) / 60), s: s % 60 };
}
const pad2 = (n) => String(n).padStart(2, '0');

function miniCountHtml(cfg) {
  const r = remaining(cfg.target);
  if (r.done) return `<span>${esc(cfg.done)}</span>`;
  const unit = (k, l) => `<span class="mini-count__unit"><span class="mini-count__num" data-u="${k}">${pad2(r[k])}</span><span class="mini-count__lbl">${l}</span></span>`;
  const sep = '<span class="mini-count__sep">·</span>';
  return `<span class="mini-count">${unit('d', 'Days')}${sep}${unit('h', 'Hours')}${sep}${unit('m', 'Mins')}</span>`;
}

function bigCountHtml(cfg) {
  const r = remaining(cfg.target);
  if (r.done) return `<p class="big-count__done">${esc(cfg.done)}</p>`;
  const unit = (k, l) => `<div class="big-count__unit"><span class="big-count__num" data-u="${k}">${pad2(r[k])}</span><span class="big-count__lbl">${l}</span></div>`;
  return `<div class="big-count" role="timer">${unit('d', 'Days')}${unit('h', 'Hours')}${unit('m', 'Minutes')}${unit('s', 'Seconds')}</div>`;
}

// ── Rendering ──────────────────────────────────────────────────────────────

function renderInviteCard(guest) {
  const c = INVITE_CARD[guest.audience];
  const dates = c.dates.map((d) => `
    <div class="date">
      <span class="date__day">${esc(d.day)}</span>
      <span class="date__num">${esc(d.num)}</span>
      <span class="date__month">${esc(d.month)}</span>
    </div>`).join(HEART_JOIN);

  return `
    ${SPRIG}
    <div class="invite-card__panel">
      <p class="eyebrow">${esc(c.eyebrow(guest.names))}</p>
      <h1 class="script invite-card__script" id="invite-card-title" tabindex="-1">${c.script.map((l) => `<span>${esc(l)}</span>`).join('')}</h1>
      <p class="invite-card__lead">${c.lead}</p>
      <div class="divider" aria-hidden="true"><span></span></div>
      <div class="dates">${dates}</div>
      <p class="invite-card__when">${esc(c.when)}</p>
      <p class="invite-card__place">${esc(c.place)}</p>
      <p class="invite-card__place-sub">${esc(c.placeSub)}</p>
      <p class="invite-card__closing">${esc(c.closing)}</p>
      <button class="btn" type="button" data-action="open-curtain">See the full plan</button>
    </div>`;
}

const MENU = [
  {
    id: 'itinerary', icon: 'calendar', title: { guest: 'Itinerary', sakshi: 'Your Weekend', family: 'The Plan' },
    summary: { guest: 'Two days of celebrating, 31 Dec – 1 Jan', sakshi: 'Everything we’ve planned, hour by hour', family: 'Friday 1 January, from 2:30 pm' },
  },
  { id: 'countdown', icon: 'timer', title: 'Countdown', summary: null },
  {
    id: 'places', icon: 'pin', title: 'Places',
    summary: { guest: 'Dee Why, Manly, North Head & more', family: 'Narrabeen Lakes, Northern Beaches' },
  },
  {
    id: 'note', icon: 'heart', title: { guest: 'Your Note', sakshi: 'For You', family: 'Your Note' },
    summary: { guest: 'A personal note, just for you', sakshi: 'A little birthday note' },
  },
];

function renderMenu(guest) {
  const a = guest.audience;
  $('#menu-cards').innerHTML = MENU.map((m, i) => `
    <button class="menu-card" type="button" data-sheet="${m.id}" style="--i:${i}">
      <span class="menu-card__icon" aria-hidden="true">${ICONS[m.icon]}</span>
      <span class="menu-card__title">${esc(pick(m.title, a))}</span>
      <span class="menu-card__summary" ${m.id === 'countdown' ? 'data-mini-count' : ''}>${m.id === 'countdown' ? miniCountHtml(COUNTDOWN[a]) : esc(pick(m.summary, a))}</span>
      <span class="menu-card__cta">View details</span>
    </button>`).join('');
}

const SHEETS = {
  itinerary(guest) {
    const a = guest.audience;
    const intro = {
      guest: 'Everything from New Year’s Eve to Sakshi’s birthday. Times are a guide — we’ll keep everyone posted on the day.',
      sakshi: 'Here’s everything we’ve planned for you. All you need to do is enjoy it.',
      family: 'Here’s the plan for Friday — we can’t wait to see you there.',
    };
    const days = DAYS.map((day) => {
      const items = day.items.filter((it) => visibleTo(it, a));
      if (!items.length) return '';
      return `
        <section class="day">
          <div class="day__head">
            <span class="day__date">${esc(day.weekday)} ${esc(day.date)}</span>
            <h3 class="day__title">${esc(pick(day.title, a))}</h3>
          </div>
          <ol class="timeline">
            ${items.map((it) => `
              <li class="stop${it.highlight ? ' stop--highlight' : ''}">
                <span class="stop__time">${esc(it.time)}</span>
                <div class="stop__body">
                  <span class="stop__place">${esc(it.place)}</span>
                  <h4 class="stop__title">${esc(pick(it.title, a))}</h4>
                  <p class="stop__text">${esc(pick(it.text, a))}</p>
                  ${it.bring?.length ? `<div class="chips"><span class="chip chip--label">Bring</span>${it.bring.map((b) => `<span class="chip">${esc(b)}</span>`).join('')}</div>` : ''}
                </div>
              </li>`).join('')}
          </ol>
        </section>`;
    }).join('');
    return `
      <p class="eyebrow">The plan</p>
      <h2 class="sheet__title" id="sheet-title">${esc(pick({ guest: 'The Itinerary', sakshi: 'Your Weekend', family: 'Picnic Day' }, a))}</h2>
      <p class="sheet__intro">${esc(pick(intro, a))}</p>
      ${days}`;
  },

  countdown(guest) {
    const cfg = COUNTDOWN[guest.audience];
    return `
      <p class="eyebrow">Countdown</p>
      <h2 class="sheet__title" id="sheet-title">${guest.audience === 'sakshi' ? 'Nearly 27!' : 'Almost time'}</h2>
      <div data-big-count>${bigCountHtml(cfg)}</div>
      <p class="sheet__intro">${esc(cfg.label)}</p>`;
  },

  places(guest) {
    const a = guest.audience;
    const list = LOCATIONS.filter((l) => visibleTo(l, a));
    return `
      <p class="eyebrow">Where we’ll be</p>
      <h2 class="sheet__title" id="sheet-title">The Places</h2>
      <p class="sheet__intro">Tap a place to open it in Google Maps.</p>
      <ul class="places">
        ${list.map((l) => `
          <li><a class="place" href="https://www.google.com/maps/search/?api=1&amp;query=${encodeURIComponent(l.query)}" target="_blank" rel="noopener noreferrer">
            <span><span class="place__name">${esc(l.name)}</span><span class="place__area">${esc(l.area)}</span></span>
            <span class="place__go">Map ↗</span>
          </a></li>`).join('')}
      </ul>`;
  },

  note(guest) {
    return `
      <p class="eyebrow">${esc(guest.note.title)}</p>
      <h2 class="sheet__title" id="sheet-title">Dear ${esc(guest.names)},</h2>
      <div class="note__body">
        ${guest.note.body.map((p) => `<p>${esc(p)}</p>`).join('')}
      </div>`;
  },
};

// ── Controllers ────────────────────────────────────────────────────────────

const state = { slug: null, guest: null, curtainOpen: false, curtainTimer: 0, sealTimer: 0 };

function currentSlug() {
  let path = location.pathname;
  try { path = decodeURIComponent(path); } catch { /* malformed URL → treat as unknown */ }
  const slug = path.replace(/^\/+|\/+$/g, '').toLowerCase();
  return isGuest(slug) ? slug : null;
}

function setupGate(slug) {
  const guest = slug ? GUESTS[slug] : null;
  const copy = SCREEN_COPY[guest?.audience ?? 'guest'];
  $('#gate-eyebrow').textContent = copy.gateEyebrow;
  $('#gate-for').textContent = guest
    ? (guest.audience === 'sakshi' ? 'for the birthday girl' : `for ${guest.names}`)
    : 'Enter the passcode from your invitation';

  const form = $('#gate-form');
  const input = $('#passcode');
  const error = $('#gate-error');

  let leaving = false;
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (leaving) return;
    const hash = hashPasscode(input.value);
    const match = Object.keys(GUESTS).find((k) => GUESTS[k].hash === hash);
    if (!input.value.trim() || !match) {
      error.textContent = input.value.trim() ? 'Hmm, that’s not quite it — try again.' : 'Please enter your passcode.';
      if (motion) motion.shake(form);
      else { form.classList.remove('is-wrong'); void form.offsetWidth; form.classList.add('is-wrong'); }
      input.select();
      return;
    }
    leaving = true;
    storage.remember(match, hash);
    if (match !== slug) history.replaceState(null, '', `/${match}`);
    if (motion) await motion.gateOut(form);
    showInvite(match);
  });
  motion?.gateIn(form);
  if (!matchMedia('(pointer: coarse)').matches) input.focus();
}

function showInvite(slug) {
  const guest = GUESTS[slug];
  const copy = SCREEN_COPY[guest.audience];
  state.slug = slug;
  state.guest = guest;
  document.body.dataset.audience = guest.audience;
  document.title = guest.audience === 'sakshi'
    ? `Happy 27th, ${CELEBRANT.name}!`
    : `${CELEBRANT.name}’s ${CELEBRANT.age}th — Invitation for ${guest.names}`;

  $('#invite-eyebrow').textContent = copy.envelopeEyebrow;
  $('#invite-hint').textContent = copy.envelopeHint;
  $('#invite-foot').textContent = copy.footer;
  $('#seal').innerHTML = sealSvg(CELEBRANT.monogram);
  $('#invite-card').innerHTML = renderInviteCard(guest);
  $('#invite-card').inert = true; // not reachable until the envelope is opened
  $('#curtain-dear').textContent = `Dear ${guest.audience === 'sakshi' ? 'birthday girl' : guest.names},`;
  $('#curtain-sub').textContent = guest.audience === 'family'
    ? `${CELEBRANT.name}’s ${CELEBRANT.age}th · 1\u00a0January\u00a02027`
    : `${CELEBRANT.name}’s ${CELEBRANT.age}th · 31\u00a0Dec\u00a0–\u2060\u00a01\u00a0Jan`;
  $('#curtain-title').textContent = copy.curtainScript;
  renderMenu(guest);
  $('#seal').insertAdjacentHTML('afterbegin', '<span class="seal__glow"></span>');
  motion?.prepareInvite();
  motion?.bindMenuHovers($('#curtain'));

  $('#gate').hidden = true;
  $('#invite').hidden = false;
  $('#tassel').hidden = false;
  motion?.envelopeIn();
  $('#envelope-open').focus({ preventScroll: true });
  setInterval(tick, 1000);
}

function measureRise() {
  const card = $('#invite-card');
  const env = $('#envelope');
  const rise = Math.max(0, card.offsetHeight - env.offsetHeight * 0.96) + 16;
  $('#stage').style.setProperty('--rise', `${Math.round(rise)}px`);
}

/** Keep --rise correct if the card's height changes after opening (web fonts, rotation, resize). */
let cardObserver;
function watchCardSize() {
  if (cardObserver || !('ResizeObserver' in window)) return;
  cardObserver = new ResizeObserver(() => measureRise());
  cardObserver.observe($('#invite-card'));
  cardObserver.observe($('#envelope'));
}

function toggleEnvelope() {
  if ($('#invite').classList.contains('is-open')) closeEnvelope();
  else openEnvelope();
}

function openEnvelope() {
  const screen = $('#invite');
  if (screen.classList.contains('is-open')) return;
  clearTimeout(state.sealTimer);
  measureRise();
  screen.classList.remove('is-sealed');
  screen.classList.add('is-open');
  $('#invite-card').inert = false;
  watchCardSize();
  $('#envelope-open').setAttribute('aria-expanded', 'true');
  $('#envelope-open-label').textContent = 'Close the invitation';
  window.scrollTo({ top: 0, behavior: reducedMotion() ? 'auto' : 'smooth' });
  if (motion) {
    motion.openEnvelope({ audience: state.guest.audience });
    setTimeout(() => { if (!state.curtainOpen) motion.tasselNudge(); }, 3200);
  }
  setTimeout(() => {
    if (!screen.classList.contains('is-open')) return; // closed again already
    $('#invite-card-title')?.focus({ preventScroll: true });
    if (!motion) {
      burstConfetti(state.guest.audience === 'sakshi' ? 140 : 60);
      $('#tassel').classList.add('is-attention');
    }
  }, reducedMotion() ? 0 : 1100);
}

/** Seal clicked while open: slide the card back in and fold the flap down. */
function closeEnvelope() {
  const screen = $('#invite');
  if (!screen.classList.contains('is-open')) return;
  screen.classList.remove('is-open');
  $('#invite-card').inert = true;
  const toggle = $('#envelope-open');
  toggle.setAttribute('aria-expanded', 'false');
  $('#envelope-open-label').textContent = 'Open the invitation';
  toggle.focus({ preventScroll: true });
  motion?.closeEnvelope();
  clearTimeout(state.sealTimer);
  state.sealTimer = setTimeout(() => {
    if (!screen.classList.contains('is-open')) screen.classList.add('is-sealed');
  }, reducedMotion() ? 0 : 1800);
}

function setCurtain(open) {
  const curtain = $('#curtain');
  const tassel = $('#tassel');
  if (open === state.curtainOpen) return;
  state.curtainOpen = open;
  tassel.classList.remove('is-swinging', 'is-attention');
  if (motion) motion.tasselPull();
  else { void tassel.offsetWidth; tassel.classList.add('is-swinging'); }
  tassel.setAttribute('aria-expanded', String(open));
  $('#tassel-label').textContent = open ? 'Close' : 'Menu';
  document.body.classList.toggle('is-curtain-open', open);
  $('#main').inert = open;

  clearTimeout(state.curtainTimer);
  curtain.inert = !open;

  if (open) {
    curtain.hidden = false;
    motion?.curtainIn(curtain);
    void curtain.offsetWidth; // commit start position before transitioning
    curtain.classList.add('is-open');
    state.curtainTimer = setTimeout(() => {
      curtain.classList.add('is-settled');
      curtain.querySelector('.menu-card')?.focus({ preventScroll: true });
    }, reducedMotion() ? 0 : 1000);
  } else {
    curtain.classList.remove('is-open', 'is-settled');
    motion?.curtainOut();
    tassel.focus({ preventScroll: true });
    state.curtainTimer = setTimeout(() => { curtain.hidden = true; }, reducedMotion() ? 0 : 1400);
  }
}

function openSheet(id) {
  const sheet = $('#sheet');
  $('#sheet-body').innerHTML = SHEETS[id](state.guest);
  sheet.dataset.kind = id;
  sheet.querySelector('.sheet__card').scrollTop = 0;
  sheet.showModal();
  motion?.sheetIn(sheet);
}

function tick() {
  if (!state.guest) return;
  const cfg = COUNTDOWN[state.guest.audience];
  const mini = document.querySelector('[data-mini-count]');
  if (mini) updateCount(mini, miniCountHtml, cfg);
  const big = document.querySelector('[data-big-count]');
  if (big && $('#sheet').open) updateCount(big, bigCountHtml, cfg);
}

/** Update digits in place (so each change can animate); re-render only when the countdown ends. */
function updateCount(container, render, cfg) {
  const r = remaining(cfg.target);
  const nums = container.querySelectorAll('[data-u]');
  if (r.done || !nums.length) {
    if (nums.length) container.innerHTML = render(cfg);
    return;
  }
  nums.forEach((el) => {
    const v = pad2(r[el.dataset.u]);
    if (el.textContent !== v) { el.textContent = v; motion?.bump(el); }
  });
}

function burstConfetti(count) {
  if (reducedMotion()) return;
  const colors = ['#ff3d9a', '#ff7ac0', '#8b3dff', '#c4a1ff', '#00c2a8', '#5ff5dc', '#19c37d', '#fff0f7'];
  const host = $('#confetti');
  const frag = document.createDocumentFragment();
  for (let i = 0; i < count; i++) {
    const p = document.createElement('i');
    const w = 5 + Math.random() * 6;
    p.style.cssText = [
      `--x:${Math.random() * 100}vw`, `--c:${colors[i % colors.length]}`,
      `--w:${w}px`, `--h:${w * (1.2 + Math.random())}px`,
      `--d:${2.6 + Math.random() * 2.2}s`, `--delay:${Math.random() * 0.6}s`,
      `--dx:${(Math.random() - 0.5) * 30}vw`, `--r:${360 + Math.random() * 720}deg`,
    ].join(';');
    frag.append(p);
  }
  host.append(frag);
  setTimeout(() => host.replaceChildren(), 5500);
}

// ── Wire up ────────────────────────────────────────────────────────────────

async function loadMotion() {
  if (!document.documentElement.classList.contains('has-motion')) return null;
  try {
    const timeout = new Promise((_, reject) => setTimeout(() => reject(new Error('timed out')), 4000));
    return await Promise.race([import('./motion.js'), timeout]);
  } catch (err) {
    console.warn('Motion layer unavailable — using CSS-only animations.', err);
    document.documentElement.classList.remove('has-motion');
    return null;
  }
}

async function init() {
  buildPhotoWall();
  motion = await loadMotion();
  motion?.ambient();

  let slug = currentSlug();
  const unlocked = Object.keys(storage.read()).filter((k) => isGuest(k) && storage.read()[k] === GUESTS[k].hash);
  // On "/" with exactly one remembered invite, go straight back to it.
  if (!slug && location.pathname === '/' && unlocked.length === 1) {
    slug = unlocked[0];
    history.replaceState(null, '', `/${slug}`);
  }
  if (slug && unlocked.includes(slug)) showInvite(slug);
  else setupGate(slug);

  $('#envelope-open').addEventListener('click', toggleEnvelope);
  $('#tassel').addEventListener('click', () => setCurtain(!state.curtainOpen));
  $('#sheet-close').addEventListener('click', () => $('#sheet').close());

  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-action], [data-sheet]');
    if (!t) return;
    if (t.dataset.action === 'open-curtain') setCurtain(true);
    if (t.dataset.sheet) openSheet(t.dataset.sheet);
  });

  // Click on the dimmed backdrop closes the sheet.
  $('#sheet').addEventListener('click', (e) => { if (e.target === e.currentTarget) e.currentTarget.close(); });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && state.curtainOpen && !$('#sheet').open) setCurtain(false);
  });

  $('#curtain-close').addEventListener('click', () => setCurtain(false));
  $('#sheet').addEventListener('close', () => motion?.sheetOut());
}

init();
