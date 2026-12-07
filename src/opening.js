// =====================================================================
//  OPENING — "tap to start" over the night summit, then a short cinematic:
//  the Dawn Gem glows, Stormbeak steals it, the camera drops down the
//  painterly 3-screen-tall Mount Mossmore to Mossy and the starting squad,
//  and the logo slams in. Any tap/key skips cleanly to TitleScreen.
// =====================================================================
const OP_H = VH * 3;                // the scene is three screens tall
const OP_PEAK = { x: 0, y: 64 };
const OP_END = 8.8;

// Pre-bake a 1xVH multi-stop sky strip canvas (zero per-frame gradient allocs)
function opBuildSkyStrip(stops) {
  const B = PixBuf(1, VH);
  const us = stops.map(([f, hex]) => [f, toU32(hex)]);
  for (let y = 0; y < VH; y++) {
    const t = y / (VH - 1);
    let idx = 0;
    while (idx < us.length - 2 && t > us[idx + 1][0]) idx++;
    const a = us[idx], b = us[idx + 1];
    const span = Math.max(0.0001, b[0] - a[0]);
    B.buf[y] = mixU32(a[1], b[1], clamp((t - a[0]) / span, 0, 1));
  }
  return B.done();
}

// Painterly non-geometric alpine spruce / pine with drooping ruffled boughs
function opPaintPine(B, cx, baseY, h, rng, trunkRamp, leafRamp, snowRamp) {
  const W = B.w, H = B.h, buf = B.buf;
  const lean = (rng() - 0.5) * 3.5;
  const trunkW = Math.max(1, Math.floor(h * 0.08));
  const trunkH = Math.max(3, Math.floor(h * 0.34));

  for (let j = 0; j < trunkH; j++) {
    const py = baseY - j;
    if (py < 0 || py >= H) continue;
    const tx = Math.round(cx + lean * (j / Math.max(1, h)));
    for (let dx = -(trunkW >> 1); dx <= (trunkW >> 1); dx++) {
      const px = tx + dx;
      if (px >= 0 && px < W) buf[py * W + px] = trunkRamp[dx <= 0 ? trunkRamp.length - 1 : 0];
    }
  }

  const tiers = Math.max(3, Math.floor(h / 5.5));
  for (let t = 0; t < tiers; t++) {
    const frac = t / tiers;
    const ty = baseY - Math.floor(h * (0.16 + frac * 0.80));
    const tx = Math.round(cx + lean * (0.16 + frac * 0.80));
    const maxW = Math.max(2, Math.floor(h * 0.30 * (1 - frac * 0.74) * (0.85 + rng() * 0.3)));
    const boughH = Math.max(3, Math.floor((h / tiers) * 1.45));
    const tSeed = Math.imul(71 + t * 13 + ((cx * 3) | 0), 1442695041) | 0;
    const doSnow = snowRamp && (frac > 0.25 || rng() < 0.65);

    for (let dy = 0; dy < boughH; dy++) {
      const df = dy / boughH;
      const spread = Math.max(1, Math.floor(maxW * (0.32 + df * 0.78)));
      const invSpread = 1 / spread;
      const droopDen = 1 / Math.max(3, spread * 2.8);
      for (let dx = -spread; dx <= spread; dx++) {
        const px = tx + dx;
        if (px < 0 || px >= W) continue;
        const ruff = fastHash(px, ty + dy, tSeed);
        if (Math.abs(dx) > spread - 2 && ruff < 0.40) continue;
        const py = ty + dy + ((dx * dx * droopDen) | 0);
        if (py < 0 || py >= H) continue;
        const lit = 0.58 - dx * invSpread * 0.32 - df * 0.32 + (ruff - 0.5) * 0.26;
        buf[py * W + px] = pickRamp(leafRamp, lit, px, py);
        if (doSnow && dy < Math.max(1, Math.floor(boughH * 0.42)) && ruff > 0.32 && py > 0) {
          const sLit = 0.66 - dx * invSpread * 0.26 - dy * 0.14;
          buf[(py - 1) * W + px] = pickRamp(snowRamp, sLit, px, py - 1);
        }
      }
    }
  }
  // Tapered organic spire crown
  const topX = Math.round(cx + lean);
  for (let i = 0; i < 3; i++) {
    const py = baseY - h - i;
    if (topX >= 0 && topX < W && py >= 0 && py < H) {
      buf[py * W + topX] = snowRamp ? snowRamp[snowRamp.length - 1] : leafRamp[leafRamp.length - 1];
    }
  }
}

// Painterly ruffled foliage puff (bounds-checked for arbitrary canvas width VW)
function opPaintLeafPuff(B, cx, cy, rx, ry, ramp, seed, lightBias) {
  const W = B.w, H = B.h, buf = B.buf;
  const x0 = Math.max(0, Math.floor(cx - rx - 2)), x1 = Math.min(W - 1, Math.ceil(cx + rx + 2));
  const y0 = Math.max(0, Math.floor(cy - ry - 2)), y1 = Math.min(H - 1, Math.ceil(cy + ry + 2));
  const invRx = 1 / Math.max(1, rx), invRy = 1 / Math.max(1, ry);
  const s1 = Math.imul(seed, 1442695041) | 0;
  const s2 = Math.imul(seed + 11, 1442695041) | 0;
  for (let y = y0; y <= y1; y++) {
    const ny = (y - cy) * invRy;
    const ny2 = ny * ny;
    const row = y * W;
    const yHalf = y >> 1;
    for (let x = x0; x <= x1; x++) {
      const nx = (x - cx) * invRx;
      const d2 = nx * nx + ny2;
      if (d2 > 1.28) continue;
      const h1 = fastHash(x >> 1, yHalf, s1);
      if (d2 > 0.58) {
        const ruff = (h1 - 0.5) * 0.48 + (fastHash(x, y, s2) - 0.5) * 0.24;
        if (d2 + ruff > 0.90) continue;
      }
      const lit = 0.56 - nx * 0.28 - ny * 0.34 + lightBias + (h1 - 0.5) * 0.24;
      buf[row + x] = pickRamp(ramp, lit, x, y);
    }
  }
}

