// =====================================================================
//  UI — screen manager, menus, title / map / climbers / shop / trophies
//  / options / pause / clear screens, trophy toasts, touch overlay sync
// =====================================================================
const UiState = { walletStart: 0 };

const Screens = {
  stack: [], fade: 0, fadeDir: 0, pending: null, toast: null,
  get top() { return this.stack[this.stack.length - 1]; },
  go(screen, ...args) {
    if (this.fadeDir === 1) return;
    this.pending = () => { if (screen === PlayScreen) UiState.walletStart = Save.data.wallet; this.stack = [screen]; screen.enter && screen.enter(...args); };
    this.fadeDir = 1;
  },
  now(screen, ...args) { if (screen === PlayScreen) UiState.walletStart = Save.data.wallet; this.stack = [screen]; screen.enter && screen.enter(...args); },
  open(screen, ...args) { this.stack.push(screen); screen.enter && screen.enter(...args); },
  close() { this.stack.pop(); const t = this.top; if (t && t.resume) t.resume(); },
  update(dt) {
    // trophy toasts run on their own clock, even through screen fades
    if (!this.toast && typeof trophyQueue !== 'undefined' && trophyQueue.length) {
      this.toast = { trophy: trophyQueue.shift(), t: 0 };
      Sound.sfx('trophy');
    }
    if (this.toast) { this.toast.t += dt; if (this.toast.t >= 3.2) this.toast = null; }
    if (this.fadeDir) {
      this.fade = clamp(this.fade + this.fadeDir * dt * 4.5, 0, 1);
      if (this.fadeDir === 1 && this.fade >= 1) { const p = this.pending; this.pending = null; if (p) p(); this.fadeDir = -1; Input.clearAll(); }
      else if (this.fadeDir === -1 && this.fade <= 0) this.fadeDir = 0;
      if (this.fadeDir === 1) return;
    }
    const t = this.top; if (t) t.update(dt);
  },
  render() {
    for (const s of this.stack) s.render();
    if (this.fade > 0) { ctx.globalAlpha = this.fade; ctx.fillStyle = '#0a0812'; ctx.fillRect(0, 0, VW, VH); ctx.globalAlpha = 1; }
    if (this.toast) drawTrophyToast(this.toast);
  },
};

function drawTrophyToast(T) {
  const k = T.t;
  const slide = k < 0.3 ? easeOutCubic(k / 0.3) : k > 2.85 ? 1 - easeInOut(clamp((k - 2.85) / 0.35, 0, 1)) : 1;
  const tr = T.trophy || {};
  const text = `🏆 TROPHY UNLOCKED: ${tr.name || ''}`;
  const w = Font.width(text) + 22, h = 17;
  const x = Math.round(VW / 2 - w / 2), y = Math.round(lerp(-h - 3, 4, slide));
  const col = tr.col || '#ffd84a';
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(x + 2, y + 2, w, h);
  panel(x, y, w, h, col, 0.94);
  // a glint sweeping across the plate
  const gx = x + ((k * 160) % (w + 40)) - 20;
  ctx.fillStyle = 'rgba(255,255,255,0.10)'; ctx.fillRect(Math.round(gx), y + 1, 6, h - 2);
  Font.draw(text, VW / 2, y + 5, { color: '#ffd84a', align: 'center', outline: true });
}

// ---------------------------------------------------------------------
//  Small shared helpers
// ---------------------------------------------------------------------
// the pixel font has no '&' glyph
const uiTxt = (s) => String(s == null ? '' : s).replace(/&/g, '+');
const uiVal = (v) => (typeof v === 'function' ? v() : v);
// soft additive glow from art.js; silently skipped if the glow stamps are not built
function uiGlow(kind, x, y, r, a = 1) { if (typeof glow === 'function' && ART.glow && ART.glow[kind]) glow(kind, x, y, r, a); }

// leave an overlay (opened on top of another screen) or fade to a fresh screen
function leaveTo(back) {
  const st = Screens.stack;
  if (st.length > 1 && st[st.length - 2] === back) Screens.close();
  else Screens.go(back || TitleScreen);
}

// a climber sprite (18x19 incl. outline) at x,y scaled k, with the equipped hat
// placed exactly where player.js puts it in game
function drawClimber(s, x, y, k = 1, hatId = null, flip = false, alpha = 1) {
  const img = flip ? s.f : s.c;
  if (alpha !== 1) ctx.globalAlpha = alpha;
  ctx.drawImage(img, Math.round(x), Math.round(y), img.width * k, img.height * k);
  const hat = hatId && ART.hats && ART.hats[hatId];
  if (hat) {
    const hw = hat.w * k, hh = hat.h * k;
    const hx = x + 9 * k - hw / 2, hy = y + (hatId === 'shades' ? 5 : -4) * k;
    ctx.drawImage(flip ? hat.f : hat.c, Math.round(hx), Math.round(hy), Math.round(hw), Math.round(hh));
  }
  if (alpha !== 1) ctx.globalAlpha = 1;
}

function levelHasRelic(i) {
  const lv = LEVELS[i];
  if (!lv) return false;
  if (lv._hasRelic == null) lv._hasRelic = !!lv.relic || (Array.isArray(lv.map) && lv.map.some((r) => String(r).includes('-')));
  return lv._hasRelic;
}
function relicTotal() {
  let n = 0;
  for (let i = 0; i < LEVELS.length; i++) if (levelHasRelic(i)) n++;
  return n || LEVELS.length;
}
const trophyCount = () => TROPHIES.filter((t) => Save.data.trophies[t.id]).length;

// swap the climber mid-level: keeps position, checkpoint, power-up and Super gauge
function swapClimberLive(id) {
  if (typeof setupPlayer !== 'function' || typeof player === 'undefined' || !player) return;
  const keep = { hearts: player.hearts, max: player.maxHearts, gauge: player.superGauge, power: player.power, shield: player.shield };
  setupPlayer(id);
  const gained = Math.max(0, player.maxHearts - (keep.max || 0));
  player.hearts = clamp((keep.hearts || 1) + gained, 1, player.maxHearts);
  player.superGauge = keep.gauge || 0;
  player.power = keep.power;
  player.shield = !!(keep.shield || player.shield);
  Object.assign(player, { abilCd: 0, dashCd: 0, rollCd: 0, rollT: 0, slam: 0, tongue: null, gliding: false, canDouble: true, canDash: true });
  if (typeof burst === 'function') burst(player.x + 5, player.y + 6, player.char.accent || '#ffd84a', 16, 70);
  if (typeof floatText === 'function') floatText(player.x + 5, player.y - 12, player.char.name, player.char.accent || '#ffd84a');
}

// ---------------------------------------------------------------------
//  Generic menu (keyboard, gamepad, mouse and touch)
//    mode 'center' : classic centred labels
//    mode 'pill'   : big rounded rows with an icon and a right-hand badge
//    mode 'split'  : settings rows, name left / value right
// ---------------------------------------------------------------------
class Menu {
  constructor(items, o = {}) { this.items = items; this.sel = 0; this.o = o; this.rects = []; this.t = 0; }
  get item() { return this.items[this.sel]; }
  move(d) {
    const n = this.items.length;
    for (let i = 0; i < n; i++) { this.sel = (this.sel + d + n) % n; if (!this.items[this.sel].disabled || !this.items[this.sel].disabled()) break; }
    Sound.sfx('move');
  }
  update(dt) {
    this.t += dt;
    const I = Input.pressed, it = this.item;
    if (I.up) this.move(-1);
    if (I.down) this.move(1);
    if (I.left && it.left) { it.left(); Sound.sfx('move'); }
    if (I.right && it.right) { it.right(); Sound.sfx('move'); }
    if (I.confirm && it.act && !(it.disabled && it.disabled())) { Sound.sfx('select'); it.act(); return; }
    const pt = Input.pointer;
    if (pt.moved || pt.clicked) {
      this.rects.forEach((r, i) => {
        if (!rectHit(pt.x, pt.y, 1, 1, r.x, r.y, r.w, r.h)) return;
        if (pt.moved && this.sel !== i) { this.sel = i; Sound.sfx('move'); }
        if (pt.clicked) {
          this.sel = i;
          const item = this.items[i];
          if (item.left && item.right) { if (pt.x < r.x + r.w / 2) item.left(); else item.right(); Sound.sfx('move'); }
          else if (item.act && !(item.disabled && item.disabled())) { Sound.sfx('select'); item.act(); }
          pt.clicked = false;
        }
      });
      pt.moved = false;
    }
  }
  render(cx, y, o = {}) {
    const gap = o.gap || 15, mode = o.mode || 'center';
    this.rects = [];
    this.items.forEach((it, i) => {
      const label = uiVal(it.label);
      const sel = i === this.sel;
      const dis = it.disabled && it.disabled();
      const yy = y + i * gap;
      if (mode === 'center') {
        const w = Font.width(label) + 24, hw = Math.max(w, o.hitW || 0);
        this.rects.push({ x: cx - hw / 2, y: yy - Math.floor((gap - 9) / 2) - 1, w: hw, h: gap });
        if (sel) {
          ctx.fillStyle = 'rgba(255,216,74,0.12)'; ctx.fillRect(Math.round(cx - w / 2), yy - 3, Math.round(w), 13);
          const bob = Math.round(Math.sin(this.t * 8) * 1.5);
          Font.draw('▶', cx - w / 2 + 2 + bob, yy, { color: '#ffd84a', outline: true });
          Font.draw('◀', cx + w / 2 - 6 - bob, yy, { color: '#ffd84a', outline: true });
        }
        Font.draw(label, cx, yy, { color: dis ? '#6a6080' : sel ? '#ffd84a' : o.color || '#ffffff', align: 'center', outline: true });
        return;
      }
      const w = o.hitW || 170, x0 = Math.round(cx - w / 2);
      const rh = o.rowH || gap - 1, ry = yy - Math.floor((rh - 7) / 2);
      this.rects.push({ x: x0, y: ry, w, h: rh });
      if (mode === 'pill') {
        const accent = it.col || '#ffd84a';
        ctx.fillStyle = sel ? 'rgba(255,216,74,0.20)' : 'rgba(255,255,255,0.05)'; ctx.fillRect(x0 + 1, ry, w - 2, rh);
        ctx.fillStyle = sel ? accent : 'rgba(255,255,255,0.14)';
        ctx.fillRect(x0 + 1, ry, w - 2, 1); ctx.fillRect(x0 + 1, ry + rh - 1, w - 2, 1); ctx.fillRect(x0, ry + 1, 1, rh - 2); ctx.fillRect(x0 + w - 1, ry + 1, 1, rh - 2);
        if (sel) { ctx.fillStyle = accent; ctx.fillRect(x0 + 1, ry + 1, 2, rh - 2); }
        const bob = sel ? Math.round(Math.sin(this.t * 8) * 1) : 0;
        if (it.icon) Font.draw(it.icon, x0 + 9 + bob, yy, { color: dis ? '#5a5470' : sel ? accent : it.iconCol || '#a8a0c0', outline: true });
        Font.draw(label, x0 + 22, yy, { color: dis ? '#6a6080' : sel ? '#ffd84a' : '#ffffff', outline: true });
        const b = it.badge && it.badge();
        if (b && b.text) Font.draw(b.text, x0 + w - 7, yy, { color: b.color || '#c8c0d8', align: 'right', outline: true });
        else if (sel) Font.draw('▶', x0 + w - 11 - bob, yy, { color: accent, outline: true });
      } else {
        // split: settings row
        if (sel) { ctx.fillStyle = 'rgba(255,216,74,0.14)'; ctx.fillRect(x0 + 3, ry, w - 6, rh); ctx.fillStyle = '#ffd84a'; ctx.fillRect(x0 + 3, ry, 2, rh); }
        else if (i % 2) { ctx.fillStyle = 'rgba(255,255,255,0.03)'; ctx.fillRect(x0 + 3, ry, w - 6, rh); }
        Font.draw(label, x0 + 12, yy, { color: dis ? '#6a6080' : sel ? '#ffd84a' : it.col || '#ffffff', outline: true });
        const v = it.value ? String(uiVal(it.value)) : '';
        const vc = (it.valueCol && it.valueCol()) || (sel ? '#ffffff' : '#a8e8ff');
        const rx = x0 + w - 12;
        const arrows = sel && it.left && it.right;
        const vx = arrows ? rx - 10 : rx;
        if (v) Font.draw(v, vx, yy, { color: vc, align: 'right', outline: true });
        if (it.bar) {
          const f = clamp(it.bar(), 0, 1), segs = 10, bw = 4;
          const bx = vx - Font.width(v) - 8 - segs * (bw + 1);
          for (let s = 0; s < segs; s++) { ctx.fillStyle = s < Math.round(f * segs) ? (sel ? '#ffd84a' : '#4ae0ff') : '#2a2640'; ctx.fillRect(bx + s * (bw + 1), yy + 1, bw, 5); }
        }
        if (arrows) {
          const bob = Math.round(Math.sin(this.t * 8) * 1);
          Font.draw('▶', rx - 3 + bob, yy, { color: '#ffd84a', outline: true });
          Font.draw('◀', vx - Font.width(v) - 9 - bob, yy, { color: '#ffd84a', outline: true });
        }
      }
    });
  }
}

function panel(x, y, w, h, border = '#4ae0ff', a = 0.86) {
  ctx.fillStyle = `rgba(16,12,28,${a})`; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = border; ctx.fillRect(x + 1, y, w - 2, 1); ctx.fillRect(x + 1, y + h - 1, w - 2, 1); ctx.fillRect(x, y + 1, 1, h - 2); ctx.fillRect(x + w - 1, y + 1, 1, h - 2);
  ctx.fillStyle = 'rgba(255,255,255,0.06)'; ctx.fillRect(x + 1, y + 1, w - 2, 1);
}
function hint(text) { Font.draw(text, VW / 2, VH - 11, { color: '#a8a0c0', align: 'center', outline: true }); }
function button(label, x, y, w, onClick, col = '#ffffff', h = 13) {
  const pt = Input.pointer;
  const hover = pt.active && rectHit(pt.x, pt.y, 1, 1, x, y, w, h);
  ctx.fillStyle = hover ? 'rgba(255,216,74,0.25)' : 'rgba(16,12,28,0.78)'; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = hover ? '#ffd84a' : 'rgba(255,255,255,0.12)'; ctx.fillRect(x, y, w, 1);
  ctx.fillStyle = hover ? '#ffd84a' : '#6a6090'; ctx.fillRect(x, y + h - 1, w, 1);
  Font.draw(label, x + w / 2, y + Math.floor((h - 7) / 2), { color: hover ? '#ffd84a' : col, align: 'center', outline: true });
  if (hover && pt.clicked) { pt.clicked = false; Sound.sfx('select'); onClick(); }
}
// a small rounded stat pill: [icon value]
function statPill(x, y, text, col, w) {
  const tw = w || Font.width(text) + 10;
  ctx.fillStyle = 'rgba(16,12,28,0.72)'; ctx.fillRect(x + 1, y, tw - 2, 11); ctx.fillRect(x, y + 1, tw, 9);
  ctx.fillStyle = col; ctx.globalAlpha = 0.55; ctx.fillRect(x + 1, y + 10, tw - 2, 1); ctx.globalAlpha = 1;
  Font.draw(text, x + 5, y + 2, { color: col, outline: true });
  return tw;
}

