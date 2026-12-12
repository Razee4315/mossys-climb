// =====================================================================
//  ENEMIES — 20 foes + 4 unique multi-phase Bosses
//  (King Bramblehorn, Ignis Rex, Glacia the Frost Owl, Stormbeak Emperor)
// =====================================================================
let enemies = [];

function makeEnemy(type, tx, ty, extra = {}) {
  const roll = (lo,hi) => lerp(lo,hi,level.encounterRandom());
  const px = tx * TS, py = ty * TS;
  const b = { type, alive: true, dying: false, remX: 0, remY: 0, vx: 0, vy: 0, dir: -1, t: roll(0, 1), anim: roll(0, 2), stompable: true, harmful: true, flash: 0, dropIn: 0, isBoss: false, ...extra };
  switch (type) {
    case 'beetle':    return { ...b, x: px + 2, y: py + 7, w: 12, h: 9, speed: 30 };
    case 'spiny':     return { ...b, x: px + 2, y: py + 7, w: 12, h: 9, speed: 22, stompable: false };
    case 'bat':       return { ...b, x: px + 2, y: py + 1, w: 12, h: 8, state: 'hang', hx: px + 2, hy: py + 1 };
    case 'plant':     return { ...b, x: px + 2, y: py + 4, w: 12, h: 12, state: 'idle', t: 1.2 + roll(0, 0.8) };
    case 'wasp':      return { ...b, x: px + 2, y: py + 4, w: 12, h: 8, ox: px + 2, oy: py + 4, axis: 'x', range: 44 };
    case 'waspV':     return { ...b, x: px + 2, y: py + 4, w: 12, h: 8, ox: px + 2, oy: py + 4, axis: 'y', range: 36 };
    case 'slime':     return { ...b, x: px + 2, y: py + 8, w: 12, h: 8, t: 0.8 + roll(0, 0.8) };
    case 'mimic':     return { ...b, x: px + 2, y: py + 6, w: 12, h: 10, state: 'hidden', harmful: false, stompable: false };
    case 'boar':      return { ...b, x: px + 1, y: py + 5, w: 14, h: 11, speed: 24, state: 'walk' };
    case 'bomb':      return { ...b, x: px + 2, y: py + 6, w: 11, h: 10, speed: 22, state: 'walk' };
    case 'ghost':     return { ...b, x: px + 1, y: py + 2, w: 12, h: 12, stompable: false, shy: false, alpha: 0.9, hx: px + 1, hy: py + 2 };
    case 'leaper':    return { ...b, x: px + 2, y: py + 4, w: 10, h: 10, stompable: false, hy: py + 4, state: 'wait', t: roll(0.6, 2.2) };
    case 'cloudy':    return { ...b, x: px - 2, y: py + 2, w: 18, h: 10, hx: px - 2, hy: py + 2, state: 'drift', t: roll(1.5, 2.5) };
    case 'penguin':   return { ...b, x: px + 2, y: py + 4, w: 12, h: 12, speed: 18, state: 'walk', t: 0 };
    // New v2.0.0 enemies
    case 'shielder':  return { ...b, x: px + 1, y: py + 6, w: 14, h: 10, speed: 24, shielded: true };
    case 'frostwisp': return { ...b, x: px + 2, y: py + 2, w: 12, h: 12, ox: px + 2, oy: py + 2, t: roll(1.0, 2.0) };
    case 'hopper':    return { ...b, x: px + 1, y: py + 6, w: 14, h: 10, t: roll(0.5, 1.4), springy: true };
    case 'thorner':   return { ...b, x: px + 1, y: py + 6, w: 14, h: 10, state: 'idle', t: roll(1.4, 2.2) };
    case 'magmaroll': return { ...b, x: px + 2, y: py + 7, w: 12, h: 9, speed: 26, state: 'walk', t: 0 };
    // 4 Multi-Phase Bosses
    case 'bramble':   return { ...b, x: px, y: py - 4, w: 30, h: 18, hp: 4, maxHp: 4, isBoss: true, bossName: 'KING BRAMBLEHORN', state: 'sleep', awake: false, phase: 1, stompable: false, hx: px, hy: py - 4, actN: 0 };
    case 'ignis':     return { ...b, x: px, y: py - 4, w: 30, h: 18, hp: 4, maxHp: 4, isBoss: true, bossName: 'IGNIS REX', state: 'sleep', awake: false, phase: 1, stompable: false, hx: px, hy: py - 4, actN: 0 };
    case 'glacia':    return { ...b, x: px, y: py, w: 28, h: 22, hp: 5, maxHp: 5, isBoss: true, bossName: 'GLACIA, FROST MONARCH', state: 'sleep', awake: false, phase: 1, stompable: false, hx: px, hy: py, dives: 0 };
    case 'boss':      return { ...b, x: px, y: py, w: 26, h: 22, hp: 5, maxHp: 5, isBoss: true, bossName: 'STORMBEAK EMPEROR', state: 'sleep', awake: false, phase: 1, stompable: false, dives: 0, hx: px, hy: py };
  }
  throw new Error('unknown enemy ' + type);
}

function spawnEnemies() {
  enemies = [];
  for (const s of level.enemySpawns) {
    if (s.type === 'mimic' && level.gems.some((g) => g.id === s.gemId && g.got)) continue;
    enemies.push(makeEnemy(s.type, s.tx, s.ty, { gemId: s.gemId }));
  }
}

function standable(x, y) {
  const t = tileAt(Math.floor(x / TS), Math.floor(y / TS));
  if (isSolidT(t)) return true;
  if (t === T.ONEWAY && y % TS === 0) return true;
  for (const c of level.crumbles) if (c.state !== 'gone' && rectHit(x, y, 1, 1, c.x, c.y, c.w, c.h)) return true;
  return false;
}

function killEnemy(e, how) {
  if (!e.alive || e.isBoss || e.type === 'boss') return;
  e.alive = false; e.dying = true; e.vy = -175; e.vx = how === 'slam' ? rand(-60, 60) : rand(-35, 35);
  level.kills++; stats.kills++;
  const col = {
    beetle: '#e8434f', spiny: '#a8693f', bat: '#8a64e0', plant: '#ff5a7a', wasp: '#ffd84a', waspV: '#ffd84a',
    slime: '#3ad1b5', boar: '#c08a6a', bomb: '#3c3c62', ghost: '#f2eeff', leaper: '#ff7a1a', cloudy: '#c8d0ea',
    penguin: '#2c3450', shielder: '#6a88d8', frostwisp: '#8ce0ff', hopper: '#ff5a9a', thorner: '#4cc95a', magmaroll: '#ff6a1a',
  }[e.type] || '#ffffff';
  burst(e.x + e.w / 2, e.y + e.h / 2, col, 12, 85);
  burst(e.x + e.w / 2, e.y + e.h / 2, '#ffffff', 5, 55);
  if (e.type === 'frostwisp') Sound.sfx('iceShatter');
  else if (how !== 'lava' && how !== 'crush') Sound.sfx('stomp');
  if (how === 'star' || how === 'roll' || how === 'fire' || how === 'swoop' || how === 'zap') {
    Sound.sfx('kapow');
    floatText(e.x + e.w / 2, e.y - 4, pick(['POW!', 'BAM!', 'WHAM!', 'BONK!', 'ZAP!']), '#ffd84a');
  }
  // Ember Flame Dash resets on KO!
  if (how === 'dash' && (player.char.ability === 'dash' || player.char.ability === 'all')) {
    player.canDash = true; player.dashCd = 0; player.abilCd = 0;
    floatText(player.x + 5, player.y - 10, 'DASH RESET!', '#ff9a3a');
  }
  if (how !== 'lava' && how !== 'crush' && how !== 'saw') {
    if (typeof addSuper === 'function') addSuper(10);
    Save.addWallet(1); stats.walletEarned++;
  }
}

function stompCombo(e) {
  const p = player;
  if (typeof addCombo === 'function') addCombo(1);
  else p.combo = (p.combo || 0) + 1;
  if (p.combo >= 2) {
    const words = ['', '', 'DOUBLE!', 'TRIPLE!', 'SUPER!', 'AMAZING!', 'STYLISH!', 'LEGENDARY!'];
    floatText(e.x + e.w / 2, e.y - 9, words[Math.min(p.combo, 7)] || 'GODLIKE!', ['#7aff9a', '#4ae0ff', '#ffd84a', '#ff7aa8'][p.combo % 4]);
    Sound.sfx('combo', p.combo);
    if (typeof Save.addWallet === 'function') {
      const mul = typeof Save.hasCharm === 'function' && Save.hasCharm('crown') ? 2 : 1;
      const bonus = Math.min(p.combo, 5) * mul;
      Save.addWallet(bonus); stats.walletEarned += bonus;
    }
  }
}

