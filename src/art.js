// =====================================================================
//  ART — pixel sprites (auto-outlined), 10 climbers, enemies, 4 bosses,
//  hats, power-ups, interactive props & pre-baked lighting masks
// =====================================================================
function newCanvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }

function flipCanvas(src) {
  const c = newCanvas(src.width, src.height);
  const g = c.getContext('2d');
  g.translate(src.width, 0); g.scale(-1, 1); g.drawImage(src, 0, 0);
  return c;
}

function silhouette(src, color) {
  const c = newCanvas(src.width, src.height);
  const g = c.getContext('2d');
  g.drawImage(src, 0, 0);
  g.globalCompositeOperation = 'source-in';
  g.fillStyle = color; g.fillRect(0, 0, c.width, c.height);
  return c;
}

// Sprite from rows of palette letters. 1px transparent padding holds the auto-outline.
function makeSprite(rows, pal, outline = '#1a1428', name = '?') {
  const h = rows.length, w = rows[0].length;
  rows.forEach((r, i) => { if (r.length !== w) throw new Error(`sprite ${name} row ${i} width ${r.length} != ${w}`); });
  const W = w + 2, H = h + 2;
  const c = newCanvas(W, H);
  const g = c.getContext('2d');
  const img = g.createImageData(W, H);
  const d = img.data;
  const filled = new Uint8Array(W * H);
  const put = (i, hex, a = 255) => { const [r, gg, b] = hexToRgb(hex); d[i * 4] = r; d[i * 4 + 1] = gg; d[i * 4 + 2] = b; d[i * 4 + 3] = a; };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const ch = rows[y][x];
    if (ch === '.') continue;
    const col = pal[ch];
    if (!col) throw new Error(`sprite ${name}: no colour for '${ch}'`);
    const i = (y + 1) * W + (x + 1);
    let color = col;
    if (w >= 10 && 'ARGSB'.includes(ch)) {
      const lit = rows[y-1]?.[x] === '.' || y === 0;
      const low = rows[y+1]?.[x] === '.' || x === w-1 || rows[y][x+1] === '.';
      if (lit) color = mixColor(col, '#fffac6', .30);
      else if (low) color = mixColor(col, '#241637', .23);
    }
    put(i, color); filled[i] = 1;
  }
  if (outline) {
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x;
      if (filled[i]) continue;
      if ((x > 0 && filled[i - 1] === 1) || (x < W - 1 && filled[i + 1] === 1) || (y > 0 && filled[i - W] === 1) || (y < H - 1 && filled[i + W] === 1)) {
        put(i, outline); filled[i] = 2;
      }
    }
  }
  g.putImageData(img, 0, 0);
  return wrapSprite(c);
}
function wrapSprite(c) {
  return { c, f: flipCanvas(c), w: c.width, h: c.height, _wh: null, _whf: null };
}
function whiteOf(s, flip) {
  if (!s._wh) { s._wh = silhouette(s.c, '#ffffff'); s._whf = flipCanvas(s._wh); }
  return flip ? s._whf : s._wh;
}
// draw sprite with its top-left (inner, unpadded) at x,y
function spr(s, x, y, flip = false, g = ctx) { g.drawImage(flip ? s.f : s.c, Math.round(x) - 1, Math.round(y) - 1); }

// ---------------------------------------------------------------------
//  Playable characters (16x17 frames built from a 16x13 body + 16x3 legs)
// ---------------------------------------------------------------------
const BODIES = {
  frog: [
    '...hhh....hhh...',
    '..hwwwh..hwwwh..',
    '..Awwkk..Awwkk..',
    '..AwkkkAAAwkkk..',
    '.hAwwwAAAAwwwAA.',
    '.hAACCAAAAkAAkA.',
    '.AABBBBBBBBkkBa.',
    '..aABBBBBBBBBa..',
    '..RRRRRRRRRRR...',
    '..rrrRRRRrrrA...',
    '..hAAaBBBBBhAA..',
    '..aAAaBBBBBaAa..',
    '...aaabbbbbba...',
  ],
  bird: [
    '......aa........',
    '.....aAAa.......',
    '....hAAAAAA.....',
    '...hAAAAAwwA....',
    '..hAAAAAAwkA....',
    '..hAAAAAAAACC...',
    '.hAAaaAAAACCCc..',
    '.AAaaaaAABBc....',
    'aAAaaaaABBBB....',
    'aaAAaaABBBBB....',
    '.aaAAABBBBBb....',
    '...aAAbbbbb.....',
    '....aaaaaa......',
  ],
  fox: [
    '.......k...k....',
    '.......Ak..Ak...',
    '.......AAA.AAA..',
    '......AAAAAAAAA.',
    '......AAAAAwkAA.',
    '......hAAAAwkBBB',
    '......AAAAAABBBk',
    'BB....AAAAAAAbb.',
    'BAA..aABBBBBA...',
    'aAAAaAABBBBBA...',
    '.aAAAaABBBBBa...',
    '..aaAAaBBBBa....',
    '......aaaaaa....',
  ],
  bear: [
    '...aa.....aa....',
    '..aCCa...aCCa...',
    '..aAAAAAAAAAa...',
    '.aAAAAAAAAAAAa..',
    '.AAAAAAAAwkAAA..',
    '.hAAAAAAAwkABBB.',
    '.hAAAAAAAAABBBkk',
    '.AAAAAAAAAAABBb.',
    '.AAABBBBBBAAA...',
    '.aABBBBBBBBAa...',
    '.aABBBBBBBBAa...',
    '..aaBBBBBBaa....',
    '...aaaaaaaa.....',
  ],
  bunny: [
    '.....Cc...Cc....',
    '....hAa..hAa....',
    '....hCa..hCa....',
    '....hCa..hCa....',
    '...hAAAAAAAAa...',
    '..hAAAAAAAAAAa..',
    '.hAAAAAAAAwkAA..',
    '.hAAAAAAAAwkAAC.',
    'hhAAAAAAAAAAAAa.',
    'hhABBBBBBBAAAa..',
    '.aABBBBBBBBAa...',
    '..aABBBBBBBa....',
    '...aaaaaaaa.....',
  ],
  hedgehog: [
    '....s.s.s.......',
    '...sSsSsSs......',
    '..sSSSSSSSSs....',
    '.sSSSSSSSSAAA...',
    'sSSSSSSSSAAwkA..',
    '.SSSSSSSAAAwkAA.',
    'sSSSSSSSAAAAAAkk',
    '.SSSSSSSAAAAAAA.',
    'sSSSSSSBBBBBAa..',
    '.sSSSSSBBBBBBa..',
    '..sSSSSBBBBBa...',
    '...ssSSaBBBa....',
    '.....aaaaaa.....',
  ],
  axolotl: [
    '.C..C......C..C.',
    '..CC.hAAAAh.CC..',
    '.C..hAAAAAAh..C.',
    '..ChAAAAAAAAhC..',
    '..hAAAwkAAwkAa..',
    '..hAAAwkAAwkAa..',
    '..AACAAAAAACAA..',
    '.hAAABBBBBBAAa..',
    'hAAABBBBBBBBAa..',
    'cAAABBBBBBBBAa..',
    '.cAABBBBBBBBa...',
    '..aaAbbbbbbAa...',
    '....aaaaaaaa....',
  ],
  squirrel: [
    '.hh......hA..hA.',
    'hAAh....hAAhhAAh',
    'hAah...hAAAAAAAa',
    'hAAh...hAAAAwkAA',
    'hAAah..hAAAAwkAA',
    '.hAAh.hAAAAAAACC',
    '.hAAa.aAABBBBAAc',
    '..hAAaaABBBBBBa.',
    '..aAAAAABBBBBBa.',
    '...aAAABBBBBBa..',
    '...aaAABBBBBa...',
    '.....aAbbbba....',
    '......aaaaa.....',
  ],
  owl: [
    '....Cc....Cc....',
    '...hAAhhhhAAh...',
    '..hAAAAAAAAAAa..',
    '..hAAwwAAwwAAa..',
    '..hAAwkAAwkAAa..',
    '..hAAAACCAAAAa..',
    '.aAAaaAccaaAAaa.',
    'aAAaaaBBBBaaaAAa',
    'aAAaaBBbBBbaaAAa',
    '.aAAaBBBBBBaAAa.',
    '..aAaBBbBBbaAa..',
    '...aaAbbbbAaa...',
    '.....aaaaaa.....',
  ],
};

const LEGS = {
  chunky: {
    stand: ['....LL....LL....', '....LL....LL....', '....LFF...LFF...'],
    runA: ['...LL......LL...', '..LL........LL..', '.FF..........FF.'],
    runB: ['.....LL.LL......', '.....LLLLF......', '.....FF.........'],
    jump: ['....LL...LL.....', '...LL...LL......', '..FF...FF.......'],
    fall: ['...LL.....LL....', '..LL.......LL...', '..F.........F...'],
  },
  thin: {
    stand: ['.....L...L......', '.....L...L......', '.....LF..LF.....'],
    runA: ['....L.....L.....', '...L.......L....', '..FF.......FF...'],
    runB: ['.....L..L.......', '......LLL.......', '......FF........'],
    jump: ['.....L..L.......', '....L..L........', '...F..F.........'],
    fall: ['....L....L......', '...L......L.....', '..F........F....'],
  },
};

