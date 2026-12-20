// Clock: a clock to explore for telling the time. Not a game: no score, no timer, nothing saved except
// the settings. Either hand drags and the other follows. The digital times show beside it and change with the
// hands. The clocks show the time; the cards say it,
// two ways: with past and to, and just the numbers. The 24-hour clock is only read: people say 15:40 as "three forty".
// The child says it first, then taps a card to check.
// Times are whole minutes since midnight (0–1439). Everything shown or said about one comes from
// describe(); the DOM code below only renders it.

export const HOLD_MS = 2000;
export const HINT_MS = 2500;       // the "Hold the cog" line
export const TICK_MS = 9;          // touch feedback for each step while dragging
export const HOUR_TICK_MS = 26;    // …and when the hour changes
export const DAY = 1440;
export const START = 15 * 60 + 40; // the clock opens at 3:40 pm
export const SNAPS = [
  { id: 15, label: '¼ hour', short: '¼ hour' },
  { id: 5, label: '5 minutes', short: '5 min' },
  { id: 1, label: '1 minute', short: '1 min' }
];
export const DEFAULTS = Object.freeze({ snap: 5, cover: true, digital: true, labels: true, h24: true });

// ── Pure logic ──
const mod = (a, b) => ((a % b) + b) % b;

// Settings from storage, made safe: anything unknown falls back to the defaults
export function readSettings(saved) {
  const s = saved && typeof saved === 'object' ? saved : {};
  const flag = k => (typeof s[k] === 'boolean' ? s[k] : DEFAULTS[k]);
  return { snap: SNAPS.some(x => x.id === s.snap) ? s.snap : DEFAULTS.snap, cover: flag('cover'), digital: flag('digital'), labels: flag('labels'), h24: flag('h24') };
}

export const snapTo = (t, snap) => mod(Math.round(t / snap) * snap, DAY);
// The next step after (dir 1) or before (dir -1) t: from 3:42 in fives, 3:45 or 3:40
export const stepFrom = (t, snap, dir) => mod((dir > 0 ? Math.floor(t / snap) + 1 : Math.ceil(t / snap) - 1) * snap, DAY);
// Unsnapped minutes after a finger turns from one angle to another, the shortest way round
export function dragBy(raw, fromAngle, toAngle, hand) {
  const turn = mod(toAngle - fromAngle + 180, 360) - 180;
  return raw + turn * (hand === 'hour' ? 2 : 1 / 6);
}
// Degrees clockwise from 12. The hour hand creeps between the numbers.
export const handAngles = t => ({ minute: (t % 60) * 6, hour: (t % 720) / 2 });
// A random step in the day, never prev (left out of the list, so nothing is retried)
export function pickTime(snap, prev = null, rng = Math.random) {
  const times = [];
  for (let t = 0; t < DAY; t += snap) if (t !== prev) times.push(t);
  return times[Math.min(times.length - 1, Math.floor(rng() * times.length))];
}

const ONES = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty'];
const word = n => (n < 20 ? ONES[n] : TENS[Math.floor(n / 10)] + (n % 10 ? `-${ONES[n % 10]}` : ''));
const two = n => String(n).padStart(2, '0');
const hour12 = h => h % 12 || 12;
const minuteWords = m => (m < 10 ? `oh ${word(m)}` : word(m));

function partOfDay(h) {
  if (h < 1) return 'at night';
  if (h < 12) return 'in the morning';
  if (h < 18) return 'in the afternoon';
  return h < 21 ? 'in the evening' : 'at night';
}

const join = words => words.map(w => w.text).join(' ');

