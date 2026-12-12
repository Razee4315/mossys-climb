// =====================================================================
//  LEVELS — hand-built from horizontal / vertical segments
// ---------------------------------------------------------------------
//  #  ground        =  one-way plank   I  ice        X  cracked ground (collapses!)
//  %  fake wall     C  crumble block   L  lava       ^ v < >  spikes
//  P  start         S  checkpoint      F  finish     *  gem     +  heart
//  ?  sign          T  spring          H/V moving platform (2 wide)  :  platform stop
//  K  crusher 2x2   !  stalactite
//  B beetle  N spiny  Y bat  Q snapper plant  W wasp  U wasp (vertical)  G slime  M gem mimic  D boss
//  A boar  { bomb beetle  ; ghost  , lava leaper (sits in lava)  ` grumble cloud  _ penguin
//  O saw  Z saw on a horizontal rail  J saw on a vertical rail  E fire bar  R cannon
//  ( ) conveyor belt (left / right)  [ ] beat blocks (red / blue)  ~ puff cloud  | updraft
//  @ star  & shield  " wings  $ magnet  0 chrono  / inferno  } titan  - golden relic
//  1-9  event trigger zones      a-z (not v)  event markers
// =====================================================================

// pad a segment with sky rows on top so it is exactly h rows tall
function seg(h, rows, name) {
  const w = rows[0].length;
  rows.forEach((r, i) => { if (r.length !== w) throw new Error(`segment ${name} row ${i} width ${r.length} != ${w}: "${r}"`); });
  if (rows.length > h) throw new Error(`segment ${name} too tall (${rows.length} > ${h})`);
  return Array(h - rows.length).fill('.'.repeat(w)).concat(rows);
}
// join segments left-to-right
function hjoin(h, segs) {
  const out = Array(h).fill('');
  segs.forEach((s, i) => seg(h, s, i).forEach((r, y) => (out[y] += r)));
  return out;
}
// stack segments top-to-bottom (all must share a width)
function vstack(segs) {
  const w = segs[0][0].length;
  const out = [];
  segs.forEach((s, i) => s.forEach((r, y) => { if (r.length !== w) throw new Error(`vstack seg ${i} row ${y} width ${r.length} != ${w}: "${r}"`); out.push(r); }));
  return out;
}
const solid = (w, n = 1) => Array(n).fill('#'.repeat(w));


// ---------------------------------------------------------------------
//  MOSSY MEADOW — learn the ropes (and meet a very shy flag)
// ---------------------------------------------------------------------
const MEADOW = {
  name: 'MOSSY MEADOW', theme: 'meadow', par: 75,
  crystals: [[72, 10], [100, 7]], rings: [[34, 8], [62, 7], [92, 6], [151, 8]],
  // Append the new pickups after the original IDs so saved gem collections stay valid.
  extraGems: [[11,10],[13,9],[15,10],[32,9],[35,6],[61,8],[65,6],[69,8],[149,9],[153,8]],
  extraEnemies: [{ type: 'hopper', tx: 65, ty: 12 }],
  blurb: 'WATCH THE RED BUDS.',
  signs: [
    'MOVE ◀ ▶   JUMP {jump}   POWER {action}',
    'HOLD {jump} FOR HEIGHT. NEAR A GOLD RING, PRESS {action} TO VAULT.',
    'STOMP BEETLES OR USE {action}. RED BUDS ARE DEADLY.',
    'SPIKES COST YOU A ♥ AND HOP YOU BACK TO SAFE GROUND.',
    'FLAGS ARE CHECKPOINTS. THEY ALSO REFILL YOUR ♥.',
    'JUMP UP THROUGH PLANKS. {drop} TO DROP BACK DOWN.',
    'GLOWING ORBS GIVE YOU A SUPER POWER. GRAB THE STAR, THEN BONK EVERYTHING!',
    'THE GOLDEN FLAG ENDS THE LEVEL. JUST WALK UP AND TOUCH IT!',
  ],
  events: [
    { type: 'ambush', trigger: '1', marker: 'a', enemy: 'beetle', msg: 'BEETLE PARADE!', col: '#ff9a5a' },
    { type: 'flagRun', markers: ['f', 'g'], lines: ['NOPE!', 'CATCH ME!'] },
  ],
  map: hjoin(18, [
    [ // start
      '..............',
      '..............',
      '..P...?.......',
      ...solid(14, 5),
    ],
    [ // first hops
      '................',
      '......*.*.......',
      '.....*....*.....',
      '................',
      '.......##.......',
      ...solid(16, 5),
    ],
    [ // a high route teaches how to swing over the tall step
      '....===.........',
      '........*.*.....',
      '.........*......',
      '.===....###.....',
      '........###.....',
      '..?.....###.....',
      ...solid(16, 5),
    ],
    [ // beetles below, a three-step shortcut above
      '.................===',
      '....................',
      '.............===....',
      '...........*........',
      '..?.......B.........',
      ...solid(20, 5),
    ],
    [ // spike pit
      '...===............',
      '..................',
      '........*.........',
      '..?...............',
      '#######...########',
      '#######^^^########',
      ...solid(18, 3),
    ],
    [ // checkpoint and planks
      '....................',
      '...............*....',
      '.............====...',
      '....................',
      '..........====......',
      '....................',
      '.?.S...?....+.......',
      ...solid(20, 5),
    ],
    [ // star parade: grab the star... then here come the beetles
      '................................',
      '......@...........a...a...a...a.',
      '.....===........................',
      '..........1.....................',
      '..?.......1.....................',
      ...solid(32, 5),
    ],
    [ // cracked ground drops into a gem cave
      '......................',
      '................===...',
      '...........===........',
      '......................',
      '......................',
      '#####XXXXX############',
      '####............######',
      '####.*.*.*.*.*-%%#####',
      ...solid(22, 2),
    ],
    [ // hill with a beetle on top
      '........................',
      '............*.B.*.......',
      '............######......',
      '..........##########....',
      '........##############..',
      ...solid(24, 5),
    ],
    [ // the flag that runs away
      '............................',
      '......................g.....',
      '.....................####...',
      '............................',
      '.................====.......',
      '............f...............',
      '...........####.............',
      '............................',
      '..?..F......................',
      ...solid(28, 5),
    ],
  ]),
};