const CHARACTERS = [
  {
    id: 'mossy', name: 'MOSSY', species: 'TREE FROG', body: 'frog', legs: 'chunky', outline: '#112936',
    pal: { A: '#87de47', a: '#219058', h: '#d4ff76', B: '#fff7c2', b: '#f5ce72', w: '#ffffff', k: '#1b1b2e', C: '#ff8fae', c: '#c9507a', L: '#46b452', F: '#227454' },
    speed: 115, hearts: 3, ability: 'grip', scarf: '#ff4d6d', accent: '#7aff9a',
    tagline: 'STICKY FINGERS, STRETCHY TONGUE, BRAVE HEART.',
    power: 'TONGUE GRAPPLE ({action}): GRAB GEMS AND ORBS, BONK FOES OR SWING FROM GOLD RINGS.',
    stats: { speed: 3, jump: 3, wall: 5, tough: 3 },
  },
  {
    id: 'pip', name: 'PIP', species: 'BLUEBIRD', body: 'bird', legs: 'thin', outline: '#101a38',
    pal: { A: '#4aa8ff', a: '#2a5fc0', h: '#a8dcff', B: '#f4f8ff', b: '#c8d4ea', w: '#ffffff', k: '#14182a', C: '#ffb02e', c: '#d06a14', L: '#ffb02e', F: '#d06a14' },
    speed: 112, hearts: 3, ability: 'double', scarf: '#ffd84a', accent: '#7ae0ff',
    tagline: 'TOO SMALL TO FLY. TOO STUBBORN TO FALL.',
    power: 'DOUBLE JUMP + GALE GUST ({action}): BLAST WIND TO BOOST UP & DEFLECT SHOTS!',
    stats: { speed: 3, jump: 5, wall: 3, tough: 3 },
  },
  {
    id: 'ember', name: 'EMBER', species: 'RED FOX', body: 'fox', legs: 'chunky', outline: '#2a140c',
    pal: { A: '#ff8a2e', a: '#c4521a', h: '#ffc07a', B: '#fff4e8', b: '#e0c8b4', w: '#ffffff', k: '#1e1420', C: '#ff8a2e', c: '#c4521a', L: '#c4521a', F: '#3a2020' },
    speed: 126, hearts: 3, ability: 'dash', scarf: '#3ad1b5', accent: '#ff9a3a',
    tagline: 'BLAZING PAWS ACROSS THE MOUNTAIN.',
    power: 'FLAME DASH ({action}): 8-WAY FIRE BURST THAT SCORCHES FOES & RESETS ON EVERY KO!',
    stats: { speed: 5, jump: 3, wall: 3, tough: 3 },
  },
  {
    id: 'bruno', name: 'BRUNO', species: 'BEAR CUB', body: 'bear', legs: 'chunky', outline: '#22140a',
    pal: { A: '#a86a3c', a: '#6e4022', h: '#d29a62', B: '#f0d0a0', b: '#c8a070', w: '#ffffff', k: '#1e1410', C: '#ff9aa8', c: '#c86a7a', L: '#6e4022', F: '#3e2414' },
    speed: 108, hearts: 5, ability: 'slam', scarf: '#4cc95a', accent: '#ffd080',
    tagline: 'SOFT FUR. TITAN PAWS. FIVE HEARTS.',
    power: 'SEISMIC SLAM ({action}): SMASH DOWN TO SEND TWIN SHOCKWAVES & CRUSH SPIKY FOES!',
    stats: { speed: 3, jump: 3, wall: 3, tough: 5 },
  },
  {
    id: 'luna', name: 'LUNA', species: 'MOON BUNNY', body: 'bunny', legs: 'thin', outline: '#24183a', unlockAt: 1,
    pal: { A: '#f2ecfc', a: '#b0a0d4', h: '#ffffff', B: '#ffe0ee', b: '#e0a8c4', w: '#ffffff', k: '#1c1430', C: '#ff9ac4', c: '#d0608e', L: '#b0a0d4', F: '#8a78b8' },
    speed: 114, hearts: 3, ability: 'glide', jump: 1.07, scarf: '#9a6aff', accent: '#d8b4ff',
    tagline: 'STARLIGHT EARS, LUNAR STEPS.',
    power: 'EAR GLIDE (HOLD {jump}) + MOON BLINK ({action}): PHASE WARP THROUGH HAZARDS & SHOTS!',
    stats: { speed: 4, jump: 5, wall: 3, tough: 3 },
  },
  {
    id: 'coral', name: 'CORAL', species: 'AXOLOTL', body: 'axolotl', legs: 'chunky', outline: '#2a1228', unlockAt: 3,
    pal: { A: '#ff9ec4', a: '#c85a8a', h: '#ffd8e8', B: '#fff0f6', b: '#e0b8cc', w: '#ffffff', k: '#1a1024', C: '#ff4d88', c: '#3ad1e8', L: '#ff7aa8', F: '#c85a8a' },
    speed: 114, hearts: 4, ability: 'bubble', scarf: '#4ae0ff', accent: '#6cf0ff',
    tagline: 'SPLASHY SMILE, BOUNCY BUBBLES.',
    power: 'BUBBLE CANNON ({action}): FIRE MAGIC BUBBLES THAT TRAP FOES AS BOUNCY PLATFORMS!',
    stats: { speed: 3, jump: 4, wall: 3, tough: 4 },
  },
  {
    id: 'quill', name: 'QUILL', species: 'HEDGEHOG', body: 'hedgehog', legs: 'chunky', outline: '#1a1430', unlockAt: 5,
    pal: { S: '#5a6ad8', s: '#2e3486', A: '#f0b878', a: '#b07240', h: '#ffe0b0', B: '#fff0d8', b: '#e0c8a8', w: '#ffffff', k: '#1c1420', C: '#f0b878', c: '#b07240', L: '#b07240', F: '#3a2a3a' },
    speed: 118, hearts: 4, ability: 'roll', scarf: '#ff9a2a', accent: '#7a8aff',
    tagline: 'A BALL OF SPIKES WITH A HEART OF GOLD.',
    power: 'TURBO SPIN ({action}): CURL UP, BOWL THROUGH SPIKY FOES & RICOCHET OFF WALLS!',
    stats: { speed: 5, jump: 3, wall: 3, tough: 4 },
  },
  {
    id: 'zap', name: 'ZAP', species: 'SPARK SQUIRREL', body: 'squirrel', legs: 'thin', outline: '#241a08', unlockAt: 7,
    pal: { A: '#ffd84a', a: '#c98818', h: '#fff8b8', B: '#fffaf0', b: '#e0cfa0', w: '#ffffff', k: '#1a1428', C: '#4ae0ff', c: '#1a8ac0', L: '#c98818', F: '#6a4010' },
    speed: 128, hearts: 3, ability: 'zap', scarf: '#4ae0ff', accent: '#fff06a',
    tagline: 'CRACKLING ENERGY IN EVERY LEAP.',
    power: 'CHAIN LIGHTNING ({action}): UNLEASH VOLT ARCS THAT ZAP NEARBY FOES & BOOST SPEED!',
    stats: { speed: 5, jump: 4, wall: 4, tough: 3 },
  },
  {
    id: 'nyx', name: 'NYX', species: 'SHADOW OWL', body: 'owl', legs: 'thin', outline: '#140c24', unlockAt: 10,
    pal: { A: '#6a4ea8', a: '#3a2668', h: '#a88cf0', B: '#d8cef4', b: '#9a8ec0', w: '#ffd84a', k: '#120a20', C: '#ffb04a', c: '#c87020', L: '#ffb04a', F: '#9a5018' },
    speed: 118, hearts: 4, ability: 'swoop', jump: 1.05, scarf: '#ffd84a', accent: '#c08aff',
    tagline: 'SILENT WINGS. FEARLESS IN THE DARK.',
    power: 'PHANTOM SWOOP ({action}): INVULNERABLE DIAGONAL SLICE + BRIGHT NIGHT VISION AURA!',
    stats: { speed: 4, jump: 5, wall: 4, tough: 4 },
  },
  {
    id: 'golden', name: 'GOLDEN MOSSY', species: 'SUMMIT LEGEND', body: 'frog', legs: 'chunky', outline: '#3a2408', secret: true,
    pal: { A: '#ffd34a', a: '#c98a1c', h: '#fff3a8', B: '#fff7d6', b: '#e8cf8a', w: '#ffffff', k: '#2a1a0a', C: '#ff9a6a', c: '#b85a2a', L: '#f0b832', F: '#b07a18' },
    speed: 124, hearts: 4, ability: 'all', scarf: '#9a6aff', accent: '#ffd84a',
    tagline: 'THE HERO WHO RECLAIMED THE DAWN.',
    power: 'LEGENDARY: TONGUE GRAPPLE, WALL GRIP, DOUBLE JUMP, FLAME DASH & GEM MAGNET AURA!',
    stats: { speed: 5, jump: 5, wall: 5, tough: 4 },
  },
];

for (const c of CHARACTERS) {
  c.pal.R = c.scarf;
  c.pal.r = mixColor(c.scarf, '#411138', .45);
}
const charById = (id) => CHARACTERS.find((c) => c.id === id) || CHARACTERS[0];
function charUnlocked(c) {
  if (c.secret) return !!Save.data.secret || (typeof Save.totalStars === 'function' && Save.totalStars() >= 28);
  if (c.unlockAt != null) return !!(Save.data.levels[c.unlockAt] && Save.data.levels[c.unlockAt].done);
  return true;
}

function composeChar(def, bob, legKey, blink = false) {
  const rows = Array.from({ length: 17 }, () => '................'.split(''));
  if (legKey) LEGS[def.legs][legKey].forEach((r, i) => { for (let x = 0; x < 16; x++) if (r[x] !== '.') rows[14 + i][x] = r[x]; });
  BODIES[def.body].forEach((r, i) => {
    const y = 1 + bob + i;
    if (y < 0 || y > 16) return;
    const lid = blink && r.includes('w');
    for (let x = 0; x < 16; x++) if (r[x] !== '.') rows[y][x] = lid && r[x] === 'w' ? 'A' : lid && r[x] === 'k' ? 'a' : r[x];
  });
  if (def.body !== 'frog') {
    // Keep the scarf inside each silhouette, above the belt line.
    const row = rows[10 + bob];
    for (let i=4;i<13;i++) if ('ABab'.includes(row[i])) row[i] = i < 7 ? 'r' : 'R';
  }
  return rows.map((r) => r.join(''));
}

