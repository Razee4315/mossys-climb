// =====================================================================
//  POWER-UPS — 7 energy orbs that transform how you climb
//    @ STAR     invincible, faster, plough through foes and spikes
//    & SHIELD   a bubble that soaks up one hit (any hit)
//    " WINGS    flap in mid-air as often as you like
//    $ MAGNET   gems fly to you from afar
//    0 CHRONO   slows foes, projectiles & hazards to 38% speed!
//    / INFERNO  orbiting fireballs burn enemies & block shots!
//    } TITAN    grow huge, crush foes & shatter blocks with tremors!
// =====================================================================
const POWERS = {
  star:    { name: 'SUPER STAR',    time: 8,  col: '#ffd84a', glow: 'gold',   text: 'UNSTOPPABLE!' },
  shield:  { name: 'BUBBLE SHIELD', time: 0,  col: '#4ab4ff', glow: 'cyan',   text: 'SHIELD UP!' },
  wings:   { name: 'SKY WINGS',     time: 9,  col: '#ffffff', glow: 'white',  text: 'FLY!' },
  magnet:  { name: 'GEM MAGNET',    time: 12, col: '#ff4d6d', glow: 'pink',   text: 'GEM MAGNET!' },
  chrono:  { name: 'TIME CRYSTAL',  time: 8,  col: '#4ae0ff', glow: 'cyan',   text: 'TIME SLOW!' },
  inferno: { name: 'INFERNO ORB',   time: 10, col: '#ff6a1a', glow: 'orange', text: 'BLAZING!' },
  titan:   { name: 'TITAN ACORN',   time: 8,  col: '#ffd060', glow: 'gold',   text: 'TITAN MODE!' },
};

const starOn    = () => player.power && player.power.kind === 'star' && !player.dead;
const wingsOn   = () => player.power && player.power.kind === 'wings' && !player.dead;
const chronoOn  = () => player.power && player.power.kind === 'chrono' && !player.dead;
const infernoOn = () => player.power && player.power.kind === 'inferno' && !player.dead;
const titanOn   = () => player.power && player.power.kind === 'titan' && !player.dead;
const worldTimeScale = () => (chronoOn() ? 0.38 : 1);

function grantPower(kind) {
  const p = player, P = POWERS[kind];
  if (!P) return;
  if (kind === 'shield') {
    if (p.shield) { addSuper(25); floatText(p.x+5,p.y-9,'+25 SUPER','#ffec83'); }
    p.shield = true; p.shieldT = 0;
  } else {
    if (p.power && p.power.kind === 'chrono' && Sound.Music.setTempoScale) Sound.Music.setTempoScale(1);
    if (p.power && p.power.kind === 'star' && kind !== 'star') Sound.Music.play(level.def.music || THEMES[level.theme].music);
    const left = p.power?.kind === kind ? p.power.t : 0;
    const duration = Math.min(P.time*1.5,P.time+left);
    p.power = { kind, t: duration, max: duration };
  }
  if (kind === 'star') Sound.Music.play('star');
  if (kind === 'chrono') {
    Sound.sfx('chrono');
    if (Sound.Music.setTempoScale) Sound.Music.setTempoScale(0.72);
  } else if (kind === 'titan') {
    Sound.sfx('titan'); addShake(4);
  } else if (kind === 'inferno') {
    Sound.sfx('fireOrb');
  } else {
    Sound.sfx('powerup');
  }
  banner(P.text, P.col, 1.3);
  fx.flash = Math.max(fx.flash, 0.28); fx.flashCol = P.col;
  fx.hitstop = Math.max(fx.hitstop, 0.06);
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * Math.PI * 2;
    addParticle(p.x + 5, p.y + 7, { vx: Math.cos(a) * 110, vy: Math.sin(a) * 110, col: i % 2 ? P.col : '#ffffff', life: 0.45, g: 0, drag: 3, size: 2 });
  }
  stats.powers = (stats.powers || 0) + 1;
}

function endPower(quiet) {
  const p = player;
  if (!p.power) return;
  const was = p.power.kind;
  p.power = null;
  if (was === 'star') Sound.Music.play(level.def.music || THEMES[level.theme].music);
  if (was === 'chrono' && Sound.Music.setTempoScale) Sound.Music.setTempoScale(1);
  if (!quiet) { Sound.sfx('powerdown'); burst(p.x + 5, p.y + 7, POWERS[was].col, 10, 50); }
}

function popShield(fromX) {
  const p = player;
  p.shield = false; p.invuln = Math.max(p.invuln, 1.15);
  Sound.sfx('shieldpop'); addShake(3); fx.hitstop = Math.max(fx.hitstop, 0.06);
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    addParticle(p.x + 5 + Math.cos(a) * 11, p.y + 7 + Math.sin(a) * 11, { vx: Math.cos(a) * 70, vy: Math.sin(a) * 70, col: i % 3 ? '#b8ecff' : '#ffffff', life: 0.4, g: 0, drag: 2 });
  }
  floatText(p.x + 5, p.y - 6, 'SHIELD POP!', '#b8ecff');
  if (fromX != null) { p.vx = (p.x + 5 < fromX ? -1 : 1) * 120; p.vy = -200; }
}