// Shared animated scenery for menus
const MenuBG = {
  bg: null, t: 0, x: 0,
  init() { if (!this.bg) this.bg = buildBackground('meadow'); },
  draw(dt = 0, dark = 0.0) {
    this.init();
    this.t += dt; this.x += dt * 14;
    const g = ctx.createLinearGradient(0, 0, 0, VH);
    g.addColorStop(0, '#3f9cf5'); g.addColorStop(1, '#b8e8ff');
    ctx.fillStyle = g; ctx.fillRect(0, 0, VW, VH);
    ctx.fillStyle = 'rgba(255,255,220,0.3)'; circle(VW - 74, 34, 18); ctx.fillStyle = '#fff4c0'; circle(VW - 74, 34, 12);
    for (let i = 0; i < 6; i++) {
      const c = ART.clouds[i % ART.clouds.length];
      const x = ((i * 97 + this.t * (4 + i)) % (VW + 100)) - 60;
      ctx.drawImage(c, Math.round(x), 12 + ((i * 29) % 60));
    }
    this.bg.layers.forEach((l) => {
      const y = VH - l.c.height + l.yOff;
      const ox = -Math.floor((this.x * l.f * 3) % l.c.width);
      for (let x = ox; x < VW; x += l.c.width) ctx.drawImage(l.c, x, y);
    });
    // grassy foreground strip
    ctx.fillStyle = '#5cc24a'; ctx.fillRect(0, VH - 20, VW, 4);
    ctx.fillStyle = '#a4ec7a'; ctx.fillRect(0, VH - 20, VW, 1);
    ctx.fillStyle = '#8a5a34'; ctx.fillRect(0, VH - 16, VW, 16);
    ctx.fillStyle = '#6a4224'; for (let x = 0; x < VW; x += 7) ctx.fillRect(x + ((x * 13) % 5), VH - 10 + ((x * 7) % 6), 2, 2);
    if (dark) { ctx.fillStyle = `rgba(10,8,20,${dark})`; ctx.fillRect(0, 0, VW, VH); }
  },
};

// ---------------------------------------------------------------------
//  Title
// ---------------------------------------------------------------------
const TitleScreen = {
  started: false, t: 0, hops: new Array(10).fill(0), hopV: new Array(10).fill(0), msg: null,
  enter() {
    this.t = 0; this.msg = null;
    const D = () => Save.data;
    this.menu = new Menu([
      { icon: '▲', col: '#7aff9a', label: () => (D().levels[0] && D().levels[0].done ? 'CONTINUE CLIMB' : 'START CLIMB'),
        badge: () => (D().levels[0] && D().levels[0].done ? { text: `LV ${Math.min(D().unlocked, LEVELS.length)}`, color: '#7aff9a' } : null),
        act: () => { if (!D().seenIntro) Screens.go(StoryScreen, 'intro'); else Screens.go(MapScreen); } },
      { icon: '♥', col: '#ff7aa8', label: 'CLIMBERS',
        badge: () => ({ text: `${CHARACTERS.filter((c) => charUnlocked(c)).length}/${CHARACTERS.length}`, color: '#ffb0d0' }),
        act: () => Screens.go(CharScreen, TitleScreen) },
      { icon: '◆', col: '#4ae0ff', label: 'CAMP SHOP',
        badge: () => (D().wallet > 0 ? { text: `◆ ${D().wallet}`, color: '#4ae0ff' } : null),
        act: () => Screens.go(ShopScreen, TitleScreen) },
      { icon: '☠', col: '#ff5a7a', label: 'BOSS RUSH',
        badge: () => (D().bossRushBest ? { text: `⏱ ${formatTime(D().bossRushBest, false)}`, color: '#ffb0c0' } : { text: 'NEW!', color: '#ff5a7a' }),
        act: () => this.bossRush() },
      { icon: '🏆', col: '#ffd84a', label: 'TROPHIES',
        badge: () => ({ text: `${trophyCount()}/${TROPHIES.length}`, color: '#ffe680' }),
        act: () => Screens.go(TrophyScreen, TitleScreen) },
      { icon: '*', col: '#c8c0ff', label: 'OPTIONS', act: () => Screens.go(OptionsScreen, TitleScreen) },
    ]);
    if (this.started) Sound.Music.play('title');
    this.menuT = this.fromOpening ? 0 : 1; this.fromOpening = false;
    this.exitT = 0;
  },
  bossRush() {
    if (typeof PlayScreen.startBossRush === 'function') { Sound.init(); PlayScreen.startBossRush(); }
    else { this.msg = { text: 'BOSS RUSH IS NOT READY YET', t: 2 }; Sound.sfx('nope'); }
  },
  update(dt) {
    this.t += dt;
    if (!this.started) { Screens.now(OpeningScreen); return; }
    this.menuT = Math.min(1, this.menuT + dt * 3);
    this.exitT = Math.max(0, this.exitT - dt);
    if (this.msg) { this.msg.t -= dt; if (this.msg.t <= 0) this.msg = null; }
    if (Input.pressed.back && IS_APP) {
      if (this.exitT > 0) { exitApp(); return; }
      this.exitT = 2; Sound.sfx('back');
    }
    const pt = Input.pointer;
    // the ? HELP corner button
    if (pt.clicked && rectHit(pt.x, pt.y, 1, 1, VW - 46, 2, 44, 16)) { pt.clicked = false; Sound.sfx('select'); Screens.go(HowToScreen, TitleScreen); return; }
    // poke a climber on the grass and it hops
    if (pt.clicked) {
      this.climbers().forEach((c, i) => {
        const x = this.climberX(i);
        if (pt.clicked && rectHit(pt.x, pt.y, 1, 1, x - 2, VH - 42, 22, 24)) { pt.clicked = false; this.hopV[i] = -rand(190, 230); Sound.sfx('jump'); }
      });
    }
    this.menu.update(dt);
    for (let i = 0; i < this.hops.length; i++) {
      this.hopV[i] += 700 * dt; this.hops[i] += this.hopV[i] * dt;
      if (this.hops[i] >= 0) { this.hops[i] = 0; this.hopV[i] = Math.random() < 0.012 ? -rand(140, 200) : 0; }
    }
  },
  climbers() { return CHARACTERS.filter((c) => charUnlocked(c)).slice(0, 10); },
  climberX(i) { return i < 5 ? 8 + i * 21 : VW - 26 - (i - 5) * 21; },
  render() {
    MenuBG.draw(STEP);
    // the climbers you have met so far, hopping about on the grass
    this.climbers().forEach((c, i) => {
      const F = ART.chars[c.id];
      const s = this.hops[i] < 0 ? F.jump : F.idle[Math.floor(this.t * 2 + i) % 2];
      const x = this.climberX(i);
      ctx.fillStyle = 'rgba(10,6,18,0.25)'; ctx.fillRect(x + 4, VH - 21, 10, 2);
      drawClimber(s, x, VH - 20 - 18 + Math.round(this.hops[i]), 1, c.id === Save.data.char ? Save.data.hat : null, i >= 5);
    });
    // logo
    const bob = Math.round(Math.sin(this.t * 2) * 2);
    Font.draw("MOSSY'S", VW / 2, 6 + bob, { color: '#a6f27c', align: 'center', outline: '#13261b', scale: 2 });
    Font.draw('CLIMB', VW / 2, 22 + bob, { color: '#ffd84a', align: 'center', outline: '#3a2408', scale: 4 });
    Font.draw('A VERY TALL ADVENTURE', VW / 2, 55, { color: '#ffffff', align: 'center', outline: true });
    // progress badges, top-left
    const D = Save.data;
    statPill(4, 4, `★ ${Save.totalStars()}/${LEVELS.length * 3}`, '#ffd84a', 62);
    statPill(4, 17, `👑 ${Save.totalRelics()}/${relicTotal()}`, '#ffe680', 62);
    statPill(4, 30, `◆ ${D.wallet}`, '#4ae0ff', 62);
    // help corner button
    button('? HELP', VW - 46, 4, 42, () => Screens.go(HowToScreen, TitleScreen), '#c8c0d8', 12);
    // main menu
    const off = Math.round((1 - easeOutCubic(this.menuT)) * 150);
    const pw = 184, px = Math.round(VW / 2 - pw / 2), py = 66 + off;
    panel(px, py, pw, 100, '#ffd84a', 0.74);
    this.menu.render(VW / 2, py + 7, { mode: 'pill', gap: 15, rowH: 13, hitW: pw - 10 });
    if (this.exitT > 0) Font.draw('PRESS BACK AGAIN TO EXIT', VW / 2, VH - 11, { color: '#ffd84a', align: 'center', outline: true });
    else if (this.msg) Font.draw(this.msg.text, VW / 2, VH - 11, { color: '#ff9a6a', align: 'center', outline: true });
    else if (!touchUI()) hint('▲▼ CHOOSE   ' + keyName('confirm') + ' SELECT');
    Font.draw('V' + APP_VERSION, VW - 5, VH - 10, { color: '#ffffff', align: 'right', alpha: 0.45 });
  },
};

// ---------------------------------------------------------------------
//  Story cards (intro + ending)
// ---------------------------------------------------------------------
const STORY = {
  intro: [
    { art: 'gem', text: 'HIGH ABOVE MOSSY MEADOW SITS THE DAWN GEM.\nEVERY MORNING IT WAKES THE SUN.' },
    { art: 'crow', text: 'BUT ONE STORMY NIGHT, STORMBEAK THE THUNDER CROW\nSTOLE IT AND FLEW TO THE SUMMIT.' },
    { art: 'hero', text: 'NOW EVERY DAY IS A LITTLE DARKER...\nSOMEBODY SMALL WILL HAVE TO CLIMB VERY HIGH.' },
  ],
  ending: [
    { art: 'sunrise', text: 'THE DAWN GEM IS HOME AGAIN.\nTHE SUN RISES OVER MOUNT MOSSMORE!' },
    { art: 'hero', text: 'THEY SAY STORMBEAK NOW SLEEPS BY THE SEA.\nAND THE MEADOW HAS NEVER BEEN BRIGHTER.' },
  ],
};
const StoryScreen = {
  enter(which) { this.which = which; this.cards = STORY[which]; this.i = 0; this.t = 0; if (which === 'ending') Sound.Music.play('victory'); },
  update(dt) {
    this.t += dt;
    const pt = Input.pointer;
    if (Input.pressed.back || (pt.clicked && pt.x > VW - 64 && pt.y < 22)) { pt.clicked = false; Sound.sfx('back'); this.finish(); return; }
    const next = Input.pressed.confirm || Input.pressed.jump || pt.clicked;
    if (next && this.t > 0.4) {
      Input.pointer.clicked = false;
      Sound.sfx('select');
      if (this.i < this.cards.length - 1) { this.i++; this.t = 0; } else this.finish();
    }
  },
  finish() {
    if (this.which === 'intro') { Save.data.seenIntro = true; Save.write(); Screens.go(PlayScreen, 0); }
    else Screens.go(CreditsScreen);
  },
  render() {
    const c = this.cards[this.i];
    drawStoryArt(c.art, this.t);
    panel(20, VH - 58, VW - 40, 42, '#ffd84a', 0.85);
    const shown = Math.floor(this.t * 45);
    let n = 0;
    c.text.split('\n').forEach((line, li) => {
      const part = line.slice(0, Math.max(0, shown - n)); n += line.length;
      Font.draw(part, VW / 2 - Font.width(line) / 2, VH - 50 + li * 12, { color: '#fff4e0' });
    });
    if (Math.floor(this.t * 3) % 2) Font.draw('▼', VW - 32, VH - 26, { color: '#ffd84a' });
    Font.draw(`${this.i + 1}/${this.cards.length}`, 26, 8, { color: '#ffffff', outline: true });
    Font.draw(touchUI() ? 'SKIP ▶' : keyName('back') + ' SKIP', VW - 8, 8, { color: '#a8a0c0', align: 'right', outline: true });
    if (touchUI() && this.t > 1.2) Font.draw('TAP TO CONTINUE', VW / 2, VH - 11, { color: '#a8a0c0', align: 'center', outline: true, alpha: 0.8 });
  },
};
function drawStoryArt(kind, t) {
  if (kind === 'crow') {
    const g = ctx.createLinearGradient(0, 0, 0, VH); g.addColorStop(0, '#0c1024'); g.addColorStop(1, '#3a3a6a');
    ctx.fillStyle = g; ctx.fillRect(0, 0, VW, VH);
    if (Math.sin(t * 3) > 0.95) { ctx.fillStyle = 'rgba(220,230,255,0.4)'; ctx.fillRect(0, 0, VW, VH); }
    drawStoryMountain(0.9);
    const x = 120 + t * 30, y = 60 + Math.sin(t * 3) * 6;
    const s = [ART.boss.up, ART.boss.mid, ART.boss.down, ART.boss.mid][Math.floor(t * 8) % 4];
    ctx.drawImage(s.c, Math.round(x), Math.round(y), 84, 64);
    spr(ART.dawnGem, x + 58, y + 46);
  } else if (kind === 'sunrise') {
    const g = ctx.createLinearGradient(0, 0, 0, VH); g.addColorStop(0, '#ff9a6a'); g.addColorStop(1, '#ffe0a0');
    ctx.fillStyle = g; ctx.fillRect(0, 0, VW, VH);
    ctx.fillStyle = '#fff0b0'; circle(VW / 2, 120 - Math.min(t, 3) * 20, 26);
    drawStoryMountain(0.4);
    const F = ART.chars[Save.data.char];
    drawClimber(F.jump, VW / 2 - 18, 54 - Math.abs(Math.sin(t * 3)) * 10, 2, Save.data.hat);
    spr(ART.dawnGem, VW / 2 - 8, 30 - Math.abs(Math.sin(t * 3)) * 10);
  } else {
    MenuBG.draw(STEP, kind === 'hero' ? 0.25 : 0);
    if (kind === 'gem') {
      drawStoryMountain(0.2);
      ctx.globalAlpha = 0.4 + Math.sin(t * 3) * 0.15; ctx.fillStyle = '#ffd84a'; circle(VW / 2, 34, 18); ctx.globalAlpha = 1;
      spr(ART.dawnGem, VW / 2 - 8, 26 + Math.sin(t * 2) * 2);
    } else {
      drawStoryMountain(0.5);
      const F = ART.chars[Save.data.char];
      drawClimber(F.idle[Math.floor(t * 2) % 2], VW / 2 - 18, VH - 20 - 38, 2, Save.data.hat);
    }
  }
}
// the painterly mountain from themes.js, or the old geometric one if it is missing
function drawStoryMountain(dark) {
  if (typeof buildStoryMountain === 'function') {
    try {
      const h = VH - 22;
      const cv = buildStoryMountain(VW, h, dark);
      if (cv) { ctx.drawImage(cv, 0, VH - cv.height); return; }
    } catch (e) { /* fall back below */ }
  }
  drawMountain(dark);
}
function drawMountain(dark) {
  ctx.fillStyle = mixColor('#7a88d0', '#1a1e38', dark);
  ctx.beginPath(); ctx.moveTo(40, VH); ctx.lineTo(VW / 2 - 20, 40); ctx.lineTo(VW / 2, 28); ctx.lineTo(VW / 2 + 24, 44); ctx.lineTo(VW - 30, VH); ctx.fill();
  ctx.fillStyle = mixColor('#f4f8ff', '#3a3e60', dark);
  ctx.beginPath(); ctx.moveTo(VW / 2 - 20, 40); ctx.lineTo(VW / 2, 28); ctx.lineTo(VW / 2 + 24, 44); ctx.lineTo(VW / 2 + 12, 52); ctx.lineTo(VW / 2 - 2, 46); ctx.lineTo(VW / 2 - 14, 54); ctx.fill();
}

