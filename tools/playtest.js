// Deterministic smoke tests against the bundled game code. No browser dependencies.
const assert = require('node:assert/strict');
const {makeGame} = require('./verify');
const {run} = makeGame();
run('buildArt()');
const count = run('LEVELS.length');
let traps = 0, checkpoints = 0;
for (let i=0;i<count;i++) {
  const L = run('Screens.now(PlayScreen,'+i+'); level');
  assert.equal(L.gemTotal,run('parseLevelGemTotal('+i+')'), 'Map gem count for level '+(i+1));
  for (const cp of L.checkpoints) {
    checkpoints++;
    const x=cp.x/16,y=cp.y/16;
    assert.ok('#I='.includes(L.def.map[y+1][x]), 'Missing floor at checkpoint '+[i+1,x,y]);
    assert.ok('.S'.includes(L.def.map[y][x]), 'Overlapping checkpoint '+[i+1,x,y]);
  }
  for (const o of L.traps) {
    traps++;
    const x=o.x/16,y=o.y/16;
    assert.match(L.def.map[y].slice(x,x+o.w/16),/^[#I()=~]+$/, 'Trap floor '+[i+1,x,y]);
    assert.doesNotMatch(L.def.map[y-1].slice(x,x+o.w/16),/[#I]/, 'Trap inside rock '+[i+1,x,y]);
  }
  run(`for (const o of level.traps) {
      for (let age=0;age<TRICKS[o.type].duration;age+=STEP) {
        const b=trickBounds({...o,age});
        if (b && solidRect(b.x,b.y,b.w,b.h)) throw Error('Obstructed trap '+[level.idx+1,o.type,o.x/16,o.y/16]);
      }
    }
    for (let frame=0;frame<50;frame++) Screens.update(STEP);
    Screens.render();
    for(const cp of level.checkpoints) {
      level.checkpoint=cp; respawnAtCheckpoint();
      if (solidRect(player.x,player.y,player.w,player.h) || !groundUnder(player)) throw Error('Unsafe checkpoint '+[level.idx+1,cp.x/16,cp.y/16]);
      Screens.update(STEP); Screens.render();
    }`);
}
console.log(count+' levels rendered, '+traps+' trap placements and '+checkpoints+' respawns checked');

run(`Screens.now(PlayScreen,0);
  for(let i=0;i<120;i++){Input.held.right=i<90;Screens.update(STEP)}
  Screens.render();`);
assert.ok(run('level.deaths===1 && level.lesson.text===TRICKS.thorn.hint && level.traps[0].seen && !player.dead && level.echo.path.length>0'));
run(`level.powerups[0].got=true; level.gems[0].got=true; respawnAtCheckpoint();`);
assert.ok(run('!level.powerups[0].got && level.gems[0].got'));
for (const type of run('Object.keys(TRICKS)')) {
  run(`level.traps=[trick('${type}',12,13)]; resetTricks(level);
    const o=level.traps[0];
    placePlayer(145,194); player.invuln=0;
    for(let i=0;i<150;i++) {
      if (o.box) {player.x=o.box.x+2;player.y=o.box.y+1;}
      updateTricks(STEP);
      if(player.dead)break;
    }`);
  assert.ok(run('player.dead && level.lesson.text===TRICKS.'+type+'.hint'),type+' needs a distinct lesson');
}
run(`Screens.now(PlayScreen,0); player.shield=true;
  for(let n=0;n<112;n++){Input.held.right=true;Screens.update(STEP)}`);
assert.ok(run('!player.dead && !player.shield && level.traps[0].blocked'));
console.log('Trap contacts, shield, retry, pickup and clue checks passed');

// Real input replay. No teleports, invulnerability, purchases or damage overrides.
const clear = run(`(()=>{
  Input.clearAll();Screens.now(PlayScreen,0);
  const jumps=[10.6,19,36,50.5,72.4,78.3,95.7,108,129.5,140,160.4,164,170,184.3,191.7,195,199.6];
  let held=0;
  for(let i=0;i<2200&&!player.dead&&!PlayScreen.cleared;i++){
    const x=(player.x+5)/16;
    Input.held.right=x<194.2 || (level.finish.hops===2 && x<204.1);
    Input.pressed.action=i%29===0 && ((x>42&&x<68)||(x>110&&x<134));
    Input.pressed.jump=false;
    if(x>=jumps[0]&&player.onGround&&fx.hitstop<=0) {
      held=32;Input.pressed.jump=true;jumps.shift();
    }
    Input.held.jump=held-->0;
    Screens.update(STEP);
  }
  return {x:player.x/16,y:player.y/16,deaths:level.deaths,time:level.time,clear:PlayScreen.cleared};
})()`);
assert.ok(clear.clear && !clear.deaths,JSON.stringify(clear));
console.log('Mossy Meadow cleared in '+clear.time.toFixed(2)+'s without dying');

run(`Input.clearAll();Screens.now(PlayScreen,0);
  for (const c of CHARACTERS) {
    setupPlayer(c.id); placePlayer(level.spawn.x,level.spawn.y);
    Screens.update(STEP);
    triggerClimberPower(1,0); Screens.render();
    addSuper(100); triggerSuper();
    if (player.superGauge>=100 || !player.superT) throw Error(c.id+' super');
    Screens.render();
  }
  for(const kind of Object.keys(POWERS)) {
    grantPower(kind);updatePowerups(STEP);Screens.render();
    if(kind==='shield'?!player.shield:player.power.kind!==kind) throw Error(kind);
    endPower(true);
  }`);
console.log('Climber, super and orb checks passed');

// Complete Boss Rush through inputs only. Each pattern sets a spacing band and
// the reaction distance/hold time for jumping a projectile or ground wave.
const rush = run(`(()=>{
  Input.clearAll();
  Save.data.char='mossy';
  PlayScreen.startBossRush();
  const patterns = {
    bramble: [80,128,26,40,68],
    ignis: [94,120,27,14,70],
    glacia: [111,162,11,21,29],
    boss: [80,128,26,40,68],
  };
  let jump=0;
  const defeated=[];
  for (let frame=0;frame<12000;frame++) {
    Input.poll();
    const a=level.arena, p=player, b=enemies.find(e=>e.isBoss);
    if (b && b.alive && a && Screens.top===PlayScreen) {
      const [away,close,hold,dist,before]=patterns[b.type];
      const dx=b.x+b.w/2-p.x-5, d=Math.abs(dx);
      const escape=p.x<a.x+165?1:-1;
      const danger=level.projectiles.some(o=>Math.abs(o.x-p.x)<dist&&Math.abs(o.y-p.y)<29&&(o.x-p.x)*o.vx<0);
      let dir=0;
      if (b.state==='stunned') dir=d>43?Math.sign(dx):0;
      else if (b.state==='aim'||b.state==='dive') dir=b.type==='glacia'?0:escape;
      else if (b.state==='charge') dir=Math.sign(dx);
      else if (['patrol','stalk','hover','hurt','recover'].includes(b.state)) {
        if (p.x<a.x+45||p.x>a.x+a.w-38) dir=escape;
        else if (d<away) dir=-Math.sign(dx);
        else if (d>close) dir=Math.sign(dx);
      }
      const leap=danger||(b.state==='charge'&&d<63)||(b.state==='leap'&&b.vy>90)||(b.state==='dive'&&b.y>p.y-before);
      Input.pressed.jump=p.onGround&&leap;
      if (Input.pressed.jump) jump=hold;
      Input.held.jump=jump-->0;
      Input.pressed.action=b.state==='stunned'&&d<85&&p.abilCd<=0;
      Input.pressed.super=p.superGauge===100&&d<110&&b.state!=='hurt';
      if (Input.pressed.action) dir=dx<0?-1:1;
      Input.held.right=dir===1; Input.held.left=dir===-1;
      if (frame%40===0) Screens.render();
    }
    Screens.update(STEP);
    if (p.dead) throw Error('Died against '+b.type+' with '+b.hp+' HP remaining');
    if (b && !b.alive && !defeated.includes(b.type)) defeated.push(b.type);
    if (PlayScreen.cleared && PlayScreen.result.bossRush) break;
  }
  return defeated;
})()`);
assert.deepEqual(rush,['bramble','ignis','glacia','boss']);
console.log('Boss Rush cleared with Mossy through inputs only');
