// =====================================================================
//  GAMEPLAY — play screen, Boss Rush, optimized rendering, pre-baked
//  lighting, swaying foliage, interactive props & modern pixel HUD
// =====================================================================
const stats = { jumps: 0, deaths: 0, kills: 0, hits: 0, walletEarned: 0 };
let gemCombo = 0, gemComboT = 0;
const iris = { t: 0, dir: 0, cb: null, cx: VW / 2, cy: VH / 2 };
let SPIKE_IMG = null;
const BOSS_RUSH_LEVELS = [3, 7, 11, 13];

function collectGemFx(x, y) {
  gemCombo = gemComboT > 0 ? gemCombo + 1 : 0; gemComboT = 0.85;
  Sound.sfx('gem', gemCombo);
  burst(x, y, '#4ae0ff', 7, 55); burst(x, y, '#ffffff', 3, 30);
  hudGems.push({ x: x - cam.x, y: y - cam.y, t: 0 });
  hudPulse = 0.35;
  const crownBonus = (gemCombo >= 3 && typeof Save.hasCharm === 'function' && Save.hasCharm('crown')) ? 2 : 1;
  if (typeof Save.addWallet === 'function') Save.addWallet(crownBonus);
  stats.walletEarned = (stats.walletEarned || 0) + crownBonus;
  if (typeof addSuper === 'function') addSuper(4);
}

function collectRelicFx(x, y) {
  Sound.sfx('relic');
  addShake(4); fx.hitstop = 0.08;
  fx.flash = 0.35; fx.flashCol = '#ffd84a';
  burst(x, y, '#ffd84a', 22, 105); burst(x, y, '#ffffff', 10, 65);
  banner('GOLDEN RELIC FOUND!', '#ffd84a', 1.8);
  floatText(x, y - 10, '+15 ◆', '#ffd84a');
  if (typeof Save.addWallet === 'function') Save.addWallet(15);
  stats.walletEarned = (stats.walletEarned || 0) + 15;
  Save.data.relics = Save.data.relics || {};
  Save.data.relics[PlayScreen.levelIdx] = true;
  if (typeof Save.unlockTrophy === 'function') {
    Save.unlockTrophy('relic1');
    if (Save.totalRelics && Save.totalRelics() >= LEVELS.length) Save.unlockTrophy('relic_all');
  }
  Save.write();
  if (typeof addSuper === 'function') addSuper(30);
}

const hudGems = [];
let hudPulse = 0;
function gemsGot() { return level.gems.filter((g) => g.got).length; }

function springContacts() {
  const p = player;
  for (const s of level.springs) {
    if (p.vy >= 0 && p.prevBottom <= s.y + 10 && rectHit(p.x, p.y, p.w, p.h, s.x + 2, s.y + 7, 12, 9)) {
      p.y = s.y + 7 - p.h; p.remY = 0; p.vy = -PHYS.SPRING_V; p.springLock = 0.55; p.varJump = false;
      p.canDouble = true; p.canDash = true; p.slam = 0; p.onGround = false; p.ground = null; p.coyote = 0;
      p.sx = 0.6; p.sy = 1.45; s.t = 0.22;
      Sound.sfx('spring'); burst(s.x + 8, s.y + 8, '#ffffff', 8, 50);
    }
  }
}