function infernoOrbs(t) {
  const cx = player.x + player.w / 2, cy = player.y + player.h / 2;
  const out = [];
  for (let i = 0; i < 3; i++) {
    const a = t * 5.2 + (i * Math.PI * 2) / 3;
    out.push([cx + Math.cos(a) * 18, cy + Math.sin(a) * 16]);
  }
  return out;
}

function updatePowerups(dt) {
  const p = player, L = level;
  if (!p.dead && p.poof <= 0) {
    for (const o of L.powerups) {
      if (o.got) continue;
      if (rectHit(p.x - 2, p.y - 2, p.w + 4, p.h + 4, o.x, o.y, 12, 12)) {
        o.got = true; grantPower(o.kind);
      }
    }
  }
  if (p.shield) p.shieldT = (p.shieldT || 0) + dt;

  // Passive magnet from Gem Locket charm or Golden Mossy legend aura
  const hasMagnetCharm = typeof Save.hasCharm === 'function' && Save.hasCharm('magnet');
  const passiveRange = (p.char && p.char.ability === 'all') ? 68 : hasMagnetCharm ? 58 : 0;
  const magRange = (p.power && p.power.kind === 'magnet') ? 135 : passiveRange;
  if (magRange > 0 && !p.dead && p.poof <= 0) {
    for (const g of L.gems) {
      if (g.got || g.mimic) continue;
      const dx = p.x + 5 - (g.x + 6), dy = p.y + 7 - (g.y + 5), d = Math.hypot(dx, dy);
      if (d > 0.1 && d < magRange) {
        const pull = p.power && p.power.kind === 'magnet' ? (160 + (magRange - d) * 3.2) : (75 + (magRange - d) * 1.8);
        const s = Math.min(d, pull * dt);
        if (!g.pulled) { g.startX=g.x; g.startY=g.y; }
        g.x += (dx / d) * s; g.y += (dy / d) * s; g.pulled = true;
      }
    }
  }

  if (!p.power) return;
  p.power.t -= dt;
  const P = p.power;
  if (P.kind === 'star') {
    if (Math.random() < 0.7) addParticle(p.x + rand(0, 10), p.y + rand(0, 14), { col: pick(['#ffd84a', '#ff7aa8', '#7aff9a', '#4ae0ff', '#ffffff']), life: 0.35, vy: rand(-20, 10), vx: -p.vx * 0.1, g: 30, glow: true });
    if (Math.floor(L.time * 30) % 2) p.trail.push({ x: p.x, y: p.y, t: 0.2, f: p.facing, col: pick(['#ffd84a', '#ff7aa8', '#4ae0ff']) });
  } else if (P.kind === 'chrono') {
    if (Math.random() < 0.4) addParticle(p.x + rand(-2, 12), p.y + rand(0, 14), { col: pick(['#4ae0ff', '#c8faff', '#ffffff']), life: 0.35, vy: rand(-15, 5), g: 0, glow: true });
    if (Math.abs(p.vx) > 40 && Math.floor(L.time * 20) % 2) p.trail.push({ x: p.x, y: p.y, t: 0.22, f: p.facing, col: '#4ae0ff' });
  } else if (P.kind === 'inferno') {
    const orbs = infernoOrbs(L.time);
    for (const [ox, oy] of orbs) {
      if (Math.random() < 0.28) addParticle(ox, oy, { col: pick(['#ffd84a', '#ff6a1a']), vy: rand(-25, -5), life: 0.22, g: 0 });
      for (const e of enemies) {
        if (!e.alive || e.dropIn > 0) continue;
        if (rectHit(ox - 5, oy - 5, 10, 10, e.x, e.y, e.w, e.h)) {
          if (e.isBoss || e.type === 'boss') {
            if (typeof damageBoss === 'function' && e.state === 'stunned') damageBoss(e, 1);
          } else {
            killEnemy(e, 'fire');
          }
        }
      }
      for (let i = L.projectiles.length - 1; i >= 0; i--) {
        const pr = L.projectiles[i];
        if (pr.friendly) continue;
        if (rectHit(ox - 6, oy - 6, 12, 12, pr.x, pr.y, pr.w, pr.h)) {
          burst(pr.x + 3, pr.y + 3, '#ff8a2a', 6, 45); Sound.sfx('fireOrb'); L.projectiles.splice(i, 1);
        }
      }
    }
  } else if (P.kind === 'titan') {
    if (Math.random() < 0.45) addParticle(p.x + rand(-4, 14), p.y + rand(-4, 14), { col: pick(['#ffd84a', '#ff9a2a']), life: 0.3, vy: rand(-30, -5), g: 0, size: 2 });
  }
  if (P.t <= 2 && Math.floor(P.t) !== Math.floor(P.t + dt) && P.t > 0) Sound.sfx('warn');
  if (P.t <= 0) endPower();
}

