// =====================================================================
//  THEMES — painterly auto-tiled terrain + organic parallax backdrops
// =====================================================================
const THEMES = {
  meadow: {
    pattern: 'dirt', base: '#674042', dark: '#462e40', light: '#a1624c', edge: '#1b1c32',
    cap: 'grass', top: '#70c83c', topHi: '#d1f767', topDark: '#24754d',
    deco: ['tuft', 'tuft', 'flower', 'flowerY', 'pebble', 'fern', 'tuft'], decoRate: 0.67, under: 'roots', plank: 'wood',
    sky: ['#249dc6', '#fcf4bd'], skyHigh: ['#2a6ad0', '#8ccaf5'], sun: '#fff4c0', clouds: true,
    bg: 'meadow', weather: 'leaves', darkness: 0, music: 'meadow', stone: '#9a8f9e',
    fog: '#a3ece6', fogA: 0.28, foliageCol: ['#5cc24a', '#a4ec7a'],
  },
  forest: {
    pattern: 'dirt', base: '#5e4030', dark: '#43291c', light: '#7a5640', edge: '#1c120c',
    cap: 'grass', top: '#3fa04e', topHi: '#78d56e', topDark: '#226c3a',
    deco: ['fern', 'mushroom', 'tuft', 'log', 'tuft', 'fern'], decoRate: 0.48, under: 'vines', plank: 'wood',
    sky: ['#17394a', '#5f9c84'], skyHigh: ['#122e42', '#4c8476'], clouds: false,
    bg: 'forest', weather: 'fireflies', darkness: 0.18, music: 'forest', stone: '#8a8478',
    fog: '#4a8072', fogA: 0.28, foliageCol: ['#3fa04e', '#82de74'],
  },
  hollow: {
    pattern: 'dirt', base: '#503d2e', dark: '#34251a', light: '#705640', edge: '#18100a',
    cap: 'grass', top: '#2f9458', topHi: '#72d87e', topDark: '#1b5a38',
    deco: ['fern', 'lantern', 'mushroom', 'totem', 'tuft', 'log'], decoRate: 0.48, under: 'lanternVines', plank: 'wood',
    sky: ['#0f2826', '#3d5e44'], skyHigh: ['#0a1c24', '#2e4c3c'], sun: '#f5c26b', clouds: false,
    bg: 'hollow', weather: 'fireflies', darkness: 0.14, music: 'hollow', stone: '#6e786a',
    fog: '#587850', fogA: 0.26, foliageCol: ['#38a866', '#b8ea78'],
  },
  cave: {
    pattern: 'rock', base: '#4a4262', dark: '#342e48', light: '#5f577c', edge: '#16121f',
    cap: 'stone', top: '#6c6492', topHi: '#8f88b6', topDark: '#4a4262',
    deco: ['glowshroom', 'crystal', 'pebble', 'glowshroom', 'geode'], decoRate: 0.35, under: 'stalactites', plank: 'stone',
    sky: ['#0b0914', '#1f1a30'], skyHigh: ['#090712', '#1a152b'], clouds: false,
    bg: 'cave', weather: 'spores', backwall: false, darkness: 0.6, music: 'cave', stone: '#7a7090',
    fog: '#282042', fogA: 0.30, foliageCol: ['#5af0ff', '#c08aff'],
  },
  crystal: {
    pattern: 'crystal', base: '#483878', dark: '#2c2052', light: '#7664b4', edge: '#130c2a',
    vein: '#5ef2e8', veinHi: '#e0c4ff',
    cap: 'crystal', top: '#886ad6', topHi: '#dcc8ff', topDark: '#4c388e',
    deco: ['crystal', 'geode', 'glowshroom', 'crystal'], decoRate: 0.42, under: 'crystals', plank: 'stone',
    sky: ['#0c0a24', '#261c4e'], skyHigh: ['#08061c', '#1c2a58'], clouds: false,
    bg: 'crystal', weather: 'sparkles', backwall: false, darkness: 0.35, music: 'crystal', stone: '#7a6eb4',
    fog: '#48347e', fogA: 0.32, foliageCol: ['#64f0e8', '#d4a4ff'],
  },
  magma: {
    pattern: 'rock', base: '#3e2e30', dark: '#2a1e20', light: '#54403f', edge: '#120a0c', cracks: true,
    cap: 'stone', top: '#5c4642', topHi: '#7c605a', topDark: '#3e2e30',
    deco: ['ember', 'vent', 'pebble', 'ember'], decoRate: 0.28, under: 'drips', plank: 'stone',
    sky: ['#1a0707', '#4a120e'], skyHigh: ['#0e0408', '#30101a'], clouds: false,
    bg: 'magma', weather: 'embers', backwall: false, darkness: 0.42, music: 'magma', stone: '#6a5050',
    fog: '#5e1c14', fogA: 0.32, foliageCol: ['#ff7a1a', '#ffd25a'],
  },
  ruins: {
    pattern: 'brick', base: '#c9a66b', dark: '#a07c46', light: '#e4c58c', mortar: '#7d6038', edge: '#3a2a14',
    cap: 'grass', top: '#79c24e', topHi: '#b0e878', topDark: '#4a8a34',
    deco: ['tuft', 'flowerY', 'totem', 'tuft', 'flower'], decoRate: 0.36, under: 'vines', plank: 'wood',
    sky: ['#ff8a5a', '#ffd8a0'], skyHigh: ['#c05a8a', '#ffb08a'], sun: '#fff0b0', clouds: true,
    bg: 'ruins', weather: 'petals', darkness: 0, music: 'ruins', stone: '#a89070',
    fog: '#eca888', fogA: 0.24, foliageCol: ['#79c24e', '#c6f082'],
  },
  ice: {
    pattern: 'rock', base: '#7090bc', dark: '#526f9a', light: '#94b4dc', edge: '#1e2c48',
    cap: 'snow', top: '#eef6ff', topHi: '#ffffff', topDark: '#b8d0ec',
    deco: ['snowlump', 'pine', 'frostfern', 'snowlump'], decoRate: 0.32, under: 'icicles', plank: 'ice',
    sky: ['#6ab0e8', '#e0f4ff'], skyHigh: ['#3a78c8', '#bfe4ff'], sun: '#ffffff', clouds: true,
    bg: 'ice', weather: 'snow', darkness: 0, music: 'ice', stone: '#a0b8d8',
    fog: '#c0e0fa', fogA: 0.24, foliageCol: ['#b8e4ff', '#ffffff'],
  },
  storm: {
    pattern: 'brick', base: '#535c78', dark: '#3a4158', light: '#6c7694', mortar: '#2a3044', edge: '#141824',
    cap: 'stone', top: '#8590b0', topHi: '#aab4d0', topDark: '#5c6582',
    deco: ['rubble', 'rubble', 'tuftGrey'], decoRate: 0.20, under: 'chains', plank: 'metal',
    sky: ['#10152a', '#323c60'], skyHigh: ['#080a18', '#252c4c'], clouds: false,
    bg: 'storm', weather: 'rain', darkness: 0.2, music: 'storm', stone: '#7a84a0',
    fog: '#283254', fogA: 0.30, foliageCol: ['#7c88a6', '#aab4d0'],
  },
  sawmill: {
    pattern: 'wood', base: '#a8703c', dark: '#82522a', light: '#c88c50', mortar: '#5a3418', edge: '#2a160a',
    cap: 'grass', top: '#d89a3a', topHi: '#f8d070', topDark: '#a0602a',
    deco: ['tuft', 'mushroom', 'stump', 'log', 'pebble', 'tuft'], decoRate: 0.36, under: 'roots', plank: 'wood',
    sky: ['#ff8a5a', '#ffe0a0'], skyHigh: ['#d0607a', '#ffb08a'], sun: '#fff0b0', clouds: true,
    bg: 'sawmill', weather: 'autumn', darkness: 0, music: 'sawmill', stone: '#a08060',
    fog: '#e69878', fogA: 0.24, foliageCol: ['#e89638', '#f8d268'],
  },
  clouds: {
    pattern: 'puff', base: '#e4ecfc', dark: '#c4d2f0', light: '#ffffff', edge: '#7a88c0',
    cap: 'snow', top: '#ffffff', topHi: '#ffffff', topDark: '#dce6fa',
    deco: ['flower', 'flowerY', 'tuft', 'flower'], decoRate: 0.38, under: 'none', plank: 'rainbow',
    sky: ['#6ab4ff', '#ffd8f0'], skyHigh: ['#4a8aff', '#ffe4f6'], sun: '#ffffff', clouds: true,
    bg: 'clouds', weather: 'sparkles', darkness: 0, music: 'clouds', stone: '#c8d0e8',
    fog: '#f4d8f4', fogA: 0.18, foliageCol: ['#ffa8d8', '#fff4b8'],
  },
  summit: {
    pattern: 'brick', base: '#5a6280', dark: '#3c4460', light: '#747e9e', mortar: '#2a3044', edge: '#141824',
    cap: 'snow', top: '#e8f0ff', topHi: '#ffffff', topDark: '#a8b8d8',
    deco: ['rubble', 'snowlump', 'frostfern'], decoRate: 0.20, under: 'icicles', plank: 'metal',
    sky: ['#0c1024', '#2c2a50'], skyHigh: ['#080a1c', '#202246'], clouds: false,
    bg: 'summit', weather: 'rain', darkness: 0.1, music: 'boss', stone: '#8a94b0',
    fog: '#24284c', fogA: 0.28, foliageCol: ['#a8c4e8', '#e8f0ff'],
  },
};

// 4x4 ordered Bayer dithering matrix (values 0..15)
const BAYER4 = new Float32Array([
  0, 8, 2, 10,
  12, 4, 14, 6,
  3, 11, 1, 9,
  15, 7, 13, 5,
]).map((v) => (v + 0.5) / 16);

function bayerAt(x, y) {
  return BAYER4[((y & 3) << 2) | (x & 3)];
}

function hash2(x, y, s = 0) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

const _u32 = {};
function toU32(hex) {
  if (_u32[hex] !== undefined) return _u32[hex];
  const [r, g, b] = hexToRgb(hex);
  return (_u32[hex] = ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0);
}

function packU32(r, g, b, a = 255) {
  return (((a & 255) << 24) | ((b & 255) << 16) | ((g & 255) << 8) | (r & 255)) >>> 0;
}

function mixU32(a, b, t) {
  if (t <= 0) return a;
  if (t >= 1) return b;
  const k = (t * 256) | 0, ik = 256 - k;
  const r = (((a & 255) * ik + (b & 255) * k) >> 8);
  const g = ((((a >> 8) & 255) * ik + ((b >> 8) & 255) * k) >> 8);
  const bl = ((((a >> 16) & 255) * ik + ((b >> 16) & 255) * k) >> 8);
  return ((255 << 24) | (bl << 16) | (g << 8) | r) >>> 0;
}

function shadeU32(u, amt) {
  return amt >= 0 ? mixU32(u, 0xffffffff, amt) : mixU32(u, 0xff000000, -amt);
}

function makeRamp(hexes, fogHex, fogAmt = 0) {
  const arr = new Uint32Array(hexes.length);
  const fogU = fogHex ? toU32(fogHex) : 0;
  for (let i = 0; i < hexes.length; i++) {
    const u = toU32(hexes[i]);
    arr[i] = fogAmt > 0 && fogHex ? mixU32(u, fogU, fogAmt) : u;
  }
  return arr;
}

function pickRamp(ramp, v, x, y) {
  const n = ramp.length - 1;
  const s = (v <= 0 ? 0 : v >= 1 ? 0.9999 : v) * n;
  const i = s | 0;
  return ramp[i + (s - i > BAYER4[((y & 3) << 2) | (x & 3)] ? 1 : 0)];
}

function u32ToRgbStr(u) {
  return `rgb(${u & 255},${(u >> 8) & 255},${(u >> 16) & 255})`;
}

// A pixel buffer we can paint into and turn into a canvas
function PixBuf(w, h) {
  const c = newCanvas(w, h);
  const g = c.getContext('2d');
  const img = g.createImageData(w, h);
  const buf = new Uint32Array(img.data.buffer);
  const isPow2W = (w & (w - 1)) === 0;
  const wMask = w - 1;
  return {
    w, h, c, buf,
    put(x, y, hex) { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < w && y < h) buf[y * w + x] = toU32(hex); },
    putU(x, y, u) { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < w && y < h) buf[y * w + x] = u; },
    putWrapU(x, y, u) {
      y |= 0;
      if (y < 0 || y >= h) return;
      x |= 0;
      const wx = isPow2W ? (x & wMask) : (((x % w) + w) % w);
      buf[y * w + wx] = u;
    },
    blendU(x, y, u, a) {
      x |= 0; y |= 0;
      if (x < 0 || y < 0 || x >= w || y >= h) return;
      const idx = y * w + x;
      const dst = buf[idx];
      buf[idx] = dst ? mixU32(dst, u, a) : u;
    },
    blendWrapU(x, y, u, a) {
      y |= 0;
      if (y < 0 || y >= h) return;
      x |= 0;
      const wx = isPow2W ? (x & wMask) : (((x % w) + w) % w);
      const idx = y * w + wx;
      const dst = buf[idx];
      buf[idx] = dst ? mixU32(dst, u, a) : u;
    },
    getU(x, y) { x |= 0; y |= 0; return x >= 0 && y >= 0 && x < w && y < h ? buf[y * w + x] : 0; },
    rect(x, y, rw, rh, hex) {
      const u = toU32(hex);
      const x0 = Math.max(0, x | 0), y0 = Math.max(0, y | 0);
      const x1 = Math.min(w, (x + rw) | 0), y1 = Math.min(h, (y + rh) | 0);
      for (let j = y0; j < y1; j++) {
        const row = j * w;
        for (let i = x0; i < x1; i++) buf[row + i] = u;
      }
    },
    rectU(x, y, rw, rh, u) {
      const x0 = Math.max(0, x | 0), y0 = Math.max(0, y | 0);
      const x1 = Math.min(w, (x + rw) | 0), y1 = Math.min(h, (y + rh) | 0);
      for (let j = y0; j < y1; j++) {
        const row = j * w;
        for (let i = x0; i < x1; i++) buf[row + i] = u;
      }
    },
    clear(x, y) { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < w && y < h) buf[y * w + x] = 0; },
    isEmpty(x, y) { return x < 0 || y < 0 || x >= w || y >= h || buf[(y | 0) * w + (x | 0)] === 0; },
    // sunlit rim: brighten pixels whose upper-left neighbour is empty sky (zero-alloc in-place)
    rimLight(k = 0.14, tintHex = null) {
      const tintU = tintHex ? toU32(tintHex) : 0xffffffff;
      for (let y = h - 1; y >= 0; y--) {
        const row = y * w;
        const lastOpen = !buf[row + w - 1];
        for (let x = w - 1; x >= 0; x--) {
          const v = buf[row + x];
          if (!v) continue;
          const open = (x > 0 ? !buf[row + x - 1] : lastOpen) || (y > 0 && !buf[row - w + x]);
          if (open) buf[row + x] = mixU32(v, tintU, k);
        }
      }
    },
    // atmospheric bottom/valley mist fade blended smoothly with Bayer dithering
    atmHaze(fogHex, startFrac = 0.55, maxAmt = 0.45) {
      if (!fogHex || maxAmt <= 0) return;
      const fogU = toU32(fogHex);
      const y0 = Math.floor(h * startFrac);
      const span = Math.max(1, h - y0);
      for (let y = y0; y < h; y++) {
        const t = ((y - y0) / span);
        const amt = t * t * maxAmt;
        const row = y * w;
        for (let x = 0; x < w; x++) {
          const v = buf[row + x];
          if (v) buf[row + x] = mixU32(v, fogU, amt);
        }
      }
    },
    // fast sample of bottom row color (never calls getImageData)
    bottomFill(fallbackHex = '#101018') {
      const row = (h - 1) * w;
      let r = 0, gg = 0, b = 0, n = 0;
      for (let x = 0; x < w; x += 4) {
        const v = buf[row + x];
        if (v) { r += v & 255; gg += (v >> 8) & 255; b += (v >> 16) & 255; n++; }
      }
      if (!n) return u32ToRgbStr(toU32(fallbackHex));
      return `rgb(${(r / n) | 0},${(gg / n) | 0},${(b / n) | 0})`;
    },
    done() { g.putImageData(img, 0, 0); return c; },
  };
}

// ---------------------------------------------------------------------
//  Pre-baked Sky Gradients (1xVH canvases, zero per-frame gradient alloc)
// ---------------------------------------------------------------------
const _skyCache = {};
function buildSkyCanvas(th, alt = 0, sunrise = 0) {
  const H = typeof VH !== 'undefined' ? VH : 216;
  const aQ = Math.round(clamp(alt, 0, 1) * 20);
  const sQ = Math.round(clamp(sunrise, 0, 1) * 20);
  const key = `${th.bg || th.pattern}_${aQ}_${sQ}`;
  if (_skyCache[key]) return _skyCache[key];

  const a = aQ / 20, s = sQ / 20;
  let topHex = mixColor(th.sky[0], th.skyHigh[0], a);
  let botHex = mixColor(th.sky[1], th.skyHigh[1], a);
  if (s > 0) {
    topHex = mixColor(topHex, '#ff9a6a', s * 0.8);
    botHex = mixColor(botHex, '#ffe4a4', s);
  }
  const midHex = mixColor(topHex, botHex, 0.56);
  const fogHex = th.fog ? mixColor(botHex, th.fog, (th.fogA || 0.2) * 0.65) : botHex;
  const topU = toU32(topHex), midU = toU32(midHex), botU = toU32(botHex), fogU = toU32(fogHex);

  const B = PixBuf(1, H);
  for (let y = 0; y < H; y++) {
    const t = y / (H - 1);
    let u;
    if (t < 0.52) {
      u = mixU32(topU, midU, Math.pow(t / 0.52, 1.08));
    } else if (t < 0.86) {
      u = mixU32(midU, botU, (t - 0.52) / 0.34);
    } else {
      u = mixU32(botU, fogU, (t - 0.86) / 0.14);
    }
    B.buf[y] = u;
  }
  const cv = B.done();
  // cache standard non-transient sky strips
  if (Object.keys(_skyCache).length < 160) _skyCache[key] = cv;
  return cv;
}

// ---------------------------------------------------------------------
//  Auto-tiled terrain — organic grain, Bayer dithering & depth shading
// ---------------------------------------------------------------------
const SOLID_ART = new Set(['#', 'X', '%']);