function ballSprite(def, rot) {
  const P = def.pal, rows = [];
  const spikes = def.body === 'hedgehog';
  for (let y = 0; y < 14; y++) {
    let r = '';
    for (let x = 0; x < 14; x++) {
      const dx = x - 6.5, dy = y - 6.5, d = Math.hypot(dx, dy);
      const a = Math.atan2(dy, dx) + rot;
      if (d > 6.6 + (spikes && Math.cos(a * 7) > 0.3 ? 0.9 : 0)) { r += '.'; continue; }
      if (d > 5.6) r += spikes ? (P.s ? 's' : 'a') : 'a';
      else if (Math.sin(a * 2) > 0.55 && d > 2) r += spikes && P.S ? 'S' : 'B';
      else if (dx + dy < -4) r += 'h';
      else r += spikes && P.S ? 'S' : 'A';
    }
    rows.push(r);
  }
  return makeSprite(rows, P, def.outline, def.id + 'ball');
}

function buildCharFrames(def) {
  const mk = (bob, legs, blink) => makeSprite(composeChar(def, bob, legs, blink), def.pal, def.outline, def.id);
  return {
    idle: [mk(0, 'stand'), mk(1, 'stand')], blink: mk(0, 'stand', true),
    run: [mk(0, 'runA'), mk(-1, 'runB'), mk(0, 'runA'), mk(-1, 'runB')],
    jump: mk(-1, 'jump'), fall: mk(0, 'fall'), crouch: mk(1, 'jump'),
    ball: [0, 1, 2, 3].map((i) => ballSprite(def, (i * Math.PI) / 4)),
  };
}

// ---------------------------------------------------------------------
//  Palettes & Sprite Rows
// ---------------------------------------------------------------------
const PAL = {
  beetle: { Y: '#ffb22d', A: '#f4434d', a: '#9b1d3a', h: '#ff9aa0', k: '#1d1a2b', w: '#ffffff' },
  spiny: { S: '#dfe6f2', s: '#8a93ad', A: '#a8693f', a: '#6b3f22', k: '#1d1a2b', w: '#ffffff' },
  bat: { A: '#8a64e0', a: '#4f3596', w: '#ffd84a', k: '#1d1a2b' },
  plant: { R: '#ff5a7a', r: '#b02a50', w: '#ffffff', k: '#1d1a2b', G: '#4cc95a', g: '#2f8a45' },
  wasp: { Y: '#ffd84a', k: '#1d1a2b', w: '#e6f7ff' },
  slime: { A: '#3ad1b5', a: '#1e8a86', h: '#b0fff0', w: '#ffffff', k: '#14202a' },
  gem: { A: '#4ae0ff', a: '#1b8ac0', h: '#b8f6ff', w: '#ffffff' },
  mimic: { A: '#4ae0ff', a: '#1b8ac0', h: '#b8f6ff', w: '#ffffff', k: '#1d1a2b', r: '#ff3a5a', L: '#1b8ac0' },
  heart: { R: '#ff4d6d', r: '#b81d45', w: '#ffffff' },
  heartEmpty: { R: '#4a3f5c', r: '#2e2640', w: '#6a5f80' },
  spring: { T: '#ff5a5a', t: '#c62a3a', k: '#2a2030', S: '#d8dde8', s: '#8890a8', M: '#6a7088', m: '#4a4f66' },
  sign: { W: '#c88a4a', w: '#e8b878', m: '#5a3418', k: '#8a5a2a' },
  rock: { A: '#9a8f9e', a: '#5e5466', h: '#cfc6d4' },
  seed: { A: '#ffcf5a', a: '#b0701a', h: '#fff2b0' },
  feather: { A: '#3a4278', a: '#1c2048', h: '#ffd84a' },
  boss: { A: '#2f3566', a: '#191c3a', h: '#56609e', Y: '#ffd84a', y: '#c98a1c', w: '#ffffff', r: '#ff3a5a', k: '#0c0c18' },
  bossHurt: { A: '#ff6a7a', a: '#b02a4a', h: '#ffb0b8', Y: '#ffd84a', y: '#c98a1c', w: '#ffffff', r: '#ffffff', k: '#0c0c18' },
  boar: { A: '#8e5a46', a: '#5a3226', h: '#c08a6a', P: '#ffa8b4', p: '#d0707e', w: '#fff4e0', k: '#1d1a2b', r: '#ff3a5a' },
  bomb: { A: '#3c3c62', a: '#1c1c34', h: '#8a8ac0', w: '#ffffff', k: '#0c0a18', Y: '#ffd84a', y: '#ff7a1a', F: '#c8a070' },
  bombLit: { A: '#e8434f', a: '#9b1d3a', h: '#ffb0a0', w: '#ffffff', k: '#0c0a18', Y: '#ffffff', y: '#ffd84a', F: '#c8a070' },
  ghost: { A: '#f2eeff', a: '#b4aad8', h: '#ffffff', k: '#2a1a3a', r: '#ff7a9a', b: '#d8d0f4' },
  leaper: { R: '#ff5a1a', Y: '#ffd25a', y: '#c82a10', w: '#ffffff', k: '#2a0a0a' },
  cloudy: { A: '#8c92b4', a: '#5a6084', h: '#c8d0ea', k: '#1a1428', w: '#ffffff', Y: '#ffd84a' },
  penguin: { A: '#2c3450', a: '#161a2c', h: '#4a5478', w: '#ffffff', b: '#c8d8ec', Y: '#ffa82e', y: '#d06a14', k: '#0c0c18', R: '#ff4d6d' },
  ball: { A: '#2a2a40', a: '#12121e', h: '#6a6a90', w: '#ffffff', r: '#ff3a5a', Y: '#ffd84a', k: '#ff3a5a' },
  // New enemies
  shielder: { A: '#4a64a8', a: '#283868', h: '#8ca8ec', S: '#d8e2f0', s: '#7e8aa6', Y: '#ffd84a', w: '#ffffff', k: '#141424' },
  frostwisp: { A: '#8ce0ff', a: '#3a8cc8', h: '#ffffff', b: '#c4f0ff', k: '#10243a', w: '#ffffff' },
  hopper: { R: '#ff5a9a', r: '#b82868', h: '#ffc8e0', B: '#fff0d8', b: '#d0b898', k: '#241420', w: '#ffffff' },
  thorner: { G: '#3ca850', g: '#1e6a30', h: '#8cf07a', R: '#ff4d6d', Y: '#ffd84a', k: '#142414' },
  magmaroll: { A: '#4a282c', a: '#261216', R: '#ff6a1a', Y: '#ffd84a', w: '#ffffff', k: '#14080a' },
  // New Bosses
  bramble: { A: '#6a4430', a: '#3e2418', h: '#9e6c4e', G: '#4cc95a', g: '#2a7a36', Y: '#ffd84a', y: '#b87a14', w: '#fff8e8', r: '#ff3a5a', k: '#1a100c' },
  brambleHurt: { A: '#ff6a7a', a: '#a82a3e', h: '#ffc0c8', G: '#a6f27c', g: '#4cc95a', Y: '#ffffff', y: '#ffd84a', w: '#ffffff', r: '#ffffff', k: '#1a100c' },
  ignis: { A: '#e84818', a: '#961c0c', h: '#ff9a4a', Y: '#ffe066', y: '#ff7a1a', O: '#3a2a38', o: '#1e1622', w: '#ffffff', k: '#18080a' },
  ignisCool: { A: '#6a6484', a: '#3c3650', h: '#a8a2c4', Y: '#9ad8ff', y: '#4a88c0', O: '#4a4460', o: '#262234', w: '#ffffff', k: '#141220' },
  glacia: { A: '#e8f4ff', a: '#88b4dc', h: '#ffffff', C: '#4ae0ff', c: '#1a7ab8', Y: '#ffd84a', w: '#ffffff', k: '#142038' },
  glaciaHurt: { A: '#ff9ab4', a: '#b04a6a', h: '#ffffff', C: '#ffffff', c: '#ff7aa8', Y: '#ffd84a', w: '#ffffff', k: '#142038' },
  // Powerups & interactive props
  pStar: { Y: '#ffd84a', y: '#d08a1a', h: '#fff6b0', w: '#ffffff', k: '#3a2408' },
  pShield: { A: '#4ab4ff', a: '#1a5ac0', h: '#b8ecff', w: '#ffffff' },
  pWings: { A: '#ffffff', a: '#9ab8e8', h: '#ffffff', b: '#c8dcf8' },
  pMagnet: { R: '#ff4d6d', r: '#b81d45', B: '#4a8aff', b: '#2a4ab0', S: '#f0f4ff', s: '#9aa4bc' },
  pChrono: { Y: '#ffd84a', y: '#a86a18', C: '#4ae0ff', c: '#1a8ac0', h: '#ffffff', w: '#d8faff' },
  pInferno: { R: '#ff4a1a', r: '#a81c0c', Y: '#ffd84a', h: '#fff4a0', w: '#ffffff' },
  pTitan: { A: '#d88a34', a: '#8a4c14', h: '#ffd87a', G: '#7a4a20', g: '#4a2a10', Y: '#ffd84a' },
  relic: { Y: '#ffd84a', y: '#c87a10', h: '#fff6b8', w: '#ffffff', C: '#4ae0ff', R: '#ff4d6d' },
  dashCrys: { A: '#4af0a8', a: '#1a9a68', h: '#c8ffea', w: '#ffffff' },
  dashCrysDim: { A: '#4a5a68', a: '#2a3440', h: '#7a8a98', w: '#9aaab8' },
  grapple: { Y: '#ffd84a', y: '#a86a18', h: '#fff4b0', G: '#4ae0ff' },
  boost: { C: '#4ae0ff', c: '#1a7ac0', Y: '#ffd84a', w: '#ffffff' },
  bubbleProj: { A: '#7ae8ff', a: '#2a8ac8', h: '#ffffff', w: '#ffffff', b: '#c8f8ff' },
  iceShard: { A: '#a8ecff', a: '#4a98d8', h: '#ffffff' },
  fireball: { R: '#ff5a1a', r: '#b81c0c', Y: '#ffd84a', h: '#fff4a0', w: '#ffffff' },
  shockwave: { A: '#e8c080', a: '#8a5a30', h: '#fff4c8', Y: '#ffd84a' },
  // Hats
  hatSprout: { G: '#5ccf5a', g: '#2a8a3a', h: '#a6f27c' },
  hatShades: { k: '#141428', h: '#4ae0ff', w: '#ffffff' },
  hatWizard: { A: '#6a40c8', a: '#3a1c78', h: '#a880ff', Y: '#ffd84a' },
  hatViking: { A: '#9aa4bc', a: '#5a647a', h: '#e0e8f8', w: '#fff4e0', y: '#c8b090', Y: '#ffd84a' },
  hatHalo: { Y: '#ffd84a', h: '#fff8c8', w: '#ffffff' },
  hatCrown: { Y: '#ffd84a', y: '#c87a14', h: '#fff4a8', R: '#ff4d6d', C: '#4ae0ff' },
};