function walk(e, dt) {
  e.vy = Math.min(e.vy + 900 * dt, 300);
  if (moveY(e, e.vy * dt)) e.vy = 0;
  const g = groundUnder(e);
  if (g) {
    const ahead = e.dir > 0 ? e.x + e.w : e.x - 1;
    if (!standable(ahead, e.y + e.h) || hazardAt(ahead - (e.dir > 0 ? 0 : 1), e.y, 2, e.h + 2)) e.dir *= -1;
    if (g.kind === 'platform') { e.x += g.plat.dx; e.y += g.plat.dy; }
  }
  if (moveX(e, e.dir * e.speed * dt)) e.dir *= -1;
}

function updateEnemies(dt) {
  const px = player.x + player.w / 2, py = player.y + player.h / 2;
  for (let i = enemies.length - 1; i >= 0; i--) {
    const e = enemies[i];
    e.anim += dt; e.flash = Math.max(0, e.flash - dt);
    if (e.dying) {
      e.vy += 700 * dt; e.x += e.vx * dt; e.y += e.vy * dt;
      if (e.y > cam.y + VH + 60) enemies.splice(i, 1);
      continue;
    }
    if (!e.alive) continue;
    // Hold patrols at their posts until the player approaches.
    if (!e.isBoss && level.arena && e.x < level.arena.x) continue;
    if (!e.awake && !e.isBoss && !e.ambush) {
      if (Math.abs(e.x-px) > 205 || Math.abs(e.y-py)>155) continue;
      e.awake = true;
    }
    if (e.dropIn > 0) { e.dropIn -= dt; if (e.dropIn <= 0) burst(e.x + 6, e.y, '#ffffff', 6, 40); continue; }
    const ex = e.x + e.w / 2, ey = e.y + e.h / 2;
    switch (e.type) {
      case 'beetle': case 'spiny': case 'shielder': walk(e, dt); break;
      case 'bat': updateBat(e, dt, px, py, ex, ey); break;
      case 'plant':
        e.dir = px < ex ? -1 : 1;
        if (Math.abs(px - ex) < 175 && Math.abs(py - ey) < 68 && !player.dead) {
          e.t -= dt;
          e.state = e.t < 0.45 ? 'open' : 'idle';
          if (e.t <= 0) {
            e.t = 2.2; e.state = 'idle';
            level.projectiles.push({ kind: 'seed', x: ex + e.dir * 6 - 2, y: e.y + 4, w: 5, h: 5, vx: e.dir * 115, vy: 0, g: 0, life: 3 });
            Sound.sfx('spit');
          }
        } else { e.t = Math.max(e.t, 0.8); e.state = 'idle'; }
        break;
      case 'wasp': case 'waspV': {
        e.t += dt;
        const s = Math.sin(e.t * 1.6);
        if (e.axis === 'x') { e.x = Math.round(e.ox + s * e.range); e.dir = Math.cos(e.t * 1.6) >= 0 ? 1 : -1; e.y = Math.round(e.oy + Math.sin(e.t * 5) * 2); }
        else { e.y = Math.round(e.oy + s * e.range); e.dir = px < ex ? -1 : 1; }
        break;
      }
      case 'slime': {
        e.vy = Math.min(e.vy + 900 * dt, 300);
        if (moveX(e, e.vx * dt)) e.vx = -e.vx * 0.5;
        if (moveY(e, e.vy * dt)) { if (e.vy > 0) e.vx = 0; e.vy = 0; }
        e.onGround = !!groundUnder(e);
        if (e.onGround) {
          e.t -= dt;
          if (e.t <= 0 && Math.abs(px - ex) < 150 && Math.abs(py - ey) < 80) {
            e.dir = px < ex ? -1 : 1;
            e.vy = -230; e.vx = e.dir * 62; e.t = 1.3; Sound.sfx('bounce');
            if (!standable(ex + e.dir * 30, e.y + e.h) && !standable(ex + e.dir * 46, e.y + e.h)) e.vx = 0;
          }
        }
        break;
      }
      case 'mimic': updateMimic(e, dt, px, py, ex, ey); break;
      case 'boar': updateBoar(e, dt, px, py, ex, ey); break;
      case 'bomb': updateBomb(e, dt); break;
      case 'ghost': updateGhost(e, dt, px, py, ex, ey); break;
      case 'leaper': updateLeaper(e, dt); break;
      case 'cloudy': updateCloudy(e, dt, px, py, ex, ey); break;
      case 'penguin': updatePenguin(e, dt, px, py, ex, ey); break;
      // New enemies
      case 'frostwisp': updateFrostwisp(e, dt, px, py, ex, ey); break;
      case 'hopper': updateHopper(e, dt); break;
      case 'thorner': updateThorner(e, dt, px, py, ex, ey); break;
      case 'magmaroll': updateMagmaroll(e, dt, px, py, ex, ey); break;
      // 4 Bosses
      case 'bramble': updateBrambleBoss(e, dt, px, py); break;
      case 'ignis':   updateIgnisBoss(e, dt, px, py); break;
      case 'glacia':  updateGlaciaBoss(e, dt, px, py); break;
      case 'boss':    updateBoss(e, dt, px, py); break;
    }
    if (e.y > level.h * TS + 32 && e.type !== 'leaper' && !e.isBoss) { e.alive = false; enemies.splice(i, 1); }
  }
  updateProjectiles(dt);
}

// ---- New Enemy Behaviors ----
function updateFrostwisp(e, dt, px, py, ex, ey) {
  e.x = e.ox + Math.sin(e.anim * 1.4) * 22;
  e.y = e.oy + Math.sin(e.anim * 2.8) * 10;
  e.dir = px < ex ? -1 : 1;
  if (Math.random() < 0.2 && onScreen(ex, ey, 16)) addParticle(ex + rand(-4, 4), ey + rand(-4, 4), { col: '#b8f0ff', vy: 12, life: 0.35, g: 0 });
  if (!player.dead && Math.hypot(px - ex, py - ey) < 175) {
    e.t -= dt;
    if (e.t <= 0) {
      e.t = 2.4;
      const a = Math.atan2(py - ey, px - ex);
      level.projectiles.push({ kind: 'iceShard', x: ex - 4, y: ey - 3, w: 8, h: 6, vx: Math.cos(a) * 102, vy: Math.sin(a) * 102, g: 0, life: 3.2 });
      Sound.sfx('spit');
    }
  }
}

function updateHopper(e, dt) {
  e.vy = Math.min(e.vy + 820 * dt, 280);
  if (moveY(e, e.vy * dt)) e.vy = 0;
  if (groundUnder(e)) {
    e.t -= dt;
    if (e.t <= 0) { e.vy = -190; e.t = 1.25; }
  }
}

function updateThorner(e, dt, px, py, ex, ey) {
  if (!player.dead && Math.hypot(px - ex, py - ey) < 185) {
    e.t -= dt;
    e.state = e.t < 0.45 ? 'open' : 'idle';
    if (e.t <= 0) {
      e.t = 2.4; e.state = 'idle';
      Sound.sfx('spit');
      for (const [vx, vy] of [[-95, -25], [95, -25], [-55, -110], [55, -110]]) {
        level.projectiles.push({ kind: 'seed', x: ex - 2, y: ey - 2, w: 5, h: 5, vx, vy, g: 130, life: 2.2 });
      }
    }
  } else { e.state = 'idle'; e.t = Math.max(e.t, 0.7); }
}

function updateMagmaroll(e, dt, px, py, ex, ey) {
  if (e.state === 'walk') {
    walk(e, dt);
    if (!player.dead && Math.abs(px - ex) < 140 && Math.abs(py - ey) < 24) {
      e.state = 'roll'; e.dir = px < ex ? -1 : 1; e.t = 2.1; e.stompable = false; Sound.sfx('fireOrb');
    }
  } else {
    e.t -= dt;
    e.vy = Math.min(e.vy + 900 * dt, 300);
    if (moveY(e, e.vy * dt)) e.vy = 0;
    const g = groundUnder(e);
    const ahead = e.dir > 0 ? e.x + e.w : e.x - 1;
    if (g && !standable(ahead + e.dir * 2, e.y + e.h)) e.dir *= -1;
    if (moveX(e, e.dir * 128 * dt)) { e.dir *= -1; Sound.sfx('bounce'); }
    if (Math.random() < 0.5) addParticle(ex, ey, { col: pick(['#ff7a1a', '#ffd84a']), vy: rand(-35, -5), life: 0.28, g: 0 });
    if (e.t <= 0) { e.state = 'walk'; e.stompable = true; }
  }
}