// Pre-computed hex & U32 theme color tables (avoid per-pixel shade()/mixColor())
function themePal(th) {
  if (th._pal) return th._pal;
  const p = {
    base: th.base,
    dark: th.dark,
    dark2: shade(th.dark, -0.22),
    deep: shade(th.dark, -0.40),
    light: th.light,
    light2: shade(th.light, 0.16),
    mortar: th.mortar || shade(th.dark, -0.25),
    edge: th.edge,
    stone: th.stone || th.light,
    stoneHi: shade(th.stone || th.light, 0.28),
    stoneDk: shade(th.stone || th.light, -0.28),
    top: th.top,
    topHi: th.topHi,
    topDark: th.topDark,
    topShadow: shade(th.dark, -0.32),
    vein: th.vein || '#5ef2e8',
    veinHi: th.veinHi || '#e0c4ff',
    moss: th.cap === 'grass' ? th.topDark : '#3f7a46',
    mossHi: th.cap === 'grass' ? th.top : '#66b05e',
    // brick beveled shades
    brickHi: shade(th.light, 0.14),
    brickDk: shade(th.dark, -0.16),
    // wood grain shades
    woodHi: shade(th.light, 0.12),
    woodDk: shade(th.dark, -0.14),
    knot: shade(th.dark, -0.30),
    // snow ice shadow
    iceUnder: mixColor(th.topDark, '#6aa0dc', 0.45),
    // depth shading U32
    deepU: toU32(shade(th.dark, -0.45)),
  };
  th._pal = p;
  return p;
}

function basePixel(th, wx, wy) {
  const pal = themePal(th);
  const dither = BAYER4[((wy & 3) << 2) | (wx & 3)];

  if (th.pattern === 'crystal') {
    // Organic faceted mineral crystal rock with amethyst/teal sparkling veins
    const warp = Math.sin(wx * 0.11 + wy * 0.07) * 2.5 + Math.cos(wy * 0.14 - wx * 0.06) * 2.0;
    const fx = wx + warp, fy = wy - warp * 0.7;
    const cellA = Math.abs(((fx * 0.16 + fy * 0.22) % 3 + 3) % 3 - 1.5);
    const cellB = Math.abs(((fx * 0.21 - fy * 0.15) % 3 + 3) % 3 - 1.5);
    const facet = cellA * 0.6 + cellB * 0.4;
    // luminous crystal veins snaking through crevices
    const veinWave = Math.abs(Math.sin((wx * 0.09 + wy * 0.13) + Math.sin(wy * 0.07) * 1.8));
    if (veinWave < 0.065 && hash2(wx >> 2, wy >> 2, 19) < 0.55) {
      return hash2(wx, wy, 20) > 0.62 ? pal.veinHi : pal.vein;
    }
    const micro = hash2(wx >> 1, wy >> 1, 17);
    const v = facet * 0.75 + micro * 0.25;
    if (v > 1.05 + dither * 0.18) return pal.light2;
    if (v > 0.78 + dither * 0.14) return pal.light;
    if (v < 0.34 + dither * 0.12) return pal.dark2;
    if (v < 0.54 + dither * 0.12) return pal.dark;
    if (hash2(wx, wy, 18) > 0.985) return pal.veinHi;
    return pal.base;
  }

  if (th.pattern === 'brick') {
    const row = Math.floor(wy / 8);
    const off = (row & 1) ? 8 : 0;
    const bx = wx + off;
    const ly = ((wy % 8) + 8) % 8;
    const lx = ((bx % 16) + 16) % 16;
    const bIdX = Math.floor(bx / 16);
    // slightly irregular weathered mortar joints
    const chip = hash2(bIdX, row, 10) < 0.22 && (lx === 14 || ly === 6) && hash2(wx, wy, 11) < 0.45;
    if (ly === 7 || lx === 15 || chip) {
      // subtle moss tucked in ruins mortar seams
      if (th.cap === 'grass' && hash2(wx >> 1, row, 15) < 0.18) return pal.moss;
      return pal.mortar;
    }
    const tone = hash2(bIdX, row, 11);
    let col = tone < 0.26 ? pal.dark : tone > 0.78 ? pal.light : pal.base;
    // top bevel highlight & lower shadow
    if (ly === 0) col = tone > 0.5 ? pal.brickHi : pal.light;
    else if (ly === 6) col = tone < 0.4 ? pal.brickDk : pal.dark;
    else if (lx === 0) col = tone > 0.3 ? pal.light : pal.base;
    // weathered stone pits & fine cracks
    const n = hash2(wx, wy, 4);
    if (n < 0.06) col = pal.brickDk;
    else if (n > 0.94 && ly < 4) col = pal.brickHi;
    else if (th.cap === 'grass' && ly < 2 && hash2(bIdX, row, 16) < 0.24 && hash2(wx, wy, 17) < 0.4) col = pal.moss;
    return col;
  }

  if (th.pattern === 'wood') {
    // rich horizontal timber planks with wavy wood grain, knots, bevels & nails
    const row = Math.floor(wy / 6);
    const ly = ((wy % 6) + 6) % 6;
    const shift = Math.floor(hash2(row, 0, 13) * 40);
    const bx = wx + shift;
    const lx = ((bx % 28) + 28) % 28;
    if (ly === 5 || lx === 0) return pal.mortar;
    const plankId = Math.floor(bx / 28);
    const tone = hash2(plankId, row, 12);
    let col = tone < 0.30 ? pal.dark : tone > 0.76 ? pal.light : pal.base;
    // wavy wood grain streaks
    const grain = Math.sin(wx * 0.22 + row * 2.1 + Math.sin(wx * 0.06) * 1.6);
    if (grain > 0.65 && (ly === 1 || ly === 3)) col = pal.woodHi;
    else if (grain < -0.58 && (ly === 2 || ly === 4)) col = pal.woodDk;
    // organic wood knot
    if (hash2(plankId, row, 19) < 0.32) {
      const kx = 8 + Math.floor(hash2(plankId, row, 20) * 14);
      const dx = lx - kx, dy = (ly - 2.5) * 1.8;
      const kd = dx * dx + dy * dy;
      if (kd < 2.2) col = pal.knot;
      else if (kd < 6.0) col = pal.woodDk;
    }
    if (ly === 0) col = pal.woodHi;
    if (ly === 4) col = pal.woodDk;
    // iron nail heads with glint
    if ((lx === 2 || lx === 26) && ly === 2) col = '#32241c';
    if ((lx === 2 || lx === 26) && ly === 1) col = '#7a6858';
    return col;
  }

  if (th.pattern === 'puff') {
    // velvety sculpted cumulus cloud texture with Bayer dither transitions
    const cx = Math.floor(wx / 10), cy = Math.floor(wy / 8);
    const ox = cx * 10 + 5 + (hash2(cx, cy, 15) - 0.5) * 4;
    const oy = cy * 8 + 4 + (hash2(cx, cy, 16) - 0.5) * 2;
    const dx = wx - ox, dy = (wy - oy) * 1.25;
    const d = Math.sqrt(dx * dx + dy * dy);
    const shadeVal = d / 6.2 + (dy > 0 ? 0.15 : -0.1);
    if (shadeVal < 0.42 + dither * 0.22) return pal.light;
    if (shadeVal < 0.82 + dither * 0.22) return pal.base;
    return pal.dark;
  }

  if (th.pattern === 'rock') {
    // stratified geological rock ledges warped by smooth waves + micro fissures
    const strataY = wy + Math.sin(wx * 0.08) * 2.4 + Math.cos(wx * 0.19) * 1.1;
    const bandIdx = Math.floor(strataY / 5);
    const bandFrac = ((strataY / 5) % 1 + 1) % 1;
    const bandTone = hash2(bandIdx, Math.floor(wx / 14), 3);
    const n = hash2(wx >> 1, wy >> 1, 5);
    // ledge shadow/highlight between strata
    if (bandFrac < 0.14 && bandTone > 0.35) return pal.light;
    if (bandFrac > 0.86 && bandTone < 0.65) return pal.dark2;
    const v = bandTone * 0.68 + n * 0.32;
    if (v < 0.26 + dither * 0.14) return pal.dark2;
    if (v < 0.46 + dither * 0.14) return pal.dark;
    if (v > 0.84 + dither * 0.12) return pal.light;
    // tiny mineral glint
    if (hash2(wx, wy, 6) > 0.985) return pal.light2;
    return pal.base;
  }

  // rich organic dirt loam with multi-scale mottling, pebbles, roots & moss specks
  const coarse = hash2(wx >> 3, wy >> 3, 2);
  const med = hash2(wx >> 1, wy >> 1, 1);
  const mix = coarse * 0.55 + med * 0.45;
  let col = mix < 0.28 + dither * 0.16 ? pal.dark : mix > 0.78 + dither * 0.16 ? pal.light : pal.base;
  if (mix < 0.14) col = pal.dark2;
  // embedded smooth rounded stones with highlight + bottom shadow
  const cx = wx >> 3, cy = wy >> 3;
  if (hash2(cx, cy, 7) < 0.28) {
    const px = cx * 8 + 1 + Math.floor(hash2(cx, cy, 8) * 4);
    const py = cy * 8 + 1 + Math.floor(hash2(cx, cy, 9) * 4);
    const pw = hash2(cx, cy, 10) < 0.4 ? 4 : 3;
    if (wx >= px && wx < px + pw && wy >= py && wy < py + 2) {
      if (wy === py && wx === px) col = pal.stoneHi;
      else if (wy === py + 1) col = pal.stoneDk;
      else col = pal.stone;
    }
  }
  // subtle buried root threads
  if (hash2(wx >> 2, wy >> 2, 12) < 0.08 && ((wx + wy) & 3) === 0) col = pal.dark2;
  return col;
}

function capDepth(th, wx) {
  const wave = Math.sin(wx * 0.27) * 1.1 + Math.cos(wx * 0.61) * 0.7;
  if (th.cap === 'snow') return Math.max(3, Math.round(4.5 + wave + hash2(wx >> 2, 0, 21) * 2.0));
  if (th.cap === 'crystal') return Math.max(2, Math.round(3.0 + wave * 0.8 + hash2(wx >> 1, 0, 24) * 2.2));
  if (th.cap === 'stone') return Math.max(2, Math.round(2.5 + hash2(wx >> 1, 0, 22) * 1.8));
  return Math.max(3, Math.round(3.8 + wave + hash2(wx >> 1, 0, 23) * 2.8));
}

// Paint one solid tile. P(x,y,hex) paints in tile-local coords; nb = neighbour solidity.
function paintSolid(P, Pclear, th, cx, cy, nb, cracked) {
  const pal = themePal(th);
  const ox = cx * TS, oy = cy * TS;
  const depth = nb.depth != null ? nb.depth : (nb.u && nb.d && nb.l && nb.r ? 2 : 0);
  const hasAirBelow = !nb.d;

  for (let y = 0; y < TS; y++) for (let x = 0; x < TS; x++) {
    const wx = ox + x, wy = oy + y;
    // rounded outer corners
    if (!nb.u && !nb.l && ((x === 0 && y < 2) || (x === 1 && y === 0))) { Pclear(x, y); continue; }
    if (!nb.u && !nb.r && ((x === 15 && y < 2) || (x === 14 && y === 0))) { Pclear(x, y); continue; }
    if (!nb.d && !nb.l && ((x === 0 && y > 13) || (x === 1 && y === 15))) { Pclear(x, y); continue; }
    if (!nb.d && !nb.r && ((x === 15 && y > 13) || (x === 14 && y === 15))) { Pclear(x, y); continue; }

    let col = basePixel(th, wx, wy);
    const b = BAYER4[((wy & 3) << 2) | (wx & 3)];

    // Broad, fractured strata instead of a repeating checkerboard in deep rock.
    if (depth >= 2) {
      const row = Math.floor((wy + Math.sin(wx*.075)*2 + Math.sin(wx*.24)) / 9);
      const slab = hash2(Math.floor((wx + row*7 + (wy%9)*.5)/15),row,95);
      const shadow = depth >= 4 ? .84 : depth === 3 ? .64 : .34;
      col = mixColor(slab < .23 ? pal.dark2 : slab < .55 ? pal.dark : pal.base, pal.deep,shadow);
      if (slab > .84 && (wy+row)%9===0) col = pal.dark;
    }

    // subtle left sunlit bevel & right/bottom edge occlusion
    if (!nb.l && x === 1) col = pal.light;
    if (!nb.l && x === 2 && b < 0.35) col = pal.light;
    if (!nb.r && x === 14) col = pal.dark2;
    if (!nb.r && x === 13 && b < 0.4) col = pal.dark;
    if (hasAirBelow && y === 14) col = pal.dark2;
    if (hasAirBelow && y === 13 && b < 0.45) col = pal.dark;

    // overhanging mossy / grass / snow / crystal / stone caps
    if (!nb.u) {
      const d = capDepth(th, wx);
      if (y < d) {
        if (th.cap === 'snow') {
          if (y === 0) col = pal.topHi;
          else if (y === d - 1) col = pal.iceUnder;
          else if (y === d - 2 && b > 0.5) col = pal.topDark;
          else col = pal.top;
        } else if (th.cap === 'crystal') {
          if (y === 0) col = (wx & 3) === 0 ? '#ffffff' : pal.topHi;
          else if (y === d - 1) col = pal.topDark;
          else col = ((wx + wy) & 3) === 0 ? pal.vein : pal.top;
        } else if (th.cap === 'grass') {
          if (y === 0) col = hash2(wx, wy, 30) < 0.25 ? pal.top : pal.topHi;
          else if (y === d - 1) col = pal.topDark;
          else col = hash2(wx, wy, 31) < 0.18 ? pal.topHi : pal.top;
        } else {
          col = y === 0 ? pal.topHi : y === d - 1 ? pal.topDark : pal.top;
          if ((th.bg === 'ruins' || th.bg === 'hollow') && y <= 1 && hash2(wx >> 1, wy, 33) < 0.22) col = pal.mossHi;
        }
        if ((!nb.l && x === 0) || (!nb.r && x === 15)) col = pal.topDark;
      } else if (y === d && th.cap !== 'stone') {
        // cast overhang shadow beneath grass / snow lip
        col = pal.topShadow;
      } else if (y === d + 1 && th.cap === 'grass' && b < 0.4) {
        col = pal.dark2;
      }
    }

    // subtle ambient occlusion under overhanging corners & ledges
    if (nb.u && !nb.ul && nb.l && x < 3 && y < 3 && x + y < 3) col = pal.dark2;
    if (nb.u && !nb.ur && nb.r && x > 12 && y < 3 && (15 - x) + y < 3) col = pal.dark2;

    // outer silhouette edge outline
    if (!nb.l && x === 0) col = pal.edge;
    if (!nb.r && x === 15) col = pal.edge;
    if (hasAirBelow && y === 15) col = pal.edge;

    P(x, y, col);
  }

  // shimmering organic magma cracks
  if (th.cracks && hash2(cx, cy, 41) < 0.45) {
    let x = 2 + Math.floor(hash2(cx, cy, 42) * 12), y = nb.u ? 1 : 5;
    const len = 5 + Math.floor(hash2(cx, cy, 43) * 8);
    for (let i = 0; i < len && y < 15; i++) {
      P(x, y, i === 1 || i === len - 2 ? '#ffe87a' : '#ff7a1a');
      if (x + 1 < 15) P(x + 1, y, '#8a2410');
      if (x - 1 > 0 && i % 2 === 0) P(x - 1, y, '#54140c');
      y++;
      x = clamp(x + Math.round(hash2(cx * 7 + i, cy, 44) * 2 - 1), 1, 14);
    }
  }
  if (cracked) {
    const cxp = 6 + Math.floor(hash2(cx, cy, 51) * 4);
    for (const [dx, dy] of [[0, 0], [1, 1], [1, 2], [2, 3], [1, 4], [-1, 2], [-1, 3]]) P(cxp + dx, 4 + dy, pal.edge);
  }
}

function paintSpike(P, dir) {
  const draw = (x, y, col) => {
    if (dir === '^') P(x, y, col);
    else if (dir === 'v') P(x, 15 - y, col);
    else if (dir === '>') P(15 - y, x, col);
    else P(y, x, col);
  };
  for (let x = 0; x < 16; x++) {
    draw(x, 15, '#2c3244');
    draw(x, 14, x % 4 === 0 ? '#9aa4b8' : '#586078');
  }
  for (let i = 0; i < 4; i++) {
    const x0 = i * 4;
    for (let y = 6; y < 14; y++) {
      const half = ((y - 6) / 7) * 2;
      for (let x = 0; x < 4; x++) {
        const dx = x - 1.5;
        if (Math.abs(dx) <= half + 0.01) {
          draw(x0 + x, y, dx < -0.2 ? '#f4f8ff' : dx < 0.6 ? '#b8c2d6' : '#768098');
        }
      }
    }
    draw(x0 + 1, 6, '#ffffff');
    draw(x0 + 1, 7, '#ffffff');
  }
}

function paintPlank(P, kind) {
  const C = {
    wood: ['#f4ca8c', '#c88a4a', '#7a4a20', '#4a2810'],
    stone: ['#b4acd0', '#7e769c', '#4a4462', '#262238'],
    metal: ['#d2dae8', '#8a94ac', '#4c546a', '#242a3a'],
    ice: ['#ffffff', '#bce8ff', '#6caadc', '#366494'],
  }[kind] || ['#f4ca8c', '#c88a4a', '#7a4a20', '#4a2810'];
  if (kind === 'rainbow') {
    const bands = ['#ff5a7a', '#ffa83a', '#ffe04a', '#6ae06a', '#4ab4ff', '#9a6aff'];
    for (let x = 0; x < 16; x++) for (let y = 0; y < 6; y++) P(x, y, y === 0 ? shade(bands[0], 0.4) : bands[y]);
    return;
  }
  for (let x = 0; x < 16; x++) {
    P(x, 0, x % 5 === 0 ? shade(C[0], 0.15) : C[0]);
    P(x, 1, C[1]);
    P(x, 2, (x % 4 === 1) ? shade(C[1], -0.08) : C[1]);
    P(x, 3, C[1]);
    P(x, 4, C[2]);
    P(x, 5, C[3]);
    if (x % 8 === 7) { P(x, 1, C[2]); P(x, 2, C[2]); P(x, 3, C[2]); }
    if (x % 8 === 2) { P(x, 2, C[3]); P(x, 1, C[0]); }
  }
}