// place rectangles / strings by coordinate (used for the tall vertical levels)
function build(w, h, fn) {
  const g = Array.from({ length: h }, () => Array(w).fill('.'));
  const b = {
    fill(x, y, ww, hh, ch = '#') {
      for (let j = y; j < y + hh; j++) for (let i = x; i < x + ww; i++) {
        if (i < 0 || j < 0 || i >= w || j >= h) throw new Error(`build: ${i},${j} is outside ${w}x${h}`);
        g[j][i] = ch;
      }
    },
    put(x, y, s) { [...s].forEach((ch, i) => { if (ch !== ' ') b.fill(x + i, y, 1, 1, ch); }); },
  };
  fn(b);
  return g.map((r) => r.join(''));
}
const empty = (w, n) => Array(n).fill('.'.repeat(w));

// ---------------------------------------------------------------------
//  WHISPERWOOD — wall jumps, springs, canopy and an ambush
// ---------------------------------------------------------------------
const WHISPERWOOD = {
  name: 'WHISPERWOOD', theme: 'forest', par: 110,
  crystals: [[22, 11]], boosts: [[49, 12, 105, -320]],
  extraEnemies: [{ type: 'thorner', tx: 97, ty: 14 }],
  blurb: 'WALL JUMPS, SPRINGS\nAND SNAPPY PLANTS.',
  signs: [
    'WALL JUMP! JUMP INTO A WALL, THEN PRESS {jump} AGAIN TO KICK OFF IT. ZIG-ZAG UP!',
    'SPRINGS LAUNCH YOU SKY-HIGH. LAND ON ONE!',
    'SNAPPER PLANTS SPIT SEEDS. HOP OVER THEM, THEN BONK THE PLANT.',
    'BOARS CHARGE WHEN THEY SPOT YOU. JUMP OVER - LET THEM BONK INTO THE STUMP!',
    "MOSSY STONES CRUMBLE UNDER YOUR FEET. DON'T STOP RUNNING!",
  ],
  events: [{ type: 'ambush', trigger: '1', marker: 'a', enemy: 'beetle', msg: 'AMBUSH!', col: '#ff5a5a' }],
  map: hjoin(20, [
    ['............', '.P..........', ...solid(12, 5)],
    [ // wall-jump chimney
      '..................',
      '..........*.......',
      '..................',
      '........#...######',
      '........#.*.######',
      '........#.==######',
      '........#...######',
      '........#.*.######',
      '.......===..######',
      '...?........######',
      ...solid(18, 5),
    ],
    [ // plateau with a hidden room, then a spring to the canopy
      '..............*.......',
      '######.......=====....',
      '######..............*.',
      '######................',
      '######................',
      '######................',
      '##...%................',
      '##*-*%...?....T.......',
      ...solid(22, 5),
    ],
    [ // canopy planks guarded by wasps
      '.....W..........W.........',
      '..*.....*...*.......*..*..',
      '=====...=====...=====...==',
      ...empty(26, 5),
      '...."....Q.......T........',
      ...solid(26, 5),
    ],
    ['..S..?....Q...', ...solid(14, 5)],
    [ // boar meadow: a stump to crash into
      '............................',
      '..........*..}..*...........',
      '##..........................',
      '##?..................A......',
      ...solid(28, 5),
    ],
    [ // moving platform over spikes
      '........................',
      '......*....*....*.......',
      '........................',
      '..:H.................:..',
      '........................',
      '###..................###',
      '###..................###',
      '###..................###',
      '###^^^^^^^^^^^^^^^^^^###',
      ...solid(24, 1),
    ],
    [ // crumbling bridge
      '......*...*...*.....',
      '....................',
      '...?................',
      '####CCCCCCCCCCCC####',
      ...Array(4).fill('####............####'),
    ],
    [ // the quiet clearing...
      ...empty(28, 4),
      '..............a...a...a.....',
      ...empty(28, 1),
      '........1...................',
      '........1.......*...*.......',
      '........1...................',
      '........1................G..',
      ...solid(28, 5),
    ],
    [
      '..........*.........',
      '.........###........',
      '....+...#####.......',
      '.......#######...F..',
      ...solid(20, 5),
    ],
  ]),
};