const SPRITE_ROWS = {
  beetle0: ['....hhAAA.......','..AhhAAkAAa..A..','.AhwAAkkkAAak...','.AAAAAAkAkkkkk..','AkkAAAAAkkwwkkk.','AkkkAkAAkkwYkkk.','aAkAkkkaakkkkkk.','.aaaaaaakkkYYk..','..k..k...k..k...','.kk.kk..kk.kk...'],
  beetle1: ['....hhAAA.......','..AhhAAkAAa...A.','.AhwAAkkkAAa.k..','.AAAAAAkAkkkkk..','AkkAAAAAkkwwkkk.','AkkkAkAAkkwYkkk.','aAkAkkkaakkkkkk.','.aaaaaaakkkYYk..','...k..k...k..k..','...kk.kk..kk.kk.'],
  spiny0: ['...s.s.s.s......', '..sSsSsSsSs.....', '.sSSSSSSSSSs....', '.SSAAAAAAAAAs...', 'sSAAAAAAAAwkA...', 'SAAAAAAAAAAAAk..', '.AAAAAAAAAAAAa..', '.aaAAAAAAAAaa...', '..k..k...k..k...', '.k..k...k..k....'],
  spiny1: ['...s.s.s.s......', '..sSsSsSsSs.....', '.sSSSSSSSSSs....', '.SSAAAAAAAAAs...', 'sSAAAAAAAAwkA...', 'SAAAAAAAAAAAAk..', '.AAAAAAAAAAAAa..', '.aaAAAAAAAAaa...', '...k..k...k..k..', '..k..k...k..k...'],
  bat0: ['k..............k', 'Ak............kA', 'AAk...a..a...kAA', '.AAk.aAAAAa.kAA.', '..AAAAwAAwAAAA..', '...AAAAAAAAAA...', '....aAkkkkAa....', '.....aAAAAa.....', '......a..a......'],
  bat1: ['......a..a......', '.....aAAAAa.....', '....aAwAAwAa....', '..kAAAAAAAAAAk..', '.kAAAAkkkkAAAAk.', 'kAA..aAAAAa..AAk', 'Ak....a..a....kA', 'k..............k', '................'],
  batHang: ['......k..k......', '......aAAa......', '.....aAAAAa.....', '.....AAAAAA.....', '.....AAAAAA.....', '.....AaAAaA.....', '......AAAA......', '.......aa.......', '................'],
  plant0: ['....RRRRR.......', '...RRRRRRR......', '..RRwkRRRRR.....', '..RRRRRRRRRk....', '..RRRRRRkkkk....', '..rRRRRRRRRk....', '...rrRRRRR......', '......GG........', '..GGG.GG.GGG....', '.GGgGGGGGGgGG...', '..ggGGGGGGgg....', '....gggggg......'],
  plant1: ['...RRRRRR.......', '..RRRRRRRRR.....', '.RRwkRRRRRRRR...', '.RRRRRRRRRkkkk..', '.RRRRRRRkk......', '.RRRRRRRRkkkk...', '.rRRRRRRRRRRk...', '..rrRRRRRRR.....', '......GG........', '..GGG.GG.GGG....', '.GGgGGGGGGgGG...', '....gggggg......'],
  wasp0: ['....ww.ww.......', '...wwwwwww......', '....ww.ww.......', '..kYYkkYYkY.....', '.kYYYkYYkYYwk...', 'kkYYYkYYkYYYYk..', '.kYYYkYYkYYYk...', '..kkkkkkkkkk....', '................'],
  wasp1: ['................', '................', '..wwwwwww.......', '..kYYkkYYkY.....', '.kYYYkYYkYYwk...', 'kkYYYkYYkYYYYk..', '.kYYYkYYkYYYk...', '..kkkkkkkkkk....', '................'],
  slime0: ['......hhh.......', '....hAAAAAA.....', '...hAAAAAAAA....', '..AAAAAwkAwkA...', '..AAAAAwkAwkA...', '.AAAAAAAAAAAAA..', '.aAAAAAAAAAAAa..', '..aaaaaaaaaaa...'],
  slime1: ['.....hhh........', '....hAAAA.......', '...hAAAAAA......', '...AAAAwkAwk....', '...AAAAwkAwk....', '...aAAAAAAAa....', '....aAAAAAa.....', '.....aaaaa......'],
  gem0: ['...wwwwww...','..whhAAhhw..','.whhAAAAhha.','whwAAAAAAhha','aahhhhhhhaaa','.aAhhhhAAaa.','..aAhhAAaa..','...aAhAaa...','....ahaa....','.....aa.....'],
  gem1: ['....hwwh....','...hhwAAh...','..hwwAAAhh..','..wAAhAAha..','..ahhhhaaa..','...ahhAAa...','...ahhAaa...','....ahAa....','....ahaa....','.....aa.....'],
  gem2: ['.....hh.....', '....hwAh....', '....hAAa....', '....hAAa....', '....aAAa....', '....aAAa....', '....aAAa....', '.....aa.....', '.....aa.....', '.....aa.....'],
  mimic0: ['...hhhhhh...', '..hwwAAAAh..', '.hwAAAAAAAh.', 'hAkrAAAkrAAa', 'aAkkAAAkkAAa', '.aAAAAAAAAa.', '..aAkkkkAa..', '...aAAAAa...', '...L....L...', '..LL....LL..'],
  mimic1: ['...hhhhhh...', '..hwwAAAAh..', '.hwAAAAAAAh.', 'hAkrAAAkrAAa', 'aAkkAAAkkAAa', '.aAAAAAAAAa.', '..aAkkkkAa..', '...aAAAAa...', '....L..L....', '....LL.LL...'],
  heart: ['.RR...RR.', 'RwRR.RRRR', 'RwRRRRRRR', 'RRRRRRRRr', '.RRRRRRr.', '..RRRRr..', '...RRr...', '....r....'],
  spring0: ['..TTTTTTTTTTTT..', '.TttttttttttttT.', '..kkkkkkkkkkkk..', '...SSSSSSSSSS...', '....ssssssss....', '...SSSSSSSSSS...', '....ssssssss....', '...SSSSSSSSSS...', '.mmmmmmmmmmmmmm.', 'mMMMMMMMMMMMMMMm'],
  spring1: ['................', '................', '................', '..TTTTTTTTTTTT..', '.TttttttttttttT.', '..kkkkkkkkkkkk..', '...SSSSSSSSSS...', '....ssssssss....', '.mmmmmmmmmmmmmm.', 'mMMMMMMMMMMMMMMm'],
  sign: ['................', '.mmmmmmmmmmmmmm.', 'mWWWWWWWWWWWWWWm', 'mWwwwwwwwwwwwwWm', 'mWwkkkwwwkkkwwWm', 'mWwwwwwwwwwwwwWm', 'mWwkkkkwwkkwwwWm', 'mWwwwwwwwwwwwwWm', 'mWWWWWWWWWWWWWWm', '.mmmmmmmmmmmmmm.', '......mWWm......', '......mWWm......', '......mWWm......', '......mWWm......', '.....mmWWmm.....'],
  rock: ['...aAAAa....', '..aAhhAAAa..', '.aAhAAAAAAa.', 'aAhAAAAAAAAa', 'aAAAAAAaAAAa', 'aAAAAAaAAAAa', 'aaAAAAAAAAaa', '.aAAAAAAAAa.', '..aaAAAAaa..', '....aaaa....'],
  seed: ['.hA.', 'hAAa', 'AAaa', '.aa.'],
  feather: ['....hh', '..aAAh', '.aAAa.', 'aAAa..', 'Aaa...'],
  stalactite: ['aAAAAAAAAAAAAAAa', '.aAAAAAAAAAAAAa.', '..aAAAAhAAAAAa..', '..aAAAhAAAAAAa..', '...aAAhAAAAAa...', '...aAhAAAAAAa...', '....aAhAAAAa....', '....aAhAAAAa....', '.....aAAAAa.....', '.....aAAAAa.....', '......aAAa......', '......aAAa......', '.......aa.......'],
  bossBody: [
    '...............Y........','............Y.yYY..Y....','...........aYYYYYYYy....',
    '.........ahhhhAAAAAa....','..........hAAAAAkkkAa...','........ahhhAAkkwrrkAYY.',
    '.........haAAAkkrYrkYYYY','........aAAAAAAkkkkYYyyy','.........aaaaAAAAYyyya..',
    '......ahhhAAAYYYYyAAa...','....ahhAAAhAAAyyYAhaa...','..ahhAAAAhAAhAArAhAa....',
    '.aAAaaAAaAAaAAhAAaa.....','aAaa..aaAAaAaaaaaa......','aa......aayyaaayy.......',
    '.........YYY..YYY.......',
  ],
  boar0: ['...........kk...', '.....aaaaaAAk...', '...aAAAAAAAAAa..', '..aAAhhAAAAAwkA.', '.aAAhAAAAAAAkkAA', 'aAAAAAAAAAAAAPPw', 'aAAAAAAAAAAAAPpw', '.aAAAAAAAAAAAAa.', '..aaaaaaaaaaaa..', '..kk..kk..kk.kk.', '..k...k....k..k.'],
  boar1: ['...........kk...', '.....aaaaaAAk...', '...aAAAAAAAAAa..', '..aAAhhAAAAAwkA.', '.aAAhAAAAAAAkkAA', 'aAAAAAAAAAAAAPPw', 'aAAAAAAAAAAAAPpw', '.aAAAAAAAAAAAAa.', '..aaaaaaaaaaaa..', '...kk..kk.kk.kk.', '....k..k...k..k.'],
  boarMad: ['...........kk...', '.....aaaaaAAk...', '...aAAAAAAAkkk..', '..aAAhhAAAAArkA.', '.aAAhAAAAAAAkkAA', 'aAAAAAAAAAAAAPPw', 'aAAAAAAAAAAAAPpw', '.aAAAAAAAAAAAAa.', '..aaaaaaaaaaaa..', '.kk...kk.kk...kk', 'k......k.k......'],
  bomb0: ['.........hY...', '........Fy....', '.......F......', '...aaaaaa.....', '..aAAAAAAa....', '.aAhhAAAAAa...', '.aAhAAAwkwkA..', '.aAAAAAwkwkA..', '.aAAAAAAAAAa..', '..aAAAAAAAa...', '...aaaaaaa....', '..kk.....kk...'],
  bomb1: ['..........Y...', '........Fh....', '.......F......', '...aaaaaa.....', '..aAAAAAAa....', '.aAhhAAAAAa...', '.aAhAAAwkwkA..', '.aAAAAAwkwkA..', '.aAAAAAAAAAa..', '..aAAAAAAAa...', '...aaaaaaa....', '...kk...kk....'],
  ghost0: ['....hhhhh.....', '..hhAAAAAhh...', '.hAAAAAAAAAh..', 'hAAAkkAAkkAAa.', 'hAAAkkAAkkAAa.', 'hAAAAAAAAAAAa.', 'hAAAArrrrAAAa.', 'hAAAAArrAAAAa.', 'hAAAAAAAAAAa..', '.aAAAAAAAAAa..', '..aAAaAAaAAa..', '...aa.aa.aa...'],
  ghostShy: ['....hhhhh.....', '..hhAAAAAhh...', '.hAAAAAAAAAh..', 'hAAhhhAhhhAAa.', 'hAAhbbAhbbAAa.', 'hAAAAAAAAAAAa.', 'hAAAAAAAAAAAa.', 'hAAAAAkkAAAAa.', 'hAAAAAAAAAAa..', '.aAAAAAAAAAa..', '..aAAaAAaAAa..', '...aa.aa.aa...'],
  leaper0: ['....YY......', '...YRRY.....', '..YRRRRY....', '.YRRwkRRYY..', 'YRRRkkRRRRY.', 'YRRRRRRRRRRY', '.YRRRRRRRRY.', '..YRRyRRRY..', '...YRyyRY...', '....YRRY....', '.....YY.....'],
  leaper1: ['.....YY.....', '...YYRRY....', '..YRRRRRY...', '.YRRwkRRRY..', 'YRRRkkRRRRY.', 'YRRRRRRRRRRY', '.YRRRRRRRRY.', '..YRRRyRRY..', '...YRyyRY...', '...YRRRY....', '....YY......'],
  cloudy0: ['......hhhh..........', '....hhAAAAhh..hhh...', '..hhAAAAAAAAhhAAAh..', '.hAAAkAAAAAkAAAAAAh.', 'hAAAAAkkAAkkAAAAAAAa', 'hAAAAAwkAAwkAAAAAAAa', 'hAAAAAAAAAAAAAAAAAAa', '.aAAAAAkkkkkAAAAAAa.', '..aaAAAAAAAAAAAaaa..', '....aaaaaaaaaaa.....'],
  cloudy1: ['..........hhhh......', '...hhh..hhAAAAhh....', '..hAAAhhAAAAAAAAhh..', '.hAAAAAAkAAAAAkAAAh.', 'hAAAAAAAAkkAAkkAAAAa', 'hAAAAAAAAwkAAwkAAAAa', 'hAAAAAAAAAAAAAAAAAAa', '.aAAAAAAAkkkkkAAAAa.', '..aaaAAAAAAAAAAAaa..', '.....aaaaaaaaaaa....'],
  penguin0: ['....hhhh......', '...hAAAAa.....', '..hAAwwkwk....', '..hAAwwkkYY...', '..AAwwwwwYy...', '.AAwwwwwwA....', 'RRRRRwwwwAa...', '.AAwwwwwwAa...', '.aAbwwwwwa....', '..aAbbwwa.....', '...aaaaa......', '..YY...YY.....'],
  penguin1: ['....hhhh......', '...hAAAAa.....', '..hAAwwkwk....', '..hAAwwkkYY...', '..AAwwwwwYy...', '.AAwwwwwwA....', '.RRRRRwwwAa...', '.AAwwwwwwAa...', '.aAbwwwwwa....', '..aAbbwwa.....', '...aaaaa......', '...YY.YY......'],
  penguinSlide: ['..............', '..............', '..............', '....hhhhhh....', '..hAAwwwwwAhk.', '.hAwwwwwwwwwkY', 'RRRwwwwwwwwAYy', '.aAbbbbbbbAA..', '..aaaaaaaaa...', '..............', '..............', '..............'],
  ball0: ['...aaaaa...', '..aAAAAAa..', '.aAhhAAAAa.', 'aAhAAAAwkAa', 'aAAAAAAkkAa', 'aAAAAAAAAAa', 'aAAAAAAAAAa', '.aAAAAAAAa.', '..aAAAAAa..', '...aaaaa...'],
  // ---- New Enemies ----
  shielder0: [
    '....YYYY......SS',
    '..aAAAAAAa...SSS',
    '.aAhhAAAAAa..SYs',
    '.AhAAAAwkAAa.SYs',
    '.AAAAAAkkAAa.SSs',
    '.aAAAAAAAAAa.SSs',
    '.aaAAAAAAAaa.SSs',
    '..aaaaaaaaa..sss',
    '..k..k..k.k...s.',
    '.k..k..k..k.....',
  ],
  shielder1: [
    '....YYYY......SS',
    '..aAAAAAAa...SSS',
    '.aAhhAAAAAa..SYs',
    '.AhAAAAwkAAa.SYs',
    '.AAAAAAkkAAa.SSs',
    '.aAAAAAAAAAa.SSs',
    '.aaAAAAAAAaa.SSs',
    '..aaaaaaaaa..sss',
    '...k..k.k..k..s.',
    '..k..k...k.k....',
  ],
  frostwisp0: [
    '.....hh.....',
    '...hhAAhh...',
    '..hAAAAAAh..',
    '.hAAbkAbkAh.',
    '.hAAkkAkkAh.',
    '.hAAAAAAAAa.',
    '..aAbbbbAa..',
    '...aAAAAa...',
    '..a..aa..a..',
    '.....a......',
  ],
  frostwisp1: [
    '.....hh.....',
    '...hhAAhh...',
    '..hAAAAAAh..',
    '.hAAbkAbkAh.',
    '.hAAkkAkkAh.',
    '.hAAAAAAAAa.',
    '..aAbbbbAa..',
    '...aAAaAa...',
    '...a.aa.a...',
    '....a..a....',
  ],
  hopper0: [
    '....hRRRRh....',
    '..hRRhRRhRRh..',
    '.hRRRRRRRRRRr.',
    'RRRRhRRRRhRRRr',
    '.rrrrrrrrrrrr.',
    '...BBBBBBBB...',
    '..BBwkBBwkBb..',
    '..BBkkBBkkBb..',
    '...bbbbbbbb...',
    '...bb....bb...',
  ],
  hopper1: [
    '..............',
    '..hRRRRRRRRh..',
    '.hRRhRRRRhRRr.',
    'hRRRRRRRRRRRRr',
    'rrrrrrrrrrrrrr',
    '..BBBBBBBBBB..',
    '..BBwkBBwkBb..',
    '...bbbbbbbb...',
    '..bb......bb..',
    '..............',
  ],
  thorner0: [
    '.....R..R.....',
    '...GGYGGYGG...',
    '..GhGGGGGGhG..',
    '.RGGGGkkGGGGR.',
    '..GGGkYYkGGG..',
    '.RGGGGkkGGGGR.',
    '..GgGGGGGGgG..',
    '...ggGGGGgg...',
    '.....gggg.....',
    '....gggggg....',
  ],
  thorner1: [
    '....RR..RR....',
    '..RGGYGGYGGR..',
    '.hGGGGGGGGGGh.',
    'RGGGGkYYkGGGGR',
    '.GGGkYYYYkGGG.',
    'RGGGGkYYkGGGGR',
    '.gGGGGGGGGGGg.',
    '..RggGGGGggR..',
    '....gggggg....',
    '...gggggggg...',
  ],
  magmaroll0: [
    '....R.Y.R.....',
    '..aARRYRRAa...',
    '.aAARAAAAAa...',
    'aAAARAAwkAAa..',
    'aAAAYAAkkAAa..',
    '.aAARAAAAAAa..',
    '..aAAAAAAAa...',
    '...aaaaaaa....',
    '..kk.....kk...',
  ],
  magmaroll1: [
    '....Y.R.Y.....',
    '..aAYRRYAAa...',
    '.aAAYAAAAAa...',
    'aAAARAAwkAAa..',
    'aAAAYAAkkAAa..',
    '.aAAYAAAAAAa..',
    '..aAAAAAAAa...',
    '...aaaaaaa....',
    '...kk...kk....',
  ],
  // ---- Powerups & Props ----
  pStar: ['.....h.....', '....hYy....', '....hYy....', 'hhhhYYYYyyy', '.hYYYYYYYy.', '..hYkYkYy..', '...YYYYYy..', '..hYYYYYYy.', '..YYy.yYYy.', '.hYy...yYy.', '.yy.....yy.'],
  pShield: ['.hhhhhhhhh.', 'hAAAAwAAAAa', 'hAAAwwwAAAa', 'hAAAAwAAAAa', 'hAAAAAAAAAa', '.hAAAAAAAa.', '.hAAAAAAAa.', '..hAAAAAa..', '...hAAAa...', '....hAa....', '.....a.....'],
  pWings: ['..........hh', '.......hhhAa', '....hhhAAAa.', '..hhAAAAAa..', '.hAAAAAAa...', 'hAAAbAAAAa..', 'hAAbAAAAAAa.', '.abAAbAAAa..', '...abAAAa...', '.....aaa....'],
  pMagnet: ['.SSs...SSs.', '.SSs...SSs.', '.RRr...BBb.', '.RRr...BBb.', '.RRr...BBb.', '.RRr...BBb.', '.RRRr.BBBb.', '..RRRBBBb..', '...rRBBb...', '....rbb....'],
  pChrono: ['.YYYYYYYYY.', '..yhhCChy..', '...yCCCCy..', '....yCCy...', '.....yy....', '....yCCy...', '...yChCCy..', '..yCCCCCCy.', '.YYYYYYYYY.'],
  pInferno: ['.....h.....', '....hYh....', '...hYYYh...', '..hRYYYRr..', '.hRRYYYRRr.', '.RRRYYYRRr.', '.RRhYYYRRr.', '..RRRYYRr..', '...RRRRr...', '....rrr....'],
  pTitan: ['....GGG....', '..GGGGGGG..', '.gGGGGGGGg.', '.ggggggggg.', '..hAAAAAa..', '.hAhAAAAAa.', '.hAAAAAAAa.', '..aAAAAAaa.', '...aAAAaa..', '....aaa....'],
  relic: [
    '....hYYh....',
    '...hYYYYh...',
    '..hYYCCYYy..',
    '.hYYCwwCYYy.',
    'hYYYCCCCYYYy',
    'hYYYYYYYYYYy',
    '.yYYYRRYyYy.',
    '..yYYYYYYy..',
    '...yYYYYy...',
    '....yyyy....',
  ],
  dashCrys: [
    '....hh....',
    '...hwwh...',
    '..hwAAAh..',
    '.hwAAAAAa.',
    'hAAAAAAAAa',
    'aAAAAAAAAa',
    '.aAAAAAAa.',
    '..aAAAAa..',
    '...aAAa...',
    '....aa....',
  ],
  grapple: [
    '...hYYYYh...',
    '..hYYhhYYy..',
    '.hYYy..yYYy.',
    '.YYy.GG.yYY.',
    '.YYy.GG.yYY.',
    '.yYYy..yYYy.',
    '..yYYYYYYy..',
    '...yyyyyy...',
  ],
  boost: [
    '....CCCC....',
    '..CCwwwwCC..',
    '.CwC.YY.CwC.',
    'CwC..YY..CwC',
    'CwC.YYYY.CwC',
    'CwC..YY..CwC',
    '.CwC.YY.CwC.',
    '..CCwwwwCC..',
    '....cccc....',
  ],
  bubbleProj: [
    '....hhhh....',
    '..hhAAAAhh..',
    '.hAwwAAAAAh.',
    '.hAwAAAAAAa.',
    'hAAAAAAAAAAa',
    'hAAAAAAAAAAa',
    'hAAAAAAAAAAa',
    '.aAAAAAAAAa.',
    '.aAAbbbbAAa.',
    '..aaAAAAaa..',
    '....aaaa....',
  ],
  iceShard: [
    '....hh..',
    '..hhAAh.',
    'hhAAAAAh',
    'aAAAAAAa',
    '..aaAAa.',
    '....aa..',
  ],
  fireball: [
    '..hYYh..',
    '.hYYYYR.',
    'hYYwwYRR',
    'hYYwwYRR',
    '.RYYYYRr',
    '..RRRRr.',
  ],
  shockwave: [
    '.....h......',
    '....hYh.....',
    '...hAAAh....',
    '..hAAAAAa...',
    '.hAAAYAAAa..',
    'hAAAAAAAAAa.',
    'aAAAAAAAAAa.',
    'aaaaaaaaaaa.',
  ],
  // ---- Hats (12x7) ----
  hatSprout: [
    '....hh..hh..',
    '...hGGhhGGh.',
    '....gGGGGGg.',
    '.....gGGg...',
    '......gg....',
    '......gg....',
  ],
  hatShades: [
    '............',
    'kkkkkkkkkkkk',
    'khwkk..khwkk',
    'khhkk..khhkk',
    '.kkk....kkk.',
    '............',
  ],
  hatWizard: [
    '.....hA.....',
    '....hAAA....',
    '...hAAYAA...',
    '..hAAAAAAa..',
    '.hAAAAAAAAa.',
    'YYYYYYYYYYYY',
  ],
  hatViking: [
    'w..........w',
    'ww..hAAh..ww',
    'ywwhAAAAhwwy',
    '.yyAAAAAAyy.',
    '..YYYYYYYY..',
    '..aAAAAAAa..',
  ],
  hatHalo: [
    '..hYYYYYYh..',
    '.hYh....hYh.',
    '..hYYYYYYh..',
    '............',
    '............',
    '............',
  ],
  hatCrown: [
    '.Y...YY...Y.',
    '.Yh.hYYh.hY.',
    '.YYhYYYYhYY.',
    '.YYRYCYRYyY.',
    '.YYYYYYYYYy.',
    '.yyyyyyyyyy.',
  ],
  wingUp: ['aa............', 'aAa...........', 'aAAa..........', '.aAAa.........', '.aAhAa........', '..aAhAa.......', '..aAAhAaa.....', '...aAAAAAAa...', '....aaAAAAAAa.', '......aaaaaaa.'],
  wingMid: ['..............', '..............', '..............', 'aaaa..........', 'aAAAaaa.......', '.aAhhAAAaaa...', '..aaAAhhAAAAa.', '....aaaAAAAAa.', '.......aaaaaa.', '..............'],
  wingDown: ['..............', '..............', '..............', '..............', '.........aaaa.', '......aaAAAAa.', '...aaAAhAAAa..', '.aaAAhAAAaa...', 'aAAhAAaaa.....', 'aaaaa.........'],
};