function paintIce(P, nb) {
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
    const diag = (x - y + 64) % 11;
    let col = diag < 2 ? '#eefaff' : diag === 2 ? '#cff0ff' : (x + y) % 13 === 0 ? '#bae8ff' : '#96d2ff';
    if (y === 0 && !nb.u) col = '#ffffff';
    if (y === 1 && !nb.u) col = '#dcf4ff';
    if ((x === 0 && !nb.l) || (x === 15 && !nb.r) || (y === 15 && !nb.d)) col = '#265688';
    else if ((x === 14 && !nb.r) || (y === 14 && !nb.d)) col = '#569cd4';
    P(x, y, col);
  }
}

// Rich multi-pixel decorations sitting on top of ground (drawn into empty cell above)
function paintDeco(B, kind, x, y, seed, lights) {
  const r = (k) => hash2(x, y, seed + k);
  switch (kind) {
    case 'tuft': case 'tuftGrey': {
      const c1 = kind === 'tuft' ? '#8ce466' : '#9aa4b8';
      const c2 = kind === 'tuft' ? '#46a844' : '#646e84';
      const c3 = kind === 'tuft' ? '#286e34' : '#42485c';
      for (let i = 0; i < 5; i++) {
        const h = 2 + Math.floor(r(i) * 4);
        const lean = i < 2 ? -1 : i > 3 ? 1 : 0;
        for (let j = 0; j < h; j++) {
          const bx = x + i * 2 + (j >= 2 ? lean : 0);
          B.put(bx, y - 1 - j, j === h - 1 ? c1 : j === 0 ? c3 : c2);
        }
      }
      break;
    }
    case 'flower': case 'flowerY': {
      const petal = kind === 'flowerY' ? pick2(['#ffd84a', '#ffaa3a', '#fff08a'], r(1)) : pick2(['#ff7aa8', '#ffffff', '#b882ff', '#ff9268'], r(1));
      const petalHi = shade(petal, 0.35);
      // leafy base + twin blooms
      B.put(x + 1, y - 1, '#2a7a36'); B.put(x + 2, y - 1, '#3aa042'); B.put(x + 3, y - 1, '#2a7a36');
      B.put(x + 2, y - 2, '#3aa042'); B.put(x + 3, y - 2, '#66cc58'); B.put(x + 2, y - 3, '#3aa042');
      B.put(x + 2, y - 5, petalHi); B.put(x + 1, y - 4, petal); B.put(x + 3, y - 4, petal); B.put(x + 2, y - 3, petal);
      B.put(x + 2, y - 4, '#ffd23a');
      // smaller companion bud
      B.put(x + 5, y - 1, '#2a7a36'); B.put(x + 5, y - 2, '#4cc24a'); B.put(x + 5, y - 3, petal);
      break;
    }
    case 'pebble': case 'rubble':
      B.rect(x + 1, y - 3, 4, 3, '#7e788e'); B.rect(x + 2, y - 4, 2, 1, '#b6b0c4');
      B.put(x + 1, y - 3, '#a49eb4'); B.put(x + 4, y - 1, '#4c465c');
      B.rect(x + 6, y - 2, 2, 2, '#6a647a'); B.put(x + 6, y - 2, '#9a94aa');
      break;
    case 'mushroom':
      // toadstool cluster (large + small cap with spots & underside gills)
      B.rect(x + 2, y - 3, 2, 3, '#efe2c8'); B.put(x + 3, y - 2, '#cbb89c');
      B.rect(x + 1, y - 5, 4, 2, '#e4424e'); B.put(x, y - 4, '#e4424e'); B.put(x + 5, y - 4, '#a62638');
      B.put(x + 1, y - 5, '#ff7a84'); B.put(x + 2, y - 5, '#ffffff'); B.put(x + 4, y - 4, '#ffffff');
      B.put(x + 6, y - 1, '#efe2c8'); B.rect(x + 5, y - 3, 3, 2, '#d83a48'); B.put(x + 6, y - 3, '#ffffff');
      break;
    case 'fern':
      // lush arching multi-frond woodland fern
      for (let i = 0; i < 6; i++) {
        const lean = i > 3 ? 1 : 0;
        B.put(x + 3 + lean, y - 1 - i, i > 4 ? '#88e26c' : '#2a7c38');
        if (i > 0 && i < 5) {
          const spread = 1 + (i === 2 ? 1 : 0);
          B.put(x + 3 - spread + lean, y - 1 - i, '#4cc44e');
          B.put(x + 3 + spread + lean, y - 1 - i, '#68d864');
        }
      }
      B.put(x + 1, y - 2, '#2a7c38'); B.put(x + 5, y - 2, '#3ca046');
      break;
    case 'frostfern':
      // crystalline frost fern for alpine ice & summit
      for (let i = 0; i < 6; i++) {
        B.put(x + 3, y - 1 - i, i > 3 ? '#ffffff' : '#8ad0f8');
        if (i > 0 && i < 5) {
          B.put(x + 2 - (i & 1), y - 1 - i, '#d8f4ff');
          B.put(x + 4 + (i & 1), y - 1 - i, '#b0e2ff');
        }
      }
      break;
    case 'glowshroom':
      // bioluminescent cluster with luminous teal caps & floating spore dots
      B.rect(x + 2, y - 3, 1, 3, '#a8e8f8'); B.rect(x + 1, y - 5, 4, 2, '#4ae8ff');
      B.put(x + 1, y - 5, '#e0ffff'); B.put(x + 2, y - 5, '#ffffff'); B.put(x + 4, y - 4, '#249ec4');
      B.rect(x + 6, y - 2, 1, 2, '#a8e8f8'); B.rect(x + 5, y - 4, 3, 2, '#5af0ff'); B.put(x + 6, y - 4, '#e0ffff');
      B.put(x + 3, y - 7, '#a8ffff');
      lights.push({ x: x + 3, y: y - 5, r: 28, col: 'cyan' });
      break;
    case 'crystal':
      // multi-spire translucent amethyst & teal crystal formation
      B.rect(x + 2, y - 7, 2, 7, '#9e6ef2'); B.put(x + 2, y - 7, '#f4e4ff'); B.put(x + 2, y - 6, '#e0c4ff'); B.put(x + 3, y - 5, '#6e42c8');
      B.rect(x + 4, y - 5, 2, 5, '#6ef0e8'); B.put(x + 4, y - 5, '#ffffff'); B.put(x + 5, y - 3, '#389ea8');
      B.rect(x, y - 4, 2, 4, '#7a4ed4'); B.put(x, y - 4, '#d0b0ff');
      lights.push({ x: x + 3, y: y - 5, r: 26, col: 'violet' });
      break;
    case 'geode':
      // cracked stone geode glowing with inner crystal prism
      B.rect(x + 1, y - 4, 6, 4, '#4e446c'); B.rect(x + 2, y - 5, 4, 1, '#6e6492');
      B.rect(x + 2, y - 4, 4, 3, '#72f4ee'); B.put(x + 3, y - 4, '#ffffff'); B.put(x + 4, y - 3, '#c898ff');
      lights.push({ x: x + 4, y: y - 3, r: 24, col: 'cyan' });
      break;
    case 'lantern':
      // mossy gnarled shrine post with glowing amber spirit lantern
      B.rect(x + 2, y - 8, 2, 8, '#583e2a'); B.put(x + 2, y - 7, '#7a583e'); B.put(x + 3, y - 2, '#3a9a56');
      B.rect(x + 2, y - 9, 5, 1, '#583e2a'); B.put(x + 6, y - 8, '#3a281a');
      B.rect(x + 5, y - 7, 3, 3, '#ffaa38'); B.put(x + 6, y - 6, '#fff4b8');
      lights.push({ x: x + 6, y: y - 6, r: 34, col: 'gold' });
      break;
    case 'totem':
      // ancient mossy carved stone totem with glowing amber rune eye
      B.rect(x + 1, y - 9, 5, 9, '#7a786e'); B.rect(x + 1, y - 9, 1, 9, '#9e9c90'); B.rect(x + 5, y - 9, 1, 9, '#4c4a44');
      B.rect(x + 1, y - 9, 5, 2, '#4ea658'); B.put(x + 2, y - 10, '#7ad678');
      B.put(x + 3, y - 6, '#ffd258'); B.put(x + 2, y - 4, '#56544c'); B.put(x + 4, y - 4, '#56544c');
      lights.push({ x: x + 3, y: y - 6, r: 20, col: 'gold' });
      break;
    case 'log':
      // mossy fallen hollow log with bracket fungus
      B.rect(x, y - 3, 7, 3, '#6e482c'); B.rect(x, y - 3, 7, 1, '#926642'); B.rect(x, y - 1, 7, 1, '#442a18');
      B.rect(x + 1, y - 4, 3, 1, '#52b852'); B.put(x + 2, y - 4, '#92e67c');
      B.rect(x + 5, y - 3, 2, 1, '#f0d8a8');
      break;
    case 'ember':
      B.rect(x + 1, y - 2, 4, 2, '#8a2410'); B.rect(x + 2, y - 3, 2, 2, '#ff8a2a'); B.put(x + 2, y - 3, '#ffe88a');
      lights.push({ x: x + 3, y: y - 2, r: 18, col: 'orange' });
      break;
    case 'vent':
      // fiery volcanic fissure vent with glowing magma core
      B.rect(x + 1, y - 4, 6, 4, '#3a2628'); B.rect(x + 2, y - 5, 4, 1, '#563c3e');
      B.rect(x + 3, y - 4, 2, 3, '#ff6818'); B.put(x + 3, y - 4, '#ffe880'); B.put(x + 4, y - 6, '#ffaa44');
      lights.push({ x: x + 4, y: y - 4, r: 24, col: 'orange' });
      break;
    case 'snowlump':
      B.rect(x + 1, y - 2, 6, 2, '#eaf4ff'); B.rect(x + 2, y - 3, 4, 1, '#ffffff');
      B.put(x + 1, y - 1, '#bcd6f0'); B.put(x + 6, y - 1, '#a8c8e8');
      break;
    case 'stump':
      B.rect(x + 1, y - 4, 6, 4, '#8a5a30'); B.rect(x + 1, y - 5, 6, 1, '#ecc890');
      B.put(x + 3, y - 5, '#c49664'); B.put(x + 4, y - 5, '#a87646');
      B.put(x, y - 1, '#5e381c'); B.put(x + 7, y - 1, '#5e381c'); B.rect(x + 2, y - 3, 1, 2, '#5e381c');
      B.put(x + 6, y - 4, '#56b850'); B.put(x + 1, y - 2, '#e84852');
      break;
    case 'pine':
      // organic snow-laden mini spruce
      B.rect(x + 3, y - 2, 2, 2, '#5c3c26');
      for (let i = 0; i < 4; i++) {
        const hw = 3 - Math.floor(i * 0.7);
        const yy = y - 3 - i * 2;
        B.rect(x + 3 - hw, yy, hw * 2 + 1, 2, i & 1 ? '#265c52' : '#387e68');
        B.rect(x + 3 - Math.max(0, hw - 1), yy, Math.max(1, hw), 1, '#eef8ff');
      }
      B.put(x + 3, y - 11, '#ffffff');
      break;
  }
}
function pick2(arr, r) { return arr[Math.floor(r * arr.length) % arr.length]; }

function paintUnder(B, kind, x, y, seed, lights) {
  const r = (k) => hash2(x, y, seed + k);
  const len = 3 + Math.floor(r(1) * 7);
  switch (kind) {
    case 'roots': {
      let cx = x;
      for (let i = 0; i < len; i++) {
        B.put(cx, y + i, i === 0 ? '#744c2c' : i < len - 1 ? '#583820' : '#3e2614');
        if (i === 1 && r(2) < 0.5) B.put(cx + 1, y + i, '#4a2e18');
        if (i % 2 === 1) cx += r(i + 3) < 0.5 ? 1 : -1;
      }
      break;
    }
    case 'vines': {
      let cx = x;
      for (let i = 0; i < len + 4; i++) {
        B.put(cx, y + i, i % 3 === 0 ? '#2a6e34' : '#3e9a46');
        if (i % 3 === 1) B.put(cx + (i & 2 ? 1 : -1), y + i, '#78dc68');
        if (i === len + 3 && r(4) < 0.35) B.put(cx, y + i, '#ffd86a');
        if (i % 4 === 3) cx += r(i + 5) < 0.5 ? 1 : 0;
      }
      break;
    }
    case 'lanternVines': {
      let cx = x;
      const vLen = len + 3;
      for (let i = 0; i < vLen; i++) {
        B.put(cx, y + i, i % 2 ? '#2e8048' : '#4eb862');
        if (i % 3 === 1) B.put(cx + 1, y + i, '#88e27a');
      }
      if (r(3) < 0.42) {
        B.rect(cx - 1, y + vLen, 2, 2, '#ffb644');
        B.put(cx, y + vLen, '#fff4b8');
        lights.push({ x: cx, y: y + vLen, r: 22, col: 'gold' });
      }
      break;
    }
    case 'stalactites':
      for (let i = 0; i < len; i++) {
        const w = Math.max(1, Math.round((1 - i / len) * 3.5));
        for (let k = 0; k < w; k++) {
          const px = x - (w >> 1) + k;
          B.put(px, y + i, k === 0 ? '#6e6692' : i === len - 1 ? '#8a82ae' : '#423a5a');
        }
      }
      break;
    case 'crystals': {
      const cLen = 3 + Math.floor(r(2) * 6);
      const isTeal = r(3) < 0.45;
      const hi = isTeal ? '#d8ffff' : '#f0dcff';
      const mid = isTeal ? '#5ef0e8' : '#a878f4';
      const dk = isTeal ? '#2c8a98' : '#5e3c9e';
      for (let i = 0; i < cLen; i++) {
        const w = Math.max(1, Math.round((1 - i / cLen) * 3));
        for (let k = 0; k < w; k++) B.put(x - (w >> 1) + k, y + i, k === 0 ? hi : k === w - 1 && w > 1 ? dk : mid);
      }
      if (r(4) < 0.45) lights.push({ x, y: y + cLen - 1, r: 20, col: isTeal ? 'cyan' : 'violet' });
      break;
    }
    case 'icicles':
      for (let i = 0; i < len + 1; i++) {
        const w = Math.max(1, Math.round((1 - i / (len + 1)) * 3.2));
        for (let k = 0; k < w; k++) B.put(x - (w >> 1) + k, y + i, k === 0 ? '#ffffff' : i > len - 2 ? '#dff6ff' : '#96d2f8');
      }
      break;
    case 'drips': {
      const dl = Math.min(len, 5);
      for (let i = 0; i < dl; i++) {
        B.put(x, y + i, i === dl - 1 ? '#ffe87a' : i === 0 ? '#7a2210' : '#ff7a1a');
        if (i === 0) B.put(x + 1, y, '#4a1812');
      }
      lights.push({ x, y: y + dl - 1, r: 16, col: 'orange' });
      break;
    }
    case 'chains':
      for (let i = 0; i < len + 4; i++) {
        B.put(x, y + i, i % 2 ? '#4c546a' : '#a8b2c8');
        if (i % 2 === 0) B.put(x + 1, y + i, '#6a748e');
      }
      break;
  }
}