// ---------------------------------------------------------------------
//  GLOWCAP CAVERNS — darkness, bats, falling rocks... and RUN
// ---------------------------------------------------------------------
const GLOWCAP = {
  name: 'GLOWCAP CAVERNS', theme: 'cave', par: 120,
  crystals: [[42, 10], [58, 11]],
  extraEnemies: [{ type: 'shielder', tx: 81, ty: 14 }],
  blurb: 'DARK CAVES. SOMETHING\nBIG IS ROLLING...',
  signs: [
    "IT'S DARK DOWN HERE. GLOWING MUSHROOMS AND GEMS LIGHT THE WAY.",
    'WATCH THE CEILING... AND NEVER STOMP A SPIKY HEDGEHOG!',
    'BOMB BEETLES! STOMP ONE TO LIGHT IT, THEN KICK IT AT THAT CRACKED WALL.',
    'HEAR THAT RUMBLE? KEEP YOUR LEGS READY...',
  ],
  events: [
    { type: 'dark', trigger: '2', level: 0.94, msg: 'LIGHTS OUT!', col: '#c08aff' },
    { type: 'dark', trigger: '3', restore: true, msg: 'LIGHT AGAIN!', col: '#7aff9a' },
    { type: 'boulder', trigger: '4', marker: 'o', dir: 1, msg: 'RUN!!!', col: '#ff5a3a' },
  ],
  map: hjoin(20, [
    [...solid(12, 3), ...empty(12, 11), '.P...?......', ...solid(12, 5)],
    [ // stalactites and a hedgehog
      ...solid(24, 8),
      '......!.....!.....!.....',
      ...empty(24, 4),
      '........*.......*.......',
      '...?...........N........',
      ...solid(24, 5),
    ],
    [ // ledges over a spike chasm, bats above
      ...solid(26, 3),
      '......Y.........Y.........',
      '..........................',
      '..............*...........',
      '..........................',
      '..........................',
      '.............===..........',
      '........*.........*.......',
      '........===.......===.....',
      '..........................',
      '...===................===.',
      '..........................',
      '..........................',
      '##......................##',
      '##......................##',
      '##......................##',
      '##^^^^^^^^^^^^^^^^^^^^^^##',
      ...solid(26, 1),
    ],
    [...solid(16, 3), ...empty(16, 8), '..........2.....', '..........2.....', '..........2.....', '..S...&...2.....', ...solid(16, 5)],
    [ // in the dark
      ...solid(30, 3),
      ...empty(30, 5),
      '......................;.......',
      ...empty(30, 1),
      '..............................',
      '......*.*.........*...........',
      '..............................',
      '..............#####...........',
      '..............#####.......N...',
      '######...###########...#######',
      '######...###########...#######',
      '######...###########...#######',
      '######^^^###########^^^#######',
      ...solid(30, 1),
    ],
    [ // light returns; cracked floor over a tunnel
      ...solid(22, 3),
      ...empty(22, 7),
      '......................',
      '...3..................',
      '...3..................',
      '...3..................',
      '...3.....*............',
      '########XXXXX##..#####',
      '#######..........#####',
      '#######-*.0.*...T#####',
      ...solid(22, 2),
    ],
    [ // a bomb beetle and a suspicious crack in the rock
      ...solid(22, 3),
      ...empty(22, 9),
      '...............#######',
      '...............XX*.*.#',
      '...?....{......XX....#',
      ...solid(22, 5),
    ],
    [...solid(12, 3), ...empty(12, 11), '...S..+.?...', ...solid(12, 5)],
    [ // the boulder run
      ...solid(40, 3),
      ...empty(40, 7),
      '.....4..................................',
      '.....4....*.......*.......*.............',
      'o....4..............................####',
      '.....4..............................####',
      '.....4..............................####',
      '##########.#######.#######.#############',
      '##########^#######^#######^#############',
      ...solid(40, 3),
    ],
    [...solid(16, 3), ...empty(16, 8), '......*....F....', ...solid(16, 8)],
  ]),
};

// ---------------------------------------------------------------------
//  MAGMA SHAFT — climb before the lava catches you
// ---------------------------------------------------------------------
const MAGMA_SHAFT = {
  name: 'MAGMA SHAFT', theme: 'magma', par: 100, vertical: true,
  crystals: [[12, 61], [9, 42]], boosts: [[8, 50, -65, -345], [11, 28, 100, -335]],
  extraEnemies: [{ type: 'magmaroll', tx: 7, ty: 53 }],
  blurb: 'CLIMB! THE LAVA\nWILL NOT WAIT.',
  signs: ["IT'S GETTING VERY WARM DOWN HERE... BETTER START CLIMBING. FAST. (THAT BUBBLE ORB IS A SHIELD!)"],
  events: [{ type: 'rise', trigger: '1', speed: 22, stopRow: 9, msg: 'THE LAVA IS RISING!', col: '#ff7a3a' }],
  map: build(24, 72, (b) => {
    b.fill(0, 0, 1, 72); b.fill(23, 0, 1, 72); b.fill(0, 69, 24, 3);
    b.put(1, 68, 'P   ?   &   +');
    b.put(16, 35, 'E'); b.put(22, 10, 'R');
    b.put(3, 66, '====');
    b.put(8, 63, '====');
    b.fill(1, 62, 22, 1, '1');
    b.put(13, 60, '======'); b.put(16, 59, '*');
    b.put(10, 57, 'CCCC'); b.put(11, 56, '*');
    b.fill(1, 54, 4, 1); b.put(5, 54, '====='); b.put(8, 53, 'S');
    b.fill(4, 42, 2, 10); // chimney pillar
    b.put(8, 51, '===='); b.put(6, 48, '==='); b.put(7, 45, '===');
    b.put(1, 52, '==='); b.put(1, 49, '===');
    b.put(4, 47, '-%'); // side pocket entered from the eastern ledge
    b.put(2, 48, '*'); b.put(2, 45, '*'); b.put(4, 41, '*');
    b.put(8, 39, '===='); b.put(13, 36, '===='); b.put(15, 35, '*');
    b.put(18, 33, '===='); b.put(20, 32, '*');
    b.put(12, 30, '===='); b.put(14, 29, '*');
    b.put(13, 27, '===');
    b.fill(17, 24, 5, 2); b.put(19, 23, 'S'); b.put(19, 26, 'Y');
    b.put(11, 21, 'CCCC');
    b.put(5, 18, '===='); b.put(6, 17, 'T'); b.put(6, 15, '*'); b.put(6, 12, '*');
    b.put(3, 11, '======');
    b.put(11, 8, '====');
    b.fill(15, 6, 9, 2); b.put(20, 5, 'F'); b.put(20, 4, '*');
  }),
};