// ---------------------------------------------------------------------
//  Level map — a mountain you climb, one world per altitude band
// ---------------------------------------------------------------------
const MAP_H = 1040;
// nodes zig-zag up the mountain (same shape formula as buildMapArt)
const mapShape = (y) => { const k = (y - 40) / (MAP_H - 40); return { half: 18 + k * 178 + Math.sin(y * 0.045) * 9 + Math.sin(y * 0.17) * 3, cx: VW / 2 + 6 + Math.sin(y * 0.012) * 14 }; };
const MAP_NODES = (() => {
  const n = Math.max(2, LEVELS.length), bottom = MAP_H - 52, top = 96;
  const ys = Array.from({ length: n }, (_, i) => Math.round(bottom - ((bottom - top) * i) / (n - 1)));
  return ys.map((y, i) => {
    const m = mapShape(y);
    return [Math.round(m.cx + (i === n - 1 ? 0 : (i % 2 ? 1 : -1)) * Math.min(m.half * 0.45, 110)), y];
  });
})();
const THEME_COL = {
  meadow: '#7ad85a', forest: '#3fbf7a', hollow: '#6ae08a', cave: '#a08aff', crystal: '#c87aff', sawmill: '#ffa84a',
  magma: '#ff7a3a', ruins: '#e8c070', ice: '#8ad4ff', clouds: '#ffb0e0', storm: '#8a9aff', summit: '#ffd84a',
};
const MapScreen = {
  canvas: null, lastSel: null,
  enter(sel) {
    if (!this.canvas) this.canvas = buildMapArt();
    const def = this.lastSel != null ? this.lastSel : Math.min(Save.data.unlocked - 1, LEVELS.length - 1);
    this.sel = clamp(sel != null ? sel : def, 0, LEVELS.length - 1);
    this.lastSel = this.sel;
    this.camY = this.targetY();
    this.t = 0; this.walk = null; this.free = false; this.vel = 0;
    Sound.Music.play('title');
  },
  targetY() { return clamp(MAP_NODES[this.sel][1] - 118, 0, MAP_H - VH + 66); },
  choose(i) {
    if (i < 0 || i >= LEVELS.length || i === this.sel) return;
    this.free = false;
    this.walk = { from: this.sel, to: i, t: 0 };
    this.sel = i; this.lastSel = i; Sound.sfx('move');
  },
  play() {
    if (this.sel >= Save.data.unlocked) { Sound.sfx('nope'); return; }
    Sound.sfx('select');
    Screens.go(PlayScreen, this.sel);
  },
  update(dt) {
    this.t += dt;
    const I = Input.pressed;
    if (this.walk) { this.walk.t += dt * 4; if (this.walk.t >= 1) this.walk = null; }
    // you may peek at the next locked level, but no further
    const maxSel = Math.min(LEVELS.length - 1, Save.data.unlocked);
    if (I.up || I.right) this.choose(Math.min(this.sel + 1, maxSel));
    if (I.down || I.left) this.choose(this.sel - 1);
    if (I.confirm) this.play();
    if (I.action) Screens.go(CharScreen, MapScreen);
    if (I.super) Screens.go(ShopScreen, MapScreen);
    if (I.back) { Sound.sfx('back'); Screens.go(TitleScreen); }
    const pt = Input.pointer;
    if (pt.clicked && pt.y < VH - 66) {
      MAP_NODES.forEach(([x, y], i) => {
        if (pt.clicked && Math.hypot(pt.x - x, pt.y - (y - this.camY)) < 13) {
          pt.clicked = false;
          if (i === this.sel) this.play(); else if (i <= maxSel) this.choose(i); else Sound.sfx('nope');
        }
      });
    }
    // drag the mountain with a finger; it keeps gliding a little after you let go
    const maxY = MAP_H - VH + 66;
    if (pt.down && pt.drag) {
      this.free = true;
      this.camY = clamp(this.camY - pt.fdy, 0, maxY);
      this.vel = this.vel * 0.6 + (-pt.fdy / dt) * 0.4;
    } else if (this.free) {
      this.camY = clamp(this.camY + this.vel * dt, 0, maxY);
      this.vel *= Math.pow(0.04, dt);
    } else this.camY = lerp(this.camY, this.targetY(), Math.min(1, dt * 5));
  },
  render() {
    const cy = Math.round(this.camY);
    const alt = 1 - cy / (MAP_H - VH);
    const g = ctx.createLinearGradient(0, 0, 0, VH);
    g.addColorStop(0, mixColor('#5fb0ff', '#0c1024', alt)); g.addColorStop(1, mixColor('#c8ecff', '#3a3a6a', alt));
    ctx.fillStyle = g; ctx.fillRect(0, 0, VW, VH);
    // stars come out as you climb
    if (alt > 0.45) {
      ctx.fillStyle = `rgba(255,255,255,${(alt - 0.45) * 1.4})`;
      for (let i = 0; i < 30; i++) if (Math.sin(this.t * 2 + i * 1.7) > -0.3) ctx.fillRect((i * 97 + 13) % VW, (i * 53) % 120, 1, 1);
    }
    for (let i = 0; i < 6; i++) {
      const c = ART.clouds[i % ART.clouds.length];
      ctx.globalAlpha = 0.85;
      ctx.drawImage(c, Math.round(((i * 131 + this.t * (5 + i * 2)) % (VW + 100)) - 60), Math.round(((i * 160 + 40) % MAP_H) - cy * 0.6));
      ctx.globalAlpha = 1;
    }
    ctx.drawImage(this.canvas, 0, -cy);
    if (MAP_H - cy < VH) { ctx.fillStyle = '#3a8a3e'; ctx.fillRect(0, MAP_H - cy, VW, VH); }
    // path
    for (let i = 0; i < MAP_NODES.length - 1; i++) {
      const [x0, y0] = MAP_NODES[i], [x1, y1] = MAP_NODES[i + 1];
      if (Math.max(y0, y1) - cy < -30 || Math.min(y0, y1) - cy > VH + 30) continue;
      const open = i + 1 < Save.data.unlocked;
      for (let s = 0; s < 1; s += 0.04) {
        if (Math.floor(s * 25) % 2) continue;
        const x = lerp(x0, x1, s), y = lerp(y0, y1, s) - Math.sin(s * Math.PI) * 18;
        ctx.fillStyle = open ? '#fff4d0' : 'rgba(255,255,255,0.3)'; ctx.fillRect(Math.round(x), Math.round(y - cy), 2, 2);
      }
    }
    // nodes
    MAP_NODES.forEach(([x, y], i) => {
      const yy = y - cy;
      if (yy < -30 || yy > VH + 20) return;
      const lv = LEVELS[i], save = Save.data.levels[i];
      const locked = i >= Save.data.unlocked;
      const done = save && save.done;
      const boss = !!lv.isBossLevel;
      const tc = THEME_COL[lv.theme] || '#ffffff';
      if (boss && !locked) uiGlow(done ? 'gold' : 'red', x, yy, 18 + Math.sin(this.t * 4 + i) * 2, 0.8);
      const col = locked ? '#5a5470' : done ? '#ffd84a' : '#ffffff';
      ctx.fillStyle = '#100c1c'; circle(x, yy, boss ? 11 : 10);
      if (boss) { ctx.fillStyle = locked ? '#3a2a40' : done ? '#ffd84a' : '#ff5a7a'; circle(x, yy, 10); }
      ctx.fillStyle = locked ? '#2a2638' : tc; circle(x, yy, 8);
      ctx.fillStyle = col; ctx.fillRect(x - 8, yy - 1, 1, 2);
      if (locked) Font.draw('¤', x - 2, yy - 3, { color: '#8a84a0', shadow: false });
      else Font.draw(String(i + 1), x, yy - 3, { color: '#ffffff', align: 'center', outline: '#100c1c' });
      // boss emblem: a glowing skull until beaten, then a crown
      if (boss) {
        const ey = yy - 21 + Math.round(Math.sin(this.t * 3 + i) * 1.5);
        Font.draw(done ? '👑' : '☠', x + 13, ey + 6, { color: locked ? '#6a6080' : done ? '#ffd84a' : '#ff6a7a', align: 'center', outline: '#100c1c' });
      }
      if (done) {
        for (let s = 0; s < 3; s++) Font.draw('★', x - 13 + s * 9, yy + 11, { color: save.stars[s] ? '#ffd84a' : '#3a3450', outline: '#100c1c' });
        if (Save.data.relics[i]) Font.draw('👑', x + 15, yy + 11, { color: '#ffe066', outline: '#100c1c' });
      }
      if (i === this.sel) {
        ctx.strokeStyle = '#ffd84a'; ctx.lineWidth = 1;
        const r = (boss ? 13 : 12) + Math.sin(this.t * 6) * 1.5;
        ctx.beginPath(); ctx.arc(x + 0.5, yy + 0.5, r, 0, Math.PI * 2); ctx.stroke();
      }
    });
    // the player on the map
    let px, py;
    if (this.walk) {
      const [x0, y0] = MAP_NODES[this.walk.from], [x1, y1] = MAP_NODES[this.walk.to], s = easeInOut(this.walk.t);
      px = lerp(x0, x1, s); py = lerp(y0, y1, s) - Math.sin(s * Math.PI) * 18;
    } else [px, py] = MAP_NODES[this.sel];
    const F = ART.chars[Save.data.char] || ART.chars.mossy;
    const s = this.walk ? F.run[Math.floor(this.t * 12) % 4] : F.idle[Math.floor(this.t * 2) % 2];
    const flip = this.walk ? MAP_NODES[this.walk.to][0] < MAP_NODES[this.walk.from][0] : false;
    drawClimber(s, px - 9, py - cy - 27, 1, Save.data.hat, flip);
    this.renderInfo();
    // header
    ctx.fillStyle = 'rgba(16,12,28,0.55)'; ctx.fillRect(0, 0, VW, touchUI() ? 25 : 26);
    Font.draw('CHOOSE A LEVEL', VW / 2, 4, { color: '#ffd84a', align: 'center', outline: true });
    if (!touchUI()) Font.draw(`▲▼ MOVE  ${keyName('confirm')} PLAY  ${keyName('action')} CLIMBER  ${keyName('super')} SHOP  ${keyName('back')} BACK`, VW / 2, 15, { color: '#e8e0ff', align: 'center', outline: true });
    else Font.draw('SWIPE TO LOOK AROUND   TAP A LEVEL TO PICK IT', VW / 2, 15, { color: '#e8e0ff', align: 'center', outline: true, alpha: 0.85 });
    Font.draw(`★ ${Save.totalStars()}`, 6, 4, { color: '#ffd84a', outline: true });
    Font.draw(`◆ ${Save.data.wallet}`, VW - 6, 4, { color: '#4ae0ff', align: 'right', outline: true });
  },
  renderInfo() {
    const lv = LEVELS[this.sel], save = Save.data.levels[this.sel];
    const locked = this.sel >= Save.data.unlocked;
    const by = VH - 66, tc = THEME_COL[lv.theme] || '#ffd84a';
    ctx.fillStyle = 'rgba(16,12,28,0.9)'; ctx.fillRect(0, by, VW, VH - by);
    ctx.fillStyle = tc; ctx.fillRect(0, by, VW, 1);
    ctx.fillStyle = 'rgba(255,255,255,0.06)'; ctx.fillRect(0, by + 1, VW, 1);
    Font.draw(`LEVEL ${this.sel + 1}`, 8, by + 6, { color: tc, outline: true });
    const nx = 8 + Font.width(`LEVEL ${this.sel + 1}`) + 8;
    Font.draw(locked ? '???' : lv.name, nx, by + 6, { color: '#ffffff', outline: true });
    if (lv.isBossLevel) {
      const bx = nx + Font.width(locked ? '???' : lv.name) + 6;
      ctx.fillStyle = '#5a1828'; ctx.fillRect(bx, by + 4, 34, 11);
      Font.draw('☠ BOSS', bx + 17, by + 6, { color: '#ff8a9a', align: 'center' });
    }
    if (locked) {
      Font.draw('CLEAR THE LEVEL BELOW TO UNLOCK THIS ONE.', 8, by + 19, { color: '#a8a0c0' });
    } else {
      Font.draw(uiTxt((lv.blurb || '').split('\n').join(' ')), 8, by + 19, { color: '#c8c0d8' });
      const total = parseLevelGemTotal(this.sel);
      let x = 8;
      x += statPill(x, by + 30, `◆ ${save ? save.gems.length : 0}/${total}`, '#4ae0ff') + 4;
      if (levelHasRelic(this.sel)) x += statPill(x, by + 30, Save.data.relics[this.sel] ? '👑 FOUND' : '👑 ???', Save.data.relics[this.sel] ? '#ffe066' : '#8a84a0') + 4;
      x += statPill(x, by + 30, `BEST ${save && save.best != null ? formatTime(save.best) : '--:--'}`, '#ffffff') + 4;
      x += statPill(x, by + 30, `PAR ${formatTime(lv.par, false)}`, '#a8a0c0') + 4;
      if (x < VW - 40) statPill(x, by + 30, `☠ ${save ? save.deaths : 0}`, '#c8c0d8');
    }
    // three stars, top right of the bar
    ['CLEAR', 'GEMS', 'PAR'].forEach((k, s) => {
      const on = !locked && save && save.stars[s];
      const x = VW - 128 + s * 42;
      Font.draw('★', x, by + 6, { color: on ? '#ffd84a' : '#3a3450', outline: true });
      Font.draw(k, x + 9, by + 6, { color: on ? '#fff4c0' : '#6a6080' });
    });
    // buttons
    const yb = VH - 19, bh = 15;
    button('◀ BACK', 6, yb, 50, () => Screens.go(TitleScreen), '#ffffff', bh);
    button('SHOP', 60, yb, 40, () => Screens.go(ShopScreen, MapScreen), '#4ae0ff', bh);
    button(locked ? '¤ LOCKED' : '▶ PLAY', Math.round(VW / 2 - 34), yb, 68, () => this.play(), locked ? '#6a6080' : '#7aff9a', bh);
    // quick climber badge
    const c = charById(Save.data.char), bw = 92, bx = VW - bw - 6;
    const pt = Input.pointer, hover = pt.active && rectHit(pt.x, pt.y, 1, 1, bx, yb - 6, bw, bh + 6);
    ctx.fillStyle = hover ? 'rgba(255,216,74,0.25)' : 'rgba(16,12,28,0.8)'; ctx.fillRect(bx, yb, bw, bh);
    ctx.fillStyle = hover ? '#ffd84a' : c.accent || '#6a6090'; ctx.fillRect(bx, yb + bh - 1, bw, 1);
    const F = ART.chars[c.id];
    drawClimber(F.idle[Math.floor(this.t * 2) % 2], bx + 2, yb - 5, 1, Save.data.hat);
    Font.draw(c.name.length > 9 ? c.name.split(' ').pop() : c.name, bx + 22, yb + 4, { color: hover ? '#ffd84a' : '#ffffff', outline: true });
    Font.draw('▶', bx + bw - 8, yb + 4, { color: c.accent || '#ffd84a' });
    if (hover && pt.clicked) { pt.clicked = false; Sound.sfx('select'); Screens.go(CharScreen, MapScreen); }
  },
};
const _gemTotals = {};
function parseLevelGemTotal(i) {
  if (_gemTotals[i] == null) _gemTotals[i] = LEVELS[i].map.join('').split('').filter((c) => c === '*' || c === 'M').length;
  return _gemTotals[i];
}

