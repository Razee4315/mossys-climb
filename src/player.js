// =====================================================================
//  PLAYER — crisp movement, universal crouch-slide, 10 unique climber
//  powers, Super Fever gauge, combo style system, charms & hats
// =====================================================================
const PHYS = {
  JUMP_V: 318, G_UP: 890, G_CUT: 2300, G_DOWN: 1140, APEX_V: 42, MAX_FALL: 290, FAST_FALL: 375,
  ACC_G: 1200, DEC_G: 1650, ACC_A: 820, DEC_A: 400, ICE_ACC: 290, ICE_DEC: 115,
  COYOTE: 0.11, BUFFER: 0.14, WJ_X: 154, WJ_V: 304, WJ_LOCK: 0.13, SLIDE: 72, GRIP_SLIDE: 32,
  DJ_V: 290, DASH_V: 315, DASH_T: 0.16, SLAM_V: 440, SPRING_V: 475,
  GLIDE_FALL: 38, ROLL_V: 245, ROLL_T: 0.55, FLAP_V: 255,
  CROUCH_SLIDE_V: 215, CROUCH_SLIDE_T: 0.28,
  SWOOP_V: 295, SWOOP_T: 0.22,
};

const player = {
  x: 0, y: 0, w: 10, h: 14, remX: 0, remY: 0, vx: 0, vy: 0, facing: 1,
  char: CHARACTERS[0], onGround: false, ground: null, wasGround: false, coyote: 0, buffer: 0, varJump: false, springLock: 0,
  wallDir: 0, wallLock: 0, canDouble: true, canDash: true, dashT: 0, dashVx: 0, dashVy: 0, dashCd: 0, slam: 0, slamT: 0,
  hearts: 3, maxHearts: 3, invuln: 0, hurtLock: 0, dead: false, deadT: 0, poof: 0, poofTarget: null,
  safe: null, drop: false, dropT: 0, sx: 1, sy: 1, anim: 0, dustT: 0, stepT: 0, prevBottom: 0, trail: [], idleT: 0,
  power: null, shield: false, rollT: 0, rollCd: 0, gliding: false, inDraft: false, blinkT: 2, scarf: null,
  combo: 0, comboT: 0, styleRank: 0,
  // New v2.0.0 states
  abilCd: 0, abilMaxCd: 1,
  slideT: 0, slideCd: 0,
  tongue: null,       // { tx, ty, len, maxLen, state, dx, dy, latched, ring, enemy }
  gustT: 0,
  swoopT: 0, swoopVx: 0, swoopVy: 0,
  blinkFlash: 0,
  superGauge: 0,      // 0..100
  superT: 0,          // brief active super aura burst
};

function has(ability) {
  const a = player.char.ability;
  return a === ability || (a === 'all' && (ability === 'grip' || ability === 'double' || ability === 'dash'));
}

function charmMulCd() {
  return typeof Save.hasCharm === 'function' && Save.hasCharm('swift') ? 0.65 : 1;
}

function addSuper(amt) {
  const p = player;
  if (p.dead) return;
  const mul = typeof Save.hasCharm === 'function' && Save.hasCharm('swift') ? 1.35 : 1;
  const wasFull = p.superGauge >= 100;
  p.superGauge = Math.min(100, p.superGauge + amt * mul);
  if (!wasFull && p.superGauge >= 100) {
    Sound.sfx('powerup');
    floatText(p.x + 5, p.y - 12, 'SUPER READY!', '#ffd84a');
    burst(p.x + 5, p.y + 7, '#ffd84a', 14, 75);
  }
}

function addCombo(pts = 1, label = null) {
  const p = player;
  p.combo = (p.combo || 0) + pts;
  p.comboT = 3.2;
  addSuper(pts * 7);
  if (p.combo >= 5 && typeof Save.unlockTrophy === 'function') Save.unlockTrophy('combo5');
  if (label) floatText(p.x + 5, p.y - 10, label, '#ffd84a');
}

function setupPlayer(charId) {
  const p = player;
  p.char = charById(charId);
  const bonusHeart = typeof Save.hasCharm === 'function' && Save.hasCharm('heart') ? 1 : 0;
  p.maxHearts = p.char.hearts + bonusHeart;
  p.hearts = p.maxHearts;
  p.power = null;
  p.shield = typeof Save.hasCharm === 'function' && Save.hasCharm('aegis');
  p.scarf = null;
  p.superGauge = 0; p.superT = 0;
}

function placePlayer(x, y) {
  const p = player;
  Object.assign(p, {
    x, y, remX: 0, remY: 0, vx: 0, vy: 0, onGround: false, ground: null, wasGround: true, coyote: 0, buffer: 0, varJump: false,
    wallDir: 0, wallLock: 0, canDouble: true, canDash: true, dashT: 0, dashVx: 0, dashVy: 0, dashCd: 0, slam: 0, slamT: 0,
    invuln: 0.6, hurtLock: 0, dead: false, deadT: 0, poof: 0, poofTarget: null, drop: false, dropT: 0, sx: 1, sy: 1,
    trail: [], springLock: 0, rollT: 0, rollCd: 0, gliding: false, inDraft: false, scarf: null,
    combo: 0, comboT: 0, abilCd: 0, slideT: 0, slideCd: 0, tongue: null, gustT: 0, swoopT: 0, blinkFlash: 0,
  });
  p.safe = { x, y };
}

function respawnAtCheckpoint() {
  const L = level;
  resetDynamic();
  const cp = L.checkpoint;
  const pos = cp ? { x: cp.x + 3, y: cp.y + TS - player.h } : L.spawn;
  placePlayer(pos.x, pos.y);
  player.power = null;
  player.superT = 0;
  gemCombo = gemComboT = 0;
  fx.banners.length = fx.texts.length = fx.particles.length = hudGems.length = 0;
  fx.shake = fx.flash = 0;
  PlayScreen.buffered.clear();
  PlayScreen.introT = 0;
  iris.cx = pos.x+5; iris.cy = pos.y+7;
  Sound.sfx('retryBloom');
  player.shield = PlayScreen.bossRush || Save.hasCharm('aegis');
  Sound.Music.play(PlayScreen.bossRush ? 'rush' : L.def.music || THEMES[L.theme].music);
  if (Sound.Music.setTempoScale) Sound.Music.setTempoScale(1);
  player.hearts = player.maxHearts;
  player.facing = 1;
  updateCamera(0, true);
  iris.cx -= cam.x; iris.cy -= cam.y;
}