// ---------------------------------------------------------------------
//  SKY RUINS — guardians, traps and a very shaky afternoon
// ---------------------------------------------------------------------
const SKY_RUINS = {
  name: 'SKY RUINS', theme: 'ruins', par: 130,
  rings: [[83, 2], [98, 2]],
  extraEnemies: [{ type: 'shielder', tx: 37, ty: 14 }, { type: 'thorner', tx: 55, ty: 14 }],
  blurb: 'ANCIENT TRAPS AND\nSHAKY GROUND.',
  signs: [
    'ANCIENT RUINS! STONE GUARDIANS SLAM DOWN ON ANYONE WHO LINGERS BELOW. KEEP MOVING!',
    'SOME RUIN WALLS ARE NOT AS SOLID AS THEY LOOK...',
  ],
  events: [
    { type: 'spikes', trigger: '1', marker: 's', delay: 0.45, msg: 'TRAP!', col: '#ff5a5a' },
    { type: 'quake', trigger: '2', duration: 6, msg: 'EARTHQUAKE!', col: '#ffb05a' },
    { type: 'spikes', trigger: '3', marker: 'u', delay: 0.3, msg: 'NOT SO FAST!', col: '#ff5a5a' },
  ],
  map: hjoin(20, [
    ['............', '.P..?.......', ...solid(12, 5)],
    [ // guardian hall
      ...solid(26, 3),
      '......K......K......K.....',
      ...empty(26, 4),
      '...*.....*......*......*..',
      ...solid(26, 5),
    ],
    [ // a quiet stretch of floor...
      '...1................',
      '...1................',
      '...1.......*........',
      '...1.....sss........',
      ...solid(20, 5),
    ],
    [ // elevator up the tower, secret room inside
      '.................W........',
      '..........................',
      '...........:.....*..Q.....',
      '..............############',
      '..............############',
      '..............%%%.*.-.*.##',
      '..............%%%.......##',
      '..............############',
      '..............############',
      '..............############',
      '..............############',
      '..S..?.....V..############',
      ...solid(26, 5),
    ],
    [ // sky crossing
      '..........................',
      '........*......U.*........',
      '......................R.M.',
      'H.....................####',
      ...Array(13).fill('......................####'),
    ],
    [ // down the stairs into the quake
      '####....................',
      '####....................',
      '####....................',
      '########................',
      '########................',
      '########......2.........',
      '############..2.}..*....',
      '############..2.........',
      '############..2..+.....Q',
      '################..######',
      '################..######',
      '################^^######',
      ...solid(24, 2),
    ],
    [ // last guardians
      ...solid(22, 2),
      '....K.......K.........',
      '.......*......*.......',
      '...........3..........',
      '...........3..........',
      '.S....{....3....uuF...',
      ...solid(22, 5),
    ],
  ]),
};

// ---------------------------------------------------------------------
//  FROSTBITE PEAKS — ice, wind and an avalanche
// ---------------------------------------------------------------------
const FROSTBITE = {
  name: 'FROSTBITE PEAKS', theme: 'ice', par: 120,
  boosts: [[49, 12, 125, -260], [124, 10, 110, -265]],
  extraEnemies: [{ type: 'frostwisp', tx: 58, ty: 10 }],
  blurb: 'SLIPPERY ICE AND\nWILD MOUNTAIN WIND.',
  signs: [
    'ICE IS SLIPPERY! LET GO EARLY TO STOP IN TIME. PENGUINS LOVE IT...',
    'THE WIND UP HERE IS WILD. WATCH FOR THE ◀◀ ▶▶ ARROWS BEFORE A GUST.',
  ],
  events: [
    { type: 'weather', trigger: '1', gusts: true, msg: 'THE WIND PICKS UP!', col: '#bfe4ff' },
    { type: 'weather', trigger: '2', gusts: false },
    { type: 'boulder', trigger: '2', marker: 'o', dir: 1, snow: true, msg: 'AVALANCHE!!', col: '#ffffff' },
    { type: 'weather', trigger: '3', gusts: true },
  ],
  map: hjoin(20, [
    ['.P..?.......', ...solid(12, 5)],
    [ // ice field
      '........*.......*.......*...',
      '............................',
      '............_.......___.....',
      'IIIIIII...IIIIIII...IIIIIIII',
      '#######...#######...########',
      '#######...#######...########',
      '#######^^^#######^^^########',
      ...solid(28, 1),
    ],
    [ // windy ledges
      '.....1......*......*......',
      '.."..1..0.................',
      '.....1....###....###...###',
      '..S?.1....................',
      ...Array(5).fill('########..................'),
    ],
    [ // avalanche run
      'o.............................',
      '.....2........................',
      '.....2........................',
      '.....2....*.......*.......*...',
      '########......................',
      '################..............',
      '####################.####.####',
      '####################^####^####',
      ...solid(30, 3),
    ],
    ['......*.........', '......##########', '......%%....####', '......%%..-.####', ...solid(16, 5)],
    [ // icy summit steps
      '......................F...',
      '..................*..#####',
      '.....................#####',
      '.................III.#####',
      '....3................#####',
      '....3........III.....#####',
      '..S.3......*.........#####',
      '######CCCCCC.........#####',
      ...Array(7).fill('######...............#####'),
    ],
  ]),
};