// Bake the static terrain of a level into one canvas + lights + interactive foliage list.
function buildLevelArt(L) {
  const th = THEMES[L.theme] || THEMES.meadow;
  const W = L.w * TS, H = L.h * TS;
  const B = PixBuf(W, H);
  const lights = [];
  const foliage = [];
  const at = (cx, cy) => (cx < 0 || cy < 0 || cx >= L.w || cy >= L.h ? '#' : L.rows[cy][cx]);
  const solid = (cx, cy) => SOLID_ART.has(at(cx, cy));
  const openAbove = (ch) => !SOLID_ART.has(ch) && ch !== 'I' && ch !== '=' && ch !== 'L' && !'^v<>'.includes(ch);

  // Fast BFS distance-to-open-air field (0 = exposed surface, 1..4 = deeper interior)
  const airDist = new Uint8Array(L.w * L.h);
  airDist.fill(4);
  const q = [];
  for (let cy = 0; cy < L.h; cy++) for (let cx = 0; cx < L.w; cx++) {
    if (!solid(cx, cy)) {
      airDist[cy * L.w + cx] = 0;
      q.push(cy * L.w + cx);
    }
  }
  let qh = 0;
  while (qh < q.length) {
    const idx = q[qh++];
    const d = airDist[idx];
    if (d >= 4) continue;
    const x = idx % L.w, y = (idx / L.w) | 0;
    const nd = d + 1;
    if (x > 0 && airDist[idx - 1] > nd) { airDist[idx - 1] = nd; q.push(idx - 1); }
    if (x + 1 < L.w && airDist[idx + 1] > nd) { airDist[idx + 1] = nd; q.push(idx + 1); }
    if (y > 0 && airDist[idx - L.w] > nd) { airDist[idx - L.w] = nd; q.push(idx - L.w); }
    if (y + 1 < L.h && airDist[idx + L.w] > nd) { airDist[idx + L.w] = nd; q.push(idx + L.w); }
  }

  const nbOf = (cx, cy, fn) => ({
    u: fn(cx, cy - 1), d: fn(cx, cy + 1), l: fn(cx - 1, cy), r: fn(cx + 1, cy),
    ul: fn(cx - 1, cy - 1), ur: fn(cx + 1, cy - 1),
    depth: airDist[cy * L.w + cx],
  });

  // enclosed pockets (secret caves, rooms behind fake walls) get a dark back wall
  if (th.backwall !== false) {
    const outside = new Uint8Array(L.w * L.h);
    const stack = [];
    const blocks = (c) => SOLID_ART.has(c) || c === 'I';
    for (let x = 0; x < L.w; x++) if (!blocks(at(x, 0))) { outside[x] = 1; stack.push(x); }
    while (stack.length) {
      const i = stack.pop(), x = i % L.w, y = (i / L.w) | 0;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = x + dx, ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= L.w || ny >= L.h) continue;
        const j = ny * L.w + nx;
        if (!outside[j] && !blocks(at(nx, ny))) { outside[j] = 1; stack.push(j); }
      }
    }
    for (let cy = 0; cy < L.h; cy++) for (let cx = 0; cx < L.w; cx++) {
      if (outside[cy * L.w + cx] || SOLID_ART.has(at(cx, cy)) || at(cx, cy) === 'I') continue;
      const ceilAbove = solid(cx, cy - 1);
      for (let y = 0; y < TS; y++) for (let x = 0; x < TS; x++) {
        const wx = cx * TS + x, wy = cy * TS + y;
        const u = toU32(basePixel(th, wx, wy));
        B.putU(wx, wy, shadeU32(u, ceilAbove && y < 3 ? -0.72 : -0.58));
      }
    }
  }

  const folCols = th.foliageCol || [th.top, th.topHi];
  const folKind = th.bg === 'crystal' || th.bg === 'cave' ? 'crystal'
    : th.bg === 'ice' || th.bg === 'summit' ? 'frost'
      : th.bg === 'magma' ? 'ember'
        : th.bg === 'forest' || th.bg === 'hollow' ? 'fern'
          : 'grass';

  for (let cy = 0; cy < L.h; cy++) for (let cx = 0; cx < L.w; cx++) {
    const ch = at(cx, cy);
    const ox = cx * TS, oy = cy * TS;
    const P = (x, y, col) => B.put(ox + x, oy + y, col);
    const Pc = (x, y) => B.clear(ox + x, oy + y);
    if (ch === '#') {
      const nb = nbOf(cx, cy, solid);
      paintSolid(P, Pc, th, cx, cy, nb, false);
      // open top surface details + interactive swaying foliage positions
      if (!nb.u && openAbove(at(cx, cy - 1))) {
        if (th.cap === 'grass') {
          for (let x = 0; x < 16; x++) {
            if (hash2(ox + x, oy, 61) < 0.34) {
              B.put(ox + x, oy - 1, th.top);
              if (hash2(ox + x, oy, 62) < 0.45) B.put(ox + x, oy - 2, th.topHi);
            }
          }
        } else if (th.cap === 'snow') {
          for (let x = 1; x < 15; x++) if (hash2(ox + x, oy, 63) < 0.24) B.put(ox + x, oy - 1, '#ffffff');
        } else if (th.cap === 'crystal') {
          for (let x = 1; x < 15; x++) if (hash2(ox + x, oy, 64) < 0.16) B.put(ox + x, oy - 1, th.topHi);
        }
        if (hash2(cx, cy, 71) < th.decoRate && at(cx, cy - 1) === '.') {
          const kind = th.deco[Math.floor(hash2(cx, cy, 72) * th.deco.length)];
          paintDeco(B, kind, ox + 2 + Math.floor(hash2(cx, cy, 73) * 7), oy, cx * 31 + cy, lights);
        }
        // register interactive swaying grass / fern / flower / crystal tufts on open surfaces
        if (at(cx, cy - 1) === '.') {
          const cnt = th.cap === 'grass' ? 2 : 1;
          for (let fi = 0; fi < cnt; fi++) {
            if (hash2(cx * 3 + fi, cy, 77) < (th.cap === 'grass' ? 0.62 : 0.28)) {
              const fx = ox + 2 + Math.floor(hash2(cx * 5 + fi, cy, 78) * 12);
              const fh = 3 + Math.floor(hash2(cx * 7 + fi, cy, 79) * 4);
              const isFl = folKind === 'grass' && hash2(cx * 11 + fi, cy, 80) < 0.18;
              foliage.push({
                x: fx,
                y: oy,
                col1: folCols[0],
                col2: isFl ? pick2(['#ffd84a', '#ff7aa8', '#ffffff', '#b882ff'], hash2(cx, cy, 81 + fi)) : folCols[1],
                h: fh,
                kind: isFl ? 'flower' : folKind,
              });
            }
          }
        }
      }
      if (!nb.d && openAbove(at(cx, cy + 1)) && at(cx, cy + 1) !== '=' && th.under && th.under !== 'none') {
        for (let x = 2; x < 14; x++) if (hash2(ox + x, oy, 81) < 0.10) paintUnder(B, th.under, ox + x, oy + 16, 5, lights);
      }
    } else if (ch === 'I') {
      paintIce(P, nbOf(cx, cy, (x, y) => at(x, y) === 'I' || solid(x, y)));
    } else if (ch === '=') {
      paintPlank(P, th.plank);
    } else if ('^v<>'.includes(ch)) {
      paintSpike(P, ch);
    }
  }
  return { canvas: B.done(), lights, foliage };
}

// Canvas for a single collapsing tile (looks like ground, with a faint crack)
function buildTileCanvas(L, cx, cy, cracked) {
  const th = THEMES[L.theme] || THEMES.meadow;
  const B = PixBuf(TS, TS);
  const at = (x, y) => (x < 0 || y < 0 || x >= L.w || y >= L.h ? '#' : L.rows[y][x]);
  const solid = (x, y) => SOLID_ART.has(at(x, y));
  const nb = { u: solid(cx, cy - 1), d: solid(cx, cy + 1), l: solid(cx - 1, cy), r: solid(cx + 1, cy), ul: solid(cx - 1, cy - 1), ur: solid(cx + 1, cy - 1) };
  paintSolid((x, y, c) => B.put(x, y, c), (x, y) => B.clear(x, y), th, cx, cy, nb, cracked);
  return B.done();
}

// Fully-enclosed rock tile, used to fill the view beyond a level's left/right edge
function buildWallTile(themeId) {
  const th = THEMES[themeId] || THEMES.meadow;
  const B = PixBuf(32, 32);
  for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) {
    B.putU(x, y, shadeU32(toU32(basePixel(th, x + 4096, y + 4096)), -0.26));
  }
  return B.done();
}

// Crumble block, moving platform and stalactite art per theme
function buildThemeProps(themeId) {
  const th = THEMES[themeId] || THEMES.meadow;
  const B = PixBuf(TS, TS);
  const stBase = toU32(th.stone);
  const stHi = shadeU32(stBase, 0.35), stMid = shadeU32(stBase, -0.22), stDk = shadeU32(stBase, -0.52);
  for (let y = 0; y < 14; y++) for (let x = 0; x < 16; x++) {
    let u = hash2(x >> 1, y >> 1, 91) < 0.22 ? stMid : stBase;
    if (y === 0) u = stHi;
    if (y === 13 || x === 0 || x === 15) u = stDk;
    B.putU(x, y, u);
  }
  for (const [x, y] of [[4, 2], [5, 3], [5, 4], [6, 5], [10, 6], [11, 7], [10, 8], [9, 9], [3, 9], [4, 10]]) B.putU(x, y, stDk);
  const crumble = B.done();

  const plat = PixBuf(32, 8);
  const pc = {
    rainbow: ['#ffffff', '#ffd0ec', '#b07ae0'],
    wood: ['#f0c488', '#c88a4a', '#7a4a20'],
    stone: ['#b0a8cc', '#7a7296', '#3e3854'],
    metal: ['#d8e0f0', '#8a94ac', '#3c4458'],
    ice: ['#ffffff', '#a8dcff', '#4a88c0'],
  }[th.plank] || ['#f0c488', '#c88a4a', '#7a4a20'];
  for (let x = 0; x < 32; x++) {
    plat.put(x, 0, pc[0]); for (let y = 1; y < 5; y++) plat.put(x, y, pc[1]); plat.put(x, 5, pc[2]);
    if (x % 8 === 7) for (let y = 1; y < 5; y++) plat.put(x, y, pc[2]);
  }
  for (const x of [1, 2, 29, 30]) { plat.put(x, 2, '#ffd84a'); plat.put(x, 3, '#c98a1c'); }
  plat.rect(6, 6, 3, 2, pc[2]); plat.rect(23, 6, 3, 2, pc[2]);
  const platform = wrapSprite(plat.done());

  const stalPal = themeId === 'ice'
    ? { A: '#b8e4ff', a: '#5aa0d8', h: '#ffffff' }
    : themeId === 'crystal'
      ? { A: '#a878f4', a: '#54369a', h: '#e8d8ff' }
      : { A: th.stone, a: shade(th.stone, -0.4), h: shade(th.stone, 0.4) };
  const stal = makeSprite(SPRITE_ROWS.stalactite, stalPal, '#141020', 'stal');
  return { crumble, platform, stal };
}

// ---------------------------------------------------------------------
//  Noise utilities (seamlessly periodic for 512px horizontal parallax)
// ---------------------------------------------------------------------
function periodicNoise(rng, n) {
  const pts = Array.from({ length: n }, () => rng());
  return (x) => {
    const xf = ((x % n) + n) % n;
    const i = Math.floor(xf), f = xf - i;
    const t = f * f * (3 - 2 * f);
    return pts[i] + (pts[(i + 1) % n] - pts[i]) * t;
  };
}

// Fast 1D periodic fBm table of length W
function periodicFbmTable(W, rng, baseFreq, octaves = 4, ridged = false, warpAmt = 0) {
  const fns = [];
  for (let o = 0; o < octaves; o++) fns.push(periodicNoise(rng, baseFreq * (1 << o)));
  const warpFn = warpAmt > 0 ? periodicNoise(rng, Math.max(2, baseFreq)) : null;
  const out = new Float32Array(W);
  for (let x = 0; x < W; x++) {
    let u = x / W;
    if (warpFn) u += (warpFn(u * baseFreq) - 0.5) * warpAmt;
    let sum = 0, amp = 1, norm = 0;
    for (let o = 0; o < octaves; o++) {
      let n = fns[o](u * baseFreq * (1 << o));
      if (ridged) {
        n = 1 - Math.abs(n * 2 - 1);
        n = n * n;
      }
      sum += n * amp;
      norm += amp;
      amp *= 0.5;
    }
    out[x] = sum / norm;
  }
  return out;
}

// Fast periodic 32x32 smooth value noise grid (monomorphic for V8 inlining)
function makeNoiseGrid32(seed) {
  const g = new Float32Array(1024);
  for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) g[(y << 5) | x] = hash2(x, y, seed);
  return g;
}
function sampleGrid32(g, x, y) {
  const xi = Math.floor(x), yi = Math.floor(y);
  const fx = x - xi, fy = y - yi;
  const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
  const x0 = xi & 31, x1 = (x0 + 1) & 31;
  const y0 = (yi & 31) << 5, y1 = ((yi + 1) & 31) << 5;
  const a = g[y0 | x0], b = g[y0 | x1];
  const c = g[y1 | x0], d = g[y1 | x1];
  const top = a + (b - a) * sx;
  return top + (c + (d - c) * sx - top) * sy;
}

// Fast inline 2D integer hash (0..1) for leaf ruffling & texture stipple
function fastHash(x, y, s) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + s) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) * 2.3283064365386963e-10;
}

// ---------------------------------------------------------------------
//  Painterly, NON-GEOMETRIC Parallax Layer Generators
// ---------------------------------------------------------------------

// 1. Painterly Alpine Mountains, Stratified Cliffs & Sunlit Ridges
function mountainLayer(W, H, seed, o) {
  const rng = mulberry32(seed);
  const B = PixBuf(W, H);
  const buf = B.buf;
  const freq = o.freq || 4;
  const primary = periodicFbmTable(W, rng, freq, 4, !!o.sharp, o.warp || 0.04);
  const detail = periodicFbmTable(W, rng, freq * 2, 3, false, 0);
  const subRidge = periodicFbmTable(W, rng, freq + 1, 3, !!o.sharp, 0.03);
  const hts = new Int16Array(W);
  const subHts = new Int16Array(W);
  for (let x = 0; x < W; x++) {
    let v = primary[x] * 0.84 + detail[x] * 0.16;
    if (o.pow) v = Math.pow(v, o.pow);
    hts[x] = Math.min(H - 2, Math.max(4, Math.floor(o.base + v * o.amp)));
    subHts[x] = Math.floor(o.base * 0.65 + subRidge[x] * o.amp * 0.52);
  }

  // Color ramps (pre-mixed toward atmospheric fog)
  const fog = o.fog || null;
  const fa = o.fogA || 0;
  const litRamp = makeRamp([o.shadowDeep || shade(o.color, -0.28), o.shadow || shade(o.color, -0.14), o.color, o.light || shade(o.color, 0.14), o.rim || shade(o.color, 0.28)], fog, fa);
  const snowRamp = o.snow ? makeRamp([o.snowDeep || mixColor(o.snowShadow || '#9ab4dc', o.color, 0.35), o.snowShadow || '#bfd4f0', o.snow, '#ffffff'], fog, fa * 0.65) : null;
  const treeRamp = o.treeline ? makeRamp([shade(o.treeline, -0.22), o.treeline, shade(o.treeline, 0.16)], fog, fa * 0.8) : null;
  const veinU = o.vein ? toU32(o.vein) : 0;
  const veinHiU = o.veinHi ? toU32(o.veinHi) : 0;

  const snowLine = o.base + o.amp * (o.snowLine || 0.48);
  const treeLineY = o.treeline ? H - Math.floor(o.base + o.amp * (o.treeFrac || 0.34)) : H + 10;

  // Precompute smoothed slope per column for organic face lighting
  const slope = new Float32Array(W);
  for (let x = 0; x < W; x++) {
    const hL = hts[(x - 5 + W) & 511];
    const hR = hts[(x + 5) & 511];
    slope[x] = clamp((hR - hL) / 14, -1, 1);
  }

  // Precomputed 32x32 periodic noise tables for geological gullies & strata
  const gGrid = makeNoiseGrid32(seed + 17);
  const sGrid = makeNoiseGrid32(seed + 29);

  // Paint column-by-column with geological striations, carved ravines & snow gullies
  for (let x = 0; x < W; x++) {
    const h = hts[x];
    const top = H - h;
    const subTop = H - subHts[x];
    const sl = slope[x];
    const wxN = (x / W) * 32;
    const strataWave = Math.sin(wxN * 1.1) * 1.4;
    const gullySlope = sl >= 0 ? -0.032 : 0.032;
    const gBaseX = wxN;
    const sBaseX = wxN;
    const hasSnow = snowRamp && h > snowLine - 14;
    const snowBase = (h - snowLine) * 1.35 + (sl > 0 ? 8 : -4);
    const hasSub = !!o.subRidge;

    for (let y = top < 0 ? 0 : top; y < H; y++) {
      const dy = y - top;
      const gully = sampleGrid32(gGrid, gBaseX + dy * gullySlope, y * 0.055);
      const strata = sampleGrid32(sGrid, sBaseX, y * 0.16 + strataWave);

      let light = 0.56 + sl * 0.34 + (gully - 0.5) * 0.42 + (strata - 0.5) * 0.22;
      if (dy < 3 && sl > -0.15) light += (3 - dy) * 0.12;
      if (hasSub && y >= subTop && y < subTop + 4) {
        light += y === subTop ? 0.24 : -0.18;
      }

      let u = pickRamp(litRamp, light, x, y);

      if (hasSnow) {
        const snowReach = snowBase + (gully - 0.35) * 26;
        if (dy < snowReach && (dy < 4 || strata > 0.32 || gully > 0.52)) {
          const sLight = 0.54 + sl * 0.38 + (gully - 0.5) * 0.28 + (dy < 2 ? 0.25 : 0);
          u = pickRamp(snowRamp, sLight, x, y);
        }
      }

      if (veinU && dy > 6) {
        const vIso = ((gully * 2.4 + strata * 1.3 + dy * 0.015) % 1);
        if (vIso > 0.48 && vIso < 0.515 && strata > 0.52) u = (vIso > 0.492 && vIso < 0.504) ? veinHiU : veinU;
      }

      if (treeRamp && y > treeLineY + (gully - 0.5) * 18) {
        const tCov = (y - treeLineY) * 0.038 + (gully - 0.45) * 0.6;
        if (tCov > BAYER4[((y & 3) << 2) | (x & 3)]) {
          const tLit = 0.45 + sl * 0.25 + (strata - 0.5) * 0.45;
          u = pickRamp(treeRamp, tLit, x, y);
        }
      }

      buf[y * W + x] = u;
    }
  }

  // Optional distant shimmering waterfall ribbons tucked into cliff gullies
  if (o.waterfalls && o.wfList) {
    const wfCol = o.wfCol || '#d8f4ff';
    const wfU = toU32(wfCol), wfHi = toU32('#ffffff'), wfMist = toU32(mixColor(wfCol, fog || '#ffffff', 0.5));
    for (let i = 0; i < o.waterfalls; i++) {
      const wx = Math.floor((i + 0.35 + rng() * 0.3) * (W / o.waterfalls)) & 511;
      const topY = H - hts[wx] + Math.floor(hts[wx] * 0.28);
      const wfH = Math.max(16, H - topY - 4);
      for (let j = 0; j < wfH; j++) {
        const yy = topY + j;
        if (yy >= H) break;
        const w = j < 3 ? 2 : 2 + ((j > wfH - 6) ? 2 : 0);
        const sway = Math.round(Math.sin(j * 0.18 + i) * 0.6);
        for (let dx = -1; dx < w; dx++) {
          const isEdge = dx === -1 || dx === w - 1;
          B.blendWrapU(wx + dx + sway, yy, (j + dx) % 5 === 0 ? wfHi : isEdge ? wfMist : wfU, isEdge ? 0.45 : 0.8);
        }
      }
      o.wfList.push({ x: wx, y: topY, h: wfH, col: wfCol, f: o.wfFactor || 0.15 });
    }
  }

  if (fog && o.hazeBot) B.atmHaze(fog, 0.48, o.hazeBot);
  return { c: B.done(), fill: B.bottomFill(o.color) };
}

// Helper: paint an organic painterly foliage cluster (NOT a smooth geometric circle!)
function paintLeafCluster(B, cx, cy, rx, ry, ramp, seed, lightBias = 0) {
  const x0 = Math.floor(cx - rx - 2), x1 = Math.ceil(cx + rx + 2);
  const y0 = Math.max(0, Math.floor(cy - ry - 2)), y1 = Math.min(B.h - 1, Math.ceil(cy + ry + 2));
  const invRx = 1 / Math.max(1, rx), invRy = 1 / Math.max(1, ry);
  const buf = B.buf, W = B.w, wMask = W - 1;
  const s1 = Math.imul(seed, 1442695041) | 0;
  const s2 = Math.imul(seed + 7, 1442695041) | 0;
  const n = ramp.length - 1;
  for (let y = y0; y <= y1; y++) {
    const ny = (y - cy) * invRy;
    const ny2 = ny * ny;
    const row = y * W;
    const yRowB = (y & 3) << 2;
    const yHalf = y >> 1;
    for (let x = x0; x <= x1; x++) {
      const nx = (x - cx) * invRx;
      const dist2 = nx * nx + ny2;
      if (dist2 > 1.32) continue;
      const h1 = fastHash(x >> 1, yHalf, s1);
      if (dist2 > 0.62) {
        const ruff = (h1 - 0.5) * 0.46 + (fastHash(x, y, s2) - 0.5) * 0.22;
        if (dist2 + ruff > 0.92) continue;
      }
      const shadeVal = 0.56 - nx * 0.26 - ny * 0.36 + lightBias + (h1 - 0.5) * 0.26;
      const s = (shadeVal <= 0 ? 0 : shadeVal >= 1 ? 0.9999 : shadeVal) * n;
      const idx = s | 0;
      buf[row + (x & wMask)] = ramp[idx + (s - idx > BAYER4[yRowB | (x & 3)] ? 1 : 0)];
    }
  }
}