function updateBat(e, dt, px, py, ex, ey) {
  if (e.state === 'hang') {
    if (!player.dead && Math.abs(px - ex) < 78 && py > e.y && py - e.y < 140) { e.state = 'wake'; e.t = 0.4; Sound.sfx('squeak'); }
    return;
  }
  if (e.state === 'wake') { e.t -= dt; if (e.t <= 0) { e.state = 'chase'; e.t = 0; } return; }
  if (e.state === 'chase') {
    e.t += dt;
    const dx = px - ex, dy = py - ey, d = Math.hypot(dx, dy) || 1;
    e.vx = approach(e.vx, (dx / d) * 62, 140 * dt);
    e.vy = approach(e.vy, (dy / d) * 62 + Math.sin(e.t * 7) * 30, 160 * dt);
    e.dir = dx < 0 ? -1 : 1;
    if (e.t > 6 || Math.hypot(ex - e.hx, ey - e.hy) > 230 || player.dead) e.state = 'return';
  } else if (e.state === 'return') {
    const dx = e.hx - e.x, dy = e.hy - e.y, d = Math.hypot(dx, dy) || 1;
    e.vx = (dx / d) * 55; e.vy = (dy / d) * 55;
    if (d < 3) { e.x = e.hx; e.y = e.hy; e.vx = e.vy = 0; e.state = 'hang'; return; }
  }
  if (moveX(e, e.vx * dt)) e.vx = -e.vx;
  if (moveY(e, e.vy * dt, false)) e.vy = -e.vy * 0.5;
}

function updateMimic(e, dt, px, py, ex, ey) {
  if (e.state === 'hidden') {
    if (!player.dead && Math.hypot(px - ex, py - ey) < 60) {
      e.state = 'alert'; e.t = 0.45; e.vy = -170; Sound.sfx('nope');
      floatText(ex, e.y - 8, '!', '#ff3a5a');
    }
    return;
  }
  e.vy = Math.min(e.vy + 900 * dt, 300);
  if (moveY(e, e.vy * dt)) e.vy = 0;
  const g = groundUnder(e);
  if (e.state === 'alert') { e.t -= dt; if (e.t <= 0 && g) e.state = 'flee'; return; }
  e.dir = px < ex ? 1 : -1;
  const ahead = e.dir > 0 ? e.x + e.w : e.x - 1;
  let speed = 74;
  if (g && (!standable(ahead, e.y + e.h) || solidRect(e.x + e.dir * 3, e.y, e.w, e.h))) {
    if (level.encounterRandom() < 0.06) e.vy = -240; else speed = 0;
  }
  if (g && level.encounterRandom() < 0.012) e.vy = -200;
  moveX(e, e.dir * speed * dt);
}

function updateBoar(e, dt, px, py, ex, ey) {
  e.t += dt;
  if (e.state === 'walk') {
    walk(e, dt);
    const ahead = (px - ex) * e.dir > 0;
    if (!player.dead && ahead && Math.abs(px - ex) < 150 && Math.abs(py - ey) < 22) {
      e.state = 'alert'; e.t = 0; Sound.sfx('snort'); floatText(ex, e.y - 6, '!', '#ff3a5a');
    }
  } else if (e.state === 'alert') {
    e.vy = Math.min(e.vy + 900 * dt, 300); if (moveY(e, e.vy * dt)) e.vy = 0;
    if (Math.random() < 0.4) addParticle(e.x + e.w / 2 - e.dir * 6, e.y + e.h, { vx: -e.dir * rand(20, 60), vy: rand(-30, -5), col: '#d8c8a8', life: 0.35 });
    if (e.t > 0.55) { e.state = 'charge'; e.t = 0; }
  } else if (e.state === 'charge') {
    e.vy = Math.min(e.vy + 900 * dt, 300); if (moveY(e, e.vy * dt)) e.vy = 0;
    const g = groundUnder(e);
    const ahead = e.dir > 0 ? e.x + e.w : e.x - 1;
    const edge = g && !standable(ahead + e.dir * 2, e.y + e.h);
    if (Math.random() < 0.6) addParticle(e.x + e.w / 2 - e.dir * 7, e.y + e.h, { vx: -e.dir * rand(30, 80), vy: rand(-40, -10), col: '#d8c8a8', life: 0.3 });
    if (edge) { e.state = 'skid'; e.t = 0; e.vx = e.dir * 60; }
    else if (moveX(e, e.dir * 150 * dt)) { e.state = 'dizzy'; e.t = 0; addShake(3); Sound.sfx('slam'); burst(ahead, e.y + 5, '#ffffff', 10, 60); }
  } else if (e.state === 'skid') {
    e.vx = approach(e.vx, 0, 300 * dt);
    const ahead = e.dir > 0 ? e.x + e.w : e.x - 1;
    if (standable(ahead + e.dir, e.y + e.h)) moveX(e, e.vx * dt); else e.vx = 0;
    if (Math.random() < 0.8) addParticle(e.x + e.w / 2 + e.dir * 6, e.y + e.h, { vx: rand(-20, 20), vy: rand(-30, -5), col: '#d8c8a8', life: 0.3 });
    if (e.vx === 0) { e.state = 'dizzy'; e.t = 0.6; }
  } else if (e.state === 'dizzy') {
    if (e.t > 1.3) { e.state = 'walk'; e.t = 0; e.dir *= -1; }
  }
}

function updateBomb(e, dt) {
  if (e.state === 'walk') { walk(e, dt); return; }
  e.t -= dt;
  e.vy = Math.min(e.vy + 900 * dt, 300);
  if (moveY(e, e.vy * dt)) e.vy = 0;
  if (e.vx) { if (moveX(e, e.vx * dt)) { e.vx = 0; Sound.sfx('land'); addShake(1); } e.vx = approach(e.vx, 0, 40 * dt); }
  if (Math.random() < 0.6) addParticle(e.x + 9, e.y - 2, { col: pick(['#ffd84a', '#ff7a1a', '#ffffff']), vy: rand(-40, -10), vx: rand(-15, 15), life: 0.3, g: 60, glow: true });
  const rate = e.t < 0.6 ? 16 : 8;
  if (Math.floor(e.t * rate) !== Math.floor((e.t + dt) * rate)) Sound.sfx('fuse');
  if (e.t <= 0) {
    e.alive = false; enemies.splice(enemies.indexOf(e), 1);
    level.kills++; stats.kills++;
    explode(e.x + e.w / 2, e.y + e.h / 2, 36);
  }
}

function updateGhost(e, dt, px, py, ex, ey) {
  const facingIt = Math.sign(ex - px) === player.facing || Math.abs(ex - px) < 4;
  e.shy = facingIt && !player.dead;
  const d = Math.hypot(px - ex, py - ey) || 1;
  if (d > 260) { e.vx = approach(e.vx, 0, 60 * dt); e.vy = approach(e.vy, 0, 60 * dt); }
  else if (e.shy) { e.vx = approach(e.vx, 0, 120 * dt); e.vy = approach(e.vy, Math.sin(e.anim * 2) * 6, 60 * dt); }
  else {
    const sp = 38;
    e.vx = approach(e.vx, ((px - ex) / d) * sp, 80 * dt); e.vy = approach(e.vy, ((py - ey) / d) * sp, 80 * dt);
    e.dir = px < ex ? -1 : 1;
    if (Math.random() < 0.004) Sound.sfx('boo');
  }
  e.x += e.vx * dt; e.y += e.vy * dt;
  e.alpha = approach(e.alpha, e.shy ? 0.5 : 0.92, dt * 3);
}

function updateLeaper(e, dt) {
  if (e.state === 'wait') {
    e.y = e.hy + 14;
    e.t -= dt;
    if (e.t < 0.5 && Math.random() < 0.5) addParticle(e.x + rand(0, 10), e.hy + 2, { col: pick(['#ffd25a', '#ff7a1a']), vy: rand(-60, -20), life: 0.4, g: 200 });
    if (e.t <= 0) { e.state = 'jump'; e.vy = -(e.power || 300); Sound.sfx('splash'); burst(e.x + 5, e.hy + 4, '#ffd25a', 10, 60); }
    return;
  }
  e.vy += 640 * dt; e.y += e.vy * dt;
  if (Math.random() < 0.5) addParticle(e.x + rand(2, 8), e.y + 10, { col: pick(['#ffd25a', '#ff7a1a', '#c82a10']), vy: rand(0, 20), life: 0.35, g: 0 });
  if (e.vy > 0 && e.y > e.hy + 14) { e.state = 'wait'; e.t = 1.2 + level.encounterRandom()*1.2; burst(e.x + 5, e.hy + 4, '#ff7a1a', 8, 50); }
}

function updateCloudy(e, dt, px, py, ex, ey) {
  const near = Math.abs(px - ex) < 280 && py > e.y && !player.dead;
  if (near) e.x = clamp(approach(e.x, px - e.w / 2, (e.state === 'charge' ? 16 : 56) * dt), e.hx - 200, e.hx + 200);
  e.y = e.hy + Math.sin(e.anim * 2) * 3;
  e.dir = px < ex ? -1 : 1;
  if (!near) return;
  e.t -= dt;
  if (e.state === 'drift' && e.t <= 0.75) { e.state = 'charge'; Sound.sfx('zap'); }
  if (e.state === 'charge') {
    if (Math.random() < 0.6) addParticle(e.x + rand(2, 16), e.y + 10, { col: '#ffff8a', vy: rand(20, 60), life: 0.2, g: 0, glow: true });
    if (e.t <= 0) {
      e.state = 'drift'; e.t = 2.6 + level.encounterRandom()*.8;
      const bx = e.x + e.w / 2;
      level.weather.bolts.push({ x: bx, ground: groundYAt(bx, e.y + e.h + 2), t: 0.6, strike: 0, top: e.y + e.h });
    }
  }
}

