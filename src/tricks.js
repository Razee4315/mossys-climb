// All positions are in tiles. y is the walking surface, including for overhead traps.
// Each encounter starts on approach, so waiting elsewhere never changes its timing.
const TRICKS = {
  thorn: { wait: .33, duration: .83, hint: 'RED BUDS! JUMP AS THEY OPEN.' },
  double: { wait: .29, duration: 1.28, hint: 'TWO BURSTS. STAND BACK UNTIL BOTH PASS.' },
  drop: { wait: .18, duration: .44, hint: 'FALLING BURR! BAIT IT, THEN PASS.' },
  sweep: { wait: .28, duration: .75, hint: 'HIGH SWEEP. KEEP YOUR FEET DOWN.' },
  roll: { wait: .24, duration: .84, hint: 'LOW ROLLER. JUMP TOWARD IT.' },
};
function trick(type, x, y, width = 2) { return { type, x: x*TS, y: y*TS, w: width*TS }; }
function trail(def, traps, flags = [], orbs = []) {
  def.traps = traps;
  def.flags = flags;
  def.extraPowerups = [...(def.extraPowerups || []), ...orbs.map(([kind,tx,ty]) => ({kind,tx,ty}))];
}
trail(MEADOW, [
  trick('thorn',12,13), trick('sweep',28,13), trick('drop',52,13),
  trick('roll',80,13), trick('double',131,13), trick('thorn',162,13), trick('drop',186,13),
], [[44,12],[120,12],[157,12],[181,12]], [['magnet',21,10],['shield',95,9]]);
trail(WHISPERWOOD, [
  trick('roll',10,15), trick('thorn',50,15), trick('drop',76,15), trick('sweep',101,15),
  trick('double',115,15), trick('roll',166,15), trick('drop',202,12),
], [[41,14],[111,14],[162,14],[193,14]], [['magnet',147,13]]);
trail(GLOWCAP, [
  trick('double',10,15), trick('thorn',34,15), trick('drop',77,15),
  trick('roll',109,15), trick('sweep',136,15), trick('thorn',211,12),
], [[31,14],[101,14],[201,11]], [['inferno',129,14]]);
trail(BRAMBLEHORN, [trick('thorn',9,17),trick('sweep',21,12),trick('roll',46,17)], [[30,16]]);
trail(SAWMILL, [
  trick('roll',11,15), trick('double',48,15), trick('drop',70,12),
  trick('sweep',98,15), trick('thorn',153,15), trick('roll',183,15), trick('double',279,15),
], [[33,14],[83,14],[150,14],[274,14]], [['chrono',57,14]]);
trail(MAGMA_SHAFT, [trick('thorn',16,60), trick('drop',9,39), trick('double',12,8)]);
trail(CRYSTAL_SANCTUM, [trick('thorn',8,17),trick('drop',34,14),trick('double',85,17)],[[39,16]]);
trail(IGNIS, [trick('thorn',8,17),trick('drop',28,14),trick('double',56,17)],[[36,16]]);
trail(SKY_RUINS, [trick('sweep',11,15),trick('roll',53,15),trick('drop',110,6),trick('double',122,15)],[[39,14]]);
trail(FROSTBITE, [trick('double',13,15),trick('drop',58,13),trick('roll',96,15)],[[68,12]]);
trail(CLOUDS, [trick('thorn',9,18),trick('sweep',55,9),trick('drop',96,11),trick('double',152,12)],[[42,17],[89,10]]);
trail(FROSTQUEEN, [trick('thorn',11,19),trick('drop',31,13),trick('double',53,14)],[[43,10]]);
trail(THUNDER_SPIRE, [trick('thorn',15,67),trick('drop',12,52),trick('double',15,30),trick('thorn',10,12)],[[15,54]]);
trail(ROOST, [trick('drop',17,17),trick('double',34,17),trick('roll',44,17)],[[36,16]]);