// altitude band colours per world (light flank, shadow flank, detail kind)
const THEME_BAND = {
  meadow: ['#5cc24a', '#4aa83e', 'tree'], forest: ['#2f8a4a', '#287a40', 'pine'], hollow: ['#3a6a3c', '#2c5430', 'thorn'],
  cave: ['#5a5278', '#4a4466', 'glow'], crystal: ['#6a4c98', '#563c80', 'crystal'], sawmill: ['#b07a40', '#966434', 'mill'],
  magma: ['#5a3a3a', '#4a2e30', 'lava'], ruins: ['#c9a66b', '#b08e58', 'ruin'], ice: ['#e8f2ff', '#c8daf0', 'snow'],
  clouds: ['#f4e4ff', '#dccaf4', 'cloud'], storm: ['#5a6280', '#4a5270', 'tower'], summit: ['#3a3e60', '#2e3250', 'none'],
};
// boss worlds get a moodier version of their theme
const BOSS_BAND = { magma: ['#4a2224', '#3a181c', 'lava'], ice: ['#c4d8f0', '#a0b8dc', 'spire'] };

function buildMapArt() {
  const B = PixBuf(VW, MAP_H);
  // one altitude band per level, from the meadow at the foot to the summit:
  // each band starts halfway between its node and the next one up
  const n = MAP_NODES.length;
  const bands = MAP_NODES.map(([, y], i) => {
    const lv = LEVELS[i] || {};
    const base = (lv.isBossLevel && BOSS_BAND[lv.theme]) || THEME_BAND[lv.theme] || THEME_BAND.meadow;
    const top = i === n - 1 ? 0 : Math.round((y + MAP_NODES[i + 1][1]) / 2);
    return [top, base[0], base[1], base[2]];
  });
  const bandAt = (y) => { const i = bands.findIndex((b) => y >= b[0]); return i < 0 ? bands.length - 1 : i; };
  const edges = [];
  for (let y = 40; y < MAP_H; y++) {
    const m = mapShape(y), half = m.half, cx = m.cx;
    edges[y] = [cx - half, cx + half, cx];
    const bi = bandAt(y);
    // dither into the band above near each boundary
    const above = bands[bi - 1];
    for (let x = Math.max(0, Math.floor(cx - half)); x < Math.min(VW, cx + half); x++) {
      let band = bands[bi];
      if (above && y < bands[bi][0] + 5 && (x + y) % 2 === 0 && y < bands[bi][0] + 1 + (x % 5)) band = above;
      // light from the left: the right flank is in shadow
      const t = (x - (cx - half)) / (2 * half);
      let col = t > 0.62 ? band[2] : band[1];
      if (hash2(x >> 1, y >> 1, 3) < 0.07) col = shade(col, -0.12);
      else if (hash2(x >> 1, y >> 1, 4) < 0.04) col = shade(col, 0.12);
      if (x < cx - half + 2) col = shade(band[1], 0.15);
      if (x > cx + half - 3) col = shade(band[2], -0.35);
      if (y < 58 + Math.sin(x * 0.3) * 3) col = t > 0.62 ? '#d8e4f8' : '#ffffff';
      B.put(x, y, col);
    }
  }
  const inside = (x, y) => edges[y] && x > edges[y][0] + 4 && x < edges[y][1] - 4;
  // little details per altitude band
  const rng = mulberry32(77);
  for (let i = 0; i < 420; i++) {
    const x = Math.floor(rng() * VW), y = 60 + Math.floor(rng() * (MAP_H - 70));
    if (!inside(x, y) || !inside(x + 6, y)) continue;
    const kind = bands[bandAt(y)][3];
    if (kind === 'tree' || kind === 'pine') {
      const c = kind === 'tree' ? '#3a9a44' : '#1f6a3a';
      B.rect(x + 2, y, 1, 3, '#5a3a20'); B.rect(x + 1, y - 3, 3, 3, c); B.put(x + 2, y - 4, c);
    } else if (kind === 'thorn') {
      if (rng() < 0.55) { B.put(x, y, '#1e3a22'); B.put(x + 1, y - 1, '#1e3a22'); B.put(x + 2, y, '#1e3a22'); B.put(x + 3, y - 1, '#1e3a22'); B.put(x + 1, y - 2, '#ff4d6d'); }
      else if (rng() < 0.3) { B.rect(x, y - 2, 2, 3, '#6ae08a'); B.put(x + 2, y - 3, '#a6f27c'); }
    } else if (kind === 'glow') {
      if (rng() < 0.4) { B.put(x, y, '#5af0ff'); B.put(x, y + 1, '#c8f0ff'); }
    } else if (kind === 'crystal') {
      if (rng() < 0.6) { const c = rng() < 0.5 ? '#c87aff' : '#6af0ff'; B.rect(x + 1, y - 4, 1, 5, c); B.rect(x, y - 2, 1, 3, c); B.rect(x + 2, y - 2, 1, 3, shade(c, -0.25)); B.put(x + 1, y - 5, '#ffffff'); }
    } else if (kind === 'mill') {
      if (rng() < 0.5) { B.rect(x + 1, y - 3, 3, 3, '#c8602a'); B.put(x + 2, y - 4, '#ffa84a'); B.put(x + 2, y, '#5a3a20'); }
      else if (rng() < 0.2) { B.rect(x, y - 3, 6, 3, '#6a3a20'); B.rect(x + 1, y - 5, 4, 2, '#8a4a28'); }
    } else if (kind === 'lava') {
      if (rng() < 0.5) { B.rect(x, y, 3, 1, '#ff7a1a'); B.put(x + 1, y - 1, '#ffd25a'); }
    } else if (kind === 'ruin') {
      if (rng() < 0.4) { B.rect(x, y - 4, 2, 5, '#a07c46'); B.rect(x - 1, y - 5, 4, 1, '#e4c58c'); }
    } else if (kind === 'snow') {
      B.rect(x + 1, y - 3, 3, 3, '#3a5a7a'); B.put(x + 2, y - 4, '#ffffff'); B.put(x + 2, y, '#5a3a20');
    } else if (kind === 'spire') {
      if (rng() < 0.6) { B.rect(x + 1, y - 6, 2, 7, '#8ad4ff'); B.put(x + 1, y - 7, '#ffffff'); B.rect(x + 2, y - 4, 1, 5, '#5a9ad0'); }
    } else if (kind === 'cloud') {
      if (rng() < 0.5) { B.rect(x, y - 1, 5, 2, '#ffffff'); B.rect(x + 1, y - 2, 2, 1, '#ffffff'); B.put(x + 4, y, '#c8d0f0'); }
      else if (rng() < 0.3) { B.put(x, y, '#ff7aa8'); B.put(x + 2, y, '#ffd84a'); }
    } else if (kind === 'tower') {
      if (rng() < 0.3) { B.rect(x, y - 7, 3, 8, '#2a3048'); B.put(x + 1, y - 5, '#ffd84a'); }
    }
  }
  return B.done();
}

// ---------------------------------------------------------------------
//  Character select
// ---------------------------------------------------------------------
const CharScreen = {
  enter(back) {
    this.back = back || TitleScreen;
    this.i = Math.max(0, CHARACTERS.findIndex((c) => c.id === Save.data.char));
    this.t = 0; this.slide = 0;
  },
  resume() { },
  unlocked(c) { return charUnlocked(c); },
  step(d) { const n = CHARACTERS.length; this.i = (this.i + d + n) % n; this.slide = d; Sound.sfx('move'); },
  thumbX(i) { const n = CHARACTERS.length, cw = Math.min(26, Math.floor((VW - 16) / n)); return Math.round(VW / 2 - (n * cw) / 2 + i * cw + (cw - 20) / 2); },
  leave() { Sound.sfx('back'); leaveTo(this.back); },
  update(dt) {
    this.t += dt; this.slide = approach(this.slide, 0, dt * 6);
    const I = Input.pressed;
    if (I.left) this.step(-1);
    if (I.right) this.step(1);
    if (I.confirm) this.pick();
    if (I.back) { this.leave(); return; }
    const pt = Input.pointer;
    if (pt.clicked) {
      if (rectHit(pt.x, pt.y, 1, 1, 0, 54, 26, 80)) { pt.clicked = false; this.step(-1); }
      else if (rectHit(pt.x, pt.y, 1, 1, 128, 54, 22, 80)) { pt.clicked = false; this.step(1); }
      CHARACTERS.forEach((ch, i) => {
        const x = this.thumbX(i);
        if (pt.clicked && rectHit(pt.x, pt.y, 1, 1, x - 2, 22, 24, 26)) {
          pt.clicked = false;
          if (i === this.i) this.pick(); else { this.slide = i > this.i ? 1 : -1; this.i = i; Sound.sfx('move'); }
        }
      });
    }
    const sw = pt.swipe;
    if (sw && Math.abs(sw.dx) > 24 && Math.abs(sw.dx) > Math.abs(sw.dy)) this.step(sw.dx < 0 ? 1 : -1);
  },
  pick() {
    const c = CHARACTERS[this.i];
    if (!this.unlocked(c)) { Sound.sfx('nope'); return; }
    Save.data.char = c.id; Save.write();
    Sound.sfx('unlock');
    leaveTo(this.back);
  },
  unlockText(c) {
    if (c.secret) return `REACH THE SUMMIT OR EARN 28 ★ TO UNLOCK THIS LEGEND.\n★ ${Save.totalStars()}/28`;
    const lv = LEVELS[c.unlockAt];
    return `CLEAR LEVEL ${c.unlockAt + 1}:\n${lv ? lv.name : '???'}\nTO UNLOCK THIS CLIMBER.`;
  },
  render() {
    MenuBG.draw(STEP, 0.5);
    const c = CHARACTERS[this.i], open = this.unlocked(c);
    Font.draw('CHOOSE YOUR CLIMBER', VW / 2, 5, { color: '#ffd84a', align: 'center', outline: true, scale: 2 });
    // thumbnail strip
    CHARACTERS.forEach((ch, i) => {
      const x = this.thumbX(i), y = 25, on = this.unlocked(ch), sel = i === this.i;
      ctx.fillStyle = sel ? 'rgba(255,216,74,0.35)' : 'rgba(16,12,28,0.65)'; ctx.fillRect(x - 2, y - 2, 22, 23);
      if (sel) { ctx.fillStyle = '#ffd84a'; ctx.fillRect(x - 2, y + 20, 22, 1); }
      const s = ART.chars[ch.id].idle[sel ? Math.floor(this.t * 3) % 2 : 0];
      if (on) ctx.drawImage(s.c, x, y); else ctx.drawImage(silhouetteCached(s, false, '#100c1c'), x, y);
      if (!on) Font.draw('¤', x + 7, y + 6, { color: '#6a6080', shadow: false });
      if (Save.data.char === ch.id) Font.draw('✓', x + 13, y + 12, { color: '#7aff9a', outline: true });
    });
    // big preview with a soft accent glow
    const F = ART.chars[c.id];
    const frames = [F.idle[0], F.idle[1], F.run[0], F.run[1], F.run[2], F.run[3], F.jump, F.fall];
    const s = frames[Math.floor(this.t * 6) % frames.length];
    const bx = 40 + this.slide * 30, by = 60;
    if (open) {
      const acc = c.accent || '#ffd84a', pulse = 1 + Math.sin(this.t * 3) * 0.06;
      for (let r = 4; r >= 1; r--) { ctx.globalAlpha = 0.07 * (5 - r); ctx.fillStyle = acc; circle(bx + 36, by + 40, Math.round(r * 11 * pulse)); }
      ctx.globalAlpha = 1;
    }
    ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(bx + 10, by + 72, 52, 5);
    if (open) drawClimber(s, bx, by, 4, Save.data.hat);
    else ctx.drawImage(silhouetteCached(s, false, '#100c1c'), Math.round(bx), by, 72, 76);
    Font.draw('◀', 6, 92, { color: '#ffd84a', outline: true, scale: 2 });
    Font.draw('▶', 134, 92, { color: '#ffd84a', outline: true, scale: 2 });
    // details
    const px = 156, pw = VW - px - 6, x = px + 8;
    panel(px, 50, pw, 118, open ? c.accent || '#ffd84a' : '#5a5470');
    Font.draw(open ? c.name : '???', x, 56, { color: open ? '#ffffff' : '#6a6080', outline: true, scale: 2 });
    Font.draw(open ? c.species : c.secret ? 'SECRET CLIMBER' : 'LOCKED CLIMBER', x, 73, { color: open ? c.accent || '#a8a0c0' : '#a8a0c0' });
    if (open) {
      const bars = [['SPEED', c.stats.speed], ['JUMP', c.stats.jump], ['WALLS', c.stats.wall], ['HEARTS', c.stats.tough]];
      bars.forEach(([k, v], i) => {
        Font.draw(k, x, 85 + i * 9, { color: '#c8c0d8' });
        for (let j = 0; j < 5; j++) { ctx.fillStyle = j < v ? '#ffd84a' : '#3a3450'; ctx.fillRect(x + 42 + j * 9, 86 + i * 9, 7, 5); }
      });
      Font.draw(`♥×${c.hearts}`, x + 94, 85, { color: '#ff4d6d', outline: true });
      Font.draw(`${(POWER_LABELS && POWER_LABELS[c.ability]) || 'POWER'}`, x + 94, 97, { color: '#7aff9a', outline: true });
      const power = uiTxt(c.power.replace(/\{(\w+)\}/g, (_, k) => (k === 'action' ? (touchUI() ? powerButtonLabel(c.id) : keyName('action')) : keyName(k))));
      const lines = Font.wrap(power, pw - 14).slice(0, 4);
      lines.forEach((l, i) => Font.draw(l, x, 124 + i * 10, { color: '#a8f0b8' }));
    } else {
      Font.wrap(this.unlockText(c), pw - 14).forEach((l, i) => Font.draw(l, x, 90 + i * 11, { color: i === 0 || !c.secret ? '#c8c0d8' : '#ffd84a' }));
    }
    Font.draw(open ? `"${uiTxt(c.tagline)}"` : '', VW / 2, 174, { color: '#fff4c0', align: 'center', outline: true });
    const yb = VH - 21;
    button('◀ BACK', 8, yb, 52, () => this.leave(), '#ffffff', 15);
    button(open ? (Save.data.char === c.id ? '✓ CHOSEN' : 'SELECT') : '¤ LOCKED', VW / 2 - 34, yb, 68, () => this.pick(), open ? '#7aff9a' : '#6a6080', 15);
    if (!touchUI()) Font.draw(`◀▶ BROWSE   ${keyName('confirm')} SELECT`, VW - 8, yb + 4, { color: '#a8a0c0', align: 'right', outline: true });
    else Font.draw('SWIPE TO BROWSE', VW - 8, yb + 4, { color: '#a8a0c0', align: 'right', outline: true });
  },
};