const ART = {};
function buildArt() {
  ART.burr = [false,true].map(flip => makeSprite([
    '.......hh.......','...h..hRRh..h...','...Rh.RRRR.hR...','...RRRRRRRRRR...',
    '....RrRRRRrR....','..RRRkkkkkkRRR..','.RRRkwkkkkwkRRR.','hRRRkwwkkwwkRRRh',
    'hRRRkkkkkkkkRRRh','.rRRRkwwwwkRRRr.','..rRRRkkkkRRRr..','....rRRRRRRr....',
    '...RRrrrrrrRR...','...rh.rrrr.hr...','...r..hrrh..r...','.......hh.......',
  ].map(row=>flip?[...row].reverse().join(''):row),{...PAL.plant,h:'#ffe28a'},INK,'burr'));
  const S = SPRITE_ROWS, mk = (k, pal, ol) => makeSprite(S[k], pal, ol, k);
  ART.chars = {};
  for (const c of CHARACTERS) ART.chars[c.id] = buildCharFrames(c);
  ART.beetle = [mk('beetle0', PAL.beetle, '#1d0f18'), mk('beetle1', PAL.beetle, '#1d0f18')];
  ART.spiny = [mk('spiny0', PAL.spiny, '#1d0f18'), mk('spiny1', PAL.spiny, '#1d0f18')];
  ART.bat = [mk('bat0', PAL.bat, '#160e2a'), mk('bat1', PAL.bat, '#160e2a')];
  ART.batHang = mk('batHang', PAL.bat, '#160e2a');
  ART.plant = [mk('plant0', PAL.plant, '#1d0f18'), mk('plant1', PAL.plant, '#1d0f18')];
  ART.wasp = [mk('wasp0', PAL.wasp, '#1d150a'), mk('wasp1', PAL.wasp, '#1d150a')];
  ART.slime = [mk('slime0', PAL.slime, '#0c2224'), mk('slime1', PAL.slime, '#0c2224')];
  const g1 = mk('gem1', PAL.gem, '#0b2a44');
  ART.gem = [mk('gem0', PAL.gem, '#0b2a44'), g1, mk('gem2', PAL.gem, '#0b2a44'), { ...g1, c: g1.f, f: g1.c }];
  ART.mimic = [mk('mimic0', PAL.mimic, '#0b2a44'), mk('mimic1', PAL.mimic, '#0b2a44')];
  ART.heart = mk('heart', PAL.heart, '#2a0a14');
  ART.heartEmpty = mk('heart', PAL.heartEmpty, '#140c20');
  ART.spring = [mk('spring0', PAL.spring, '#1a1428'), mk('spring1', PAL.spring, '#1a1428')];
  ART.sign = mk('sign', PAL.sign, '#2a1808');
  ART.rock = mk('rock', PAL.rock, '#241c2a');
  ART.seed = mk('seed', PAL.seed, '#2a1a08');
  ART.feather = mk('feather', PAL.feather, '#0c0c18');
  ART.boss = buildBossFrames(PAL.boss);
  ART.bossHurt = buildBossFrames(PAL.bossHurt);
  ART.bossBramble = buildBrambleBoss(PAL.bramble);
  ART.bossBrambleHurt = buildBrambleBoss(PAL.brambleHurt);
  ART.bossIgnis = buildIgnisBoss(PAL.ignis);
  ART.bossIgnisCool = buildIgnisBoss(PAL.ignisCool);
  ART.bossGlacia = buildGlaciaBoss(PAL.glacia);
  ART.bossGlaciaHurt = buildGlaciaBoss(PAL.glaciaHurt);
  ART.crusher = [buildCrusher(false), buildCrusher(true)];
  ART.boulder = buildBoulder(14, '#8a7f8e', '#5e5466', '#b8aec0');
  ART.snowball = buildBoulder(14, '#e8f2ff', '#9ab4d8', '#ffffff');
  ART.dawnGem = buildDawnGem();
  ART.clouds = [buildCloud(38, 14, 1), buildCloud(56, 18, 2), buildCloud(30, 12, 3), buildCloud(68, 20, 4)];
  ART.boar = [mk('boar0', PAL.boar, '#1d0f18'), mk('boar1', PAL.boar, '#1d0f18')];
  ART.boarMad = mk('boarMad', PAL.boar, '#1d0f18');
  ART.bomb = [mk('bomb0', PAL.bomb, '#0c0a18'), mk('bomb1', PAL.bomb, '#0c0a18')];
  ART.bombLit = [mk('bomb0', PAL.bombLit, '#0c0a18'), mk('bomb1', PAL.bombLit, '#0c0a18')];
  ART.ghost = mk('ghost0', PAL.ghost, '#2a1a3a'); ART.ghostShy = mk('ghostShy', PAL.ghost, '#2a1a3a');
  ART.leaper = [mk('leaper0', PAL.leaper, '#2a0a0a'), mk('leaper1', PAL.leaper, '#2a0a0a')];
  ART.cloudy = [mk('cloudy0', PAL.cloudy, '#1a1428'), mk('cloudy1', PAL.cloudy, '#1a1428')];
  ART.penguin = [mk('penguin0', PAL.penguin, '#0c0c18'), mk('penguin1', PAL.penguin, '#0c0c18')];
  ART.penguinSlide = mk('penguinSlide', PAL.penguin, '#0c0c18');
  ART.cannonball = mk('ball0', PAL.ball, '#0c0a18');
  // New enemies
  ART.shielder = [mk('shielder0', PAL.shielder, '#121428'), mk('shielder1', PAL.shielder, '#121428')];
  ART.frostwisp = [mk('frostwisp0', PAL.frostwisp, '#10243a'), mk('frostwisp1', PAL.frostwisp, '#10243a')];
  ART.hopper = [mk('hopper0', PAL.hopper, '#241020'), mk('hopper1', PAL.hopper, '#241020')];
  ART.thorner = [mk('thorner0', PAL.thorner, '#102010'), mk('thorner1', PAL.thorner, '#102010')];
  ART.magmaroll = [mk('magmaroll0', PAL.magmaroll, '#18080a'), mk('magmaroll1', PAL.magmaroll, '#18080a')];
  // Powerups & interactive world items
  ART.power = {
    star: mk('pStar', PAL.pStar, '#3a2408'),
    shield: mk('pShield', PAL.pShield, '#0c2a50'),
    wings: mk('pWings', PAL.pWings, '#2a3a60'),
    magnet: mk('pMagnet', PAL.pMagnet, '#200c18'),
    chrono: mk('pChrono', PAL.pChrono, '#14243a'),
    inferno: mk('pInferno', PAL.pInferno, '#3a1008'),
    titan: mk('pTitan', PAL.pTitan, '#2a1608'),
  };
  ART.relic = mk('relic', PAL.relic, '#3a2008');
  ART.dashCrystal = mk('dashCrys', PAL.dashCrys, '#0c3024');
  ART.dashCrystalDim = mk('dashCrys', PAL.dashCrysDim, '#141820');
  ART.grappleRing = mk('grapple', PAL.grapple, '#2a1a08');
  ART.boostRing = mk('boost', PAL.boost, '#0c2440');
  ART.bubbleProj = mk('bubbleProj', PAL.bubbleProj, '#123a60');
  ART.iceShard = mk('iceShard', PAL.iceShard, '#102a4a');
  ART.fireball = mk('fireball', PAL.fireball, '#2a0c08');
  ART.shockwave = mk('shockwave', PAL.shockwave, '#2a1808');
  // Cosmetic hats
  ART.hats = {
    sprout: mk('hatSprout', PAL.hatSprout, '#122818'),
    shades: mk('hatShades', PAL.hatShades, null),
    wizard: mk('hatWizard', PAL.hatWizard, '#180c30'),
    viking: mk('hatViking', PAL.hatViking, '#1a1828'),
    halo: mk('hatHalo', PAL.hatHalo, null),
    crown: mk('hatCrown', PAL.hatCrown, '#3a2008'),
  };
  ART.saw = buildSawFrames(10);
  ART.sawBig = buildSawFrames(14);
  ART.glow = {};
  for (const [k, col] of Object.entries({
    gold: '255,216,74', cyan: '90,230,255', red: '255,90,60', white: '255,255,255',
    pink: '255,120,180', violet: '180,120,255', green: '122,255,154', orange: '255,140,40',
    ice: '150,230,255', electric: '255,245,110',
  })) ART.glow[k] = buildGlow(32, col);
  ART.lightMask = buildLightMask(64);
}