const PlayScreen = {
  levelIdx: 0,
  buffered: new Set(),
  bossRush: false,
  rushIdx: 0,
  rushTime: 0,

  startBossRush() {
    this.bossRush = true;
    this.rushIdx = 0;
    this.rushTime = 0;
    Screens.go(PlayScreen, BOSS_RUSH_LEVELS[0], { bossRush: true });
  },

  enter(idx, opts = {}) {
    this.bossRush = !!opts.bossRush;
    this.buffered.clear();
    this.levelIdx = idx;
    startLevel(idx);
    setupPlayer(Save.data.char);
    player.facing = 1;
    placePlayer(level.spawn.x, level.spawn.y);
    Object.assign(stats, { jumps: 0, deaths: 0, kills: 0, hits: 0, walletEarned: 0 });
    fx.shake = fx.hitstop = fx.flash = gemCombo = gemComboT = 0;
    fx.particles = []; fx.texts = []; fx.banners = []; fx.weather = []; fx.arcs = [];

    // Boss Rush: warp straight into the Boss Arena with full hearts + shield!
    if (this.bossRush) {
      const trig = level.triggers['9'] && level.triggers['9'].at(-1);
      if (trig) {
        placePlayer(trig.x + 3, trig.y + TS - player.h);
        level.checkpoint = { x: trig.x, y: trig.y, active: true };
      }
      player.shield = true;
      player.hearts = player.maxHearts;
    }

    updateCamera(0, true);
    this.cleared = false; this.clearOpened = false; this.introT = this.bossRush ? 2.2 : 3.2; this.clearT = 0;
    const save = Save.level(idx);
    level.ghost = new Set(save.gems);
    Sound.Music.play(this.bossRush ? 'rush' : (level.def.music || THEMES[level.theme].music));
    iris.cx = player.x+5-cam.x; iris.cy = player.y+7-cam.y;
    iris.t = 0; iris.dir = 1; iris.cb = null;
    initWeatherParticles();
    if (!SPIKE_IMG) { SPIKE_IMG = {}; for (const d of ['^', 'v']) { const B = PixBuf(TS, TS); paintSpike((x, y, c) => B.put(x, y, c), d); SPIKE_IMG[d] = B.done(); } }
    hudGems.length = 0;
    if (this.bossRush) banner(`BOSS RUSH ${this.rushIdx + 1}/${BOSS_RUSH_LEVELS.length}`, '#ff5a7a', 1.9);
  },

  restartLevel() {
    if (this.bossRush) this.startBossRush();
    else this.enter(this.levelIdx);
  },

  onBossRushDefeat(b) {
    this.rushIdx++;
    if (this.rushIdx < BOSS_RUSH_LEVELS.length) {
      banner(`${b.bossName} DOWN! NEXT BOSS!`, '#ffd84a', 1.8);
      Sound.sfx('clear');
      iris.cx = player.x + 5 - cam.x; iris.cy = player.y + 7 - cam.y;
      iris.dir = -1;
      iris.cb = () => this.enter(BOSS_RUSH_LEVELS[this.rushIdx], { bossRush: true });
    } else {
      // ALL 4 BOSSES DEFEATED!
      this.cleared = true; this.clearT = 0;
      Sound.sfx('clear'); Sound.Music.play('victory');
      const prev = Save.data.bossRushBest;
      const newBest = prev == null || this.rushTime < prev;
      if (newBest) Save.data.bossRushBest = this.rushTime;
      if (typeof Save.addWallet === 'function') Save.addWallet(100);
      if (typeof Save.unlockTrophy === 'function') Save.unlockTrophy('boss_rush');
      Save.write();
      this.result = {
        bossRush: true, time: this.rushTime, best: Save.data.bossRushBest, newBest,
        gems: 0, total: 0, deaths: stats.deaths, kills: stats.kills, secrets: 0, secretTotal: 0,
        relicFound: false, walletEarned: 100, stars: [true, true, this.rushTime <= 180],
        unlockedChar: null, unlockedLevel: false,
      };
    }
  },

  update(dt) {
    if (iris.dir !== 0) {
      iris.t = clamp(iris.t + iris.dir * dt * 5.5, 0, 1);
      if (iris.dir < 0 && iris.t <= 0) { iris.dir = 1; const cb = iris.cb; iris.cb = null; if (cb) cb(); }
      else if (iris.dir > 0 && iris.t >= 1) iris.dir = 0;
    }
    if (this.cleared) { this.updateCleared(dt); return; }
    if (Input.pressed.pause && iris.dir >= 0) { Screens.open(PauseScreen); return; }
    if (Input.pressed.retry && iris.dir === 0) {
      iris.cx = player.x + 5 - cam.x; iris.cy = player.y + 7 - cam.y;
      iris.dir = -1; iris.cb = () => respawnAtCheckpoint();
      Sound.sfx('back');
    }
    if (iris.dir < 0) return;
    if (fx.hitstop > 0) {
      if (!player.dead) for (const key of ['jump','action','super']) if (Input.pressed[key]) this.buffered.add(key);
      fx.hitstop -= dt; updateFx(dt * 0.2); return;
    }
    for (const key of this.buffered) Input.pressed[key] = true;
    this.buffered.clear();
    this.introT -= dt;
    gemComboT -= dt;
    const L = level;
    const wdt = dt * worldTimeScale();
    if (!player.dead) {
      L.time += dt;
      if (this.bossRush) this.rushTime += dt;
    }
    L.hazardTime += wdt;
    updatePlatforms(wdt);
    updatePlayer(dt);
    updateScarf(dt);
    updateWorldExtras(dt);
    updateHazards(wdt); updateTricks(wdt);
    updateCrumbles(wdt); updateCollapses(wdt); updateSprings(dt); updateCrushers(wdt); updateStals(wdt);
    updateRocks(wdt); updateBoulders(wdt); updateLava(wdt); updateWeather(wdt); updateEvents(dt);
    updateFinishHop(dt); updatePopSpikes(wdt); updateSecrets(dt);
    updateEnemies(wdt); enemyContacts(); hazardContacts();
    updatePowerups(dt);
    this.pickups(dt);
    L.darkness = approach(L.darkness, L.darkTarget, dt * 0.8);
    if (L.sunrise) L.sunrise = Math.min(1, L.sunrise + dt * 0.25);
    if (player.dead && player.deadT <= 0.55 && iris.dir === 0) {
      iris.cx = player.x + 5 - cam.x; iris.cy = player.y + 7 - cam.y;
      iris.dir = -1; iris.cb = () => respawnAtCheckpoint();
    }
    updateCamera(dt);
    updateFx(dt);
    updateWeatherParticles(wdt);
    updateHudFx(dt);
  },

  pickups(dt) {
    const p = player, L = level;
    if (p.dead || p.poof > 0) return;
    for (const g of L.gems) {
      if (g.got || g.mimic) continue;
      if (rectHit(p.x - 1, p.y - 1, p.w + 2, p.h + 2, g.x, g.y, 12, 10)) { g.got = true; collectGemFx(g.x + 6, g.y + 5); }
    }
    if (L.relic && !L.relic.got) {
      if (rectHit(p.x - 2, p.y - 2, p.w + 4, p.h + 4, L.relic.x, L.relic.y, 12, 12)) {
        L.relic.got = true; collectRelicFx(L.relic.x + 6, L.relic.y + 6);
      }
    }
    for (const h of L.hearts) {
      if (h.got || p.hearts >= p.maxHearts) continue;
      if (rectHit(p.x, p.y, p.w, p.h, h.x, h.y, 9, 8)) {
        h.got = true; p.hearts++; Sound.sfx('heart'); burst(h.x + 4, h.y + 4, '#ff4d6d', 10, 50); floatText(h.x + 4, h.y - 4, '+1 ♥', '#ff4d6d');
      }
    }
    springContacts();
    for (const cp of L.checkpoints) {
      if (cp.active) continue;
      if (rectHit(p.x, p.y, p.w, p.h, cp.x - 2, cp.y - 8, 20, 24)) {
        cp.active = true; cp.t = 0;
        L.checkpoint = cp;
        cp.midRise = !!(L.lava && L.lava.active);
        p.hearts = Math.max(p.hearts, p.maxHearts);
        Sound.sfx('checkpoint'); burst(cp.x + 10, cp.y + 2, '#7aff9a', 16, 70);
        floatText(cp.x + 8, cp.y - 14, 'CHECKPOINT', '#7aff9a');
      }
    }
    L.activeSign = null;
    for (const s of L.signs) if (rectHit(p.x, p.y, p.w, p.h, s.x - 6, s.y, TS + 12, TS)) L.activeSign = s;
    const F = L.finish;
    if (F && !F.hop) {
      const ev = L.events.find((e) => e.type === 'flagRun');
      const pending = ev && F.hops < (ev.markers || []).length;
      if (!pending && rectHit(p.x, p.y, p.w, p.h, F.x - 2, F.y - 16, 20, 32)) this.complete();
    }
    const D = L.dawnGem;
    if (D && !D.got) {
      D.t += dt; D.y = approach(D.y, D.ty, 30 * dt);
      if (rectHit(p.x, p.y, p.w, p.h, D.x, D.y, 16, 14)) { D.got = true; this.complete(); }
    }
  },

  complete() {
    const L = level;
    this.cleared = true; this.clearT = 0;
    Sound.sfx('clear');
    if (Sound.Music.setTempoScale) Sound.Music.setTempoScale(1);
    if (!L.dawnGem) Sound.Music.stop();
    burst(player.x + 5, player.y, '#ffd84a', 30, 120);
    player.vx = 0;
    const save = Save.level(this.levelIdx);
    const got = L.gems.filter((g) => g.got).map((g) => g.id);
    const newGems = got.filter((id) => !save.gems.includes(id)).length;
    save.gems = [...new Set([...save.gems, ...got])];
    const firstClear = !save.done;
    const newBest = save.best == null || L.time < save.best;
    if (newBest) save.best = L.time;
    save.done = true;
    save.deaths += L.deaths;
    const allGems = got.length >= L.gemTotal;
    const fast = L.time <= (L.def.par || 999);
    save.stars = [true, save.stars[1] || save.gems.length >= L.gemTotal, save.stars[2] || fast];
    const unlockedBefore = Save.data.unlocked;
    Save.data.unlocked = Math.max(Save.data.unlocked, Math.min(LEVELS.length, this.levelIdx + 2));
    let unlockedChar = null;
    if (this.levelIdx === LEVELS.length - 1 && !Save.data.secret) { Save.data.secret = true; unlockedChar = 'golden'; }
    if (firstClear) { const c = CHARACTERS.find((ch) => ch.unlockAt === this.levelIdx); if (c) unlockedChar = c.id; }
    // Bonus wallet reward for level clear
    const clearBonus = (firstClear ? 12 : 5) + (allGems ? 8 : 0) + (fast ? 6 : 0);
    if (typeof Save.addWallet === 'function') Save.addWallet(clearBonus);
    stats.walletEarned = (stats.walletEarned || 0) + clearBonus;
    // Trophies
    if (typeof Save.unlockTrophy === 'function') {
      Save.unlockTrophy('first_clear');
      if (stats.hits === 0 && L.deaths === 0) Save.unlockTrophy('untouchable');
      if (fast) Save.unlockTrophy('speedrun');
    }
    Save.write();
    this.result = {
      bossRush: false,
      time: L.time, best: save.best, newBest: newBest && !firstClear, gems: got.length, total: L.gemTotal,
      deaths: L.deaths, kills: L.kills, secrets: L.secretsFound, secretTotal: L.secrets.length,
      relicFound: !!(L.relic && L.relic.got) || !!(Save.data.relics && Save.data.relics[this.levelIdx]),
      walletEarned: stats.walletEarned || clearBonus,
      stars: [true, allGems, fast], newGems, unlockedChar,
      unlockedLevel: Save.data.unlocked > unlockedBefore,
    };
  },

  updateCleared(dt) {
    this.clearT += dt;
    updateFx(dt); updateWeatherParticles(dt); updateHudFx(dt); updateScarf(dt);
    updateEnemies(dt);
    const p = player;
    p.vy += 900 * dt; if (moveY(p, p.vy * dt)) { p.vy = 0; }
    p.onGround = !!groundUnder(p);
    if (p.onGround && this.clearT < 1.6 && this.clearT > 0.2) { p.vy = -220; p.sx = 0.8; p.sy = 1.2; }
    p.sx = approach(p.sx, 1, dt * 3); p.sy = approach(p.sy, 1, dt * 3);
    p.anim += dt * 5;
    if (level.sunrise) level.sunrise = Math.min(1, level.sunrise + dt * 0.25);
    updateCamera(dt);
    if (this.clearT > 1.5 && Math.random() < 0.15) burst(cam.x + rand(40, VW - 40), cam.y + rand(30, 100), pick(['#ffd84a', '#4ae0ff', '#ff7aa8', '#7aff9a']), 12, 70, { g: 60 });
    if (this.clearT > 1.8 && !this.clearOpened) { this.clearOpened = true; Screens.open(ClearScreen); }
  },

  render() {
    renderWorld();
    renderHUD();
    if (iris.dir !== 0 || iris.t < 1) drawIris(iris.t, iris.cx, iris.cy);
  },
};

// ---------------------------------------------------------------------
//  Optimized Background (pre-baked sky strips, painterly layers, mist, waterfalls)
// ---------------------------------------------------------------------
const _gameSkyCache = {};
function getSkyStrip(key, top, bot) {
  const k = key + top + bot;
  let c = _gameSkyCache[k];
  if (!c) {
    c = newCanvas(1, VH);
    const g = c.getContext('2d');
    const gr = g.createLinearGradient(0, 0, 0, VH);
    gr.addColorStop(0, top); gr.addColorStop(1, bot);
    g.fillStyle = gr; g.fillRect(0, 0, 1, VH);
    _gameSkyCache[k] = c;
  }
  return c;
}