// ---------------------------------------------------------------------
//  Super Fever Burst (available for EVERY climber when gauge hits 100%)
// ---------------------------------------------------------------------
function triggerSuper() {
  const p = player;
  if (p.superGauge < 100 || p.dead || p.poof > 0) return;
  p.superGauge = 0;
  p.superT = 1.6;
  p.invuln = Math.max(p.invuln, 1.8);
  p.canDouble = true; p.canDash = true; p.abilCd = 0; p.dashCd = 0; p.rollCd = 0;
  Sound.sfx('super');
  addShake(6); fx.hitstop = 0.08;
  fx.flash = 0.45; fx.flashCol = p.char.accent || '#ffd84a';
  banner(`${p.char.name} SUPER!!`, p.char.accent || '#ffd84a', 1.4);
  const cx = p.x + p.w / 2, cy = p.y + p.h / 2;
  for (let i = 0; i < 32; i++) {
    const a = (i / 32) * Math.PI * 2;
    addParticle(cx, cy, { vx: Math.cos(a) * 145, vy: Math.sin(a) * 145, col: i % 2 ? (p.char.accent || '#ffd84a') : '#ffffff', life: 0.55, g: 0, drag: 2.5, size: 2, glow: true });
  }
  // Blast all nearby enemies & clear nearby enemy projectiles!
  for (const e of enemies) {
    if (!e.alive || e.dropIn > 0) continue;
    const d = Math.hypot(e.x + e.w / 2 - cx, e.y + e.h / 2 - cy);
    if (d < 130) {
      if (e.isBoss || e.type === 'boss') {
        if (typeof damageBoss === 'function') damageBoss(e, 1, true);
      } else {
        killEnemy(e, 'star');
      }
    }
  }
  for (let i = level.projectiles.length - 1; i >= 0; i--) {
    const pr = level.projectiles[i];
    if (!pr.friendly && Math.hypot(pr.x - cx, pr.y - cy) < 140) {
      burst(pr.x, pr.y, '#ffffff', 5, 40); level.projectiles.splice(i, 1);
    }
  }
  // Heal 1 heart if hurt, else grant a Bubble Shield!
  if (p.hearts < p.maxHearts) {
    p.hearts++; floatText(cx, p.y - 10, '+1 ♥', '#ff4d6d');
  } else if (!p.shield) {
    p.shield = true; floatText(cx, p.y - 10, 'SHIELD!', '#4ae0ff');
  }
}