// Pre-baked soft radial alpha stamp for zero-allocation dynamic lighting
function buildLightMask(r) {
  const c = newCanvas(r * 2, r * 2), g = c.getContext('2d');
  const gr = g.createRadialGradient(r, r, 0, r, r, r);
  gr.addColorStop(0, 'rgba(0,0,0,1)');
  gr.addColorStop(0.55, 'rgba(0,0,0,0.72)');
  gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr; g.fillRect(0, 0, r * 2, r * 2);
  return c;
}

// soft round light used with additive blending (bloom on gems, fire, power-ups)
function buildGlow(r, rgb) {
  const c = newCanvas(r * 2, r * 2), g = c.getContext('2d');
  const gr = g.createRadialGradient(r, r, 0, r, r, r);
  gr.addColorStop(0, `rgba(${rgb},0.55)`); gr.addColorStop(0.35, `rgba(${rgb},0.22)`); gr.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = gr; g.fillRect(0, 0, r * 2, r * 2);
  return c;
}
function glow(kind, x, y, r, a = 1) {
  const img = ART.glow[kind]; if (!img) return;
  const prev = ctx.globalCompositeOperation;
  ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a;
  ctx.drawImage(img, Math.round(x - r), Math.round(y - r), r * 2, r * 2);
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = prev;
}