function drawBackground() {
  const L = level, th = THEMES[L.theme];
  const maxY = Math.max(1, L.h * TS - VH);
  const alt = L.h * TS > VH * 2 ? 1 - cam.y / maxY : 0;

  if (L.sunrise) {
    const top = mixColor(th.sky[0], '#ff9a6a', L.sunrise * 0.8);
    const bot = mixColor(th.sky[1], '#ffe0a0', L.sunrise);
    const gr = ctx.createLinearGradient(0, 0, 0, VH);
    gr.addColorStop(0, top); gr.addColorStop(1, bot);
    ctx.fillStyle = gr; ctx.fillRect(0, 0, VW, VH);
  } else if (L.bg.skyLow) {
    ctx.drawImage(L.bg.skyLow, 0, 0, VW, VH);
    if (alt > 0.02 && L.bg.skyHigh) {
      ctx.globalAlpha = alt;
      ctx.drawImage(L.bg.skyHigh, 0, 0, VW, VH);
      ctx.globalAlpha = 1;
    }
  } else {
    const strip = getSkyStrip(L.theme, th.sky[0], th.sky[1]);
    ctx.drawImage(strip, 0, 0, VW, VH);
  }

  const t = L.time;
  if (L.bg.stars || L.theme === 'storm' || L.theme === 'cave' || L.theme === 'crystal' || L.theme === 'hollow' || alt > 0.6) {
    const col = L.theme === 'cave' || L.theme === 'crystal' ? 'rgba(180,150,255,0.45)' : 'rgba(255,255,255,0.75)';
    ctx.fillStyle = col;
    for (let i = 0; i < 42; i++) {
      const sx = (((i * 97 + 13) % VW) - cam.x * 0.02 + VW * 4) % VW, sy = (i * 53) % 124;
      if (Math.sin(t * 2 + i) > 0.65 && L.theme !== 'cave') continue;
      ctx.fillRect(sx | 0, sy, i % 9 === 0 ? 2 : 1, 1);
    }
  }
  if (th.sun || L.sunrise) {
    const sy = L.sunrise ? lerp(150, 40, easeOutCubic(L.sunrise)) : 30 + alt * 10;
    const sx = VW - 84 - (cam.x * 0.02) % 40;
    glow('gold', sx, sy, 32, 0.45);
    ctx.fillStyle = 'rgba(255,255,220,0.26)'; circle(sx, sy, 18);
    ctx.fillStyle = L.sunrise ? '#ffd27a' : th.sun || '#fff4c0'; circle(sx, sy, 12);
  }
  if (th.clouds) {
    const camDY = (maxY - cam.y);
    ctx.globalAlpha = 0.9;
    for (let i = 0; i < 8; i++) {
      const c = ART.clouds[i % ART.clouds.length];
      const wx = (i * 173 + t * (3 + (i % 3) * 2) - cam.x * (0.09 + (i % 3) * 0.04)) % (VW + 140);
      const x = ((wx + VW + 140) % (VW + 140)) - 70;
      const y = 14 + ((i * 37) % 68) + camDY * 0.14 - (i % 2) * 120 * (alt > 0 ? 1 : 0);
      if (y > -30 && y < VH) ctx.drawImage(c, Math.round(x), Math.round(y));
    }
    ctx.globalAlpha = 1;
  }
  drawSkyExtras(L, th, t, alt, maxY);

  // Parallax layers + atmospheric mist bands between depths
  const fogCol = th.fog || null;
  const fogA = th.fogA || 0;
  L.bg.layers.forEach((layer, li) => {
    drawLayer(layer, maxY);
    if (li === 0) {
      drawMidExtras(L, th, t, maxY);
      if (L.bg.waterfalls) drawBgWaterfalls(L.bg.waterfalls, t, maxY);
    }
    if (fogCol && fogA > 0 && li < L.bg.layers.length - 1) {
      ctx.globalAlpha = fogA * 0.55;
      ctx.fillStyle = fogCol;
      ctx.fillRect(0, VH - 76 + li * 16, VW, 76);
      ctx.globalAlpha = 1;
    }
  });
  if ((L.theme === 'storm' || L.theme === 'summit') && !L.sunrise && Math.random() < 0.004) {
    fx.flash = Math.max(fx.flash, 0.2);
  }
}

function drawBgWaterfalls(list, t, maxY) {
  for (const wf of list) {
    const W = 512;
    const f = wf.f || 0.18;
    const ox = ((wf.x - cam.x * f) % W + W) % W;
    for (let x = ox - W; x < VW + 16; x += W) {
      if (x < -12 || x > VW + 12) continue;
      const y0 = Math.round(wf.y + (maxY - cam.y) * f * 0.6);
      const h = wf.h || 70;
      ctx.fillStyle = wf.col || '#b8ecff';
      ctx.globalAlpha = 0.55;
      ctx.fillRect(Math.round(x), y0, wf.w || 4, h);
      ctx.fillStyle = '#ffffff';
      for (let sy = 0; sy < h; sy += 7) {
        const yy = y0 + ((sy + Math.floor(t * 48)) % h);
        ctx.fillRect(Math.round(x) + (sy % 2), yy, 2, 3);
      }
      ctx.globalAlpha = 1;
    }
  }
}

function drawSkyExtras(L, th, t, alt, maxY) {
  const id = L.theme;
  if (id === 'meadow' || id === 'ruins' || id === 'sawmill' || id === 'clouds' || id === 'hollow') {
    ctx.globalCompositeOperation = 'lighter';
    const rayCol = id === 'hollow' ? '140,255,190' : '255,240,200';
    for (let i = 0; i < 4; i++) {
      const a = 0.035 + 0.025 * Math.sin(t * 0.6 + i * 1.7);
      ctx.fillStyle = `rgba(${rayCol},${a})`;
      const x0 = VW - 80 + i * 18 - cam.x * 0.01;
      ctx.beginPath(); ctx.moveTo(x0, -10); ctx.lineTo(x0 + 14, -10); ctx.lineTo(x0 - 165 - i * 32, VH + 10); ctx.lineTo(x0 - 215 - i * 32, VH + 10); ctx.fill();
    }
    ctx.globalCompositeOperation = 'source-over';
  }
  if (id === 'meadow' || id === 'ruins' || id === 'sawmill') {
    ctx.fillStyle = id === 'sawmill' ? '#6a3040' : '#3a4a7a';
    for (let i = 0; i < 5; i++) {
      const bx = Math.round(((t * 18 + i * 13 + (i % 2) * 8) % (VW + 200)) - 100 - cam.x * 0.03);
      const by = Math.round(40 + (i % 3) * 6 + Math.sin(t + i) * 3 + (maxY - cam.y) * 0.05);
      const f = Math.floor(t * 6 + i) % 2;
      ctx.fillRect(bx, by, 1, 1); ctx.fillRect(bx - 2, by - f, 2, 1); ctx.fillRect(bx + 1, by - f, 2, 1);
    }
  }
  if (id === 'ice' || id === 'summit' || id === 'crystal') {
    ctx.globalCompositeOperation = 'lighter';
    const cols = id === 'crystal' ? ['190,110,255', '90,235,255', '255,130,220'] : ['90,255,170', '90,200,255', '200,120,255'];
    for (let band = 0; band < 3; band++) {
      const col = cols[band];
      for (let x = 0; x < VW; x += 4) {
        const wx = x + cam.x * 0.02;
        const y = 16 + band * 9 + Math.sin(wx * 0.02 + t * 0.5 + band) * 10 + Math.sin(wx * 0.045 - t * 0.3) * 5;
        const h = 14 + Math.sin(wx * 0.03 + t + band * 2) * 8;
        const a = (0.045 + 0.035 * Math.sin(wx * 0.05 + t * 1.3 + band)) * (id === 'ice' ? 0.85 : 1.15);
        ctx.fillStyle = `rgba(${col},${a})`; ctx.fillRect(x, Math.round(y), 4, Math.round(h));
      }
    }
    ctx.globalCompositeOperation = 'source-over';
  }
  if (L.bg.rainbow) {
    ctx.globalAlpha = 0.22;
    const cx = VW * 0.62 - cam.x * 0.015, cy = VH + 30 + (maxY - cam.y) * 0.04;
    ['#ff5a7a', '#ffa83a', '#ffe04a', '#6ae06a', '#4ab4ff', '#9a6aff'].forEach((c, i) => {
      ctx.strokeStyle = c; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cx, cy, 190 - i * 3, Math.PI, Math.PI * 2); ctx.stroke();
    });
    ctx.globalAlpha = 1;
  }
  if ((id === 'storm' || id === 'summit') && !L.sunrise) {
    L.bgBolt = L.bgBolt || { t: 2 };
    const b = L.bgBolt;
    b.t -= STEP;
    if (b.t <= 0) { b.t = rand(1.5, 4); b.x = rand(20, VW - 20); b.life = 0.25; b.pts = []; let x = b.x; for (let y = 0; y < 90; y += 8) { x += rand(-6, 6); b.pts.push([x, y]); } }
    if (b.life > 0) {
      b.life -= STEP;
      ctx.fillStyle = `rgba(220,230,255,${b.life * 3})`;
      for (const [x, y] of b.pts) ctx.fillRect(Math.round(x), y, 1, 8);
      ctx.fillStyle = `rgba(200,210,255,${b.life * 0.5})`; ctx.fillRect(0, 0, VW, 100);
    }
  }
}