// ---------------------------------------------------------------------
//  Active Climber Powers (every single one of the 10 climbers has one!)
// ---------------------------------------------------------------------
function triggerClimberPower(ix, iy) {
  const p = player, L = level, ab = p.char.ability;
  const cdMul = charmMulCd();

  // Universal Grapple Ring vault if any climber presses Action very close to a ring!
  if (ab !== 'grip' && ab !== 'all') {
    const nearRing = L.rings.find((r) => r.cd <= 0 && Math.hypot(r.x - (p.x + 5), r.y - (p.y + 7)) < 48);
    if (nearRing) {
      nearRing.cd = 0.55;
      p.vx = p.facing * 140; p.vy = -340; p.onGround = false; p.canDouble = true; p.canDash = true;
      p.sx = 0.72; p.sy = 1.35;
      Sound.sfx('spring'); addArc(p.x + 5, p.y + 6, nearRing.x, nearRing.y, '#ffd84a', 0.22);
      burst(nearRing.x, nearRing.y, '#ffd84a', 10, 65);
      return;
    }
  }

  // 1. MOSSY / GOLDEN: Stretchy Frog Tongue Grapple! (Golden also dashes in air if holding direction & no grapple target)
  if (ab === 'grip' || ab === 'all') {
    if (ab === 'all' && !p.onGround && p.canDash && p.dashCd <= 0 && (ix !== 0 || iy !== 0) && !L.rings.some((r) => Math.hypot(r.x - p.x, r.y - p.y) < 95)) {
      startFlameDash(ix, iy, cdMul);
      return;
    }
    if (!p.tongue && p.abilCd <= 0) {
      if (ix) p.facing = ix;
      // Snap to reachable rings ahead unless the player is deliberately aiming down.
      const ring = iy > 0 ? null : grappleTarget(p);
      const dx = ring ? ring.x - (p.x+5) : ix || p.facing;
      const dy = ring ? ring.y - (p.y+6) : iy < 0 ? -0.65 : (iy > 0 && !p.onGround ? 0.5 : -0.18);
      const d = Math.hypot(dx, dy) || 1;
      p.tongue = {
        dx: dx / d, dy: dy / d, len: 6, maxLen: 88, state: 'out',
        ox: p.x + 5, oy: p.y + 6, tx: p.x + 5, ty: p.y + 6,
        latched: false, ring: null, pulledEnemy: null,
      };
      p.abilCd = 0.42 * cdMul; p.abilMaxCd = 0.42 * cdMul;
      Sound.sfx('tongue');
      p.sx = 1.22; p.sy = 0.85;
    }
    return;
  }

  // 2. PIP: Gale Gust — upward wind burst + deflects projectiles & pushes/bonks nearby foes!
  if (ab === 'double') {
    if (p.abilCd > 0) return;
    p.abilCd = 0.85 * cdMul; p.abilMaxCd = 0.85 * cdMul;
    p.gustT = 0.25;
    p.vy = Math.min(p.vy, -245);
    p.onGround = false; p.varJump = true;
    p.sx = 0.78; p.sy = 1.3;
    Sound.sfx('airGust'); addShake(1.5);
    const cx = p.x + 5, cy = p.y + 7;
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      addParticle(cx, cy, { vx: Math.cos(a) * 115, vy: Math.sin(a) * 85 - 20, col: i % 2 ? '#c8f4ff' : '#ffffff', life: 0.32, g: -40, drag: 2 });
    }
    for (const pr of L.projectiles) {
      if (!pr.friendly && Math.hypot(pr.x - cx, pr.y - cy) < 62) {
        pr.vx = -pr.vx * 1.4; pr.vy = -60; pr.friendly = true; pr.life = 2.5;
        Sound.sfx('bounce'); floatText(pr.x, pr.y - 6, 'DEFLECT!', '#7ae0ff');
      }
    }
    for (const e of enemies) {
      if (!e.alive || e.dropIn > 0 || e.isBoss || e.type === 'boss') continue;
      const dx = (e.x + e.w / 2) - cx, dy = (e.y + e.h / 2) - cy;
      if (Math.hypot(dx, dy) < 58) {
        if (e.stompable && e.type !== 'bomb') killEnemy(e, 'gust');
        else { e.vx = (dx >= 0 ? 1 : -1) * 160; e.vy = -170; }
      }
    }
    return;
  }

  // 3. EMBER: 8-Way Flame Dash!
  if (ab === 'dash') {
    if (p.canDash && p.dashCd <= 0 && p.slam === 0) startFlameDash(ix, iy, cdMul);
    return;
  }

  // 4. BRUNO: Seismic Slam (air) or Ground Stomp Wave (ground)!
  if (ab === 'slam') {
    if (!p.onGround && p.slam === 0 && p.dashT <= 0) {
      p.slam = 1; p.slamT = 0.11; p.vx = 0; p.vy = -45;
      Sound.sfx('pop');
    } else if (p.onGround && p.abilCd <= 0) {
      p.abilCd = 0.8 * cdMul; p.abilMaxCd = 0.8 * cdMul;
      p.sx = 1.4; p.sy = 0.65;
      spawnShockwaves(p.x + 5, p.y + p.h);
    }
    return;
  }

  // 5. LUNA: Moon Phase Blink (teleport forward with invulnerability frames!)
  if (ab === 'glide') {
    if (p.abilCd > 0) return;
    if (ix) p.facing = ix;
    p.abilCd = 0.78 * cdMul; p.abilMaxCd = 0.78 * cdMul;
    const ox = p.x + 5, oy = p.y + 7;
    const dist = 54;
    const dx = ix || p.facing, dy = iy < 0 ? -0.45 : 0;
    const mag = Math.hypot(dx, dy) || 1;
    const stepX = (dx / mag) * 4, stepY = (dy / mag) * 4;
    let nx = p.x, ny = p.y;
    for (let s = 4; s <= dist; s += 4) {
      const tx = p.x + (dx / mag) * s, ty = p.y + (dy / mag) * s;
      if (!solidRect(tx, ty, p.w, p.h)) { nx = tx; ny = ty; }
    }
    addArc(ox, oy, nx + 5, ny + 7, '#d8b4ff', 0.25);
    burst(ox, oy, '#c08aff', 10, 55);
    p.x = Math.round(nx); p.y = Math.round(ny); p.remX = 0; p.remY = 0;
    p.vy = Math.min(p.vy, -70);
    p.invuln = Math.max(p.invuln, 0.38);
    p.blinkFlash = 0.25;
    Sound.sfx('blink');
    burst(p.x + 5, p.y + 7, '#ffffff', 12, 65);
    return;
  }

  // 6. CORAL: Bubble Cannon — fires a bouncy magic bubble that traps foes!
  if (ab === 'bubble') {
    if (p.abilCd > 0) return;
    if (ix) p.facing = ix;
    p.abilCd = 0.48 * cdMul; p.abilMaxCd = 0.48 * cdMul;
    if (L.bubbles.length >= 3) L.bubbles.shift();
    L.bubbles.push({
      x: p.x + 5 + p.facing * 9, y: p.y + 6,
      vx: p.facing * 175, vy: iy < 0 ? -42 : -14,
      t: 0, maxT: 4.5, trapped: null,
    });
    Sound.sfx('bubble');
    p.sx = 0.84; p.sy = 1.18;
    burst(p.x + 5 + p.facing * 8, p.y + 6, '#7ae8ff', 6, 40);
    return;
  }

  // 7. QUILL: Turbo Spin-Roll (ricochets off walls & smashes spiky foes!)
  if (ab === 'roll') {
    if (p.rollT <= 0 && p.rollCd <= 0) {
      if (ix) p.facing = ix;
      p.rollT = PHYS.ROLL_T; p.rollCd = 0.65 * cdMul; p.abilCd = p.rollCd; p.abilMaxCd = p.rollCd;
      p.vx = p.facing * PHYS.ROLL_V;
      Sound.sfx('roll'); addShake(1.2);
      burst(p.x + 5, p.y + 10, '#7a8aff', 8, 50);
    }
    return;
  }

  // 8. ZAP: Chain Lightning Volt Arc!
  if (ab === 'zap') {
    if (p.abilCd > 0) return;
    p.abilCd = 0.9 * cdMul; p.abilMaxCd = 0.9 * cdMul;
    Sound.sfx('zapArc'); addShake(2.2);
    const cx = p.x + 5, cy = p.y + 7;
    // Brief static speed surge!
    p.vx = (ix || p.facing) * 195;
    if (!p.onGround) p.vy = Math.min(p.vy, -120);
    let lastX = cx, lastY = cy, hits = 0;
    const hitSet = new Set();
    for (let chain = 0; chain < 3; chain++) {
      let best = null, bestD = 96;
      for (const e of enemies) {
        if (!e.alive || e.dropIn > 0 || hitSet.has(e)) continue;
        const d = Math.hypot(e.x + e.w / 2 - lastX, e.y + e.h / 2 - lastY);
        if (d < bestD) { bestD = d; best = e; }
      }
      if (!best) break;
      hitSet.add(best);
      const ex = best.x + best.w / 2, ey = best.y + best.h / 2;
      addArc(lastX, lastY, ex, ey, '#fff06a', 0.28);
      burst(ex, ey, '#4ae0ff', 10, 75);
      if (best.isBoss || best.type === 'boss') {
        if (best.state === 'stunned' && typeof damageBoss === 'function') damageBoss(best, 1);
      } else {
        killEnemy(best, 'zap');
      }
      lastX = ex; lastY = ey; hits++;
    }
    if (!hits) {
      addArc(cx, cy, cx + p.facing * 52, cy - 4, '#fff06a', 0.2);
      burst(cx + p.facing * 42, cy - 4, '#4ae0ff', 8, 50);
    } else {
      addCombo(hits, hits >= 2 ? `VOLT x${hits}!` : 'ZAP!');
    }
    return;
  }

  // 9. NYX: Phantom Shadow Swoop (invulnerable diagonal shadow dash through foes & ghosts!)
  if (ab === 'swoop') {
    if (p.abilCd > 0) return;
    if (ix) p.facing = ix;
    p.abilCd = 0.72 * cdMul; p.abilMaxCd = 0.72 * cdMul;
    p.swoopT = PHYS.SWOOP_T;
    const dx = ix || p.facing;
    const dy = iy !== 0 ? iy * 0.72 : (p.onGround ? -0.35 : 0.25);
    const mag = Math.hypot(dx, dy) || 1;
    p.swoopVx = (dx / mag) * PHYS.SWOOP_V;
    p.swoopVy = (dy / mag) * PHYS.SWOOP_V;
    p.invuln = Math.max(p.invuln, PHYS.SWOOP_T + 0.14);
    p.varJump = false; p.onGround = false;
    Sound.sfx('swoop'); addShake(1.8);
    burst(p.x + 5, p.y + 7, '#a880ff', 10, 60);
  }
}

function startFlameDash(ix, iy, cdMul) {
  const p = player;
  if (ix) p.facing = ix;
  const dx = (ix === 0 && iy === 0) ? p.facing : ix;
  const dy = iy;
  const mag = Math.hypot(dx, dy) || 1;
  p.dashVx = (dx / mag) * PHYS.DASH_V;
  p.dashVy = (dy / mag) * PHYS.DASH_V * 0.85;
  p.dashT = PHYS.DASH_T; p.canDash = false;
  p.dashCd = 0.3 * cdMul; p.abilCd = p.dashCd; p.abilMaxCd = p.dashCd;
  p.varJump = false;
  Sound.sfx('dash'); addShake(1.6);
  burst(p.x + 5, p.y + 7, '#ff9a3a', 10, 60);
}

function spawnShockwaves(cx, by) {
  Sound.sfx('slam'); addShake(4.5);
  burst(cx, by, '#e8e0d0', 14, 95);
  for (const dir of [-1, 1]) {
    level.projectiles.push({
      kind: 'shockwave', friendly: true, x: cx - 5 + dir * 10, y: by - 9, w: 11, h: 9,
      vx: dir * 165, vy: 0, g: 0, life: 0.72,
    });
  }
}

function grappleTarget(p) {
  let target = null, distance = 94;
  for (const ring of level.rings) {
    const dx = ring.x-p.x-5, dy = ring.y-p.y-6, d = Math.hypot(dx,dy);
    if (ring.cd > 0 || dx*p.facing < -5 || dy > 18 || d >= distance || d < 2) continue;
    let clear = true;
    for (let s=5;s<d;s+=5) if (solidRect(p.x+5+dx*s/d,p.y+6+dy*s/d,2,2)) { clear=false; break; }
    if (clear) { target=ring; distance=d; }
  }
  return target;
}