// Helper: paint an organic gnarled broadleaf or ancient tree (curved trunk, flaring roots, multi-cluster canopy)
function paintGnarledTree(B, x, baseY, h, rng, trunkRamp, leafRamp, opts) {
  const trunkW = Math.max(2, Math.floor(h * (opts.thick ? 0.14 : 0.085)));
  const trunkH = Math.floor(h * (opts.thick ? 0.62 : 0.55));
  const lean = (rng() - 0.5) * (opts.thick ? 14 : 8);
  const curveAmp = (rng() - 0.5) * 4.5;

  // Tapered curving trunk + flaring buttress roots
  for (let j = 0; j < trunkH; j++) {
    const t = j / Math.max(1, trunkH);
    const yy = baseY - j;
    const cx = x + lean * t + Math.sin(t * Math.PI) * curveAmp;
    const flare = t < 0.22 ? Math.pow(1 - t / 0.22, 1.8) * (trunkW * 0.85) : 0;
    const hw = Math.max(1, (trunkW * (1 - t * 0.52) + flare) * 0.5);
    const x0 = Math.floor(cx - hw), x1 = Math.ceil(cx + hw);
    for (let px = x0; px <= x1; px++) {
      const f = (px - x0) / Math.max(1, x1 - x0);
      const bark = (hash2(px, yy >> 1, 31) - 0.5) * 0.25;
      B.putWrapU(px, yy, pickRamp(trunkRamp, 0.82 - f * 0.72 + bark, px, yy));
    }
  }

  // Splitting organic boughs reaching into the canopy
  const topX = x + lean;
  const topY = baseY - trunkH;
  const boughs = opts.thick ? 3 : 2;
  const tips = [[topX, topY - Math.floor(h * 0.16)]];
  for (let b = 0; b < boughs; b++) {
    const dir = b === 0 ? -1 : b === 1 ? 1 : (rng() < 0.5 ? -1 : 1);
    const blen = Math.floor(h * (0.24 + rng() * 0.16));
    const sy = baseY - Math.floor(trunkH * (0.55 + rng() * 0.35));
    const sx = x + lean * ((baseY - sy) / Math.max(1, trunkH));
    for (let k = 0; k < blen; k++) {
      const kt = k / blen;
      const bx = sx + dir * k * (0.75 + rng() * 0.15);
      const by = sy - k * 0.65 - Math.sin(kt * Math.PI) * 2;
      const bw = Math.max(1, Math.round((1 - kt) * trunkW * 0.45));
      for (let w = 0; w < bw; w++) B.putWrapU(bx + w, by, trunkRamp[w === 0 ? 2 : 0]);
    }
    tips.push([sx + dir * blen * 0.8, sy - blen * 0.62]);
  }

  // Multi-cluster leafy canopy: deep shadowed under-clusters first, sunlit crown clusters last
  const baseR = Math.max(6, Math.floor(h * (opts.thick ? 0.28 : 0.24)));
  const clusters = [];
  for (let i = 0; i < tips.length; i++) {
    const [tx, ty] = tips[i];
    clusters.push({ x: tx + 2, y: ty + 3, rx: baseR * 0.95, ry: baseR * 0.68, bias: -0.24, s: 101 + i * 13 });
    clusters.push({ x: tx - 2, y: ty - 1, rx: baseR * (0.85 + rng() * 0.3), ry: baseR * (0.62 + rng() * 0.2), bias: 0.04, s: 141 + i * 17 });
    clusters.push({ x: tx - baseR * 0.28, y: ty - baseR * 0.34, rx: baseR * 0.62, ry: baseR * 0.48, bias: 0.24, s: 181 + i * 19 });
  }
  // Extra crown dome puff
  clusters.push({ x: topX - 1, y: topY - baseR * 0.65, rx: baseR * 0.9, ry: baseR * 0.62, bias: 0.20, s: 233 });
  clusters.sort((a, b) => a.bias - b.bias);
  for (const cl of clusters) paintLeafCluster(B, cl.x, cl.y, cl.rx, cl.ry, leafRamp, cl.s + ((x * 7) | 0), cl.bias);

  // Optional hanging moss / twilight vines & glowing spores
  if (opts.vines) {
    const vCount = 2 + Math.floor(rng() * 4);
    const vU = leafRamp[1], vHi = leafRamp[leafRamp.length - 1];
    const spU = opts.sporeCol ? toU32(opts.sporeCol) : 0;
    for (let i = 0; i < vCount; i++) {
      const vx = Math.round(topX + (rng() - 0.5) * baseR * 2.2);
      const vy0 = Math.round(topY + rng() * 6);
      const vLen = 6 + Math.floor(rng() * Math.max(6, trunkH * 0.55));
      for (let j = 0; j < vLen; j++) {
        B.putWrapU(vx + ((j >> 2) & 1), vy0 + j, j % 3 === 0 ? vHi : vU);
      }
      if (spU && rng() < 0.55) {
        B.putWrapU(vx, vy0 + vLen, spU);
        B.blendWrapU(vx - 1, vy0 + vLen, spU, 0.4);
        B.blendWrapU(vx + 1, vy0 + vLen, spU, 0.4);
      }
    }
  }
}

// Helper: paint an organic snow-laden or woodland conifer/spruce (NO geometric triangles!)
function paintOrganicSpruce(B, x, baseY, h, rng, trunkRamp, leafRamp, snowRamp) {
  const lean = (rng() - 0.5) * 4;
  // visible trunk base
  const trunkW = Math.max(2, Math.floor(h * 0.065));
  for (let j = 0; j < Math.floor(h * 0.35); j++) {
    const cx = x + lean * (j / h);
    for (let dx = -(trunkW >> 1); dx <= (trunkW >> 1); dx++) {
      B.putWrapU(cx + dx, baseY - j, trunkRamp[dx <= 0 ? 2 : 0]);
    }
  }
  // Organic irregular drooping bough tiers
  const tiers = Math.max(4, Math.floor(h / 9));
  for (let t = 0; t < tiers; t++) {
    const frac = t / tiers; // 0 = bottom, 1 = top
    const ty = baseY - Math.floor(h * (0.14 + frac * 0.84));
    const cx = x + lean * (0.14 + frac * 0.84);
    const maxW = Math.max(3, Math.floor(h * 0.28 * (1 - frac * 0.78) * (0.85 + rng() * 0.3)));
    const boughH = Math.max(4, Math.floor(h / tiers * 1.45));

    for (let dy = 0; dy < boughH; dy++) {
      const df = dy / boughH;
      const spread = Math.floor(maxW * (0.35 + df * 0.75));
      const invSpread = 1 / Math.max(1, spread);
      const droopDen = 1 / Math.max(4, spread * 3.2);
      const tSeed = Math.imul(51 + t * 7, 1442695041) | 0;
      const doSnow = snowRamp && dy < Math.max(2, Math.floor(boughH * 0.38));
      const cxi = Math.round(cx);
      for (let dx = -spread; dx <= spread; dx++) {
        const px = cxi + dx;
        const ruff = fastHash(px, ty + dy, tSeed);
        if (Math.abs(dx) > spread - 2 && ruff < 0.42) continue;
        const py = ty + dy + ((dx * dx * droopDen) | 0);
        if (py < 0 || py >= B.h) continue;
        const lit = 0.56 - dx * invSpread * 0.30 - df * 0.34 + (ruff - 0.5) * 0.25;
        B.buf[py * B.w + (px & 511)] = pickRamp(leafRamp, lit, px, py);
        if (doSnow && ruff > 0.28 && py > 0) {
          const sLit = 0.65 - dx * invSpread * 0.28 - dy * 0.14;
          B.buf[(py - 1) * B.w + (px & 511)] = pickRamp(snowRamp, sLit, px, py - 1);
        }
      }
    }
  }
  // Organic tapered crown tip
  for (let i = 0; i < 4; i++) {
    B.putWrapU(x + lean, baseY - h - i, snowRamp ? snowRamp[snowRamp.length - 1] : leafRamp[leafRamp.length - 1]);
  }
}

// Helper: paint a weathered stone shrine/dolmen or mossy ruined arch
function paintStoneArch(B, x, baseY, w, h, rng, stoneRamp, mossRamp, opts) {
  const pillarW = Math.max(5, Math.floor(w * 0.24));
  const broken = opts.broken && rng() < 0.45;
  const breakX = Math.floor(w * (0.4 + rng() * 0.25));
  const buf = B.buf, W = B.w, H = B.h;
  const s67 = Math.imul(67, 1442695041) | 0, s69 = Math.imul(69, 1442695041) | 0;
  const drawStoneBlock = (px, py, lightBias) => {
    if (py < 0 || py >= H) return;
    const row = (py / 5) | 0;
    const bx = px + ((row & 1) ? 4 : 0);
    const py5 = py % 5;
    const isMortar = (py5 === 0 || (bx % 9) === 0) && fastHash(px, py, s67) < 0.72;
    const tone = (fastHash((bx / 9) | 0, row, s69) - 0.5) * 0.28;
    const v = isMortar ? 0.12 : 0.54 + lightBias + tone + (py5 === 1 ? 0.14 : 0);
    buf[py * W + (px & 511)] = pickRamp(stoneRamp, v, px, py);
  };

  // Left & right weathered stone piers
  for (let side = 0; side < 2; side++) {
    const sx = side === 0 ? x : x + w - pillarW;
    const ph = side === 1 && broken ? Math.floor(h * (0.55 + rng() * 0.25)) : h;
    for (let j = 0; j < ph; j++) {
      const yy = baseY - j;
      // stepped weathered base plinth & capital flare
      const flare = j < 4 ? 2 : (j > ph - 4 && !broken) ? 1 : 0;
      for (let dx = -flare; dx < pillarW + flare; dx++) {
        // organic crumbled top edge
        if (j > ph - 3 && hash2(sx + dx, yy, 71) < 0.38) continue;
        const lb = (dx < 2 ? 0.22 : dx > pillarW - 3 ? -0.22 : 0);
        drawStoneBlock(sx + dx, yy, lb);
      }
    }
  }

  // Semicircular or lintel stone arch spanning the piers
  const archR = (w - pillarW * 2) * 0.5 + 3;
  const archCx = x + w * 0.5;
  const archCy = baseY - h + 6;
  for (let i = 0; i < w; i++) {
    if (broken && i > breakX && i < w - pillarW + 1) continue;
    const px = x + i;
    const dx = px - archCx;
    const archBot = Math.abs(dx) < archR ? archCy - Math.sqrt(Math.max(0, archR * archR - dx * dx)) * 0.75 : archCy + 4;
    const archTop = archCy - archR * 0.75 - 6 + Math.floor((hash2(px >> 1, 0, 73) - 0.5) * 3);
    for (let yy = Math.floor(archTop); yy <= Math.floor(archBot); yy++) {
      const lb = yy < archTop + 2 ? 0.25 : yy > archBot - 2 ? -0.25 : 0;
      drawStoneBlock(px, yy, lb);
    }
    // Lush draped moss pillows & hanging ivy curtains along top of arch
    if (mossRamp && hash2(px >> 1, 1, 75) < 0.75) {
      const md = 2 + Math.floor(hash2(px, 2, 76) * 3);
      for (let m = 0; m < md; m++) {
        B.putWrapU(px, Math.floor(archTop) - 1 + m, pickRamp(mossRamp, 0.78 - m * 0.22, px, Math.floor(archTop) + m));
      }
      if (hash2(px, 3, 77) < 0.14) {
        const vLen = 6 + Math.floor(hash2(px, 4, 78) * 16);
        for (let v = 0; v < vLen; v++) {
          const vx = px + ((v >> 2) & 1);
          B.putWrapU(vx, Math.floor(archBot) + v, mossRamp[v % 3 === 0 ? mossRamp.length - 1 : 1]);
        }
      }
    }
  }

  // Optional warm glowing rune / spirit shrine brazier inside hollow shrines
  if (opts.shrineGlow) {
    const gx = Math.round(archCx), gy = baseY - Math.floor(h * 0.42);
    const glowU = toU32('#ffd258'), coreU = toU32('#fff8d0');
    for (let dy = -5; dy <= 5; dy++) for (let dx = -5; dx <= 5; dx++) {
      const d = Math.sqrt(dx * dx + dy * dy);
      if (d < 5.5) B.blendWrapU(gx + dx, gy + dy, d < 2 ? coreU : glowU, (1 - d / 5.5) * 0.65);
    }
  }
}

// Helper: paint a brooding gothic stone citadel / mountain watchtower (NOT a flat box!)
function paintGothicTower(B, x, baseY, w, h, rng, stoneRamp, winU, roofRamp) {
  const buf = B.buf, W = B.w, H = B.h;
  const s83 = Math.imul(83, 1442695041) | 0, s85 = Math.imul(85, 1442695041) | 0, s86 = Math.imul(86, 1442695041) | 0;
  // Craggy rocky pedestal seamlessly anchoring the tower
  for (let j = 0; j < 10; j++) {
    const yy = baseY - j;
    if (yy < 0 || yy >= H) continue;
    const rowY = yy * W;
    const flare = Math.floor((10 - j) * 0.6);
    for (let dx = -flare; dx < w + flare; dx++) {
      const n = fastHash(x + dx, yy, s83);
      if (j > 5 && Math.abs(dx - w * 0.5) > w * 0.5 + flare - 2 && n < 0.5) continue;
      buf[rowY + ((x + dx) & 511)] = pickRamp(stoneRamp, 0.35 + (dx < w * 0.4 ? 0.15 : -0.15) + (n - 0.5) * 0.25, x + dx, yy);
    }
  }
  // Tapered buttressed masonry shaft
  for (let j = 6; j < h; j++) {
    const t = j / h;
    const inset = (t * 2.2) | 0;
    const yy = baseY - j;
    if (yy < 0 || yy >= H) continue;
    const rowY = yy * W;
    const row = (yy / 5) | 0;
    const invSpan = 1 / Math.max(1, w - inset * 2);
    const yMort = (yy % 5) === 0;
    for (let dx = inset; dx < w - inset; dx++) {
      const px = x + dx;
      const bx = px + ((row & 1) ? 4 : 0);
      const mortar = (yMort || (bx & 7) === 0) && fastHash(px, yy, s85) < 0.6;
      let lit = mortar ? 0.14 : 0.62 - (dx - inset) * invSpan * 0.42 + (fastHash(bx >> 3, row, s86) - 0.5) * 0.2;
      if (dx === inset) lit += 0.22;
      buf[rowY + (px & 511)] = pickRamp(stoneRamp, lit, px, yy);
    }
  }
  // Corbelled parapet & crenellations
  const topY = baseY - h;
  for (let dx = -1; dx <= w; dx++) {
    B.putWrapU(x + dx, topY, stoneRamp[stoneRamp.length - 1]);
    B.putWrapU(x + dx, topY + 1, stoneRamp[Math.max(0, stoneRamp.length - 2)]);
    if (dx >= 0 && dx < w && (dx % 4 < 2) && hash2(x + dx, topY, 87) > 0.15) {
      B.putWrapU(x + dx, topY - 1, stoneRamp[stoneRamp.length - 1]);
      B.putWrapU(x + dx, topY - 2, stoneRamp[Math.max(0, stoneRamp.length - 2)]);
    }
  }
  // Steep gothic slate spire roof (for taller keeps)
  if (rng() < 0.65) {
    const spireH = Math.floor(w * 1.15);
    const cx = x + w * 0.5;
    for (let s = 0; s < spireH; s++) {
      const sf = s / spireH;
      const hw = Math.max(0, Math.floor((1 - sf) * (w * 0.52) * (1 - sf * 0.2)));
      for (let dx = -hw; dx <= hw; dx++) {
        const lit = 0.62 - (dx / Math.max(1, hw)) * 0.35 + ((s % 3 === 0) ? 0.08 : -0.04);
        B.putWrapU(Math.round(cx + dx), topY - 2 - s, pickRamp(roofRamp || stoneRamp, lit, Math.round(cx + dx), topY - 2 - s));
      }
    }
  }
  // Warm arched lancet windows with subtle masonry glow
  if (winU) {
    const winHalo = shadeU32(winU, -0.35);
    for (let wy = topY + 8; wy < baseY - 14; wy += 12) {
      if (rng() < 0.68) {
        const wx = x + 3 + Math.floor(rng() * Math.max(1, w - 7));
        B.putWrapU(wx, wy, winU); B.putWrapU(wx + 1, wy, winU);
        B.putWrapU(wx, wy + 1, winU); B.putWrapU(wx + 1, wy + 1, winU);
        B.putWrapU(wx, wy + 2, winU); B.putWrapU(wx + 1, wy + 2, winU);
        B.putWrapU(wx, wy - 1, winHalo);
        B.blendWrapU(wx - 1, wy + 1, winHalo, 0.5);
        B.blendWrapU(wx + 2, wy + 1, winHalo, 0.5);
        B.blendWrapU(wx, wy + 3, winHalo, 0.5);
      }
    }
  }
}