function drawPowerups(t) {
  for (const o of level.powerups) {
    if (o.got) continue;
    const P = POWERS[o.kind];
    if (!P) continue;
    const bob = Math.sin(t * 3 + o.bob) * 2;
    const cx = o.x + 6, cy = o.y + 6 + bob;
    if (!onScreen(cx, cy, 24)) continue;
    glow(P.glow, cx, cy, 19 + Math.sin(t * 6) * 3, 0.85);
    ctx.globalAlpha = 0.34; ctx.fillStyle = P.col; circle(cx, cy, 8); ctx.globalAlpha = 1;
    ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.fillRect(Math.round(cx) - 5, Math.round(cy) - 6, 2, 1); ctx.fillRect(Math.round(cx) - 6, Math.round(cy) - 5, 1, 2);
    const s = ART.power[o.kind];
    if (s) ctx.drawImage(s.c, Math.round(cx - s.w / 2), Math.round(cy - s.h / 2));
    for (let i = 0; i < 3; i++) {
      const a = t * 3.2 + (i * Math.PI * 2) / 3;
      ctx.fillStyle = i ? P.col : '#ffffff';
      ctx.fillRect(Math.round(cx + Math.cos(a) * 11), Math.round(cy + Math.sin(a) * 5), 1, 1);
    }
  }
}

function drawPlayerPowerFx(back) {
  const p = player;
  if (p.dead) return;
  const cx = Math.round(p.x + p.w / 2), cy = Math.round(p.y + p.h / 2) - 1;
  if (back && wingsOn()) {
    const flap = p.onGround ? 0 : Math.sin(level.time * 22) * 3;
    const w = ART.power.wings;
    ctx.save(); ctx.translate(cx - p.facing * 3, cy - 4 + flap * 0.3);
    ctx.scale(-p.facing * 0.85, 0.85 + flap * 0.05);
    ctx.drawImage(w.c, -12, -8);
    ctx.restore();
  }
  if (!back && p.shield) {
    const r = 12 + Math.sin(level.time * 5) * 0.8;
    glow('cyan', cx, cy, 19, 0.45);
    ctx.globalAlpha = 0.18; ctx.fillStyle = '#4ab4ff'; circle(cx, cy, Math.round(r)); ctx.globalAlpha = 1;
    ctx.strokeStyle = 'rgba(184,236,255,0.82)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(cx + 0.5, cy + 0.5, r, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#ffffff'; ctx.fillRect(cx - 7, cy - 7, 3, 1); ctx.fillRect(cx - 8, cy - 6, 1, 2);
  }
  if (!back && starOn()) glow('gold', cx, cy, 22, 0.55 + Math.sin(level.time * 20) * 0.15);
  if (!back && chronoOn()) {
    glow('cyan', cx, cy, 22, 0.42);
    ctx.strokeStyle = 'rgba(120,240,255,0.65)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(cx + 0.5, cy + 0.5, 14 + Math.sin(level.time * 8), 0, Math.PI * 2); ctx.stroke();
  }
  if (!back && infernoOn()) {
    for (const [ox, oy] of infernoOrbs(level.time)) {
      glow('orange', ox, oy, 11, 0.75);
      spr(ART.fireball, ox - 4, oy - 3);
    }
  }
  if (!back && titanOn()) glow('gold', cx, cy, 26, 0.45 + Math.sin(level.time * 12) * 0.1);
}

function drawPowerHUD(x, y) {
  const p = player;
  let n = 0;
  if (p.power) {
    const P = POWERS[p.power.kind], k = clamp(p.power.t / p.power.max, 0, 1);
    const blink = p.power.t < 2 && Math.floor(p.power.t * 8) % 2;
    pixelBox(ctx,x,y,83,16,'#0c2436eb');
    Font.draw(P.name,x+16,y+2,{color:P.col,shadow:false});

    if (!blink && ART.power[p.power.kind]) spr(ART.power[p.power.kind], x + 1, y + 1);
    ctx.fillStyle = '#2a2438'; ctx.fillRect(x + 16, y + 11, 63, 3);
    ctx.fillStyle = P.col; ctx.fillRect(x + 16, y + 11, Math.round(63 * k), 3);
    ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.fillRect(x + 16, y + 11, Math.round(63 * k), 1);
    n++;
  }
  if (p.shield) {
    const sx = x + (n ? 85 : 0);
    ctx.fillStyle = 'rgba(12,8,24,0.72)'; ctx.fillRect(sx, y, 15, 13);
    ctx.fillStyle = '#4ab4ff'; ctx.fillRect(sx, y, 15, 1);
    spr(ART.power.shield, sx + 2, y + 1);
  }
}