function updateTongue(dt) {
  const p = player, Tng = p.tongue, L = level;
  if (!Tng) return;
  Tng.ox = p.x + 5; Tng.oy = p.y + 6;
  if (Tng.state === 'out') {
    Tng.len += 480 * dt;
    Tng.tx = Tng.ox + Tng.dx * Tng.len;
    Tng.ty = Tng.oy + Tng.dy * Tng.len;
    for (const orb of L.powerups) {
      if (!orb.got && Math.hypot(orb.x+6-Tng.tx,orb.y+6-Tng.ty)<12) {
        orb.got = true; grantPower(orb.kind); Tng.state = 'in'; return;
      }
    }
    // Snatch gems & relics along the tongue tip!
    for (const g of L.gems) {
      if (!g.got && !g.mimic && Math.hypot(g.x + 6 - Tng.tx, g.y + 5 - Tng.ty) < 14) {
        g.got = true; collectGemFx(g.x + 6, g.y + 5);
      }
    }
    if (L.relic && !L.relic.got && Math.hypot(L.relic.x + 6 - Tng.tx, L.relic.y + 6 - Tng.ty) < 15) {
      L.relic.got = true; if (typeof collectRelicFx === 'function') collectRelicFx(L.relic.x + 6, L.relic.y + 6);
    }
    // Latch onto Grapple Rings!
    for (const r of L.rings) {
      if (r.cd <= 0 && Math.hypot(r.x - Tng.tx, r.y - Tng.ty) < 16) {
        Tng.latched = true; Tng.ring = r; Tng.tx = r.x; Tng.ty = r.y; Tng.state = 'pull';
        r.cd = 0.5; Sound.sfx('spring'); burst(r.x, r.y, '#ffd84a', 10, 60);
        return;
      }
    }
    // Grab & bonk enemies!
    for (const e of enemies) {
      if (!e.alive || e.dropIn > 0) continue;
      if (rectHit(Tng.tx - 6, Tng.ty - 6, 12, 12, e.x, e.y, e.w, e.h)) {
        if (e.isBoss || e.type === 'boss') {
          if (e.state === 'stunned' && typeof damageBoss === 'function') damageBoss(e, 1);
          Tng.state = 'in'; return;
        }
        if (e.type === 'mimic') { catchMimic(e); Tng.state = 'in'; return; }
        if (e.type === 'bomb') { e.state = 'lit'; e.t = 1.6; e.vx = p.facing * 170; e.vy = -90; Sound.sfx('kick'); Tng.state = 'in'; return; }
        killEnemy(e, 'tongue'); addCombo(1, 'YOINK!');
        Tng.state = 'in'; return;
      }
    }
    // Latch onto solid walls for a frog-zip!
    if (Tng.len > 14 && solidRect(Tng.tx - 2, Tng.ty - 2, 4, 4)) {
      Tng.latched = true; Tng.state = 'pull';
      Sound.sfx('walljump'); burst(Tng.tx, Tng.ty, '#ff8fae', 6, 35);
      return;
    }
    if (Tng.len >= Tng.maxLen) Tng.state = 'in';
  } else if (Tng.state === 'pull') {
    const dx = Tng.tx - Tng.ox, dy = Tng.ty - Tng.oy, d = Math.hypot(dx, dy);
    if (d < 16 || p.dead) {
      p.vy = Tng.ring ? -325 : -240;
      p.vx = Tng.dx * 155;
      p.canDouble = true; p.canDash = true; p.onGround = false;
      p.tongue = null; return;
    }
    p.vx = (dx / d) * 285;
    p.vy = (dy / d) * 285;
    p.onGround = false;
    Tng.len = d;
    if (d > Tng.maxLen + 24) p.tongue = null;
  } else {
    Tng.len -= 560 * dt;
    Tng.tx = Tng.ox + Tng.dx * Tng.len;
    Tng.ty = Tng.oy + Tng.dy * Tng.len;
    if (Tng.len <= 4) p.tongue = null;
  }
}