function drawMidExtras(L, th, t, maxY) {
  const id = L.theme;
  if (id === 'magma') {
    L.bgGlow = [];
    for (let i = 0; i < 4; i++) {
      const x = ((i * 137 + 40 - cam.x * 0.15) % (VW + 60) + VW + 60) % (VW + 60) - 30;
      const top = 10 + (i * 31) % 40;
      L.bgGlow.push([x + 1, top]);
      const xi = Math.round(x);
      glow('orange', xi + 1, top + 3, 16, 0.8);
      ctx.fillStyle = '#a8280c'; ctx.fillRect(xi - 2, top + 2, 7, VH - top);
      ctx.fillStyle = '#ff6a1a'; ctx.fillRect(xi - 1, top + 2, 5, VH - top);
      ctx.fillStyle = '#ffb04a'; ctx.fillRect(xi, top + 2, 3, VH - top);
      ctx.fillStyle = '#ff8a2a'; ctx.fillRect(xi - 3, top, 9, 3); ctx.fillStyle = '#ffe08a'; ctx.fillRect(xi - 1, top, 5, 1);
      ctx.fillStyle = '#fff0b0';
      for (let y = top + 4; y < VH; y += 9) {
        const o = Math.floor(y + t * 70 + i * 13) % 14;
        ctx.fillRect(xi + (o % 3), top + 4 + ((y - top - 4 + Math.floor(t * 70)) % (VH - top)), 1, 4);
      }
    }
  } else if (id === 'sawmill') {
    ctx.fillStyle = '#f0d8d0';
    for (let i = 0; i < 3; i++) {
      const x = ((i * 190 + 120 - cam.x * 0.2) % (VW + 120) + VW + 120) % (VW + 120) - 60;
      for (let k = 0; k < 6; k++) {
        const age = ((t * 0.4 + k / 6) % 1);
        ctx.globalAlpha = 0.22 * (1 - age);
        circle(x + age * 30 + Math.sin(t + k) * 3, VH - 70 - age * 70 + (maxY - cam.y) * 0.25, Math.round(3 + age * 7));
      }
    }
    ctx.globalAlpha = 1;
  } else if (id === 'forest' || id === 'hollow') {
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 4; i++) {
      const x0 = ((i * 160 + 60 - cam.x * 0.18) % (VW + 200) + VW + 200) % (VW + 200) - 100;
      ctx.fillStyle = `rgba(200,255,200,${0.045 + 0.025 * Math.sin(t * 0.8 + i)})`;
      ctx.beginPath(); ctx.moveTo(x0, 0); ctx.lineTo(x0 + 18, 0); ctx.lineTo(x0 - 40, VH); ctx.lineTo(x0 - 80, VH); ctx.fill();
    }
    ctx.globalCompositeOperation = 'source-over';
  }
}

function drawLayer(layer, maxY) {
  const W = layer.c.width, H = layer.c.height;
  let y;
  if (layer.anchor === 'center') y = Math.round((VH - H) / 2 - ((cam.y - maxY / 2) * layer.f) % H);
  else y = Math.round(VH - H - 58 + (layer.yOff || 0) + (maxY - cam.y) * layer.f * 1.2);
  if (y >= VH) return;
  const ox = -Math.floor(((cam.x * layer.f) % W + W) % W);
  for (let x = ox; x < VW; x += W) {
    ctx.drawImage(layer.c, x, y);
    if (layer.anchor === 'center') { ctx.drawImage(layer.c, x, y - H); ctx.drawImage(layer.c, x, y + H); }
  }
  if (layer.anchor !== 'center' && !layer.noFill && y + H < VH) {
    ctx.fillStyle = layer.fill || (layer.fill = sampleBottom(layer.c));
    ctx.fillRect(0, y + H, VW, VH - y - H);
  }
}
function sampleBottom(c) {
  const d = c.getContext('2d').getImageData(Math.floor(c.width / 2), c.height - 1, 1, 1).data;
  return `rgb(${d[0]},${d[1]},${d[2]})`;
}
// Fast single-path filled circle (10x faster than 2*r fillRect loops)
function circle(x, y, r) {
  if (r <= 1) { ctx.fillRect(Math.round(x), Math.round(y), 2, 2); return; }
  ctx.beginPath(); ctx.arc(Math.round(x), Math.round(y), r, 0, Math.PI * 2); ctx.fill();
}