// Wind-sculpted gnarled pine / foothill tree with curved boughs & tiered needle clouds
function opPaintGnarledPine(B, cx, baseY, h, rng, trunkRamp, leafRamp, snowRamp) {
  const W = B.w, H = B.h, buf = B.buf;
  const lean = (rng() - 0.5) * 9;
  const curve = (rng() - 0.5) * 4;
  const trunkW = Math.max(2, Math.floor(h * 0.12));
  const trunkH = Math.max(5, Math.floor(h * 0.62));

  for (let j = 0; j < trunkH; j++) {
    const t = j / Math.max(1, trunkH);
    const py = baseY - j;
    if (py < 0 || py >= H) continue;
    const tx = cx + lean * t + Math.sin(t * Math.PI) * curve;
    const flare = t < 0.25 ? Math.pow(1 - t / 0.25, 1.7) * trunkW * 0.7 : 0;
    const hw = Math.max(0.8, (trunkW * (1 - t * 0.5) + flare) * 0.5);
    const x0 = Math.max(0, Math.floor(tx - hw)), x1 = Math.min(W - 1, Math.ceil(tx + hw));
    for (let px = x0; px <= x1; px++) {
      const f = (px - x0) / Math.max(1, x1 - x0);
      buf[py * W + px] = pickRamp(trunkRamp, 0.80 - f * 0.68, px, py);
    }
  }

  const topX = cx + lean, topY = baseY - trunkH;
  const baseR = Math.max(4, Math.floor(h * 0.26));
  const pads = [
    { x: topX + baseR * 0.65, y: topY + 2, rx: baseR * 0.85, ry: baseR * 0.45, bias: -0.22, s: 17 },
    { x: topX - baseR * 0.65, y: topY + 1, rx: baseR * 0.90, ry: baseR * 0.48, bias: 0.04, s: 31 },
    { x: topX, y: topY - baseR * 0.35, rx: baseR * 1.05, ry: baseR * 0.55, bias: 0.14, s: 47 },
    { x: topX - baseR * 0.22, y: topY - baseR * 0.68, rx: baseR * 0.68, ry: baseR * 0.42, bias: 0.26, s: 61 },
  ];
  for (const p of pads) {
    opPaintLeafPuff(B, p.x, p.y, p.rx, p.ry, leafRamp, p.s + ((cx * 5) | 0), p.bias);
    if (snowRamp && p.bias > 0) {
      opPaintLeafPuff(B, p.x - 1, p.y - p.ry * 0.52, p.rx * 0.72, Math.max(1.5, p.ry * 0.32), snowRamp, p.s + 97, 0.20);
    }
  }
}

// Glowing crystal cave pocket carved organically into Mount Mossmore's cliffs
function opPaintCrystalPocket(B, cx, cy, rx, ry, rng, rockRamp, crystalRamp, glowHex) {
  const W = B.w, H = B.h, buf = B.buf;
  const caveDeep = toU32('#0c091e');
  const caveBack = toU32('#181234');
  const glowU = toU32(glowHex);
  const s1 = Math.imul(((cx * 13 + cy * 7) | 0) + 19, 1442695041) | 0;

  // Soft outer light spill on the surrounding cliff rock
  const glowR = Math.round(Math.max(rx, ry) * 2.1);
  for (let dy = -glowR; dy <= glowR; dy++) {
    const py = cy + dy;
    if (py < 0 || py >= H) continue;
    const row = py * W;
    for (let dx = -glowR; dx <= glowR; dx++) {
      const px = cx + dx;
      if (px < 0 || px >= W || !buf[row + px]) continue;
      const d = Math.sqrt(dx * dx + dy * dy);
      if (d < glowR) {
        const fall = 1 - d / glowR;
        buf[row + px] = mixU32(buf[row + px], glowU, fall * fall * 0.34);
      }
    }
  }

  // Organic jagged cavern hollow with overhanging rocky brow & stepped sill
  const x0 = Math.max(1, Math.floor(cx - rx - 3)), x1 = Math.min(W - 2, Math.ceil(cx + rx + 3));
  const y0 = Math.max(1, Math.floor(cy - ry - 3)), y1 = Math.min(H - 2, Math.ceil(cy + ry + 3));
  for (let y = y0; y <= y1; y++) {
    const ny = (y - cy) / ry;
    const row = y * W;
    for (let x = x0; x <= x1; x++) {
      if (!buf[row + x]) continue;
      const nx = (x - cx) / rx;
      // Arched cave opening: flatter rocky floor, jagged vaulted ceiling
      const floorBias = ny > 0 ? ny * 1.25 : ny * 0.92;
      const d2 = nx * nx + floorBias * floorBias;
      const jag = (fastHash(x >> 1, y >> 1, s1) - 0.5) * 0.38;
      if (d2 + jag < 0.78) {
        buf[row + x] = d2 < 0.38 ? caveDeep : caveBack;
      } else if (d2 + jag < 1.08) {
        // Craggy rim around cave mouth (dark brow overhang above, lit rocky sill below)
        const rimLit = ny > 0.35 ? 0.72 : ny < -0.2 ? 0.16 : 0.34 - nx * 0.2;
        buf[row + x] = pickRamp(rockRamp, rimLit, x, y);
      }
    }
  }

  // Faceted glowing crystal spires rising from the cavern floor & ceiling
  const count = 4 + Math.floor(rng() * 3);
  for (let i = 0; i < count; i++) {
    const frac = (i + 0.5) / count;
    const fromCeil = i === count - 1 && rng() < 0.45;
    const sx = Math.round(cx + (frac - 0.5) * rx * 1.35);
    const baseY = fromCeil ? Math.round(cy - ry * 0.52) : Math.round(cy + ry * 0.62);
    const len = Math.max(5, Math.floor(ry * (0.65 + rng() * 0.65)));
    const tilt = (frac - 0.5) * 0.48 + (rng() - 0.5) * 0.25;
    const maxW = 1.4 + rng() * 1.4;
    for (let j = 0; j < len; j++) {
      const jf = j / len;
      const hw = Math.max(0, Math.round(maxW * (jf > 0.7 ? (1 - jf) * 3.3 : 1 - jf * 0.18)));
      const px = Math.round(sx + tilt * j);
      const py = fromCeil ? baseY + j : baseY - j;
      if (py < 0 || py >= H) continue;
      for (let dx = -hw; dx <= hw; dx++) {
        const xx = px + dx;
        if (xx < 0 || xx >= W) continue;
        const f = hw > 0 ? (dx + hw) / (hw * 2) : 0.2;
        const fl = (f < 0.35 ? 0.96 : f < 0.7 ? 0.62 : 0.28) + (jf > 0.72 ? 0.16 : 0);
        buf[py * W + xx] = pickRamp(crystalRamp, fl, xx, py);
      }
    }
    // Prismatic crystal tip gleam
    const tipX = Math.round(sx + tilt * len), tipY = fromCeil ? baseY + len : baseY - len;
    B.blendU(tipX, tipY, 0xffffffff, 0.9);
    B.blendU(tipX - 1, tipY, glowU, 0.5);
    B.blendU(tipX + 1, tipY, glowU, 0.5);
    B.blendU(tipX, tipY - 1, glowU, 0.5);
    B.blendU(tipX, tipY + 1, glowU, 0.5);
  }
}