function updatePenguin(e, dt, px, py, ex, ey) {
  e.t -= dt;
  if (e.state === 'walk') {
    walk(e, dt);
    if (!player.dead && e.t <= 0 && Math.abs(px - ex) < 140 && Math.abs(py - ey) < 24) {
      e.state = 'slide'; e.t = 2.2; e.dir = px < ex ? -1 : 1; e.vy = -120; Sound.sfx('whee');
    }
  } else {
    e.vy = Math.min(e.vy + 900 * dt, 300); if (moveY(e, e.vy * dt)) e.vy = 0;
    const g = groundUnder(e);
    const ahead = e.dir > 0 ? e.x + e.w : e.x - 1;
    if (g && !standable(ahead + e.dir * 2, e.y + e.h)) e.dir *= -1;
    if (moveX(e, e.dir * 120 * dt)) { e.dir *= -1; Sound.sfx('bounce'); }
    if (g && Math.random() < 0.4) addParticle(e.x + e.w / 2 - e.dir * 6, e.y + e.h, { vx: -e.dir * rand(20, 50), vy: rand(-30, -5), col: '#ffffff', life: 0.3 });
    if (e.t <= 0) { e.state = 'walk'; e.t = 1.5; }
  }
}

// ---------------------------------------------------------------------
function updateProjectiles(dt) {
  const P = level.projectiles;
  for (let i = P.length - 1; i >= 0; i--) {
    const p = P[i];
    p.vy += (p.g || 0) * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt;
    if (p.kind === 'wave' && Math.random() < 0.5) addParticle(p.x + 5, p.y + 6, { col: '#bfe4ff', life: 0.25, vy: rand(-40, -10), g: 0 });
    if (p.kind === 'fireball' && Math.random() < 0.45) addParticle(p.x + 4, p.y + 4, { col: pick(['#ff7a1a', '#ffd84a']), life: 0.22, vy: rand(-20, 5), g: 0 });
    if (p.kind === 'iceShard' && Math.random() < 0.35) addParticle(p.x + 4, p.y + 3, { col: '#c8f4ff', life: 0.22, g: 0 });
    if (p.kind === 'shockwave' && Math.random() < 0.55) addParticle(p.x + 5, p.y + 8, { col: '#ffd84a', life: 0.2, vy: rand(-30, -5), g: 60 });

    const hitWall = (p.kind === 'wave' || p.kind === 'shockwave') ? solidRect(p.x + 2, p.y, p.w - 4, p.h - 2) : solidRect(p.x, p.y, p.w, p.h);
    if (hitWall || p.life <= 0) {
      burst(p.x + p.w / 2, p.y + p.h / 2, p.kind === 'seed' ? '#ffcf5a' : p.kind === 'ball' ? '#6a6a90' : p.kind === 'fireball' ? '#ff7a1a' : '#bfe4ff', 5, 40);
      if (p.kind === 'ball') Sound.sfx('crack');
      P.splice(i, 1); continue;
    }

    // Friendly projectiles hit enemies & stunned bosses!
    if (p.friendly) {
      let consumed = false;
      for (const e of enemies) {
        if (!e.alive || e.dropIn > 0) continue;
        if (rectHit(p.x, p.y, p.w, p.h, e.x, e.y, e.w, e.h)) {
          if (e.isBoss || e.type === 'boss') {
            if (e.state === 'stunned') damageBoss(e, 1);
            consumed = true; break;
          }
          killEnemy(e, 'slam');
          if (p.kind !== 'shockwave') { consumed = true; break; }
        }
      }
      if (consumed) { P.splice(i, 1); continue; }
      continue;
    }

    if (!player.dead && player.poof <= 0 && rectHit(player.x + 1, player.y + 1, player.w - 2, player.h - 2, p.x, p.y, p.w, p.h)) {
      if (p.stomp && player.vy > 0 && player.prevBottom <= p.y + 4) {
        bouncePlayer(Input.held.jump); Sound.sfx('stomp'); fx.hitstop = 0.04;
        burst(p.x + 5, p.y + 5, '#6a6a90', 10, 60);
      } else if (starOn() || titanOn() || player.rollT > 0 || player.swoopT > 0) {
        burst(p.x + 5, p.y + 5, '#ffd84a', 8, 60); Sound.sfx('kapow');
      } else {
        hurtPlayer(p.x + p.w / 2, 1, 'shot');
      }
      P.splice(i, 1);
    }
  }
}

// Player vs enemy contact
function enemyContacts() {
  const p = player;
  if (p.dead || p.poof > 0) return;
  for (const e of enemies) {
    if (!e.alive || e.dropIn > 0) continue;
    if (!rectHit(p.x, p.y, p.w, p.h, e.x, e.y, e.w, e.h)) continue;
    if (e.type === 'mimic') { if (e.state !== 'alert' || e.t < 0.3) catchMimic(e); continue; }
    if (e.isBoss || e.type === 'boss') { bossContact(e); continue; }
    if (e.type === 'leaper' && e.state === 'wait') continue;
    const fromAbove = p.vy > 0 && p.prevBottom <= e.y + 6;
    if (starOn() || titanOn()) { killEnemy(e, 'star'); fx.hitstop = 0.04; addShake(2); continue; }
    if (p.swoopT > 0) { killEnemy(e, 'swoop'); fx.hitstop = 0.04; addShake(1.8); continue; }
    if (p.rollT > 0) { killEnemy(e, 'roll'); fx.hitstop = 0.05; addShake(2); p.rollT = Math.max(p.rollT, 0.15); continue; }
    if (e.type === 'bomb') { bombContact(e, fromAbove); continue; }
    if (p.slam === 2) { killEnemy(e, 'slam'); fx.hitstop = 0.04; continue; }
    // Spring Hopper: stomping launches you super high!
    if (e.type === 'hopper' && fromAbove) {
      p.vy = -445; p.varJump = false; p.springLock = 0.45; p.canDouble = true; p.canDash = true;
      p.sx = 0.65; p.sy = 1.4; e.t = 0.4;
      Sound.sfx('springSuper'); burst(e.x + 7, e.y, '#ff9ac4', 10, 65);
      floatText(e.x + 7, e.y - 8, 'BOING!!', '#ff9ac4');
      continue;
    }
    // Shield Knight Beetle: blocks frontal dash!
    if (e.type === 'shielder' && p.dashT > 0 && Math.sign(p.vx) === -e.dir) {
      p.dashT = 0; p.vx = -p.facing * 140; p.vy = -120;
      Sound.sfx('shieldClang'); burst(e.x + (e.dir > 0 ? e.w : 0), e.y + 5, '#ffffff', 8, 50);
      floatText(e.x + 7, e.y - 6, 'CLANG!', '#d8e2f0');
      continue;
    }
    if (p.dashT > 0 && e.stompable) { killEnemy(e, 'dash'); fx.hitstop = 0.05; addShake(2); continue; }
    if (fromAbove && e.stompable) {
      stompCombo(e);
      killEnemy(e, 'stomp'); bouncePlayer(Input.held.jump); fx.hitstop = 0.05; addShake(1.5);
      continue;
    }
    if (e.type === 'boar' && e.state === 'dizzy') continue;
    if (fromAbove && !e.stompable) { hurtPlayer(e.x + e.w / 2, 1, e.type); if (!p.dead) p.vy = -260; continue; }
    hurtPlayer(e.x + e.w / 2, 1, e.type);
  }
}

function bombContact(e, fromAbove) {
  const p = player;
  if (e.state === 'walk') {
    if (fromAbove || p.slam === 2 || p.dashT > 0) {
      e.state = 'lit'; e.t = 1.7; e.vx = 0; Sound.sfx('fuse'); stompCombo(e);
      floatText(e.x + 6, e.y - 6, 'UH OH!', '#ff7a1a');
      bouncePlayer(Input.held.jump); fx.hitstop = 0.05;
      return;
    }
    hurtPlayer(e.x + e.w / 2, 1, e.type); return;
  }
  if (fromAbove) { bouncePlayer(Input.held.jump); return; }
  if (Math.abs(e.vx) < 30) { e.vx = (p.x + 5 < e.x + e.w / 2 ? 1 : -1) * 170; e.vy = -90; Sound.sfx('kick'); floatText(e.x + 6, e.y - 6, 'KICK!', '#ffd84a'); }
}

function catchMimic(e) {
  e.alive = false;
  const g = level.gems.find((g) => g.id === e.gemId);
  if (g) g.got = true;
  collectGemFx(e.x + 6, e.y + 5);
  floatText(e.x + 6, e.y - 6, 'GOTCHA!', '#4ae0ff');
  enemies.splice(enemies.indexOf(e), 1);
}