// Helper: paint a rustic timber watermill with stone base, shingled roof & wooden waterwheel
function paintWatermill(B, x, baseY, w, h, rng, woodRamp, stoneRamp, roofRamp, winU) {
  const bodyH = Math.floor(h * 0.44);
  const stoneH = Math.floor(bodyH * 0.32);
  // Stone riverside foundation + timber walls with cross-bracing
  for (let j = 0; j < bodyH; j++) {
    const yy = baseY - j;
    const isStone = j < stoneH;
    for (let dx = 0; dx < w; dx++) {
      const side = dx / w;
      const plank = (j % 4 === 0) ? -0.14 : 0;
      const brace = !isStone && (dx === 2 || dx === w - 3 || Math.abs(dx - (j - stoneH)) < 1) ? -0.22 : 0;
      const lit = 0.62 - side * 0.34 + plank + brace + (hash2(x + dx, yy, 91) - 0.5) * 0.14;
      B.putWrapU(x + dx, yy, pickRamp(isStone ? stoneRamp : woodRamp, lit, x + dx, yy));
    }
  }
  // Pitched shingled roof with eaves
  const roofH = Math.floor(w * 0.42);
  const roofBase = baseY - bodyH;
  for (let r = 0; r < roofH; r++) {
    const inset = Math.floor((r / roofH) * (w * 0.5 + 2));
    for (let dx = -2 + inset; dx <= w + 1 - inset; dx++) {
      const shingle = ((r % 3 === 0) ? 0.12 : 0) + (((x + dx + r) % 4 === 0) ? -0.08 : 0);
      const lit = 0.68 - (dx / w) * 0.38 + shingle;
      B.putWrapU(x + dx, roofBase - r, pickRamp(roofRamp, lit, x + dx, roofBase - r));
    }
  }
  // Stone chimney
  const chX = x + w - 9;
  for (let cy = 0; cy < 13; cy++) for (let dx = 0; dx < 4; dx++) {
    B.putWrapU(chX + dx, roofBase - roofH + 5 - cy, pickRamp(stoneRamp, 0.65 - dx * 0.18, chX + dx, cy));
  }
  // Warm paned windows
  if (winU) {
    const frameU = woodRamp[0];
    for (const wx of [x + 6, x + Math.floor(w * 0.52)]) {
      const wy = roofBase + 5;
      for (let dy = -1; dy <= 4; dy++) for (let dx = -1; dx <= 4; dx++) {
        const isPane = dx >= 0 && dx <= 3 && dy >= 0 && dy <= 3 && dx !== 2 && dy !== 2;
        B.putWrapU(wx + dx, wy + dy, isPane ? winU : frameU);
      }
    }
  }
  // Wooden overshot waterwheel with spokes & paddles
  const wr = 10, wcx = x - 3, wcy = baseY - wr + 1;
  const wheelU = woodRamp[1], wheelHi = woodRamp[woodRamp.length - 1], foamU = toU32('#e4f2ff');
  for (let a = 0; a < 48; a++) {
    const ang = (a / 48) * Math.PI * 2;
    const px = Math.round(wcx + Math.cos(ang) * wr), py = Math.round(wcy + Math.sin(ang) * wr);
    B.putWrapU(px, py, Math.cos(ang) < 0 ? wheelHi : wheelU);
    B.putWrapU(Math.round(wcx + Math.cos(ang) * (wr - 1)), Math.round(wcy + Math.sin(ang) * (wr - 1)), wheelU);
  }
  for (let k = 0; k < 4; k++) {
    const ang = (k * Math.PI) / 4;
    for (let t = -wr; t <= wr; t++) B.putWrapU(Math.round(wcx + Math.cos(ang) * t), Math.round(wcy + Math.sin(ang) * t), wheelU);
  }
  // Subtle water splash foam beneath the wheel
  for (let dx = -6; dx <= 6; dx++) {
    if (hash2(wcx + dx, baseY, 94) < 0.6) B.blendWrapU(wcx + dx, baseY - (dx & 1), foamU, 0.55);
  }
}

// 2. Organic Woodland / Ruins / Citadel / Sawmill Parallax Layer
function organicScenicLayer(W, H, seed, o) {
  const rng = mulberry32(seed);
  const B = PixBuf(W, H);
  const fog = o.fog || null;
  const fa = o.fogA || 0;

  const groundCol = o.groundColor || o.color;
  const groundRamp = makeRamp([shade(groundCol, -0.32), shade(groundCol, -0.14), groundCol, shade(groundCol, 0.16)], fog, fa);
  const leafRamp = makeRamp(o.leafCols || [shade(o.color, -0.32), shade(o.color, -0.15), o.color, shade(o.color, 0.16), shade(o.color, 0.30)], fog, fa);
  const leafRamp2 = o.leafCols2 ? makeRamp(o.leafCols2, fog, fa) : null;
  const trunkRamp = makeRamp(o.trunkCols || [shade(o.trunk || o.color, -0.25), o.trunk || o.color, shade(o.trunk || o.color, 0.22)], fog, fa);
  const stoneRamp = o.stoneCols ? makeRamp(o.stoneCols, fog, fa) : makeRamp([shade(o.color, -0.28), o.color, shade(o.color, 0.18), shade(o.color, 0.34)], fog, fa);
  const roofRamp = o.roofCols ? makeRamp(o.roofCols, fog, fa) : stoneRamp;
  const snowRamp = o.snow ? makeRamp(['#9ab8dc', '#d4e8fa', '#ffffff'], fog, fa * 0.5) : null;
  const winU = o.window ? toU32(o.window) : 0;

  // Rolling organic terrain floor (NOT a flat bar!)
  const gBase = o.ground || 10;
  const gNoise = periodicFbmTable(W, rng, 5, 3, false, 0);
  const groundY = new Int16Array(W);
  for (let x = 0; x < W; x++) {
    const gh = Math.max(4, Math.floor(gBase + (gNoise[x] - 0.3) * (o.groundAmp || 8)));
    groundY[x] = H - gh;
  }

  // Place organic scenic elements along the rolling ground
  let x = Math.floor(rng() * 14);
  while (x < W) {
    const kind = o.kinds[Math.floor(rng() * o.kinds.length)];
    const th = o.minH + Math.floor(rng() * (o.maxH - o.minH));
    const gx = x & 511;
    const base = groundY[gx] + 2;
    const activeLeaf = leafRamp2 && rng() < 0.45 ? leafRamp2 : leafRamp;

    if (kind === 'gnarled' || kind === 'ancient') {
      paintGnarledTree(B, x, base, th, rng, trunkRamp, activeLeaf, {
        thick: kind === 'ancient',
        vines: !!o.vines,
        sporeCol: o.sporeCol,
      });
    } else if (kind === 'spruce') {
      paintOrganicSpruce(B, x, base, th, rng, trunkRamp, activeLeaf, snowRamp);
    } else if (kind === 'bush' || kind === 'ferns') {
      const rx = Math.max(6, Math.floor(th * 0.65));
      const ry = Math.max(4, Math.floor(th * 0.38));
      paintLeafCluster(B, x, base - ry * 0.55, rx, ry, activeLeaf, 311 + x, -0.05);
      paintLeafCluster(B, x - rx * 0.35, base - ry * 0.8, rx * 0.55, ry * 0.55, activeLeaf, 337 + x, 0.18);
    } else if (kind === 'arch' || kind === 'shrine') {
      const aw = kind === 'shrine' ? 28 + Math.floor(rng() * 12) : 34 + Math.floor(rng() * 18);
      paintStoneArch(B, x, base, aw, th, rng, stoneRamp, o.moss ? leafRamp : null, {
        broken: kind === 'arch',
        shrineGlow: kind === 'shrine',
      });
    } else if (kind === 'pillar') {
      const pw = 9 + Math.floor(rng() * 6);
      paintStoneArch(B, x, base, pw * 2, th, rng, stoneRamp, o.moss ? leafRamp : null, { broken: true });
    } else if (kind === 'tower') {
      const tw = 16 + Math.floor(rng() * 12);
      paintGothicTower(B, x, base, tw, th, rng, stoneRamp, winU, roofRamp);
    } else if (kind === 'crag') {
      // Jagged organic rock pinnacle (NO smooth triangles)
      const cw = 12 + Math.floor(rng() * 14);
      for (let j = 0; j < th; j++) {
        const jf = j / th;
        const hw = Math.max(1, Math.floor((1 - jf) * cw * 0.55 * (0.75 + hash2(x, j >> 2, 95) * 0.5)));
        const shift = Math.round(Math.sin(jf * 5 + x) * 2.5);
        for (let dx = -hw; dx <= hw; dx++) {
          const lit = 0.58 - (dx / Math.max(1, hw)) * 0.38 + (hash2(x + dx, base - j, 96) - 0.5) * 0.25;
          B.putWrapU(x + dx + shift, base - j, pickRamp(stoneRamp, lit, x + dx, base - j));
        }
      }
    } else if (kind === 'mill') {
      const mw = 30 + Math.floor(rng() * 12);
      paintWatermill(B, x, base, mw, th, rng, trunkRamp, stoneRamp, roofRamp, winU);
    }

    x += o.gapMin + Math.floor(rng() * (o.gapMax - o.gapMin));
  }

  // Paint the rolling mossy/rocky ground strip ON TOP of trunk bases so everything anchors naturally
  for (let gx = 0; gx < W; gx++) {
    const gy = groundY[gx];
    for (let y = gy; y < H; y++) {
      const dy = y - gy;
      const tex = (hash2(gx >> 1, y >> 1, seed + 41) - 0.5) * 0.24;
      const lit = (dy === 0 ? 0.88 : dy === 1 ? 0.72 : 0.45 - (dy / Math.max(1, H - gy)) * 0.35) + tex;
      B.buf[y * W + gx] = pickRamp(groundRamp, lit, gx, y);
    }
    // subtle tufts / wildflower specks on the ground rim
    if (o.flowers && hash2(gx, gy, seed + 55) < 0.06) {
      B.putWrapU(gx, gy - 1, toU32(pick2(o.flowers, hash2(gx, gy, seed + 56))));
    }
  }

  if (o.rimK !== 0) B.rimLight(o.rimK != null ? o.rimK : 0.14, o.rimTint || null);
  if (fog && o.hazeBot) B.atmHaze(fog, 0.55, o.hazeBot);
  return { c: B.done(), fill: B.bottomFill(groundCol) };
}

// 3. Organic Subterranean Cavern, Volcanic Caldera & Crystal Cathedral Layer
function cavernLayer(W, H, seed, o) {
  const rng = mulberry32(seed);
  const B = PixBuf(W, H);
  const fog = o.fog || null;
  const fa = o.fogA || 0;
  const rockRamp = makeRamp(o.rockCols || [shade(o.color, -0.35), o.color, shade(o.color, 0.18), shade(o.color, 0.34)], fog, fa);
  const topNoise = periodicFbmTable(W, rng, 6, 4, true, 0.04);
  const botNoise = periodicFbmTable(W, rng, 5, 4, true, 0.04);

  const ceilY = new Int16Array(W);
  const floorY = new Int16Array(W);
  for (let x = 0; x < W; x++) {
    ceilY[x] = Math.floor((o.ceilBase || 14) + topNoise[x] * (o.ceilAmp || 38));
    floorY[x] = H - Math.floor((o.floorBase || 16) + botNoise[x] * (o.floorAmp || 42));
  }

  // Optional natural cavern pillars bridging ceiling and floor
  const pGrid = makeNoiseGrid32(seed + 13);
  const cGrid = makeNoiseGrid32(seed + 3);
  const fGrid = makeNoiseGrid32(seed + 7);
  const buf = B.buf;
  const pillars = o.pillars || 0;
  for (let p = 0; p < pillars; p++) {
    const px = Math.floor((p + 0.25 + rng() * 0.5) * (W / pillars)) & 511;
    const baseW = 14 + Math.floor(rng() * 14);
    for (let y = 0; y < H; y++) {
      const midDist = Math.abs(y - H * 0.5) / (H * 0.5); // narrower in middle, flared top/bottom
      const hw = Math.floor(baseW * (0.42 + midDist * midDist * 0.72) + Math.sin(y * 0.12 + p) * 2.2);
      const sway = Math.round(Math.sin(y * 0.04 + p * 2.3) * 4);
      const gy = y * 0.14;
      const row = y * W;
      const invHw = 1 / Math.max(1, hw);
      for (let dx = -hw; dx <= hw; dx++) {
        const pxd = px + dx;
        const stria = sampleGrid32(pGrid, pxd * 0.12, gy);
        const lit = 0.52 - dx * invHw * 0.34 + (stria - 0.5) * 0.30;
        buf[row + ((pxd + sway) & 511)] = pickRamp(rockRamp, lit, pxd, y);
      }
    }
  }

  // Sculpted stratified ceiling vault & cavern floor
  const veinU = o.vein ? toU32(o.vein) : 0;
  const veinHiU = o.veinHi ? toU32(o.veinHi) : 0;
  for (let x = 0; x < W; x++) {
    const cy = ceilY[x], fy = floorY[x];
    const wx = (x / W) * 32;
    for (let y = 0; y < cy; y++) {
      const dist = cy - y;
      const n = sampleGrid32(cGrid, wx, y * 0.16);
      const lit = (dist < 3 ? 0.72 : 0.42 - (dist > 26 ? 0.32 : dist * 0.012)) + (n - 0.5) * 0.32;
      let u = pickRamp(rockRamp, lit, x, y);
      if (veinU && dist > 3 && n > 0.66 && n < 0.705) u = n > 0.678 && n < 0.692 ? veinHiU : veinU;
      buf[y * W + x] = u;
    }
    for (let y = fy; y < H; y++) {
      const dist = y - fy;
      const n = sampleGrid32(fGrid, wx, y * 0.16);
      const lit = (dist < 3 ? 0.80 : 0.45 - (dist > 26 ? 0.32 : dist * 0.012)) + (n - 0.5) * 0.32;
      let u = pickRamp(rockRamp, lit, x, y);
      if (veinU && dist > 3 && n > 0.66 && n < 0.705) u = n > 0.678 && n < 0.692 ? veinHiU : veinU;
      buf[y * W + x] = u;
    }
  }

  // Organic ribbed stalactites & stalagmites
  const stalCount = o.stals != null ? o.stals : 26;
  for (let i = 0; i < stalCount; i++) {
    const sx = Math.floor(rng() * W);
    const len = 10 + Math.floor(rng() * 38);
    const up = rng() < 0.55;
    const baseW = 3 + Math.floor(rng() * 5);
    const y0 = up ? ceilY[sx] - 3 : floorY[sx] + 3;
    for (let j = 0; j < len; j++) {
      const jf = j / len;
      const hw = Math.max(0, Math.floor((1 - jf) * baseW * (0.85 + Math.sin(j * 0.4) * 0.15)));
      const yy = up ? y0 + j : y0 - j;
      if (yy < 0 || yy >= H) continue;
      const row = yy * W;
      const inv = 1 / (hw + 1);
      const tipBoost = j === len - 1 ? 0.25 : 0;
      for (let dx = -hw; dx <= hw; dx++) {
        const px = sx + dx;
        buf[row + (px & 511)] = pickRamp(rockRamp, 0.62 - dx * inv * 0.42 + tipBoost, px, yy);
      }
    }
  }

  // Towering translucent faceted crystal spires (for Crystal Sanctum & Cave geodes)
  if (o.crystals) {
    const cRamps = o.crystalRamps.map((cols) => makeRamp(cols, fog, fa * 0.4));
    for (let i = 0; i < o.crystals; i++) {
      const cx = Math.floor(rng() * W);
      const fromTop = rng() < 0.42;
      const baseY = fromTop ? ceilY[cx] - 2 : floorY[cx] + 2;
      const ramp = cRamps[i % cRamps.length];
      const cluster = 2 + Math.floor(rng() * 3);
      for (let k = 0; k < cluster; k++) {
        const len = 14 + Math.floor(rng() * (k === 0 ? 34 : 20));
        const tilt = (rng() - 0.5) * 0.55;
        const wMax = 3 + Math.floor(rng() * (k === 0 ? 5 : 3));
        const ox = cx + (k - 1) * 5;
        for (let j = 0; j < len; j++) {
          const jf = j / len;
          const taper = jf > 0.75 ? (1 - jf) * 4 : 1 - jf * 0.15;
          const hw = Math.max(0, Math.round(wMax * taper));
          const px = Math.round(ox + tilt * j);
          const py = fromTop ? baseY + j : baseY - j;
          if (py < 0 || py >= H) continue;
          const row = py * W;
          const inv2w = 1 / Math.max(1, hw * 2);
          const tip = jf > 0.72 ? 0.16 : 0;
          for (let dx = -hw; dx <= hw; dx++) {
            const f = (dx + hw) * inv2w;
            const facetLit = (f < 0.32 ? 0.92 : f < 0.65 ? 0.58 : 0.24) + tip;
            buf[row + ((px + dx) & 511)] = pickRamp(ramp, facetLit, px + dx, py);
          }
        }
        // soft prismatic glow halo around spire tip (no Math.sqrt)
        const tipX = Math.round(ox + tilt * len);
        const tipY = fromTop ? baseY + len : baseY - len;
        const glowU = ramp[ramp.length - 1];
        for (let dy = -5; dy <= 5; dy++) {
          const gy = tipY + dy;
          if (gy < 0 || gy >= H) continue;
          const row = gy * W;
          const dy2 = dy * dy;
          for (let dx = -5; dx <= 5; dx++) {
            const d2 = dx * dx + dy2;
            if (d2 < 26) {
              const idx = row + ((tipX + dx) & 511);
              const dst = buf[idx];
              buf[idx] = dst ? mixU32(dst, glowU, (1 - d2 * 0.038) * 0.28) : glowU;
            }
          }
        }
      }
    }
  }

  // Glowing bioluminescent spores / embers / cave mushrooms
  if (o.glow) {
    const glowUs = o.glow.map((hex) => toU32(hex));
    for (let i = 0; i < (o.glowCount || 36); i++) {
      const gx = Math.floor(rng() * W);
      const gy = rng() < 0.55 ? floorY[gx] - 1 - Math.floor(rng() * 4) : ceilY[gx] + Math.floor(rng() * Math.max(1, floorY[gx] - ceilY[gx]));
      const u = glowUs[i % glowUs.length];
      B.putWrapU(gx, gy, u);
      B.blendWrapU(gx - 1, gy, u, 0.35);
      B.blendWrapU(gx + 1, gy, u, 0.35);
      B.blendWrapU(gx, gy - 1, u, 0.35);
      B.blendWrapU(gx, gy + 1, u, 0.35);
    }
  }

  return { c: B.done(), fill: B.bottomFill(o.color) };
}