// ---------------------------------------------------------------------
function updatePlayer(dt) {
  const p = player, I = Input.held, IP = Input.pressed;
  if (p.dead) { p.deadT -= dt; return; }
  if (p.poof > 0) {
    p.poof -= dt;
    if (p.poof <= 0) {
      placePlayer(p.poofTarget.x, p.poofTarget.y);
      p.invuln = 1.05;
      burst(p.x + 5, p.y + 7, '#ffffff', 12, 50);
    }
    return;
  }
  p.prevBottom = p.y + p.h;
  p.invuln = Math.max(0, p.invuln - dt);
  p.hurtLock = Math.max(0, p.hurtLock - dt);
  p.wallLock = Math.max(0, p.wallLock - dt);
  p.dashCd = Math.max(0, p.dashCd - dt);
  p.abilCd = Math.max(0, p.abilCd - dt);
  p.rollCd = Math.max(0, p.rollCd - dt);
  p.slideCd = Math.max(0, p.slideCd - dt);
  p.gustT = Math.max(0, p.gustT - dt);
  p.blinkFlash = Math.max(0, p.blinkFlash - dt);
  p.superT = Math.max(0, p.superT - dt);
  p.springLock = Math.max(0, p.springLock - dt);
  p.dropT = Math.max(0, p.dropT - dt);
  p.drop = p.dropT > 0;
  if (p.comboT > 0) { p.comboT -= dt; if (p.comboT <= 0) p.combo = 0; }

  // Super Fever trigger
  if (IP.super && p.superGauge >= 100) triggerSuper();

  // riding moving platforms & conveyors
  if (p.ground && p.ground.kind === 'platform') {
    const mp = p.ground.plat;
    if (mp.dx) moveX(p, mp.dx);
    if (mp.dy) { if (mp.dy < 0) moveY(p, mp.dy, false); else { p.y += mp.dy; if (solidRect(p.x, p.y, p.w, p.h)) p.y -= mp.dy; } }
  }
  if (p.onGround && p.ground && p.ground.kind === 'conveyor') moveX(p, p.ground.dir * CONVEYOR_V * dt);

  let ix = p.hurtLock > 0 ? 0 : (I.right ? 1 : 0) - (I.left ? 1 : 0);
  let iy = p.hurtLock > 0 ? 0 : (I.down ? 1 : 0) - (I.up ? 1 : 0);
  const C = p.char;
  const featherCharm = typeof Save.hasCharm === 'function' && Save.hasCharm('feather');
  const topSpeed = C.speed * (starOn() ? 1.24 : titanOn() ? 1.12 : 1) * (featherCharm ? 1.06 : 1);
  const onIce = p.onGround && p.ground && p.ground.kind === 'ice';
  const wind = level.weather.gust && level.weather.gust.active ? level.weather.gust.dir : 0;

  // Universal Crouch-Slide: press Down while moving fast on the ground!
  if (p.onGround && IP.down && Math.abs(p.vx) > 65 && p.slideT <= 0 && p.slideCd <= 0 && p.rollT <= 0 && p.dashT <= 0) {
    p.slideT = PHYS.CROUCH_SLIDE_T; p.slideCd = 0.45;
    p.vx = p.facing * PHYS.CROUCH_SLIDE_V;
    p.sx = 1.38; p.sy = 0.65;
    Sound.sfx('slide'); dust(p.x + 5, p.y + p.h, 6);
  }

  // Update frog tongue grapple
  updateTongue(dt);

  // ---- horizontal ----
  if (p.tongue && p.tongue.state === 'pull') {
    // velocity set by tongue pull
  } else if (p.dashT > 0) {
    p.dashT -= dt;
    p.vx = p.dashVx; p.vy = p.dashVy;
    if (Math.random() < 0.9) p.trail.push({ x: p.x, y: p.y, t: 0.25, f: p.facing, col: '#ff8a2e' });
    if (Math.random() < 0.55) addParticle(p.x + 5, p.y + 8, { col: pick(['#ffd84a', '#ff5a1a']), vy: rand(-25, 10), life: 0.28, g: 0 });
    if (p.dashT <= 0) { p.vx = p.facing * C.speed; p.vy *= 0.45; }
  } else if (p.swoopT > 0) {
    p.swoopT -= dt;
    p.vx = p.swoopVx; p.vy = p.swoopVy;
    if (Math.random() < 0.9) p.trail.push({ x: p.x, y: p.y, t: 0.28, f: p.facing, col: '#9a6aff' });
    if (p.swoopT <= 0) { p.vx *= 0.55; p.vy *= 0.4; }
  } else if (p.rollT > 0) {
    p.rollT -= dt;
    if (ix) p.facing = ix;
    p.vx = approach(p.vx, p.facing * PHYS.ROLL_V, 920 * dt);
    if (p.onGround && Math.random() < 0.55) dust(p.x + 5 - p.facing * 4, p.y + p.h, 1);
    if (p.rollT <= 0) p.vx = p.facing * C.speed;
  } else if (p.slideT > 0) {
    p.slideT -= dt;
    p.vx = approach(p.vx, p.facing * 90, 320 * dt);
    if (p.onGround && Math.random() < 0.45) dust(p.x + 5 - p.facing * 4, p.y + p.h, 1);
  } else if (p.slam === 1) {
    p.vx = 0;
  } else {
    let acc = p.onGround ? (onIce ? PHYS.ICE_ACC : PHYS.ACC_G) : (featherCharm ? PHYS.ACC_A * 1.25 : PHYS.ACC_A);
    const dec = p.onGround ? (onIce ? PHYS.ICE_DEC : PHYS.DEC_G) : PHYS.DEC_A;
    if (p.wallLock > 0) { /* keep wall-jump momentum */ }
    else if (ix !== 0) {
      if (p.vx !== 0 && Math.sign(p.vx) !== ix && p.onGround && !onIce) acc *= 1.85;
      if (Math.abs(p.vx) > topSpeed && Math.sign(p.vx) === ix) p.vx = approach(p.vx, ix * topSpeed, dec * dt);
      else p.vx = approach(p.vx, ix * topSpeed, acc * dt);
      p.facing = ix;
    } else p.vx = approach(p.vx, 0, dec * dt);
    if (wind) p.vx += wind * (p.onGround ? 260 : 420) * dt;
  }

  // ---- walls ----
  p.wallDir = 0;
  let nearWall = 0;
  if (!p.onGround && p.dashT <= 0 && p.rollT <= 0 && p.swoopT <= 0) {
    if (solidRect(p.x + 2, p.y + 2, p.w, p.h - 4)) nearWall = 1;
    else if (solidRect(p.x - 2, p.y + 2, p.w, p.h - 4)) nearWall = -1;
    if (ix !== 0 && ix === nearWall && solidRect(p.x + ix, p.y + 2, p.w, p.h - 4) && p.vy > -20) p.wallDir = ix;
  }

  // ---- timers ----
  if (p.onGround) { p.coyote = PHYS.COYOTE; p.canDouble = true; p.canDash = true; }
  else p.coyote = Math.max(0, p.coyote - dt);
  if (p.wallDir) { p.canDash = true; }
  if (IP.jump) p.buffer = PHYS.BUFFER; else p.buffer = Math.max(0, p.buffer - dt);

  // drop through one-way platforms
  if (p.onGround && p.ground && (p.ground.kind === 'oneway' || p.ground.kind === 'platform') && I.down && IP.jump) {
    p.dropT = 0.18; p.drop = true; p.buffer = 0; p.y += 1; p.onGround = false; p.coyote = 0; p.slideT = 0;
  }

  // ---- jumping ----
  if (p.buffer > 0 && p.slam === 0) {
    const jumpMul = (C.jump || 1) * (featherCharm ? 1.07 : 1) * (infernoOn() ? 1.06 : 1);
    if (p.coyote > 0) {
      p.vy = -PHYS.JUMP_V * jumpMul; p.coyote = 0; p.buffer = 0; p.varJump = true;
      if (p.slideT > 0) { p.vx = p.facing * Math.max(Math.abs(p.vx), 165); p.vy *= 1.04; p.slideT = 0; }
      if (p.rollT > 0) { p.rollT = Math.max(p.rollT, 0.25); p.vy *= 0.94; }
      if (p.ground && p.ground.kind === 'platform' && p.ground.plat.dy < 0) p.vy += p.ground.plat.dy * 30;
      p.onGround = false; p.ground = null;
      p.sx = 0.72; p.sy = 1.32;
      dust(p.x + 5, p.y + p.h, 5);
      Sound.sfx('jump');
      stats.jumps++;
    } else if (nearWall !== 0) {
      const grip = has('grip');
      p.vx = -nearWall * PHYS.WJ_X; p.vy = -(grip ? PHYS.WJ_V + 34 : PHYS.WJ_V) * (featherCharm ? 1.05 : 1);
      p.wallLock = PHYS.WJ_LOCK; p.facing = -nearWall; p.buffer = 0; p.varJump = true;
      p.sx = 0.75; p.sy = 1.25;
      for (let i = 0; i < 6; i++) addParticle(p.x + (nearWall > 0 ? p.w : 0), p.y + rand(2, 12), { vx: -nearWall * rand(20, 60), vy: rand(-30, 10), col: '#ffffff', life: 0.3, g: 50 });
      Sound.sfx('walljump');
    } else if (has('double') && p.canDouble) {
      p.vy = -PHYS.DJ_V * (featherCharm ? 1.05 : 1); p.canDouble = false; p.buffer = 0; p.varJump = true;
      p.sx = 0.8; p.sy = 1.25;
      for (let i = 0; i < 8; i++) addParticle(p.x + 5 + rand(-6, 6), p.y + p.h, { vx: rand(-40, 40), vy: rand(10, 50), col: pick(['#ffffff', '#a8dcff']), life: 0.4, g: -40 });
      Sound.sfx('djump');
    } else if (wingsOn()) {
      p.vy = -PHYS.FLAP_V; p.buffer = 0; p.varJump = true;
      p.sx = 0.85; p.sy = 1.2;
      for (let i = 0; i < 6; i++) addParticle(p.x + 5 + rand(-8, 8), p.y + p.h - 2, { vx: rand(-30, 30), vy: rand(20, 60), col: '#ffffff', life: 0.35, g: -30 });
      Sound.sfx('flap');
    }
  }

  // ---- active climber power ----
  if (IP.action && p.hurtLock <= 0) triggerClimberPower(ix, iy);

  // ---- gravity ----
  if (p.tongue && p.tongue.state === 'pull') {
    // pulled by tongue
  } else if (p.slam === 1) {
    p.slamT -= dt; p.vy = approach(p.vy, 0, 600 * dt);
    if (p.slamT <= 0) { p.slam = 2; p.vy = PHYS.SLAM_V; }
  } else if (p.slam === 2) {
    p.vy = PHYS.SLAM_V;
    if (Math.random() < 0.8) p.trail.push({ x: p.x, y: p.y, t: 0.18, f: p.facing });
  } else if (p.dashT <= 0 && p.swoopT <= 0) {
    if (!I.jump) p.varJump = false;
    let g;
    if (p.vy < 0) g = p.varJump || p.springLock > 0 ? PHYS.G_UP : PHYS.G_CUT;
    else g = PHYS.G_DOWN;
    if (Math.abs(p.vy) < PHYS.APEX_V && (p.varJump || p.springLock > 0)) g *= 0.5;
    p.vy += g * dt;
    let maxFall = I.down && !p.wallDir ? PHYS.FAST_FALL : PHYS.MAX_FALL;
    p.gliding = has('glide') && I.jump && p.vy > 0 && !p.wallDir && !p.onGround;
    if (p.gliding) {
      maxFall = PHYS.GLIDE_FALL;
      if (Math.random() < 0.22) addParticle(p.x + 5 + rand(-6, 6), p.y, { col: '#e8d0ff', life: 0.3, vy: -12, g: 0, glow: true });
    }
    if (p.wallDir && p.vy > 0) {
      maxFall = has('grip') ? PHYS.GRIP_SLIDE : PHYS.SLIDE;
      if (Math.random() < 0.3) addParticle(p.x + (p.wallDir > 0 ? p.w : 0), p.y + rand(4, 12), { col: '#e8e0d0', life: 0.3, vy: -10, g: 0 });
    }
    if (p.vy > maxFall) p.vy = approach(p.vy, maxFall, 1800 * dt);
  }

  // updraft columns lift you
  p.inDraft = level.drafts.size > 0 && inDraft(p);
  if (p.inDraft && p.slam !== 2) {
    const lift = p.gliding ? DRAFT_LIFT * 1.25 : DRAFT_LIFT;
    p.vy = Math.max(-lift, p.vy - 2000 * dt);
    p.varJump = false; p.canDouble = true;
    if (Math.random() < 0.3) addParticle(p.x + rand(0, 10), p.y + p.h, { col: '#e8f8ff', life: 0.3, vy: -80, g: 0 });
  }

  // ---- move X ----
  if (moveX(p, p.vx * dt)) {
    let popped = false;
    if (!p.onGround && p.vy > -60 && p.dashT <= 0 && p.swoopT <= 0) {
      for (let up = 1; up <= 4; up++) {
        if (!solidRect(p.x + Math.sign(p.vx), p.y - up, p.w, p.h)) { p.y -= up; p.x += Math.sign(p.vx); popped = true; break; }
      }
    }
    if (!popped) {
      if (p.dashT > 0) { p.dashT = 0; p.vx = 0; addShake(1); }
      if (p.swoopT > 0) { p.swoopT = 0; p.vx = 0; }
      if (p.rollT > 0) {
        // Quill ricochets off walls while spin-rolling!
        p.facing *= -1; p.vx = p.facing * PHYS.ROLL_V * 0.9; p.vy = Math.min(p.vy, -135);
        addShake(1.8); Sound.sfx('bounce'); burst(p.x + 5, p.y + 7, '#7a8aff', 8, 55);
      } else {
        p.vx = 0; p.remX = 0; p.slideT = 0;
      }
    }
  }

  // ---- move Y ----
  const vyBefore = p.vy;
  if (moveY(p, p.vy * dt)) {
    if (vyBefore < 0) {
      let fixed = false;
      for (let k = 1; k <= 4 && !fixed; k++) {
        for (const s of [1, -1]) {
          if (!solidRect(p.x + s * k, p.y - 1, p.w, p.h) && !solidRect(p.x + s * k, p.y, p.w, p.h)) { p.x += s * k; fixed = true; break; }
        }
      }
      if (!fixed) { if (p.vy < -150) { dust(p.x + 5, p.y, 3, '#ffffff'); } p.vy = 0; p.varJump = false; }
    } else {
      p.vy = 0;
    }
  }

  // ---- ground ----
  p.wasGround = p.onGround;
  p.ground = groundUnder(p);
  p.onGround = !!p.ground && p.vy >= 0;
  if (p.onGround && !p.wasGround) onLand(vyBefore);
  if (p.onGround && p.ground.kind === 'collapse') {
    const ty = Math.floor((p.y + p.h) / TS);
    for (const g of level.collapses) if (g.state === 'idle' && g.cells.some(([x, y]) => y === ty && x >= Math.floor(p.x / TS) && x <= Math.floor((p.x + p.w - 1) / TS))) triggerCollapse(g);
  }

  // safe ground for spike / pit recovery
  if (p.onGround && (p.ground.kind === 'solid' || p.ground.kind === 'ice' || p.ground.kind === 'conveyor') && !hazardAt(p.x - 10, p.y - 4, p.w + 20, p.h + 8)) {
    const by = p.y + p.h;
    const supported = isSolidT(tileAt(Math.floor(p.x / TS), by / TS)) && isSolidT(tileAt(Math.floor((p.x + p.w - 1) / TS), by / TS));
    if (supported && by % TS === 0) p.safe = { x: p.x, y: p.y };
  }

  // ---- animation & juice ----
  p.sx = approach(p.sx, 1, dt * 3.8); p.sy = approach(p.sy, 1, dt * 3.8);
  p.anim += dt * (p.onGround ? Math.max(4, Math.abs(p.vx) / 9) : 6);
  p.blinkT -= dt; if (p.blinkT < -0.12) p.blinkT = rand(1.8, 4.2);
  if (p.onGround && Math.abs(p.vx) > 70) {
    p.dustT -= dt;
    if (p.dustT <= 0) { p.dustT = 0.13; dust(p.x + 5 - p.facing * 4, p.y + p.h, 1); }
    p.stepT -= dt;
    if (p.stepT <= 0) {
      p.stepT = 0.24;
      const surf = onIce ? 'ice' : (level.theme === 'sawmill' ? 'wood' : (level.theme === 'cave' || level.theme === 'crystal' || level.theme === 'storm') ? 'stone' : 'grass');
      Sound.sfx('step', surf);
    }
  }
  if (p.onGround && Math.abs(p.vx) < 5 && !Input.held.down) p.idleT += dt; else p.idleT = 0;
  for (let i = p.trail.length - 1; i >= 0; i--) { p.trail[i].t -= dt; if (p.trail[i].t <= 0) p.trail.splice(i, 1); }

  // ---- hazards ----
  const hz = hazardAt(p.x + 1, p.y + 2, p.w - 2, p.h - 2);
  if (hz) { hazardHit(hz); return; }
  if (p.y > level.h * TS + 24) { hazardHit('pit'); return; }
}