// ---------------------------------------------------------------------
//  THUNDER SPIRE — a tower climb in a lightning storm
// ---------------------------------------------------------------------
const THUNDER_SPIRE = {
  name: 'THUNDER SPIRE', theme: 'storm', par: 140, vertical: true,
  crystals: [[16, 60], [10, 37], [13, 10]],
  extraEnemies: [{ type: 'frostwisp', tx: 9, ty: 29 }],
  blurb: 'A TOWER IN THE STORM.\nMIND THE LIGHTNING!',
  signs: ["LIGHTNING STRIKES WHERE THE YELLOW MARKS FLASH. DON'T STAND ON THEM! (GRUMBLE CLOUDS CAN BE BONKED.)"],
  weather: { lightning: true },
  events: [
    { type: 'weather', trigger: '2', gusts: true, msg: 'STORM WINDS!', col: '#bfe4ff' },
    { type: 'flagRun', markers: ['f'], lines: ['TOO SLOW!', 'OVER HERE!'] },
  ],
  map: build(24, 76, (b) => {
    b.fill(0, 0, 1, 76); b.fill(23, 0, 1, 76); b.fill(0, 73, 24, 3);
    b.put(2, 72, 'P  ?  &');
    b.put(7, 18, 'E'); b.put(22, 38, 'R'); b.put(10, 30, '`');
    b.put(8, 70, '===='); b.put(9, 69, '*');
    b.put(14, 67, '====');
    b.put(18, 64, '=====');
    b.fill(18, 45, 2, 17); // chimney pillar
    b.put(14, 61, '===='); b.put(12, 58, '===='); b.put(14, 55, '====');
    b.put(11, 52, '===='); b.put(14, 49, '===='); b.put(15, 46, '===');
    b.put(16, 45, '0'); b.put(18, 49, '%-'); b.put(20, 50, '===');
    b.put(21, 58, '*'); b.put(21, 52, '*'); b.put(21, 47, '*');
    b.put(12, 42, '====');
    b.fill(1, 40, 22, 1, '2');
    b.put(7, 39, 'CCC');
    b.fill(1, 36, 4, 2); b.put(2, 35, 'S');
    b.put(5, 34, '==='); b.put(10, 32, '===='); b.put(15, 30, '====');
    b.put(4, 33, ':H'); b.put(19, 33, ':');
    b.put(11, 31, '*');
    b.fill(20, 30, 3, 2); b.put(21, 29, '+');
    b.fill(14, 28, 4, 1); b.put(16, 22, 'K');
    b.put(9, 25, '===='); b.put(10, 24, '*');
    b.put(3, 22, '===='); b.put(4, 21, 'T'); b.put(4, 18, '*');
    b.put(2, 15, '======');
    b.put(9, 12, '===='); b.put(10, 11, '*');
    b.put(14, 9, '====');
    b.fill(18, 7, 5, 2); b.put(21, 6, 'F');
    b.fill(1, 7, 5, 2); b.put(3, 6, 'f'); b.put(2, 6, '*');
    b.put(10, 7, 'H');
    b.put(12, 4, '*');
  }),
};

// ---------------------------------------------------------------------
//  Boss rooms share a 24 x 13 camera frame and a four-tile-high entrance.
//  The full-height trigger sits inside the gate so jumping through wakes the boss.
// ---------------------------------------------------------------------
function placeArena(b, gateX, bossY, platformHeight) {
  b.put(gateX - 6, 16, '+ S');
  b.fill(gateX, 0, 1, 13);
  b.put(gateX, 4, 'q');
  b.put(gateX - 1, 4, '#'); // keep the camera marker backed by a solid tile
  b.fill(gateX, 13, 1, 4, 'g');
  b.fill(gateX + 2, 0, 1, 17, '9');
  b.put(gateX + 4, 17 - platformHeight, '====');
  b.put(gateX + 16, 17 - platformHeight, '====');
  b.put(gateX + 13, bossY, 'D');
  b.put(gateX + 23, 16, 'p');
}

const ROOST = {
  name: "STORMBEAK'S ROOST", theme: 'summit', par: 155, music: 'storm',
  bossType: 'boss', isBossLevel: true,
  crystals: [[23, 12], [55, 11]], boosts: [[31, 13, 115, -245]],
  extraEnemies: [{ type: 'shielder', tx: 40, ty: 16 }],
  blurb: 'THE SUMMIT.\nFACE STORMBEAK.',
  signs: [
    'THE SUMMIT! ONE LAST GAUNTLET STANDS BETWEEN YOU AND THE NEST.',
    "STORMBEAK IS DIZZY AFTER EVERY DIVE. THAT'S YOUR CHANCE: BONK IT ON THE HEAD!",
  ],
  events: [{ type: 'arena', trigger: '9', from: 'q', to: 'p', gate: 'g' }],
  map: build(88, 20, (b) => {
    b.fill(0, 17, 88, 3);
    // the gauntlet: a saw, a fire bar, beat blocks over spikes, a grumble cloud
    b.put(1, 16, 'P  ?'); b.put(9, 16, 'O'); b.put(9, 12, '*');
    b.fill(13, 14, 3, 3); b.put(14, 13, 'E'); b.put(14, 10, '*');
    b.put(19, 12, '*'); b.fill(20, 17, 12, 1, '^');
    b.fill(24, 17, 3, 1); // safe footing between beat cycles
    b.put(21, 14, '[['); b.put(25, 14, ']]'); b.put(29, 14, '[['); b.put(27, 11, '*');
    b.put(36, 9, '`'); b.put(37, 16, '/');
    // the nest
    b.put(46, 16, '?');
    b.fill(48, 15, 3, 2); b.put(49, 14, '*');
    b.fill(52, 13, 3, 4); b.put(53, 12, '*'); b.put(52, 16, '%-#');
    b.fill(56, 15, 3, 2); b.put(57, 14, '*');
    b.put(59, 14, '&');
    placeArena(b, 64, 8, 3);
  }),
};