// Everything shown or said about a time. Words come in pieces so minutes and hour can have their colours.
export function describe(t) {
  const h = Math.floor(t / 60), m = t % 60, pm = h >= 12, to = m > 30;
  const left = to ? 60 - m : m, hour = word(hour12(h));
  const minutes = left === 15 ? 'quarter' : left === 30 ? 'half' : word(left) + (left % 5 ? ` minute${left === 1 ? '' : 's'}` : '');
  // 12:00 in the day has its own names, so it is never "twelve o'clock" in words
  const words = t === 720 ? [{ kind: 'hour', text: 'midday' }, { kind: '', text: 'or' }, { kind: 'hour', text: 'twelve noon' }]
    : m === 0 ? [{ kind: 'hour', text: hour }, { kind: '', text: "o'clock" }]
      : [{ kind: 'minute', text: minutes }, { kind: '', text: to ? 'to' : 'past' }, { kind: 'hour', text: to ? word(hour12(h + 1)) : hour }];
  // Just the numbers, so it is "three pm", not "three o'clock". Twelve pm confuses people: use the names.
  const numbers = t % 720 === 0 ? [{ kind: 'hour', text: pm ? 'twelve noon' : 'twelve midnight' }]
    : [{ kind: 'hour', text: hour }, ...(m ? [{ kind: 'minute', text: minuteWords(m) }] : []), { kind: '', text: pm ? 'pm' : 'am' }];
  const phrase = join(words);
  return {
    h, m, pm, to, left, words, numbers,
    digits12: { hour: String(hour12(h)), minute: two(m) }, digits24: { hour: two(h), minute: two(m) },
    say: t === 720 ? phrase : t === 0 ? `${phrase}, midnight` : `${phrase} ${partOfDay(h)}`,
    sayNumbers: join(numbers).replace(/ am$/, ' A M').replace(/ pm$/, ' P M'), // letters, so a voice spells them out
  };
}

// ── DOM ──
const COG = `<svg class="cog-ring" viewBox="0 0 64 64" aria-hidden="true"><circle class="ring-track" cx="32" cy="32" r="29"/><circle class="ring-fill" cx="32" cy="32" r="29" pathLength="100"/></svg>
<svg class="cog-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M19.4 13a7.6 7.6 0 0 0 0-2l2.1-1.6-2-3.5-2.5 1a7.4 7.4 0 0 0-1.7-1L15 3.3h-4l-.4 2.6a7.4 7.4 0 0 0-1.7 1l-2.5-1-2 3.5L6.5 11a7.6 7.6 0 0 0 0 2l-2.1 1.6 2 3.5 2.5-1a7.4 7.4 0 0 0 1.7 1l.4 2.6h4l.4-2.6a7.4 7.4 0 0 0 1.7-1l2.5 1 2-3.5zM12 15.5a3.5 3.5 0 1 1 0-7 3.5 3.5 0 0 1 0 7z"/></svg>`;
const SPEAKER = '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="clock-cone" d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 9a4 4 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11"/></svg>';
const SVG_NS = 'http://www.w3.org/2000/svg';
const R = 134;               // the face, in the drawing's own units; the drawing is VIEW_W wide
const VIEW_W = 400, VIEW_H = 372;
const HOUR_LEN = 60, MINUTE_LEN = 128;
const HOUR_ZONE = 84;        // a press further out than this always means the minute hand
const GRAB = 32;             // degrees either side of a hand that pick it up
const HUB = 12;              // too close to the middle to have an angle
const LABELS = [["o'clock"], ['5 past'], ['10 past'], ['quarter', 'past'], ['20 past'], ['25 past'], ['half past'], ['25 to'], ['20 to'], ['quarter', 'to'], ['10 to'], ['5 to']];
const ASK = 'Say it, then tap';
const NO_DIGITS = '– –';
const CARDS = [{ id: 'words', title: 'Past and to' }, { id: 'numbers', title: 'Just the numbers' }];

function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
}
function button(cls, text) { const b = el('button', cls, text); b.type = 'button'; return b; }
function svgEl(tag, attrs = {}, text) {
  const e = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, String(v));
  if (text !== undefined) e.textContent = text;
  return e;
}
const at = (r, deg) => { const a = deg * Math.PI / 180; return [+(r * Math.sin(a)).toFixed(2), +(-r * Math.cos(a)).toFixed(2)]; };
const gap = (a, b) => Math.abs(mod(a - b + 180, 360) - 180);
function arc(from, to) {
  const [x, y] = at(R, from), [u, v] = at(R, to);
  return `M ${x} ${y} A ${R} ${R} 0 ${to - from > 180 ? 1 : 0} 1 ${u} ${v}`;
}
// Touch feedback: a bonus on phones that have it, silent everywhere else
function buzz(ms) { try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) { /* nothing depends on it */ } }