// =====================================================================
//  UNIFIED BOSS SYSTEM — 4 Multi-Phase Bosses!
// =====================================================================
function bossArena() { return level.arena || { x: level.spawn.x - VW / 2, y: 0, w: VW, h: VH }; }

function damageBoss(b, dmg = 1, fromSuper = false) {
  if (!b.alive || ['sleep', 'dying', 'hurt'].includes(b.state)) return;
  b.hp -= dmg;
  const lost = b.maxHp - b.hp;
  const newPhase = b.hp <= 1 ? 3 : lost >= Math.ceil(b.maxHp / 2) ? 2 : 1;
  const changed = newPhase > b.phase;
  if (changed) {
    b.phase = newPhase;
    Sound.sfx('bossPhase');
    if (newPhase === 3 && Sound.Music.setTempoScale) Sound.Music.setTempoScale(1.1);
  }
  b.state = 'hurt'; b.t = 0; b.flash = 0.95;
  Sound.sfx('bosshit'); addShake(6.5); fx.hitstop = 0.12;
  burst(b.x + b.w / 2, b.y + 4, '#ffd84a', 18, 110);
  if (!fromSuper) { bouncePlayer(true); player.vy = -355; }
  if (typeof addSuper === 'function' && !fromSuper) addSuper(22);
  if (b.hp > 0 && changed) {
    const msg = b.hp === 1 ? 'FINAL PHASE!!' : 'PHASE ' + b.phase + '!';
    banner(msg, '#ff9a5a', 1.4);
  }
}

function bossContact(b) {
  const p = player;
  if (['sleep', 'dying', 'hurt'].includes(b.state) || !b.alive) return;
  const fromAbove = p.vy > 0 && p.prevBottom <= b.y + 9;
  if (b.state === 'stunned') {
    if (fromAbove || p.slam === 2 || p.dashT > 0 || p.rollT > 0 || p.swoopT > 0 || starOn() || titanOn()) {
      damageBoss(b, 1);
    }
    return;
  }
  if (fromAbove) { bouncePlayer(Input.held.jump); Sound.sfx('bounce'); return; }
  hurtPlayer(b.x + b.w / 2);
}

function bossDefeated(b) {
  const A = bossArena();
  if (Sound.Music.setTempoScale) Sound.Music.setTempoScale(1);
  Save.addWallet(25); stats.walletEarned += 25;
  // Boss Rush hook!
  if (PlayScreen.bossRush && typeof PlayScreen.onBossRushDefeat === 'function') {
    PlayScreen.onBossRushDefeat(b);
    return;
  }
  const trophyMap = { bramble: 'boss1', ignis: 'boss2', glacia: 'boss3', boss: 'summit' };
  if (trophyMap[b.type] && typeof Save.unlockTrophy === 'function') Save.unlockTrophy(trophyMap[b.type]);
  if (b.type === 'boss') {
    level.dawnGem = { x: A.x + A.w / 2 - 8, y: A.y + 20, ty: groundYAt(A.x + A.w / 2, A.y + 40) - 40, got: false, t: 0 };
    level.sunrise = 0.001;
    level.weather.lightning = false; level.weather.bolts = [];
    banner('STORMBEAK DEFEATED!', '#ffd84a', 2.6);
    Sound.Music.play('victory');
  } else {
    // Mini-boss defeated: open gates & drop the golden finish flag right in the arena!
    for (const g of level.gates) g.closed = false;
    const fx0 = A.x + A.w / 2 - 8;
    const fy0 = groundYAt(fx0 + 8, A.y + 32) - TS;
    level.finish = { x: fx0, y: fy0, hops: 0, hop: null };
    level.weather.gusts = false; level.weather.gust = null;
    banner(`${b.bossName} DEFEATED!`, '#ffd84a', 2.4);
    Sound.Music.play('victory');
  }
}

// A landing estimate including the two arena perches. Release the aim before takeoff.
function windUpLeap(b,px,launch,gravity,speed) {
  b.state='crouch'; b.t=0; b.launch=launch;
  b.vx = clamp((px-b.x-b.w/2)*gravity/(2*launch),-speed,speed);
  const probe = {...b,vy:-launch};
  for (let i=0;i<100;i++) {
    probe.vy += gravity*STEP;
    if (moveY(probe,probe.vy*STEP) && probe.vy>0) break;
    moveX(probe,probe.vx*STEP);
  }
  b.landing = {x:probe.x,y:probe.y+probe.h};
  Sound.sfx('lowTell');
}
function aimDive(b,px,hoverY,dt) {
  const A = bossArena(), duration = [0,.79,.68,.59][b.phase];
  b.y = approach(b.y,hoverY-8,45*dt);
  if (b.t < duration-.26) {
    const tx = clamp(px-b.w/2,A.x+18,A.x+A.w-b.w-6);
    b.x = approach(b.x,tx,155*dt);
  } else if (b.t-dt < duration-.26) {
    b.x = Math.round(b.x); b.y = Math.round(b.y);
    Sound.sfx('snap');
  }
  if (b.t >= duration) {
    b.state='dive'; b.t=0; b.vy=90; b.y=Math.round(b.y);
  }
}

// ---- BOSS 1: KING BRAMBLEHORN ----
function updateBrambleBoss(b, dt, px, py) {
  const A = bossArena();
  b.t += dt;
  b.vy = Math.min(b.vy + 900 * dt, 380);
  const onFloor = moveY(b, b.vy * dt);
  if (onFloor) b.vy = 0;

  switch (b.state) {
    case 'sleep':
      if (b.awake) { b.state = 'intro'; b.t = 0; Sound.sfx('bossRoar'); banner('JUMP THE CHARGE. STOMP AFTER THE CRASH.', '#7aff9a', 2.2); addShake(4); }
      break;
    case 'intro':
      b.dir = px < b.x + b.w / 2 ? -1 : 1;
      if (b.t > 1.8) { b.state = 'patrol'; b.t = 0; }
      break;
    case 'patrol':
      b.dir = px < b.x + b.w / 2 ? -1 : 1;
      moveX(b, b.dir * (38 + b.phase * 10) * dt);
      if (b.t > (1.5 - b.phase * 0.25)) {
        b.actN++;
        if (b.actN % 2 === 0 && b.phase >= 2) {
          windUpLeap(b,px,340,900,154);
        } else {
          b.state = 'warn'; b.t = 0; Sound.sfx('snort'); floatText(b.x + 15, b.y - 8, '!', '#ff3a5a');
        }
      }
      break;
    case 'warn':
      if (Math.random() < 0.5) addParticle(b.x + 15 - b.dir * 12, b.y + b.h, { vx: -b.dir * 50, vy: -20, col: '#c8b090', life: 0.3 });
      if (b.t > (0.65 - b.phase * 0.08)) { b.state = 'charge'; b.t = 0; Sound.sfx('bossRoar'); }
      break;
    case 'charge': {
      const sp = 165 + b.phase * 22;
      if (Math.random() < 0.6) addParticle(b.x + 15 - b.dir * 14, b.y + b.h, { vx: -b.dir * 60, vy: -30, col: '#7aff9a', life: 0.3 });
      const hit = moveX(b, b.dir * sp * dt) || b.x <= A.x + 4 || b.x + b.w >= A.x + A.w - 4;
      if (hit || b.t > 2.2) {
        b.state = 'stunned'; b.t = 0; Sound.sfx('opening'); addShake(5); Sound.sfx('slam');
        burst(b.x + 15, b.y + 8, '#ffd84a', 14, 90);
        if (b.phase >= 2) {
          for (const d of [-1, 1]) level.projectiles.push({ kind: 'wave', x: b.x + 15 + d * 16, y: b.y + b.h - 10, w: 10, h: 10, vx: d * 115, vy: 0, g: 0, life: 2.2 });
        }
      }
      break;
    }
    case 'crouch':
      if (b.t >= .54 - b.phase*.065) {
        b.state = 'leap'; b.t = 0; b.vy = -b.launch;
        Sound.sfx('spring');
      }
      break;
    case 'leap':
      moveX(b, b.vx * dt);
      if (onFloor && b.t > 0.2) {
        addShake(6); Sound.sfx('slam');
        burst(b.x + 15, b.y + b.h, '#c8a070', 18, 110);
        for (const d of [-1, 1]) level.projectiles.push({ kind: 'wave', x: b.x + 15 + d * 14, y: b.y + b.h - 10, w: 10, h: 10, vx: d * (120 + b.phase * 15), vy: 0, g: 0, life: 2.5 });
        b.state = 'stunned'; b.t = 0; Sound.sfx('opening');
      }
      break;
    case 'stunned':
      if (b.t > (2.2 - b.phase * 0.25)) { b.state = 'patrol'; b.t = 0; }
      break;
    case 'hurt':
      if (b.t > 0.85) { b.state = b.hp <= 0 ? 'dying' : 'patrol'; b.t = 0; }
      break;
    case 'dying':
      if (Math.random() < 0.28) { burst(b.x + rand(0, b.w), b.y + rand(0, b.h), pick(['#ffd84a', '#7aff9a', '#ffffff']), 8, 80); Sound.sfx('crack'); }
      addShake(1.6);
      if (b.t > 2.0) {
        b.alive = false; Sound.sfx('explode'); addShake(7); fx.flash = 0.65; fx.flashCol = '#ffffff';
        burst(b.x + 15, b.y + 9, '#ffd84a', 32, 130);
        bossDefeated(b);
      }
      break;
  }
}