// spinning saw blade frames: steel disc, teeth, hub
function buildSawFrames(r) {
  const frames = [];
  for (let f = 0; f < 6; f++) {
    const d = r * 2 + 4, c = newCanvas(d, d), g = c.getContext('2d');
    const img = g.createImageData(d, d), px = new Uint32Array(img.data.buffer);
    const cx = d / 2, cy = d / 2, rot = (f / 6) * (Math.PI / 4) * 2;
    for (let y = 0; y < d; y++) for (let x = 0; x < d; x++) {
      const dx = x + 0.5 - cx, dy = y + 0.5 - cy, dist = Math.hypot(dx, dy);
      const a = Math.atan2(dy, dx) + rot;
      const tooth = ((a / (Math.PI * 2)) * 12 % 1 + 1) % 1;
      const edge = r - 2 + tooth * 3;
      let col = null;
      if (dist <= edge) {
        if (dist > edge - 1.2) col = '#1a1428';
        else if (dist > r - 3.5) col = tooth > 0.6 ? '#ffffff' : '#c8d0e0';
        else if (dist < 2.2) col = '#3a3448';
        else if (dist < 3.6) col = '#ffd84a';
        else col = Math.sin(a * 3) > 0.4 ? '#a4acc4' : dx - dy < 0 ? '#8a92aa' : '#6c7490';
      }
      if (col) { const [R, G, B] = hexToRgb(col); px[y * d + x] = ((255 << 24) | (B << 16) | (G << 8) | R) >>> 0; }
    }
    g.putImageData(img, 0, 0);
    frames.push(c);
  }
  return frames;
}

// Boss 4: Stormbeak Emperor (42x32)
function buildBossFrames(pal) {
  const S = SPRITE_ROWS;
  const farPal = { ...pal, A: pal.a, h: pal.A, a: '#0c0c18' };
  const out = {};
  const body = makeSprite(S.bossBody, pal, '#0c0c18', 'bossBody');
  const wings = { up: S.wingUp, mid: S.wingMid, down: S.wingDown };
  const stunnedPal = { ...pal, w: pal.k, r: pal.k };
  const stunBody = makeSprite(S.bossBody, stunnedPal, '#0c0c18', 'bossStun');
  for (const k in wings) {
    const near = makeSprite(wings[k], pal, '#0c0c18', 'wing');
    const far = makeSprite(wings[k], farPal, '#0c0c18', 'wingFar');
    const build = (b) => {
      const c = newCanvas(42, 32); const g = c.getContext('2d');
      g.drawImage(far.c, 9, 6 + (k === 'up' ? -2 : 0));
      g.drawImage(b.c, 8, 10);
      g.drawImage(near.c, 4, 8 + (k === 'up' ? -4 : 0));
      return wrapSprite(c);
    };
    out[k] = build(body);
    if (k === 'down') out.stun = build(stunBody);
  }
  return out;
}

