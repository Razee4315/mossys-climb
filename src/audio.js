// =====================================================================
//  AUDIO — procedural sound effects + chiptune music sequencer
// =====================================================================
const Sound = (() => {
  let ac = null, sfxBus = null, musicBus = null, noiseBuf = null;
  let musicGate = null;
  const waves = Object.create(null);
  const effects = new Set(), instruments = new Set();
  const muted = typeof IS_MUTED !== 'undefined' && IS_MUTED;

  function init() {
    if (muted) return;
    if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try { ac = new AC(); } catch (e) { ac = null; return; }
    const comp = ac.createDynamicsCompressor();
    comp.threshold.value = -15; comp.knee.value = 16; comp.ratio.value = 3;
    comp.attack.value = 0.006; comp.release.value = 0.16;
    comp.connect(ac.destination);
    sfxBus = ac.createGain(); sfxBus.gain.value = settings().sfx * 0.9; sfxBus.connect(comp);
    musicBus = ac.createGain(); musicBus.gain.value = settings().music * 0.42 * Music._duck; musicBus.connect(comp);
    musicGate = ac.createGain(); musicGate.connect(musicBus);
    // Two different early reflections share one damped feedback path.
    const damping = ac.createBiquadFilter(), feedback = ac.createGain();
    damping.type = 'lowpass'; damping.frequency.value = 2200; damping.Q.value = 0.65;
    sfxBus.connect(damping); musicBus.connect(damping);
    feedback.gain.value = 0.23; feedback.connect(damping);
    const stereo = ac.createChannelMerger(2), wet = ac.createGain();
    [0.079, 0.121].forEach((time, channel) => {
      const tap = ac.createDelay(0.2);
      tap.delayTime.value = time; damping.connect(tap); tap.connect(stereo, 0, channel);
      if (channel === 1) tap.connect(feedback);
    });
    stereo.connect(wet); wet.gain.value = 0.16; wet.connect(comp);
    noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    for (const [name, duty] of [['pulse12', 0.125], ['pulse25', 0.25], ['pulse50', 0.5]]) {
      const n = 32, re = new Float32Array(n), im = new Float32Array(n);
      for (let k = 1; k < n; k++) {
        re[k] = Math.sin(2 * Math.PI * k * duty) / (k * Math.PI);
        im[k] = (1 - Math.cos(2 * Math.PI * k * duty)) / (k * Math.PI);
      }
      waves[name] = ac.createPeriodicWave(re, im);
    }
    // Rounded reed and wooden mallet partials leave space for the warning chimes.
    for (const [name, partials] of Object.entries({
      reed: [0,1,.19,.26,.045,.08,.018,.027],
      mallet: [0,1,.13,.02,.18,.015,.04],
    })) waves[name] = ac.createPeriodicWave(new Float32Array(partials.length),new Float32Array(partials));
    Music._start();
  }

  function applyVolumes() {
    if (!ac) return;
    const s = settings();
    sfxBus.gain.setTargetAtTime(s.sfx * 0.9, ac.currentTime, 0.02);
    musicBus.gain.setTargetAtTime(s.music * 0.42 * Music._duck, ac.currentTime, 0.08);
  }

  function osc(wave) {
    const o = ac.createOscillator();
    if (waves[wave]) o.setPeriodicWave(waves[wave]); else o.type = wave;
    return o;
  }

  function hasRoom(bus) {
    return bus === sfxBus ? effects.size < 36 : instruments.size < 40;
  }

  function startVoice(source, nodes, bus, t, end, offset, lfo) {
    const voices = bus === sfxBus ? effects : instruments;
    voices.add(source);
    source.onended = () => {
      voices.delete(source);
      source.disconnect();
      for (const node of nodes) node.disconnect();
      source.onended = null;
    };
    if (lfo) { lfo.start(t); lfo.stop(end); }
    if (offset === undefined) source.start(t); else source.start(t, offset);
    source.stop(end);
  }

  function envelope(param, t, dur, attack, volume, sustain) {
    const peak = t + Math.min(dur * 0.4, attack);
    param.setValueAtTime(0.0001, t);
    param.exponentialRampToValueAtTime(volume, peak);
    param.exponentialRampToValueAtTime(volume * (sustain ? 0.72 : 0.36), t + dur * (sustain ? 0.76 : 0.46));
    param.exponentialRampToValueAtTime(0.0001, t + dur);
  }

  function tone({ wave = 'pulse50', f = 440, f1 = 0, dur = 0.1, vol = 0.15, attack = 0.004, delay = 0,
    lin = false, bus = sfxBus, at = ac.currentTime, cutoff, sustain = false, vibrato = false }) {
    if (!hasRoom(bus)) return;
    const t = at + delay;
    const o = osc(wave), g = ac.createGain();
    const nodes = [g];
    if (bus === sfxBus) o.detune.value = rand(-4, 4);
    o.frequency.setValueAtTime(f, t);
    if (f1) { if (lin) o.frequency.linearRampToValueAtTime(f1, t + dur); else o.frequency.exponentialRampToValueAtTime(f1, t + dur); }
    if (cutoff === undefined && wave !== 'triangle' && wave !== 'sine') cutoff = 3600;
    if (cutoff) {
      const filter = ac.createBiquadFilter();
      filter.type = 'lowpass'; filter.Q.value = 0.72;
      filter.frequency.setValueAtTime(cutoff, t);
      filter.frequency.exponentialRampToValueAtTime(cutoff * 0.48, t + dur);
      o.connect(filter); filter.connect(g); nodes.push(filter);
    } else o.connect(g);
    let lfo;
    if (vibrato && dur >= 0.28) {
      lfo = osc('sine');
      const depth = ac.createGain();
      lfo.frequency.value = 5.2;
      depth.gain.setValueAtTime(0, t);
      depth.gain.linearRampToValueAtTime(8, t + 0.2);
      lfo.connect(depth); depth.connect(o.detune); nodes.push(lfo, depth);
    }
    envelope(g.gain, t, dur, attack, vol, sustain);
    g.connect(bus);
    startVoice(o, nodes, bus, t, t + dur + 0.005, undefined, lfo);
  }

  function noise({ dur = 0.2, vol = 0.15, delay = 0, type = 'lowpass', f = 2000, f1 = 0, q = 0.8, attack = 0.003, bus = sfxBus, at = ac.currentTime }) {
    if (!hasRoom(bus)) return;
    const t = at + delay;
    const src = ac.createBufferSource(); src.buffer = noiseBuf; src.loop = true;
    const bq = ac.createBiquadFilter(); bq.type = type; bq.Q.value = q;
    bq.frequency.setValueAtTime(f, t);
    if (f1) bq.frequency.exponentialRampToValueAtTime(f1, t + dur);
    const g = ac.createGain();
    envelope(g.gain, t, dur, attack, vol, false);
    src.connect(bq); bq.connect(g); g.connect(bus);
    startVoice(src, [bq, g], bus, t, t + dur + 0.005, Math.random() * 0.75);
  }

  const N = (m) => 440 * Math.pow(2, (m - 69) / 12);
  function arp(notes, step, wave = 'pulse25', vol = 0.1, dur = 0.09) {
    notes.forEach((m, i) => {
      const last = i === notes.length - 1;
      tone({ wave, f: N(m), dur: last ? dur * 1.35 : dur, vol: i % 2 && !last ? vol * 0.85 : vol, delay: i * step });
    });
  }

  // A bell's high partial dies away before its fundamental.
  function bell(m, vol, dur, delay = 0) {
    tone({ wave: 'sine', f: N(m), vol, dur, delay });
    tone({ wave: 'sine', f: N(m) * 2.71, vol: vol * 0.24, dur: dur * 0.32, delay });
  }
  function thud(f, vol, dur, delay = 0) {
    tone({ wave: 'sine', f, f1: f * 0.32, vol, dur, delay });
  }
  function brush(f, f1, vol, dur, delay = 0, attack = 0.004) {
    noise({ type: 'bandpass', f, f1, vol, dur, delay, attack });
  }
  const stepsBySurface = {
    grass: [840, 360, 128], ice: [3600, 1600, 250],
    stone: [1900, 760, 196], wood: [1250, 450, 240],
  };

  const lastPlay = Object.create(null);
  const FX = {
    jump: () => {
      tone({wave:'reed',f:218,f1:490,dur:.14,vol:.105,attack:.009});
      tone({wave:'sine',f:421,f1:735,dur:.085,vol:.055,delay:.024});
      brush(1300,480,.055,.06);
    },
    lowTell: () => { thud(260,.17,.095); bell(65,.12,.19,.075); },
    highTell: () => { bell(86,.105,.18); bell(79,.095,.17,.085); },
    fallingTell: () => { tone({wave:'sine',f:1280,f1:320,dur:.28,vol:.12}); brush(4000,700,.08,.29); },
    twinTell: () => { bell(70,.12,.14); bell(70,.12,.14,.12); },
    rollTell: () => { thud(210,.2,.1); thud(285,.16,.12,.085); brush(620,1800,.14,.3); },
    snap: () => { brush(2200,540,.17,.13); thud(160,.16,.09); },
    retryBloom: () => { bell(67,.08,.19); bell(74,.085,.2,.055); },
    opening: () => { arp([79,83,86],.06,'mallet',.12,.25); },
    djump: () => { tone({ wave: 'pulse25', f: 380, f1: 900, dur: 0.12, vol: 0.09 }); tone({ wave: 'triangle', f: 1400, f1: 1800, dur: 0.08, vol: 0.06, delay: 0.03 }); },
    walljump: () => { tone({ wave: 'square', f: 260, f1: 640, dur: 0.1, vol: 0.09 }); noise({ dur: 0.05, vol: 0.06, f: 3000 }); },
    land: () => { thud(rand(95, 115), 0.13, 0.082); brush(1250, 250, 0.13, 0.07); },
    dash: () => { noise({ dur: 0.2, vol: 0.2, type: 'bandpass', f: 2200, f1: 500, q: 1.2 }); tone({ wave: 'square', f: 700, f1: 240, dur: 0.14, vol: 0.06 }); },
    slam: () => { tone({ wave: 'sine', f: 140, f1: 38, dur: 0.32, vol: 0.4 }); noise({ dur: 0.3, vol: 0.25, f: 900, f1: 120 }); },
    stomp: () => { thud(360,.26,.13); brush(900,260,.14,.07); bell(70,.09,.16,.03); },
    hurt: () => { tone({wave:'reed',f:390,f1:135,dur:.18,vol:.16}); thud(142,.24,.14); },
    death: () => { arp([74,69,65,62],.07,'mallet',.14,.25); thud(165,.17,.28); },
    gem: (combo = 0) => {
      const m = [72,74,76,79,81,84,86,88][Math.min(combo,7)];
      bell(m,.13,.23); bell(m+12,.054,.17,.055);
    },
    heart: () => { arp([72, 76, 79, 84], 0.06, 'triangle', 0.14, 0.14); bell(84, 0.055, 0.25, 0.18); },
    checkpoint: () => { arp([72, 76, 79, 84, 88], 0.07, 'pulse25', 0.085, 0.14); bell(76, 0.09, 0.37, 0.28); },
    spring: () => { tone({ wave: 'sine', f: 180, f1: 920, dur: 0.28, vol: 0.2 }); tone({ wave: 'triangle', f: 360, f1: 1400, dur: 0.18, vol: 0.06 }); },
    crumble: () => { brush(2100, 420, 0.12, 0.14); brush(850, 280, 0.09, 0.08, 0.10); },
    collapse: () => { noise({ dur: 0.6, vol: 0.3, f: 500, f1: 80 }); tone({ wave: 'sine', f: 90, f1: 35, dur: 0.5, vol: 0.25 }); },
    rumble: () => { noise({ dur: 1.6, vol: 0.28, f: 220, f1: 60, attack: 0.2 }); tone({ wave: 'sine', f: 50, f1: 32, dur: 1.4, vol: 0.2, attack: 0.2 }); },
    alarm: () => { for (let i = 0; i < 4; i++) tone({ wave: 'pulse50', f: i % 2 ? 680 : 830, f1: i % 2 ? 650 : 890, dur: 0.14, vol: 0.07, delay: i * 0.16 }); },
    nope: () => { tone({ wave: 'triangle', f: 700, f1: 260, dur: 0.18, vol: 0.16 }); tone({ wave: 'triangle', f: 260, f1: 760, dur: 0.18, vol: 0.16, delay: 0.18 }); },
    move: () => bell(81, 0.065, 0.045),
    select: () => { bell(76,.09,.19); bell(83,.08,.21,.065); },
    back: () => { tone({ wave: 'pulse50', f: 660, f1: 330, dur: 0.1, vol: 0.065 }); thud(330, 0.04, 0.052); },
    pause: () => arp([79, 72], 0.07, 'triangle', 0.12, 0.1),
    clear: () => { arp([72, 76, 79, 84], 0.09, 'square', 0.08, 0.16); tone({ wave: 'square', f: N(88), dur: 0.5, vol: 0.08, delay: 0.38 }); tone({ wave: 'triangle', f: N(48), dur: 0.8, vol: 0.18, delay: 0.38 }); },
    screech: () => { tone({ wave: 'sawtooth', f: 900, f1: 1500, dur: 0.45, vol: 0.08 }); noise({ dur: 0.4, vol: 0.08, type: 'highpass', f: 3000 }); },
    bosshit: () => { thud(180,.42,.36); brush(2600,380,.23,.27); arp([55,62,67],.038,'reed',.13,.21); },
    explode: () => { noise({ dur: 0.8, vol: 0.4, f: 1400, f1: 60 }); tone({ wave: 'sine', f: 100, f1: 28, dur: 0.7, vol: 0.35 }); },
    thunder: () => { noise({ dur: 0.08, vol: 0.3, type: 'highpass', f: 2500 }); noise({ dur: 1.3, vol: 0.38, f: 1800, f1: 90, delay: 0.04 }); },
    zap: () => { tone({ wave: 'pulse12', f: 1450, f1: 780, dur: 0.05, vol: 0.055 }); brush(3900, 1800, 0.085, 0.023); },
    gust: () => { brush(300, 1450, 0.18, 1.45, 0, 0.32); brush(750, 2350, 0.095, 0.8, 0.34, 0.17); },
    spit: () => { noise({ dur: 0.05, vol: 0.08, f: 2500 }); tone({ wave: 'square', f: 520, f1: 200, dur: 0.08, vol: 0.06 }); },
    squeak: () => { tone({ wave: 'triangle', f: 1900, f1: 2400, dur: 0.05, vol: 0.06 }); tone({ wave: 'triangle', f: 2000, f1: 2500, dur: 0.05, vol: 0.06, delay: 0.08 }); },
    unlock: () => arp([72, 76, 79, 83, 84, 88], 0.08, 'pulse25', 0.09, 0.18),
    secret: () => arp([79, 78, 75, 69, 68, 76, 80, 84], 0.07, 'pulse25', 0.08, 0.1),
    crack: () => { brush(3800, 1800, 0.22, 0.042); thud(340, 0.09, 0.062); },
    pop: () => { tone({ wave: 'sine', f: 300, f1: 900, dur: 0.07, vol: 0.12 }); brush(2100, 1100, 0.07, 0.02); },
    warn: () => { tone({ wave: 'pulse25', f: 988, dur: 0.058, vol: 0.06 }); bell(71, 0.043, 0.075); },
    bounce: () => { tone({ wave: 'sine', f: 240, f1: 600, dur: 0.14, vol: 0.16 }); thud(190, 0.08, 0.045); },
    lavaRise: () => { noise({ dur: 1.2, vol: 0.18, f: 300, f1: 100, attack: 0.3 }); tone({ wave: 'sawtooth', f: 55, f1: 45, dur: 1.2, vol: 0.06, attack: 0.3 }); },
    powerup: () => { arp([67, 71, 74, 79, 83, 86, 91], 0.045, 'pulse25', 0.1, 0.12); tone({ wave: 'triangle', f: N(55), f1: N(67), dur: 0.4, vol: 0.2 }); },
    powerdown: () => arp([79, 74, 71, 67], 0.07, 'pulse25', 0.07, 0.1),
    shieldpop: () => { tone({ wave: 'sine', f: 1200, f1: 300, dur: 0.18, vol: 0.18 }); noise({ dur: 0.12, vol: 0.12, type: 'highpass', f: 3000 }); },
    flap: () => { noise({ dur: 0.1, vol: 0.12, type: 'bandpass', f: 900, f1: 400, q: 1 }); tone({ wave: 'triangle', f: 500, f1: 800, dur: 0.07, vol: 0.06 }); },
    roll: () => { tone({ wave: 'square', f: 180, f1: 520, dur: 0.16, vol: 0.08 }); noise({ dur: 0.25, vol: 0.12, type: 'bandpass', f: 600, f1: 1800, q: 1 }); },
    kapow: () => { tone({ wave: 'square', f: 880, f1: 220, dur: 0.1, vol: 0.1 }); noise({ dur: 0.1, vol: 0.14, f: 3000, f1: 600 }); },
    combo: (n = 2) => { const b = 72 + Math.min(n, 8) * 2; arp([b, b + 4, b + 7, b + 12], 0.04, 'pulse25', 0.08, 0.08); },
    snort: () => { noise({ dur: 0.18, vol: 0.18, type: 'bandpass', f: 400, f1: 200, q: 2 }); noise({ dur: 0.14, vol: 0.14, type: 'bandpass', f: 500, f1: 250, q: 2, delay: 0.2 }); },
    fuse: () => { brush(rand(3800, 5500), 2900, 0.09, 0.044); brush(2850, 2200, 0.06, 0.018, 0.026); },
    kick: () => { tone({ wave: 'square', f: 300, f1: 600, dur: 0.06, vol: 0.1 }); noise({ dur: 0.05, vol: 0.1, f: 2000 }); },
    boo: () => { tone({ wave: 'triangle', f: 520, f1: 380, dur: 0.5, vol: 0.06, attack: 0.15 }); tone({ wave: 'sine', f: 780, f1: 560, dur: 0.5, vol: 0.03, attack: 0.15 }); },
    splash: () => { noise({ dur: 0.25, vol: 0.14, f: 1400, f1: 300 }); tone({ wave: 'sine', f: 200, f1: 500, dur: 0.12, vol: 0.08 }); },
    whee: () => { tone({ wave: 'triangle', f: 700, f1: 1400, dur: 0.25, vol: 0.08, lin: true }); tone({ wave: 'sine', f: 1050, f1: 2040, dur: 0.18, vol: 0.035, delay: 0.045 }); },
    cannon: () => { tone({ wave: 'sine', f: 160, f1: 40, dur: 0.3, vol: 0.32 }); noise({ dur: 0.25, vol: 0.2, f: 1200, f1: 150 }); },
    tick: () => { thud(1550, 0.046, 0.031); brush(3100, 1650, 0.05, 0.019); },
    beat: () => { tone({ wave: 'square', f: 440, dur: 0.06, vol: 0.06 }); tone({ wave: 'triangle', f: 110, f1: 80, dur: 0.12, vol: 0.18 }); },
    poof: () => { brush(1400, 480, 0.15, 0.21); thud(165, 0.08, 0.105); },

    tongue: () => {
      tone({ wave: 'triangle', f: 210, f1: 990, dur: 0.085, vol: 0.14 });
      brush(800, 3100, 0.14, 0.075);
      tone({ wave: 'pulse25', f: 720, f1: 160, vol: 0.10, dur: 0.11, delay: 0.075, cutoff: 2100 });
      brush(3000, 900, 0.18, 0.03, 0.08);
    },
    airGust: () => { brush(500, 3700, 0.25, 0.23, 0, 0.045); brush(1300, 2400, 0.13, 0.16, 0.09); },
    blink: () => { brush(2300, 430, 0.12, 0.17); bell(83, 0.11, 0.29); bell(90, 0.09, 0.43, 0.095); },
    bubble: () => {
      tone({ wave: 'sine', f: rand(280, 330), f1: 920, vol: 0.16, dur: 0.085 });
      tone({ wave: 'sine', f: 650, f1: 410, vol: 0.09, dur: 0.11, delay: 0.064 });
      brush(2600, 1200, 0.095, 0.025);
    },
    zapArc: () => {
      [0, 0.046, 0.108].forEach((delay, i) => {
        brush(4400 - i * 560, 1500, 0.20 - i * 0.025, 0.048, delay);
        tone({ wave: 'sawtooth', f: 1230 + 270 * i, f1: 210, dur: 0.065, vol: 0.07, delay });
      });
    },
    swoop: () => { brush(1700, 230, 0.20, 0.32, 0, 0.045); thud(240, 0.12, 0.28); brush(2100, 500, 0.10, 0.13, 0.08); },
    super: () => {
      arp([55, 62, 67, 71, 74, 79], 0.035, 'pulse50', 0.085, 0.18);
      [67, 71, 74, 79].forEach(m => tone({ wave: 'triangle', f: N(m), dur: 0.55, vol: 0.075, delay: 0.21, sustain: true }));
      thud(155, 0.28, 0.3, 0.21);
    },
    slide: () => { brush(2000, 530, 0.16, 0.24); brush(950, 370, 0.10, 0.14, 0.07); },
    relic: () => { [74, 81, 85, 88, 93].forEach((m, i) => bell(m, 0.105, 0.40, i * 0.073)); },
    trophy: () => { arp([67, 72, 76, 79], 0.075, 'pulse50', 0.08, 0.18); bell(84, 0.13, 0.53, 0.34); bell(76, 0.075, 0.49, 0.34); },
    buy: () => { bell(83, 0.12, 0.12); bell(88, 0.13, 0.23, 0.072); },
    dashCrystal: () => { bell(91, 0.11, 0.22); bell(98, 0.075, 0.26, 0.052); },
    boostRing: () => { brush(650, 4500, 0.22, 0.25, 0, 0.045); tone({ wave: 'triangle', f: 280, f1: 1150, dur: 0.23, vol: 0.11 }); bell(86, 0.075, 0.18, 0.16); },
    chrono: () => {
      [440, 660].forEach(f => tone({ wave: 'triangle', f, f1: f / 2, vol: 0.09, dur: 0.82, attack: 0.09, sustain: true }));
      bell(88, 0.075, 0.45); brush(2300, 340, 0.11, 0.72, 0, 0.08);
    },
    titan: () => { thud(175, 0.32, 0.51); brush(1300, 150, 0.24, 0.35); tone({ wave: 'sawtooth', f: 58, f1: 116, vol: 0.14, dur: 0.48, cutoff: 680 }); },
    fireOrb: () => { brush(500, 3400, 0.23, 0.17, 0, 0.023); brush(2500, 370, 0.19, 0.26, 0.065); thud(180, 0.11, 0.16); },
    bossRoar: () => {
      [78, 113].forEach(f => tone({ wave: 'sawtooth', f, f1: f * 0.65, dur: 0.84, vol: 0.16, attack: 0.085, cutoff: 1350, sustain: true }));
      brush(720, 230, 0.28, 0.74, 0, 0.09);
    },
    bossPhase: () => {
      brush(240, 3200, 0.27, 0.58, 0, 0.23);
      [98, 147].forEach(f => tone({ wave: 'sawtooth', f, f1: f * 2, vol: 0.10, dur: 0.58, attack: 0.19, sustain: true, cutoff: 1800 }));
      thud(180, 0.32, 0.36, 0.53);
    },
    iceShatter: () => {
      brush(5200, 1700, 0.23, 0.18);
      [95, 102, 91, 99, 87].forEach((m, i) => bell(m, 0.065 - i * 0.007, 0.18, i * 0.029));
    },
    shieldClang: () => { bell(76, 0.15, 0.25); bell(86, 0.085, 0.16); brush(3400, 1450, 0.18, 0.034); },
    springSuper: () => {
      tone({ wave: 'pulse50', f: 130, f1: 980, dur: 0.31, vol: 0.105, cutoff: 1950 });
      tone({ wave: 'sine', f: 340, f1: 1450, dur: 0.24, vol: 0.12, delay: 0.055 });
      bell(89, 0.08, 0.18, 0.24);
    },
    step: (surface = 'grass') => {
      const [start, end, body] = Object.prototype.hasOwnProperty.call(stepsBySurface, surface) ? stepsBySurface[surface] : stepsBySurface.grass;
      brush(start * rand(0.9, 1.1), end, 0.042, 0.045);
      thud(body, 0.022, 0.038);
    },
  };

  function sfx(name, arg) {
    if (muted || !ac || ac.state !== 'running' || !Object.prototype.hasOwnProperty.call(FX, name)) return;
    const now = performance.now();
    if (now - lastPlay[name] < (name === 'step' ? 85 : 30)) return;
    lastPlay[name] = now;
    FX[name](arg);
  }

  // ------------------------------------------------------------------
  //  Music: songs are a chord progression + hand-written melody;
  //  bass / arpeggio / drums are generated from the chords.
  // ------------------------------------------------------------------
  const SCALES = {
    major: [0, 2, 4, 5, 7, 9, 11], minor: [0, 2, 3, 5, 7, 8, 10], dorian: [0, 2, 3, 5, 7, 9, 10],
    lydian: [0, 2, 4, 6, 7, 9, 11], harmonic: [0, 2, 3, 5, 7, 8, 11],
  };
  const DRUMS = {
    light: { k: 'x.......x.......', s: '....x.......x...', h: '..x...x...x...x.' },
    march: { k: 'x.......x.x.....', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' },
    rock: { k: 'x..x....x..x....', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' },
    fast: { k: 'x.x...x.x.x...x.', s: '....x.......x..x', h: 'xxxxxxxxxxxxxxxx' },
    soft: { k: 'x...............', s: '................', h: '....x.......x...' },
    waltz: { k: 'x...........', s: '........x...', h: '....x.....x.' },
    none: { k: '', s: '', h: '' },
  };
  const SONGS = {
    title: { bpm: 94, key: 62, scale: 'major', prog: [0,2,3,4,5,2,3,4], drums: 'soft', bass: 'long', voice:'mallet', arp: true,
      mel: '3 - 5 6 - 5 . 3 | 2 - 3 - 5 - . . | 6 - 1^ 2^ - 1^ 6 . | 5 - - - . 2 3 5 | 6 - 5 3 - 2 1 . | 3 - 2 - 5v - . . | 4 - 3 2 - 1 6v . | 2 - - - . . 1 2' },
    meadow: { bpm: 119, key: 62, scale: 'major', prog: [0,4,5,3,0,2,3,4], drums: 'light', bass: 'walk', voice:'reed', arp: true,
      mel: '3 . 5 6 - 5 . 3 | 2 - 5v . 2 . 3 5 | 6 . 1^ 2^ - 1^ 6 . | 5 - 4 . 3 - . . | 1 2 3 . 5 - 3 . | 2 3 5 . 7 - 5 . | 6 . 5 4 - 3 2 . | 5v - . 6v 7v . 1 2' },
    forest: { bpm: 104, key: 64, scale: 'minor', prog: [0, 5, 2, 6, 0, 5, 3, 4], drums: 'soft', bass: 'pulse', arp: true,
      mel: '1 . 3 . 5 - 4 3 | 3 - 1 . 6v - . . | 3 . 5 . 7 - 6 5 | 5 - 4 - 2 - . . | 1^ . 7 . 5 - 3 . | 4 . 3 . 1 - . . | 4 . 6 . 1^ - 7 6 | 5 - - - 7v - . .' },
    cave: { bpm: 88, key: 62, scale: 'minor', prog: [0, 5, 0, 4, 0, 5, 3, 4], drums: 'soft', bass: 'long', arp: false,
      mel: '1 - - . 3 - 2 . | 1 - 7v - 6v - . . | 1 - - . 4 - 3 . | 2 - - - 5v - . . | 5 - - . 6 - 5 . | 4 - 3 - 1 - . . | 2 - 3 - 4 - 6 . | 5 - - - 4 3 2 .' },
    magma: { bpm: 150, key: 57, scale: 'harmonic', prog: [0, 0, 5, 4, 0, 0, 3, 4], drums: 'fast', bass: 'octave', arp: false,
      mel: '1 . 1 . 3 . 1 . | 4 . 3 . 2 . 3 . | 1 . 1 . 3 . 5 . | 6 . 5 . 7v . 1 . | 5 . 5 . 6 . 5 . | 4 . 3 . 2 . 3 . | 4 . 4 . 3 . 2 . | 7v - 2 - 5 - 7 .' },
    ruins: { bpm: 112, key: 62, scale: 'dorian', prog: [0, 3, 0, 6, 0, 3, 4, 6], drums: 'rock', bass: 'walk', arp: true,
      mel: '1 . 3 4 5 - 3 . | 6 - 5 - 4 3 4 . | 5 . 3 1 2 - 1 . | 7v - 1 2 1 - . . | 5 . 6 7 1^ - 7 . | 6 - 5 - 6 7 6 . | 5 . 4 3 4 - 3 . | 2 - 3 - 1 - . .' },
    ice: { bpm: 96, key: 65, scale: 'lydian', prog: [0, 1, 0, 4, 0, 1, 3, 4], drums: 'soft', bass: 'long', arp: true,
      mel: '3 - 5 - 7 - 5 . | 2^ - 1^ - 7 - 6 . | 5 - 3 - 4 - 5 . | 2 - - - . . . . | 3 - 5 - 1^ - 7 . | 6 - 5 - 6 - 7 . | 1^ - 7 - 5 - 4 . | 3 - - - 2 - . .' },
    storm: { bpm: 138, key: 60, scale: 'minor', prog: [0, 0, 5, 6, 0, 0, 3, 4], drums: 'rock', bass: 'octave', arp: true,
      mel: '1 . 3 . 5 . 1^ . | 7 . 5 . 3 . 5 . | 6 . 5 . 6 . 1^ . | 2^ - 1^ - 7 - 5 . | 1^ . 7 . 6 . 5 . | 4 . 5 . 6 . 5 . | 4 . 3 . 4 . 6 . | 5 - - - 7v - 2 .' },
    boss: { bpm: 160, key: 64, scale: 'harmonic', prog: [0, 5, 3, 4, 0, 5, 3, 4], drums: 'fast', bass: 'octave', arp: true,
      mel: '1 1 . 1 3 . 1 . | 6v . 6v . 7v . 1 . | 4 4 . 4 6 . 4 . | 5 . 7 . 5 . 7v . | 1^ . 7 . 6 . 5 . | 6 . 5 . 4 . 3 . | 4 . 3 . 2 . 3 . | 7v - - - 5 - 7 .' },
    sawmill: { bpm: 136, key: 62, scale: 'major', prog: [0, 0, 3, 4, 0, 5, 3, 4], drums: 'march', bass: 'walk', arp: true,
      mel: '5 . 5 . 6 5 3 . | 1 . 2 . 3 - 5 . | 6 . 6 . 1^ 6 5 . | 4 . 3 . 2 - . . | 5 . 5 . 6 5 3 . | 2^ . 1^ . 6 - 5 . | 4 . 6 . 5 . 4 . | 3 - 2 - 1 - . .' },
    clouds: { bpm: 100, key: 65, scale: 'lydian', prog: [0, 1, 5, 4, 0, 1, 3, 4], drums: 'light', bass: 'pulse', arp: true,
      mel: '1 - 3 - 5 - 7 . | 1^ - 7 - 5 - . . | 6 - 5 - 4 - 2 . | 3 - - - 5v - . . | 1 - 3 - 5 - 2^ . | 1^ - 7 - 6 - 7 . | 1^ - 2^ - 3^ - 5 . | 4 - 3 - 2 - . .' },
    star: { bpm: 176, key: 67, scale: 'major', prog: [0, 4, 5, 3, 0, 4, 3, 4], drums: 'fast', bass: 'octave', arp: true,
      mel: '1 1 5 . 1 1 5 . | 7v 7v 5 . 7v 7v 5 . | 6v 6v 3 . 6v 6v 3 . | 4 . 5 . 6 . 7 . | 1^ 1^ 5 . 1^ 1^ 5 . | 7 7 5 . 7 7 5 . | 6 6 4 . 6 6 4 . | 5 . 6 . 7 . 1^ .' },
    victory: { bpm: 120, key: 60, scale: 'major', prog: [0, 3, 4, 0, 5, 3, 4, 0], drums: 'march', bass: 'walk', arp: true,
      mel: '1 - 3 - 5 - 1^ - | 6 - 1^ - 6 - 4 - | 5 - 7 - 2^ - 7 - | 1^ - - - - - . . | 3^ - 2^ - 1^ - 6 - | 4 - 6 - 1^ - 6 - | 5 - 4 - 3 - 2 - | 1 - - - . . . .' },
    hollow: { bpm: 112, key: 62, scale: 'dorian', prog: [0, 3, 0, 6, 2, 3, 4, 0], drums: 'light', bass: 'pulse', arp: true, voice: 'triangle',
      mel: '1 - . 3 6 - 5 . | 4 . 6 - 1^ - 6 . | 5 - 3 . 2 . 1 . | 7v - . 2 4 - . . | 3 . 5 7 2^ - 7 . | 6 - 4 . 3 . 4 . | 2 . 4 . 6 - 5 . | 3 - 2 . 1 - - .' },
    crystal: { bpm: 108, key: 65, scale: 'lydian', beats: 3, prog: [0, 1, 4, 0, 5, 1, 4, 0], drums: 'waltz', bass: 'long', arp: true, voice: 'sine',
      mel: '3 - 5 7 1^ - | 4 - 6 1^ 2^ - | 7 - 5 . 2 - | 3 - - 4 5 . | 6 - 1^ 3^ 2^ - | 4^ - 2^ 6 4 . | 7 - 5 2 7v . | 1 - - - . .' },
    miniboss: { bpm: 152, key: 62, scale: 'minor', prog: [0, 0, 5, 6, 0, 3, 5, 4], drums: 'rock', bass: 'octave', arp: true, voice: 'reed',
      mel: '1 . 5v 1 3 . 2 1 | 1 . 3 4 5 - . 5 | 6 . 1^ 6 3 . 1 . | 7v 2 4 . 2 - . . | 1^ . 5 1^ 3^ . 2^ 1^ | 4 . 6 1^ 4^ - 1^ . | 6 5 3 . 6 . 5 3 | 2 - 5v . 2 3 2 .' },
    shop: { bpm: 102, key: 60, scale: 'major', prog: [0, 5, 1, 4, 2, 5, 3, 4], drums: 'light', bass: 'walk', arp: false, voice: 'triangle',
      mel: '3 - . 5 6 . 5 3 | 1 - 6v . 1 . 3 . | 4 . 6 . 5 4 2 . | 7v - . 2 5 - . . | 5 . 3 5 7 . 5 . | 6 - 3 . 1 . 6v . | 4 . 6 1^ 6 - 4 . | 2 - 7v . 2 . 5v .' },
    rush: { bpm: 166, key: 57, scale: 'harmonic', prog: [0, 4, 5, 4, 0, 3, 5, 4], drums: 'fast', bass: 'octave', arp: true, voice: 'pulse25',
      mel: '1 5v 1 . 3 2 1 5v | 7v . 2 5 7 5 2 . | 6v 1 3 . 6 5 3 1 | 7v 2 5 . 7 - 2^ . | 1^ 5 1^ . 3^ 2^ 1^ 5 | 4 6 1^ 4^ 1^ . 6 . | 6 5 3 1 6v 1 3 . | 7v 2 5 7 2^ 7 5 7v' },
  };

  function compile(song) {
    const sc = SCALES[song.scale];
    const deg = (d) => song.key + sc[((d % 7) + 7) % 7] + 12 * Math.floor(d / 7);
    const toks = song.mel.replace(/\|/g, ' ').trim().split(/\s+/);
    const bars = song.prog.length, barSteps = (song.beats || 4) * 4, steps = bars * barSteps;
    const lead = new Array(steps).fill(null);
    toks.forEach((t, i) => {
      if (t === '.' || t === '-') return;
      const num = parseInt(t, 10);
      const oct = (t.match(/\^/g) || []).length - (t.match(/v/g) || []).length;
      let len = 1; while (toks[i + len] === '-') len++;
      lead[i * 2] = { m: deg(num - 1 + oct * 7), len: len * 2 };
    });
    const bass = new Array(steps).fill(null), arpN = new Array(steps).fill(null), chords = [];
    for (let b = 0; b < bars; b++) {
      const r = song.prog[b];
      const chord = [deg(r), deg(r + 2), deg(r + 4)];
      const root = chord[0] - 24, fifth = deg(r + 4) - 24;
      chords.push(chord);
      const o = b * barSteps;
      if (song.bass === 'long') bass[o] = { m: root, len: barSteps };
      else if (song.bass === 'octave') {
        for (let s = 0; s < barSteps; s += 2) bass[o + s] = { m: s % 4 ? root + 12 : root, len: 2 };
      } else {
        const line = song.bass === 'walk' ? [root, fifth, root + 12, fifth] : [root, root, fifth, root];
        for (let beat = 0; beat < barSteps / 4; beat++) bass[o + beat * 4] = { m: line[beat], len: 3 };
      }
      if (song.arp) {
        const stride = song.drums === 'fast' || song.drums === 'rock' ? 1 : 2;
        for (let s = 0; s < barSteps; s += stride) {
          const i = s / stride;
          arpN[o + s] = { m: chord[i % 3] + (i % 6 >= 3 ? 12 : 0), len: stride };
        }
      }
    }
    const quiet = song.drums === 'soft' || song.drums === 'waltz';
    const voice = song.voice || (quiet ? 'triangle' : song.drums === 'fast' ? 'pulse25' : 'reed');
    return { steps, barSteps, lead, bass, arp: arpN, chords, voice, quiet, pad: song.drums !== 'fast',
      drums: DRUMS[song.drums], stepDur: 60 / song.bpm / 4 };
  }
  const compiled = {};
  for (const k in SONGS) compiled[k] = compile(SONGS[k]);

  const Music = {
    _duck: 1, _tempoScale: 1, cur: null, want: null, step: 0, nextTime: 0, timer: null,
    play(name) {
      if (muted) { this.cur = name; return; }
      if (!Object.prototype.hasOwnProperty.call(compiled, name)) return;
      this.want = name;
      if (!ac || this.cur === name) return;
      this._fadeOut();
      this.cur = name; this.step = 0; this.nextTime = ac.currentTime + 0.035;
      musicGate.gain.setTargetAtTime(1, this.nextTime - 0.008, 0.005);
    },
    _fadeOut() {
      const t = ac.currentTime;
      musicGate.gain.cancelScheduledValues(t);
      musicGate.gain.setTargetAtTime(0, t, 0.004);
      // Stop any voices queued by the lookahead, including long chord tails.
      for (const source of instruments) source.stop(t + 0.022);
    },
    stop() {
      if (ac && this.cur) this._fadeOut();
      this.want = null; this.cur = null;
    },
    setTempoScale(scale = 1) {
      if (Number.isFinite(scale)) this._tempoScale = Math.max(0.25, Math.min(3, scale));
    },
    duck(on) { this._duck = on ? 0.35 : 1; applyVolumes(); },
    _start() {
      if (this.timer) return;
      this.timer = setInterval(() => this._tick(), 25);
      if (this.want) { const w = this.want; this.cur = null; this.play(w); }
    },
    _tick() {
      if (!ac || ac.state !== 'running' || !this.cur) return;
      const song = compiled[this.cur];
      const sd = song.stepDur / this._tempoScale;
      if (this.nextTime < ac.currentTime) this.nextTime = ac.currentTime + 0.01;
      while (this.nextTime < ac.currentTime + 0.15) {
        this._schedule(song, this.step % song.steps, this.nextTime, sd);
        this.nextTime += sd; this.step++;
      }
    },
    _schedule(song, s, t, sd) {
      const bus = musicGate;
      const ds = s % song.barSteps, bar = Math.floor(s / song.barSteps), D = song.drums;
      const L = song.lead[s], B = song.bass[s], A = song.arp[s];
      if (L) {
        tone({ wave: song.voice, f: N(L.m), dur: L.len * sd * 0.91, vol: 0.117, attack: 0.012,
          cutoff: song.quiet ? 3000 : 3400, sustain: true, vibrato: true, bus, at: t });
        if (song.voice === 'mallet' || song.voice === 'sine') tone({ wave: 'sine', f: N(L.m) * 2.71, dur: sd * 1.4, vol: 0.036, bus, at: t });
      }
      if (B) tone({ wave: 'triangle', f: N(B.m), dur: B.len * sd * 0.86, vol: 0.24, cutoff: 1050, sustain: true, bus, at: t });
      if (A) tone({ wave: 'mallet', f: N(A.m), dur: sd * A.len * 0.86, vol: ds % 4 ? 0.05 : 0.065, bus, at: t });
      if (song.pad && ds === 0) {
        for (const m of song.chords[bar]) {
          tone({ wave: 'pulse50', f: N(m - 12), dur: sd * song.barSteps * 0.85, vol: 0.025,
            attack: 0.09, cutoff: 1100, sustain: true, bus, at: t });
        }
      }
      if (D.k[ds] === 'x') {
        tone({ wave: 'sine', f: 148, f1: 42, dur: 0.16, vol: song.quiet ? 0.23 : 0.4, bus, at: t });
        noise({ type: 'lowpass', f: 1650, f1: 480, dur: 0.025, vol: 0.11, bus, at: t });
      }
      if (D.s[ds] === 'x') {
        noise({ dur: 0.125, vol: 0.19, type: 'bandpass', f: 2900, f1: 1400, bus, at: t });
        tone({ wave: 'triangle', f: 205, f1: 125, dur: 0.083, vol: 0.11, bus, at: t });
      }
      if (D.h[ds] === 'x') noise({ dur: ds % 4 === 2 ? 0.065 : 0.03, vol: ds % 2 ? 0.03 : 0.043,
        type: 'highpass', f: 5500, bus, at: t });
      // A pickup at bar four becomes a three-tom turnaround at bar eight.
      const left = song.barSteps - ds;
      if (bar % 4 === 3 && (left === 2 || (bar % 8 === 7 && (left === 4 || left === 1)))) {
        tone({ wave: 'triangle', f: 100 + 37 * left, f1: 62 + 19 * left, dur: Math.min(sd * 1.6, 0.23),
          vol: song.quiet ? 0.08 : 0.18, bus, at: t });
      }
    },
  };

  // Android suspends audio in the background; let the page do it too and resume on return
  function suspend() { try { if (ac && ac.state === 'running') ac.suspend(); } catch (e) { /* ignore */ } }
  function resume() { try { if (ac && ac.state === 'suspended') ac.resume(); } catch (e) { /* ignore */ } }

  return { init, sfx, applyVolumes, suspend, resume, Music, get ready() { return !!ac; } };
})();