// ---- BOSS 2: IGNIS REX ----
function updateIgnisBoss(b, dt, px, py) {
  const A = bossArena();
  b.t += dt;
  b.vy = Math.min(b.vy + 820 * dt, 360);
  const onFloor = moveY(b, b.vy * dt);
  if (onFloor) b.vy = 0;
  if (b.state !== 'stunned' && Math.random() < 0.3) addParticle(b.x + rand(2, b.w - 2), b.y + 2, { col: pick(['#ff7a1a', '#ffd84a']), vy: rand(-45, -15), life: 0.35, g: 0 });

  switch (b.state) {
    case 'sleep':
      if (b.awake) { b.state = 'intro'; b.t = 0; Sound.sfx('bossRoar'); banner('STOMP WHEN THE FLAMES TURN BLUE.', '#ff6a1a', 2.2); addShake(4); }
      break;
    case 'intro':
      b.dir = px < b.x + b.w / 2 ? -1 : 1;
      if (b.t > 1.8) { b.state = 'stalk'; b.t = 0; b.shot = false; }
      break;
    case 'stalk':
      b.dir = px < b.x + b.w / 2 ? -1 : 1;
      moveX(b, b.dir * (48 + b.phase * 14) * dt);
      if (!b.shot && b.t > 0.65) {
        b.shot = true; Sound.sfx('fireOrb');
        const n = b.phase >= 3 ? 4 : b.phase === 2 ? 3 : 2;
        for (let i = 0; i < n; i++) {
          const vx = b.dir * (85 + i * 38);
          level.projectiles.push({ kind: 'fireball', x: b.x + 15, y: b.y + 4, w: 8, h: 6, vx, vy: -195 - i * 25, g: 420, life: 3.2 });
        }
      }
      if (b.t > (1.8 - b.phase * 0.2)) {
        windUpLeap(b,px,350,820,188);
      }
      break;
    case 'crouch':
      if (b.t >= .54 - b.phase*.065) {
        b.state = 'leap'; b.t = 0; b.vy = -b.launch;
        Sound.sfx('spring');
      }
      break;
    case 'leap':
      moveX(b, b.vx * dt);
      if (onFloor && b.t > 0.2) {
        addShake(5.5); Sound.sfx('explode');
        burst(b.x + 15, b.y + b.h, '#ff7a1a', 20, 115);
        for (const d of [-1, 1]) level.projectiles.push({ kind: 'fireball', x: b.x + 15 + d * 12, y: b.y + b.h - 8, w: 8, h: 6, vx: d * (125 + b.phase * 18), vy: 0, g: 0, life: 2.6 });
        b.actN++;
        if (b.actN % 2 === 0 || b.phase === 1) {
          b.state = 'stunned'; b.t = 0; Sound.sfx('opening'); floatText(b.x + 15, b.y - 10, 'COOLED!', '#9ad8ff'); Sound.sfx('splash');
        } else {
          b.state = 'stalk'; b.t = 0; b.shot = false;
        }
      }
      break;
    case 'stunned':
      if (b.t > (2.3 - b.phase * 0.22)) { b.state = 'stalk'; b.t = 0; b.shot = false; }
      break;
    case 'hurt':
      if (b.t > 0.85) { b.state = b.hp <= 0 ? 'dying' : 'stalk'; b.t = 0; b.shot = false; }
      break;
    case 'dying':
      if (Math.random() < 0.28) { burst(b.x + rand(0, b.w), b.y + rand(0, b.h), pick(['#ffd84a', '#ff5a1a', '#ffffff']), 8, 85); Sound.sfx('crack'); }
      addShake(1.8);
      if (b.t > 2.0) {
        b.alive = false; Sound.sfx('explode'); addShake(7); fx.flash = 0.7; fx.flashCol = '#ffe0a0';
        burst(b.x + 15, b.y + 9, '#ff7a1a', 34, 130);
        bossDefeated(b);
      }
      break;
  }
}

// ---- BOSS 3: GLACIA THE FROST OWL ----
function updateGlaciaBoss(b, dt, px, py) {
  const A = bossArena();
  const hoverY = A.y + 88;
  b.t += dt;
  const fly = (tx, ty, sp) => {
    const dx = tx - b.x, dy = ty - b.y, d = Math.hypot(dx, dy);
    if (d < 2) { b.x = tx; b.y = ty; return true; }
    const s = Math.min(d, sp * dt); b.x += (dx / d) * s; b.y += (dy / d) * s; return false;
  };
  b.dir = px < b.x + b.w / 2 ? -1 : 1;
  switch (b.state) {
    case 'sleep':
      if (b.awake) { b.state = 'intro'; b.t = 0; Sound.sfx('screech'); banner('DODGE THE DIVE AND JUMP THE ICE.', '#8ce0ff', 2.2); addShake(3.5); }
      break;
    case 'intro':
      fly(A.x + A.w / 2 - b.w / 2, hoverY, 95);
      if (b.t > 2.0) { b.state = 'hover'; b.t = 0; b.shot = false; }
      break;
    case 'hover': {
      const tx = clamp(A.x + A.w / 2 + Math.sin(b.t * (1.2 + b.phase * 0.35)) * (A.w * 0.34) - b.w / 2, A.x + 8, A.x + A.w - b.w - 8);
      b.x = approach(b.x, tx, (85 + b.phase * 20) * dt);
      b.y = approach(b.y, hoverY + Math.sin(b.t * 3.5) * 8, 80 * dt);
      const dur = [0, 2.0, 1.7, 1.45][b.phase];
      if (!b.shot && b.t > dur * 0.42) {
        b.shot = true; Sound.sfx('iceShatter');
        const ang = Math.atan2(py - (b.y + 12), px - (b.x + 14));
        const n = b.phase === 3 ? 5 : 3;
        for (let i = 0; i < n; i++) {
          const a = ang + (i - (n - 1) / 2) * 0.28;
          level.projectiles.push({ kind: 'iceShard', x: b.x + 12, y: b.y + 12, w: 8, h: 6, vx: Math.cos(a) * 125, vy: Math.sin(a) * 125, g: 0, life: 4 });
        }
      }
      if (b.t > dur) { b.state = 'aim'; b.t = 0; Sound.sfx('screech'); }
      break;
    }
    case 'aim':
      aimDive(b,px,hoverY,dt);
      break;
    case 'dive': {
      b.vy = Math.min(b.vy + 1500 * dt, 450);
      let landed = false;
      for (let i = 0, n = Math.round(b.vy * dt); i < n; i++) {
        if (solidRect(b.x, b.y + 1, b.w, b.h) || onewayUnder(b.x, b.y, b.w, b.h)) { landed = true; break; }
        b.y += 1;
      }
      if (landed) {
        b.state = 'stunned'; b.t = 0; b.dives++; Sound.sfx('opening');
        addShake(5); Sound.sfx('iceShatter');
        burst(b.x + 14, b.y + b.h, '#b8f0ff', 22, 115);
        for (const d of [-1, 1]) level.projectiles.push({ kind: 'iceShard', x: b.x + 14 + d * 12, y: b.y + b.h - 9, w: 8, h: 6, vx: d * 135, vy: 0, g: 0, life: 2.8 });
      }
      break;
    }
    case 'stunned':
      if (b.t > [0, 2.1, 1.8, 1.5][b.phase]) { b.state = 'recover'; b.t = 0; }
      break;
    case 'hurt':
      b.y = approach(b.y, hoverY, 145 * dt);
      if (b.t > 0.9) { b.state = b.hp <= 0 ? 'dying' : 'recover'; b.t = 0; }
      break;
    case 'recover':
      if (fly(b.x, hoverY, 130)) { b.state = 'hover'; b.t = 0; b.shot = false; }
      break;
    case 'dying':
      b.y += 12 * dt;
      if (Math.random() < 0.28) { burst(b.x + rand(0, b.w), b.y + rand(0, b.h), pick(['#ffffff', '#8ce0ff', '#ffd84a']), 8, 85); Sound.sfx('iceShatter'); }
      addShake(1.6);
      if (b.t > 2.2) {
        b.alive = false; Sound.sfx('explode'); addShake(7); fx.flash = 0.75; fx.flashCol = '#e8f8ff';
        burst(b.x + 14, b.y + 11, '#8ce0ff', 36, 130);
        bossDefeated(b);
      }
      break;
  }
}