// ---------------------------------------------------------------------
//  TIMBERLINE SAWMILL — belts, blades, bombs... and the BIG SAW
// ---------------------------------------------------------------------
const SAWMILL = {
  name: 'TIMBERLINE SAWMILL', theme: 'sawmill', par: 150,
  boosts: [[75, 11, 120, -260], [226, 12, 140, -255]],
  extraEnemies: [{ type: 'shielder', tx: 55, ty: 14 }],
  blurb: 'AN OLD MILL THAT\nNEVER STOPPED RUNNING.',
  signs: [
    'THE OLD SAWMILL STILL RUNS ALL BY ITSELF. MIND THE BLADES!',
    'SAW BLADES BITE. JUMP CLEAN OVER THEM.',
    'CONVEYOR BELTS PUSH YOU AROUND. KEEP YOUR FEET MOVING!',
    'BOMB BEETLES! STOMP ONE, THEN KICK IT AWAY... OR RUN.',
    'CANNONS FIRE IRON BALLS. JUMP THEM - OR STOMP ONE FOR A BIG BOUNCE!',
    'A STAR ORB! GRAB IT AND NOTHING CAN STOP YOU FOR A FEW SECONDS.',
    "HEAR THAT? THE BIG SAW IS WAKING UP... RUN, AND DON'T LOOK BACK!",
  ],
  events: [{ type: 'chase', trigger: '5', marker: 'w', stop: 'x', speed: 80, msg: 'THE BIG SAW!!', col: '#ff5a3a' }],
  map: hjoin(20, [
    ['..............', '.P...?........', ...solid(14, 5)],
    [ // half-buried blades
      '....................',
      '........*.*.........',
      '....................',
      '.?......O.....O.....',
      ...solid(20, 5),
    ],
    [ // belts that push you back toward a blade
      '........................',
      '.........*....*....*....',
      '........................',
      '...?....................',
      '##O#((((((((((((((((####',
      ...solid(24, 4),
    ],
    [ // a blade sweeps the floor: take the planks, or time it
      '..........................',
      '.....*......*......*......',
      '..........................',
      '....====...====...====....',
      '..........................',
      '..:Z..................:...',
      ...solid(26, 5),
    ],
    [ // log deck: a bomb beetle, crumbly logs and a boar
      '..............................',
      '.....######........*..*.......',
      '.....#...%%.......CCCCCC......',
      '.....#.-.%%...................',
      '.?...######.{..........A......',
      ...solid(30, 5),
    ],
    ['............', '..S..?./....', ...solid(12, 5)],
    [ // cannon alley over the spike pits
      '..............................',
      '.....*.......*.......*........',
      '..............................',
      '.............................R',
      '##....###....###....##########',
      '##....###....###....##########',
      '##....###....###....##########',
      '##^^^^###^^^^###^^^^##########',
      ...solid(30, 1),
    ],
    [ // star power on a runaway belt full of critters
      '..................................',
      '..................................',
      '...@..............................',
      '..===.............................',
      '..................................',
      '..?.....B....A.....{....B....A....',
      '########))))))))))))))))))########',
      ...solid(34, 4),
    ],
    [ // bobbing blades
      '........................',
      '........................',
      '.....:....*...:..*......',
      '........................',
      '........................',
      '..S..J........J.......?.',
      ...solid(24, 5),
    ],
    [ // THE BIG SAW
      '............................................................',
      '............................................................',
      '............................................................',
      '..5.............*.........*.............*...........*.......',
      '..5.........................................................',
      '..5...........................##............................',
      'w.5...........................##...........A.........x......',
      '##########))))))))))))CCCC########....))))))))))))##########',
      '######################....########^^^^######################',
      '######################^^^^##################################',
      ...solid(60, 2),
    ],
    ['................', '....+.....F.....', ...solid(16, 5)],
  ]),
};