function mount(container, ctx) {
  let prefs = readSettings(ctx.settings.load());
  const store = () => ctx.settings.save({ ...prefs });
  let t = snapTo(START, prefs.snap);
  let open = new Set();      // the cards uncovered for this time
  let drag = null;           // { id, hand, angle, raw }
  let hintTimer = null, holdTimer = null;
  const canSay = () => { try { return !!ctx.settings.sound && ctx.canSpeak(); } catch (e) { return false; } };

  const root = el('div', 'clock');

  // ── Snap switch ──
  const snapBox = el('div', 'clock-seg clock-snap');
  snapBox.setAttribute('role', 'group');
  snapBox.setAttribute('aria-label', 'The hands jump by');
  const snapBtns = SNAPS.map(s => {
    const b = button('clock-seg-btn clock-snap-btn');
    b.dataset.snap = String(s.id);
    b.setAttribute('aria-label', s.label);
    b.append(el('span', 'clock-long', s.label), el('span', 'clock-short', s.short));
    b.addEventListener('click', () => { prefs = { ...prefs, snap: s.id }; store(); setTime(snapTo(t, s.id)); render(); });
    snapBox.append(b);
    return b;
  });

  // ── The clock: the face is drawn once per setting, only the arc and hands move ──
  const stage = el('div', 'clock-stage');
  const svg = svgEl('svg', { class: 'clock-svg', viewBox: `${-VIEW_W / 2} ${-VIEW_H / 2} ${VIEW_W} ${VIEW_H}`, tabindex: 0, role: 'slider',
    'aria-label': 'Clock. Drag a hand, or use the arrow keys', 'aria-valuemin': 0, 'aria-valuemax': DAY - 1 });
  const face = svgEl('g'), arcEl = svgEl('path', { class: 'clock-arc' });
  const makeHand = kind => {
    const g = svgEl('g', { class: `clock-hand is-${kind}` });
    g.append(svgEl('line', { x1: 0, y1: 0 }), svgEl('circle', { r: kind === 'hour' ? 10 : 13 }));
    return g;
  };
  const hourHand = makeHand('hour'), minuteHand = makeHand('minute');
  svg.append(face, arcEl, hourHand, minuteHand, svgEl('circle', { class: 'clock-hub', r: 8 }));
  stage.append(svg);

  function drawFace() {
    face.replaceChildren(
      svgEl('path', { class: 'clock-half is-past', d: `M 0 ${-R} A ${R} ${R} 0 0 1 0 ${R} Z` }),
      svgEl('path', { class: 'clock-half is-to', d: `M 0 ${R} A ${R} ${R} 0 0 1 0 ${-R} Z` }),
      svgEl('circle', { class: 'clock-rim', r: R }));
    for (let i = 0; i < 60; i++) {
      const [x1, y1] = at(127, i * 6), [x2, y2] = at(i % 5 ? 122 : 117, i * 6);
      face.append(svgEl('line', { class: i % 5 ? 'clock-tick' : 'clock-tick is-five', x1, y1, x2, y2 }));
    }
    for (let i = 0; i < 12; i++) {
      const [x, y] = at(101, i * 30);
      face.append(svgEl('text', { class: 'clock-num', x, y }, String(i || 12)));
      if (prefs.h24) { const [a, b] = at(76, i * 30); face.append(svgEl('text', { class: 'clock-num24', x: a, y: b }, i ? String(i + 12) : '00')); }
      if (prefs.labels) {
        const [a, b] = at(i % 6 ? 168 : 158, i * 30), lines = LABELS[i];
        lines.forEach((w, k) => face.append(svgEl('text', { class: 'clock-label', x: a, y: b + (lines.length > 1 ? k * 17 - 8 : 0) }, w)));
      }
    }
    if (!prefs.labels) face.append(svgEl('text', { class: 'clock-side', x: 48, y: -38 }, 'past'), svgEl('text', { class: 'clock-side', x: -48, y: -38 }, 'to'));
  }
  function setHand(g, angle, length) {
    const [x, y] = at(length, angle);
    g.firstChild.setAttribute('x2', x); g.firstChild.setAttribute('y2', y);
    g.lastChild.setAttribute('cx', x); g.lastChild.setAttribute('cy', y);
  }

  // ── Steps ──
  const steps = el('div', 'clock-steps');
  const back = button('btn btn-plain clock-back'), dice = button('btn btn-primary clock-dice', 'Surprise me'), on = button('btn btn-plain clock-on');
  back.append('◀', el('span', 'clock-long', ' Back')); on.append(el('span', 'clock-long', 'On '), '▶');
  back.setAttribute('aria-label', 'Back one step'); on.setAttribute('aria-label', 'On one step');
  back.addEventListener('click', () => setTime(stepFrom(t, prefs.snap, -1)));
  on.addEventListener('click', () => setTime(stepFrom(t, prefs.snap, 1)));
  dice.addEventListener('click', () => setTime(pickTime(prefs.snap, t)));
  const cog = button('cog clock-cog');
  cog.setAttribute('aria-label', 'Grown-ups: press and hold');
  cog.innerHTML = COG;
  const hint = el('p', 'clock-hint hidden', 'Hold the cog for 2 seconds.');
  hint.setAttribute('role', 'status');
  steps.append(back, dice, on, cog, hint);

  // ── The digital clock, 12-hour and 24-hour, and beside it the switch that changes both ──
  const digitalRow = el('div', 'clock-digital-row'), digital = el('div', 'clock-digital');
  const makeFace = (id, title) => {
    const box = el('div', 'clock-face'), digits = el('span', 'clock-digits');
    box.dataset.face = id;
    const text = el('div', 'clock-face-text');
    text.append(el('span', 'clock-face-title', title), digits);
    box.append(text);
    digital.append(box);
    return { box, digits };
  };
  const face12 = makeFace('12', '12-hour'), face24 = makeFace('24', '24-hour');
  const half = el('div', 'clock-seg clock-half-day');
  half.setAttribute('role', 'group');
  half.setAttribute('aria-label', 'Morning or after midday');
  const halfBtns = [['am', 'am, morning'], ['pm', 'pm, after midday']].map(([name, label], i) => {
    const b = button('clock-seg-btn clock-ampm', name);
    b.dataset.half = name;
    b.setAttribute('aria-label', label);
    b.addEventListener('click', () => setTime(t % 720 + i * 720));
    half.append(b);
    return b;
  });
  digitalRow.append(digital, half);

  // ── Cards ──
  const cardsBox = el('div', 'clock-cards');
  const cards = {};
  CARDS.forEach(({ id, title }) => {
    const b = button('clock-card');
    b.dataset.card = id;
    const main = el('span', 'clock-card-main'), icon = el('span', 'clock-card-icon');
    icon.innerHTML = SPEAKER;
    b.append(el('span', 'clock-card-title', title), main, icon);
    b.addEventListener('click', () => {
      open.add(id); render();
      const d = describe(t);
      if (canSay()) try { ctx.say(id === 'words' ? d.say : d.sayNumbers); } catch (e) { /* speech is a bonus */ }
    });
    cards[id] = { box: b, main, icon };
    cardsBox.append(b);
  });

  // ── Day strip ──
  const strip = el('div', 'clock-strip');
  strip.setAttribute('aria-hidden', 'true');
  const bar = el('div', 'clock-strip-bar'), marker = el('span', 'clock-strip-mark'), ticks = el('div', 'clock-strip-ticks');
  bar.append(marker);
  ['midnight', '6 am', 'midday', '6 pm', 'midnight'].forEach(x => ticks.append(el('span', '', x)));
  strip.append(bar, ticks);
  root.append(snapBox, stage, digitalRow, cardsBox, strip, steps);
  container.replaceChildren(root);

  // ── Rendering ──
  const pieces = words => words.flatMap((w, i) => [i ? ' ' : '', w.kind ? el('span', `is-${w.kind}`, w.text) : w.text]);
  const waiting = id => prefs.cover && !open.has(id);
  function fillCard(id, words) {
    const c = cards[id], covered = waiting(id);
    c.box.classList.toggle('is-covered', covered);
    c.icon.classList.toggle('hidden', !canSay());
    c.main.replaceChildren(...(covered ? [ASK] : pieces(words)));
    // Long phrases get smaller letters, so a card never grows
    c.main.style.setProperty('--len', String(Math.max(14, c.main.textContent.length)));
  }
  // The digits always show, unless a grown-up hides them: then they wait for the numbers card
  function fillFace(face, { hour, minute }, half = '') {
    const hide = !prefs.digital && waiting('numbers');
    face.digits.replaceChildren(el('span', 'is-hour', hide ? NO_DIGITS : hour), ':', el('span', 'is-minute', hide ? NO_DIGITS : minute), ...(half ? [el('span', 'clock-digits-half', half)] : []));
    face.digits.classList.toggle('is-hidden', hide);
  }
  function render() {
    const d = describe(t), a = handAngles(t);
    root.dataset.time = String(t);
    setHand(hourHand, a.hour, HOUR_LEN); setHand(minuteHand, a.minute, MINUTE_LEN);
    arcEl.setAttribute('d', d.m === 0 ? '' : d.to ? arc(a.minute, 359.99) : arc(0, a.minute));
    arcEl.setAttribute('class', `clock-arc ${d.to ? 'is-to' : 'is-past'}`);
    fillCard('words', d.words); fillCard('numbers', d.numbers);
    fillFace(face12, d.digits12, d.pm ? 'pm' : 'am'); fillFace(face24, d.digits24);
    face24.box.classList.toggle('hidden', !prefs.h24);
    // The top of the 24-hour ring is 12 for the hour after midday, so it agrees with the digital clock
    const top24 = face.querySelector('.clock-num24');
    if (top24) top24.textContent = d.h === 12 ? '12' : '00';
    marker.style.left = `${t / DAY * 100}%`;
    snapBtns.forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.snap === prefs.snap)));
    halfBtns.forEach(b => b.setAttribute('aria-pressed', String((b.dataset.half === 'pm') === d.pm)));
    svg.setAttribute('aria-valuenow', t);
    svg.setAttribute('aria-valuetext', !waiting('words') ? d.say : prefs.digital ? `${d.digits12.hour}:${d.digits12.minute} ${d.pm ? 'pm' : 'am'}` : 'Say the time, then tap a card to check');
  }
  function setTime(next) {
    if (next === t) return;
    t = next; open = new Set(); render();
  }

  // ── Dragging: the hand turns as far as the finger does, so it never jumps and passing 12 moves the hour on ──
  function point(e) {
    const r = svg.getBoundingClientRect(), k = Math.max(VIEW_W / r.width, VIEW_H / r.height);
    const x = (e.clientX - r.left - r.width / 2) * k, y = (e.clientY - r.top - r.height / 2) * k;
    return { angle: mod(Math.atan2(x, -y) * 180 / Math.PI, 360), r: Math.hypot(x, y) };
  }
  svg.addEventListener('pointerdown', e => {
    if (drag || e.button !== 0) return;
    const p = point(e), a = handAngles(t);
    if (p.r < HUB) return;
    const toMinute = gap(p.angle, a.minute), toHour = gap(p.angle, a.hour);
    const hour = p.r < HOUR_ZONE && toHour < GRAB && (toHour <= toMinute || gap(a.minute, a.hour) < 20);
    if (!hour && toMinute > GRAB) return;
    drag = { id: e.pointerId, hand: hour ? 'hour' : 'minute', angle: p.angle, raw: t };
    try { svg.setPointerCapture(e.pointerId); } catch (err) { /* a lost capture only ends the drag early */ }
    root.classList.add('is-dragging');
  });
  svg.addEventListener('pointermove', e => {
    if (!drag || e.pointerId !== drag.id) return;
    const p = point(e);
    if (p.r < HUB) return;
    drag.raw = dragBy(drag.raw, drag.angle, p.angle, drag.hand); drag.angle = p.angle;
    const was = t;
    setTime(snapTo(drag.raw, prefs.snap));
    if (t !== was) buzz(Math.floor(t / 60) !== Math.floor(was / 60) ? HOUR_TICK_MS : TICK_MS);
  });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(type => svg.addEventListener(type, e => {
    if (drag && e.pointerId === drag.id) { drag = null; root.classList.remove('is-dragging'); }
  }));
  svg.addEventListener('keydown', e => {
    const dir = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
    if (!dir) return;
    e.preventDefault(); setTime(stepFrom(t, prefs.snap, dir));
  });

  // ── The cog: hold for 2 s; a short press says so ──
  const stopHold = () => { clearTimeout(holdTimer); holdTimer = null; cog.classList.remove('holding'); };
  const hideHint = () => { clearTimeout(hintTimer); hintTimer = null; hint.classList.add('hidden'); };
  function startHold(e) {
    if (e.type === 'keydown') { if (e.key !== 'Enter' && e.key !== ' ') return; e.preventDefault(); if (e.repeat) return; }
    if (e.type === 'pointerdown' && e.button !== 0) return;
    stopHold(); hideHint(); cog.classList.add('holding');
    holdTimer = setTimeout(() => { stopHold(); openPanel(); }, HOLD_MS);
  }
  function endHold(e) {
    if (e.type === 'keyup' && e.key !== 'Enter' && e.key !== ' ') return;
    if (!holdTimer) return;
    stopHold(); hint.classList.remove('hidden');
    hintTimer = setTimeout(hideHint, HINT_MS);
  }
  cog.addEventListener('pointerdown', startHold); cog.addEventListener('keydown', startHold);
  cog.addEventListener('pointerup', endHold); cog.addEventListener('keyup', endHold);
  ['pointerleave', 'pointercancel', 'blur'].forEach(type => cog.addEventListener(type, stopHold));
  cog.addEventListener('contextmenu', e => e.preventDefault());

  // ── Grown-ups panel: changing a setting keeps the time and covers the cards again ──
  function openPanel() {
    if (root.querySelector('.clock-panel')) return;
    const overlay = el('div', 'corner clock-panel');
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-labelledby', 'clock-panel-title');
    const panel = el('div', 'corner-panel');
    const title = el('h2', '', 'Grown-ups'); title.id = 'clock-panel-title';
    panel.append(title);
    [['cover', 'Cover answers'], ['digital', 'Show digital'], ['labels', 'Clock labels'], ['h24', '24-hour']].forEach(([key, name]) => {
      const b = button('btn btn-toggle clock-opt');
      b.dataset.opt = key;
      b.append(name, el('span', 'state'));
      b.setAttribute('aria-pressed', String(prefs[key]));
      b.addEventListener('click', () => {
        prefs = { ...prefs, [key]: !prefs[key] }; store();
        b.setAttribute('aria-pressed', String(prefs[key]));
        open = new Set(); drawFace(); render();
      });
      panel.append(b);
    });
    const doneBtn = button('btn btn-primary clock-done', 'Done');
    const close = () => { overlay.remove(); cog.focus(); };
    doneBtn.addEventListener('click', close);
    panel.append(doneBtn);
    overlay.append(panel);
    overlay.addEventListener('click', e => { if (e.target === overlay) close(); });
    overlay.addEventListener('keydown', e => {
      if (e.key === 'Escape') { e.stopPropagation(); close(); return; }
      if (e.key !== 'Tab') return;
      const all = [...panel.querySelectorAll('button')], first = all[0], last = all[all.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
    root.append(overlay);
    doneBtn.focus();
  }

  drawFace();
  render();
  return () => { stopHold(); hideHint(); drag = null; root.remove(); };
}

export default { id: 'clock', title: 'Clock', icon: 'img/clock.svg', mount };