function onLand(vy) {
  const p = player;
  if (p.slam === 2) {
    p.slam = 0;
    addShake(5.5); Sound.sfx('slam'); fx.hitstop = 0.05;
    burst(p.x + 5, p.y + p.h, '#e8e0d0', 18, 110);
    spawnShockwaves(p.x + 5, p.y + p.h);
    for (const e of enemies) {
      if (e.alive && !e.isBoss && e.type !== 'boss' && Math.abs(e.x + e.w / 2 - (p.x + 5)) < 48 && Math.abs(e.y + e.h - (p.y + p.h)) < 22) killEnemy(e, 'slam');
    }
    for (const c of level.crumbles) if (c.state === 'idle' && Math.abs(c.x + 8 - (p.x + 5)) < 28 && Math.abs(c.y - (p.y + p.h)) < 4) { c.state = 'shake'; c.t = 0.04; }
    p.sx = 1.5; p.sy = 0.58;
    return;
  }
  if (titanOn() && vy > 130) {
    addShake(3.5); Sound.sfx('slam');
    burst(p.x + 5, p.y + p.h, '#ffd84a', 12, 85);
    for (const e of enemies) if (e.alive && !e.isBoss && e.type !== 'boss' && Math.abs(e.x - p.x) < 42 && Math.abs(e.y - p.y) < 20) killEnemy(e, 'slam');
  }
  const k = clamp(vy / PHYS.MAX_FALL, 0, 1.2);
  p.sx = 1 + 0.35 * k; p.sy = 1 - 0.3 * k;
  if (vy > 120) { dust(p.x + 5, p.y + p.h, 4 + Math.floor(k * 4)); Sound.sfx('land'); }
}