// Boss 1: King Bramblehorn — armored mossy giant boar chieftain (34x26)
function buildBrambleBoss(pal) {
  const mk = (mad, legs, stun = false) => {
    const rows = [
      '................Y',
      '.............Y.YYY..Y',
      '........G....YYYYYYyy...',
      '......h.GGg..yyryyyyy..hh',
      '......GhGGGggAAAAAAAaaAhA...G.',
      '....GGGGGggAAAAhaAaaAhhAAaGGG',
      '...gGGGggAhhAAAhaaakAAaaAAAa',
      '..gGGghhAAaAAaAAhaAkkkaAAAAAa',
      '.gGggAAAhAAaAhAaAAaaakkkAAAAAa..w',
      '.aagAAaaaAAaAAaAAAaaakwXkAAAaa.ww',
      'aAhAAAaAhAAaaAaaAAaaakkkAAhhhhww',
      'aAAaahAAaAaaAAaaaAwAAaAaaAhAAwwa',
      'aAaAaAaaAaaAAaaaaAwwAaaaaAhkAwwka',
      '.aAaaaaaaAAaAaaaaaAwwwaaAAhAAAAaa',
      '..aaaaaAAAaaaaAaaaaaawwwaaaaaaaa',
      '...aaAAAaaaaaaAAAAaaaaaaakkkka',
      '....aAAaaa....aAAaaa..aAAaaa',
      legs ? '.....aAAa.aa....aAAa...aAAa' : '...aAAa..aaa..aAAa......aAAa',
      legs ? '.....kkkk.kk....kkkk...kkkk' : '...kkkk..kkk..kkkk......kkkk',
    ].map(row => row.replace('X',stun?'k':mad?'r':'w').padEnd(34,'.'));
    return makeSprite(rows,pal,'#201324','bramble');
  };
  return {walk0:mk(false,0),walk1:mk(false,1),charge:mk(true,0),stun:mk(false,1,true)};
}

// A volcanic salamander with plates of obsidian and an ember-filled jaw.
function buildIgnisBoss(pal) {
  const mk = (open, tall) => {
    const rows = [
      tall ? '................Y.....Y' : '.................Y',
      '...........Y...YY.y..YY....Y',
      '...........YY.yYYyY.yYy..yY',
      '.......Y..yYYyYYYyYyYyy.yYy',
      '.......Yy.yyAAOOOAyAAOyyyaa',
      '......yAYyAAOOoooOOAAAOAAAah',
      '.....yYAAOOOoAAAaooOOAhhAAAAh',
      '.....aAAOooAYYyAAaaoookkAAAhAaa',
      '....aAOooAYyAAaAaaaakwwkAaaaaAAha',
      '.Y.aAOoAYyAAaAOooAaaakkAYyAAAkAAa',
      'YYyAOoAYAAAaOOoAoOAaaAYYYyyyyyyya',
      open ? 'yAYaoAAAYaAOoAAaooAAakwwkkkwkkk' : 'yAYaoAAAYaAOoAAaooAAakkkkkkkkkk',
      open ? 'aAAaAAAYyAOoAhhAaooAAkYYYYyyyyy' : 'aAAaAAAYyAOoAhhAaooAAaaAAaaAAaa',
      open ? '.aaAAAYyAAOAAhhAAaoAakwwkkkwkkk' : '.aaAAAYyAAOAAhhAAaoAaaaaaaaaaa',
      '...aaaAaaAOAAAAAaoAaayyyAAAAAaa',
      '.....aAAaAaaAAaaAaaaAaaaaaaa',
      '.....aAOoa..aaaa....aAOoa',
      '....aAOOoa.........aAOOoa',
      '....wwaaww.........wwaaww',
    ].map(row => row.padEnd(34,'.'));
    return makeSprite(rows,pal,'#1b1126','ignis');
  };
  return { idle0:mk(false,false), idle1:mk(false,true), roar:mk(true,true) };
}

// Boss 3: Glacia the Frost Owl — regal giant crystal owl (42x32)
function buildGlaciaBoss(pal) {
  const bodyRows = [
    '......C....hh....C......','......hC..ChhC..Ch......','......hCChCCCCchCa......',
    '....ChhhAAhYYhAAhhhC....','.....hAAccAAAAcchAa.....','....hAAkkwccccwkkAAa....',
    '....hAAkkYkcckYkkAAa....','....aAAckkcYYckkcAAa....','...aAhAAAAAYYAAAAAhAa...',
    '..aAhAAhAAAYYAAAhAAhAa..','...aAAhAACAAAACAAhAAa...','....aAAACcCAACcCAAAa....',
    '.....aAAAccCCccAAAa.....','......aAAAAAAAAAAa......','.......aaYYaaYYaa.......',
    '........YYY..YYY........',
  ];
  const S = SPRITE_ROWS;
  const farPal = { ...pal, A: pal.a, h: pal.A, a: '#1c3860' };
  const body = makeSprite(bodyRows, pal, '#102038', 'glaciaBody');
  const stunBody = makeSprite(bodyRows, { ...pal, w: pal.k, C: '#88b4dc' }, '#102038', 'glaciaStun');
  const wings = { up: S.wingUp, mid: S.wingMid, down: S.wingDown };
  const out = {};
  for (const k in wings) {
    const near = makeSprite(wings[k], pal, '#102038', 'gWing');
    const far = makeSprite(wings[k], farPal, '#102038', 'gWingFar');
    const build = (b) => {
      const c = newCanvas(44, 34); const g = c.getContext('2d');
      g.drawImage(far.f, 28, 9 + (k === 'up' ? -2 : 0));
      g.drawImage(b.c, 9, 10);
      g.drawImage(near.c, 0, 10 + (k === 'up' ? -4 : 0));
      return wrapSprite(c);
    };
    out[k] = build(body);
    if (k === 'down') out.stun = build(stunBody);
  }
  return out;
}

function buildCrusher(angry) {
  const c = newCanvas(34, 34); const g = c.getContext('2d');
  const R = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x + 1, y + 1, w, h); };
  R(0, 0, 32, 32, '#2a2438');
  R(1, 1, 30, 30, '#7d7690');
  R(1, 1, 30, 2, '#a59ebb');
  R(1, 1, 2, 30, '#958eaa');
  R(29, 3, 2, 28, '#5a536c');
  R(3, 29, 28, 2, '#5a536c');
  g.fillStyle = '#5a536c';
  for (const [x, y, w] of [[6, 8, 7], [20, 6, 6], [4, 22, 6], [22, 24, 6]]) g.fillRect(x + 1, y + 1, w, 1);
  for (let i = 0; i < 4; i++) R(3 + i * 7, 31, 6, 1, '#cfd6e4');
  if (angry) {
    R(6, 9, 7, 2, '#2a2438'); R(19, 9, 7, 2, '#2a2438');
    R(7, 11, 5, 5, '#ffffff'); R(20, 11, 5, 5, '#ffffff');
    R(9, 12, 3, 3, '#ff3a5a'); R(20, 12, 3, 3, '#ff3a5a');
    R(9, 20, 14, 5, '#2a2438'); R(10, 21, 2, 2, '#ffffff'); R(14, 21, 2, 2, '#ffffff'); R(18, 21, 2, 2, '#ffffff');
  } else {
    R(7, 11, 5, 5, '#ffffff'); R(20, 11, 5, 5, '#ffffff');
    R(9, 13, 2, 2, '#2a2438'); R(22, 13, 2, 2, '#2a2438');
    R(6, 9, 7, 1, '#2a2438'); R(19, 9, 7, 1, '#2a2438');
    R(10, 21, 12, 2, '#2a2438');
  }
  return wrapSprite(c);
}

function buildBoulder(r, base, dark, light) {
  const frames = [];
  for (let f = 0; f < 8; f++) {
    const d = r * 2 + 2;
    const c = newCanvas(d + 2, d + 2); const g = c.getContext('2d');
    const cx = r + 1.5, cy = r + 1.5;
    for (let y = 0; y < d; y++) for (let x = 0; x < d; x++) {
      const dx = x - cx + 0.5, dy = y - cy + 0.5;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist > r + 0.5) continue;
      let col = base;
      if (dist > r - 1) col = '#1a1428';
      else if (dx + dy > r * 0.7) col = dark;
      else if (dx + dy < -r * 0.6) col = light;
      g.fillStyle = col; g.fillRect(x + 1, y + 1, 1, 1);
    }
    const ang = (f / 8) * Math.PI * 2;
    g.fillStyle = dark;
    for (const off of [0, 2.1, 4.2]) {
      for (let t = 2; t < r - 2; t++) {
        const a = ang + off + t * 0.08;
        g.fillRect(Math.round(cx + Math.cos(a) * t) + 1, Math.round(cy + Math.sin(a) * t) + 1, 1, 1);
      }
    }
    frames.push(wrapSprite(c));
  }
  return frames;
}

function buildDawnGem() {
  const rows = [
    '.....hhhhhh.....', '....hwwYYYYh....', '...hwYYYYYYYh...', '..hwYYYYYYYYYh..', '.hYYYYYYYYYYYYy.',
    'hYYYYYYYYYYYYYYy', 'yYYYYYYYYYYYYYYy', '.yYYYYYYYYYYYYy.', '..yYYYYYYYYYYy..', '...yYYYYYYYYy...',
    '....yYYYYYYy....', '.....yYYYYy.....', '......yYYy......', '.......yy.......',
  ];
  return makeSprite(rows, { Y: '#ffcf3a', y: '#d07a10', h: '#fff4b0', w: '#ffffff' }, '#3a2008', 'dawnGem');
}

function buildCloud(w, h, seed) {
  const c = newCanvas(w, h); const g = c.getContext('2d');
  const rng = mulberry32(seed * 97);
  const puffs = [];
  for (let i = 0; i < 7; i++) puffs.push({ x: 6 + rng() * (w - 12), y: h * 0.52 + rng() * h * 0.22, r: h * (0.28 + rng() * 0.26) });
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let inside = false, top = false, mid = false;
    for (const p of puffs) {
      const dx = x - p.x, dy = y - p.y;
      if (dx * dx + dy * dy <= p.r * p.r) {
        inside = true;
        if (dy < -p.r * 0.35 && dx < p.r * 0.25) top = true;
        else if (dy < p.r * 0.2) mid = true;
      }
    }
    if (y > h - 3) inside = inside && x > 3 && x < w - 3;
    if (inside) {
      g.fillStyle = top ? '#ffffff' : mid ? '#f0f5ff' : (y > h * 0.72 ? '#b8cce8' : '#dce8fa');
      g.fillRect(x, y, 1, 1);
    }
  }
  return c;
}