// ---- BOSS 4: STORMBEAK EMPEROR (FINAL SUMMIT BOSS) ----
function updateBoss(b, dt, px, py) {
  const A = bossArena();
  const hoverY = A.y + 88;
  b.t += dt;
  const fly = (tx, ty, sp) => {
    const dx = tx - b.x, dy = ty - b.y, d = Math.hypot(dx, dy);
    if (d < 2) { b.x = tx; b.y = ty; return true; }
    const s = Math.min(d, sp * dt); b.x += (dx / d) * s; b.y += (dy / d) * s; return false;
  };
  b.dir = px < b.x + b.w / 2 ? -1 : 1;
  switch (b.state) {
    case 'sleep':
      if (b.awake) { b.state = 'intro'; b.t = 0; Sound.sfx('screech'); banner('BAIT THE DIVE. WATCH FOR LIGHTNING.', '#ff3a5a', 2.2); addShake(4.5); }
      break;
    case 'intro':
      fly(A.x + A.w / 2 - b.w / 2, hoverY, 95);
      if (b.t > 2.2) { b.state = 'hover'; b.t = 0; b.shot = false; }
      break;
    case 'hover': {
      const tx = clamp(px - b.w / 2, A.x + 8, A.x + A.w - b.w - 8);
      b.x = approach(b.x, tx, (66 + b.phase * 20) * dt);
      b.y = approach(b.y, hoverY + Math.sin(b.t * 3.2) * 6, 85 * dt);
      const dur = [0, 1.9, 1.65, 1.35][b.phase];
      if (b.phase >= 2 && !b.shot && b.t > dur * 0.44) {
        b.shot = true; Sound.sfx('spit');
        const ang = Math.atan2(py - (b.y + 12), px - (b.x + 13));
        const n = b.phase === 3 ? 5 : 3;
        for (let i = 0; i < n; i++) {
          const a = ang + (i - (n - 1) / 2) * 0.28;
          level.projectiles.push({ kind: 'feather', x: b.x + 11, y: b.y + 12, w: 6, h: 5, vx: Math.cos(a) * 130, vy: Math.sin(a) * 130, g: 0, life: 4 });
        }
      }
      if (b.phase === 3 && !b.bolted && b.t > dur * 0.2) {
        b.bolted = true;
        for (const off of [-56, 56]) {
          const bx = clamp(px + off, A.x + 12, A.x + A.w - 12);
          level.weather.bolts.push({ x: bx, ground: groundYAt(bx, A.y + 40), t: 0.9, strike: 0 });
        }
      }
      if (b.t > dur) { b.state = 'aim'; b.t = 0; b.bolted = false; Sound.sfx('screech'); }
      break;
    }
    case 'aim':
      aimDive(b,px,hoverY,dt);
      break;
    case 'dive': {
      b.vy = Math.min(b.vy + 1620 * dt, 470);
      let landed = false;
      for (let i = 0, n = Math.round(b.vy * dt); i < n; i++) {
        if (solidRect(b.x, b.y + 1, b.w, b.h) || onewayUnder(b.x, b.y, b.w, b.h)) { landed = true; break; }
        b.y += 1;
      }
      if (landed) {
        b.state = 'stunned'; b.t = 0; b.dives++; Sound.sfx('opening');
        addShake(5.5); Sound.sfx('slam');
        burst(b.x + 13, b.y + b.h, '#c8d0e0', 22, 115);
        if (b.phase >= 2) for (const d of [-1, 1]) level.projectiles.push({ kind: 'wave', x: b.x + 13 - 5 + d * 14, y: b.y + b.h - 10, w: 10, h: 10, vx: d * 125, vy: 0, g: 0, life: 3 });
      }
      break;
    }
    case 'stunned':
      if (b.t > [0, 2.0, 1.7, 1.4][b.phase]) {
        if (b.phase >= 2 && b.dives % 2 === 1) { b.state = 'aim'; b.t = 0; b.y -= 4; } else { b.state = 'recover'; b.t = 0; }
      }
      break;
    case 'hurt':
      b.y = approach(b.y, hoverY, 145 * dt);
      if (b.t > 0.9) { b.state = b.hp <= 0 ? 'dying' : 'recover'; b.t = 0; }
      break;
    case 'recover':
      if (fly(b.x, hoverY, 125)) { b.state = 'hover'; b.t = 0; b.shot = false; }
      break;
    case 'dying':
      b.y += 14 * dt;
      if (Math.random() < 0.28) { burst(b.x + rand(0, 26), b.y + rand(0, 22), pick(['#ffd84a', '#2f3566', '#ffffff']), 8, 85); Sound.sfx('crack'); }
      addShake(1.8);
      if (b.t > 2.4) {
        b.alive = false;
        Sound.sfx('explode'); addShake(8); fx.flash = 0.85; fx.flashCol = '#ffffff';
        for (let i = 0; i < 42; i++) addParticle(b.x + 13, b.y + 11, { vx: rand(-125, 125), vy: rand(-165, 40), col: pick(['#2f3566', '#56609e', '#ffd84a']), life: rand(0.8, 1.6), g: 120, size: 2 });
        bossDefeated(b);
      }
      break;
  }
}

// ---------------------------------------------------------------------
//  Drawing
// ---------------------------------------------------------------------
function drawEnemies() {
  for (const e of enemies) {
    if (!onScreen(e.x + e.w / 2, e.y + e.h / 2, 48)) continue;
    if (e.dropIn > 0) {
      if (Math.floor(e.dropIn * 8) % 2 === 0) Font.draw('!', e.x + 4, e.y - 2, { color: '#ff3a5a', outline: true });
      continue;
    }
    const flip = e.dir < 0;
    const f2 = Math.floor(e.anim * 6) % 2;
    let s = null, ox = 2, oy = 1;
    switch (e.type) {
      case 'beetle':    s = ART.beetle[f2]; ox = 2; oy = 1; break;
      case 'spiny':     s = ART.spiny[f2]; ox = 2; oy = 1; break;
      case 'shielder':  s = ART.shielder[f2]; ox = 1; oy = 1; break;
      case 'frostwisp': s = ART.frostwisp[f2]; ox = 1; oy = 0; glow('ice', e.x + 6, e.y + 6, 13, 0.45); break;
      case 'hopper':    s = ART.hopper[e.vy < 0 ? 1 : 0]; ox = 1; oy = 0; break;
      case 'thorner':   s = ART.thorner[e.state === 'open' ? 1 : 0]; ox = 1; oy = 0; break;
      case 'magmaroll': s = ART.magmaroll[Math.floor(e.anim * (e.state === 'roll' ? 16 : 6)) % 2]; ox = 1; oy = 1; glow('orange', e.x + 6, e.y + 5, 12, 0.5); break;
      case 'bat':       s = e.state === 'hang' ? ART.batHang : ART.bat[Math.floor(e.anim * 9) % 2]; ox = 2; oy = 1; break;
      case 'plant':     s = ART.plant[e.state === 'open' ? 1 : 0]; ox = 2; oy = 0; break;
      case 'wasp': case 'waspV': s = ART.wasp[Math.floor(e.anim * 14) % 2]; ox = 2; oy = 1; break;
      case 'slime':     s = ART.slime[e.vy !== 0 ? 1 : 0]; ox = 2; oy = 0; break;
      case 'mimic':
        if (e.state === 'hidden') { s = ART.gem[0]; ox = 0; oy = Math.round(Math.sin(level.time * 4 + e.x) * 1.5); }
        else { s = ART.mimic[Math.floor(e.anim * 10) % 2]; ox = 0; oy = 0; }
        break;
      case 'boss': case 'bramble': case 'ignis': case 'glacia': drawAnyBoss(e); continue;
      case 'boar':
        s = e.state === 'charge' || e.state === 'alert' || e.state === 'skid' ? ART.boarMad : ART.boar[Math.floor(e.anim * (e.state === 'walk' ? 6 : 0)) % 2];
        ox = 1; oy = e.state === 'charge' ? Math.floor(e.anim * 16) % 2 : 0;
        if (e.state === 'alert') ox += Math.floor(e.anim * 30) % 2;
        break;
      case 'bomb': {
        const lit = e.state === 'lit';
        const fl = lit && Math.floor(e.t * (e.t < 0.6 ? 20 : 10)) % 2;
        s = (fl ? ART.bombLit : ART.bomb)[Math.floor(e.anim * (lit ? 0 : 6)) % 2]; ox = 1; oy = 2;
        if (lit) glow('orange', e.x + 9, e.y - 2, 8, 0.8);
        break;
      }
      case 'ghost': {
        const g = e.shy ? ART.ghostShy : ART.ghost;
        ctx.globalAlpha = e.alpha;
        ctx.drawImage(flip ? g.f : g.c, Math.round(e.x) - 2, Math.round(e.y + Math.sin(e.anim * 3) * 1.5) - 1);
        ctx.globalAlpha = 1;
        continue;
      }
      case 'leaper':
        if (e.state === 'wait') continue;
        glow('orange', e.x + 5, e.y + 5, 14, 0.8);
        s = ART.leaper[Math.floor(e.anim * 10) % 2]; ox = 1; oy = 1;
        if (e.vy > 0) {
          ctx.save(); ctx.translate(Math.round(e.x + 5), Math.round(e.y + 5)); ctx.scale(1, -1);
          ctx.drawImage(s.c, -7, -7); ctx.restore(); continue;
        }
        break;
      case 'cloudy':
        s = ART.cloudy[Math.floor(e.anim * 3) % 2]; ox = 1; oy = 1;
        if (e.state === 'charge') { glow('gold', e.x + 9, e.y + 8, 16, 0.4 + Math.random() * 0.4); if (Math.floor(e.anim * 20) % 2) s = { c: whiteOf(s, false), f: whiteOf(s, true) }; }
        break;
      case 'penguin':
        s = e.state === 'slide' ? ART.penguinSlide : ART.penguin[Math.floor(e.anim * 5) % 2]; ox = 1; oy = 0;
        break;
    }
    if (!s) continue;
    const img = e.flash > 0 ? whiteOf(s, flip) : flip ? s.f : s.c;
    if (e.dying) {
      ctx.save(); ctx.translate(Math.round(e.x + e.w / 2), Math.round(e.y + e.h / 2)); ctx.scale(1, -1);
      ctx.drawImage(img, -Math.floor(img.width / 2), -Math.floor(img.height / 2)); ctx.restore();
      continue;
    }
    ctx.drawImage(img, Math.round(e.x) - ox - 1, Math.round(e.y) - oy - 1);
    if (e.state==='open' || (e.type==='frostwisp' && e.t<.4) || (e.type==='slime' && e.t<.3 && e.onGround)) {
      Font.draw('!',e.x+e.w/2,e.y-11,{align:'center',color:'#ffdb57',outline:INK});
    }
    if (e.type === 'bat' && e.state === 'wake') Font.draw('!', e.x + 4, e.y - 10, { color: '#ffd84a', outline: true });
    if (e.type === 'boar' && e.state === 'dizzy') {
      for (let i = 0; i < 3; i++) { const a = e.anim * 6 + (i * Math.PI * 2) / 3; Font.draw('★', e.x + 5 + Math.cos(a) * 8, e.y - 7 + Math.sin(a) * 2, { color: '#ffd84a', shadow: false }); }
    }
  }
  for (const p of level.projectiles) {
    if (!onScreen(p.x, p.y, 16)) continue;
    if (p.kind === 'ball') {
      ctx.drawImage(p.vx < 0 ? ART.cannonball.f : ART.cannonball.c, Math.round(p.x) - 1, Math.round(p.y) - 1);
      if (Math.random() < 0.4) addParticle(p.x + 5 - Math.sign(p.vx) * 6, p.y + 5, { col: 'rgba(200,192,216,0.7)', vy: rand(-10, 10), vx: -p.vx * 0.1, life: 0.35, g: -10 });
      continue;
    }
    if (p.kind === 'iceShard') { glow('ice', p.x + 4, p.y + 3, 10, 0.5); spr(ART.iceShard, p.x, p.y, p.vx < 0); continue; }
    if (p.kind === 'fireball') { glow('orange', p.x + 4, p.y + 3, 11, 0.7); spr(ART.fireball, p.x, p.y, p.vx < 0); continue; }
    if (p.kind === 'shockwave') { glow('gold', p.x + 5, p.y + 4, 12, 0.6); spr(ART.shockwave, p.x, p.y, p.vx < 0); continue; }
    const s = p.kind === 'seed' ? ART.seed : p.kind === 'feather' ? ART.feather : null;
    if (s) ctx.drawImage(p.vx < 0 ? s.f : s.c, Math.round(p.x) - 1, Math.round(p.y) - 1);
    else {
      ctx.fillStyle = '#bfe4ff'; ctx.fillRect(Math.round(p.x) + 2, Math.round(p.y) + 2, 6, 8);
      ctx.fillStyle = '#ffffff'; ctx.fillRect(Math.round(p.x) + 4, Math.round(p.y), 2, 10);
    }
  }
}