function inDraft(p) {
  const L = level;
  const tx0 = Math.floor((p.x + 2) / TS), tx1 = Math.floor((p.x + p.w - 3) / TS), ty0 = Math.floor(p.y / TS), ty1 = Math.floor((p.y + p.h - 1) / TS);
  for (let ty = ty0; ty <= ty1; ty++) for (let tx = tx0; tx <= tx1; tx++) if (L.drafts.has(ty * L.w + tx)) return true;
  return false;
}

function hazardBounce() {
  const p = player;
  p.vy = -305; p.varJump = false; p.onGround = false; p.y -= 2;
  p.sx = 0.75; p.sy = 1.3; Sound.sfx('bounce');
  burst(p.x + 5, p.y + p.h, '#ffffff', 8, 50);
}

function hazardHit(kind) {
  const p = player;
  if (p.dead || p.poof > 0) return;
  if (kind !== 'pit' && (starOn() || titanOn() || p.swoopT > 0)) { hazardBounce(); return; }
  if (kind !== 'pit' && p.shield) { popShield(); hazardBounce(); return; }
  if (kind !== 'pit' && p.invuln > 0.3) { hazardBounce(); return; }
  stats.hits++;
  p.combo = 0;
  if (!Save.data.settings.assist) p.hearts--;
  Sound.sfx('hurt'); addShake(3); fx.hitstop = 0.06;
  burst(p.x + 5, p.y + 7, kind === 'lava' ? '#ff7a1a' : '#ffffff', 14, 70);
  if (p.hearts <= 0 || (Save.data.settings.peril && !Save.data.settings.assist)) { killPlayer(kind); return; }
  p.poof = 0.38; p.poofTarget = p.safe || { x: level.spawn.x, y: level.spawn.y };
  p.vx = p.vy = 0; p.tongue = null;
  floatText(p.x + 5, p.y - 4, '-1 ♥', '#ff4d6d');
}

function hurtPlayer(fromX, dmg = 1, cause = 'hit') {
  const p = player;
  if (p.dead || p.poof > 0 || p.invuln > 0 || starOn() || titanOn() || p.swoopT > 0) return;
  if (p.shield) { popShield(fromX); return; }
  stats.hits++;
  p.combo = 0;
  if (!Save.data.settings.assist) p.hearts -= dmg;
  Sound.sfx('hurt'); addShake(3); fx.hitstop = 0.07;
  burst(p.x + 5, p.y + 7, '#ff4d6d', 10, 60);
  if (p.hearts <= 0 || (Save.data.settings.peril && !Save.data.settings.assist)) { killPlayer(cause); return; }
  const dir = p.x + 5 < fromX ? -1 : 1;
  p.vx = dir * 150; p.vy = -210; p.invuln = 1.3; p.hurtLock = 0.28;
  p.dashT = 0; p.slam = 0; p.varJump = false; p.rollT = 0; p.tongue = null;
  floatText(p.x + 5, p.y - 4, '-1 ♥', '#ff4d6d');
}

function killPlayer(cause) {
  const p = player;
  if (p.dead) return;
  rememberFall(cause);
  p.dead = true; p.deadT = 0.79; p.hearts = 0; p.tongue = null;
  if (p.power) endPower(true);
  p.shield = false;
  stats.deaths++; level.deaths++;
  Save.data.totalDeaths++;
  Sound.sfx('death'); addShake(5); fx.hitstop = 0.12;
  const col = cause === 'lava' ? '#ff7a1a' : p.char.pal.A;
  burst(p.x + 5, p.y + 7, col, 24, 110);
  burst(p.x + 5, p.y + 7, '#ffffff', 12, 80);
}

function bouncePlayer(strong) {
  const p = player;
  p.vy = strong ? -345 : -250;
  p.varJump = strong; p.canDouble = true; p.canDash = true; p.slam = 0; p.rollT = 0;
  p.sx = 0.75; p.sy = 1.3;
}

// ---------------------------------------------------------------------
function playerSprite() {
  const p = player;
  const F = ART.chars[p.char.id];
  let s, flip = p.facing < 0;
  if (p.rollT > 0) s = F.ball[((Math.floor(p.anim * 3 * (p.facing < 0 ? -1 : 1)) % 4) + 4) % 4], flip = false;
  else if (p.slam || p.slideT > 0) s = F.crouch;
  else if (!p.onGround) {
    if (p.wallDir) { s = F.fall; flip = p.wallDir > 0; }
    else s = p.vy < 0 ? F.jump : F.fall;
  } else if (Math.abs(p.vx) > 10) s = F.run[Math.floor(p.anim) % 4];
  else if (Input.held.down && p.onGround) s = F.crouch;
  else s = p.blinkT < 0 ? F.blink : F.idle[Math.floor(p.anim * 0.4) % 2];
  return { s, flip };
}