// ---------------------------------------------------------------------
//  World rendering
// ---------------------------------------------------------------------
function renderWorld() {
  const L = level;
  drawBackground();
  // Atmospheric perspective keeps the collision plane distinct in every biome.
  const veil = {meadow:'#c6ffec38',forest:'#7dd4c221',hollow:'#6ab9b026',ice:'#c9efff25',magma:'#ffa35010'};
  ctx.fillStyle = veil[L.theme] || '#8598c614'; ctx.fillRect(0,0,VW,VH);
  const cx = Math.round(cam.x + cam.shakeX), cy = Math.round(cam.y + cam.shakeY);
  ctx.save();
  ctx.translate(-cx, -cy);
  const t = L.time;
  if (L.idx===0 && cx<100) {
    ART.camp ||= paintCamp();
    ctx.drawImage(ART.camp,0,13*TS-56);
    glow('gold',69,13*TS-12,15,.48+Math.sin(t*6)*.07);
  }
  if (L.arena) drawStandards(L.arena,L.def.bossType,t);
  drawLavaTiles(cx, cy, t);
  const sx = clamp(cx, 0, L.art.width), sy = clamp(cy, 0, L.art.height);
  const sw = Math.min(VW + 2, L.art.width - sx), sh = Math.min(VH + 2, L.art.height - sy);
  if (sw > 0 && sh > 0) ctx.drawImage(L.art, sx, sy, sw, sh, sx, sy, sw, sh);

  // Swaying interactive grass & flowers
  if (L.foliage.length) {
    for (const f of L.foliage) {
      if (f.x < cx - 8 || f.x > cx + VW + 8 || f.y < cy - 8 || f.y > cy + VH + 8) continue;
      const tipX = Math.round(f.x + f.bend);
      if (f.kind==='flower') {
        ctx.fillStyle=f.col2;ctx.fillRect(tipX-1,f.y-f.h,3,1);ctx.fillRect(tipX,f.y-f.h-1,1,3);
        ctx.fillStyle='#fff2ae';ctx.fillRect(tipX,f.y-f.h,1,1);
      }
      ctx.fillStyle = f.col2 || '#3a9a3a';
      ctx.fillRect(f.x, f.y - 2, 1, 2);
      ctx.fillStyle = f.col1 || '#7ad85a';
      ctx.fillRect(tipX, f.y - f.h + 1, 1, Math.max(1, f.h - 1));
    }
  }

  const mapW = L.w * TS;
  if (cx < 0 || cx + VW > mapW) {
    ctx.fillStyle = L.wallPattern || THEMES[L.theme].edge;
    if (cx < 0) ctx.fillRect(cx, cy, -cx, VH);
    if (cx + VW > mapW) ctx.fillRect(mapW, cy, cx + VW - mapW, VH);
    ctx.fillStyle = THEMES[L.theme].edge;
    if (cx < 0) ctx.fillRect(-2, cy, 2, VH);
    if (cx + VW > mapW) ctx.fillRect(mapW, cy, 2, VH);
  }
  for (const c of L.collapses) {
    if (c.state === 'gone') continue;
    const j = c.state === 'shake' ? (Math.floor(t * 40) % 2 ? 1 : -1) : 0;
    c.cells.forEach(([x, y], i) => ctx.drawImage(c.tiles[i], x * TS + j, y * TS));
  }
  for (const s of L.popSpikes) {
    if (s.t > 0) continue;
    const h = 16 - Math.round((1 - s.up) * 9);
    if (s.dir === 'v') ctx.drawImage(SPIKE_IMG.v, 0, 16 - h, 16, h, s.tx * TS, s.ty * TS, 16, h);
    else ctx.drawImage(SPIKE_IMG['^'], 0, 0, 16, h, s.tx * TS, s.ty * TS + 16 - h, 16, h);
  }
  drawHazardsBack(t);
  for (const g of L.gates) if (g.closed) { ctx.fillStyle = '#2a2438'; for (let i = 1; i < 16; i += 4) ctx.fillRect(g.x + i, g.y, 2, 16); ctx.fillStyle = '#7d7690'; ctx.fillRect(g.x, g.y + 3, 16, 2); ctx.fillRect(g.x, g.y + 11, 16, 2); }
  for (const c of L.crumbles) {
    if (c.state === 'gone' || !onScreen(c.x + 8, c.y + 8, 16)) continue;
    const j = c.state === 'shake' ? (Math.floor(t * 50) % 2 ? 1 : -1) : 0;
    ctx.drawImage(L.props.crumble, c.x + j, c.y);
  }
  for (const p of L.platforms) if (onScreen(p.x + 16, p.y + 4, 24)) ctx.drawImage(L.props.platform.c, p.x - 1, p.y - 1);
  for (const s of L.springs) if (onScreen(s.x + 8, s.y + 8, 16)) spr(ART.spring[s.t > 0 ? 1 : 0], s.x, s.y + 6);
  for (const s of L.signs) {
    if (!onScreen(s.x + 8, s.y + 8, 16)) continue;
    spr(ART.sign, s.x, s.y + 1);
    if (L.activeSign !== s && Math.abs(player.x - s.x) < 60 && Math.floor(t * 2) % 2) Font.draw('?', s.x + 6, s.y - 9, { color: '#ffd84a', outline: true });
  }
  for (const cp of L.checkpoints) if (onScreen(cp.x + 8, cp.y, 24)) drawCheckpoint(cp, t);
  if (L.finish) drawFinish(L.finish, t);

  // Dash Crystals, Grapple Rings, Boost Rings, Golden Relic
  for (const cr of L.crystals) {
    if (!onScreen(cr.x + 6, cr.y + 6, 20)) continue;
    const bob = Math.round(Math.sin(t * 3.5 + cr.bob) * 1.5);
    if (cr.cd > 0) {
      ctx.globalAlpha = 0.45; spr(ART.dashCrystalDim, cr.x + 1, cr.y + 1 + bob); ctx.globalAlpha = 1;
    } else {
      glow('green', cr.x + 6, cr.y + 6 + bob, 14, 0.65);
      spr(ART.dashCrystal, cr.x + 1, cr.y + 1 + bob);
    }
  }
  const target = has('grip') && !player.tongue && !player.abilCd ? grappleTarget(player) : null;
  for (const r of L.rings) {
    if (!onScreen(r.x, r.y, 20)) continue;
    const near = Math.hypot(r.x - (player.x + 5), r.y - (player.y + 7)) < 88;
    if (near && r.cd <= 0) glow('gold', r.x, r.y, 16 + Math.sin(t * 10) * 2, 0.75);
    spr(ART.grappleRing, r.x - 6, r.y - 4);
    if (target === r && !touchUI()) Font.draw(keyName('action'),r.x,r.y-16,{align:'center',color:'#ffef85',outline:true});
  }
  for (const b of L.boosts) {
    if (!onScreen(b.x, b.y, 24)) continue;
    glow('cyan', b.x, b.y, 18, b.cd > 0 ? 0.25 : 0.7);
    spr(ART.boostRing, b.x - 6, b.y - 5);
  }
  if (L.relic && !L.relic.got && onScreen(L.relic.x + 6, L.relic.y + 6, 24)) {
    const bob = Math.round(Math.sin(t * 3) * 2);
    glow('gold', L.relic.x + 6, L.relic.y + 6 + bob, 18 + Math.sin(t * 6) * 2, 0.85);
    spr(ART.relic, L.relic.x, L.relic.y + bob);
  }

  for (const g of L.gems) {
    if (g.got || g.mimic || !onScreen(g.x + 6, g.y + 5, 20)) continue;
    const bob = Math.round(Math.sin(t * 3 + g.bob) * 1.5);
    glow('cyan', g.x + 6, g.y + 5 + bob, 13, L.ghost.has(g.id) ? 0.25 : 0.55);
    const f = ART.gem[Math.floor(t * 8 + g.bob) % 4];
    if (L.ghost.has(g.id)) ctx.globalAlpha = 0.45;
    spr(f, g.x, g.y + bob);
    ctx.globalAlpha = 1;
  }
  for (const h of L.hearts) if (!h.got && onScreen(h.x + 4, h.y + 4, 16)) { glow('pink', h.x + 4, h.y + 4, 12, 0.5); spr(ART.heart, h.x, h.y + Math.round(Math.sin(t * 4) * 1.5)); }
  drawPowerups(t);
  for (const k of L.crushers) {
    if (!onScreen(k.x + 16, k.y + 16, 40)) continue;
    const j = k.state === 'warn' ? (Math.floor(t * 40) % 2 ? 1 : -1) : 0;
    ctx.fillStyle = '#4a4458'; for (let y = k.y0 - 4; y > k.y0 - 40 && y >= 0; y -= 4) ctx.fillRect(k.x + 15, y, 2, 2);
    ctx.drawImage(ART.crusher[k.state === 'idle' || k.state === 'rise' ? 0 : 1].c, k.x - 1 + j, Math.round(k.y) - 1);
  }
  for (const s of L.stals) {
    if (s.state === 'gone' || !onScreen(s.x + 8, s.y + 8, 20)) continue;
    const j = s.state === 'shake' ? (Math.floor(t * 40) % 2 ? 1 : -1) : 0;
    spr(L.props.stal, s.x + j, s.y);
  }
  if (L.dawnGem && !L.dawnGem.got) {
    const D = L.dawnGem;
    glow('gold', D.x + 8, D.y + 7, 26, 0.75);
    spr(ART.dawnGem, D.x, D.y + Math.sin(D.t * 3) * 2);
  }

  // Coral's floating magic bubbles
  for (const b of L.bubbles) {
    glow('cyan', b.x, b.y, 13, 0.55);
    spr(ART.bubbleProj, b.x - 6, b.y - 6);
    if (b.trapped && ART[b.trapped]) {
      const tr = Array.isArray(ART[b.trapped]) ? ART[b.trapped][0] : ART[b.trapped];
      ctx.drawImage(tr.c, Math.round(b.x - 5), Math.round(b.y - 4), 10, 8);
    }
  }

  drawTricks();
  drawPlayerShadow();
  drawEnemies();
  drawPlayer();
  drawHazardsFront(t);

  // Electric / Blink / Grapple Arcs
  if (fx.arcs.length) {
    ctx.globalCompositeOperation = 'lighter';
    for (const a of fx.arcs) {
      const k = clamp(a.t / a.max, 0, 1);
      ctx.strokeStyle = a.col; ctx.globalAlpha = k; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(a.x0, a.y0);
      for (let s = 1; s < 5; s++) {
        ctx.lineTo(lerp(a.x0, a.x1, s / 5) + rand(-4, 4), lerp(a.y0, a.y1, s / 5) + rand(-4, 4));
      }
      ctx.lineTo(a.x1, a.y1); ctx.stroke();
    }
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  }

  for (const r of L.rocks) {
    if (r.kind === 'debris') { ctx.globalAlpha = clamp(r.life, 0, 1); ctx.save(); ctx.translate(r.x + 8, r.y + 8); ctx.rotate(r.rot); ctx.drawImage(r.img, -8, -8); ctx.restore(); ctx.globalAlpha = 1; continue; }
    if (r.warn > 0) { if (Math.floor(r.warn * 10) % 2) Font.draw('!', r.x + 4, r.y + 4, { color: '#ff3a5a', outline: true }); continue; }
    spr(ART.rock, r.x, r.y);
  }
  for (const b of L.boulders) {
    const frames = b.snow ? ART.snowball : ART.boulder;
    const f = frames[((Math.floor(b.rot * 2) % 8) + 8) % 8];
    ctx.drawImage(f.c, Math.round(b.x) - 1, Math.round(b.y) - 1);
    if (b.wait > 0 && Math.floor(b.wait * 8) % 2) Font.draw('!', b.x + 12, b.y - 12, { color: '#ff3a5a', outline: true, scale: 2 });
  }
  drawRisingLava(cx, cy, t);
  for (const s of L.secrets) { if (s.alpha < 0.02) continue; ctx.globalAlpha = s.alpha; ctx.drawImage(s.canvas, s.bx, s.by); ctx.globalAlpha = 1; }
  drawBolts(cx, cy);

  // Batched particles (culled to screen)
  for (let i = 0; i < fx.particles.length; i++) {
    const p = fx.particles[i];
    if (p.x < cx - 8 || p.x > cx + VW + 8 || p.y < cy - 8 || p.y > cy + VH + 8) continue;
    ctx.globalAlpha = p.glow ? 1 : clamp(p.life / p.max * 1.5, 0, 1);
    ctx.fillStyle = p.col; ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
  }
  ctx.globalAlpha = 1;
  // Single additive pass for glowing particles
  ctx.globalCompositeOperation = 'lighter';
  const goldGlow = ART.glow.gold;
  for (let i = 0; i < fx.particles.length; i++) {
    const p = fx.particles[i];
    if (!p.glow || p.x < cx - 8 || p.x > cx + VW + 8 || p.y < cy - 8 || p.y > cy + VH + 8) continue;
    ctx.globalAlpha = clamp(p.life / p.max, 0, 1) * 0.6;
    ctx.drawImage(goldGlow, Math.round(p.x - 4), Math.round(p.y - 4), 8, 8);
  }
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';

  for (const tx of fx.texts) Font.draw(tx.text, tx.x, tx.y, { color: tx.col, align: 'center', outline: true, alpha: clamp(tx.t * 2, 0, 1) });
  ctx.restore();

  drawLighting(cx, cy);
  drawWeatherParticles();
  if (chronoOn()) {
    ctx.fillStyle = 'rgba(40,180,255,0.10)'; ctx.fillRect(0, 0, VW, VH);
    ctx.strokeStyle = 'rgba(120,240,255,0.45)'; ctx.lineWidth = 2; ctx.strokeRect(1, 1, VW - 2, VH - 2);
  }
  drawVignette();
  if (fx.flash > 0) { ctx.globalAlpha = Math.min(0.85, fx.flash); ctx.fillStyle = fx.flashCol; ctx.fillRect(0, 0, VW, VH); ctx.globalAlpha = 1; }
}