// 4. Sculpted Sunlit Cumulus Cloud Sea Layer (domain-warped, non-geometric)
function cloudBankLayer(W, H, seed, o) {
  const rng = mulberry32(seed);
  const B = PixBuf(W, H);
  const buf = B.buf;
  const ramp = makeRamp([o.dark, o.mid || mixColor(o.dark, o.color, 0.5), o.color, o.light], o.fog, o.fogA || 0);
  const skyline = periodicFbmTable(W, rng, o.freq || 5, 4, false, 0.06);
  const dome = periodicFbmTable(W, rng, (o.freq || 5) * 2, 3, false, 0.03);
  const nGrid1 = makeNoiseGrid32(seed + 5);
  const nGrid2 = makeNoiseGrid32(seed + 11);
  const yWarp = new Float32Array(H);
  for (let y = 0; y < H; y++) yWarp[y] = Math.sin(y * 0.05) * 0.65;
  const invVert = 1 / (H * 0.55);

  for (let x = 0; x < W; x++) {
    const hVal = Math.pow(skyline[x], 0.85) * 0.72 + Math.sin(dome[x] * Math.PI) * 0.28;
    const top = Math.floor(H * (o.topFrac || 0.16) + (1 - hVal) * H * (o.ampFrac || 0.46));
    const wx = (x / W) * 32;
    const wx2 = wx * 1.6;
    for (let y = top < 0 ? 0 : top; y < H; y++) {
      const dy = y - top;
      const n1 = sampleGrid32(nGrid1, wx + yWarp[y], y * 0.075);
      const n2 = sampleGrid32(nGrid2, wx2, y * 0.14);
      if (dy < 5 && n1 + dy * 0.14 < 0.52) continue;
      const vert = clamp(1 - dy * invVert, 0, 1);
      const lit = vert * 0.68 + (n1 - 0.4) * 0.45 + (n2 - 0.5) * 0.20 + (dy < 4 ? 0.28 : 0);
      buf[y * W + x] = pickRamp(ramp, lit, x, y);
    }
  }
  return { c: B.done(), fill: B.bottomFill(o.dark) };
}

// 5. Lush Floating Sky-Islands with Hanging Roots, Gnarled Trees & Waterfalls
function floatingIslandLayer(W, H, seed, o) {
  const rng = mulberry32(seed);
  const B = PixBuf(W, H);
  const fog = o.fog || null;
  const fa = o.fogA || 0;
  const rockRamp = makeRamp(o.rockCols || ['#786aa8', '#9c8ec8', '#c2b6e6'], fog, fa);
  const grassRamp = makeRamp(o.grassCols || ['#5a9e74', '#86cc92', '#c8f2b8'], fog, fa);
  const trunkRamp = makeRamp(['#665278', '#8a74a0', '#b09cc8'], fog, fa);
  const wfCol = o.water || '#e8f6ff';
  const wfU = toU32(wfCol), wfHi = toU32('#ffffff');

  let x = 28 + Math.floor(rng() * 30);
  while (x < W - 40) {
    const iw = 34 + Math.floor(rng() * 28);
    const topY = 26 + Math.floor(rng() * Math.max(10, H - 96));
    const maxDepth = 16 + Math.floor(rng() * 18);

    // Craggy tapered rock underside + hanging trailing roots
    for (let i = 0; i < iw; i++) {
      const f = i / (iw - 1);
      const arch = Math.sin(f * Math.PI);
      const crag = (hash2((x + i) >> 1, topY, 121) - 0.5) * 7;
      const depth = Math.max(3, Math.floor(arch * arch * maxDepth + crag * arch + 3));
      const topWave = Math.round(Math.sin(f * Math.PI * 2 + x) * 1.2);
      for (let d = 0; d < depth; d++) {
        const yy = topY + topWave + d;
        if (d < 3) {
          B.putWrapU(x + i, yy, pickRamp(grassRamp, 0.85 - d * 0.28 + (0.5 - f) * 0.2, x + i, yy));
        } else {
          const lit = 0.58 - f * 0.36 - (d / depth) * 0.34 + (hash2(x + i, yy >> 1, 123) - 0.5) * 0.25;
          B.putWrapU(x + i, yy, pickRamp(rockRamp, lit, x + i, yy));
        }
      }
      // Hanging trailing roots beneath the island
      if (i > 4 && i < iw - 5 && hash2(x + i, 0, 125) < 0.22) {
        const rLen = 5 + Math.floor(hash2(x + i, 1, 126) * 14);
        for (let r = 0; r < rLen; r++) {
          B.putWrapU(x + i + ((r >> 2) & 1), topY + topWave + depth + r, trunkRamp[0]);
        }
      }
    }

    // Miniature gnarled tree & lush bush on the floating island crown
    const tx = x + Math.floor(iw * (0.42 + rng() * 0.26));
    paintGnarledTree(B, tx, topY, 18 + Math.floor(rng() * 14), rng, trunkRamp, grassRamp, { thick: false, vines: false });
    if (iw > 44 && rng() < 0.55) {
      paintStoneArch(B, x + 5, topY + 1, 16, 12, rng, rockRamp, grassRamp, { broken: true });
    }

    // Cascading waterfall pouring off the island edge into the cloud sea
    const wfX = x + Math.floor(iw * 0.22);
    const wfH = Math.min(H - topY - 4, 48 + Math.floor(rng() * 26));
    for (let j = 0; j < wfH; j++) {
      const fade = 1 - (j / wfH) * 0.65;
      const sway = Math.round(Math.sin(j * 0.22 + x) * 0.5);
      B.blendWrapU(wfX + sway, topY + 2 + j, (j & 3) === 0 ? wfHi : wfU, fade);
      B.blendWrapU(wfX + 1 + sway, topY + 2 + j, (j & 3) === 2 ? wfHi : wfU, fade * 0.85);
    }
    if (o.wfList) o.wfList.push({ x: wfX, y: topY + 2, h: wfH, col: wfCol, f: 0.14 });

    x += iw + 64 + Math.floor(rng() * 88);
  }
  return { c: B.done(), fill: null };
}

// ---------------------------------------------------------------------
//  Build Complete Parallax Background per Biome (12 Biomes, 3-4 Layers)
// ---------------------------------------------------------------------
function buildBackground(themeId) {
  const W = 512;
  const th = THEMES[themeId] || THEMES.meadow;
  const out = {
    layers: [],
    stars: false,
    rainbow: false,
    aurora: false,
    waterfalls: [],
    skyLow: buildSkyCanvas(th, 0, 0),
    skyHigh: buildSkyCanvas(th, 1, 0),
  };

  const pushL = (built, f, yOff = 0, anchor = 'bottom', noFill = false) => {
    out.layers.push({
      c: built.c,
      f,
      yOff,
      anchor,
      noFill: !!noFill,
      fill: noFill ? null : built.fill,
    });
  };

  switch (themeId) {
    case 'meadow':
      pushL(mountainLayer(W, 172, 11, {
        base: 32, amp: 128, freq: 4, sharp: true, pow: 1.25, subRidge: true,
        color: '#6f99ae', shadow: '#507d9a', shadowDeep: '#426783', light: '#aac8c8', rim: '#ffe8ba',
        snow: '#fff9df', snowShadow: '#b4d9db', snowDeep: '#91b7c6', snowLine: 0.44,
        fog: th.fog, fogA: 0.28, hazeBot: 0.48,
      }), 0.05, 12);
      pushL(mountainLayer(W, 114, 12, {
        base: 26, amp: 66, freq: 5, sharp: false, subRidge: true,
        color: '#4d9d8b', shadow: '#388277', shadowDeep: '#286375', light: '#74b79a', rim: '#bddf93',
        treeline: '#387e4c', treeFrac: 0.52,
        waterfalls: 2, wfCol: '#d4f2ff', wfList: out.waterfalls, wfFactor: 0.14,
        fog: th.fog, fogA: 0.18, hazeBot: 0.34,
      }), 0.14, 8);
      pushL(organicScenicLayer(W, 88, 13, {
        color: '#348644', groundColor: '#2c743c', trunk: '#5a3e28',
        leafCols: ['#1e5832', '#2c763e', '#449e4c', '#6ec45e', '#a4e478'],
        leafCols2: ['#225c3c', '#32804c', '#4ea858', '#7cd06c', '#b0ec84'],
        kinds: ['gnarled', 'gnarled', 'spruce', 'bush'],
        minH: 34, maxH: 64, gapMin: 20, gapMax: 48, ground: 12,
        flowers: ['#ffd84a', '#ff7aa8', '#ffffff'],
        rimK: 0.16, rimTint: '#fff6c8', fog: th.fog, fogA: 0.08, hazeBot: 0.14,
      }), 0.30, 5);
      pushL(organicScenicLayer(W, 56, 14, {
        color: '#226234', groundColor: '#1c522c', trunk: '#422c1c',
        leafCols: ['#143e24', '#1f5a30', '#327c3c', '#54a64c', '#82ce64'],
        kinds: ['bush', 'ferns', 'gnarled', 'bush'],
        minH: 18, maxH: 36, gapMin: 16, gapMax: 38, ground: 10,
        flowers: ['#ffd84a', '#ffffff', '#ff88b0'],
        rimK: 0.12, rimTint: '#e8ffb0',
      }), 0.48, 2);
      break;

    case 'forest':
      pushL(mountainLayer(W, 146, 21, {
        base: 38, amp: 84, freq: 5, sharp: false, subRidge: true,
        color: '#2c5c5c', shadow: '#20484c', shadowDeep: '#16363c', light: '#3e7670', rim: '#589488',
        treeline: '#1e4a44', treeFrac: 0.60,
        fog: th.fog, fogA: 0.34, hazeBot: 0.52,
      }), 0.05, 10);
      pushL(organicScenicLayer(W, 134, 22, {
        color: '#204e42', groundColor: '#1a4038', trunk: '#263830',
        leafCols: ['#143630', '#1e4a3e', '#2c6650', '#408462', '#5ca274'],
        kinds: ['spruce', 'gnarled', 'spruce', 'ancient'],
        minH: 58, maxH: 106, gapMin: 16, gapMax: 34, ground: 12,
        vines: true, rimK: 0.12, rimTint: '#a8e8c8', fog: th.fog, fogA: 0.24, hazeBot: 0.34,
      }), 0.15, 7);
      pushL(organicScenicLayer(W, 148, 23, {
        color: '#15382e', groundColor: '#122e26', trunk: '#2a241e',
        leafCols: ['#0d241e', '#16382e', '#22523e', '#34724e', '#509462'],
        kinds: ['ancient', 'spruce', 'gnarled', 'bush'],
        minH: 72, maxH: 128, gapMin: 28, gapMax: 62, ground: 12,
        vines: true, rimK: 0.14, rimTint: '#b8f4c8', fog: th.fog, fogA: 0.10, hazeBot: 0.16,
      }), 0.30, 4);
      pushL(organicScenicLayer(W, 74, 24, {
        color: '#0e241e', groundColor: '#0c1e18', trunk: '#1c1814',
        leafCols: ['#081814', '#102820', '#1a3e2e', '#2a5a40'],
        kinds: ['ferns', 'bush', 'gnarled', 'ferns'],
        minH: 22, maxH: 48, gapMin: 18, gapMax: 44, ground: 10,
        rimK: 0.08, rimTint: '#90e0a8',
      }), 0.48, 2);
      break;

    case 'hollow':
      out.stars = true;
      pushL(mountainLayer(W, 148, 101, {
        base: 34, amp: 88, freq: 4, sharp: false, subRidge: true,
        color: '#22443c', shadow: '#183430', shadowDeep: '#102424', light: '#34604e', rim: '#5e8c66',
        treeline: '#183a32', treeFrac: 0.56,
        waterfalls: 2, wfCol: '#b8ecd8', wfList: out.waterfalls, wfFactor: 0.14,
        fog: th.fog, fogA: 0.34, hazeBot: 0.48,
      }), 0.05, 10);
      pushL(organicScenicLayer(W, 138, 102, {
        color: '#1d4c38', groundColor: '#183e2e', trunk: '#34281e',
        leafCols: ['#102e24', '#1b4634', '#2a6646', '#448c58', '#78ba68'],
        kinds: ['ancient', 'gnarled', 'ancient', 'spruce'],
        minH: 66, maxH: 118, gapMin: 26, gapMax: 52, ground: 12,
        vines: true, sporeCol: '#ffd868',
        rimK: 0.15, rimTint: '#ffe498', fog: th.fog, fogA: 0.22, hazeBot: 0.30,
      }), 0.15, 7);
      pushL(organicScenicLayer(W, 126, 103, {
        color: '#183d2c', groundColor: '#163424', trunk: '#3e2c1c',
        leafCols: ['#0e261c', '#183e2c', '#28603c', '#46884e', '#82c864'],
        stoneCols: ['#3c443a', '#586254', '#788472', '#a4b29a'],
        kinds: ['shrine', 'ancient', 'gnarled', 'shrine', 'bush'],
        minH: 48, maxH: 96, gapMin: 34, gapMax: 68, ground: 12,
        moss: true, vines: true, sporeCol: '#ffbe48',
        rimK: 0.16, rimTint: '#ffd888', fog: th.fog, fogA: 0.10, hazeBot: 0.16,
      }), 0.30, 4);
      pushL(organicScenicLayer(W, 68, 104, {
        color: '#102a1e', groundColor: '#0e2218', trunk: '#2a1c12',
        leafCols: ['#081a12', '#122e20', '#1e4a30', '#367244', '#66aa58'],
        kinds: ['ferns', 'bush', 'gnarled', 'ferns'],
        minH: 20, maxH: 46, gapMin: 18, gapMax: 42, ground: 10,
        flowers: ['#ffd868', '#98f088', '#ffb84a'],
        vines: true, sporeCol: '#ffe078', rimK: 0.10, rimTint: '#ffe898',
      }), 0.48, 2);
      break;

    case 'cave':
      pushL(cavernLayer(W, 216, 31, {
        color: '#221c38',
        rockCols: ['#161226', '#221c38', '#30284e', '#423866'],
        ceilBase: 14, ceilAmp: 34, floorBase: 14, floorAmp: 34,
        pillars: 3, stals: 24,
        glow: ['#5af0ff', '#c08aff', '#4498c8'], glowCount: 38,
        fog: th.fog, fogA: 0.34,
      }), 0.08, 0, 'center');
      pushL(cavernLayer(W, 216, 32, {
        color: '#181328',
        rockCols: ['#100c1c', '#181328', '#261f3e', '#382e58'],
        ceilBase: 12, ceilAmp: 38, floorBase: 14, floorAmp: 40,
        pillars: 2, stals: 30, crystals: 6,
        crystalRamps: [['#2a6a84', '#48b8d8', '#8cf6ff', '#e4ffff'], ['#4e348c', '#8258cc', '#c090ff', '#f0dcff']],
        glow: ['#5af0ff', '#c08aff'], glowCount: 24,
        fog: th.fog, fogA: 0.16,
      }), 0.22, 0, 'center');
      pushL(cavernLayer(W, 216, 33, {
        color: '#100c1a',
        rockCols: ['#090710', '#100c1a', '#1a142c', '#282040'],
        ceilBase: 8, ceilAmp: 26, floorBase: 10, floorAmp: 28,
        pillars: 0, stals: 22,
      }), 0.42, 0, 'center');
      break;

    case 'crystal':
      out.stars = true;
      out.aurora = true;
      pushL(cavernLayer(W, 216, 111, {
        color: '#2a1e52',
        rockCols: ['#1a1236', '#2a1e52', '#3c2c70', '#544092'],
        ceilBase: 12, ceilAmp: 30, floorBase: 14, floorAmp: 32,
        pillars: 3, stals: 16, crystals: 12,
        crystalRamps: [
          ['#3a2878', '#7454c4', '#b894ff', '#f0e2ff'],
          ['#1e6a80', '#3eb8c8', '#7af4ee', '#e4ffff'],
        ],
        vein: '#5ef2e8', veinHi: '#e4c8ff',
        glow: ['#64f0e8', '#d4a4ff', '#ffffff'], glowCount: 44,
        fog: th.fog, fogA: 0.36,
      }), 0.06, 0, 'center');
      pushL(cavernLayer(W, 216, 112, {
        color: '#201642',
        rockCols: ['#140e2c', '#201642', '#322460', '#483682'],
        ceilBase: 14, ceilAmp: 36, floorBase: 16, floorAmp: 38,
        pillars: 2, stals: 18, crystals: 16,
        crystalRamps: [
          ['#482c92', '#8a5ee2', '#cc9eff', '#ffffff'],
          ['#227c92', '#48d2d8', '#90fff4', '#ffffff'],
          ['#663494', '#b064d8', '#f0a8ff', '#ffffff'],
        ],
        vein: '#70f6ee', veinHi: '#ffffff',
        glow: ['#70f6ee', '#e0b4ff'], glowCount: 32,
        fog: th.fog, fogA: 0.18,
      }), 0.18, 0, 'center');
      pushL(cavernLayer(W, 216, 113, {
        color: '#160e30',
        rockCols: ['#0d081e', '#160e30', '#241a4a', '#362868'],
        ceilBase: 10, ceilAmp: 28, floorBase: 10, floorAmp: 30,
        pillars: 0, stals: 14, crystals: 10,
        crystalRamps: [
          ['#382074', '#7248c8', '#b88aff', '#f2e4ff'],
          ['#1a6278', '#38b4c4', '#76f2ea', '#e4ffff'],
        ],
      }), 0.36, 0, 'center');
      // Prismatic shimmer waterfall accents
      out.waterfalls.push({ x: 112, y: 36, h: 120, col: '#90fff4', f: 0.18 });
      out.waterfalls.push({ x: 356, y: 42, h: 112, col: '#d8b4ff', f: 0.18 });
      break;

    case 'magma':
      pushL(cavernLayer(W, 216, 41, {
        color: '#341214',
        rockCols: ['#200a0c', '#341214', '#4a1c1c', '#642824'],
        ceilBase: 14, ceilAmp: 32, floorBase: 16, floorAmp: 36,
        pillars: 3, stals: 22,
        vein: '#ff6e1a', veinHi: '#ffe478',
        glow: ['#ff7a1a', '#ffd25a', '#ff4412'], glowCount: 44,
        fog: th.fog, fogA: 0.32,
      }), 0.07, 0, 'center');
      pushL(cavernLayer(W, 216, 42, {
        color: '#240b0e',
        rockCols: ['#160608', '#240b0e', '#381416', '#501e1c'],
        ceilBase: 12, ceilAmp: 38, floorBase: 14, floorAmp: 40,
        pillars: 2, stals: 28,
        vein: '#ff7a1a', veinHi: '#fff098',
        glow: ['#ff8a2a', '#ffe078'], glowCount: 28,
        fog: th.fog, fogA: 0.14,
      }), 0.22, 0, 'center');
      pushL(cavernLayer(W, 216, 43, {
        color: '#160608',
        rockCols: ['#0c0304', '#160608', '#260c0e', '#3a1414'],
        ceilBase: 8, ceilAmp: 24, floorBase: 10, floorAmp: 26,
        pillars: 0, stals: 20,
        vein: '#d84412', veinHi: '#ff9a2a',
      }), 0.42, 0, 'center');
      break;

    case 'ruins':
      pushL(mountainLayer(W, 152, 51, {
        base: 38, amp: 92, freq: 4, sharp: false, subRidge: true,
        color: '#c2748c', shadow: '#a45c76', shadowDeep: '#884862', light: '#dc929e', rim: '#f8beaa',
        waterfalls: 2, wfCol: '#ffe8d4', wfList: out.waterfalls, wfFactor: 0.14,
        fog: th.fog, fogA: 0.32, hazeBot: 0.48,
      }), 0.05, 12);
      pushL(organicScenicLayer(W, 122, 52, {
        color: '#b07862', groundColor: '#986652',
        stoneCols: ['#7c5446', '#a4705a', '#c89274', '#e8ba92'],
        leafCols: ['#426a36', '#5c8c42', '#82b452', '#aed66c'],
        kinds: ['arch', 'pillar', 'arch', 'pillar'],
        minH: 48, maxH: 92, gapMin: 34, gapMax: 66, ground: 12,
        moss: true, rimK: 0.16, rimTint: '#ffe8b8', fog: th.fog, fogA: 0.22, hazeBot: 0.30,
      }), 0.15, 8);
      pushL(organicScenicLayer(W, 96, 53, {
        color: '#966448', groundColor: '#66643a', trunk: '#5c422c',
        stoneCols: ['#684836', '#8e6448', '#b88a64', '#deba88'],
        leafCols: ['#365c2c', '#528036', '#76aa46', '#a6d660'],
        kinds: ['arch', 'gnarled', 'shrine', 'pillar'],
        minH: 36, maxH: 74, gapMin: 30, gapMax: 62, ground: 12,
        moss: true, vines: true, rimK: 0.15, rimTint: '#fff0c0', fog: th.fog, fogA: 0.08, hazeBot: 0.16,
      }), 0.30, 5);
      pushL(organicScenicLayer(W, 60, 54, {
        color: '#4e6830', groundColor: '#3c5426', trunk: '#4a3220',
        leafCols: ['#263e1c', '#3c5e28', '#5c8a38', '#88bc4c', '#b8e06c'],
        kinds: ['bush', 'ferns', 'gnarled', 'bush'],
        minH: 18, maxH: 40, gapMin: 18, gapMax: 44, ground: 10,
        flowers: ['#ffd84a', '#ff90b0', '#ffffff'],
        rimK: 0.12, rimTint: '#ffeeb8',
      }), 0.48, 2);
      break;

    case 'ice':
      out.aurora = true;
      pushL(mountainLayer(W, 168, 61, {
        base: 54, amp: 102, freq: 4, sharp: true, pow: 1.3, subRidge: true,
        color: '#88acd8', shadow: '#6c92c4', shadowDeep: '#5278ae', light: '#aecdf0', rim: '#dceeff',
        snow: '#f8fcff', snowShadow: '#c6ddf6', snowDeep: '#98bce4', snowLine: 0.32,
        fog: th.fog, fogA: 0.28, hazeBot: 0.46,
      }), 0.05, 12);
      pushL(mountainLayer(W, 110, 62, {
        base: 28, amp: 60, freq: 5, sharp: true, subRidge: true,
        color: '#b4d2ee', shadow: '#8cb4dc', shadowDeep: '#6c96c6', light: '#d8ecfc', rim: '#ffffff',
        snow: '#ffffff', snowShadow: '#c8e0f8', snowDeep: '#9ec0e6', snowLine: 0.24,
        fog: th.fog, fogA: 0.18, hazeBot: 0.34,
      }), 0.15, 8);
      pushL(organicScenicLayer(W, 92, 63, {
        color: '#345a7c', groundColor: '#c4ddf4', trunk: '#423846',
        leafCols: ['#1e3c5a', '#2c5474', '#407092', '#5c8eae'],
        snow: true,
        kinds: ['spruce', 'spruce', 'spruce', 'crag'],
        minH: 34, maxH: 70, gapMin: 16, gapMax: 36, ground: 10,
        rimK: 0.16, rimTint: '#ffffff', fog: th.fog, fogA: 0.12, hazeBot: 0.20,
      }), 0.30, 5);
      pushL(organicScenicLayer(W, 66, 64, {
        color: '#22405e', groundColor: '#a6c6e4', trunk: '#342c38',
        leafCols: ['#142a42', '#203e5c', '#325a7c', '#4c7898'],
        snow: true,
        kinds: ['spruce', 'bush', 'spruce'],
        minH: 22, maxH: 48, gapMin: 20, gapMax: 48, ground: 10,
        rimK: 0.14, rimTint: '#eef8ff',
      }), 0.48, 2);
      break;

    case 'sawmill':
      pushL(mountainLayer(W, 162, 81, {
        base: 46, amp: 102, freq: 4, sharp: true, pow: 1.2, subRidge: true,
        color: '#b45e78', shadow: '#964864', shadowDeep: '#783650', light: '#d07c8e', rim: '#f4b0a8',
        snow: '#ffe4dc', snowShadow: '#e4b2b4', snowDeep: '#c48a94', snowLine: 0.48,
        fog: th.fog, fogA: 0.30, hazeBot: 0.48,
      }), 0.05, 12);
      pushL(organicScenicLayer(W, 124, 82, {
        color: '#884238', groundColor: '#6c342e', trunk: '#4c261c',
        leafCols: ['#5c2424', '#86362c', '#b45232', '#dc7e3a', '#f4b44c'],
        leafCols2: ['#4e222a', '#742e32', '#a24438', '#ce663c', '#ee9c4a'],
        kinds: ['spruce', 'gnarled', 'spruce', 'gnarled'],
        minH: 44, maxH: 92, gapMin: 14, gapMax: 30, ground: 12,
        rimK: 0.14, rimTint: '#ffd898', fog: th.fog, fogA: 0.22, hazeBot: 0.32,
      }), 0.15, 8);
      pushL(organicScenicLayer(W, 114, 83, {
        color: '#5a2824', groundColor: '#48221e', trunk: '#683c24',
        leafCols: ['#3c181a', '#5c2620', '#8c3c24', '#c4622a', '#eb9c38'],
        leafCols2: ['#282c24', '#3c4630', '#58663a', '#828c46'],
        stoneCols: ['#4e3c38', '#6e5850', '#92786c', '#b89e8c'],
        roofCols: ['#3e2226', '#5a3034', '#7a4242', '#9c5a52'],
        window: '#ffd468',
        kinds: ['spruce', 'mill', 'gnarled', 'spruce', 'gnarled'],
        minH: 52, maxH: 98, gapMin: 28, gapMax: 56, ground: 12,
        rimK: 0.15, rimTint: '#ffe0a0', fog: th.fog, fogA: 0.08, hazeBot: 0.16,
      }), 0.30, 5);
      pushL(organicScenicLayer(W, 64, 84, {
        color: '#3a1a18', groundColor: '#2e1414', trunk: '#422216',
        leafCols: ['#240e10', '#3c1816', '#66281c', '#9a4624', '#cc7630'],
        kinds: ['bush', 'ferns', 'gnarled', 'bush'],
        minH: 18, maxH: 42, gapMin: 18, gapMax: 44, ground: 10,
        rimK: 0.10, rimTint: '#ffd080',
      }), 0.48, 2);
      break;

    case 'clouds':
      out.rainbow = true;
      pushL(cloudBankLayer(W, 152, 91, {
        color: '#f6ecff', mid: '#eadcf8', light: '#ffffff', dark: '#d6c8ee',
        freq: 4, topFrac: 0.16, ampFrac: 0.48, fog: th.fog, fogA: 0.15,
      }), 0.05, 28);
      pushL(floatingIslandLayer(W, 156, 92, {
        rockCols: ['#7c6ea8', '#a092ca', '#c8bce8'],
        grassCols: ['#589e76', '#84cc94', '#ccf6be'],
        water: '#eaf6ff', wfList: out.waterfalls,
        fog: th.fog, fogA: 0.16,
      }), 0.14, -28, 'bottom', true);
      pushL(cloudBankLayer(W, 118, 93, {
        color: '#fbf8ff', mid: '#eef0fc', light: '#ffffff', dark: '#dce4f8',
        freq: 5, topFrac: 0.18, ampFrac: 0.46,
      }), 0.28, 20);
      pushL(cloudBankLayer(W, 88, 94, {
        color: '#ffffff', mid: '#f4f6ff', light: '#ffffff', dark: '#e4ecfc',
        freq: 6, topFrac: 0.22, ampFrac: 0.48,
      }), 0.46, 26);
      break;

    case 'storm':
      out.stars = true;
      pushL(mountainLayer(W, 158, 71, {
        base: 40, amp: 104, freq: 5, sharp: true, pow: 1.35, subRidge: true,
        color: '#2a3252', shadow: '#1e243e', shadowDeep: '#14182e', light: '#3c466e', rim: '#5e6c98',
        fog: th.fog, fogA: 0.34, hazeBot: 0.48,
      }), 0.05, 12);
      pushL(organicScenicLayer(W, 138, 72, {
        color: '#1e243e', groundColor: '#181d34',
        stoneCols: ['#121628', '#1e243e', '#2e3658', '#46507a'],
        roofCols: ['#0e1222', '#1a2036', '#283050'],
        window: '#ffd84a',
        kinds: ['tower', 'crag', 'tower', 'arch'],
        minH: 54, maxH: 112, gapMin: 30, gapMax: 64, ground: 12,
        rimK: 0.16, rimTint: '#8ea4d8', fog: th.fog, fogA: 0.20, hazeBot: 0.28,
      }), 0.16, 8);
      pushL(organicScenicLayer(W, 108, 73, {
        color: '#14192c', groundColor: '#101424', trunk: '#1a1e30',
        stoneCols: ['#0c0f1c', '#161b30', '#242c48', '#384266'],
        leafCols: ['#0c101e', '#161c30', '#222a44', '#323c5c'],
        window: '#ffbe3a',
        kinds: ['crag', 'tower', 'spruce', 'crag'],
        minH: 40, maxH: 82, gapMin: 26, gapMax: 56, ground: 12,
        rimK: 0.14, rimTint: '#94aee4', fog: th.fog, fogA: 0.08, hazeBot: 0.14,
      }), 0.32, 5);
      pushL(organicScenicLayer(W, 60, 74, {
        color: '#0d101e', groundColor: '#0a0d18',
        stoneCols: ['#080a14', '#101424', '#1a2036', '#2a3250'],
        kinds: ['crag', 'bush', 'crag'],
        minH: 18, maxH: 42, gapMin: 20, gapMax: 46, ground: 10,
        rimK: 0.10, rimTint: '#8298cc',
      }), 0.48, 2);
      break;

    case 'summit':
    default:
      out.stars = true;
      out.aurora = true;
      pushL(mountainLayer(W, 168, 75, {
        base: 44, amp: 112, freq: 5, sharp: true, pow: 1.4, subRidge: true,
        color: '#2c3258', shadow: '#1e2240', shadowDeep: '#141830', light: '#424a78', rim: '#7888b8',
        snow: '#dce8ff', snowShadow: '#8ea2cc', snowDeep: '#5c6e98', snowLine: 0.38,
        fog: th.fog, fogA: 0.30, hazeBot: 0.44,
      }), 0.05, 10);
      pushL(organicScenicLayer(W, 142, 76, {
        color: '#1e2442', groundColor: '#161a32',
        stoneCols: ['#12162c', '#1e2442', '#323a62', '#525c8c'],
        roofCols: ['#101428', '#1c223e', '#2e365c'],
        window: '#ffd84a', snow: true,
        kinds: ['tower', 'crag', 'tower', 'tower'],
        minH: 58, maxH: 118, gapMin: 32, gapMax: 68, ground: 12,
        rimK: 0.18, rimTint: '#c8dcff', fog: th.fog, fogA: 0.18, hazeBot: 0.26,
      }), 0.16, 7);
      pushL(organicScenicLayer(W, 108, 77, {
        color: '#161a32', groundColor: '#101426',
        stoneCols: ['#0c0f20', '#161b34', '#262e52', '#424e7c'],
        leafCols: ['#141a30', '#1e2846', '#2e3c62', '#465884'],
        window: '#ffc44a', snow: true,
        kinds: ['crag', 'spruce', 'arch', 'crag'],
        minH: 38, maxH: 82, gapMin: 24, gapMax: 54, ground: 12,
        rimK: 0.16, rimTint: '#dceeff', fog: th.fog, fogA: 0.08, hazeBot: 0.14,
      }), 0.32, 4);
      pushL(organicScenicLayer(W, 60, 78, {
        color: '#0e1124', groundColor: '#0a0d1c',
        stoneCols: ['#080a16', '#101428', '#1c223e', '#323c62'],
        kinds: ['crag', 'crag', 'bush'],
        minH: 18, maxH: 44, gapMin: 20, gapMax: 44, ground: 10,
        rimK: 0.14, rimTint: '#b8d0f8',
      }), 0.48, 2);
      break;
  }

  return out;
}