function drawPlayerShadow() {
  const p = player;
  if (p.dead || p.poof > 0) return;
  const cx = p.x + p.w / 2, gy = groundYAt(cx, p.y + p.h - 2);
  const d = gy - (p.y + p.h);
  if (d > 90 || d < 0) return;
  const k = 1 - d / 90, w = Math.round((4 + 5 * k) * (titanOn() ? 1.4 : 1));
  ctx.globalAlpha = 0.28 * k; ctx.fillStyle = '#0a0612';
  ctx.fillRect(Math.round(cx - w), gy - 1, w * 2, 2); ctx.fillRect(Math.round(cx - w + 2), gy - 2, w * 2 - 4, 1);
  ctx.globalAlpha = 1;
}

function updateScarf(dt) {
  const p = player;
  if (!p.char.scarf) return;
  const ax = p.x + p.w / 2 - p.facing * 3, ay = p.y + 6 + (p.onGround && Math.abs(p.vx) > 10 ? (Math.floor(p.anim) % 2 ? -1 : 0) : 0);
  if (!p.scarf) { p.scarf = []; for (let i = 0; i < 5; i++) p.scarf.push({ x: ax - p.facing * i * 2, y: ay }); }
  const S = p.scarf, t = level.time;
  const wind = level.weather && level.weather.gust && level.weather.gust.active ? level.weather.gust.dir : 0;
  S[0].x = ax; S[0].y = ay;
  for (let i = 1; i < S.length; i++) {
    const a = S[i - 1], q = S[i];
    const ox = -p.facing * 2.2 - p.vx * 0.007 + wind * 1.5;
    const oy = 0.45 + Math.sin(t * 11 - i * 0.9) * 0.55 - p.vy * 0.006 - (p.inDraft ? 1.5 : 0);
    q.x += (a.x + ox - q.x) * 0.5; q.y += (a.y + oy - q.y) * 0.5;
    const dx = q.x - a.x, dy = q.y - a.y, d = Math.hypot(dx, dy) || 1;
    q.x = a.x + (dx / d) * 2.2; q.y = a.y + (dy / d) * 2.2;
  }
}
function drawScarf() {
  const p = player, S = p.scarf, col = p.char.scarf;
  if (!S || !col || p.rollT > 0) return;
  const dark = shade(col, -0.35);
  for (let i = S.length - 1; i >= 1; i--) {
    const q = S[i];
    ctx.fillStyle = '#1a1428'; ctx.fillRect(Math.round(q.x) - 1, Math.round(q.y) - 1, i < S.length - 1 ? 3 : 2, 3);
  }
  for (let i = S.length - 1; i >= 1; i--) {
    const q = S[i];
    ctx.fillStyle = i % 2 ? col : dark; ctx.fillRect(Math.round(q.x), Math.round(q.y), i < S.length - 1 ? 2 : 1, 2);
  }
}

function drawPlayer() {
  const p = player;
  if (p.dead) return;
  // Frog tongue grapple beam
  if (p.tongue) {
    const Tng = p.tongue;
    ctx.strokeStyle = '#c9507a'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(Math.round(Tng.ox), Math.round(Tng.oy)); ctx.lineTo(Math.round(Tng.tx), Math.round(Tng.ty)); ctx.stroke();
    ctx.strokeStyle = '#ff8fae'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(Math.round(Tng.ox), Math.round(Tng.oy)); ctx.lineTo(Math.round(Tng.tx), Math.round(Tng.ty)); ctx.stroke();
    ctx.fillStyle = '#ff8fae'; ctx.fillRect(Math.round(Tng.tx) - 2, Math.round(Tng.ty) - 2, 4, 4);
    ctx.fillStyle = '#ffffff'; ctx.fillRect(Math.round(Tng.tx) - 1, Math.round(Tng.ty) - 1, 2, 1);
  }
  // Pip gale gust ring
  if (p.gustT > 0) {
    const k = 1 - p.gustT / 0.25;
    ctx.strokeStyle = `rgba(190,240,255,${1 - k})`; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(p.x + 5, p.y + 7, 10 + k * 28, 0, Math.PI * 2); ctx.stroke();
  }
  const { s, flip } = playerSprite();
  for (const t of p.trail) {
    ctx.globalAlpha = (t.t / 0.28) * 0.52;
    ctx.drawImage(silhouetteCached(s, t.f < 0, t.col || p.char.pal.h), Math.round(t.x) - 4, Math.round(t.y) - 4);
  }
  ctx.globalAlpha = 1;
  if (p.invuln > 0 && !starOn() && !titanOn() && p.swoopT <= 0 && Math.floor(p.invuln * 14) % 2 === 0 && p.poof <= 0) ctx.globalAlpha = .68;
  drawPlayerPowerFx(true);
  if (p.poof <= 0) drawScarf();
  let img = p.poof > 0 ? whiteOf(s, flip) : (flip ? s.f : s.c);
  if (starOn() && Math.floor(level.time * 16) % 3 === 0) img = silhouetteCached(s, flip, pick(['#fff6b0', '#ffd84a', '#ffb0e0']));
  else if (p.superT > 0 && Math.floor(level.time * 16) % 2 === 0) img = silhouetteCached(s, flip, p.char.accent || '#ffd84a');
  const cx = Math.round(p.x + p.w / 2), by = Math.round(p.y + p.h);
  const scale = titanOn() ? 1.45 : 1;
  if (p.rollT > 0) {
    const rw = Math.round(img.width * scale), rh = Math.round(img.height * scale);
    ctx.drawImage(img, Math.round(cx - rw / 2), Math.round(by - rh + 1), rw, rh);
  } else if (scale === 1 && Math.abs(p.sx - 1) < 0.02 && Math.abs(p.sy - 1) < 0.02) {
    ctx.drawImage(img, cx - 9, by - 18);
  } else {
    const w = img.width * p.sx * scale, h = img.height * p.sy * scale;
    ctx.drawImage(img, Math.round(cx - w / 2), Math.round(by - h + 1 * p.sy * scale), Math.round(w), Math.round(h));
  }
  // Equipped Cosmetic Hat!
  if (Save.data.hat && ART.hats && ART.hats[Save.data.hat] && p.rollT <= 0 && p.poof <= 0) {
    const hat = ART.hats[Save.data.hat];
    const hx = cx - Math.round(hat.w / 2), hy = by - Math.round(18 * scale) - (Save.data.hat === 'shades' ? -5 : 4);
    ctx.drawImage(flip ? hat.f : hat.c, hx, hy);
  }
  if (p.gliding && p.rollT <= 0) {
    const f = Math.floor(level.time * 24) % 2;
    ctx.fillStyle = '#e8d0ff'; ctx.fillRect(cx - 7 + f * 2, by - 21, 6 - f * 2, 1); ctx.fillRect(cx + 1 - f, by - 21, 6 - f * 2, 1);
  }
  ctx.globalAlpha = 1;
  drawPlayerPowerFx(false);
}

const _silCache = new Map();
let _silId = 0;
function silhouetteCached(s, flip, col) {
  if (!s.c.__sid) s.c.__sid = ++_silId;
  const key = s.c.__sid + col;
  let e = _silCache.get(key);
  if (!e) { const a = silhouette(s.c, col); e = { a, f: flipCanvas(a) }; _silCache.set(key, e); }
  return flip ? e.f : e.a;
}