function drawAnyBoss(b) {
  if (!b.alive) return;
  const flip = b.dir < 0;
  let dx = (b.state === 'aim' || b.state === 'warn' || b.state === 'dying') ? rand(-1.5, 1.5) : 0;
  const hurt = b.flash > 0 && Math.floor(b.flash * 12) % 2;

  const A = bossArena();
  if (b.state === 'aim') {
    const x = Math.round(b.x), top = Math.round(b.y+b.h);
    const floor = Math.min(groundYAt(x,top),groundYAt(x+b.w-1,top));
    const col = b.type === 'glacia' ? '#91f9ff' : '#ff6167';
    ctx.fillStyle = col+'36'; ctx.fillRect(x,top,b.w,floor-top);
    ctx.fillStyle = col; ctx.fillRect(x,floor-3,b.w,3);
    for (let y=top;y<floor-1;y+=5) {ctx.fillRect(x,y,1,2);ctx.fillRect(x+b.w-1,y,1,2);}
  }
  if (b.state === 'crouch') {
    const {x,y} = b.landing;
    ctx.fillStyle='#ff624f'; ctx.fillRect(x,y-3,b.w,3);
    Font.draw('▼',x+b.w/2,y-14,{align:'center',color:'#ffdd7a',outline:true});
  }
  if (b.state === 'warn') {
    for (let x=b.x+b.w/2+b.dir*28;x>A.x+16&&x<A.x+A.w-7;x+=b.dir*22) {
      Font.draw(b.dir<0?'◀':'▶',x,b.y+9,{color:'#ffb256',outline:true});
    }
  }
  if (b.type === 'bramble') {
    const set = hurt ? ART.bossBrambleHurt : ART.bossBramble;
    glow('green', b.x + b.w / 2, b.y + b.h / 2, 26, 0.35);
    const s = b.state === 'stunned' ? set.stun : b.state === 'charge' ? set.charge : (Math.floor(b.anim * 6) % 2 ? set.walk0 : set.walk1);
    const dw = Math.round(s.w * 1.25), dh = Math.round(s.h * 1.25);
    ctx.drawImage(flip ? s.f : s.c, Math.round(b.x + b.w / 2 - dw / 2 + dx), Math.round(b.y + b.h - dh + 1), dw, dh);
  } else if (b.type === 'ignis') {
    const set = (b.state === 'stunned' || hurt) ? ART.bossIgnisCool : ART.bossIgnis;
    if (b.state !== 'stunned') glow('orange', b.x + b.w / 2, b.y + b.h / 2, 30, 0.6);
    const s = b.state === 'leap' || b.state === 'intro' ? set.roar : (Math.floor(b.anim * 5) % 2 ? set.idle0 : set.idle1);
    const dw = Math.round(s.w * 1.25), dh = Math.round(s.h * 1.25);
    ctx.drawImage(flip ? s.f : s.c, Math.round(b.x + b.w / 2 - dw / 2 + dx), Math.round(b.y + b.h - dh + 1), dw, dh);
  } else if (b.type === 'glacia') {
    const set = hurt ? ART.bossGlaciaHurt : ART.bossGlacia;
    glow('ice', b.x + 14, b.y + 11, 24, 0.45);
    const s = b.state === 'stunned' ? set.stun : b.state === 'dive' ? set.down : [set.up, set.mid, set.down, set.mid][Math.floor(b.t * 10) % 4];
    ctx.drawImage(flip ? s.f : s.c, Math.round(b.x + dx) - 13, Math.round(b.y) - 12, 55, 42);

  } else {
    const set = hurt ? ART.bossHurt : ART.boss;
    const s = b.state === 'stunned' ? set.stun : b.state === 'dive' ? set.down : [set.up, set.mid, set.down, set.mid][Math.floor(b.t * 10) % 4];
    ctx.drawImage(flip ? s.f : s.c, Math.round(b.x + dx) - (flip ? 14 : 12), Math.round(b.y) - 12, 52, 40);

  }

  if (b.state === 'stunned') {
    for (let i = 0; i < 3; i++) {
      const a = b.t * 5.5 + (i * Math.PI * 2) / 3;
      Font.draw('★', b.x + b.w / 2 + Math.cos(a) * 13 - 3, b.y - 7 + Math.sin(a) * 3, { color: '#ffd84a', shadow: false });
    }
    const windowTime = b.type==='bramble' ? 2.2-b.phase*.25 : b.type==='ignis' ? 2.3-b.phase*.22 :
      (b.type==='glacia' ? [0,2.1,1.8,1.5] : [0,2,1.7,1.4])[b.phase];
    const mid = Math.round(b.x+b.w/2);
    ctx.fillStyle=INK; ctx.fillRect(mid-13,Math.round(b.y)-18,26,4);
    ctx.fillStyle='#8dff99'; ctx.fillRect(mid-12,Math.round(b.y)-17,Math.ceil(24*clamp(1-b.t/windowTime,0,1)),2);
    Font.draw('STOMP!', mid, b.y - 27, { color: '#7aff9a', align: 'center', outline: true });
  }
}