function setupTricks(L) {
  L.traps = L.def.traps.map(o => ({...o, seen:false, rewarded:false}));
  for (const [x,y] of L.def.flags) {
    L.checkpoints.push({x:x*TS,y:y*TS,active:false,idx:L.checkpoints.length});
  }
  L.trace = []; L.echo = null; L.lesson = null;
}
function resetTricks(L) {
  L.trace.length = 0; L.traceTick = -1;
  L.hazardTime = 0;
  L.encounterRandom = mulberry32(7331 + L.idx);
  for (const o of L.traps) { o.state = 'idle'; o.age = 0; o.box = null; o.blocked = false; }
}

function trickBounds(o) {
  const t = o.age;
  if (t < 0 || t >= TRICKS[o.type].duration) return null;
  if (o.type === 'thorn' || o.type === 'double') {
    const length = o.type === 'double' ? .53 : .83;
    const beat = t > .74 && o.type === 'double' ? t - .74 : t;
    const h = Math.round(15 * clamp(Math.min(beat, length - beat) * 13, 0, 1));
    return h < 2 ? null : {x:o.x,y:o.y-h,w:o.w,h};
  }
  if (o.type === 'drop') {
    const y = Math.min(o.y-20,o.y-94 + Math.round(520*t*t));
    return {x:o.x+o.w/2-10,y,w:20,h:20};
  }
  const y = o.y - (o.type === 'sweep' ? 47 : 18);
  return {x:o.x+22-Math.round(t*146),y,w:18,h:18};
}
function updateTricks(dt) {
  const p = player, L = level, px = p.x + 5, feet = p.y+p.h;
  if (p.dead || p.poof > 0) return;
  if (L.lesson) { L.lesson.t -= STEP; if (L.lesson.t <= 0) L.lesson = null; }
  if (L.echo && Math.hypot(px-L.echo.x, feet-L.echo.y)<12) L.echo = null;
  if (Math.floor(L.time*15) !== L.traceTick) {
    L.traceTick = Math.floor(L.time*15);
    L.trace.push({x:Math.round(px),y:Math.round(feet)});
    if (L.trace.length>16) L.trace.shift();
  }
  for (const o of L.traps) {
    const spec = TRICKS[o.type];
    if (o.state === 'idle') {
      if (px < o.x-48 || px > o.x+o.w+4 || feet < o.y-65 || feet > o.y+5) continue;
      o.state = 'active'; o.age = -spec.wait; o.seen = true;
      Sound.sfx({sweep:'highTell',drop:'fallingTell',double:'twinTell',roll:'rollTell',thorn:'lowTell'}[o.type]);
    }
    if (o.state === 'active') {
      o.age += dt;
      if (o.age >= 0 && o.age < dt) Sound.sfx('snap');
      o.box = trickBounds(o);
      const b = o.box;
      if (b && rectHit(p.x+1,p.y+1,p.w-2,p.h-1,b.x+1,b.y+1,b.w-2,b.h-1)) {
        if (p.invuln > 0 || starOn() || titanOn() || p.swoopT > 0 || p.superT > 0 || p.shield || Save.data.settings.assist) {
          if (p.shield && !p.invuln && !starOn() && !titanOn() && !p.swoopT && !p.superT && !Save.data.settings.assist) popShield();
          burst(b.x+b.w/2,b.y+5,'#ffe89f',10,65);
          o.blocked = true; o.state='done'; o.box=null;
        } else {
          killPlayer(o.type); return;
        }
      }
      if (o.age >= spec.duration) {
        if (o.type === 'drop') { dust(o.x+o.w/2,o.y,9); Sound.sfx('land'); }
        o.state='done';
      }
    }
    // Award once per encounter. Rewinding never duplicates gems or charge.
    if (o.seen && !o.rewarded && px > o.x+o.w+5 && feet <= o.y+8) {
      o.rewarded = true;
      if (!o.blocked) {
        addSuper(12);
        if (o.type === 'double' || o.type === 'roll') {
          Save.addWallet(3); stats.walletEarned += 3; Sound.sfx('gem',3);
          floatText(p.x+5,p.y-8,'+3 ◆','#84faff');
        }
      }
    }
  }
}

