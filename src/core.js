'use strict';
// =====================================================================
//  CORE — constants, math helpers, catalogs, save data, input
// =====================================================================

// The view is always 216 pixels tall; its width follows the screen's shape
// (16:9 = 384 up to ~20:9 = 480) so wide phones fill the screen with no bars.
const VH = 216, TS = 16;
const VW = (() => {
  const w = window.innerWidth || 16, h = window.innerHeight || 9;
  const coarse = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
  // phones may boot in portrait before rotating: assume they'll be held sideways
  const ratio = coarse ? Math.max(w, h) / Math.min(w, h) : w / h;
  const v = Math.round((VH * ratio) / 2) * 2;
  return v < 384 ? 384 : v > 480 ? 480 : v;
})();
const STEP = 1 / 60;

// `?muted=1` (or `?mute=1`) keeps every sound silent for automated runs without
// touching the player's saved volume settings.
const IS_MUTED = /[?&](muted|mute)=1(?:[&#]|$)/.test((typeof location !== 'undefined' && location && location.search) || '');

const canvas = document.getElementById('game');
canvas.width = VW; canvas.height = VH;
const ctx = canvas.getContext('2d', { alpha: false });
ctx.imageSmoothingEnabled = false;

// ---------- math ----------
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;
const approach = (v, t, d) => (v < t ? Math.min(v + d, t) : Math.max(v - d, t));
const rand = (a = 0, b = 1) => a + Math.random() * (b - a);
const randi = (a, b) => Math.floor(a + Math.random() * (b - a + 1));
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const rectHit = (ax, ay, aw, ah, bx, by, bw, bh) => ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
const boxHit = (a, b) => rectHit(a.x, a.y, a.w, a.h, b.x, b.y, b.w, b.h);
const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
const easeInOut = (t) => -(Math.cos(Math.PI * t) - 1) / 2;
const easeOutBack = (t) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };

function mulberry32(seed) {
  return function () {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---------- colour (cached: repeat calls are a Map lookup, no allocation) ----------
// hexToRgb returns a shared, frozen [r, g, b] array: read it, never mutate it.
const RGB_CACHE = new Map();
const MIX_CACHE = new Map();   // a -> b -> t -> '#rrggbb'
const COLOR_CACHE_MAX = 4096;  // safety valve for callers that animate `t` continuously
let mixCacheSize = 0;
function hexToRgb(hex) {
  let c = RGB_CACHE.get(hex);
  if (c) return c;
  let s = String(hex).replace('#', '');
  if (s.length === 3 || s.length === 4) s = s[0] + s[0] + s[1] + s[1] + s[2] + s[2];
  const n = parseInt(s.slice(0, 6), 16) || 0;
  c = Object.freeze([(n >> 16) & 255, (n >> 8) & 255, n & 255]);
  if (RGB_CACHE.size >= COLOR_CACHE_MAX) RGB_CACHE.clear();
  RGB_CACHE.set(hex, c);
  return c;
}
const HEX2 = Array.from({ length: 256 }, (_, i) => (i < 16 ? '0' : '') + i.toString(16));
function rgbToHex(r, g, b) {
  return '#' + HEX2[clamp(Math.round(r), 0, 255)] + HEX2[clamp(Math.round(g), 0, 255)] + HEX2[clamp(Math.round(b), 0, 255)];
}
function mixColor(a, b, t) {
  let byB = MIX_CACHE.get(a);
  if (!byB) { byB = new Map(); MIX_CACHE.set(a, byB); }
  let byT = byB.get(b);
  if (!byT) { byT = new Map(); byB.set(b, byT); }
  let out = byT.get(t);
  if (out !== undefined) return out;
  const A = hexToRgb(a), B = hexToRgb(b);
  out = rgbToHex(lerp(A[0], B[0], t), lerp(A[1], B[1], t), lerp(A[2], B[2], t));
  if (++mixCacheSize > COLOR_CACHE_MAX) { MIX_CACHE.clear(); mixCacheSize = 1; byB = new Map(); MIX_CACHE.set(a, byB); byT = new Map(); byB.set(b, byT); }
  byT.set(t, out);
  return out;
}
function shade(hex, amt) { return amt >= 0 ? mixColor(hex, '#ffffff', amt) : mixColor(hex, '#000000', -amt); }

function formatTime(sec, withMs = true) {
  if (sec == null || !isFinite(sec)) return '--:--';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  const cs = Math.floor((sec % 1) * 100);
  const base = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  return withMs ? `${base}.${String(cs).padStart(2, '0')}` : base;
}

// ---------- catalogs ----------
const CHAR_IDS = ['mossy', 'pip', 'ember', 'bruno', 'luna', 'quill', 'coral', 'zap', 'nyx', 'golden'];
const MAX_CHARMS = 2;
const CHARMS = [
  { id: 'heart', name: 'VITAL HEART', cost: 25, col: '#ff4d6d', desc: '+1 MAX HEART FOR EVERY CLIMBER.' },
  { id: 'magnet', name: 'GEM LOCKET', cost: 35, col: '#4ae0ff', desc: 'GENTLY PULLS NEARBY GEMS TOWARD YOU.' },
  { id: 'feather', name: 'LIGHTSTEP', cost: 40, col: '#a6f27c', desc: 'HIGHER JUMP & FASTER AIR CONTROL.' },
  { id: 'swift', name: 'QUICK CHARGE', cost: 45, col: '#ffd84a', desc: '35% FASTER ABILITY COOLDOWNS & SUPER.' },
  { id: 'crown', name: 'COMBO CROWN', cost: 50, col: '#ff9a2a', desc: 'DOUBLE GEM WALLET REWARDS ON COMBOS.' },
  { id: 'aegis', name: 'START SHIELD', cost: 60, col: '#6aa8ff', desc: 'BEGIN EVERY LEVEL WITH A BUBBLE SHIELD.' },
];
const HATS = [
  { id: 'sprout', name: 'LEAF SPROUT', cost: 15, col: '#7aff9a', desc: 'A CHEERFUL LITTLE SPROUT.' },
  { id: 'shades', name: 'COOL SHADES', cost: 25, col: '#4ae0ff', desc: 'TOO COOL FOR STORM CLOUDS.' },
  { id: 'wizard', name: 'STAR WIZARD', cost: 35, col: '#c08aff', desc: 'POINTY HAT OF PURE MAGIC.' },
  { id: 'viking', name: 'HORNED HELM', cost: 40, col: '#d8e0f0', desc: 'FOR FEARLESS MOUNTAIN CLIMBERS.' },
  { id: 'halo', name: 'SKY HALO', cost: 55, col: '#fff4b0', desc: 'FLOATS SOFTLY ABOVE YOUR HEAD.' },
  { id: 'crown', name: 'ROYAL CROWN', cost: 75, col: '#ffd84a', desc: 'FIT FOR THE MOUNTAIN CHAMPION.' },
];
const TROPHIES = [
  { id: 'first_clear', name: 'FIRST STEPS', desc: 'CLEAR YOUR FIRST LEVEL.', col: '#a6f27c' },
  { id: 'boss1', name: 'HORN BREAKER', desc: "DEFEAT BRAMBLEHORN IN THE HOLLOW.", col: '#7ad85a' },
  { id: 'boss2', name: 'FIRE TAMER', desc: 'COOL DOWN IGNIS IN THE CRUCIBLE.', col: '#ff9a2a' },
  { id: 'boss3', name: 'ICE BREAKER', desc: "THAW THE FROSTQUEEN'S SPIRE.", col: '#8ad8ff' },
  { id: 'summit', name: 'TOP OF THE WORLD', desc: 'DEFEAT STORMBEAK AT THE SUMMIT.', col: '#ffd84a' },
  { id: 'combo5', name: 'BOUNCE HOUSE', desc: 'STOMP 5 FOES IN ONE COMBO.', col: '#ff6ad5' },
  { id: 'relic1', name: 'TREASURE HUNTER', desc: 'FIND A HIDDEN GOLDEN RELIC.', col: '#ffe066' },
  { id: 'relic_all', name: 'RELIC KEEPER', desc: 'FIND EVERY GOLDEN RELIC.', col: '#fff4b0' },
  { id: 'shopper', name: 'WINDOW SHOPPER', desc: 'BUY A CHARM OR A HAT.', col: '#4ae0ff' },
  { id: 'untouchable', name: 'UNTOUCHABLE', desc: 'CLEAR A LEVEL WITHOUT GETTING HIT.', col: '#6aa8ff' },
  { id: 'speedrun', name: 'SPEED CLIMBER', desc: 'BEAT A LEVEL UNDER ITS PAR TIME.', col: '#ff4d6d' },
  { id: 'boss_rush', name: 'BOSS RUSH', desc: 'BEAT EVERY BOSS BACK TO BACK.', col: '#c08aff' },
];
// newly unlocked trophies wait here (oldest first) until the UI shows a toast
const trophyQueue = [];

// ---------- save data ----------
const SAVE_KEY = 'mossys-climb-save-v2';
// where each level of the 10-level mountain (v1.2) sits on the 14-level one
const MAP10 = [0, 1, 2, 4, 5, 8, 9, 10, 12, 13];
const Save = {
  data: null,
  defaults() {
    return {
      version: 3,
      layout: 14,
      unlocked: 1,
      char: 'mossy',
      secret: false,
      seenIntro: false,
      levels: {},
      totalDeaths: 0,
      wallet: 0,
      relics: {},
      ownedCharms: [],
      equippedCharms: [],
      ownedHats: [],
      hat: null,
      trophies: {},
      bossRushBest: null,
      settings: {
        music: 0.55, sfx: 0.8, shake: !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches, timer: false, assist: false, peril: false,
        touch: 'auto', touchSize: 1, vibrate: true, touchMode: 'dpad', particles: 'high', minimap: true,
      },
    };
  },
  load() {
    let d = null;
    try { d = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'); } catch (e) { d = null; }
    const def = this.defaults();
    if (!d || typeof d !== 'object' || Array.isArray(d)) d = def;
    if (!d.levels || typeof d.levels !== 'object') d.levels = {};
    // saves from the 8-level mountain: move progress onto the 10-level one
    if (!d.layout) {
      const MAP8 = [0, 1, 2, 4, 5, 6, 8, 9], old = d.levels, lv = {};
      for (const k in old) { const n = MAP8[k]; if (n != null && old[k]) lv[n] = { ...old[k], gems: [], stars: [!!old[k].done, false, !!(old[k].stars && old[k].stars[2])] }; }
      d.levels = lv;
      d.unlocked = Math.max(1, (MAP8[Math.max(0, (d.unlocked || 1) - 1)] || 0) + 1);
      d.layout = 10;
    }
    // saves from the 10-level mountain: same levels, new neighbours (bosses & new worlds slot in)
    if (d.layout === 10) {
      const old = d.levels, lv = {};
      for (const k in old) { const n = MAP10[k]; if (n != null && old[k]) lv[n] = old[k]; }
      d.levels = lv;
      d.unlocked = Math.max(1, (MAP10[clamp((d.unlocked || 1) - 1, 0, MAP10.length - 1)] || 0) + 1);
      d.layout = 14;
    }
    const legacy = !(d.version >= 3);
    for (const k in def) if (!(k in d)) d[k] = def[k];
    if (!d.settings || typeof d.settings !== 'object') d.settings = def.settings;
    for (const k in def.settings) if (!(k in d.settings)) d.settings[k] = def.settings[k];
    // sanitise everything the shop / wardrobe / trophy case reads
    if (!CHAR_IDS.includes(d.char)) d.char = 'mossy';
    d.unlocked = clamp(Math.floor(Number(d.unlocked) || 1), 1, 14);
    const arr = (v) => (Array.isArray(v) ? v : []);
    const map = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
    d.relics = map(d.relics); d.trophies = map(d.trophies);
    d.ownedCharms = arr(d.ownedCharms).filter((id, i, a) => CHARMS.some((c) => c.id === id) && a.indexOf(id) === i);
    d.equippedCharms = arr(d.equippedCharms).filter((id, i, a) => d.ownedCharms.includes(id) && a.indexOf(id) === i).slice(0, MAX_CHARMS);
    d.ownedHats = arr(d.ownedHats).filter((id, i, a) => HATS.some((h) => h.id === id) && a.indexOf(id) === i);
    if (d.hat != null && !d.ownedHats.includes(d.hat)) d.hat = null;
    d.wallet = Math.max(0, Math.floor(Number(d.wallet) || 0));
    if (d.bossRushBest != null && !(Number(d.bossRushBest) > 0)) d.bossRushBest = null;
    // returning climbers start the shop with the gems they already gathered
    if (legacy) for (const k in d.levels) { const g = d.levels[k] && d.levels[k].gems; if (Array.isArray(g)) d.wallet += g.length; }
    d.version = 3;
    this.data = d;
  },
  write() {
    if (this._timer) { clearTimeout(this._timer); this._timer = 0; }
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(this.data)); } catch (e) { /* storage unavailable */ }
  },
  // coalesce bursts of small changes (gem pickups) into one write
  writeSoon() {
    if (this._timer) return;
    try { this._timer = setTimeout(() => { this._timer = 0; this.write(); }, 400) || 0; } catch (e) { this._timer = 0; }
    if (!this._timer) this.write();
  },
  level(i) {
    if (!this.data.levels[i]) this.data.levels[i] = { done: false, best: null, gems: [], deaths: 0, stars: [false, false, false] };
    return this.data.levels[i];
  },
  // is this charm equipped (i.e. is its effect active)?
  hasCharm(id) { return this.data.equippedCharms.includes(id); },
  ownsCharm(id) { return this.data.ownedCharms.includes(id); },
  ownsHat(id) { return this.data.ownedHats.includes(id); },
  addWallet(n) {
    n = Math.round(Number(n) || 0);
    if (!n) return this.data.wallet;
    this.data.wallet = Math.max(0, this.data.wallet + n);
    this.writeSoon();
    return this.data.wallet;
  },
  totalStars() {
    let n = 0;
    for (const k in this.data.levels) { const s = this.data.levels[k] && this.data.levels[k].stars; if (s) for (const v of s) if (v) n++; }
    return n;
  },
  totalRelics() {
    let n = 0;
    for (const k in this.data.relics) if (this.data.relics[k]) n++;
    return n;
  },
  // returns true only the first time; the trophy is queued for the UI toast
  unlockTrophy(id) {
    if (this.data.trophies[id]) return false;
    const t = TROPHIES.find((x) => x.id === id);
    if (!t) return false;
    this.data.trophies[id] = Date.now();
    trophyQueue.push(t);
    this.write();
    return true;
  },
  reset() {
    const keepSettings = this.data.settings;
    this.data = this.defaults();
    this.data.settings = keepSettings;
    trophyQueue.length = 0;
    this.write();
  },
};
Save.load();
const settings = () => Save.data.settings;

// ---------- input ----------
const Input = (() => {
  const KEYMAP = {
    left: ['ArrowLeft', 'KeyA'],
    right: ['ArrowRight', 'KeyD'],
    up: ['ArrowUp', 'KeyW'],
    down: ['ArrowDown', 'KeyS'],
    jump: ['Space', 'KeyZ', 'KeyK', 'ArrowUp', 'KeyW'],
    action: ['KeyX', 'KeyJ', 'KeyC', 'ShiftLeft', 'ShiftRight'],
    super: ['KeyQ', 'KeyE', 'KeyV'],
    confirm: ['Enter', 'NumpadEnter', 'Space', 'KeyZ'],
    back: ['Escape', 'Backspace', 'KeyX'],
    pause: ['Escape', 'KeyP', 'Enter'],
    retry: ['KeyR'],
    mute: ['KeyM'],
    fullscreen: ['KeyF'],
  };
  const PADMAP = {
    left: [14], right: [15], up: [12], down: [13],
    jump: [0], action: [2, 1, 5, 7], super: [3, 4, 6], confirm: [0], back: [1], pause: [9], retry: [8],
    mute: [], fullscreen: [],
  };
  const ACTIONS = Object.keys(KEYMAP);
  const keysDown = new Set();
  const keyLatch = new Set();
  const touchState = {};
  const touchLatch = new Set();
  const padLatchPrev = {};
  const cur = {}, prev = {}, pressed = {}, released = {};
  let anyPressed = false, anyLatch = false;
  // phones start in touch mode, so the very first screen already shows touch wording
  let device = window.matchMedia && window.matchMedia('(pointer: coarse)').matches ? 'touch' : 'kb';
  // drag: the finger has moved far enough that lifting it is not a tap; fdx/fdy: drag since
  // the last poll; swipe: {dx, dy} for one poll after a drag ends (all in game pixels)
  const pointer = { x: -1, y: -1, moved: false, clicked: false, down: false, active: false, drag: false, fdx: 0, fdy: 0, swipe: null };
  let clickLatch = false, swipeLatch = null, suppressUp = false;
  let downId = null, downCX = 0, downCY = 0, downX = 0, downY = 0, accDX = 0, accDY = 0, lastX = 0, lastY = 0;
  let onAnyInput = null;

  // every finger / mouse button currently on the touch pad: key -> { x, y, y0 }
  const contacts = new Map();
  let padRefresh = null;     // set by bindTouchPad: re-evaluates the pad after contacts change
  const TOUCH_ACTS = ['left', 'right', 'down', 'jump', 'action', 'super', 'pause', 'retry'];
  function releaseTouches() {
    contacts.clear();
    for (const a of TOUCH_ACTS) touchState[a] = false;
    if (padRefresh) padRefresh(true);
  }

  const PREVENT = new Set(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space', 'Backspace']);
  window.addEventListener('keydown', (e) => {
    if (PREVENT.has(e.code)) e.preventDefault();
    if (e.repeat) return;
    keysDown.add(e.code); keyLatch.add(e.code); anyLatch = true;
    if (e.isTrusted) device = 'kb';
    if (onAnyInput) onAnyInput();
  });
  window.addEventListener('keyup', (e) => { keysDown.delete(e.code); });
  window.addEventListener('blur', () => { keysDown.clear(); releaseTouches(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { keysDown.clear(); releaseTouches(); } });

  // Pointer for menus and HUD buttons. It listens on the whole window so taps on the dark
  // bars beside the canvas still count (clamped to the nearest edge). A mouse clicks on press;
  // a finger "clicks" on release, and only if it didn't drag, so lists can be swiped.
  const DRAG_PX = 10;
  function toLogical(e) {
    const r = canvas.getBoundingClientRect();
    if (!r.width || !r.height) return { x: pointer.x, y: pointer.y };
    return { x: clamp(((e.clientX - r.left) / r.width) * VW, 0, VW - 1), y: clamp(((e.clientY - r.top) / r.height) * VH, 0, VH - 1) };
  }
  const onPad = (e) => e.target && e.target.closest && e.target.closest('#touch');
  window.addEventListener('pointermove', (e) => {
    if (downId !== null && e.pointerId !== downId) return;
    const p = toLogical(e); pointer.x = p.x; pointer.y = p.y; pointer.moved = true;
    if (e.pointerType === 'mouse') pointer.active = true;
    if (downId === null) return;
    if (!pointer.drag && Math.hypot(e.clientX - downCX, e.clientY - downCY) > DRAG_PX) pointer.drag = true;
    if (pointer.drag) { accDX += p.x - lastX; accDY += p.y - lastY; }
    lastX = p.x; lastY = p.y;
  });
  window.addEventListener('pointerdown', (e) => {
    if (onPad(e) || downId !== null) return;
    const p = toLogical(e); pointer.x = p.x; pointer.y = p.y;
    downId = e.pointerId; downCX = e.clientX; downCY = e.clientY; downX = lastX = p.x; downY = lastY = p.y;
    pointer.down = true; pointer.drag = false; suppressUp = false; anyLatch = true;
    pointer.active = true;
    if (e.pointerType === 'mouse') clickLatch = true;
    else device = 'touch';
    if (onAnyInput) onAnyInput();
  });
  const endPointer = (e, cancelled) => {
    if (e.pointerId !== downId) return;
    downId = null; pointer.down = false;
    if (pointer.drag) swipeLatch = { dx: pointer.x - downX, dy: pointer.y - downY };
    else if (e.pointerType !== 'mouse' && !suppressUp && !cancelled) clickLatch = true;
    pointer.drag = false;
  };
  window.addEventListener('pointerup', (e) => endPointer(e, false));
  window.addEventListener('pointercancel', (e) => endPointer(e, true));
  window.addEventListener('contextmenu', (e) => e.preventDefault());

  // On-screen controls. Rather than demanding exact button hits, the screen is split into
  // forgiving zones. Left ~44% is movement: left/right is decided by which side of the gap
  // between the two arrows the thumb is on (so it can rock or slide between them), and DOWN
  // is either the ▼ pill above the arrows or sliding the thumb 28px down from where it landed.
  // The lower right is JUMP everywhere except the POWER and SUPER buttons; PAUSE and RETRY sit
  // top-right. Every contact is re-evaluated on every event, so multi-touch and sliding fingers
  // just work. Real fingers come in as Touch Events; mouse/pen (touch controls forced 'on' on a
  // desktop) come in as Pointer Events — pointer events from fingers are ignored so nothing
  // double-fires.
  const PULL_PX = 28;
  function bindTouchPad(root) {
    if (!root || !root.addEventListener) return;
    const el = (id) => document.getElementById(id);
    const btn = {
      left: el('b-left'), right: el('b-right'), down: el('b-down'), jump: el('b-jump'),
      action: el('b-act'), super: el('b-super'), pause: el('b-pause'), retry: el('b-retry'),
    };
    const nub = el('touch-nub');
    const NONE = { l: 0, t: 0, r: -1, b: -1 };
    const box = (e, pad = 0) => {
      if (!e) return NONE;
      const r = e.getBoundingClientRect();
      if (!r.width || !r.height) return NONE;   // hidden (display: none)
      return { l: r.left - pad, t: r.top - pad, r: r.right + pad, b: r.bottom + pad };
    };
    const inside = (x, y, R) => x >= R.l && x <= R.r && y >= R.t && y <= R.b;
    // button rectangles are cached; refreshed on every new contact, on resize, and every 250ms
    let boxes = null, boxesAt = 0;
    const now = () => Date.now();
    const getBoxes = (force) => {
      if (!force && boxes && now() - boxesAt < 250) return boxes;
      boxesAt = now();
      boxes = {
        L: box(btn.left), R: box(btn.right), D: box(btn.down, 8), A: box(btn.action, 12),
        S: box(btn.super, 10), P: box(btn.pause, 10), Rt: box(btn.retry, 10),
      };
      return boxes;
    };
    window.addEventListener('resize', () => { boxes = null; });
    window.addEventListener('orientationchange', () => { boxes = null; });

    let nubOn = false;
    const showNub = (x, y) => {
      if (!nub) return;
      nub.style.transform = `translate3d(${Math.round(x)}px, ${Math.round(y)}px, 0) translate(-50%, -50%)`;
      if (!nubOn) { nubOn = true; nub.classList.add('on'); }
    };
    const hideNub = () => { if (nub && nubOn) { nubOn = false; nub.classList.remove('on'); } };

    const evaluate = (fresh) => {
      const W = window.innerWidth, H = window.innerHeight;
      const B = getBoxes(fresh);
      const mid = B.L.r >= B.L.l && B.R.r >= B.R.l ? (B.L.r + B.R.l) / 2 : W * 0.15;
      const next = {};
      let nubAt = null;
      for (const c of contacts.values()) {
        const x = c.x, y = c.y;
        if (inside(x, y, B.P)) { next.pause = true; continue; }
        if (inside(x, y, B.Rt)) { next.retry = true; continue; }
        if (x < W * 0.44) {
          if (c.y0 < H * 0.28) continue;          // landed up in the HUD: not movement
          if (!nubAt) nubAt = c;
          if (inside(x, y, B.D)) { next.down = true; c.y0 = y; continue; }   // re-anchor on the pill
          if (x < mid) next.left = true; else next.right = true;
          if (y - c.y0 > PULL_PX) next.down = true;
        } else if (y > H * 0.24) {
          if (inside(x, y, B.S)) next.super = true;
          else if (inside(x, y, B.A)) next.action = true;
          else next.jump = true;
        }
      }
      if (nubAt) showNub(nubAt.x, nubAt.y); else hideNub();
      for (const a of TOUCH_ACTS) {
        const on = !!next[a];
        if (on && !touchState[a]) {
          touchLatch.add(a);
          if ((a === 'jump' || a === 'action' || a === 'super') && Save.data.settings.vibrate) buzz(a === 'super' ? 22 : 10);
        }
        touchState[a] = on;
        if (btn[a] && btn[a].classList.contains('on') !== on) btn[a].classList.toggle('on', on);
      }
    };
    padRefresh = (clearOnly) => {
      if (clearOnly) {
        hideNub();
        for (const a of TOUCH_ACTS) if (btn[a]) btn[a].classList.remove('on');
        return;
      }
      evaluate(false);
    };
    const touched = () => {
      device = 'touch'; anyLatch = true;
      if (onAnyInput) onAnyInput();
    };

    // ---- touch events (real fingers) ----
    const onTouch = (e) => {
      if (e.cancelable) e.preventDefault();
      const fresh = e.type === 'touchstart';
      if (fresh) for (const t of e.changedTouches) contacts.set('t' + t.identifier, { x: t.clientX, y: t.clientY, y0: t.clientY });
      else if (e.type === 'touchmove') for (const t of e.changedTouches) { const c = contacts.get('t' + t.identifier); if (c) { c.x = t.clientX; c.y = t.clientY; } }
      else for (const t of e.changedTouches) contacts.delete('t' + t.identifier);
      // drop fingers the browser no longer reports (a lost touchend must never stick a button)
      const live = new Set();
      for (const t of e.touches) live.add('t' + t.identifier);
      for (const k of [...contacts.keys()]) if (k[0] === 't' && !live.has(k)) contacts.delete(k);
      evaluate(fresh);
      touched();
    };
    for (const ev of ['touchstart', 'touchmove', 'touchend', 'touchcancel']) root.addEventListener(ev, onTouch, { passive: false });

    // ---- pointer events (mouse / pen when touch controls are forced on) ----
    const onPointer = (e) => {
      if (e.pointerType === 'touch') return;     // handled by the touch events above
      const k = 'p' + e.pointerId;
      if (e.type === 'pointerdown') {
        if (e.button != null && e.button > 0) return;
        if (e.cancelable) e.preventDefault();
        contacts.set(k, { x: e.clientX, y: e.clientY, y0: e.clientY });
        try { if (e.target && e.target.setPointerCapture) e.target.setPointerCapture(e.pointerId); } catch (err) { /* not capturable */ }
        evaluate(true);
        touched();
      } else if (e.type === 'pointermove') {
        const c = contacts.get(k);
        if (!c) return;
        c.x = e.clientX; c.y = e.clientY;
        evaluate(false);
      } else if (contacts.delete(k)) {
        evaluate(false);
      }
    };
    for (const ev of ['pointerdown', 'pointermove', 'pointerup', 'pointercancel', 'lostpointercapture']) root.addEventListener(ev, onPointer);
  }

  function pollPad(curOut, latchOut) {
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    for (const gp of pads) {
      if (!gp || !gp.connected) continue;
      const ax = gp.axes[0] || 0, ay = gp.axes[1] || 0;
      for (const a of ACTIONS) {
        let v = PADMAP[a].some((i) => gp.buttons[i] && gp.buttons[i].pressed);
        if (a === 'left' && ax < -0.45) v = true;
        if (a === 'right' && ax > 0.45) v = true;
        if (a === 'up' && ay < -0.6) v = true;
        if (a === 'down' && ay > 0.6) v = true;
        if (v) {
          curOut[a] = true;
          if (!padLatchPrev[gp.index + a]) { latchOut.add(a); device = 'pad'; if (onAnyInput) onAnyInput(); }
        }
        padLatchPrev[gp.index + a] = v;
      }
    }
  }

  function poll() {
    const padCur = {}; const padLatch = new Set();
    pollPad(padCur, padLatch);
    anyPressed = anyLatch || padLatch.size > 0;
    anyLatch = false;
    for (const a of ACTIONS) {
      const k = KEYMAP[a].some((c) => keysDown.has(c));
      const t = !!touchState[a];
      const now = k || t || !!padCur[a];
      const latched = KEYMAP[a].some((c) => keyLatch.has(c)) || touchLatch.has(a) || padLatch.has(a);
      pressed[a] = (now && !prev[a]) || latched;
      released[a] = !now && prev[a];
      prev[a] = now;
      cur[a] = now;
    }
    keyLatch.clear(); touchLatch.clear();
    pointer.clicked = clickLatch; clickLatch = false;
    pointer.swipe = swipeLatch; swipeLatch = null;
    pointer.fdx = accDX; pointer.fdy = accDY; accDX = accDY = 0;
  }

  function consume(a) { pressed[a] = false; }
  // a finger still down when the screen changes must not "click" the next screen on release
  function clearAll() {
    for (const a of ACTIONS) { pressed[a] = false; }
    pointer.clicked = false; pointer.swipe = null; anyPressed = false;
    if (pointer.down) suppressUp = true;
  }

  return {
    poll, consume, clearAll, bindTouchPad, releaseTouches, pointer,
    held: cur, pressed, released,
    get any() { return anyPressed; },
    get device() { return device; },
    set onAny(fn) { onAnyInput = fn; },
    hasTouch: ('ontouchstart' in window) || (navigator.maxTouchPoints > 0),
  };
})();

// Short vibration on supporting devices (silently ignored elsewhere)
function buzz(ms) { try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) { /* unsupported */ } }

// Human-readable control names for the current input device
function keyName(action) {
  const d = Input.device;
  if (d === 'pad') return { jump: 'A', action: 'X', super: 'Y', pause: 'START', confirm: 'A', back: 'B', retry: 'SELECT', down: 'DOWN', drop: 'HOLD DOWN AND PRESS A' }[action] || action.toUpperCase();
  if (d === 'touch') return { jump: '▲', action: powerButtonLabel() || 'POWER', super: 'SUPER', pause: 'II', confirm: 'TAP', back: 'BACK', retry: 'RETRY', down: 'DOWN', drop: 'TAP ▼ + ▲' }[action] || action.toUpperCase();
  return { jump: 'SPACE', action: 'X', super: 'E', pause: 'ESC', confirm: 'ENTER', back: 'ESC', retry: 'R', down: 'DOWN', drop: 'HOLD DOWN AND PRESS SPACE' }[action] || action.toUpperCase();
}
const touchUI = () => Input.device === 'touch';
// one-word label for the on-screen power button (every climber has an active power)
const POWER_LABELS = { grip: 'TONGUE', double: 'GUST', dash: 'DASH', slam: 'SLAM', glide: 'BLINK', roll: 'ROLL', bubble: 'BUBBLE', zap: 'ZAP', swoop: 'SWOOP', all: 'TONGUE' };
function powerButtonLabel(id) {
  const c = charById(id || (typeof player !== 'undefined' && player && player.char ? player.char.id : Save.data.char));
  return (c && POWER_LABELS[c.ability]) || 'POWER';
}