function drawCheckpoint(cp, t) {
  const x = cp.x, y = cp.y;
  ctx.fillStyle = '#4a4458'; ctx.fillRect(x + 4, y + 13, 8, 3);
  ctx.fillStyle = '#c8c0d8'; ctx.fillRect(x + 7, y - 6, 2, 19);
  ctx.fillStyle = '#ffffff'; ctx.fillRect(x + 7, y - 7, 2, 1);
  if (cp.active) cp.t = Math.min(1, (cp.t || 0) + 0.04);
  const raise = cp.active ? easeOutBack(cp.t || 1) : 0;
  const fy = Math.round(lerp(y + 1, y - 5, raise));
  const col = cp.active ? '#7eff96' : '#ff7352', dark = cp.active ? '#1d9b68' : '#bc3741';
  ctx.fillStyle=INK; ctx.fillRect(x+6,y-11,4,5);
  ctx.fillStyle=cp.active?'#95ffa3':'#ffda62'; ctx.fillRect(x+7,y-10,2,3);
  if (cp.active) glow('green',x+8,y-8,11,.5);
  for (let i = 0; i < 12; i++) {
    const wave = Math.round(Math.sin(t * 6 + i * 0.7 + x) * (cp.active ? 1 : 0.5));
    ctx.fillStyle = INK; ctx.fillRect(x+9+i,fy+wave-1,1,10-Math.floor(i/3));
    ctx.fillStyle = i>7 ? dark : col; ctx.fillRect(x+9+i,fy+wave,1,8-Math.floor(i/3));
  }
}
function drawFinish(F, t) {
  const x = Math.round(F.x), y = Math.round(F.y);
  if (!F.hop) { ctx.fillStyle = '#8a7a6a'; ctx.fillRect(x + 1, y + 12, 14, 4); ctx.fillStyle = '#b8a890'; ctx.fillRect(x + 1, y + 12, 14, 1); }
  ctx.fillStyle = '#fff4d0'; ctx.fillRect(x + 7, y - 18, 2, 30);
  ctx.fillStyle = '#ffd84a'; ctx.fillRect(x + 6, y - 21, 4, 3);
  for (let i = 0; i < 13; i++) {
    const wave = Math.round(Math.sin(t * 7 + i * 0.6) * 1.5);
    ctx.fillStyle = i % 4 === 3 ? '#ff9a2a' : '#ffd84a'; ctx.fillRect(x + 9 + i, y - 17 + wave, 1, 9 - Math.floor(i / 3));
  }
  if (F.hop) {
    const l = Math.floor(t * 16) % 2;
    ctx.fillStyle = '#5a3a20'; ctx.fillRect(x + 5 + l, y + 12, 2, 4); ctx.fillRect(x + 9 - l, y + 12, 2, 4);
  }
}

function drawLavaTiles(cx, cy, t) {
  for (const { tx, ty } of level.lavaTiles) {
    const x = tx * TS, y = ty * TS;
    if (x + TS < cx || x > cx + VW || y + TS < cy || y > cy + VH) continue;
    const surface = tileAt(tx, ty - 1) !== T.LAVA;
    ctx.fillStyle = '#c82a10'; ctx.fillRect(x, y + (surface ? 4 : 0), TS, TS - (surface ? 4 : 0));
    ctx.fillStyle = '#ff5a1a'; ctx.fillRect(x, y + (surface ? 6 : 0), TS, 6);
    if (surface) for (let i = 0; i < TS; i += 2) {
      const h = Math.round(Math.sin((x + i) * 0.25 + t * 4) * 1.5 + 1.5);
      ctx.fillStyle = '#ffd25a'; ctx.fillRect(x + i, y + 4 - h + 1, 2, 2);
      ctx.fillStyle = '#ff8a2a'; ctx.fillRect(x + i, y + 6 - h + 1, 2, 2);
    }
    if (surface && Math.random() < 0.01) addParticle(x + rand(2, 14), y + 3, { vy: rand(-50, -20), col: '#ffd25a', life: 0.6, g: 120 });
  }
}
function drawRisingLava(cx, cy, t) {
  const lv = level.lava;
  if (!lv || lv.y > cy + VH + 10) return;
  const top = Math.round(lv.y);
  ctx.fillStyle = '#b8200c'; ctx.fillRect(cx, top + 6, VW, cy + VH - top);
  ctx.fillStyle = '#ff5a1a'; ctx.fillRect(cx, top + 4, VW, 10);
  for (let i = 0; i < VW; i += 2) {
    const x = cx + i;
    const h = Math.round(Math.sin(x * 0.12 + t * 4) * 2 + Math.sin(x * 0.05 - t * 2) * 2);
    ctx.fillStyle = '#ffd25a'; ctx.fillRect(x, top - h, 2, 2);
    ctx.fillStyle = '#ff8a2a'; ctx.fillRect(x, top - h + 2, 2, 3);
  }
  ctx.fillStyle = '#ff8a2a';
  for (let i = 0; i < 6; i++) {
    const bx = cx + ((i * 71 + Math.floor(t * 20)) % VW), by = top + 16 + ((i * 13 + t * 30) % 30);
    ctx.fillRect(Math.round(bx), Math.round(by), 2, 2);
  }
}
function drawBolts(cx, cy) {
  for (const b of level.weather.bolts) {
    if (b.t > 0) {
      if (Math.floor(b.t * 12) % 2 === 0) {
        const top = b.top != null ? b.top : cy;
        ctx.fillStyle = 'rgba(255,255,160,0.18)'; ctx.fillRect(Math.round(b.x) - 8, top, 16, b.ground - top);
        ctx.fillStyle = '#ffd84a'; ctx.fillRect(Math.round(b.x) - 4, b.ground - 3, 8, 2); ctx.fillRect(Math.round(b.x) - 1, b.ground - 9, 2, 5);
      }
    } else if (b.strike > 0) {
      if (!b.pts) { b.pts = []; for (let y = b.top != null ? b.top : cy - 10; y < b.ground; y += 10) b.pts.push([b.x + rand(-5, 5), y]); b.pts.push([b.x, b.ground]); }
      glow('gold', b.x, b.ground - 6, 30, b.strike * 3);
      for (let i = 0; i < b.pts.length - 1; i++) {
        const [x0, y0] = b.pts[i], [x1, y1] = b.pts[i + 1];
        for (let s = 0; s <= 10; s++) {
          const x = Math.round(lerp(x0, x1, s / 10)), y = Math.round(lerp(y0, y1, s / 10));
          ctx.fillStyle = '#ffffa0'; ctx.fillRect(x - 2, y, 5, 1); ctx.fillStyle = '#ffffff'; ctx.fillRect(x - 1, y, 3, 1);
        }
      }
    }
  }
}

// ---------------------------------------------------------------------
//  ULTRA-FAST Lighting (pre-baked radial stamp, zero per-frame gradients!)
// ---------------------------------------------------------------------
const lightCanvas = newCanvas(VW / 2, VH / 2);
const lctx = lightCanvas.getContext('2d');
function drawLighting(cx, cy) {
  const L = level;
  const dark = L.darkness;
  if (dark <= 0.01) return;
  const mask = ART.lightMask;
  if (!mask) return;
  lctx.globalCompositeOperation = 'source-over';
  lctx.globalAlpha = 1;
  lctx.clearRect(0, 0, VW / 2, VH / 2);
  lctx.fillStyle = L.theme === 'magma' ? `rgba(30,6,8,${dark})` : L.theme === 'crystal' ? `rgba(14,6,32,${dark})` : `rgba(6,4,18,${dark})`;
  lctx.fillRect(0, 0, VW / 2, VH / 2);
  lctx.globalCompositeOperation = 'destination-out';
  const hole = (x, y, r, a = 1) => {
    const sx = (x - cx) * 0.5, sy = (y - cy) * 0.5, sr = r * 0.5;
    if (sx < -sr || sy < -sr || sx > VW * 0.5 + sr || sy > VH * 0.5 + sr) return;
    lctx.globalAlpha = a;
    lctx.drawImage(mask, sx - sr, sy - sr, sr * 2, sr * 2);
  };
  if (!player.dead) {
    const baseR = player.char && player.char.ability === 'swoop' ? 138 : (L.darkTarget > 0.85 ? 68 : 92);
    hole(player.x + 5, player.y + 7, starOn() ? 130 : baseR, 1);
  }
  for (const l of L.lights) hole(l.x, l.y, l.r * 1.6, 0.8);
  for (const g of L.gems) if (!g.got && !g.mimic) hole(g.x + 6, g.y + 5, 28, 0.65);
  if (L.relic && !L.relic.got) hole(L.relic.x + 6, L.relic.y + 6, 48, 0.9);
  for (const cr of L.crystals) if (cr.cd <= 0) hole(cr.x + 6, cr.y + 6, 36, 0.75);
  for (const cp of L.checkpoints) hole(cp.x + 8, cp.y, cp.active ? 64 : 32, 0.85);
  if (L.finish) hole(L.finish.x + 12, L.finish.y - 6, 76, 1);
  for (const { tx, ty } of L.lavaTiles) if (tileAt(tx, ty - 1) !== T.LAVA) hole(tx * TS + 8, ty * TS + 4, 48, 0.9);
  if (L.lava && L.lava.y < cy + VH + 40) for (let x = 0; x < VW; x += 48) hole(cx + x + 24, L.lava.y + 8, 110, 1);
  for (const b of L.weather.bolts) if (b.strike > 0) hole(b.x, b.ground - 60, 200, 1);
  for (const e of enemies) if (e.alive && (e.type === 'bat' || e.isBoss || e.type === 'frostwisp' || e.type === 'leaper' || e.type === 'ghost')) hole(e.x + e.w / 2, e.y + 6, e.isBoss ? 56 : 34, 0.6);
  for (const o of L.traps) if (o.state === 'active') hole(o.x+o.w/2,o.y-20,52,.8);
  for (const o of L.powerups) if (!o.got) hole(o.x + 6, o.y + 6, 52, 0.9);
  if (L.bgGlow) for (const [sx, top] of L.bgGlow) for (let y = top + 10; y < VH; y += 30) hole(cx + sx, cy + y, 42, 0.55);
  for (const f of L.firebars) hole(f.x, f.y, 90, 0.7);
  if (L.dawnGem) hole(L.dawnGem.x + 8, L.dawnGem.y + 7, 96, 1);
  lctx.globalAlpha = 1;
  ctx.drawImage(lightCanvas, 0, 0, VW, VH);
}