// ---------------------------------------------------------------------
//  CLOUD GARDEN — melting clouds, updrafts and beat blocks
// ---------------------------------------------------------------------
const CLOUDS = {
  name: 'CLOUD GARDEN', theme: 'clouds', par: 140,
  crystals: [[24, 13], [78, 8]], rings: [[29, 10], [75, 5]],
  boosts: [[16, 15, 130, -250], [138, 9, 125, -255]],
  extraEnemies: [{ type: 'hopper', tx: 130, ty: 11 }],
  blurb: 'SOFT CLOUDS, HARD\nLANDINGS.',
  signs: [
    'CLOUD GARDEN! FLUFFY CLOUDS MELT A MOMENT AFTER YOU LAND. HOP, HOP, HOP!',
    'WARM AIR RISES. STEP INTO THE UPDRAFT AND RIDE IT UP!',
    'RED AND BLUE BLOCKS SWAP PLACES ON THE BEAT. LISTEN FOR THE TICKS... THEN JUMP!',
    'WHAT A LOVELY, STURDY CLOUD BRIDGE. NOTHING COULD POSSIBLY GO WRONG.',
    'WINGS! TAP {jump} IN THE AIR TO FLAP. THE HIGH GEMS ARE YOURS!',
  ],
  events: [{ type: 'dissolve', trigger: '6', from: 'd', to: 'e', delay: 0.35, stagger: 0.04, msg: 'UH OH...', col: '#ffffff' }],
  map: hjoin(22, [
    ['..............', '.P..?.........', ...solid(14, 4)],
    [ // melting stepping stones
      '.....*......*......*....',
      '...........~~~..........',
      '...~~~~...........~~~...',
      ...empty(24, 5),
    ],
    [ // the first updraft
      '......................',
      '...........*..*.......',
      '........||............',
      '........||............',
      '........||.###########',
      ...Array(7).fill('........||.###########'),
      '.?......||.###########',
      ...Array(4).fill('########||.###########'),
    ],
    [ // beat blocks over the void
      '............................',
      '.......*.......*.......*....',
      '............................',
      '..S..?......................',
      '######[[..]]..[[..]]..[[..##',
      ...Array(2).fill('######....................##'),
      '######...====....====..===##',
      ...Array(8).fill('######....................##'),
    ],
    [ // the bridge...
      '....................................',
      '....................................',
      '............6.......................',
      '............6.......................',
      '..?.........6.......................',
      '###~~~~~~~~~~~~~~~~~~~~~~~~~~~......',
      '...d.........................e######',
      '...........................#########',
      '..................`........#########',
      '...........................#########',
      '........................############',
      '......*.....*.........*.############',
      '........................%%-#########',
      ...solid(36, 3),
    ],
    [ // wings over the floating islands
      '..........*.....*.....*.......',
      '..............................',
      '..........W...................',
      '...................U..........',
      '..............................',
      '.S.."..?......T...............',
      '#########...######...#########',
      ...Array(9).fill('#########...######...#########'),
    ],
    ['................', '..+.......F.....', ...solid(16, 10)],
  ]),
};

// The lower path threads under roots. The upper path gives room to leap over
// the beetles and a view of the ring above the old king's gate.
const BRAMBLEHORN = {
  name: "BRAMBLEHORN'S HOLLOW", theme: 'hollow', par: 120,
  bossType: 'bramble', isBossLevel: true,
  blurb: 'UNDER THE ROOTS,\nA CROWN OF THORNS.',
  signs: ['THE OLD KING WORE A PATH THROUGH THESE ROOTS.', 'ABOVE HIS HORNS! USE THE BRANCHES TO GET A CLEAN STOMP.'],
  rings: [[18, 9], [40, 8], [57, 10]],
  extraEnemies: [
    { type: 'hopper', tx: 13, ty: 16 }, { type: 'shielder', tx: 32, ty: 16 },
    { type: 'thorner', tx: 55, ty: 16 },
  ],
  events: [{ type: 'arena', trigger: '9', from: 'q', to: 'p', gate: 'g', music: 'miniboss' }],
  map: build(92, 20, (b) => {
    b.fill(0, 17, 92, 3); b.put(2, 16, 'P  ?');
    b.put(8, 15, '*'); b.put(12, 14, '====='); b.put(14, 13, '*');
    b.fill(19, 12, 8, 1); b.fill(24, 13, 3, 4);
    b.put(24, 15, '%%#'); b.put(24, 16, '%-#'); b.put(22, 11, '*');
    b.put(30, 14, '===='); b.put(31, 13, '*'); b.put(35, 16, '{');
    b.fill(38, 17, 3, 2, '.'); b.fill(38, 19, 3, 1, '^');
    b.put(39, 14, '*'); b.put(42, 14, '===='); b.put(43, 13, '*');
    b.put(48, 12, 'CCCC'); b.put(49, 11, '*'); b.put(52, 16, '*');
    b.put(58, 16, '?'); b.put(60, 15, '&');
    placeArena(b, 68, 16, 2);
  }),
};

const CRYSTAL_SANCTUM = {
  name: 'CRYSTAL SANCTUM', theme: 'crystal', par: 135,
  blurb: 'AMETHYST STEPS HUM\nIN TWO DIFFERENT KEYS.',
  signs: ['WATCH THE TWO COLORS TRADE PLACES. THE LOW LEDGES STAY PUT.', 'THE OLD GEODE IS SPLITTING. FOLLOW THE FALLEN SHARDS OUT!'],
  crystals: [[16, 13], [32, 10], [59, 12], [78, 13]],
  rings: [[25, 8], [57, 8]], boosts: [[37, 12, 115, -235], [80, 13, 125, -245]],
  extraEnemies: [{ type: 'shielder', tx: 49, ty: 16 }, { type: 'frostwisp', tx: 29, ty: 10 }],
  events: [
    { type: 'rockfall', trigger: '4', marker: 'r', delay: 1, stagger: 0.25, msg: 'CRYSTAL FRACTURE!', col: '#d99aff' },
    { type: 'ambush', trigger: '4', marker: 'a', enemy: 'hopper' },
  ],
  map: build(98, 22, (b) => {
    b.fill(0, 0, 98, 2); b.fill(0, 17, 98, 5); b.put(2, 16, 'P  ?');
    b.put(10, 14, '===='); b.put(11, 13, '*'); b.put(15, 12, '[[[');
    // Two short pits and a permanent island underneath the beat-block route.
    b.fill(17, 17, 4, 4, '.'); b.fill(17, 21, 4, 1, '^');
    b.put(19, 11, '*'); b.put(20, 12, ']]]'); b.put(24, 12, '[[[');
    b.fill(25, 17, 3, 4, '.'); b.fill(25, 21, 3, 1, '^');
    b.put(28, 13, ']]]'); b.put(30, 12, '*'); b.put(33, 14, '====');
    b.put(35, 13, '0'); b.put(38, 16, '*');
    // A hollow amethyst: an ordinary three-tile climb over a false wall.
    b.fill(42, 14, 5, 3); b.put(42, 15, '%%..#'); b.put(42, 16, '%%.-#');
    b.put(44, 13, '*'); b.put(48, 11, ';'); b.put(52, 16, 'S ?');
    b.fill(60, 8, 1, 9, '4'); b.put(62, 6, 'r    r    r');
    b.fill(63, 17, 12, 1, 'X'); b.fill(63, 18, 13, 2, '.');
    b.put(66, 19, '*  *  *'); b.put(74, 18, '==='); b.put(75, 17, '.');
    b.put(71, 14, '*'); b.put(77, 12, 'a      a');
    b.put(80, 14, '===='); b.put(83, 13, '*'); b.put(86, 12, '[[[');
    b.put(88, 11, '*'); b.put(91, 16, '+  F');
  }),
};