// ---------------------------------------------------------------------
//  Campfire gem shop: charms (gameplay, up to 2) and hats (cosmetic)
// ---------------------------------------------------------------------
const CHARM_ICON = { heart: '♥', magnet: '◆', feather: '▲', swift: '⚡', crown: '👑', aegis: '🛡' };
const ShopScreen = {
  enter(back) {
    this.back = back || TitleScreen;
    this.tab = this.tab || 0; this.sel = [0, 0];
    this.t = 0; this.flash = 0; this.msg = null; this.sparks = [];
    Sound.Music.play('shop');
  },
  get list() { return this.tab ? HATS : CHARMS; },
  get cur() { return this.list[this.sel[this.tab]]; },
  leave() { Sound.sfx('back'); leaveTo(this.back); },
  setTab(t) { if (t === this.tab) return; this.tab = t; this.msg = null; Sound.sfx('move'); },
  owned(it) { return this.tab ? Save.ownsHat(it.id) : Save.ownsCharm(it.id); },
  equipped(it) { return this.tab ? Save.data.hat === it.id : Save.hasCharm(it.id); },
  say(text, col = '#ffffff') { this.msg = { text, col, t: 2.2 }; },
  buy(it) {
    const D = Save.data;
    if (D.wallet < it.cost) {
      Sound.sfx('nope'); this.flash = 0.6;
      this.say(`NEED ◆ ${it.cost - D.wallet} MORE GEMS`, '#ff7a8a');
      return false;
    }
    D.wallet -= it.cost;
    Sound.sfx('buy');
    Save.unlockTrophy('shopper');
    for (let i = 0; i < 18; i++) this.sparks.push({ x: VW - 62, y: 96, vx: rand(-60, 60), vy: rand(-90, -20), t: 0, col: pick(['#ffd84a', '#4ae0ff', '#ffffff', it.col]) });
    return true;
  },
  act() {
    const it = this.cur, D = Save.data;
    if (!this.tab) {
      if (!Save.ownsCharm(it.id)) {
        if (!this.buy(it)) return;
        D.ownedCharms.push(it.id);
        if (D.equippedCharms.length < MAX_CHARMS) { D.equippedCharms.push(it.id); this.say(`${it.name} BOUGHT + EQUIPPED!`, '#7aff9a'); }
        else this.say(`${it.name} BOUGHT! TAP AGAIN TO EQUIP`, '#7aff9a');
      } else if (Save.hasCharm(it.id)) {
        D.equippedCharms = D.equippedCharms.filter((id) => id !== it.id);
        Sound.sfx('back'); this.say(`${it.name} UNEQUIPPED`, '#c8c0d8');
      } else {
        let swapped = null;
        if (D.equippedCharms.length >= MAX_CHARMS) swapped = D.equippedCharms.shift();
        D.equippedCharms.push(it.id);
        Sound.sfx('select');
        const old = swapped && CHARMS.find((c) => c.id === swapped);
        this.say(old ? `${it.name} EQUIPPED (SWAPPED ${old.name})` : `${it.name} EQUIPPED!`, '#7aff9a');
      }
    } else if (!Save.ownsHat(it.id)) {
      if (!this.buy(it)) return;
      D.ownedHats.push(it.id); D.hat = it.id;
      this.say(`${it.name} BOUGHT + WORN!`, '#7aff9a');
    } else {
      D.hat = D.hat === it.id ? null : it.id;
      Sound.sfx(D.hat ? 'select' : 'back');
      this.say(D.hat ? `NOW WEARING ${it.name}` : 'HAT OFF', D.hat ? '#7aff9a' : '#c8c0d8');
    }
    Save.write();
  },
  actionLabel(it) {
    if (!this.owned(it)) return Save.data.wallet >= it.cost ? `BUY ◆ ${it.cost}` : `◆ ${it.cost}`;
    if (this.equipped(it)) return this.tab ? 'TAKE OFF' : 'UNEQUIP';
    return this.tab ? 'WEAR' : 'EQUIP';
  },
  rowRect(i) { return { x: 8, y: 44 + i * 18, w: VW - 136, h: 16 }; },
  update(dt) {
    this.t += dt; this.flash = Math.max(0, this.flash - dt);
    if (this.msg) { this.msg.t -= dt; if (this.msg.t <= 0) this.msg = null; }
    for (const s of this.sparks) { s.t += dt; s.vy += 220 * dt; s.x += s.vx * dt; s.y += s.vy * dt; }
    this.sparks = this.sparks.filter((s) => s.t < 0.9);
    const I = Input.pressed, n = this.list.length;
    if (I.back) { this.leave(); return; }
    if (I.left) this.setTab(0);
    if (I.right) this.setTab(1);
    if (I.up) { this.sel[this.tab] = (this.sel[this.tab] - 1 + n) % n; Sound.sfx('move'); }
    if (I.down) { this.sel[this.tab] = (this.sel[this.tab] + 1) % n; Sound.sfx('move'); }
    if (I.confirm) this.act();
    const pt = Input.pointer;
    if (pt.clicked) {
      if (rectHit(pt.x, pt.y, 1, 1, 8, 25, 146, 14)) { pt.clicked = false; this.setTab(0); }
      else if (rectHit(pt.x, pt.y, 1, 1, 158, 25, 104, 14)) { pt.clicked = false; this.setTab(1); }
    }
    if (pt.moved || pt.clicked) {
      for (let i = 0; i < this.list.length; i++) {
        const r = this.rowRect(i);
        if (!rectHit(pt.x, pt.y, 1, 1, r.x, r.y, r.w, r.h)) continue;
        if (pt.clicked) {
          pt.clicked = false;
          if (this.sel[this.tab] === i) this.act(); else { this.sel[this.tab] = i; Sound.sfx('move'); }
        } else if (pt.active && touchUI() === false && this.sel[this.tab] !== i) { this.sel[this.tab] = i; Sound.sfx('move'); }
      }
      pt.moved = false;
    }
    const sw = pt.swipe;
    if (sw && Math.abs(sw.dx) > 30 && Math.abs(sw.dx) > Math.abs(sw.dy)) this.setTab(sw.dx < 0 ? 1 : 0);
  },
  drawSky() {
    const g = ctx.createLinearGradient(0, 0, 0, VH);
    g.addColorStop(0, '#0a0820'); g.addColorStop(0.6, '#1c1640'); g.addColorStop(1, '#2e1c3a');
    ctx.fillStyle = g; ctx.fillRect(0, 0, VW, VH);
    for (let i = 0; i < 60; i++) {
      const x = (i * 97 + 31) % VW, y = (i * 61 + 7) % 150;
      const tw = Math.sin(this.t * (1.5 + (i % 5) * 0.4) + i * 2.1);
      if (tw < -0.2) continue;
      ctx.fillStyle = i % 7 === 0 ? '#ffe8a8' : '#d8d8ff'; ctx.globalAlpha = 0.35 + tw * 0.5;
      ctx.fillRect(x, y, i % 11 === 0 ? 2 : 1, i % 11 === 0 ? 2 : 1);
    }
    ctx.globalAlpha = 1;
    // distant pine ridge
    ctx.fillStyle = '#120e26';
    for (let x = 0; x < VW; x += 6) {
      const h = 18 + Math.round(Math.sin(x * 0.05) * 6 + Math.sin(x * 0.17) * 3);
      ctx.fillRect(x, VH - h - 8, 6, h + 8);
      ctx.fillRect(x + 2, VH - h - 13, 2, 5);
    }
  },
  drawFire(cx, by) {
    uiGlow('orange', cx, by - 8, 40 + Math.sin(this.t * 9) * 3, 0.9);
    // logs
    ctx.fillStyle = '#5a3418'; ctx.fillRect(cx - 12, by - 3, 24, 4);
    ctx.fillStyle = '#7a4a24'; ctx.fillRect(cx - 10, by - 5, 20, 3);
    ctx.fillStyle = '#3a2010'; ctx.fillRect(cx - 12, by - 3, 2, 4); ctx.fillRect(cx + 10, by - 3, 2, 4);
    // flames
    const L = [['#ff4d1a', 9, 14], ['#ffa82a', 6, 10], ['#fff06a', 3, 6]];
    for (const [col, w, h] of L) {
      ctx.fillStyle = col;
      for (let i = -w; i <= w; i++) {
        const fh = Math.max(1, Math.round(h * (1 - Math.abs(i) / (w + 1)) + Math.sin(this.t * 14 + i * 1.7) * 2));
        ctx.fillRect(cx + i, by - 5 - fh, 1, fh);
      }
    }
    // embers drifting up
    for (let i = 0; i < 6; i++) {
      const k = (this.t * 0.6 + i / 6) % 1;
      ctx.fillStyle = k < 0.5 ? '#ffd84a' : '#ff7a3a'; ctx.globalAlpha = 1 - k;
      ctx.fillRect(Math.round(cx + Math.sin(this.t * 2 + i * 2) * 6), Math.round(by - 12 - k * 40), 1, 1);
    }
    ctx.globalAlpha = 1;
  },
  drawIcon(it, x, y, big = false, isHat = !!this.tab) {
    // x,y = centre
    if (isHat) {
      const h = ART.hats && ART.hats[it.id];
      if (h) { const k = big ? 3 : 1; ctx.drawImage(h.c, Math.round(x - (h.w * k) / 2), Math.round(y - (h.h * k) / 2), h.w * k, h.h * k); }
      return;
    }
    const r = big ? 16 : 6;
    ctx.fillStyle = '#100c1c'; circle(x, y, r + 1);
    ctx.fillStyle = shade(it.col, -0.35); circle(x, y, r);
    ctx.fillStyle = it.col; circle(x, y - (big ? 2 : 1), r - (big ? 3 : 2));
    Font.draw(CHARM_ICON[it.id] || '★', x, y - (big ? 7 : 3), { color: '#ffffff', align: 'center', outline: '#100c1c', scale: big ? 2 : 1 });
  },
  render() {
    this.drawSky();
    const D = Save.data, list = this.list, cur = this.cur;
    // header + wallet
    Font.draw('CAMP SHOP', 8, 5, { color: '#ffd84a', outline: true, scale: 2 });
    const wtxt = `◆ ${D.wallet}`, ww = Font.width(wtxt) * 2 + 16;
    const shake = this.flash > 0 ? Math.round(Math.sin(this.t * 60) * 2) : 0;
    panel(VW - ww - 6 + shake, 3, ww, 19, this.flash > 0 ? '#ff4d6d' : '#4ae0ff', 0.9);
    Font.draw(wtxt, VW - ww / 2 - 6 + shake, 6, { color: this.flash > 0 ? '#ff7a8a' : '#4ae0ff', align: 'center', outline: true, scale: 2 });
    // tabs
    const tabs = [['CHARMS (EQUIP UP TO 2)', 8, 146], ['HATS (COSMETIC)', 158, 104]];
    tabs.forEach(([label, x, w], i) => {
      const on = this.tab === i;
      ctx.fillStyle = on ? 'rgba(255,216,74,0.25)' : 'rgba(16,12,28,0.7)'; ctx.fillRect(x + 1, 25, w - 2, 14); ctx.fillRect(x, 26, w, 12);
      if (on) { ctx.fillStyle = '#ffd84a'; ctx.fillRect(x + 1, 38, w - 2, 1); }
      Font.draw(label, x + w / 2, 29, { color: on ? '#ffd84a' : '#8a84a0', align: 'center', outline: true });
    });
    if (!this.tab) Font.draw(`${D.equippedCharms.length}/${MAX_CHARMS} ON`, VW - 8, 29, { color: '#7aff9a', align: 'right', outline: true });
    // item rows
    list.forEach((it, i) => {
      const r = this.rowRect(i), sel = i === this.sel[this.tab];
      const owned = this.owned(it), eq = this.equipped(it);
      ctx.fillStyle = sel ? 'rgba(255,216,74,0.18)' : 'rgba(16,12,28,0.66)'; ctx.fillRect(r.x, r.y, r.w, r.h);
      ctx.fillStyle = sel ? '#ffd84a' : eq ? '#7aff9a' : 'rgba(255,255,255,0.1)';
      ctx.fillRect(r.x, r.y, r.w, 1); ctx.fillRect(r.x, r.y + r.h - 1, r.w, 1); ctx.fillRect(r.x, r.y, 1, r.h); ctx.fillRect(r.x + r.w - 1, r.y, 1, r.h);
      this.drawIcon(it, r.x + 11, r.y + 8);
      Font.draw(it.name, r.x + 22, r.y + 5, { color: sel ? '#ffd84a' : owned ? '#ffffff' : '#d8d0e8', outline: true });
      let st, sc;
      if (eq) { st = this.tab ? 'WEARING ✓' : 'EQUIPPED ✓'; sc = '#7aff9a'; }
      else if (owned) { st = 'OWNED'; sc = '#a8a0c0'; }
      else { st = `◆ ${it.cost}`; sc = D.wallet >= it.cost ? '#4ae0ff' : '#ff6a7a'; }
      Font.draw(st, r.x + r.w - 6, r.y + 5, { color: sc, align: 'right', outline: true });
    });
    // preview booth by the campfire
    const bx = VW - 122, bw = 114, byy = 44, bh = 106;
    panel(bx, byy, bw, bh, '#ff9a3a', 0.55);
    const fx = bx + 82, fy = byy + bh - 10;
    this.drawFire(fx, fy);
    const F = ART.chars[D.char] || ART.chars.mossy;
    const fr = F.idle[Math.floor(this.t * 2) % 2];
    if (this.tab) {
      // try the hat on before buying it
      const tryHat = cur.id;
      drawClimber(fr, bx + 10, byy + bh - 10 - 57, 3, tryHat);
      Font.draw(this.owned(cur) ? 'PREVIEW' : 'TRY ON', bx + 4, byy + 4, { color: '#fff4c0', outline: true });
    } else {
      drawClimber(fr, bx + 12, byy + bh - 10 - 38, 2, D.hat);
      this.drawIcon(cur, bx + 36, byy + 26, true);
      // the two charm slots
      for (let s = 0; s < MAX_CHARMS; s++) {
        const id = D.equippedCharms[s], c = id && CHARMS.find((x) => x.id === id);
        const sx = bx + 72 + s * 18, sy = byy + 8;
        ctx.fillStyle = 'rgba(16,12,28,0.8)'; ctx.fillRect(sx - 7, sy - 1, 15, 15);
        ctx.fillStyle = c ? c.col : '#3a3450'; ctx.fillRect(sx - 7, sy + 13, 15, 1);
        if (c) this.drawIcon(c, sx, sy + 6, false, false);
        else Font.draw('+', sx, sy + 3, { color: '#5a5470', align: 'center' });
      }
    }
    for (const s of this.sparks) { ctx.globalAlpha = 1 - s.t / 0.9; ctx.fillStyle = s.col; ctx.fillRect(Math.round(s.x), Math.round(s.y), 2, 2); }
    ctx.globalAlpha = 1;
    // detail bar
    const dy = 154;
    panel(6, dy, VW - 12, 37, cur.col, 0.88);
    Font.draw(cur.name, 14, dy + 5, { color: cur.col, outline: true });
    const msg = this.msg;
    Font.wrap(uiTxt(msg ? msg.text : cur.desc), VW - 132).slice(0, 2).forEach((l, i) => Font.draw(l, 14, dy + 17 + i * 9, { color: msg ? msg.col : '#d8d0e8' }));
    const al = this.actionLabel(cur), canBuy = this.owned(cur) || D.wallet >= cur.cost;
    button(al, VW - 104, dy + 11, 92, () => this.act(), canBuy ? (this.owned(cur) ? '#ffd84a' : '#7aff9a') : '#ff6a7a', 15);
    // footer
    button('◀ BACK', 8, VH - 21, 52, () => this.leave(), '#ffffff', 15);
    Font.draw(touchUI() ? 'TAP A ROW, TAP AGAIN TO BUY / EQUIP' : `◀▶ TAB   ▲▼ PICK   ${keyName('confirm')} BUY / EQUIP`, VW - 8, VH - 17, { color: '#a8a0c0', align: 'right', outline: true });
  },
};