// ---------------------------------------------------------------------
//  Screen-space weather particles
// ---------------------------------------------------------------------
let lastCam = { x: 0, y: 0 };
function initWeatherParticles() {
  fx.weather = [];
  const kind = THEMES[level.theme].weather;
  const low = Save.data.settings.particles === 'low' ? 0.55 : 1;
  const n = Math.round(({ rain: 65, snow: 55, leaves: 14, petals: 16, fireflies: 20, spores: 24, embers: 28, autumn: 20, sparkles: 26 }[kind] || 0) * low);
  for (let i = 0; i < n; i++) fx.weather.push(newWeatherP(kind, true));
  lastCam = { x: cam.x, y: cam.y };
}
function newWeatherP(kind, anywhere) {
  const p = { kind, x: rand(0, VW), y: anywhere ? rand(0, VH) : -6, z: rand(0.4, 1), t: rand(0, 10) };
  if (kind === 'embers' || kind === 'spores') p.y = anywhere ? rand(0, VH) : VH + 4;
  return p;
}
function updateWeatherParticles(dt) {
  const dx = cam.x - lastCam.x, dy = cam.y - lastCam.y;
  lastCam = { x: cam.x, y: cam.y };
  const gust = level.weather.gust && level.weather.gust.active ? level.weather.gust.dir : 0;
  for (const p of fx.weather) {
    p.t += dt;
    p.x -= dx * p.z; p.y -= dy * p.z;
    switch (p.kind) {
      case 'rain': p.x += (-60 + gust * 200) * dt; p.y += 300 * p.z * dt; break;
      case 'snow': p.x += (Math.sin(p.t * 1.5) * 12 + gust * 160) * dt; p.y += 26 * p.z * dt; break;
      case 'leaves': case 'petals': case 'autumn': p.x += (20 + Math.sin(p.t) * 20 + gust * 160) * dt; p.y += (18 + Math.sin(p.t * 2) * 10) * p.z * dt; break;
      case 'fireflies': case 'sparkles': p.x += Math.sin(p.t * 0.9) * 10 * dt; p.y += Math.cos(p.t * 1.3) * 8 * dt; break;
      case 'spores': p.x += Math.sin(p.t) * 6 * dt; p.y -= 8 * p.z * dt; break;
      case 'embers': p.x += Math.sin(p.t * 2) * 10 * dt; p.y -= 30 * p.z * dt; break;
    }
    if (p.x < -10) p.x += VW + 20; if (p.x > VW + 10) p.x -= VW + 20;
    if (p.y > VH + 8) { Object.assign(p, newWeatherP(p.kind, false)); p.x = rand(0, VW); }
    if (p.y < -10) { if (p.kind === 'embers' || p.kind === 'spores') { Object.assign(p, newWeatherP(p.kind, false)); p.x = rand(0, VW); } else p.y += VH + 16; }
  }
  if (gust && Math.random() < 0.6 && fx.weather.length < 180) fx.weather.push({ kind: 'streak', x: gust > 0 ? -20 : VW + 20, y: rand(0, VH), z: 1, t: 0, dir: gust });
  fx.weather = fx.weather.filter((p) => p.kind !== 'streak' || (p.x > -40 && p.x < VW + 40 && (p.x += p.dir * 500 * dt, true)));
}
function drawWeatherParticles() {
  for (const p of fx.weather) {
    const x = Math.round(p.x), y = Math.round(p.y);
    switch (p.kind) {
      case 'rain': if (level.sunrise > 0.35) break; ctx.fillStyle = 'rgba(170,200,255,0.5)'; ctx.fillRect(x, y, 1, 4 + Math.round(p.z * 3)); break;
      case 'snow': ctx.fillStyle = p.z > 0.75 ? '#ffffff' : 'rgba(255,255,255,0.6)'; ctx.fillRect(x, y, p.z > 0.8 ? 2 : 1, p.z > 0.8 ? 2 : 1); break;
      case 'leaves': ctx.fillStyle = Math.sin(p.t * 3) > 0 ? '#7ac850' : '#d8c040'; ctx.fillRect(x, y, 2, 1); ctx.fillRect(x + (Math.sin(p.t * 3) > 0 ? 1 : 0), y + 1, 1, 1); break;
      case 'petals': ctx.fillStyle = '#ffb0c8'; ctx.fillRect(x, y, 2, 1); break;
      case 'autumn': { const c = ['#ff8a2a', '#e8434f', '#ffd84a', '#c8602a'][Math.floor(p.z * 40) % 4]; ctx.fillStyle = c; const f = Math.sin(p.t * 3) > 0; ctx.fillRect(x, y, f ? 3 : 1, f ? 1 : 2); ctx.fillRect(x + 1, y + (f ? 1 : 0), 1, 1); break; }
      case 'sparkles': { const a = Math.max(0, Math.sin(p.t * 2.2)); if (a < 0.1) break; ctx.globalAlpha = a; ctx.fillStyle = p.z > 0.7 ? '#ffffff' : '#e0b8ff'; ctx.fillRect(x, y, 1, 1); if (a > 0.7) { ctx.fillRect(x - 1, y, 3, 1); ctx.fillRect(x, y - 1, 1, 3); } ctx.globalAlpha = 1; break; }
      case 'fireflies': { const a = (Math.sin(p.t * 3) + 1) / 2; ctx.globalAlpha = a; ctx.fillStyle = '#e8ff8a'; ctx.fillRect(x, y, 1, 1); ctx.globalAlpha = a * 0.3; ctx.fillRect(x - 1, y - 1, 3, 3); ctx.globalAlpha = 1; break; }
      case 'spores': ctx.fillStyle = 'rgba(190,160,255,0.6)'; ctx.fillRect(x, y, 1, 1); break;
      case 'embers': ctx.fillStyle = p.z > 0.7 ? '#ffd25a' : '#ff7a1a'; ctx.fillRect(x, y, 1, 1); break;
      case 'streak': ctx.fillStyle = 'rgba(230,245,255,0.55)'; ctx.fillRect(x, y, 18, 1); break;
    }
  }
}

// ---------------------------------------------------------------------
//  Modern Crisp Pixel HUD (Portrait, Hearts, Gems, Relic, Super Bar, Minimap, Boss Bar)
// ---------------------------------------------------------------------
const HUD_PAUSE = { x: VW - 17, y: 3, w: 14, h: 13 };
function updateHudFx(dt) {
  hudPulse = Math.max(0, hudPulse - dt);
  for (let i = hudGems.length - 1; i >= 0; i--) { const g = hudGems[i]; g.t += dt * 2.2; if (g.t >= 1) hudGems.splice(i, 1); }
}

let _vignette = null;
function drawVignette() {
  if (!_vignette) {
    _vignette = newCanvas(VW, VH);
    const g = _vignette.getContext('2d');
    const gr = g.createRadialGradient(VW / 2, VH / 2, VH * 0.44, VW / 2, VH / 2, VW * 0.64);
    gr.addColorStop(0, 'rgba(8,6,20,0)'); gr.addColorStop(1, 'rgba(8,6,20,0.34)');
    g.fillStyle = gr; g.fillRect(0, 0, VW, VH);
  }
  ctx.drawImage(_vignette, 0, 0);
}