// Cascading alpine waterfall ribbon tumbling over stepped cliff ledges
function opPaintWaterfall(B, startX, startY, endY, baseW, seed, ledges) {
  const wfDeep = toU32('#56a8dc');
  const wfMid = toU32('#92dcf8');
  const wfHi = toU32('#dff6ff');
  const wfWhite = toU32('#ffffff');
  const segs = [];
  let curX = startX;
  const totalH = Math.max(1, endY - startY);

  for (let y = startY; y < endY; y++) {
    const f = (y - startY) / totalH;
    // Slight organic cliff deflection
    const drift = Math.sin(y * 0.045 + seed) * 0.22 + Math.cos(y * 0.11 + seed * 2) * 0.12;
    curX += drift;
    const isLedge = ledges.some((ly) => Math.abs(y - ly) < 4);
    const w = Math.max(1, Math.round(baseW * (0.8 + f * 0.65) + (isLedge ? 2 : 0)));
    const ix = Math.round(curX);
    if ((y - startY) % 6 === 0) segs.push({ x: ix, y, w });

    for (let dx = -w; dx <= w; dx++) {
      const px = ix + dx;
      const edge = Math.abs(dx) === w;
      const streak = fastHash(px, (y >> 2), seed * 17);
      const u = isLedge && streak > 0.35 ? wfWhite : streak > 0.72 ? wfHi : edge ? wfDeep : wfMid;
      const a = edge ? 0.42 : isLedge ? 0.88 : 0.74;
      B.blendU(px, y, u, a);
    }

    // Frothy mist spray puff where water splashes across rock ledges or plunge pool
    if (isLedge || y > endY - 10) {
      const puffW = w + (y > endY - 10 ? 6 : 4);
      for (let dx = -puffW; dx <= puffW; dx++) {
        const n = fastHash(ix + dx, y, seed * 31);
        if (n > 0.52) {
          const distF = 1 - Math.abs(dx) / (puffW + 1);
          B.blendU(ix + dx, y, n > 0.78 ? wfWhite : wfHi, distF * 0.46);
        }
      }
    }
  }
  return segs;
}