const IGNIS = {
  name: 'IGNIS CRUCIBLE', theme: 'magma', par: 130,
  bossType: 'ignis', isBossLevel: true,
  blurb: 'CROSS THE FURNACE.\nWAKE THE CINDER KING.',
  signs: ['THE FOUNDRY BRIDGES SHED THEIR STONES. WATCH THE LAVA BELOW.', 'WHEN IGNIS COOLS, JUMP FROM THE GANTRY AND STRIKE!'],
  crystals: [[15, 12], [33, 13], [50, 11]],
  extraEnemies: [{ type: 'magmaroll', tx: 25, ty: 16 }],
  events: [{ type: 'arena', trigger: '9', from: 'q', to: 'p', gate: 'g', music: 'miniboss' }],
  map: build(94, 20, (b) => {
    b.fill(0, 17, 94, 3); b.put(2, 16, 'P  ?');
    b.put(9, 15, '*'); b.put(10, 14, '===='); b.put(12, 13, '/');
    b.fill(15, 17, 8, 2, '.'); b.put(15, 19, 'LL,LLLLL');
    b.put(15, 16, 'CCC'); b.put(20, 16, 'CCC'); b.put(17, 14, '*');
    b.put(23, 14, '*'); b.put(28, 14, '===='); b.put(29, 13, '*');
    b.fill(32, 17, 3, 2, '.'); b.put(32, 19, 'L,L'); b.put(33, 9, 'E');
    b.fill(38, 14, 6, 3); b.put(38, 15, '%%...#'); b.put(38, 16, '%%.-.#');
    b.put(40, 13, '*'); b.put(46, 14, '===='); b.put(48, 13, '*');
    b.fill(51, 17, 4, 2, '.'); b.put(51, 19, 'LLLL'); b.put(52, 16, 'CC');
    b.put(53, 10, 'E'); b.put(57, 15, '*'); b.put(59, 16, '?'); b.put(62, 15, '&');
    placeArena(b, 70, 16, 3);
  }),
};

const FROSTQUEEN = {
  name: "FROSTQUEEN'S SPIRE", theme: 'ice', par: 135,
  bossType: 'glacia', isBossLevel: true,
  blurb: 'UP THE FROZEN STAIRS.\nAN OWL STIRS ABOVE.',
  signs: ['LOOK UP. ICICLES TREMBLE JUST BEFORE THEY FALL.', 'TWO PERCHES OVERLOOK THE NEST. WATCH WHERE GLACIA LANDS.'],
  crystals: [[22, 14], [44, 10]], boosts: [[20, 14, 115, -270], [46, 9, 105, -245]],
  extraEnemies: [{ type: 'frostwisp', tx: 36, ty: 10 }],
  events: [{ type: 'arena', trigger: '9', from: 'q', to: 'p', gate: 'g', music: 'miniboss' }],
  map: build(92, 24, (b) => {
    // Climb out of the ice bowl to a wind-carved ridge, then descend into the nest.
    b.fill(0, 21, 92, 3); b.put(2, 20, 'P  ?'); b.put(7, 19, '*');
    b.fill(9, 19, 6, 2); b.put(9, 19, 'IIIIII'); b.put(12, 18, '*');
    b.fill(15, 17, 9, 4); b.put(15, 17, 'IIIIIIIII'); b.put(16, 16, '_');
    b.put(9, 20, '%%..-#'); b.put(21, 16, '*');
    b.put(25, 15, '===='); b.put(26, 14, '*'); b.put(24, 7, '!   !');
    b.fill(30, 13, 8, 8); b.put(30, 13, 'IIIIIIII'); b.put(31, 12, '*');
    b.put(34, 12, '_'); b.put(38, 12, 'CCC'); b.put(39, 8, '!');
    b.fill(42, 11, 9, 10); b.put(42, 11, 'IIIIIIIII'); b.put(45, 9, '*');
    b.fill(51, 14, 6, 7); b.put(52, 13, '*'); b.fill(57, 17, 35, 4);
    b.put(58, 16, '?'); b.put(60, 15, '&');
    // A missed jump below the ridge leads back onto the stairs.
    b.put(25, 18, '===='); b.put(38, 18, '===='); b.put(38, 15, '====');
    placeArena(b, 68, 8, 3);
  }),
};

const LEVELS = [
  MEADOW, WHISPERWOOD, GLOWCAP, BRAMBLEHORN, SAWMILL, MAGMA_SHAFT, CRYSTAL_SANCTUM,
  IGNIS, SKY_RUINS, FROSTBITE, CLOUDS, FROSTQUEEN, THUNDER_SPIRE, ROOST,
];