function renderHUD() {
  const p = player, L = level;
  const accent = p.char.accent || '#ffd84a';

  const hard = Save.data.settings.peril && !Save.data.settings.assist;
  const hearts = hard ? 1 : p.maxHearts;
  const plateW = Math.max(86, 30 + hearts*11);
  const plate = '#0c2436e8';
  pixelBox(ctx,4,4,plateW,29,plate,3);
  pixelBox(ctx,7,7,20,21,'#2c515e');
  ctx.drawImage(ART.chars[p.char.id].idle[0].c,8,8);
  for (let i=0;i<hearts;i++) spr(i<p.hearts ? ART.heart : ART.heartEmpty,30+i*11,7);
  if (hard || Save.data.settings.assist) Font.draw(hard?'1 HIT':'+',hard?44:plateW-4,8,{color:'#ffdb74'});
  const got = gemsGot();
  spr(ART.gem[0],29,18-Math.round(hudPulse*4));
  Font.draw(got+'/'+L.gemTotal,44,19,{color:got===L.gemTotal?'#ffdf78':'#a8f6ff',shadow:false});
  if (L.relic) Font.draw('👑',plateW-10,19,{color:L.relic.got||L.relic.alreadyFound?'#ffd84a':'#7791a0',shadow:false});
  for (const g of hudGems) {
    const k = easeInOut(g.t);
    spr(ART.gem[Math.floor(g.t*12)%4],lerp(g.x,35,k)-6,lerp(g.y,23,k)-5-Math.sin(k*Math.PI)*24);
  }
  const full = p.superGauge >= 100;
  const cd = Math.max(p.abilCd,p.dashCd,p.rollCd);
  const label = full ? 'SUPER' : powerButtonLabel(p.char.id);
  const key = full ? keyName('super') : keyName('action');
  const prompt = touchUI() ? label : key+' '+label;
  const color = full ? '#ffe17e' : cd>0 ? '#abc2c5' : accent;
  pixelBox(ctx,4,35,plateW,13,plate);
  Font.draw(prompt,9,38,{color,shadow:false});
  const gaugeX = 11 + Font.width(prompt);
  const gaugeW = plateW-gaugeX-1;
  ctx.fillStyle = '#456074'; ctx.fillRect(gaugeX,39,gaugeW,4);
  ctx.fillStyle = full ? '#ffda55' : '#5adff6';
  ctx.fillRect(gaugeX,39,Math.round(gaugeW*p.superGauge/100),4);
  if (cd>0 && !full) {
    ctx.fillStyle=accent; ctx.fillRect(9,46,Math.round(Font.width(prompt)*(1-cd/p.abilMaxCd)),1);
  }
  drawPowerHUD(4,50);

  // ---- Top-Center Progress Minimap Strip ----
  const boss = enemies.find((e) => (e.isBoss || e.type === 'boss') && e.state !== 'sleep' && e.alive);
  if (Save.data.settings.minimap !== false && !boss && !PlayScreen.bossRush) {
    const mw = 84, mx = Math.round(VW / 2 - mw / 2), my = 6;
    const prog = L.def.vertical ? clamp(1 - p.y / (L.h * TS), 0, 1) : clamp(p.x / (L.w * TS), 0, 1);
    ctx.fillStyle = 'rgba(12,8,24,0.55)'; ctx.fillRect(mx - 2, my - 2, mw + 4, 7);
    ctx.fillStyle = '#36304c'; ctx.fillRect(mx, my, mw, 3);
    ctx.fillStyle = accent; ctx.fillRect(mx, my, Math.round(mw * prog), 3);
    for (const cp of L.checkpoints) {
      const cpK = L.def.vertical ? clamp(1 - cp.y / (L.h * TS), 0, 1) : clamp(cp.x / (L.w * TS), 0, 1);
      ctx.fillStyle = cp.active ? '#7aff9a' : '#ff5a7a';
      ctx.fillRect(mx + Math.round(mw * cpK) - 1, my - 1, 2, 5);
    }
    ctx.fillStyle = '#ffffff'; ctx.fillRect(mx + Math.round(mw * prog) - 1, my - 1, 3, 5);
    ctx.fillStyle = '#ffd84a'; ctx.fillRect(mx + mw - 1, my - 2, 2, 6);
  }

  // ---- Top-Right Timer, Deaths & Live Combo Badge ----
  const rx = touchShown ? VW - 88 : HUD_PAUSE.x - 5;
  pixelBox(ctx,rx-50,4,53,Save.data.settings.timer?24:14,plate);
  if (Save.data.settings.timer) {
    const timeVal = PlayScreen.bossRush ? PlayScreen.rushTime : L.time;
    Font.draw(formatTime(timeVal), rx-2, 7, { color: PlayScreen.bossRush ? '#ffd84a' : '#ffffff', align: 'right', outline: true });
  }
  Font.draw(PlayScreen.bossRush ? `BOSS ${PlayScreen.rushIdx + 1}/4` : `☠ ${L.deaths}`, rx-2, Save.data.settings.timer?18:7, { color: '#e5ece9', align: 'right', outline: true });
  if (p.combo >= 2 && p.comboT > 0) {
    const ranks = ['', '', 'GOOD!', 'GREAT!', 'AWESOME!', 'STYLISH!', 'LEGENDARY!'];
    const rtxt = `${p.combo}x ${ranks[Math.min(p.combo, 6)]}`;
    Font.draw(rtxt, rx, 27, { color: '#ffd84a', align: 'right', outline: true });
    ctx.fillStyle = '#2a2438'; ctx.fillRect(rx - 44, 36, 44, 2);
    ctx.fillStyle = '#ff7aa8'; ctx.fillRect(rx - 44, 36, Math.round(44 * clamp(p.comboT / 3.2, 0, 1)), 2);
  }

  // Pause button for desktop/mouse
  if (!touchShown) {
    const hb = HUD_PAUSE;
    const hover = Input.pointer.active && rectHit(Input.pointer.x, Input.pointer.y, 1, 1, hb.x, hb.y, hb.w, hb.h);
    ctx.fillStyle = hover ? 'rgba(255,255,255,0.35)' : 'rgba(20,16,32,0.55)'; ctx.fillRect(hb.x, hb.y, hb.w, hb.h);
    ctx.fillStyle = '#ffffff'; ctx.fillRect(hb.x + 4, hb.y + 3, 2, 7); ctx.fillRect(hb.x + 8, hb.y + 3, 2, 7);
    if (Input.pointer.clicked && rectHit(Input.pointer.x, Input.pointer.y, 1, 1, hb.x - 4, hb.y - 4, hb.w + 8, hb.h + 8) && !PlayScreen.cleared) { Input.pointer.clicked = false; Screens.open(PauseScreen); }
  }

  if (!boss && !PlayScreen.bossRush && PlayScreen.introT > 0 && !L.lesson) {
    const text = (L.idx+1)+'  '+L.def.name;
    const w = Font.width(text)+16;
    ctx.globalAlpha = Math.min(1,PlayScreen.introT*2);
    pixelBox(ctx,Math.round((VW-w)/2),15,w,15,plate);
    Font.draw(text,VW/2,19,{align:'center',color:'#fff5c4',shadow:false});
    ctx.globalAlpha=1;
  }

  // Unified Multi-Phase Boss Bar at Top-Center (keeps arena floor 100% unobstructed!)
  if (boss) {
    const maxHp = boss.maxHp || 3;
    boss._dispHp = boss._dispHp != null ? approach(boss._dispHp, boss.hp, STEP * 3.5) : boss.hp;
    const w = 144, x = Math.round(VW / 2 - w / 2), y = 14;
    pixelBox(ctx,x-6,2,w+12,22,plate,3);
    Font.draw(boss.bossName || 'BOSS', VW / 2, 4, { color: boss.phase === 3 ? '#ffd84a' : '#ff9aaa', align: 'center', outline: true });
    ctx.fillStyle = '#100c1c'; ctx.fillRect(x - 2, y - 1, w + 4, 8);
    ctx.fillStyle = '#3a1a28'; ctx.fillRect(x, y, w, 6);
    ctx.fillStyle = '#ffd84a'; ctx.fillRect(x, y, Math.round((w * Math.max(0, boss._dispHp)) / maxHp), 6);
    ctx.fillStyle = '#ff3a5a'; ctx.fillRect(x, y, Math.round((w * Math.max(0, boss.hp)) / maxHp), 6);
    ctx.fillStyle = '#ffb0c0'; ctx.fillRect(x, y, Math.round((w * Math.max(0, boss.hp)) / maxHp), 1);
    ctx.fillStyle = '#100c1c';
    for (let i = 1; i < maxHp; i++) ctx.fillRect(x + Math.round((w * i) / maxHp), y, 1, 6);
  }

  // Reserve the middle of the screen for the next landing.
  const note = L.lesson || fx.banners.at(-1);
  if (note) {
    const text = note.text, w = Math.min(VW-16,Font.width(text)+20);
    const y = boss ? 29 : touchShown ? 54 : VH-26;
    ctx.globalAlpha = Math.min(1,note.t*3);
    pixelBox(ctx,Math.round((VW-w)/2),y,w,17,plate,3);
    Font.draw(text,VW/2,y+5,{color:note.col || '#ffdb7a',align:'center',shadow:false});
    ctx.globalAlpha=1;
  } else if (L.activeSign && !PlayScreen.cleared) drawDialog(L.activeSign.text);
  const G = L.weather.gust;
  if (G && !G.active && Math.floor(G.t * 6) % 2) Font.draw(G.dir > 0 ? '▶▶▶' : '◀◀◀', G.dir > 0 ? VW - 40 : 12, VH / 2, { color: '#bfe4ff', outline: true, scale: 2 });
}

function drawDialog(text) {
  const lines = Font.wrap(text.replace(/\{(\w+)\}/g, (_, k) => keyName(k)), 280);
  const w = Math.max(...lines.map(l=>Font.width(l))) + 20;
  const h = lines.length * 10 + 12, x = Math.round(VW / 2 - w / 2), y = touchShown ? 55 : VH - h - 8;
  pixelBox(ctx,x,y,w,h,'#10293bef',3);
  lines.forEach((l, i) => Font.draw(l, x + 10, y + 7 + i * 10, { color: '#fff4e0', shadow: '#3a2a1a' }));
}

function drawIris(t, cx, cy) {
  if (t >= 1) return;
  const r = easeInOut(t) * Math.hypot(VW, VH);
  ctx.fillStyle = '#0a0812';
  ctx.beginPath();
  ctx.rect(0, 0, VW, VH);
  ctx.arc(cx, cy, Math.max(0.1, r), 0, Math.PI * 2, true);
  ctx.fill('evenodd');
}