// ---------------------------------------------------------------------
//  Painterly, Non-Geometric Story / Credits Mountain Canvas (cached)
// ---------------------------------------------------------------------
const _storyMtnCache = {};
function buildStoryMountain(w, h, dark = 0) {
  const W = Math.max(32, w | 0), H = Math.max(32, h | 0);
  const dQ = Math.round(clamp(dark, 0, 1) * 20);
  const key = `${W}x${H}_${dQ}`;
  if (_storyMtnCache[key]) return _storyMtnCache[key];

  const d = dQ / 20;
  const B = PixBuf(W, H);
  const rng = mulberry32(4242);
  const nMain = periodicNoise(rng, 8);
  const nFine = periodicNoise(rng, 22);
  const nSub = periodicNoise(rng, 12);

  // Color ramps smoothly tinted between bright sunlit alpine day and moody storm night
  const rockRamp = makeRamp([
    mixColor('#3e4a84', '#0d1022', d),
    mixColor('#5a68a8', '#171c36', d),
    mixColor('#7888cc', '#252c4e', d),
    mixColor('#9aaae6', '#38426c', d),
    mixColor('#c2d2fa', '#566496', d),
  ]);
  const snowRamp = makeRamp([
    mixColor('#8eaad8', '#2a3254', d),
    mixColor('#bcd4f4', '#404a72', d),
    mixColor('#e8f2ff', '#62709c', d),
    mixColor('#ffffff', '#8ca0cc', d),
  ]);
  const pineRamp = makeRamp([
    mixColor('#1f4e3c', '#0b1620', d),
    mixColor('#2f6e4a', '#142430', d),
    mixColor('#489058', '#1e3644', d),
  ]);

  // Sculpt asymmetric towering Mount Mossmore profile + rugged shoulders
  const hts = new Int16Array(W);
  for (let x = 0; x < W; x++) {
    const u = x / (W - 1);
    const distC = Math.abs(u - 0.5) * 2; // 0 at peak, 1 at edges
    if (distC > 0.94) { hts[x] = 0; continue; }
    // Primary summit peak + two organic rugged shoulders
    const mainPeak = Math.pow(Math.max(0, 1 - distC * 1.06), 1.42);
    const leftShoulder = Math.pow(Math.max(0, 1 - Math.abs(u - 0.30) * 3.4), 1.6) * 0.46;
    const rightShoulder = Math.pow(Math.max(0, 1 - Math.abs(u - 0.72) * 3.2), 1.6) * 0.50;
    const env = Math.max(mainPeak, leftShoulder, rightShoulder);
    const ridgeNoise = (1 - Math.abs(nMain(u * 8) * 2 - 1)) * 0.12 + (nFine(u * 22) - 0.5) * 0.06;
    const rawH = (env + ridgeNoise * env) * (H * 0.88);
    hts[x] = clamp(Math.floor(rawH), 0, H - 4);
  }

  const slope = new Float32Array(W);
  for (let x = 0; x < W; x++) {
    const hL = hts[Math.max(0, x - 4)];
    const hR = hts[Math.min(W - 1, x + 4)];
    slope[x] = clamp((hR - hL) / 14, -1, 1);
  }

  const snowLine = H * 0.48;
  const pineLine = H * 0.26;
  const gGrid = makeNoiseGrid32(421);
  const sGrid = makeNoiseGrid32(433);
  const buf = B.buf;
  const spineOff = new Float32Array(H);
  for (let y = 0; y < H; y++) spineOff[y] = (nSub((y / H) * 4) - 0.5) * 0.08;

  for (let x = 0; x < W; x++) {
    const mh = hts[x];
    if (mh <= 1) continue;
    const top = H - mh;
    const sl = slope[x];
    const u = x / W;
    const sWave = Math.sin(u * 14) * 1.4;
    const gSlope = sl >= 0 ? -0.025 : 0.025;
    const u26 = u * 26, u18 = u * 18;
    const snowBias = sl > 0 ? 10 : -8;

    for (let y = top; y < H; y++) {
      const dy = y - top;
      const alt = H - y;
      const gully = sampleGrid32(gGrid, u26 + dy * gSlope, y * 0.06);
      const strata = sampleGrid32(sGrid, u18, y * 0.16 + sWave);
      const ridgeSplit = (0.50 - u + spineOff[y]) * 1.6;
      const lit = 0.54 + clamp(sl * 0.30 + ridgeSplit * 0.22, -0.45, 0.45) + (gully - 0.5) * 0.36 + (strata - 0.5) * 0.22 + (dy < 3 && sl > -0.2 ? 0.22 : 0);

      let col = pickRamp(rockRamp, lit, x, y);

      const snowEdge = snowLine - (gully - 0.42) * 34 - snowBias;
      if (alt > snowEdge && (dy < 5 || strata > 0.30 || gully > 0.50)) {
        const sLit = 0.56 + clamp(sl * 0.34 + ridgeSplit * 0.24, -0.45, 0.45) + (gully - 0.5) * 0.25 + (dy < 2 ? 0.25 : 0);
        col = pickRamp(snowRamp, sLit, x, y);
      } else if (alt < pineLine + (gully - 0.5) * 16) {
        const pCov = (pineLine - alt + 12) / 22 + (gully - 0.45) * 0.55;
        if (pCov > BAYER4[((y & 3) << 2) | (x & 3)]) {
          col = pickRamp(pineRamp, 0.48 + sl * 0.25 + (strata - 0.5) * 0.35, x, y);
        }
      }

      buf[y * W + x] = col;
    }
  }

  // Subtle misty horizon fade at the mountain base
  B.atmHaze(mixColor('#a8d8f8', '#222848', d), 0.72, 0.36);

  const cv = B.done();
  if (Object.keys(_storyMtnCache).length < 40) _storyMtnCache[key] = cv;
  return cv;
}