const LESSONS = {
  blade: 'WATCH THE BLADE. JUMP AS IT NEARS.',
  firebar: 'FOLLOW THE FLAME AROUND ITS PIVOT.',
  pit: 'HOLD JUMP FOR MORE DISTANCE.', spike: 'JUMP BEFORE THE SPIKE TIPS.',
  lava: 'LAVA! KEEP CLIMBING.', crush: 'BAIT THE CRUSHER. RUN AS IT RISES.',
  boulder: 'KEEP MOVING. JUMP THE GAPS.', saw: 'STAY AHEAD OF THE SAW.',
  spiny: 'SPIKED SHELL! LEAP OVER IT.', shot: 'WATCH THE WINDUP. DODGE THE SHOT.',
  bolt: 'MOVE OFF THE LIGHTNING MARK.', hit: 'STOMP FROM ABOVE OR USE YOUR POWER.',
  bramble: 'JUMP THE CHARGE. STOMP AFTER THE CRASH.',
  ignis: 'DODGE THE FLAMES. STOMP WHEN BLUE.',
  glacia: 'STEP OUT OF THE DIVE. STOMP THE OWL.',
  boss: 'DODGE THE DIVE. STOMP BEFORE HE LIFTS.',
};
function rememberFall(cause) {
  const L = level;
  L.echo = { x:player.x+5,y:player.y+player.h,path:L.trace.slice() };
  const key = L.arena ? L.def.bossType : cause;
  L.lesson = { t:3.5, text:TRICKS[key]?.hint || LESSONS[key] || LESSONS.hit };
}

function drawTricks() {
  const L = level;
  if (L.echo) {
    ctx.globalAlpha = .53;
    ctx.fillStyle = '#ffe4b1';
    for (const p of L.echo.path) ctx.fillRect(p.x-1,p.y-7,2,2);
    Font.draw('☠', L.echo.x,L.echo.y-14,{align:'center',color:'#ffb6a2',outline:INK});
    ctx.globalAlpha = 1;
  }
  for (const o of L.traps) {
    if (o.state === 'done' || !onScreen(o.x,o.y,125)) continue;
    const cx = o.x + o.w/2;
    const high = o.type === 'sweep', drop = o.type === 'drop';
    const y = o.y - (high ? 38 : drop ? 84 : 8);
    const moving = high || o.type === 'roll';
    const tell = o.state === 'active' && (o.age < 0 || (o.type==='double' && o.age>.53 && o.age<.74));
    const show = tell || (o.seen && o.state==='idle');
    if (o.type === 'thorn' || o.type === 'double') {
      for (let x=o.x+3;x<o.x+o.w;x+=8) {
        ctx.fillStyle=INK;ctx.fillRect(x-2,o.y-3,6,4);
        ctx.fillStyle=show?'#ff434d':'#dd5760';ctx.fillRect(x-1,o.y-4,4,4);
        ctx.fillStyle='#fff0ad';ctx.fillRect(x,o.y-4,2,1);
      }
    }
    if (show) {
      const col = tell ? '#ff5654' : '#ffbb62';
      ctx.fillStyle = col;
      if (moving) for(let i=0;i<65;i+=7)ctx.fillRect(cx-i,y,4,1);
      if (drop) for(let i=0;i<70;i+=6)ctx.fillRect(cx,y+i,2,3);
      pixelBox(ctx,cx-6,y-18,13,13,INK);
      Font.draw(moving?'◀':drop?'▼':o.type==='double'?'2':'!',cx,y-15,{color:col,align:'center',shadow:false});
    }
    const b = o.box;
    if (!b) continue;
    if (moving || drop) {
      const img = ART.burr[Math.floor(o.age * 16) % 2];
      ctx.drawImage(img.c,b.x-1,b.y-1,b.w+2,b.h+2);
    } else {
      for (let x=b.x;x<b.x+b.w;x+=8) {
        for(let i=0;i<b.h;i++) {
          const r=Math.min(3,Math.floor(i*.29));
          ctx.fillStyle=INK;ctx.fillRect(x+3-r,b.y+i,r*2+2,1);
          ctx.fillStyle=i<5?'#fff3bd':'#fc4454';ctx.fillRect(x+4-r,b.y+i,Math.max(1,r*2),1);
          if (r>1) {ctx.fillStyle='#ffab63';ctx.fillRect(x+4-r,b.y+i,1,1);}
        }
      }
    }
  }
}