const OpeningScreen = {
  canvas: null,
  skyNight: null,
  skyDawn: null,
  skyStorm: null,
  skyClear: null,
  crystals: [],
  waterfalls: [],
  t: 0,
  state: 'wait',
  rain: [],
  dust: [],
  sparks: [],
  shake: 0,
  flash: 0,

  // The 3-screen-tall Mount Mossmore + sky strips are painted once into pixel buffers
  prepare() {
    if (this.canvas) return;
    OP_PEAK.x = Math.round(VW * 0.56);
    const W = VW, H = OP_H;
    const B = PixBuf(W, H);
    const buf = B.buf;
    const rng = mulberry32(5);

    // Pre-bake multi-stop sky strips (zero per-frame createLinearGradient allocs)
    this.skyNight = opBuildSkyStrip([[0, '#08071e'], [0.45, '#131136'], [0.82, '#221d4e'], [1, '#312964']]);
    this.skyDawn = opBuildSkyStrip([[0, '#2a1f5c'], [0.38, '#663878'], [0.74, '#d66e76'], [1, '#ffa66a']]);
    this.skyStorm = opBuildSkyStrip([[0, '#070914'], [0.48, '#14182e'], [1, '#262d4c']]);
    this.skyClear = opBuildSkyStrip([[0, '#3f9cf5'], [0.55, '#7cc6fc'], [1, '#b8e8ff']]);

    // Noise sources for organic non-geometric ridges, strata & gullies
    const nFarL = periodicNoise(rng, 20), nFarR = periodicNoise(rng, 20);
    const nL1 = periodicNoise(rng, 18), nL2 = periodicNoise(rng, 36);
    const nR1 = periodicNoise(rng, 18), nR2 = periodicNoise(rng, 36);
    const nMid = periodicNoise(rng, 16), nSnow = periodicNoise(rng, 24);
    const gGrid = makeNoiseGrid32(503);
    const sGrid = makeNoiseGrid32(617);
    const cGrid = makeNoiseGrid32(733);

    // -----------------------------------------------------------------
    //  1. Distant flanking alpine peaks & twilight foothill range
    // -----------------------------------------------------------------
    const farRockRamp = makeRamp(['#151936', '#212750', '#313a6e', '#485492', '#6472b2']);
    const farSnowRamp = makeRamp(['#4b5c92', '#7a90c8', '#b4c6ea', '#dce8ff']);
    const farPeakLx = Math.round(W * 0.16), farPeakLy = 166;
    const farPeakRx = Math.round(W * 0.89), farPeakRy = 184;
    const farTop = new Int16Array(W);
    for (let x = 0; x < W; x++) {
      const dl = Math.abs(x - farPeakLx);
      const dr = Math.abs(x - farPeakRx);
      const pL = farPeakLy + Math.pow(dl, 1.06) * 0.92 + (nFarL(x * 0.045) - 0.5) * 24;
      const pR = farPeakRy + Math.pow(dr, 1.05) * 0.88 + (nFarR(x * 0.045 + 3) - 0.5) * 24;
      const saddle = 286 + (nFarL(x * 0.025 + 7) - 0.5) * 34 + (nFarR(x * 0.07) - 0.5) * 12;
      farTop[x] = clamp(Math.floor(Math.min(pL, pR, saddle)), 130, H - 40);
    }
    for (let x = 0; x < W; x++) {
      const topY = farTop[x];
      const sl = clamp((farTop[Math.min(W - 1, x + 4)] - farTop[Math.max(0, x - 4)]) / 12, -1, 1);
      const wx = x * 0.055;
      for (let y = topY; y < H; y++) {
        const dy = y - topY;
        const gully = sampleGrid32(gGrid, wx + dy * (sl >= 0 ? -0.025 : 0.025), y * 0.045);
        const strata = sampleGrid32(sGrid, wx, y * 0.12);
        let lit = 0.46 + sl * 0.34 + (gully - 0.5) * 0.34 + (strata - 0.5) * 0.16;
        if (dy < 2 && sl > -0.1) lit += 0.22;
        let u = pickRamp(farRockRamp, lit, x, y);
        const snowReach = (242 - topY) * 0.72 + (gully - 0.38) * 24;
        if (topY < 236 && dy < snowReach && (dy < 3 || gully > 0.46)) {
          u = pickRamp(farSnowRamp, 0.50 + sl * 0.36 + (gully - 0.5) * 0.24, x, y);
        }
        buf[y * W + x] = u;
      }
    }
    // Atmospheric twilight haze softening the distant range behind Mount Mossmore
    B.atmHaze('#2a305c', 0.30, 0.42);

    // -----------------------------------------------------------------
    //  2. Main Mount Mossmore — ridged alpine cliffs, cornices & strata
    // -----------------------------------------------------------------
    const alpineRamp = makeRamp(['#161938', '#252c5a', '#3c4782', '#5b6ab0', '#8494d8', '#b8c8f4']);
    const mossCliffRamp = makeRamp(['#152532', '#213c46', '#335a58', '#4d8068', '#72ac7a', '#a2d692']);
    const foothillRamp = makeRamp(['#0f2128', '#1a3a38', '#2a5a48', '#407e58', '#64aa6e']);
    const snowRamp = makeRamp(['#52669e', '#88a0d6', '#c6d8f6', '#f6faff']);

    const xlArr = new Float32Array(H);
    const xrArr = new Float32Array(H);
    const ridgeArr = new Float32Array(H);
    const subLArr = new Float32Array(H);
    const subRArr = new Float32Array(H);

    for (let y = OP_PEAK.y; y < H; y++) {
      const d = y - OP_PEAK.y;
      const rIn = Math.min(1, d / 56);
      // Organic rocky shoulder buttresses bulging on mid-upper slopes
      const buttL = Math.exp(-Math.pow((d - 220) / 92, 2)) * 26 + Math.exp(-Math.pow((d - 390) / 110, 2)) * 22;
      const buttR = Math.exp(-Math.pow((d - 185) / 86, 2)) * 24 + Math.exp(-Math.pow((d - 360) / 105, 2)) * 24;
      const cragL = (nL1(d * 0.032) - 0.35) * 28 * rIn + (nL2(d * 0.092) - 0.5) * 9 * rIn;
      const cragR = (nR1(d * 0.030) - 0.35) * 30 * rIn + (nR2(d * 0.088) - 0.5) * 9 * rIn;
      const xl = OP_PEAK.x - 2 - Math.pow(d, 1.035) * 0.45 - buttL - cragL;
      const xr = OP_PEAK.x + 2 + Math.pow(d, 1.045) * 0.49 + buttR + cragR;
      const ridge = OP_PEAK.x + d * 0.075 + Math.sin(d * 0.023) * 11 + (nMid(d * 0.042) - 0.5) * 16 * rIn;
      xlArr[y] = xl;
      xrArr[y] = xr;
      ridgeArr[y] = ridge;
      subLArr[y] = lerp(xl, ridge, 0.46) + Math.sin(d * 0.041 + 0.7) * 7 * rIn;
      subRArr[y] = lerp(ridge, xr, 0.48) + Math.cos(d * 0.037 + 1.3) * 8 * rIn;
    }

    // Precompute per-column wave tables so the main mountain pixel loop stays blazing fast
    const sinStrata = new Float32Array(W);
    const snowXOff = new Float32Array(W);
    for (let x = 0; x < W; x++) {
      sinStrata[x] = Math.sin(x * 0.045) * 1.4;
      snowXOff[x] = (nSnow(x * 0.048) - 0.42) * 34;
    }

    for (let y = OP_PEAK.y; y < H; y++) {
      const d = y - OP_PEAK.y;
      const xl = xlArr[y], xr = xrArr[y];
      const ridge = ridgeArr[y], subL = subLArr[y], subR = subRArr[y];
      const xStart = Math.max(0, Math.floor(xl));
      const xEnd = Math.min(W - 1, Math.ceil(xr));
      const row = y * W;
      const yRowB = (y & 3) << 2;
      const snowBase = 92 + Math.sin(d * 0.05) * 6;
      const yGully = y * 0.042, yStrata = y * 0.145, yCrev = y * 0.115;
      const dSlope = d * 0.018, ySlope = y * 0.032;

      for (let x = xStart; x <= xEnd; x++) {
        const shadowSide = x > ridge;
        const dxRidge = x - ridge;
        // Carved diagonal alpine gullies, horizontal strata ledges & sharp crevices
        const gully = sampleGrid32(gGrid, x * 0.062 + (shadowSide ? dSlope : -dSlope), yGully);
        const strata = sampleGrid32(sGrid, x * 0.078, yStrata + sinStrata[x]);
        const crev = sampleGrid32(cGrid, x * 0.135 + (shadowSide ? -ySlope : ySlope), yCrev);

        // Multi-faceted alpine massif lighting (sunlit left buttresses, deep twilight right face)
        const absR = dxRidge < 0 ? -dxRidge : dxRidge;
        const rf = absR < 22 ? 1 - absR / 22 : 0;
        const rf2 = rf * rf;
        let lit;
        if (!shadowSide) {
          lit = 0.60 + (x < subL ? 0.10 : -0.09) + rf2 * 0.16 + (gully - 0.5) * 0.42 + (strata - 0.5) * 0.24;
        } else {
          lit = 0.28 + (x < subR ? -0.08 : 0.10) - rf2 * 0.14 + (gully - 0.5) * 0.36 + (strata - 0.5) * 0.20;
        }

        // Deep rocky crevices & fault lines
        if (crev < 0.24 && gully < 0.50) lit -= 0.30;
        else if (strata > 0.78 && !shadowSide) lit += 0.15;

        // Crisp rim lighting on windward left flank & deep silhouette occlusion on right
        if (x - xl < 2.6) lit += 0.28;
        else if (xr - x < 2.8) lit -= 0.28;

        // Organic altitude-zone blending (alpine slate -> mossy crags -> twilight pine foothills)
        const bayer = BAYER4[yRowB | (x & 3)];
        const zoneY = y + (gully - 0.5) * 48 + (strata - 0.5) * 16;
        let u;
        if (zoneY < 292) {
          u = pickRamp(alpineRamp, lit, x, y);
        } else if (zoneY < 372) {
          const k = (zoneY - 292) / 80;
          u = pickRamp(k > bayer ? mossCliffRamp : alpineRamp, lit, x, y);
        } else if (zoneY < 468) {
          u = pickRamp(mossCliffRamp, lit, x, y);
        } else if (zoneY < 538) {
          const k = (zoneY - 468) / 70;
          u = pickRamp(k > bayer ? foothillRamp : mossCliffRamp, lit, x, y);
        } else {
          u = pickRamp(foothillRamp, lit, x, y);
        }

        // Sculpted snow cap, snow cornices along ridges & snow-packed ravines
        const snowEdge = snowBase + snowXOff[x] + (gully > 0.52 ? (gully - 0.52) * 125 : 0);
        const onSummitSnow = d < snowEdge && (d < 34 || strata > 0.34 || gully > 0.50);
        // Sculpted overhanging snow cornices curling slightly across the central & left ridges
        const onRidgeCornice = d < 205 && Math.abs(x - (ridge + 2)) < 5.5 - d * 0.018 && gully > 0.34;
        const onLedgeSnow = d >= snowEdge && d < 238 && strata > 0.74 && gully > 0.48 && !shadowSide;
        if (onSummitSnow || onRidgeCornice || onLedgeSnow) {
          let sLit = (shadowSide && !onRidgeCornice ? 0.36 : 0.72) + (gully - 0.5) * 0.28 + (strata - 0.5) * 0.16;
          if (onRidgeCornice && x <= ridge + 2) sLit += 0.22;
          if (x - xl < 3) sLit += 0.20;
          // Cool icy underside shadow along snow cornice lip
          if (onSummitSnow && d > snowEdge - 3.5) sLit -= 0.26;
          u = pickRamp(snowRamp, sLit, x, y);
        }

        buf[row + x] = u;
      }
    }

    // Ancient weathered stone summit dais directly beneath the Dawn Gem
    const daisRamp = makeRamp(['#2c3258', '#4a5488', '#7a86b8', '#c4d2f4']);
    for (let dy = -3; dy <= 5; dy++) {
      const hw = dy < 0 ? 7 + dy : 9 - (dy >> 1);
      for (let dx = -hw; dx <= hw; dx++) {
        const px = OP_PEAK.x + dx, py = OP_PEAK.y + dy;
        if (px < 0 || px >= W || py < 0 || py >= H) continue;
        const lit = dy <= -2 ? 0.92 : 0.62 - (dx / Math.max(1, hw)) * 0.35 - dy * 0.06;
        buf[py * W + px] = pickRamp(daisRamp, lit, px, py);
      }
    }

    // -----------------------------------------------------------------
    //  3. Glowing Crystal Cave Pockets nestled in the cliff faces
    // -----------------------------------------------------------------
    this.crystals = [];
    const amethystRamp = makeRamp(['#3c227a', '#7c52d4', '#c698ff', '#ffffff']);
    const cyanCrystalRamp = makeRamp(['#1a6880', '#44ced8', '#96fff6', '#ffffff']);
    const pocketSpecs = [
      { y: 248, side: -0.34, rx: 12, ry: 7, cyan: true },
      { y: 314, side: 0.30, rx: 15, ry: 9, cyan: false },
      { y: 374, side: -0.44, rx: 14, ry: 8, cyan: false },
      { y: 416, side: 0.22, rx: 12, ry: 7, cyan: true },
    ];
    for (const p of pocketSpecs) {
      const span = xrArr[p.y] - xlArr[p.y];
      const cx = Math.round(ridgeArr[p.y] + p.side * span * 0.45);
      if (cx > xlArr[p.y] + p.rx + 8 && cx < xrArr[p.y] - p.rx - 8) {
        opPaintCrystalPocket(
          B, cx, p.y, p.rx, p.ry, rng,
          alpineRamp,
          p.cyan ? cyanCrystalRamp : amethystRamp,
          p.cyan ? '#5ef2ea' : '#c08aff'
        );
        this.crystals.push({ x: cx, y: p.y, col: p.cyan ? 'cyan' : 'violet', r: Math.max(p.rx, p.ry) * 1.9 });
      }
    }

    // -----------------------------------------------------------------
    //  4. Cascading Alpine Waterfall Ribbons & Ledge Spray
    // -----------------------------------------------------------------
    this.waterfalls = [];
    const wfSpecs = [
      {
        startY: 192, endY: 504, w: 2, seed: 11,
        xAt: (y) => Math.round(lerp(xlArr[y], ridgeArr[y], 0.62)),
        ledges: [248, 326, 412, 476],
      },
      {
        startY: 244, endY: 536, w: 1.5, seed: 23,
        xAt: (y) => Math.round(lerp(ridgeArr[y], xrArr[y], 0.34)),
        ledges: [302, 388, 462],
      },
      {
        startY: 348, endY: 562, w: 2, seed: 37,
        xAt: (y) => Math.round(lerp(xlArr[y], ridgeArr[y], 0.30)),
        ledges: [414, 488],
      },
    ];
    for (const wf of wfSpecs) {
      const sx = wf.xAt(wf.startY);
      if (sx > 12 && sx < W - 12) {
        const segs = opPaintWaterfall(B, sx, wf.startY, wf.endY, wf.w, wf.seed, wf.ledges);
        this.waterfalls.push({ segs, seed: wf.seed });
      }
    }

    // -----------------------------------------------------------------
    //  5. Misty Twilight Foothill Veil + Gnarled Pine Clusters
    // -----------------------------------------------------------------
    const mistU1 = toU32('#32446c');
    const mistU2 = toU32('#4a668a');
    for (let y = 365; y < 565; y++) {
      const band1 = Math.exp(-Math.pow((y - 425) / 28, 2));
      const band2 = Math.exp(-Math.pow((y - 515) / 36, 2));
      const row = y * W;
      for (let x = 0; x < W; x++) {
        if (!buf[row + x]) continue;
        const wisp = sampleGrid32(gGrid, x * 0.045, y * 0.075);
        const a1 = band1 * Math.max(0, wisp - 0.25) * 0.34;
        const a2 = band2 * Math.max(0, 0.85 - wisp) * 0.30;
        if (a1 > 0.01) buf[row + x] = mixU32(buf[row + x], mistU1, a1);
        if (a2 > 0.01) buf[row + x] = mixU32(buf[row + x], mistU2, a2);
      }
    }

    const trunkRamp = makeRamp(['#241612', '#3e261c', '#5e3c2c']);
    const pineLitRamp = makeRamp(['#122e2a', '#204e3c', '#34744c', '#529c60', '#7ac678']);
    const pineDarkRamp = makeRamp(['#0c1e24', '#163434', '#245044', '#387054']);
    const pineSnowRamp = makeRamp(['#7a96c8', '#b8d0f2', '#f2f8ff']);

    // Collect trees in organic groves and paint back-to-front by Y for lush depth
    const trees = [];
    // High wind-bent snow-dusted alpine spruces along the timberline
    for (let i = 0; i < 38; i++) {
      const y = 298 + Math.floor(rng() * 124);
      const xl = xlArr[y] + 10, xr = xrArr[y] - 10;
      if (xr <= xl) continue;
      const x = Math.floor(lerp(xl, xr, rng()));
      if (x < 4 || x > W - 5) continue;
      trees.push({ x, y, h: 10 + Math.floor(rng() * 10), snow: y < 395, gnarled: false, dark: x > ridgeArr[y] });
    }
    // Clustered twilight pine groves & gnarled conifers across the lower slopes & foothills
    const groveCenters = 18;
    for (let g = 0; g < groveCenters; g++) {
      const gy = 412 + Math.floor(rng() * 184);
      const gxMin = Math.max(8, xlArr[gy] + 6), gxMax = Math.min(W - 8, xrArr[gy] - 6);
      if (gxMax <= gxMin) continue;
      const gx = lerp(gxMin, gxMax, rng());
      const cnt = 4 + Math.floor(rng() * 5);
      for (let k = 0; k < cnt; k++) {
        const y = clamp(Math.floor(gy + (rng() - 0.5) * 30), 404, H - 22);
        const x = clamp(Math.floor(gx + (rng() - 0.5) * 44), 4, W - 5);
        if (x < xlArr[y] + 4 || x > xrArr[y] - 4) continue;
        const sizeScale = (y - 390) / 230;
        trees.push({
          x, y,
          h: Math.floor(14 + sizeScale * 18 + rng() * 10),
          snow: y < 428 && rng() < 0.4,
          gnarled: rng() < 0.36,
          dark: x > ridgeArr[y] - 8,
        });
      }
    }
    trees.sort((a, b) => a.y - b.y);
    for (const tr of trees) {
      const lRamp = tr.dark ? pineDarkRamp : pineLitRamp;
      const sRamp = tr.snow ? pineSnowRamp : null;
      if (tr.gnarled) opPaintGnarledPine(B, tr.x, tr.y, tr.h, rng, trunkRamp, lRamp, sRamp);
      else opPaintPine(B, tr.x, tr.y, tr.h, rng, trunkRamp, lRamp, sRamp);
    }

    // Subtle twilight valley haze at the base blending smoothly into the meadow horizon
    B.atmHaze('#243658', 0.74, 0.28);

    this.canvas = B.done();
    this.bg = (typeof MenuBG !== 'undefined' && MenuBG.bg) ? MenuBG.bg : buildBackground('meadow');
  },

  enter() {
    this.prepare();
    this.t = 0;
    this.state = 'wait';
    this.rain = [];
    this.dust = [];
    this.sparks = [];
    this.shake = 0;
    this.flash = 0;
    this.played = {};
  },

  begin() {
    Sound.init();
    this.state = 'play';
    this.t = 0;
    Sound.sfx('rumble');
  },

  finish() {
    TitleScreen.started = true;
    TitleScreen.fromOpening = true;
    Screens.now(TitleScreen);
  },

  cue(name, at, fn) { if (this.t >= at && !this.played[name]) { this.played[name] = true; fn(); } },

  update(dt) {
    if (this.state === 'wait') {
      this.t += dt;
      if (Input.any && this.t > 0.25) { Input.clearAll(); this.begin(); }
      return;
    }
    this.t += dt;
    const t = this.t;
    if (Input.any && t > 0.5) { Input.clearAll(); Sound.Music.play('title'); this.finish(); return; }

    this.cue('bolt', 2.35, () => { this.flash = 1; Sound.sfx('thunder'); this.shake = 3; });
    this.cue('screech', 2.7, () => Sound.sfx('screech'));
    this.cue('grab', 3.45, () => {
      Sound.sfx('nope'); this.shake = 2;
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2 + rand(-0.2, 0.2);
        const sp = rand(26, 72);
        this.sparks.push({ x: OP_PEAK.x, y: OP_PEAK.y - 12, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 12, life: rand(0.45, 0.9), max: 0.9, col: i % 2 ? '#fff4b0' : '#ffb84a', scene: true });
      }
    });
    this.cue('bolt2', 4.2, () => { this.flash = 0.7; Sound.sfx('thunder'); this.shake = 2; });
    this.cue('bang', 6.9, () => {
      Sound.sfx('pop');
      for (let i = 0; i < 12; i++) {
        this.sparks.push({ x: 54 + rand(-10, 10), y: OP_H - 36 + rand(-6, 4), vx: rand(-34, 34), vy: rand(-48, -14), life: rand(0.4, 0.75), max: 0.75, col: i % 2 ? '#ffd84a' : '#7aff9a', scene: true });
      }
    });
    this.cue('logo1', 7.45, () => { Sound.sfx('land'); this.shake = 2; });
    this.cue('logo2', 7.85, () => {
      Sound.sfx('slam'); this.shake = 6; Sound.Music.play('title');
      for (let i = 0; i < 40; i++) {
        this.dust.push({ x: VW / 2 + rand(-90, 90), y: 64 + rand(-4, 6), vx: rand(-90, 90), vy: rand(-80, 10), life: rand(0.4, 0.9) });
      }
    });

    if (t >= OP_END) { this.finish(); return; }
    this.shake = Math.max(0, this.shake - dt * 10);
    this.flash = Math.max(0, this.flash - dt * 2.2);

    // Rain while the storm is up
    const storm = this.storm();
    if (storm > 0.2 && this.rain.length < 120 * storm) {
      this.rain.push({ x: rand(-20, VW + 20), y: rand(-20, 0), v: rand(260, 360) });
    }
    for (const r of this.rain) { r.x -= 70 * dt; r.y += r.v * dt; }
    this.rain = this.rain.filter((r) => r.y < VH + 10 && (storm > 0.1 || Math.random() > 0.05));

    // Subtle hero entrance glow particles (t > 5.9)
    if (t > 5.9 && this.sparks.length < 36 && Math.random() < 0.55) {
      const ci = Math.floor(Math.random() * 4);
      const c = CHARACTERS[ci];
      const start = 5.9 + ci * 0.18;
      const k = clamp((t - start) / 0.9, 0, 1);
      if (k > 0.05) {
        const hx = lerp(-30 - ci * 18, 46 + ci * 30, easeOutCubic(k)) + 8;
        this.sparks.push({
          x: hx + rand(-8, 8),
          y: OP_H - 22 + rand(-12, 0),
          vx: rand(-14, 14),
          vy: rand(-28, -10),
          life: rand(0.55, 1.05),
          max: 1.05,
          col: Math.random() < 0.35 ? '#fff6c8' : (c.accent || '#7aff9a'),
          scene: true,
        });
      }
    }

    for (const s of this.sparks) { s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 8 * dt; s.life -= dt; }
    this.sparks = this.sparks.filter((s) => s.life > 0);
    for (const d of this.dust) { d.vy += 240 * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.life -= dt; }
    this.dust = this.dust.filter((d) => d.life > 0);
  },

  storm() { const t = this.t; if (this.state === 'wait') return 0; return clamp((t - 2.35) / 0.8, 0, 1) * (1 - clamp((t - 7.85) / 0.6, 0, 1)); },
  camY() { return this.state === 'wait' ? 0 : easeInOut(clamp((this.t - 4.6) / 1.9, 0, 1)) * (OP_H - VH); },

  render() {
    const t = this.t, storm = this.storm(), camY = Math.round(this.camY());
    const clear = this.state === 'wait' ? 0 : clamp((t - 7.85) / 0.6, 0, 1);
    const dawn = this.state === 'wait' ? 0 : clamp(t / 1.2, 0, 1);
    const sx = this.shake ? Math.round(rand(-this.shake, this.shake)) : 0;
    const sy = this.shake ? Math.round(rand(-this.shake, this.shake)) : 0;

    // Pre-baked multi-stop sky strips (zero per-frame gradient allocations)
    ctx.drawImage(this.skyNight, 0, 0, VW, VH);
    if (dawn > 0 && clear < 1) { ctx.globalAlpha = dawn * (1 - storm * 0.85); ctx.drawImage(this.skyDawn, 0, 0, VW, VH); }
    if (storm > 0 && clear < 1) { ctx.globalAlpha = storm; ctx.drawImage(this.skyStorm, 0, 0, VW, VH); }
    if (clear > 0) { ctx.globalAlpha = clear; ctx.drawImage(this.skyClear, 0, 0, VW, VH); }
    ctx.globalAlpha = 1;

    // Subtle twilight summit aurora veil in the night sky
    const auroraA = (1 - dawn * 0.85) * (1 - storm) * (1 - clear) * clamp(1 - camY / 180, 0, 1);
    if (auroraA > 0.02) {
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 3; i++) {
        const ay = 20 + i * 11 - camY * 0.14;
        ctx.fillStyle = i === 1 ? '#5ef2e8' : '#9c7aff';
        for (let x = 0; x < VW; x += 6) {
          const wave = Math.sin(x * 0.024 + t * 0.7 + i * 1.9) * 7 + Math.cos(x * 0.011 - t * 0.4) * 4;
          const h = 8 + Math.sin(x * 0.03 + i) * 4;
          ctx.globalAlpha = auroraA * (0.045 + 0.025 * Math.sin(x * 0.02 + t));
          ctx.fillRect(x, Math.round(ay + wave), 6, Math.round(h));
        }
      }
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
    }

    // Stars fade with dawn and clearing morning
    const starA = ((1 - dawn) * 0.9 + 0.12 * (1 - storm)) * (1 - clear);
    if (starA > 0.02) {
      for (let i = 0; i < 56; i++) {
        const x = (i * 97 + 13) % VW, y = ((i * 53) % 156) - camY * 0.1;
        if (y < 0 || y > VH || Math.sin(t * 2.2 + i) > 0.72) continue;
        ctx.globalAlpha = starA * (0.6 + 0.4 * Math.sin(t * 3 + i * 2));
        ctx.fillStyle = i % 7 === 0 ? '#ffe8be' : i % 5 === 0 ? '#cfe4ff' : '#ffffff';
        ctx.fillRect(x, Math.round(y), 1, 1);
      }
      ctx.globalAlpha = 1;
    }

    // Morning sun + drifting clouds matching MenuBG for a seamless handoff
    if (clear > 0) {
      ctx.globalAlpha = clear;
      ctx.fillStyle = 'rgba(255,255,220,0.3)'; circle(VW - 74, 34, 18);
      ctx.fillStyle = '#fff4c0'; circle(VW - 74, 34, 12);
      for (let i = 0; i < 6; i++) {
        const c = ART.clouds[i % 4];
        const cx = ((i * 97 + MenuBG.t * (4 + i)) % (VW + 100)) - 60;
        ctx.drawImage(c, Math.round(cx), 12 + ((i * 29) % 60));
      }
      ctx.globalAlpha = 1;
    }

    ctx.save();
    ctx.translate(sx, sy - camY);

    // Paint the 3-screen-tall Mount Mossmore
    if (clear < 1) {
      ctx.globalAlpha = 1 - clear;
      ctx.drawImage(this.canvas, 0, 0);

      // Animated shimmering waterfall foam glints (culled to camera view)
      ctx.fillStyle = '#ffffff';
      for (const wf of this.waterfalls) {
        const segs = wf.segs;
        for (let i = 0; i < segs.length; i++) {
          const s = segs[i];
          if (s.y < camY - 8 || s.y > camY + VH + 8) continue;
          const phase = (t * 28 + i * 3 + wf.seed) % 12;
          if (phase < 4) {
            ctx.globalAlpha = (1 - clear) * 0.55;
            ctx.fillRect(s.x + ((i & 1) ? 0 : -1), Math.round(s.y + phase), 1, 2);
          }
        }
      }

      // Live soft glow pulse in crystal cave pockets (culled to camera view)
      for (let i = 0; i < this.crystals.length; i++) {
        const cr = this.crystals[i];
        if (cr.y < camY - 36 || cr.y > camY + VH + 36) continue;
        const pulse = 0.24 + Math.sin(t * 2.8 + i * 1.7) * 0.10;
        glow(cr.col, cr.x, cr.y, cr.r, pulse * (1 - clear));
      }
      ctx.globalAlpha = 1;
    }

    // Jagged lightning bolt striking near the summit during thunder flashes
    if (this.flash > 0.35 && camY < 140) {
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = clamp((this.flash - 0.35) * 1.5, 0, 0.9);
      let bx = OP_PEAK.x + (t > 3.5 ? -26 : 18);
      for (let by = 0; by < OP_PEAK.y + 8; by += 6) {
        const nx = bx + (hash2(by, Math.floor(t * 10), 99) - 0.5) * 14;
        ctx.fillStyle = '#a8d4ff';
        ctx.fillRect(Math.round(bx) - 1, by, 3, 6);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(Math.round(bx), by, 1, 6);
        bx = nx;
      }
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
    }

    // The Dawn Gem on the summit (until Stormbeak snatches it)
    const gemX = OP_PEAK.x - 8, gemY = OP_PEAK.y - 18;
    const bird = this.birdPos();
    const stolen = this.state === 'play' && t >= 3.45;
    if (!stolen) {
      const pulse = 0.55 + Math.sin(t * 3) * 0.2;
      const gAlpha = pulse * (1 - storm * 0.45);
      glow('gold', OP_PEAK.x, gemY + 7, 36, gAlpha * 0.72);
      glow('white', OP_PEAK.x, gemY + 7, 16, gAlpha * 0.55);
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = 0.55 * (1 - storm * 0.4);
      ctx.fillStyle = '#fff4b0';
      for (let i = 0; i < 8; i++) {
        const a = t * 0.6 + (i * Math.PI) / 4;
        const len = 18 + Math.sin(t * 4 + i) * 4;
        for (let r = 12; r < 12 + len; r += 2) {
          ctx.fillRect(Math.round(OP_PEAK.x + Math.cos(a) * r), Math.round(gemY + 7 + Math.sin(a) * r), 1, 1);
        }
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
      spr(ART.dawnGem, gemX, gemY + Math.round(Math.sin(t * 2) * 1.5));
    }

    // Meadow at the foot of the mountain
    // (same layers, positions and scroll as TitleScreen / MenuBG, so the hand-off is seamless)
    if (!MenuBG.bg) MenuBG.init();
    if (this.state === 'play') { MenuBG.t += STEP; MenuBG.x += STEP * 14; }
    for (const l of MenuBG.bg.layers) {
      const y = OP_H - l.c.height + l.yOff;
      const ox = -Math.floor((MenuBG.x * l.f * 3) % l.c.width);
      for (let x = ox; x < VW; x += l.c.width) ctx.drawImage(l.c, x, y);
    }
    ctx.fillStyle = '#5cc24a'; ctx.fillRect(0, OP_H - 20, VW, 4);
    ctx.fillStyle = '#a4ec7a'; ctx.fillRect(0, OP_H - 20, VW, 1);
    ctx.fillStyle = '#8a5a34'; ctx.fillRect(0, OP_H - 16, VW, 16);
    ctx.fillStyle = '#6a4224';
    for (let x = 0; x < VW; x += 7) ctx.fillRect(x + ((x * 13) % 5), OP_H - 10 + ((x * 7) % 6), 2, 2);

    // Starting squad (Mossy, Pip, Ember, Bruno) runs in and looks up
    if (this.state === 'play' && t > 5.9) {
      const squad = CHARACTERS.slice(0, 4);
      squad.forEach((c, i) => {
        const F = ART.chars[c.id];
        const start = 5.9 + i * 0.18, k = clamp((t - start) / 0.9, 0, 1);
        const x = Math.round(lerp(-30 - i * 18, 46 + i * 30, easeOutCubic(k)));
        const running = k < 1;
        const look = t > 6.9;
        const heroHopT = i === 0 ? clamp((t - 6.9) / 0.5, 0, 1) : clamp((t - (7.05 + i * 0.08)) / 0.32, 0, 1);
        const hopAmp = i === 0 ? 10 : 4;
        const hopping = look && heroHopT > 0 && heroHopT < 1;
        const hop = hopping ? -Math.round(Math.sin(heroHopT * Math.PI) * hopAmp) : 0;
        const s = running ? F.run[Math.floor(t * 12 + i) % 4] : hopping ? F.jump : F.idle[Math.floor(t * 2 + i) % 2];

        // Ground contact shadow + subtle accent glow aura
        ctx.fillStyle = 'rgba(10,6,18,0.26)';
        ctx.fillRect(x + 4, OP_H - 21, 10, 2);
        if (k > 0.2) {
          const glowCol = i === 0 ? 'green' : i === 1 ? 'cyan' : i === 2 ? 'orange' : 'gold';
          glow(glowCol, x + 9, OP_H - 28 + hop, 13, 0.16 * k);
        }
        ctx.drawImage(s.c, x, OP_H - 20 - 18 + hop);
        if (i === 0 && t > 6.9 && t < 7.6) {
          Font.draw('!', x + 7, OP_H - 52 + hop, { color: '#ffd84a', outline: true, scale: 2 });
        }
      });
    }

    // Subtle scene-space glow particles (summit gem burst + hero arrival sparks)
    if (this.sparks.length) {
      ctx.globalCompositeOperation = 'lighter';
      for (const s of this.sparks) {
        const a = clamp(s.life / s.max, 0, 1);
        ctx.globalAlpha = a * 0.85;
        ctx.fillStyle = s.col;
        ctx.fillRect(Math.round(s.x), Math.round(s.y), 2, 2);
        ctx.globalAlpha = a * 0.35;
        ctx.fillRect(Math.round(s.x) - 1, Math.round(s.y), 4, 1);
        ctx.fillRect(Math.round(s.x), Math.round(s.y) - 1, 1, 4);
      }
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
    }

    ctx.restore();

    if (storm > 0) {
      ctx.globalAlpha = storm * 0.38;
      ctx.fillStyle = '#0a0c1e';
      ctx.fillRect(0, 0, VW, VH);
      ctx.globalAlpha = 1;
    }

    // Stormbeak (screen space so it can swoop off the top)
    if (bird) {
      const set = ART.boss;
      const s = [set.up, set.mid, set.down, set.mid][Math.floor(t * 12) % 4];
      const w = s.c.width * 2, h = s.c.height * 2;
      const img = bird.flip ? s.f : s.c;
      ctx.drawImage(img, Math.round(bird.x - w / 2 + sx), Math.round(bird.y - h / 2 + sy - camY), w, h);
      if (stolen) {
        glow('gold', bird.x + sx, bird.y + 24 + sy - camY, 18, 0.45);
        spr(ART.dawnGem, bird.x - 8 + sx, bird.y + 18 + sy - camY);
      }
    }

    // Rain + lightning flash
    ctx.fillStyle = 'rgba(170,200,255,0.55)';
    for (const r of this.rain) ctx.fillRect(Math.round(r.x), Math.round(r.y), 1, 6);
    if (this.flash > 0) {
      ctx.globalAlpha = Math.min(0.8, this.flash);
      ctx.fillStyle = '#eef2ff';
      ctx.fillRect(0, 0, VW, VH);
      ctx.globalAlpha = 1;
    }

    // Captions
    const caps = [
      [0.4, 2.3, 'HIGH ATOP MOUNT MOSSMORE GLOWS THE DAWN GEM.'],
      [2.6, 4.5, 'UNTIL ONE NIGHT, STORMBEAK SNATCHED IT AWAY!'],
      [4.8, 6.8, 'NOW SOMEONE SMALL HAS TO CLIMB VERY HIGH...'],
    ];
    if (this.state === 'play') {
      for (const [a, b, text] of caps) {
        if (t < a || t > b) continue;
        const al = clamp((t - a) * 4, 0, 1) * clamp((b - t) * 4, 0, 1);
        ctx.globalAlpha = al * 0.72;
        ctx.fillStyle = '#0a0812';
        ctx.fillRect(0, VH - 30, VW, 20);
        ctx.globalAlpha = 1;
        Font.draw(text.slice(0, Math.floor((t - a) * 40)), VW / 2, VH - 24, { color: '#fff4e0', align: 'center', alpha: al });
      }
    }

    // Logo slam + v2.0.0 subtitle
    if (this.state === 'play' && t > 7.2) {
      const k1 = clamp((t - 7.2) / 0.25, 0, 1), k2 = clamp((t - 7.6) / 0.25, 0, 1);
      if (k2 > 0.6) glow('gold', VW / 2, 50, 56, (k2 - 0.6) * 0.45);
      Font.draw("MOSSY'S", VW / 2, Math.round(lerp(-30, 22, easeOutBack(k1))), { color: '#a6f27c', align: 'center', outline: '#13261b', scale: 2 });
      if (k2 > 0) Font.draw('CLIMB', VW / 2, Math.round(lerp(-60, 40, k2 * k2)), { color: '#ffd84a', align: 'center', outline: '#3a2408', scale: 4 });
      if (t > 8.0) {
        Font.draw('THE SUMMIT AWAKENS', VW / 2, 74, { color: '#fff4d6', align: 'center', outline: true, alpha: clamp((t - 8) * 3, 0, 1) });
      }
    }

    for (const d of this.dust) {
      ctx.globalAlpha = clamp(d.life * 2, 0, 1);
      ctx.fillStyle = '#fff4d0';
      ctx.fillRect(Math.round(d.x), Math.round(d.y), 2, 2);
    }
    ctx.globalAlpha = 1;

    // Prompts
    if (this.state === 'wait') {
      ctx.fillStyle = 'rgba(10,8,18,0.32)'; ctx.fillRect(0, 0, VW, VH);
      Font.draw("MOSSY'S CLIMB", VW / 2, 92, { color: '#ffd84a', align: 'center', outline: '#3a2408', scale: 2 });
      if (Math.floor(t * 1.8) % 2 === 0) {
        Font.draw(Input.hasTouch ? 'TAP TO START' : 'PRESS ANY KEY', VW / 2, 124, { color: '#ffffff', align: 'center', outline: true, scale: 2 });
      }
      Font.draw('BEST WITH SOUND ON ♪', VW / 2, VH - 16, { color: '#a8a0c0', align: 'center', outline: true });
    } else if (t > 0.6 && t < 7.2) {
      Font.draw(Input.device === 'touch' ? 'TAP TO SKIP ▶' : 'ANY KEY TO SKIP ▶', VW - 8, 8, { color: '#ffffff', align: 'right', outline: true, alpha: 0.75 });
    }
  },

  // Stormbeak's flight path, in scene coordinates
  birdPos() {
    if (this.state !== 'play') return null;
    const t = this.t;
    const gem = { x: OP_PEAK.x, y: OP_PEAK.y - 24 };
    const bez = (a, b, c, k) => ({
      x: (1 - k) * (1 - k) * a.x + 2 * (1 - k) * k * b.x + k * k * c.x,
      y: (1 - k) * (1 - k) * a.y + 2 * (1 - k) * k * b.y + k * k * c.y,
    });
    if (t < 2.5 || t > 4.9) return null;
    if (t < 3.45) {
      const p = bez({ x: VW + 60, y: -40 }, { x: VW - 40, y: 120 }, gem, easeInOut((t - 2.5) / 0.95));
      return { ...p, flip: true };
    }
    const p = bez(gem, { x: OP_PEAK.x - 120, y: 10 }, { x: -80, y: -90 }, easeInOut((t - 3.45) / 1.45));
    return { ...p, flip: true };
  },
};