// ---------------------------------------------------------------------
//  Trophy case
// ---------------------------------------------------------------------
const TrophyScreen = {
  enter(back) { this.back = back || TitleScreen; this.sel = 0; this.t = 0; },
  leave() { Sound.sfx('back'); leaveTo(this.back); },
  cell(i) {
    const cw = Math.floor((VW - 26) / 2), col = i % 2, row = Math.floor(i / 2);
    return { x: 10 + col * (cw + 6), y: 30 + row * 19, w: cw, h: 17 };
  },
  update(dt) {
    this.t += dt;
    const I = Input.pressed, n = TROPHIES.length;
    if (I.back) { this.leave(); return; }
    const mv = (d) => { this.sel = clamp(this.sel + d, 0, n - 1); Sound.sfx('move'); };
    if (I.up && this.sel >= 2) mv(-2);
    if (I.down && this.sel + 2 < n) mv(2);
    if (I.left && this.sel % 2) mv(-1);
    if (I.right && !(this.sel % 2) && this.sel + 1 < n) mv(1);
    if (I.confirm) this.leave();
    const pt = Input.pointer;
    if (pt.clicked || pt.moved) {
      for (let i = 0; i < n; i++) {
        const r = this.cell(i);
        if (rectHit(pt.x, pt.y, 1, 1, r.x, r.y, r.w, r.h)) {
          if (this.sel !== i) { this.sel = i; Sound.sfx('move'); }
          if (pt.clicked) pt.clicked = false;
        }
      }
      pt.moved = false;
    }
  },
  render() {
    MenuBG.draw(STEP, 0.62);
    const got = trophyCount(), n = TROPHIES.length;
    Font.draw('TROPHIES', 10, 6, { color: '#ffd84a', outline: true, scale: 2 });
    // progress bar
    const pw = 110, px = VW - pw - 10;
    Font.draw(`🏆 ${got}/${n}`, px - 6, 9, { color: '#ffe680', align: 'right', outline: true });
    ctx.fillStyle = '#100c1c'; ctx.fillRect(px - 1, 9, pw + 2, 8);
    ctx.fillStyle = '#3a3450'; ctx.fillRect(px, 10, pw, 6);
    ctx.fillStyle = '#ffd84a'; ctx.fillRect(px, 10, Math.round((pw * got) / n), 6);
    ctx.fillStyle = '#fff4b0'; ctx.fillRect(px, 10, Math.round((pw * got) / n), 1);
    TROPHIES.forEach((tr, i) => {
      const r = this.cell(i), on = !!Save.data.trophies[tr.id], sel = i === this.sel;
      if (on && sel) uiGlow('gold', r.x + 9, r.y + 8, 16, 0.6);
      ctx.fillStyle = sel ? 'rgba(255,216,74,0.18)' : on ? 'rgba(40,30,10,0.75)' : 'rgba(16,12,28,0.72)'; ctx.fillRect(r.x, r.y, r.w, r.h);
      const bc = sel ? '#ffd84a' : on ? mixColor('#c89a2a', '#ffd84a', 0.5 + Math.sin(this.t * 3 + i) * 0.5) : '#3a3450';
      ctx.fillStyle = bc;
      ctx.fillRect(r.x, r.y, r.w, 1); ctx.fillRect(r.x, r.y + r.h - 1, r.w, 1); ctx.fillRect(r.x, r.y, 1, r.h); ctx.fillRect(r.x + r.w - 1, r.y, 1, r.h);
      // icon tile
      ctx.fillStyle = on ? shade(tr.col, -0.55) : '#1e1a2c'; ctx.fillRect(r.x + 2, r.y + 2, 14, 13);
      Font.draw(on ? '🏆' : '¤', r.x + 9, r.y + 5, { color: on ? tr.col : '#5a5470', align: 'center', outline: on ? '#100c1c' : false, shadow: false });
      Font.draw(tr.name, r.x + 21, r.y + 5, { color: on ? '#ffffff' : '#6a6080', outline: on });
      if (on) Font.draw('✓', r.x + r.w - 9, r.y + 5, { color: '#7aff9a', outline: true });
    });
    // detail bar
    const tr = TROPHIES[this.sel], on = Save.data.trophies[tr.id], dy = 146;
    panel(10, dy, VW - 20, 32, on ? tr.col : '#5a5470', 0.9);
    Font.draw((on ? '🏆 ' : '¤ ') + tr.name, 18, dy + 6, { color: on ? tr.col : '#a8a0c0', outline: true });
    Font.draw(uiTxt(tr.desc), 18, dy + 18, { color: on ? '#ffffff' : '#a8a0c0' });
    if (on) {
      let when = 'UNLOCKED';
      if (typeof on === 'number') { const d = new Date(on); when = `UNLOCKED ${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; }
      Font.draw(when, VW - 18, dy + 6, { color: '#7aff9a', align: 'right' });
    } else Font.draw('LOCKED', VW - 18, dy + 6, { color: '#6a6080', align: 'right' });
    button('◀ BACK', 8, VH - 21, 52, () => this.leave(), '#ffffff', 15);
    if (!touchUI()) Font.draw(`ARROWS BROWSE   ${keyName('back')} BACK`, VW - 8, VH - 17, { color: '#a8a0c0', align: 'right', outline: true });
    else Font.draw('TAP A TROPHY FOR DETAILS', VW - 8, VH - 17, { color: '#a8a0c0', align: 'right', outline: true });
  },
};

// ---------------------------------------------------------------------
//  Options
// ---------------------------------------------------------------------
const OptionsScreen = {
  enter(back) {
    this.back = back || TitleScreen;
    const S = () => Save.data.settings;
    const pct = (v) => `${Math.round(v * 100)}%`;
    const vol = (k, label) => ({
      label, value: () => pct(S()[k]), bar: () => S()[k],
      left: () => { S()[k] = Math.max(0, Math.round((S()[k] - 0.1) * 10) / 10); Sound.applyVolumes(); Save.write(); },
      right: () => { S()[k] = Math.min(1, Math.round((S()[k] + 0.1) * 10) / 10); Sound.applyVolumes(); Save.write(); },
    });
    const flip = (k) => () => { S()[k] = !S()[k]; Save.write(); };
    const onOff = (k) => () => (S()[k] ? 'ON' : 'OFF');
    const onCol = (k) => () => (S()[k] ? '#7aff9a' : '#ff8a9a');
    const tog = (k, label) => ({ label, value: onOff(k), valueCol: onCol(k), act: flip(k), left: flip(k), right: flip(k) });
    const cyc = (k, label, opts, names, def = 0) => {
      const idx = () => { const i = opts.indexOf(S()[k]); return i < 0 ? def : i; };
      const step = (d) => () => { const i = idx(); S()[k] = opts[(i + d + opts.length) % opts.length]; Save.write(); };
      return { label, value: () => names[idx()], act: step(1), left: step(-1), right: step(1) };
    };
    this.confirmReset = 0;
    this.menu = new Menu([
      vol('music', 'MUSIC'), vol('sfx', 'SOUND'),
      tog('shake', 'SCREEN SHAKE'), tog('timer', 'SPEEDRUN TIMER'), tog('minimap', 'MINIMAP'),
      cyc('particles', 'PARTICLES', ['high', 'low'], ['HIGH', 'LOW']),
      tog('assist', 'ASSIST (INFINITE ♥)'),
      cyc('touch', 'TOUCH CONTROLS', ['auto', 'on', 'off'], ['AUTO', 'ON', 'OFF']),
      cyc('touchSize', 'BUTTON SIZE', [0.85, 1, 1.18], ['SMALL', 'MEDIUM', 'LARGE'], 1),
      tog('vibrate', 'VIBRATION'),
      ...(IS_APP ? [] : [{ label: 'FULLSCREEN', value: () => (document.fullscreenElement ? 'ON' : 'OFF'), valueCol: () => (document.fullscreenElement ? '#7aff9a' : '#a8e8ff'), act: () => toggleFullscreen() }]),
      { label: 'HOW TO PLAY', value: '▶', act: () => Screens.open(HowToScreen, OptionsScreen) },
      { label: 'RESET PROGRESS', col: '#ff9aa8', value: () => (this.confirmReset ? 'REALLY? PRESS AGAIN' : ''), valueCol: () => '#ff4d6d', act: () => {
        if (!this.confirmReset) { this.confirmReset = 3; Sound.sfx('warn'); return; }
        Save.reset(); this.confirmReset = 0; Sound.sfx('death'); this.flash = { text: 'PROGRESS ERASED', t: 2 };
      } },
      { label: 'BACK', value: '', act: () => this.leave() },
    ]);
    this.flash = null;
  },
  resume() { },
  leave() { Sound.sfx('back'); leaveTo(this.back); },
  update(dt) {
    if (this.confirmReset) { this.confirmReset = Math.max(0, this.confirmReset - dt); }
    if (this.flash) { this.flash.t -= dt; if (this.flash.t <= 0) this.flash = null; }
    if (Input.pressed.back) { this.leave(); return; }
    this.menu.update(dt);
  },
  render() {
    const overlay = Screens.stack.length > 1;
    if (!overlay) MenuBG.draw(STEP, 0.55);
    else { ctx.fillStyle = 'rgba(10,8,20,0.78)'; ctx.fillRect(0, 0, VW, VH); }
    Font.draw('OPTIONS', VW / 2, 5, { color: '#ffd84a', align: 'center', outline: true, scale: 2 });
    const n = this.menu.items.length, gap = 12, w = Math.min(272, VW - 24);
    const top = 23, h = n * gap + 6;
    panel(VW / 2 - w / 2, top, w, h, '#4ae0ff', 0.9);
    this.menu.render(VW / 2, top + 5, { mode: 'split', gap, rowH: 11, hitW: w - 4 });
    if (this.flash) Font.draw(this.flash.text, VW / 2, VH - 11, { color: '#ff4d6d', align: 'center', outline: true });
    else hint(touchUI() ? 'TAP A SETTING TO CHANGE IT' : '▲▼ CHOOSE   ◀▶ CHANGE   ' + keyName('back') + ' BACK');
  },
};

function toggleFullscreen() {
  try {
    if (!document.fullscreenElement) (document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen).call(document.documentElement);
    else document.exitFullscreen();
  } catch (e) { /* not supported */ }
}

// ---------------------------------------------------------------------
//  How to play
// ---------------------------------------------------------------------
const HowToScreen = {
  enter(back) { this.back = back || TitleScreen; this.page = 0; },
  pages: 2,
  flip(d = 1) { this.page = (this.page + d + this.pages) % this.pages; Sound.sfx('move'); },
  leave() { Sound.sfx('back'); leaveTo(this.back); },
  update() {
    const I = Input.pressed, pt = Input.pointer;
    if (I.left) this.flip(-1);
    if (I.right) this.flip(1);
    if (I.back || I.confirm) { this.leave(); return; }
    if (pt.swipe && Math.abs(pt.swipe.dx) > 24 && Math.abs(pt.swipe.dx) > Math.abs(pt.swipe.dy)) this.flip(pt.swipe.dx < 0 ? 1 : -1);
    if (pt.clicked && pt.y < VH - 24) { pt.clicked = false; this.flip(1); }
  },
  render() {
    MenuBG.draw(STEP, 0.6);
    const touch = touchUI();
    Font.draw(this.page ? 'SURVIVAL TIPS' : 'CONTROLS', VW / 2, 8, { color: '#ffd84a', align: 'center', outline: true, scale: 2 });
    panel(16, 28, VW - 32, 160, '#ffd84a');
    if (this.page === 0 && touch) this.drawTouch();
    else if (this.page === 0) {
      const rows = [
        ['MOVE', 'ARROWS / WASD', 'D-PAD / STICK'],
        ['JUMP', 'SPACE / Z / UP', 'A'],
        ['POWER', 'X / SHIFT / J', 'X / B / RB'],
        ['SUPER (GAUGE FULL)', 'E / Q / V', 'Y / LB'],
        ['DROP DOWN', 'DOWN + JUMP', 'DOWN + A'],
        ['LOOK DOWN', 'HOLD DOWN', 'HOLD DOWN'],
        ['RETRY', 'R', 'SELECT'],
        ['PAUSE', 'ESC / P', 'START'],
        ['MUTE / FULLSCREEN', 'M / F', ''],
      ];
      const c1 = 26, c2 = Math.round(VW * 0.4), c3 = Math.round(VW * 0.72);
      Font.draw('ACTION', c1, 35, { color: '#a8a0c0' }); Font.draw('KEYBOARD', c2, 35, { color: '#a8a0c0' }); Font.draw('GAMEPAD', c3, 35, { color: '#a8a0c0' });
      rows.forEach(([a, k, g], i) => {
        const y = 49 + i * 15;
        Font.draw(a, c1, y, { color: '#ffffff' }); Font.draw(k, c2, y, { color: '#ffd84a' }); Font.draw(g, c3, y, { color: '#4ae0ff' });
      });
    } else {
      const tips = [
        'HOLD JUMP TO JUMP HIGHER. TAP FOR A SMALL HOP.',
        'SLIDE DOWN WALLS AND JUMP OFF THEM TO CLIMB.',
        'STOMP ENEMIES - BUT NEVER STOMP A SPIKY ONE.',
        'EVERY CLIMBER HAS A POWER. FULL GAUGE = SUPER!',
        'CHECKPOINT FLAGS SAVE YOUR SPOT AND REFILL ♥.',
        'EACH WORLD HIDES ONE GOLDEN 👑 RELIC. FIND THEM ALL!',
        'SPEND ◆ GEMS AT THE CAMP SHOP ON CHARMS AND HATS.',
        'BEAT ALL 4 BOSSES BACK TO BACK IN BOSS RUSH MODE.',
        'CHAIN STOMPS WITHOUT LANDING FOR A COMBO!',
      ];
      tips.forEach((t, i) => Font.draw('★ ' + t, 26, 36 + i * 16, { color: i % 2 ? '#fff4c0' : '#ffffff' }));
    }
    button('◀ BACK', 8, VH - 21, 52, () => this.leave(), '#ffffff', 15);
    Font.draw(touch ? `SWIPE OR TAP FOR MORE   ${this.page + 1}/${this.pages}` : `◀▶ PAGE ${this.page + 1}/${this.pages}   ${keyName('back')} BACK`, VW - 8, VH - 17, { color: '#a8a0c0', align: 'right', outline: true });
  },
  // a little phone with the on-screen controls where your thumbs go
  drawTouch() {
    const x0 = 34, y0 = 36, w = VW - 68, h = 104;
    ctx.fillStyle = '#0c0a18'; ctx.fillRect(x0, y0, w, h);
    ctx.fillStyle = '#3a3460'; ctx.fillRect(x0, y0, w, 1); ctx.fillRect(x0, y0 + h - 1, w, 1); ctx.fillRect(x0, y0, 1, h); ctx.fillRect(x0 + w - 1, y0, 1, h);
    // the zones, faintly
    ctx.fillStyle = 'rgba(122,216,90,0.10)'; ctx.fillRect(x0 + 1, y0 + 30, Math.round(w * 0.45) - 1, h - 31);
    ctx.fillStyle = 'rgba(255,216,74,0.08)'; ctx.fillRect(x0 + Math.round(w * 0.45) + 1, y0 + 26, w - Math.round(w * 0.45) - 2, h - 27);
    const btn = (cx, cy, r, label, col) => {
      ctx.fillStyle = 'rgba(255,255,255,0.12)'; circle(cx, cy, r);
      ctx.strokeStyle = col; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(cx + 0.5, cy + 0.5, r, 0, Math.PI * 2); ctx.stroke();
      Font.draw(label, cx + 1, cy - 3, { color: col, align: 'center' });
    };
    const by = y0 + h - 18;
    btn(x0 + 22, by, 10, '◀', '#ffffff'); btn(x0 + 46, by, 10, '▶', '#ffffff');
    btn(x0 + w - 24, by - 2, 13, '▲', '#ffd84a');
    btn(x0 + w - 56, by + 2, 9, 'P', '#ff9a6a');
    btn(x0 + w - 50, by - 26, 8, 'S', '#ffd84a');
    ctx.fillStyle = 'rgba(255,255,255,0.15)'; ctx.fillRect(x0 + w - 20, y0 + 5, 13, 13);
    Font.draw('II', x0 + w - 13, y0 + 8, { color: '#ffffff', align: 'center' });
    // labels
    Font.draw('MOVE: HOLD ◀ OR ▶', x0 + 8, y0 + 34, { color: '#a6f27c' });
    Font.draw('SLIDE BETWEEN THEM', x0 + 8, y0 + 44, { color: '#c8c0d8' });
    Font.draw('SLIDE DOWN: CROUCH', x0 + 8, y0 + 56, { color: '#c8c0d8' });
    Font.draw('JUMP: TAP ANYWHERE', x0 + w - 8, y0 + 30, { color: '#ffd84a', align: 'right' });
    Font.draw('HOLD FOR HIGHER', x0 + w - 8, y0 + 40, { color: '#c8c0d8', align: 'right' });
    Font.draw('P = POWER', x0 + w - 64, y0 + 52, { color: '#ff9a6a', align: 'right' });
    Font.draw('S = SUPER', x0 + w - 64, y0 + 62, { color: '#ffd84a', align: 'right' });
    Font.draw('PAUSE', x0 + w - 24, y0 + 8, { color: '#ffffff', align: 'right' });
    Font.draw('DROP THROUGH PLANKS: SLIDE DOWN AND TAP ▲', VW / 2, y0 + h + 8, { color: '#7aff9a', align: 'center' });
    Font.draw('BUTTON SIZE AND VIBRATION ARE IN OPTIONS', VW / 2, y0 + h + 22, { color: '#a8a0c0', align: 'center' });
  },
};

// ---------------------------------------------------------------------
//  Pause (overlay on top of the play screen)
// ---------------------------------------------------------------------
const PauseScreen = {
  enter() {
    Sound.sfx('pause'); Sound.Music.duck(true);
    const rush = () => !!PlayScreen.bossRush;
    this.menu = new Menu([
      { label: 'RESUME', act: () => this.resumeGame() },
      { label: 'SWITCH CLIMBER', act: () => Screens.open(CharScreen, PauseScreen) },
      { label: 'RETRY CHECKPOINT', act: () => { this.resumeGame(); iris.dir = -1; iris.cx = VW / 2; iris.cy = VH / 2; iris.cb = () => respawnAtCheckpoint(); } },
      { label: () => (rush() ? 'RESTART BOSS RUSH' : 'RESTART LEVEL'), act: () => {
        Sound.Music.duck(false);
        if (rush() && typeof PlayScreen.startBossRush === 'function') PlayScreen.startBossRush();
        else Screens.go(PlayScreen, PlayScreen.levelIdx);
      } },
      { label: 'OPTIONS', act: () => Screens.open(OptionsScreen, PauseScreen) },
      { label: 'HOW TO PLAY', act: () => Screens.open(HowToScreen, PauseScreen) },
      { label: () => (rush() ? 'QUIT TO TITLE' : 'LEVEL MAP'), act: () => {
        Sound.Music.duck(false);
        if (rush()) { PlayScreen.bossRush = false; Screens.go(TitleScreen); } else Screens.go(MapScreen, PlayScreen.levelIdx);
      } },
    ]);
  },
  // back from an overlay (climber select, options, how to play)
  resume() {
    if (typeof player !== 'undefined' && player && player.char && player.char.id !== Save.data.char) {
      swapClimberLive(Save.data.char);
      Sound.sfx('unlock');
    }
  },
  resumeGame() { Sound.Music.duck(false); Screens.close(); Input.clearAll(); },
  update(dt) {
    if (Input.pressed.back || (Input.pressed.pause && !Input.pressed.confirm)) { this.resumeGame(); return; }
    this.menu.update(dt);
  },
  render() {
    if (Screens.top !== this) return;    // an overlay above covers the whole screen
    ctx.fillStyle = 'rgba(10,8,20,0.68)'; ctx.fillRect(0, 0, VW, VH);
    Font.draw('PAUSED', VW / 2, 10, { color: '#ffd84a', align: 'center', outline: true, scale: 2 });
    const title = PlayScreen.bossRush ? `BOSS RUSH: ${level.def.name}` : `LEVEL ${level.idx + 1}: ${level.def.name}`;
    Font.draw(title, VW / 2, 29, { color: '#ffffff', align: 'center', outline: true });
    Font.draw(`⏱ ${formatTime(level.time)}    ◆ ${gemsGot()}/${level.gemTotal}    ☠ ${level.deaths}`, VW / 2, 40, { color: '#c8c0d8', align: 'center', outline: true });
    const pw = 184, ph = this.menu.items.length * 13 + 10, px = Math.round(VW / 2 - pw / 2), py = 54;
    panel(px, py, pw, ph, '#ffd84a');
    this.menu.render(VW / 2, py + 7, { gap: 13, hitW: pw });
    // who is climbing and what they wear
    const c = player.char || charById(Save.data.char);
    const cy = py + ph + 5;
    drawClimber(ART.chars[c.id].idle[0], VW / 2 - 60, cy - 3, 1, Save.data.hat);
    Font.draw(c.name, VW / 2 - 38, cy + 3, { color: c.accent || '#ffffff', outline: true });
    const charms = Save.data.equippedCharms.map((id) => CHARMS.find((x) => x.id === id)).filter(Boolean);
    charms.forEach((ch, i) => Font.draw(CHARM_ICON[ch.id] || '★', VW / 2 + 40 + i * 12, cy + 3, { color: ch.col, outline: true }));
    if (!touchUI()) hint(`${keyName('pause')} RESUME`);
  },
};

// ---------------------------------------------------------------------
//  Level clear
// ---------------------------------------------------------------------
const ClearScreen = {
  enter() {
    this.t = 0;
    const R = PlayScreen.result || {};
    // the final boss of a Boss Rush gets its own victory panel
    if (R.bossRush || PlayScreen.bossRush) {
      Screens.stack[Screens.stack.length - 1] = BossRushClearScreen;
      BossRushClearScreen.enter(R);
      return;
    }
    const last = PlayScreen.levelIdx >= LEVELS.length - 1;
    this.menu = new Menu([
      { label: last ? 'SEE THE ENDING' : 'NEXT LEVEL', act: () => (last ? Screens.go(StoryScreen, 'ending') : Screens.go(PlayScreen, PlayScreen.levelIdx + 1)) },
      { label: 'PLAY AGAIN', act: () => Screens.go(PlayScreen, PlayScreen.levelIdx) },
      { label: 'LEVEL MAP', act: () => Screens.go(MapScreen, Math.min(PlayScreen.levelIdx + (last ? 0 : 1), LEVELS.length - 1)) },
    ]);
    this.R = R;
    // wallet: trust the game's tally, else measure it
    this.earned = R.walletEarned != null ? R.walletEarned : Math.max(0, Save.data.wallet - (UiState.walletStart || 0));
    const L = level;
    this.hasRelic = !!(L && L.relic) || levelHasRelic(PlayScreen.levelIdx);
    this.relicNew = !!(L && L.relic && L.relic.got && !L.relic.alreadyFound);
    this.relicOld = !this.relicNew && !!(Save.data.relics && Save.data.relics[PlayScreen.levelIdx]);
    this.starSounds = 0;
    MapScreen.lastSel = Math.min(PlayScreen.levelIdx + (last ? 0 : 1), LEVELS.length - 1);
  },
  update(dt) {
    this.t += dt;
    PlayScreen.updateCleared(dt);
    const starTimes = [1.0, 1.35, 1.7];
    while (this.starSounds < 3 && this.t > starTimes[this.starSounds]) { if (this.R.stars && this.R.stars[this.starSounds]) Sound.sfx('checkpoint'); this.starSounds++; }
    if (this.t > 0.6) this.menu.update(dt);
    else if (Input.pressed.confirm || Input.pointer.clicked) { Input.pointer.clicked = false; this.t = 2; }
  },
  render() {
    const R = this.R, t = this.t;
    const a = Math.min(1, t * 3);
    ctx.globalAlpha = a; ctx.fillStyle = 'rgba(10,8,20,0.62)'; ctx.fillRect(0, 0, VW, VH); ctx.globalAlpha = 1;
    const y0 = Math.round(lerp(-130, 8, easeOutBack(Math.min(1, t * 2.2))));
    const pw = 248, px = Math.round(VW / 2 - pw / 2);
    panel(px, y0, pw, 200, '#ffd84a');
    Font.draw(PlayScreen.levelIdx === LEVELS.length - 1 ? 'SUMMIT REACHED!' : 'LEVEL CLEAR!', VW / 2, y0 + 6, { color: '#ffd84a', align: 'center', outline: true, scale: 2 });
    Font.draw(level.def.name, VW / 2, y0 + 23, { color: '#ffffff', align: 'center', outline: true });
    const count = (v, start) => Math.round((v || 0) * clamp((t - start) * 2.5, 0, 1));
    const rows = [
      ['TIME', formatTime((R.time || 0) * clamp((t - 0.3) * 2.5, 0, 1)) + (R.newBest && t > 0.7 ? '  NEW BEST!' : ''), '#ffffff'],
      ['GEMS', `${count(R.gems, 0.4)} / ${R.total || 0}` + (R.total && R.gems >= R.total ? '  ALL!' : ''), '#4ae0ff'],
    ];
    if (this.hasRelic) rows.push(['GOLDEN RELIC', this.relicNew ? '👑 FOUND!' : this.relicOld ? '👑 ALREADY FOUND' : 'NOT FOUND', this.relicNew || this.relicOld ? '#ffe066' : '#6a6080']);
    rows.push(['DEATHS', `${count(R.deaths, 0.5)}`, '#c8c0d8']);
    rows.push(['FOES BONKED', `${count(R.kills, 0.6)}`, '#ff9a6a']);
    if (R.secretTotal > 0) rows.push(['SECRETS', `${R.secrets} / ${R.secretTotal}`, '#7aff9a']);
    rows.push(['WALLET EARNED', `+◆ ${count(this.earned, 0.7)}`, '#4ae0ff']);
    const step = rows.length > 6 ? 9 : 10;
    rows.forEach(([k, v, c], i) => {
      const yy = y0 + 35 + i * step;
      Font.draw(k, px + 14, yy, { color: '#a8a0c0' });
      Font.draw(v, px + pw - 14, yy, { color: c, align: 'right', outline: true });
    });
    const sy = y0 + 35 + rows.length * step + 6;
    const labels = ['CLEAR', 'ALL GEMS', `UNDER ${formatTime(level.def.par, false)}`];
    for (let s = 0; s < 3; s++) {
      const st = [1.0, 1.35, 1.7][s];
      const on = R.stars && R.stars[s] && t > st;
      const sc = on ? 1 + Math.max(0, 0.5 - (t - st)) * 2 : 1;
      const x = VW / 2 - 70 + s * 70;
      if (on) uiGlow('gold', x, sy + 6, 14 + (sc - 1) * 12, 0.7);
      Font.draw('★', x, sy - Math.round((sc - 1) * 6), { color: on ? '#ffd84a' : '#3a3450', align: 'center', outline: true, scale: sc > 1.2 ? 3 : 2 });
      Font.draw(labels[s], x, sy + 17, { color: on ? '#fff4c0' : '#6a6080', align: 'center' });
    }
    const my = sy + 28;
    if (R.unlockedChar && t > 2) {
      const c = charById(R.unlockedChar), F = ART.chars[c.id];
      const hop = Math.abs(Math.sin(t * 5)) * 5;
      const msg = `NEW CLIMBER: ${c.name}!`, mw = Font.width(msg);
      uiGlow('gold', VW / 2 - mw / 2 - 12, my + 2, 16, 0.6);
      drawClimber(Math.floor(t * 5) % 2 ? F.jump : F.idle[0], VW / 2 - mw / 2 - 22, my - 10 - hop, 1);
      Font.draw(msg, VW / 2 + 6, my, { color: c.accent || '#ffd84a', align: 'center', outline: true });
    } else if (R.unlockedLevel && t > 2) Font.draw('NEXT LEVEL UNLOCKED - KEEP CLIMBING!', VW / 2, my, { color: '#7aff9a', align: 'center', outline: true });
    if (t > 0.6) this.menu.render(VW / 2, Math.min(my + 13, y0 + 200 - 38), { gap: 12, hitW: 200 });
  },
};

// ---------------------------------------------------------------------
//  Boss Rush victory
// ---------------------------------------------------------------------
const BossRushClearScreen = {
  enter(R) {
    this.t = 0;
    R = R || PlayScreen.result || {};
    this.R = R;
    this.time = R.time != null ? R.time : PlayScreen.rushTime || 0;
    this.best = R.best != null ? R.best : Save.data.bossRushBest;
    this.newBest = R.newBest != null ? !!R.newBest : (this.best == null || this.time <= this.best + 1e-6);
    this.reward = R.walletEarned != null ? R.walletEarned : 100;
    this.menu = new Menu([
      { label: 'RUSH AGAIN', act: () => { if (typeof PlayScreen.startBossRush === 'function') PlayScreen.startBossRush(); } },
      { label: 'TITLE SCREEN', act: () => { PlayScreen.bossRush = false; Screens.go(TitleScreen); } },
      { label: 'TROPHIES', act: () => { PlayScreen.bossRush = false; Screens.go(TrophyScreen, TitleScreen); } },
    ]);
    this.shown = false;
  },
  update(dt) {
    this.t += dt;
    if (PlayScreen.updateCleared) PlayScreen.updateCleared(dt);
    if (!this.shown && this.t > 1.2) { this.shown = true; Sound.sfx(this.newBest ? 'unlock' : 'checkpoint'); }
    if (this.t > 0.8) this.menu.update(dt);
    else if (Input.pressed.confirm || Input.pointer.clicked) { Input.pointer.clicked = false; this.t = 1.3; }
  },
  render() {
    const t = this.t;
    ctx.globalAlpha = Math.min(1, t * 3); ctx.fillStyle = 'rgba(14,6,20,0.7)'; ctx.fillRect(0, 0, VW, VH); ctx.globalAlpha = 1;
    // rotating victory rays
    ctx.save(); ctx.translate(VW / 2, 52); ctx.rotate(t * 0.3);
    ctx.fillStyle = 'rgba(255,90,122,0.08)';
    for (let i = 0; i < 12; i++) { ctx.rotate(Math.PI / 6); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(260, -26); ctx.lineTo(260, 26); ctx.fill(); }
    ctx.restore();
    const y0 = Math.round(lerp(-140, 12, easeOutBack(Math.min(1, t * 2))));
    const pw = 240, px = Math.round(VW / 2 - pw / 2);
    panel(px, y0, pw, 190, '#ff5a7a', 0.92);
    Font.draw('BOSS RUSH', VW / 2, y0 + 7, { color: '#ff7a9a', align: 'center', outline: '#2a0812', scale: 2 });
    Font.draw('VICTORY!', VW / 2, y0 + 24, { color: '#ffd84a', align: 'center', outline: '#3a2408', scale: 3 });
    // the four boss emblems, beaten
    for (let i = 0; i < 4; i++) {
      const x = VW / 2 - 45 + i * 30, on = t > 0.5 + i * 0.15;
      ctx.fillStyle = on ? '#3a1020' : '#1a1020'; circle(x, y0 + 58, 9);
      Font.draw(on ? '👑' : '☠', x, y0 + 55, { color: on ? '#ffd84a' : '#5a4050', align: 'center', outline: '#100c1c' });
    }
    const k = clamp((t - 0.4) * 2, 0, 1);
    Font.draw('TOTAL TIME', px + 16, y0 + 76, { color: '#a8a0c0' });
    Font.draw(formatTime(this.time * k), px + pw - 16, y0 + 74, { color: '#ffffff', align: 'right', outline: true, scale: 2 });
    Font.draw('BEST', px + 16, y0 + 94, { color: '#a8a0c0' });
    Font.draw(this.best != null ? formatTime(this.best) : '--:--', px + pw - 16, y0 + 94, { color: '#ffe680', align: 'right', outline: true });
    if (this.newBest && t > 1.2) {
      const pulse = 1 + Math.sin(t * 6) * 0.08;
      ctx.fillStyle = '#ffd84a'; ctx.fillRect(Math.round(VW / 2 - 34 * pulse), y0 + 106, Math.round(68 * pulse), 12);
      Font.draw('NEW BEST!', VW / 2, y0 + 109, { color: '#3a2408', align: 'center' });
    }
    Font.draw('REWARD', px + 16, y0 + 124, { color: '#a8a0c0' });
    Font.draw(`+◆ ${Math.round(this.reward * clamp((t - 0.9) * 2, 0, 1))}`, px + pw - 16, y0 + 124, { color: '#4ae0ff', align: 'right', outline: true });
    if (t > 0.8) this.menu.render(VW / 2, y0 + 142, { gap: 13, hitW: 200 });
  },
};

// ---------------------------------------------------------------------
//  Credits / final results
// ---------------------------------------------------------------------
const CreditsScreen = {
  enter() { this.t = 0; Sound.Music.play('victory'); },
  update(dt) {
    this.t += dt;
    if ((Input.pressed.confirm || Input.pressed.back || Input.pointer.clicked) && this.t > 1.5) { Input.pointer.clicked = false; Screens.go(TitleScreen); }
  },
  render() {
    const g = ctx.createLinearGradient(0, 0, 0, VH); g.addColorStop(0, '#ff9a6a'); g.addColorStop(1, '#ffe0a0');
    ctx.fillStyle = g; ctx.fillRect(0, 0, VW, VH);
    drawStoryMountain(0.35);
    let gems = 0, total = 0, best = 0, stars = 0;
    const deaths = Save.data.totalDeaths;
    LEVELS.forEach((_, i) => { const s = Save.data.levels[i]; total += parseLevelGemTotal(i); if (s) { gems += s.gems.length; best += s.best || 0; stars += s.stars.filter(Boolean).length; } });
    panel(VW / 2 - 130, 14, 260, 160, '#ffd84a');
    Font.draw('THANK YOU FOR CLIMBING!', VW / 2, 22, { color: '#ffd84a', align: 'center', outline: true, scale: 2 });
    const lines = [
      ['TOTAL GEMS', `${gems} / ${total}`], ['STARS', `${stars} / ${LEVELS.length * 3}`], ['RELICS', `${Save.totalRelics()} / ${relicTotal()}`],
      ['BEST TIMES SUM', formatTime(best)], ['TOTAL TUMBLES', String(deaths)],
    ];
    lines.forEach(([k, v], i) => { Font.draw(k, VW / 2 - 110, 44 + i * 12, { color: '#c8c0d8' }); Font.draw(v, VW / 2 + 110, 44 + i * 12, { color: '#ffffff', align: 'right', outline: true }); });
    Font.draw('GOLDEN MOSSY IS NOW PLAYABLE!', VW / 2, 110, { color: '#ffd84a', align: 'center', outline: true });
    Font.draw('CAN YOU COLLECT EVERY GEM AND STAR?', VW / 2, 124, { color: '#fff4c0', align: 'center' });
    Font.draw('FOURTEEN WORLDS CLIMBED. LEGENDARY.', VW / 2, 136, { color: '#ffffff', align: 'center', outline: true });
    Font.draw('A GAME ABOUT CLIMBING HIGHER.', VW / 2, 154, { color: '#a8a0c0', align: 'center' });
    CHARACTERS.forEach((c, i) => { const F = ART.chars[c.id]; ctx.drawImage(F.idle[Math.floor(this.t * 2 + i) % 2].c, VW / 2 - (CHARACTERS.length * 22) / 2 + i * 22, 182 - Math.abs(Math.sin(this.t * 4 + i)) * 8); });
    if (this.t > 1.5 && Math.floor(this.t * 2) % 2) hint(Input.device === 'touch' ? 'TAP TO CONTINUE' : 'PRESS ' + keyName('confirm'));
  },
};

// ---------------------------------------------------------------------
//  Boot, scaling, touch overlay, main loop
// ---------------------------------------------------------------------
function resize() {
  const ww = window.innerWidth, wh = window.innerHeight;
  const s = Math.min(ww / VW, wh / VH);
  const si = Math.floor(s);
  const scale = si >= 2 && s - si < 0.25 ? si : s;
  canvas.style.width = Math.floor(VW * scale) + 'px';
  canvas.style.height = Math.floor(VH * scale) + 'px';
}
window.addEventListener('resize', resize);

const touchEl = document.getElementById('touch');
Input.bindTouchPad(touchEl);
let touchShown = false;
const touchSync = { size: null, label: null, cd: -1, superOn: null };
function updateTouchVisibility() {
  if (!touchEl) return;
  const S = Save.data.settings;
  const want = S.touch === 'on' || (S.touch === 'auto' && (Input.device === 'touch' || (Input.hasTouch && Input.device !== 'kb' && Input.device !== 'pad')));
  const show = want && Screens.top === PlayScreen && !PlayScreen.cleared && Screens.fadeDir !== 1;
  if (show !== touchShown) {
    touchShown = show;
    touchEl.classList.toggle('show', show);
    if (!show) { Input.releaseTouches(); for (const b of touchEl.querySelectorAll('.on')) b.classList.remove('on'); }
  }
  const size = String(S.touchSize || 1);
  if (touchSync.size !== size) { touchSync.size = size; touchEl.style.setProperty('--s', size); }
  const p = typeof player !== 'undefined' ? player : null;
  // the power button is always there, labelled for the current climber
  const abil = document.getElementById('b-act');
  if (abil) {
    const label = powerButtonLabel(p && p.char ? p.char.id : Save.data.char);
    if (touchSync.label !== label) {
      touchSync.label = label;
      abil.classList.add('show');
      const lab = document.getElementById('b-act-label');
      if (lab) lab.textContent = label;
    }
    // cooldown wedge (fraction of cooldown left)
    let cd = 0;
    if (p && show) {
      if (p.abilCd > 0) cd = p.abilCd / (p.abilMaxCd || 0.5);
      else if (p.dashCd > 0) cd = p.dashCd / (p.dashMaxCd || 0.5);
      else if (p.rollCd > 0) cd = p.rollCd / (p.rollMaxCd || 0.6);
      cd = clamp(cd, 0, 1);
    }
    const q = Math.round(cd * 50) / 50;
    if (q !== touchSync.cd) { touchSync.cd = q; abil.style.setProperty('--cd', String(q)); }
  }
  const sup = document.getElementById('b-super');
  if (sup) {
    const ready = !!(p && show && p.superGauge >= 100);
    if (touchSync.superOn !== ready) { touchSync.superOn = ready; sup.classList.toggle('show', ready); sup.classList.toggle('ready', ready); }
  }
}

// ---------------------------------------------------------------------
//  Running inside the Android / desktop app (Tauri)
// ---------------------------------------------------------------------
const TAURI = window.__TAURI__ || null;
const IS_APP = !!TAURI;
const APP_VERSION = '__APP_VERSION__';
function exitApp() {
  try { if (TAURI && TAURI.app && TAURI.app.exit) { TAURI.app.exit(0); return; } } catch (e) { /* fall through */ }
  try { if (TAURI && TAURI.process && TAURI.process.exit) TAURI.process.exit(0); } catch (e) { /* nothing else to do */ }
}
// Android back button: behave like Escape (pause in game, back in menus) instead of quitting
function hookBackButton() {
  try {
    if (TAURI && TAURI.app && typeof TAURI.app.onBackButtonPress === 'function') {
      TAURI.app.onBackButtonPress(() => {
        window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Escape' }));
        setTimeout(() => window.dispatchEvent(new KeyboardEvent('keyup', { code: 'Escape' })), 60);
      });
    }
  } catch (e) { /* not available: default back behaviour */ }
}

function pauseIfPlaying() { if (Screens.top === PlayScreen && !PlayScreen.cleared) Screens.open(PauseScreen); }
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { pauseIfPlaying(); Sound.suspend(); } else Sound.resume();
});
window.addEventListener('blur', pauseIfPlaying);

let lastT = performance.now(), acc = 0;
function frame(now) {
  let ft = (now - lastT) / 1000; lastT = now;
  if (ft > 0.25) ft = 0.25;
  acc += ft;
  let steps = 0;
  while (acc >= STEP && steps < 5) {
    Input.poll();
    if (Input.pressed.mute) {
      const s = Save.data.settings;
      if (s.music > 0 || s.sfx > 0) { s._m = s.music; s._s = s.sfx; s.music = 0; s.sfx = 0; } else { s.music = s._m || 0.55; s.sfx = s._s || 0.8; }
      Sound.applyVolumes(); Save.write();
    }
    if (Input.pressed.fullscreen) toggleFullscreen();
    if (Input.any) Sound.init();
    Screens.update(STEP);
    acc -= STEP; steps++;
  }
  if (steps === 5) acc = 0;
  // on 90/120Hz screens many frames have no new game step: skip the redraw to save battery
  if (steps > 0) { Screens.render(); updateTouchVisibility(); }
  requestAnimationFrame(frame);
}

// ---------------------------------------------------------------------
//  Boot behind the loading screen
// ---------------------------------------------------------------------
function setLoad(p, msg) {
  const f = document.getElementById('ld-fill'), m = document.getElementById('ld-msg');
  if (f) f.style.width = Math.round(p * 100) + '%';
  if (m && msg) m.textContent = msg;
}
// let the loader paint between heavy steps (falls back to a timer if rAF is paused)
const nextPaint = () => new Promise((res) => {
  let done = false;
  const go = () => { if (!done) { done = true; res(); } };
  requestAnimationFrame(() => setTimeout(go, 0));
  setTimeout(go, 100);
});

async function boot() {
  const t0 = performance.now();
  resize();
  setLoad(0.12, 'Waking up Mossy'); await nextPaint();
  buildArt();
  setLoad(0.42, 'Painting the mountain'); await nextPaint();
  MenuBG.init(); MapScreen.canvas = buildMapArt();
  setLoad(0.7, 'Gathering storm clouds'); await nextPaint();
  OpeningScreen.prepare();
  setLoad(0.9, 'Tuning the birds'); await nextPaint();
  hookBackButton();
  const q = new URLSearchParams(location.search);
  if (q.has('level')) {
    Sound.init();
    Screens.now(PlayScreen, clamp(parseInt(q.get('level'), 10) - 1 || 0, 0, LEVELS.length - 1));
  } else if (q.has('sprites')) {
    Screens.now(SpriteSheetScreen);
  } else if (q.get('bossrush') === '1' && typeof PlayScreen.startBossRush === 'function') {
    Sound.init();
    TitleScreen.started = true;
    Screens.now(TitleScreen);
    PlayScreen.startBossRush();
  } else Screens.now(OpeningScreen);
  if (q.has('debug')) exposeDebug();
  setLoad(1, 'Ready!');
  // keep the loader up long enough to be seen, never longer than needed
  await new Promise((r) => setTimeout(r, Math.max(0, 900 - (performance.now() - t0))));
  const ld = document.getElementById('loader');
  if (ld) { ld.classList.add('done'); setTimeout(() => ld.remove(), 600); }
  lastT = performance.now();
  requestAnimationFrame(frame);
}

// ?debug: drive the game deterministically from the console / tests
function exposeDebug() {
  const send = (type, code) => window.dispatchEvent(new KeyboardEvent(type, { code }));
  window.MC = {
    get level() { return level; }, player, enemies: () => enemies, Screens, PlayScreen, MapScreen, TitleScreen, OpeningScreen, OptionsScreen,
    CharScreen, HowToScreen, StoryScreen, PauseScreen, ClearScreen, BossRushClearScreen, ShopScreen, TrophyScreen, CreditsScreen,
    MenuBG, Save, cam, fx, LEVELS, CHARACTERS, CHARMS, HATS, TROPHIES, Input,
    play(i) { Sound.init(); Screens.now(PlayScreen, i); this.step(1); },
    bossRush() { Sound.init(); if (typeof PlayScreen.startBossRush === 'function') PlayScreen.startBossRush(); return this.step(40); },
    step(n = 1) { for (let i = 0; i < n; i++) { Input.poll(); Screens.update(STEP); } Screens.render(); updateTouchVisibility(); return { x: player.x, y: player.y, dead: player.dead, hearts: player.hearts, screen: Screens.top && Object.keys(window.MC).find((k) => window.MC[k] === Screens.top) }; },
    down(code) { send('keydown', code); }, up(code) { send('keyup', code); },
    tap(code, n = 1) { send('keydown', code); this.step(n); send('keyup', code); return this.step(1); },
    hold(code, n) { send('keydown', code); const r = this.step(n); send('keyup', code); return r; },
    tp(tx, ty) { placePlayer(tx * TS + 3, ty * TS + TS - player.h); updateCamera(0, true); return this.step(1); },
    power(kind) { grantPower(kind); },
    char(id) { Save.data.char = id; setupPlayer(id); },
    wallet(n) { Save.data.wallet = Math.max(0, n | 0); Save.write(); return Save.data.wallet; },
    trophy(id) { return Save.unlockTrophy(id); },
  };
}

// developer view: ?sprites
const SpriteSheetScreen = {
  update() {},
  render() {
    ctx.fillStyle = '#5a6a8a'; ctx.fillRect(0, 0, VW, VH);
    let x = 4, y = 4, rowH = 0;
    const put = (s) => {
      if (!s) return;
      const img = s.c || s;
      if (x + img.width + 4 > VW) { x = 4; y += rowH + 4; rowH = 0; }
      ctx.drawImage(img, x, y); x += img.width + 4; rowH = Math.max(rowH, img.height);
    };
    if (/sprites=2/.test(location.search)) return this.page2(put);
    for (const id in ART.chars) { const F = ART.chars[id]; [...F.idle, ...F.run, F.jump, F.fall, F.crouch].forEach(put); }
    ['beetle', 'spiny', 'bat', 'plant', 'wasp', 'slime', 'gem', 'mimic', 'spring', 'crusher'].forEach((k) => (ART[k] || []).forEach(put));
    [ART.batHang, ART.heart, ART.heartEmpty, ART.sign, ART.rock, ART.seed, ART.feather, ART.dawnGem].forEach(put);
    Object.values(ART.boss).forEach(put);
    ART.boulder.slice(0, 2).forEach(put); ART.clouds.forEach(put);
  },
  page2(put) {
    ['boar', 'bomb', 'bombLit', 'leaper', 'cloudy', 'penguin'].forEach((k) => (ART[k] || []).forEach(put));
    [ART.boarMad, ART.ghost, ART.ghostShy, ART.penguinSlide, ART.cannonball, ...Object.values(ART.power)].forEach(put);
    ART.saw.forEach(put); ART.sawBig.slice(0, 2).forEach(put);
    if (ART.hats) Object.values(ART.hats).forEach(put);
    for (const id in ART.chars) [ART.chars[id].blink, ...ART.chars[id].ball.slice(0, 2)].forEach(put);
  },
};
