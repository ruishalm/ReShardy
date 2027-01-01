(() => {
  'use strict';

  // =========================================================================
  // 1. LIVE MATHEMATICAL GENERATORS (Exact BigInt & Analytic Math)
  // =========================================================================

  const PHI_FLOAT = (1 + Math.sqrt(5)) / 2;

  function bigIntSqrt(n) {
    if (n < 0n) throw new RangeError('Negative BigInt sqrt');
    if (n < 2n) return n;
    const bitLen = n.toString(2).length;
    let x = 1n << BigInt(Math.ceil(bitLen / 2));
    while (true) {
      const y = (x + n / x) >> 1n;
      if (y >= x) return x;
      x = y;
    }
  }

  class PiGenerator {
    constructor() { this.reset(); }
    reset() {
      // Gibbons unbounded spigot algorithm for base-10 digits of pi
      this.q = 1n;
      this.r = 0n;
      this.t = 1n;
      this.k = 1n;
      this.n = 3n;
      this.l = 3n;
    }
    next() {
      while (true) {
        if (4n * this.q + this.r - this.t < this.n * this.t) {
          const digit = Number(this.n);
          const nr = 10n * (this.r - this.n * this.t);
          this.n = ((10n * (3n * this.q + this.r)) / this.t) - 10n * this.n;
          this.q = this.q * 10n;
          this.r = nr;
          return digit;
        }
        const nr = (2n * this.q + this.r) * this.l;
        const nn = (this.q * (7n * this.k) + 2n + this.r * this.l) / (this.t * this.l);
        this.q = this.q * this.k;
        this.t = this.t * this.l;
        this.l = this.l + 2n;
        this.k = this.k + 1n;
        this.n = nn;
        this.r = nr;
      }
    }
  }

  class PhiGenerator {
    constructor() { this.reset(); }
    reset() {
      this.index = 0;
      this.digitsStr = '';
    }
    _expand(minLength) {
      const batch = 256;
      const targetPrec = Math.ceil((minLength + batch) / batch) * batch;
      const guard = 24;
      const totalPrec = BigInt(targetPrec + guard);
      const pow10 = 10n ** totalPrec;
      const isqrt5 = bigIntSqrt(5n * (10n ** (2n * totalPrec)));
      const phiScaled = (pow10 + isqrt5) / 2n;
      this.digitsStr = phiScaled.toString().slice(0, targetPrec + 1);
    }
    next() {
      if (this.index >= this.digitsStr.length) this._expand(this.index + 1);
      const digit = this.digitsStr.charCodeAt(this.index) - 48;
      this.index += 1;
      return digit;
    }
    beattyAt(n) {
      return Math.floor((n + 1) * PHI_FLOAT) - Math.floor(n * PHI_FLOAT);
    }
  }

  class EulerGenerator {
    constructor() { this.reset(); }
    reset() {
      this.index = 0;
      this.digitsStr = '';
    }
    _expand(minLength) {
      const batch = 256;
      const targetPrec = Math.ceil((minLength + batch) / batch) * batch;
      const guard = 24;
      const scale = 10n ** BigInt(targetPrec + guard);
      let sum = scale;
      let term = scale;
      let k = 1n;
      while (term > 0n) {
        term = term / k;
        sum += term;
        k += 1n;
      }
      this.digitsStr = sum.toString().slice(0, targetPrec + 1);
    }
    next() {
      if (this.index >= this.digitsStr.length) this._expand(this.index + 1);
      const digit = this.digitsStr.charCodeAt(this.index) - 48;
      this.index += 1;
      return digit;
    }
  }

  class Sqrt2Generator {
    constructor() { this.reset(); }
    reset() {
      this.index = 0;
      this.digitsStr = '';
    }
    _expand(minLength) {
      const batch = 256;
      const targetPrec = Math.ceil((minLength + batch) / batch) * batch;
      const guard = 24;
      const totalPrec = BigInt(targetPrec + guard);
      const scaled = bigIntSqrt(2n * (10n ** (2n * totalPrec)));
      this.digitsStr = scaled.toString().slice(0, targetPrec + 1);
    }
    next() {
      if (this.index >= this.digitsStr.length) this._expand(this.index + 1);
      const digit = this.digitsStr.charCodeAt(this.index) - 48;
      this.index += 1;
      return digit;
    }
  }

  class ThueMorseGenerator {
    constructor() { this.reset(); }
    reset() { this.n = 0; }
    static popcountParity(val) {
      let x = val >>> 0;
      let parity = 0;
      while (x !== 0) {
        x &= (x - 1);
        parity ^= 1;
      }
      return parity;
    }
    next() {
      const bit = ThueMorseGenerator.popcountParity(this.n);
      this.n += 1;
      return bit;
    }
  }

  class FibonacciMod10Generator {
    constructor() { this.reset(); }
    reset() {
      this.a = 1n;
      this.b = 1n;
    }
    next() {
      const digit = Number(this.a % 10n);
      const nextVal = this.a + this.b;
      this.a = this.b;
      this.b = nextVal;
      return digit;
    }
  }

  class PrimeGateGenerator {
    constructor() { this.reset(); }
    reset() { this.n = 0; }
    nextDetail() {
      const step = this.n;
      this.n += 1;
      const p7 = step % 7 === 0;
      const p11 = step % 11 === 0;
      const p13 = step % 13 === 0;
      const p19 = step % 19 === 0;
      const hits = [];
      if (p7) hits.push(7);
      if (p11) hits.push(11);
      if (p13) hits.push(13);
      if (p19) hits.push(19);
      return { step, cycle: (step % 19019) + 1, hits, fired: hits.length > 0 };
    }
    next() {
      const d = this.nextDetail();
      return d.hits.length;
    }
  }

  class LogisticGenerator {
    constructor(seed = 0.37) {
      this.seed = seed;
      this.reset();
    }
    reset() {
      this.x = this.seed;
      this.n = 0;
    }
    nextFloat() {
      this.x = 3.72 * this.x * (1 - this.x);
      this.n += 1;
      return this.x;
    }
    next() {
      return Math.min(9, Math.max(0, Math.floor(this.nextFloat() * 10)));
    }
  }

  class SineBreathGenerator {
    constructor() { this.reset(); }
    reset() { this.n = 0; }
    nextFloat() {
      const val = 0.5 + 0.45 * Math.sin(this.n * 0.42);
      this.n += 1;
      return val;
    }
    next() {
      return Math.min(9, Math.max(0, Math.floor(this.nextFloat() * 10)));
    }
  }

  class StaticGenerator {
    constructor(value = 0) {
      this.value = value;
      this.reset();
    }
    reset() { this.n = 0; }
    next() {
      this.n += 1;
      return this.value;
    }
  }

  function createGenerator(formula) {
    switch (formula) {
      case 'pi': return new PiGenerator();
      case 'phi': return new PhiGenerator();
      case 'e': return new EulerGenerator();
      case 'sqrt2': return new Sqrt2Generator();
      case 'thue': return new ThueMorseGenerator();
      case 'fib': return new FibonacciMod10Generator();
      case 'primes': return new PrimeGateGenerator();
      case 'logistic': return new LogisticGenerator(0.37);
      case 'sine': return new SineBreathGenerator();
      case 'static': return new StaticGenerator(0);
      case 'beatty': return new PhiGenerator();
      case 'harmony': return new StaticGenerator(0);
      case 'drone': return new StaticGenerator(0);
      default: throw new Error(`Fórmula desconhecida: ${formula}`);
    }
  }

  // =========================================================================
  // 2. MUSICAL SCALES, HARMONIC GRAVITY & CATALOGS
  // =========================================================================

  const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  const DIGIT_WALK_STEPS = [-2, -1, 0, 0, 1, 1, 2, -1, 1, 0];

  const SCALES = {
    lydian:   { id: 'lydian',   name: 'D Lídio',             intervals: [0, 2, 4, 6, 7, 9, 11], accent: '#e8a849' },
    dorian:   { id: 'dorian',   name: 'D Dórico',            intervals: [0, 2, 3, 5, 7, 9, 10], accent: '#e06d44' },
    maj_pent: { id: 'maj_pent', name: 'D Pentatônica Maior', intervals: [0, 2, 4, 7, 9],        accent: '#5cc8b4' },
    min_pent: { id: 'min_pent', name: 'D Pentatônica Menor', intervals: [0, 3, 5, 7, 10],       accent: '#9b8ec4' }
  };

  const GLOBAL_FORMULA_INFO = {
    pi:     { label: 'π (Spigot BigInt)', accent: '#e8a849' },
    phi:    { label: 'φ (Razão Áurea BigInt)', accent: '#5cc8b4' },
    e:      { label: 'e (Euler Σ 1/k!)', accent: '#e06d44' },
    sqrt2:  { label: '√2 (Raiz de 2 BigInt)', accent: '#76c873' },
    thue:   { label: 'Thue-Morse (Paridade)', accent: '#9b8ec4' },
    static: { label: 'Tônica Fixa (Centro D)', accent: '#d8b78e' }
  };

  const INSTRUMENTS = {
    flauta:  { id: 'flauta',  name: 'Flauta de Barro',   accent: '#e8a849' },
    kalimba: { id: 'kalimba', name: 'Kalimba / Orvalho', accent: '#76c873' },
    harpa:   { id: 'harpa',   name: 'Harpa / Cítara',    accent: '#e09f5a' },
    sino:    { id: 'sino',    name: 'Sino de Vento',     accent: '#5cc8b4' },
    pad:     { id: 'pad',     name: 'Pad / Drone Quente', accent: '#e06d44' },
    tambor:  { id: 'tambor',  name: 'Tambor de Argila',  accent: '#c9855c' },
    vento:   { id: 'vento',   name: 'Vento do Deserto',  accent: '#9b8ec4' }
  };

  function clampPercent(val, fallback = 55) {
    const num = Number(val);
    if (!Number.isFinite(num)) return fallback;
    return Math.min(100, Math.max(5, Math.round(num)));
  }

  function clampInt(val, min, max, fallback) {
    const num = Number(val);
    if (!Number.isFinite(num)) return fallback;
    return Math.min(max, Math.max(min, Math.round(num)));
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function pitchPercentToLabel(pct) {
    const p = clampPercent(pct, 55);
    if (p <= 19) return 'Sub-grave · Contrabaixo (Oit. 2)';
    if (p <= 36) return 'Grave · Baixo (Oit. 3)';
    if (p <= 54) return 'Médio-Grave · Tenor (Oit. 3–4)';
    if (p <= 72) return 'Médio · Contralto (Oit. 4)';
    if (p <= 87) return 'Agudo · Soprano (Oit. 5)';
    return 'Super-agudo · Piccolo (Oit. 6)';
  }

  function pitchPercentToOctaveOffset(pct) {
    const p = clampPercent(pct, 55);
    return -2 + ((p - 5) / 95) * 4;
  }

  function durationPercentToLabel(pct) {
    const p = clampPercent(pct, 48);
    if (p <= 16) return 'Semicolcheia · Staccatissimo';
    if (p <= 32) return 'Colcheia · Staccato';
    if (p <= 52) return 'Semínima · Portato';
    if (p <= 72) return 'Mínima · Tenuto';
    if (p <= 88) return 'Semibreve · Legato';
    return 'Pedal · Sustentado';
  }

  function durationPercentToBadge(pct) {
    const p = clampPercent(pct, 48);
    if (p <= 16) return 'Semicolcheia';
    if (p <= 32) return 'Colcheia';
    if (p <= 52) return 'Semínima';
    if (p <= 72) return 'Mínima';
    if (p <= 88) return 'Semibreve';
    return 'Pedal';
  }

  function durationPercentToMultiplier(pct) {
    const p = clampPercent(pct, 48);
    const norm = (p - 5) / 95;
    return 0.18 * Math.pow(3.2 / 0.18, norm);
  }

  function stepBeatsToDurLabel(stepBeats, durationFormula) {
    if (durationFormula === 'drone' || stepBeats >= 2.8) return 'Pedal';
    if (stepBeats >= 1.85) return 'Semibreve';
    if (stepBeats >= 1.15) return 'Mínima';
    if (stepBeats >= 0.68) return 'Semínima';
    if (stepBeats >= 0.38) return 'Colcheia';
    return 'Semicolcheia';
  }

  function intensityPercentToLabel(pct) {
    const p = clampPercent(pct, 62);
    if (p <= 14) return 'ppp · Pianississimo';
    if (p <= 27) return 'pp · Pianissimo';
    if (p <= 40) return 'p · Piano';
    if (p <= 54) return 'mp · Mezzopiano';
    if (p <= 68) return 'mf · Mezzoforte';
    if (p <= 81) return 'f · Forte';
    if (p <= 92) return 'ff · Fortissimo';
    return 'fff · Fortississimo';
  }

  const PRESETS = {
    amanhecer: {
      id: 'amanhecer',
      name: 'Amanhecer de Orvalho',
      color: '#e8a849',
      description: 'Sino agudo + Harpa média + Pad quente grave',
      bpm: 66,
      globalFormula: 'phi',
      globalScale: 'lydian',
      modules: [
        {
          name: 'Sino de Orvalho',
          instrument: 'sino', timbreFormula: 'phi',
          pitchPercent: 78, pitchFormula: 'phi',
          durationPercent: 56, durationFormula: 'beatty',
          intensityPercent: 62, dynamicsFormula: 'sine'
        },
        {
          name: 'Harpa Harmônica',
          instrument: 'harpa', timbreFormula: 'e',
          pitchPercent: 58, pitchFormula: 'harmony',
          durationPercent: 48, durationFormula: 'e',
          intensityPercent: 56, dynamicsFormula: 'phi'
        },
        {
          name: 'Pad Quente Grave',
          instrument: 'pad', timbreFormula: 'sine',
          pitchPercent: 28, pitchFormula: 'harmony',
          durationPercent: 84, durationFormula: 'drone',
          intensityPercent: 52, dynamicsFormula: 'sine'
        }
      ]
    },
    oasis: {
      id: 'oasis',
      name: 'Oásis Vivo',
      color: '#76c873',
      description: 'Flauta + Kalimba aguda + Cítara + Pulso leve',
      bpm: 78,
      globalFormula: 'pi',
      globalScale: 'maj_pent',
      modules: [
        {
          name: 'Flauta de Barro',
          instrument: 'flauta', timbreFormula: 'pi',
          pitchPercent: 62, pitchFormula: 'pi',
          durationPercent: 50, durationFormula: 'beatty',
          intensityPercent: 72, dynamicsFormula: 'sine'
        },
        {
          name: 'Kalimba Contraponto',
          instrument: 'kalimba', timbreFormula: 'phi',
          pitchPercent: 76, pitchFormula: 'phi',
          durationPercent: 26, durationFormula: 'thue',
          intensityPercent: 58, dynamicsFormula: 'phi'
        },
        {
          name: 'Cítara Harmonia',
          instrument: 'harpa', timbreFormula: 'sqrt2',
          pitchPercent: 56, pitchFormula: 'harmony',
          durationPercent: 46, durationFormula: 'pi',
          intensityPercent: 52, dynamicsFormula: 'static'
        },
        {
          name: 'Pulso Leve',
          instrument: 'tambor', timbreFormula: 'thue',
          pitchPercent: 24, pitchFormula: 'thue',
          durationPercent: 22, durationFormula: 'primes',
          intensityPercent: 45, dynamicsFormula: 'thue'
        }
      ]
    },
    fogueira: {
      id: 'fogueira',
      name: 'Fogueira Noturna',
      color: '#e06d44',
      description: 'Harpa noturna + Flauta grave + Pad quente',
      bpm: 60,
      globalFormula: 'e',
      globalScale: 'dorian',
      modules: [
        {
          name: 'Harpa Noturna',
          instrument: 'harpa', timbreFormula: 'e',
          pitchPercent: 58, pitchFormula: 'e',
          durationPercent: 52, durationFormula: 'e',
          intensityPercent: 65, dynamicsFormula: 'logistic'
        },
        {
          name: 'Flauta Grave',
          instrument: 'flauta', timbreFormula: 'pi',
          pitchPercent: 30, pitchFormula: 'pi',
          durationPercent: 78, durationFormula: 'e',
          intensityPercent: 56, dynamicsFormula: 'sine'
        },
        {
          name: 'Pad Quente',
          instrument: 'pad', timbreFormula: 'sine',
          pitchPercent: 25, pitchFormula: 'harmony',
          durationPercent: 90, durationFormula: 'drone',
          intensityPercent: 55, dynamicsFormula: 'sine'
        }
      ]
    },
    vento: {
      id: 'vento',
      name: 'Vento & Seca',
      color: '#c9a86a',
      description: 'Vento do Deserto + Tambor em Primos/TM + Sino esparso',
      bpm: 70,
      globalFormula: 'thue',
      globalScale: 'min_pent',
      modules: [
        {
          name: 'Vento do Deserto',
          instrument: 'vento', timbreFormula: 'thue',
          pitchPercent: 48, pitchFormula: 'thue',
          durationPercent: 92, durationFormula: 'drone',
          intensityPercent: 64, dynamicsFormula: 'sine'
        },
        {
          name: 'Tambor em Primos/TM',
          instrument: 'tambor', timbreFormula: 'thue',
          pitchPercent: 22, pitchFormula: 'thue',
          durationPercent: 20, durationFormula: 'primes',
          intensityPercent: 70, dynamicsFormula: 'thue'
        },
        {
          name: 'Sino Esparso',
          instrument: 'sino', timbreFormula: 'sqrt2',
          pitchPercent: 82, pitchFormula: 'sqrt2',
          durationPercent: 80, durationFormula: 'primes',
          intensityPercent: 50, dynamicsFormula: 'phi'
        }
      ]
    }
  };

  // Arranjo neutro de partida quando a biblioteca está vazia (não é item da lista).
  const DEFAULT_ARRANGEMENT = {
    name: 'Arranjo Atual',
    bpm: 74,
    volume: 75,
    globalFormula: 'phi',
    globalScale: 'lydian',
    modules: [
      { name: 'Sino de Vento', instrument: 'sino', timbreFormula: 'phi', pitchPercent: 78, pitchFormula: 'phi', durationPercent: 56, durationFormula: 'beatty', intensityPercent: 62, dynamicsFormula: 'sine' },
      { name: 'Harpa / Cítara', instrument: 'harpa', timbreFormula: 'e', pitchPercent: 58, pitchFormula: 'harmony', durationPercent: 48, durationFormula: 'e', intensityPercent: 56, dynamicsFormula: 'phi' },
      { name: 'Pad / Drone Quente', instrument: 'pad', timbreFormula: 'sine', pitchPercent: 28, pitchFormula: 'harmony', durationPercent: 84, durationFormula: 'drone', intensityPercent: 52, dynamicsFormula: 'sine' }
    ]
  };

  function midiToFreq(midi) {
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  function midiToName(midi) {
    const name = NOTE_NAMES[((midi % 12) + 12) % 12];
    const octave = Math.floor(midi / 12) - 1;
    return `${name}${octave}`;
  }

  function buildScaleMidi(rootMidi, intervals, octaves = 2) {
    const out = [];
    for (let oct = 0; oct < octaves; oct++) {
      for (const step of intervals) {
        out.push(rootMidi + oct * 12 + step);
      }
    }
    out.push(rootMidi + octaves * 12);
    return out;
  }

  function romanDegreeLabel(degIdx, scaleLen) {
    if (scaleLen === 5) {
      return ['I', 'II', 'III', 'V', 'VI'][degIdx % 5];
    }
    return ['I', 'ii', 'iii', 'IV', 'V', 'vi', 'VII'][degIdx % 7];
  }

  // =========================================================================
  // 3. ZERO-CLICK WEB AUDIO SYNTHESIS ENGINE
  // =========================================================================

  class DewKeeperAudioEngine {
    constructor() {
      this.ctx = null;
      this.masterLPF = null;
      this.compressor = null;
      this.masterGain = null;
      this.analyser = null;
      this.delaySend = null;
      this.delayL = null;
      this.delayR = null;
      this.convolver = null;
      this.reverbGain = null;
      this.timeData = null;
      this.initialized = false;
    }

    ensureContext() {
      if (this.initialized) return;
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      const ctx = new AudioCtx();
      this.ctx = ctx;

      this.masterLPF = ctx.createBiquadFilter();
      this.masterLPF.type = 'lowpass';
      this.masterLPF.frequency.value = 6000;
      this.masterLPF.Q.value = 0.55;

      this.compressor = ctx.createDynamicsCompressor();
      this.compressor.threshold.value = -16;
      this.compressor.knee.value = 18;
      this.compressor.ratio.value = 3.5;
      this.compressor.attack.value = 0.015;
      this.compressor.release.value = 0.22;

      this.masterGain = ctx.createGain();
      this.masterGain.gain.value = 0.75 * 0.85;

      this.analyser = ctx.createAnalyser();
      this.analyser.fftSize = 2048;
      this.analyser.smoothingTimeConstant = 0.82;
      this.timeData = new Uint8Array(this.analyser.fftSize);

      this.masterLPF.connect(this.compressor);
      this.compressor.connect(this.masterGain);
      this.masterGain.connect(this.analyser);
      this.analyser.connect(ctx.destination);

      // Stereo feedback delay
      this.delaySend = ctx.createGain();
      this.delaySend.gain.value = 0.24;
      this.delayL = ctx.createDelay(2.5);
      this.delayR = ctx.createDelay(2.5);
      this.delayL.delayTime.value = 0.375;
      this.delayR.delayTime.value = 0.5;

      const fbL = ctx.createGain();
      const fbR = ctx.createGain();
      fbL.gain.value = 0.26;
      fbR.gain.value = 0.24;

      const dampL = ctx.createBiquadFilter();
      const dampR = ctx.createBiquadFilter();
      dampL.type = 'lowpass';
      dampR.type = 'lowpass';
      dampL.frequency.value = 2200;
      dampR.frequency.value = 1950;

      const merger = ctx.createChannelMerger(2);
      this.delaySend.connect(this.delayL);
      this.delaySend.connect(this.delayR);

      this.delayL.connect(dampL);
      dampL.connect(fbR);
      fbR.connect(this.delayR);
      dampL.connect(merger, 0, 0);

      this.delayR.connect(dampR);
      dampR.connect(fbL);
      fbL.connect(this.delayL);
      dampR.connect(merger, 0, 1);

      const delayWet = ctx.createGain();
      delayWet.gain.value = 0.45;
      merger.connect(delayWet);
      delayWet.connect(this.masterLPF);

      // Synthetic ConvolverNode reverb
      this.convolver = ctx.createConvolver();
      this.convolver.buffer = this._buildSoftImpulse(ctx, 2.5);
      this.reverbGain = ctx.createGain();
      this.reverbGain.gain.value = 0.34;
      this.convolver.connect(this.reverbGain);
      this.reverbGain.connect(this.masterLPF);

      // Pre-built noise buffer for wind/breath transients
      this.noiseBuffer = this._buildPinkNoiseBuffer(ctx, 3);
      this.initialized = true;
    }

    _buildSoftImpulse(ctx, seconds) {
      const length = Math.floor(ctx.sampleRate * seconds);
      const buffer = ctx.createBuffer(2, length, ctx.sampleRate);
      for (let ch = 0; ch < 2; ch++) {
        const data = buffer.getChannelData(ch);
        let lp = 0;
        for (let i = 0; i < length; i++) {
          const t = i / length;
          const onset = Math.min(1, i / (ctx.sampleRate * 0.025));
          const decay = Math.pow(1 - t, 2.5);
          const white = Math.random() * 2 - 1;
          lp = lp * 0.82 + white * 0.18;
          data[i] = lp * onset * decay * 0.55;
        }
      }
      return buffer;
    }

    _buildPinkNoiseBuffer(ctx, seconds) {
      const length = Math.floor(ctx.sampleRate * seconds);
      const buf = ctx.createBuffer(1, length, ctx.sampleRate);
      const ch = buf.getChannelData(0);
      let b0 = 0, b1 = 0, b2 = 0;
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.997 * b0 + white * 0.029;
        b1 = 0.985 * b1 + white * 0.032;
        b2 = 0.950 * b2 + white * 0.048;
        ch[i] = (b0 + b1 + b2 + white * 0.04) * 0.45;
      }
      return buf;
    }

    async resume() {
      this.ensureContext();
      if (this.ctx.state === 'suspended') {
        await this.ctx.resume();
      }
    }

    setVolume(vol01) {
      if (!this.initialized) return;
      const t = this.ctx.currentTime;
      const target = Math.max(0.0001, vol01 * 0.85);
      this.masterGain.gain.cancelScheduledValues(t);
      this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), t);
      this.masterGain.gain.linearRampToValueAtTime(target, t + 0.03);
    }

    syncTempo(bpm) {
      if (!this.initialized) return;
      const t = this.ctx.currentTime;
      const beatSec = 60 / bpm;
      this.delayL.delayTime.setTargetAtTime(Math.min(1.6, beatSec * 0.75), t, 0.08);
      this.delayR.delayTime.setTargetAtTime(Math.min(2.0, beatSec * 1.0), t, 0.08);
    }

    _connectVoice(node, dryLevel = 0.82, fxLevel = 0.36) {
      const dry = this.ctx.createGain();
      dry.gain.value = dryLevel;
      node.connect(dry);
      dry.connect(this.masterLPF);

      const fx = this.ctx.createGain();
      fx.gain.value = fxLevel;
      node.connect(fx);
      fx.connect(this.delaySend);
      fx.connect(this.convolver);
    }

    playInstrument(instrument, { freq, chordFreqs, durationSec, gain, brightness, pan = 0 }) {
      if (!this.initialized || this.ctx.state !== 'running') return;
      switch (instrument) {
        case 'flauta': return this._playClayFlute(freq, durationSec, gain, brightness, pan);
        case 'kalimba': return this._playKalimba(freq, durationSec, gain, brightness, pan);
        case 'harpa': return this._playHarpPluck(freq, durationSec, gain, brightness, pan);
        case 'sino': return this._playWindBell(freq, durationSec, gain, brightness, pan);
        case 'pad': return this._playWarmPad(chordFreqs || [freq, freq * 1.5, freq * 1.25], durationSec, gain, brightness, pan);
        case 'tambor': return this._playClayDrum(freq, gain, brightness, pan);
        case 'vento': return this._playDesertWind(freq, durationSec, gain, brightness, pan);
      }
    }

    _playClayFlute(freq, dur, gainLevel, bright, panVal) {
      const ctx = this.ctx;
      const t = ctx.currentTime;
      const attack = Math.max(0.025, Math.min(0.09, dur * 0.22));
      const release = Math.max(0.18, dur * 0.95);

      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);

      const harm = ctx.createOscillator();
      harm.type = 'sine';
      harm.frequency.setValueAtTime(freq * 2, t);
      const harmGain = ctx.createGain();
      harmGain.gain.value = 0.08 + bright * 0.16;

      const vibrato = ctx.createOscillator();
      vibrato.type = 'sine';
      vibrato.frequency.value = 4.6;
      const vibGain = ctx.createGain();
      vibGain.gain.value = freq * 0.0045;
      vibrato.connect(vibGain);
      vibGain.connect(osc.frequency);

      const cutoff = 950 + bright * 2100;
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(cutoff * 0.72, t);
      filter.frequency.linearRampToValueAtTime(cutoff, t + attack);
      filter.frequency.exponentialRampToValueAtTime(Math.max(420, cutoff * 0.45), t + attack + release);

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, t);
      env.gain.linearRampToValueAtTime(Math.max(0.001, gainLevel), t + attack);
      env.gain.exponentialRampToValueAtTime(0.0001, t + attack + release);

      const panner = ctx.createStereoPanner();
      panner.pan.value = panVal;

      osc.connect(filter);
      harm.connect(harmGain);
      harmGain.connect(filter);
      filter.connect(env);
      env.connect(panner);
      this._connectVoice(panner, 0.82, 0.38);

      const stopAt = t + attack + release + 0.04;
      osc.start(t);
      harm.start(t);
      vibrato.start(t);
      osc.stop(stopAt);
      harm.stop(stopAt);
      vibrato.stop(stopAt);
    }

    _playKalimba(freq, dur, gainLevel, bright, panVal) {
      const ctx = this.ctx;
      const t = ctx.currentTime;
      const attack = 0.012;
      const release = Math.max(0.24, Math.min(0.65, dur * 0.8));

      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);

      const tine = ctx.createOscillator();
      tine.type = 'triangle';
      tine.frequency.setValueAtTime(freq * 2.98, t);
      const tineGain = ctx.createGain();
      tineGain.gain.setValueAtTime(0.0001, t);
      tineGain.gain.linearRampToValueAtTime(0.09 + bright * 0.2, t + attack);
      tineGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.085);

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1400 + bright * 3000, t);

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, t);
      env.gain.linearRampToValueAtTime(Math.max(0.001, gainLevel), t + attack);
      env.gain.exponentialRampToValueAtTime(0.0001, t + attack + release);

      const panner = ctx.createStereoPanner();
      panner.pan.value = panVal;

      osc.connect(filter);
      tine.connect(tineGain);
      tineGain.connect(filter);
      filter.connect(env);
      env.connect(panner);
      this._connectVoice(panner, 0.80, 0.40);

      const stopAt = t + attack + release + 0.04;
      osc.start(t);
      tine.start(t);
      osc.stop(stopAt);
      tine.stop(stopAt);
    }

    _playHarpPluck(freq, dur, gainLevel, bright, panVal) {
      const ctx = this.ctx;
      const t = ctx.currentTime;
      const attack = 0.014;
      const release = Math.max(0.55, Math.min(1.4, dur * 1.15));

      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1400 + bright * 3200, t);
      filter.frequency.exponentialRampToValueAtTime(420 + bright * 480, t + release);

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, t);
      env.gain.linearRampToValueAtTime(Math.max(0.001, gainLevel), t + attack);
      env.gain.exponentialRampToValueAtTime(0.0001, t + attack + release);

      const panner = ctx.createStereoPanner();
      panner.pan.value = panVal;

      osc.connect(filter);
      filter.connect(env);
      env.connect(panner);
      this._connectVoice(panner, 0.78, 0.45);

      osc.start(t);
      osc.stop(t + attack + release + 0.04);
    }

    _playWindBell(freq, dur, gainLevel, bright, panVal) {
      const ctx = this.ctx;
      const t = ctx.currentTime;
      const attack = 0.015;
      const release = Math.max(0.75, Math.min(1.7, dur * 1.25));

      const body = ctx.createOscillator();
      body.type = 'sine';
      body.frequency.setValueAtTime(freq, t);

      const shimmer = ctx.createOscillator();
      shimmer.type = 'sine';
      shimmer.frequency.setValueAtTime(freq * 2.0, t);
      const shimGain = ctx.createGain();
      shimGain.gain.setValueAtTime(0.0001, t);
      shimGain.gain.linearRampToValueAtTime(0.12 + bright * 0.22, t + attack);
      shimGain.gain.exponentialRampToValueAtTime(0.0001, t + Math.min(0.6, release * 0.55));

      const overtone = ctx.createOscillator();
      overtone.type = 'sine';
      overtone.frequency.setValueAtTime(freq * 2.756, t);
      const overGain = ctx.createGain();
      overGain.gain.setValueAtTime(0.0001, t);
      overGain.gain.linearRampToValueAtTime(0.04 + bright * 0.08, t + attack);
      overGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.28);

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, t);
      env.gain.linearRampToValueAtTime(Math.max(0.001, gainLevel), t + attack);
      env.gain.exponentialRampToValueAtTime(0.0001, t + attack + release);

      const panner = ctx.createStereoPanner();
      panner.pan.value = panVal;

      body.connect(env);
      shimmer.connect(shimGain);
      shimGain.connect(env);
      overtone.connect(overGain);
      overGain.connect(env);
      env.connect(panner);
      this._connectVoice(panner, 0.72, 0.56);

      const stopAt = t + attack + release + 0.04;
      body.start(t);
      shimmer.start(t);
      overtone.start(t);
      body.stop(stopAt);
      shimmer.stop(stopAt);
      overtone.stop(stopAt);
    }

    _playWarmPad(freqs, dur, gainLevel, bright, panVal) {
      const ctx = this.ctx;
      const t = ctx.currentTime;
      const attack = Math.max(0.22, Math.min(0.55, dur * 0.28));
      const release = Math.max(1.2, dur * 1.1);

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 540 + bright * 950;

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, t);
      env.gain.linearRampToValueAtTime(Math.max(0.001, gainLevel * 0.52), t + attack);
      env.gain.exponentialRampToValueAtTime(0.0001, t + attack + release);

      const panner = ctx.createStereoPanner();
      panner.pan.value = panVal;

      filter.connect(env);
      env.connect(panner);
      this._connectVoice(panner, 0.76, 0.48);

      const stopAt = t + attack + release + 0.05;
      for (const f of freqs) {
        const o = ctx.createOscillator();
        o.type = 'sine';
        o.frequency.setValueAtTime(f, t);
        o.detune.value = (Math.random() - 0.5) * 9;
        o.connect(filter);
        o.start(t);
        o.stop(stopAt);
      }
    }

    _playClayDrum(scaleFreq, gainLevel, bright, panVal) {
      const ctx = this.ctx;
      const t = ctx.currentTime;
      const attack = 0.012;
      const release = 0.16;

      // Keep clay drum grounded in natural low percussion body (90-240 Hz)
      let drumFreq = scaleFreq;
      while (drumFreq > 240) drumFreq *= 0.5;
      while (drumFreq < 88) drumFreq *= 2;

      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(drumFreq, t);
      osc.frequency.exponentialRampToValueAtTime(Math.max(42, drumFreq * 0.44), t + 0.095);

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, t);
      env.gain.linearRampToValueAtTime(Math.max(0.001, gainLevel * 1.2), t + attack);
      env.gain.exponentialRampToValueAtTime(0.0001, t + attack + release);

      // Organic slap transient modulated by brightness
      const slapSrc = ctx.createBufferSource();
      slapSrc.buffer = this.noiseBuffer;
      const slapFilter = ctx.createBiquadFilter();
      slapFilter.type = 'bandpass';
      slapFilter.frequency.value = 700 + bright * 1400;
      slapFilter.Q.value = 1.8;
      const slapEnv = ctx.createGain();
      slapEnv.gain.setValueAtTime(0.0001, t);
      slapEnv.gain.linearRampToValueAtTime(Math.max(0.001, gainLevel * (0.14 + bright * 0.25)), t + attack);
      slapEnv.gain.exponentialRampToValueAtTime(0.0001, t + 0.055);

      const panner = ctx.createStereoPanner();
      panner.pan.value = panVal;

      osc.connect(env);
      env.connect(panner);
      slapSrc.connect(slapFilter);
      slapFilter.connect(slapEnv);
      slapEnv.connect(panner);
      this._connectVoice(panner, 0.90, 0.18);

      const stopAt = t + attack + release + 0.04;
      osc.start(t);
      slapSrc.start(t);
      osc.stop(stopAt);
      slapSrc.stop(stopAt);
    }

    _playDesertWind(scaleFreq, dur, gainLevel, bright, panVal) {
      const ctx = this.ctx;
      const t = ctx.currentTime;
      const attack = Math.max(0.14, Math.min(0.45, dur * 0.3));
      const release = Math.max(0.55, dur * 0.95);

      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      src.loop = true;

      const centerFreq = Math.min(1350, Math.max(240, scaleFreq));
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(centerFreq * 0.85, t);
      filter.frequency.linearRampToValueAtTime(centerFreq * (1.05 + bright * 0.45), t + attack);
      filter.frequency.exponentialRampToValueAtTime(Math.max(200, centerFreq * 0.78), t + attack + release);
      filter.Q.value = 1.8 + bright * 2.2;

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, t);
      env.gain.linearRampToValueAtTime(Math.max(0.001, gainLevel * 0.72), t + attack);
      env.gain.exponentialRampToValueAtTime(0.0001, t + attack + release);

      const panner = ctx.createStereoPanner();
      panner.pan.value = panVal;

      src.connect(filter);
      filter.connect(env);
      env.connect(panner);
      this._connectVoice(panner, 0.75, 0.52);

      const stopAt = t + attack + release + 0.05;
      src.start(t, Math.random() * 1.5);
      src.stop(stopAt);
    }
  }

  // =========================================================================
  // 4. MODULAR ORCHESTRATION STATE & HARMONIC MAESTRO
  // =========================================================================

  const audio = new DewKeeperAudioEngine();

  const state = {
    playing: false,
    bpm: 74,
    volume: 75,
    globalFormula: 'phi',
    globalScale: 'lydian',
    activePreset: '',
    maestroStep: 0,
    chordRootDeg: 0,
    chordTones: [0, 2, 4],
    chordLabel: 'I · D',
    modules: []
  };

  let nextModuleUid = 1;
  let maestroGen = createGenerator(state.globalFormula);
  let maestroBeatAccum = 0;
  let schedulerTimerId = null;
  let lastTickMs = 0;

  function createModuleInstance(cfg = {}) {
    const id = `mod_${nextModuleUid++}`;
    const inst = INSTRUMENTS[cfg.instrument] ? cfg.instrument : 'flauta';
    const fallbackPitch = cfg.register === 'grave' ? 28 : cfg.register === 'agudo' ? 78 : 58;
    const fallbackDur = cfg.durationTendency === 'curto' ? 24 : cfg.durationTendency === 'longo' ? 80 : 48;
    const fallbackInt = cfg.intensity !== undefined ? Math.round(cfg.intensity * 100) : 62;
    const pitchPercent = clampPercent(cfg.pitchPercent !== undefined ? cfg.pitchPercent : fallbackPitch, 58);
    const durationPercent = clampPercent(cfg.durationPercent !== undefined ? cfg.durationPercent : fallbackDur, 48);
    const intensityPercent = clampPercent(cfg.intensityPercent !== undefined ? cfg.intensityPercent : fallbackInt, 62);
    const mod = {
      id,
      name: cfg.name || INSTRUMENTS[inst].name,
      enabled: cfg.enabled !== undefined ? cfg.enabled : true,
      solo: Boolean(cfg.solo),
      instrument: inst,
      timbreFormula: cfg.timbreFormula || 'pi',
      pitchPercent,
      pitchFormula: cfg.pitchFormula || 'pi',
      durationPercent,
      durationFormula: cfg.durationFormula || 'beatty',
      intensityPercent,
      intensity: intensityPercent / 100,
      dynamicsFormula: cfg.dynamicsFormula || 'sine',
      // Runtime state (independent generators & telemetry)
      stepCount: 0,
      scaleIdx: 0,
      nextTriggerInSec: 0,
      lastNote: '—',
      lastDurLabel: durationPercentToBadge(durationPercent),
      lastDynLabel: intensityToMarking(intensityPercent / 100),
      recentValues: [],
      gens: {}
    };
    resetModuleGenerators(mod);
    return mod;
  }

  function resetModuleGenerators(mod) {
    const intervals = SCALES[state.globalScale].intervals;
    const fullScale = getFullScaleNotes(intervals);
    const targetMidi = 62 + pitchPercentToOctaveOffset(mod.pitchPercent) * 12;
    mod.stepCount = 0;
    mod.scaleIdx = getClosestScaleIndex(fullScale, targetMidi);
    mod.nextTriggerInSec = 0;
    mod.lastNote = '—';
    mod.lastDurLabel = mod.durationFormula === 'drone' ? 'Pedal' : durationPercentToBadge(mod.durationPercent);
    mod.lastDynLabel = intensityToMarking(mod.intensityPercent / 100);
    mod.recentValues = [];
    mod.gens = {
      timbre: createGenerator(mod.timbreFormula),
      pitch: createGenerator(mod.pitchFormula),
      duration: createGenerator(mod.durationFormula),
      dynamics: createGenerator(mod.dynamicsFormula)
    };
  }

  function intensityToMarking(val01) {
    if (val01 < 0.145) return 'ppp';
    if (val01 < 0.275) return 'pp';
    if (val01 < 0.405) return 'p';
    if (val01 < 0.545) return 'mp';
    if (val01 < 0.685) return 'mf';
    if (val01 < 0.815) return 'f';
    if (val01 < 0.925) return 'ff';
    return 'fff';
  }

  function updateMaestroHarmony(advance = false) {
    const scaleObj = SCALES[state.globalScale];
    const scaleLen = scaleObj.intervals.length;

    if (advance) {
      const val = maestroGen.next();
      state.maestroStep += 1;
      if (state.globalFormula === 'static') {
        state.chordRootDeg = 0;
      } else if (state.globalFormula === 'thue') {
        state.chordRootDeg = val === 1 ? (scaleLen === 5 ? 3 : 4) : 0;
      } else {
        // Pleasant tonal gravity anchored around I, IV, V, vi/iii
        const tonalPool = scaleLen === 5 ? [0, 0, 2, 3, 4, 0, 3, 2, 4, 0] : [0, 0, 3, 4, 5, 1, 3, 4, 2, 0];
        state.chordRootDeg = tonalPool[val % 10];
      }
    } else {
      state.chordRootDeg = state.chordRootDeg % scaleLen;
    }

    const r = state.chordRootDeg;
    if (scaleLen === 5) {
      state.chordTones = [r, (r + 1) % 5, (r + 3) % 5];
    } else {
      state.chordTones = [r, (r + 2) % 7, (r + 4) % 7];
    }

    const rootMidi = 62 + scaleObj.intervals[r];
    const rootNote = NOTE_NAMES[((rootMidi % 12) + 12) % 12];
    const roman = romanDegreeLabel(r, scaleLen);
    state.chordLabel = `${roman} · ${rootNote}`;
  }

  function getFullScaleNotes(intervals) {
    // Spans D2 (MIDI 38, -2 octaves from D4=62) through D7 (MIDI 98)
    return buildScaleMidi(38, intervals, 5);
  }

  function getClosestScaleIndex(scaleMidi, targetMidi) {
    let bestIdx = 0;
    let bestDist = Infinity;
    for (let i = 0; i < scaleMidi.length; i++) {
      const dist = Math.abs(scaleMidi[i] - targetMidi);
      if (dist < bestDist) {
        bestDist = dist;
        bestIdx = i;
      }
    }
    return bestIdx;
  }

  function isModuleAudible(mod) {
    if (!mod.enabled) return false;
    const anySolo = state.modules.some((m) => m.solo && m.enabled);
    return anySolo ? mod.solo : true;
  }

  function stepModule(mod) {
    const scaleObj = SCALES[state.globalScale];
    const intervals = scaleObj.intervals;
    const scaleLen = intervals.length;
    const fullScale = getFullScaleNotes(intervals);
    const beatSec = 60 / state.bpm;
    const tendMult = durationPercentToMultiplier(mod.durationPercent);

    // 1. Evaluate Duration & Gate
    let stepBeats = tendMult;
    let shouldTrigger = true;
    let durTag = '';

    if (mod.durationFormula === 'beatty') {
      const b = mod.gens.duration.beattyAt(mod.stepCount);
      stepBeats = tendMult * (b === 2 ? 1.35 : 0.75);
      durTag = `B${b}`;
    } else if (mod.durationFormula === 'thue') {
      const bit = mod.gens.duration.next();
      stepBeats = tendMult * (bit === 1 ? 1.5 : 0.75);
      durTag = `T${bit}`;
    } else if (mod.durationFormula === 'primes') {
      const detail = mod.gens.duration.nextDetail();
      stepBeats = tendMult * 0.5;
      shouldTrigger = detail.fired;
      durTag = detail.fired ? `P${detail.hits[0]}` : '·';
    } else if (mod.durationFormula === 'pi' || mod.durationFormula === 'e') {
      const d = mod.gens.duration.next();
      const subdivisions = [0.5, 0.75, 1.0, 1.0, 1.25, 1.5, 0.75, 1.0, 1.5, 2.0];
      stepBeats = tendMult * subdivisions[d % 10];
      durTag = String(d);
    } else if (mod.durationFormula === 'drone') {
      stepBeats = tendMult * 2.5;
      durTag = 'D';
    }

    const stepSec = Math.max(0.12, stepBeats * beatSec);
    mod.nextTriggerInSec = stepSec;
    mod.stepCount += 1;

    if (!shouldTrigger) {
      mod.lastNote = '—';
      mod.lastDurLabel = 'Pausa';
      mod.recentValues.push(durTag);
      if (mod.recentValues.length > 7) mod.recentValues.shift();
      updateModuleTelemetryDOM(mod, false);
      return;
    }

    // 2. Evaluate Timbre Brightness (0..1)
    let brightness = 0.55;
    const tf = mod.timbreFormula;
    if (tf === 'sine' || tf === 'logistic') {
      brightness = Math.min(1, Math.max(0.1, mod.gens.timbre.nextFloat()));
    } else if (tf === 'thue') {
      brightness = mod.gens.timbre.next() === 1 ? 0.86 : 0.28;
    } else if (tf === 'static') {
      brightness = 0.55;
    } else {
      brightness = 0.14 + (mod.gens.timbre.next() / 9) * 0.86;
    }

    // 3. Evaluate Pitch (5%..100% smoothly mapped across -2..+2 octaves, snapped to global scale)
    const targetMidi = 62 + pitchPercentToOctaveOffset(mod.pitchPercent) * 12;
    const anchorIdx = getClosestScaleIndex(fullScale, targetMidi);
    const halfWin = Math.max(3, Math.floor(scaleLen * 0.65));
    const minIdx = Math.max(0, anchorIdx - halfWin);
    const maxIdx = Math.min(fullScale.length - 1, anchorIdx + halfWin);
    const currentIdx = Math.max(minIdx, Math.min(maxIdx, mod.scaleIdx));

    let pitchToken = '';
    let noteIdx = currentIdx;
    const pf = mod.pitchFormula;

    if (pf === 'harmony') {
      const toneDeg = state.chordTones[mod.stepCount % state.chordTones.length];
      const candidates = [];
      for (let i = minIdx; i <= maxIdx; i++) {
        if (i % scaleLen === toneDeg) candidates.push(i);
      }
      if (candidates.length > 0) {
        const pick = (mod.stepCount % 6 >= 3 && candidates.length > 1) ? candidates[candidates.length - 1] : candidates[0];
        noteIdx = pick;
      } else {
        noteIdx = anchorIdx;
      }
      pitchToken = romanDegreeLabel(toneDeg, scaleLen);
    } else if (pf === 'thue') {
      const bit = mod.gens.pitch.next();
      const dir = bit === 1 ? 1 : -1;
      noteIdx = Math.max(minIdx, Math.min(maxIdx, currentIdx + dir));
      pitchToken = String(bit);
    } else {
      const digit = mod.gens.pitch.next();
      let nextIdx = currentIdx + DIGIT_WALK_STEPS[digit % 10];
      // Pull gently toward nearest active Maestro chord tone for harmonic cohesion
      if (mod.stepCount % 2 === 0) {
        const deg = ((nextIdx % scaleLen) + scaleLen) % scaleLen;
        if (!state.chordTones.includes(deg)) {
          const closest = state.chordTones.reduce((best, ct) => {
            return Math.abs(ct - deg) < Math.abs(best - deg) ? ct : best;
          }, state.chordTones[0]);
          nextIdx += Math.sign(closest - deg);
        }
      }
      if (nextIdx > anchorIdx + halfWin - 1) nextIdx -= 1;
      if (nextIdx < anchorIdx - halfWin + 1) nextIdx += 1;
      noteIdx = Math.max(minIdx, Math.min(maxIdx, nextIdx));
      pitchToken = String(digit);
    }

    mod.scaleIdx = noteIdx;
    const midi = fullScale[noteIdx];
    const freq = midiToFreq(midi);

    // Chord freqs for warm pad anchored smoothly to targetMidi while staying in D scale
    const rootSemi = intervals[state.chordRootDeg];
    const baseOctD = 62 + Math.round((targetMidi - 62) / 12) * 12;
    const padBaseMidi = Math.max(38, Math.min(86, baseOctD));
    const chordFreqs = state.chordTones.map((deg, idx) => {
      const baseSemi = intervals[deg] < rootSemi ? intervals[deg] + 12 : intervals[deg];
      const voicingOffset = idx === 1 ? 12 : 0; // open 10th voicing for warm blend
      return midiToFreq(padBaseMidi + baseSemi + voicingOffset);
    });

    // 4. Evaluate Dynamics (0.05..1.0 * subformula)
    let dynMod = 1.0;
    const df = mod.dynamicsFormula;
    if (df === 'sine') {
      dynMod = 0.55 + 0.45 * mod.gens.dynamics.nextFloat();
    } else if (df === 'logistic') {
      dynMod = 0.42 + 0.63 * mod.gens.dynamics.nextFloat();
    } else if (df === 'phi') {
      const b = mod.gens.dynamics.beattyAt(mod.stepCount);
      dynMod = b === 2 ? 1.0 : 0.62;
    } else if (df === 'thue') {
      dynMod = mod.gens.dynamics.next() === 1 ? 1.0 : 0.56;
    } else {
      dynMod = 1.0;
    }

    const baseIntensity = mod.intensityPercent / 100;
    mod.intensity = baseIntensity;
    const effectiveIntensity = Math.min(1.0, Math.max(0.04, baseIntensity * dynMod));
    const activeCount = Math.max(1, state.modules.filter(isModuleAudible).length);
    const headroom = 0.24 / Math.sqrt(activeCount);
    const audioGain = Math.max(0.008, effectiveIntensity * headroom);

    const durLabel = stepBeatsToDurLabel(stepBeats, mod.durationFormula);

    mod.lastNote = mod.instrument === 'pad' ? midiToName(padBaseMidi + rootSemi) : midiToName(midi);
    mod.lastDurLabel = durLabel;
    mod.lastDynLabel = intensityToMarking(effectiveIntensity);
    mod.recentValues.push(pitchToken || durTag);
    if (mod.recentValues.length > 7) mod.recentValues.shift();

    // 5. Trigger Web Audio Voice if module is audible
    const audible = isModuleAudible(mod);
    if (audible) {
      const span = Math.max(1, maxIdx - minIdx);
      const pan = (((noteIdx - minIdx) / span) - 0.5) * 0.65;
      audio.playInstrument(mod.instrument, {
        freq,
        chordFreqs,
        durationSec: stepSec,
        gain: audioGain,
        brightness,
        pan
      });
    }

    updateModuleTelemetryDOM(mod, audible);
  }

  function schedulerTick() {
    if (!state.playing) return;
    const now = performance.now();
    const dtSec = Math.min(0.1, Math.max(0, (now - lastTickMs) / 1000));
    lastTickMs = now;

    const barSec = (60 / state.bpm) * 4;
    maestroBeatAccum += dtSec;
    if (maestroBeatAccum >= barSec) {
      maestroBeatAccum -= barSec;
      updateMaestroHarmony(true);
      updateMaestroHeaderDOM();
    }

    for (const mod of state.modules) {
      mod.nextTriggerInSec -= dtSec;
      if (mod.nextTriggerInSec <= 0) {
        stepModule(mod);
      }
    }
  }

  // =========================================================================
  // 5. DOM RENDERING & CONTROLS
  // =========================================================================

  const playPauseBtn = document.getElementById('playPauseBtn');
  const playLabelEl = document.getElementById('playLabel');
  const resetBtn = document.getElementById('resetBtn');
  const bpmSlider = document.getElementById('bpmSlider');
  const bpmValueEl = document.getElementById('bpmValue');
  const volumeSlider = document.getElementById('volumeSlider');
  const volumeValueEl = document.getElementById('volumeValue');
  const globalFormulaSelect = document.getElementById('globalFormulaSelect');
  const globalScaleSelect = document.getElementById('globalScaleSelect');
  const stopBtn = document.getElementById('stopBtn');
  const btnNewArrangement = document.getElementById('btnNewArrangement');
  const activeArrangementDot = document.getElementById('activeArrangementDot');
  const activeArrangementLabel = document.getElementById('activeArrangementLabel');
  const activeArrangementName = document.getElementById('activeArrangementName');
  const autosaveStatus = document.getElementById('autosaveStatus');
  const btnEditActiveArrangement = document.getElementById('btnEditActiveArrangement');
  const arrangementDialog = document.getElementById('arrangementDialog');
  const arrangementDialogTitle = document.getElementById('arrangementDialogTitle');
  const arrangementDialogText = document.getElementById('arrangementDialogText');
  const arrangementNameInput = document.getElementById('arrangementNameInput');
  const arrangementColorOptions = document.getElementById('arrangementColorOptions');
  const arrangementCustomColor = document.getElementById('arrangementCustomColor');
  const arrangementCustomColorValue = document.getElementById('arrangementCustomColorValue');
  const arrangementFormError = document.getElementById('arrangementFormError');
  const btnConfirmArrangement = document.getElementById('btnConfirmArrangement');
  const btnCancelArrangement = document.getElementById('btnCancelArrangement');
  const btnConnectFolder = document.getElementById('btnConnectFolder');
  const btnDisconnectFolder = document.getElementById('btnDisconnectFolder');
  const folderStatusEl = document.getElementById('folderStatus');
  const btnExportPresets = document.getElementById('btnExportPresets');
  const btnImportPresets = document.getElementById('btnImportPresets');
  const importPresetsInput = document.getElementById('importPresetsInput');
  const presetStatusMsg = document.getElementById('presetStatusMsg');
  const arrangementList = document.getElementById('arrangementList');
  const btnRestoreExamples = document.getElementById('btnRestoreExamples');
  const deleteConfirmDialog = document.getElementById('deleteConfirmDialog');
  const deleteDialogText = document.getElementById('deleteDialogText');
  const btnDownloadAndDelete = document.getElementById('btnDownloadAndDelete');
  const btnDeleteOnly = document.getElementById('btnDeleteOnly');
  const btnCancelDelete = document.getElementById('btnCancelDelete');
  const chordTextEl = document.getElementById('chordText');
  const maestroTextEl = document.getElementById('maestroText');
  const maestroStepBadgeEl = document.getElementById('maestroStepBadge');
  const moduleCountBadgeEl = document.getElementById('moduleCountBadge');
  const addModuleBtn = document.getElementById('addModuleBtn');
  const modulesGrid = document.getElementById('modulesGrid');
  const canvas = document.getElementById('waveformCanvas');
  const canvasCtx = canvas ? canvas.getContext('2d') : null;

  function buildOptionsHtml(options, selected) {
    return options.map(([val, label]) =>
      `<option value="${val}"${val === selected ? ' selected' : ''}>${label}</option>`
    ).join('');
  }

  const TIMBRE_FORMULAS = [
    ['pi', 'π (Spigot)'],
    ['phi', 'φ (Razão Áurea)'],
    ['e', 'e (Euler)'],
    ['sqrt2', '√2 (Raiz de 2)'],
    ['thue', 'Thue-Morse'],
    ['fib', 'Fibonacci mod 10'],
    ['sine', 'Senoidal Suave'],
    ['static', 'Cor Constante']
  ];

  const PITCH_FORMULAS = [
    ['pi', 'π (Spigot BigInt)'],
    ['phi', 'φ (Razão Áurea)'],
    ['e', 'e (Euler)'],
    ['sqrt2', '√2 (Raiz de 2)'],
    ['fib', 'Fibonacci mod 10'],
    ['thue', 'Thue-Morse'],
    ['harmony', 'Harmonia (Tônica/3ª/5ª)']
  ];

  const DURATION_FORMULAS = [
    ['beatty', 'Beatty / Sturmian (φ)'],
    ['thue', 'Thue-Morse'],
    ['primes', 'Primos (7/11/13/19)'],
    ['pi', 'π (Dígitos)'],
    ['e', 'e (Euler)'],
    ['drone', 'Sustentado / Drone']
  ];

  const DYNAMICS_FORMULAS = [
    ['sine', 'Respiração Senoidal'],
    ['phi', 'φ (Acentos Orgânicos)'],
    ['thue', 'Thue-Morse'],
    ['logistic', 'Mapa Logístico Suave (r=3.72)'],
    ['static', 'Constante Suave']
  ];

  const INSTRUMENT_OPTIONS = Object.values(INSTRUMENTS).map((i) => [i.id, i.name]);

  const STORAGE_KEY = 'audio_suite_arrangements_v1';
  const LEGACY_STORAGE_KEY = 'dewfall_music_lab_presets_v1';
  const REMOVED_BUILTINS_KEY = 'audio_suite_removed_builtins_v1';
  const ACTIVE_ARRANGEMENT_KEY = 'audio_suite_active_arrangement_v1';
  const DEFAULT_ARRANGEMENT_COLOR = '#5cc8b4';
  const ARRANGEMENT_COLORS = [
    ['#e8a849', 'Âmbar'],
    ['#5cc8b4', 'Verde-água'],
    ['#e06d44', 'Coral'],
    ['#9b8cf2', 'Violeta'],
    ['#5aa7e8', 'Azul'],
    ['#e87fb0', 'Rosa'],
    ['#76c873', 'Verde'],
    ['#b8b0a4', 'Cinza quente']
  ];
  const VALID_GLOBAL_FORMULAS = new Set(Object.keys(GLOBAL_FORMULA_INFO));
  const VALID_SCALES = new Set(Object.keys(SCALES));
  const VALID_INSTRUMENTS = new Set(Object.keys(INSTRUMENTS));
  const VALID_TIMBRE_FORMULAS = new Set(TIMBRE_FORMULAS.map(([k]) => k));
  const VALID_PITCH_FORMULAS = new Set(PITCH_FORMULAS.map(([k]) => k));
  const VALID_DURATION_FORMULAS = new Set(DURATION_FORMULAS.map(([k]) => k));
  const VALID_DYNAMICS_FORMULAS = new Set(DYNAMICS_FORMULAS.map(([k]) => k));

  function syncLibraryRowStates() {
    if (!arrangementList) return;
    for (const row of arrangementList.querySelectorAll('.arrangement-row')) {
      const isActive = row.dataset.presetId === state.activePreset;
      const isPlayingRow = isActive && state.playing;
      row.classList.toggle('active', isActive);
      row.classList.toggle('playing', isPlayingRow);
      const playBtn = row.querySelector('[data-action="play"]');
      if (playBtn) {
        playBtn.textContent = isPlayingRow ? 'Parar' : 'Tocar';
        const name = row.dataset.presetName || 'arranjo';
        playBtn.title = isPlayingRow ? `Parar ${name}` : `Tocar ${name}`;
        playBtn.setAttribute('aria-label', playBtn.title);
      }
    }
  }

  function updateTransportDOM() {
    playPauseBtn.classList.toggle('playing', state.playing);
    playLabelEl.textContent = state.playing ? 'Pausar' : 'Tocar';
    if (stopBtn) stopBtn.disabled = !state.playing;
    syncLibraryRowStates();
  }

  function updateMaestroHeaderDOM() {
    const scaleName = SCALES[state.globalScale].name;
    const fInfo = GLOBAL_FORMULA_INFO[state.globalFormula];
    document.documentElement.style.setProperty('--active-accent', SCALES[state.globalScale].accent);
    chordTextEl.textContent = `Acorde: ${state.chordLabel} (${scaleName})`;
    maestroTextEl.textContent = `Gravidade: ${fInfo.label}`;
    maestroStepBadgeEl.textContent = `Compasso ${state.maestroStep + 1} · Grau ${state.chordLabel.split(' · ')[0]}`;
    bpmValueEl.textContent = `${state.bpm} BPM`;
    bpmSlider.value = String(state.bpm);
    volumeValueEl.textContent = `${state.volume}%`;
    volumeSlider.value = String(state.volume);
    globalFormulaSelect.value = state.globalFormula;
    globalScaleSelect.value = state.globalScale;

    syncLibraryRowStates();
    syncActiveArrangementDOM();
  }

  function updateModuleTelemetryDOM(mod, flashed) {
    const card = modulesGrid.querySelector(`[data-module-id="${mod.id}"]`);
    if (!card) return;
    const noteEl = card.querySelector('[data-role="note"]');
    const durEl = card.querySelector('[data-role="dur"]');
    const dynEl = card.querySelector('[data-role="dyn"]');
    const streamEl = card.querySelector('[data-role="stream"]');
    if (noteEl) noteEl.textContent = mod.lastNote;
    if (durEl) durEl.textContent = mod.lastDurLabel;
    if (dynEl) dynEl.textContent = mod.lastDynLabel;
    if (streamEl) {
      streamEl.innerHTML = mod.recentValues.length === 0
        ? '<span class="mini-digit">—</span>'
        : mod.recentValues.map((v, i) =>
          `<span class="mini-digit${i === mod.recentValues.length - 1 ? ' now' : ''}">${v}</span>`
        ).join('');
    }
    if (flashed) {
      card.classList.add('pulse');
      window.setTimeout(() => card.classList.remove('pulse'), 140);
    }
  }

  function renderModules() {
    const audibleCount = state.modules.filter(isModuleAudible).length;
    moduleCountBadgeEl.textContent = `${audibleCount} de ${state.modules.length} ${state.modules.length === 1 ? 'módulo ativo' : 'módulos ativos'}`;

    if (state.modules.length === 0) {
      modulesGrid.innerHTML = '<div class="empty-modules">Bancada limpa. Clique em <strong>+ Adicionar Módulo</strong> para começar a montar o som deste arranjo.</div>';
      return;
    }

    modulesGrid.innerHTML = state.modules.map((mod) => {
      const accent = (INSTRUMENTS[mod.instrument] || INSTRUMENTS.flauta).accent;
      const audible = isModuleAudible(mod);
      const digitsHtml = mod.recentValues.length === 0
        ? '<span class="mini-digit">—</span>'
        : mod.recentValues.map((v, i) =>
          `<span class="mini-digit${i === mod.recentValues.length - 1 ? ' now' : ''}">${v}</span>`
        ).join('');

      return `
        <article class="module-card ${audible ? 'sounding' : 'muted'}" data-module-id="${mod.id}" style="--mod-accent: ${accent}">
          <div class="module-top">
            <div class="module-ident">
              <span class="module-dot"></span>
              <span class="module-title">${escapeHtml(mod.name)}</span>
            </div>
            <div class="module-actions">
              <button class="chip-btn ${mod.enabled ? 'on' : ''}" data-action="toggle-mute" type="button">${mod.enabled ? 'Ativo' : 'Mudo'}</button>
              <button class="chip-btn ${mod.solo ? 'solo-on' : ''}" data-action="toggle-solo" type="button">Solo</button>
              <button class="chip-btn danger" data-action="remove" type="button" title="Remover módulo">Remover</button>
            </div>
          </div>

          <div class="telemetry-strip">
            <div class="telemetry-badges">
              <span class="t-badge note" data-role="note">${mod.lastNote}</span>
              <span class="t-badge" data-role="dur">${mod.lastDurLabel}</span>
              <span class="t-badge dyn" data-role="dyn">${mod.lastDynLabel}</span>
            </div>
            <div class="mini-stream" data-role="stream">${digitsHtml}</div>
          </div>

          <div class="acoustic-grid">
            <div class="param-box">
              <div class="param-title">
                <span>1. Timbre</span>
                <span class="param-sub">Cor sonora</span>
              </div>
              <select data-field="instrument">${buildOptionsHtml(INSTRUMENT_OPTIONS, mod.instrument)}</select>
              <div class="subformula-label">Subfórmula de Cor/Brilho</div>
              <select data-field="timbreFormula">${buildOptionsHtml(TIMBRE_FORMULAS, mod.timbreFormula)}</select>
            </div>

            <div class="param-box">
              <div class="param-title">
                <span>2. Altura</span>
                <span class="param-sub">5%–100%</span>
              </div>
              <div class="range-readout">
                <span class="range-val" data-role="pitchVal">${mod.pitchPercent}%</span>
                <span class="musical-readout" data-role="pitchLabel">${pitchPercentToLabel(mod.pitchPercent)}</span>
              </div>
              <input type="range" min="5" max="100" step="1" value="${mod.pitchPercent}" data-field="pitchPercent" />
              <div class="range-ticks"><span>Sub-grave</span><span aria-hidden="true">↔</span><span>Piccolo</span></div>
              <div class="subformula-label">Subfórmula de Altura</div>
              <select data-field="pitchFormula">${buildOptionsHtml(PITCH_FORMULAS, mod.pitchFormula)}</select>
            </div>

            <div class="param-box">
              <div class="param-title">
                <span>3. Duração</span>
                <span class="param-sub">5%–100%</span>
              </div>
              <div class="range-readout">
                <span class="range-val" data-role="durationVal">${mod.durationPercent}%</span>
                <span class="musical-readout" data-role="durationLabel">${durationPercentToLabel(mod.durationPercent)}</span>
              </div>
              <input type="range" min="5" max="100" step="1" value="${mod.durationPercent}" data-field="durationPercent" />
              <div class="range-ticks"><span>Curto</span><span aria-hidden="true">↔</span><span>Longo</span></div>
              <div class="subformula-label">Subfórmula de Duração</div>
              <select data-field="durationFormula">${buildOptionsHtml(DURATION_FORMULAS, mod.durationFormula)}</select>
            </div>

            <div class="param-box">
              <div class="param-title">
                <span>4. Intensidade</span>
                <span class="param-sub">5%–100%</span>
              </div>
              <div class="range-readout">
                <span class="range-val" data-role="intensityVal">${mod.intensityPercent}%</span>
                <span class="musical-readout" data-role="intensityLabel">${intensityPercentToLabel(mod.intensityPercent)}</span>
              </div>
              <input type="range" min="5" max="100" step="1" value="${mod.intensityPercent}" data-field="intensityPercent" />
              <div class="range-ticks"><span>ppp</span><span aria-hidden="true">↔</span><span>fff</span></div>
              <div class="subformula-label">Subfórmula de Dinâmica</div>
              <select data-field="dynamicsFormula">${buildOptionsHtml(DYNAMICS_FORMULAS, mod.dynamicsFormula)}</select>
            </div>
          </div>
        </article>
      `;
    }).join('');
  }

  modulesGrid.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-action]');
    if (!btn) return;
    const card = btn.closest('[data-module-id]');
    if (!card) return;
    const mod = state.modules.find((m) => m.id === card.dataset.moduleId);
    if (!mod) return;

    const action = btn.dataset.action;
    if (action === 'toggle-mute') {
      mod.enabled = !mod.enabled;
      renderModules();
      markArrangementEdited();
    } else if (action === 'toggle-solo') {
      mod.solo = !mod.solo;
      renderModules();
      markArrangementEdited();
    } else if (action === 'remove') {
      state.modules = state.modules.filter((m) => m.id !== mod.id);
      renderModules();
      markArrangementEdited();
    }
  });

  modulesGrid.addEventListener('change', (e) => {
    const field = e.target.dataset.field;
    if (!field) return;
    const card = e.target.closest('[data-module-id]');
    if (!card) return;
    const mod = state.modules.find((m) => m.id === card.dataset.moduleId);
    if (!mod) return;

    const val = e.target.value;
    if (field === 'instrument') {
      const oldDefault = INSTRUMENTS[mod.instrument].name;
      mod.instrument = val;
      if (mod.name === oldDefault) mod.name = INSTRUMENTS[val].name;
      renderModules();
    } else if (field === 'timbreFormula') {
      mod.timbreFormula = val;
      mod.gens.timbre = createGenerator(val);
    } else if (field === 'pitchFormula') {
      mod.pitchFormula = val;
      mod.gens.pitch = createGenerator(val);
    } else if (field === 'durationFormula') {
      mod.durationFormula = val;
      mod.gens.duration = createGenerator(val);
    } else if (field === 'dynamicsFormula') {
      mod.dynamicsFormula = val;
      mod.gens.dynamics = createGenerator(val);
    } else {
      return;
    }
    markArrangementEdited();
  });

  modulesGrid.addEventListener('input', (e) => {
    const field = e.target.dataset.field;
    if (field !== 'pitchPercent' && field !== 'durationPercent' && field !== 'intensityPercent') return;
    const card = e.target.closest('[data-module-id]');
    if (!card) return;
    const mod = state.modules.find((m) => m.id === card.dataset.moduleId);
    if (!mod) return;
    const pct = clampPercent(e.target.value);

    if (field === 'pitchPercent') {
      mod.pitchPercent = pct;
      const valEl = card.querySelector('[data-role="pitchVal"]');
      const lblEl = card.querySelector('[data-role="pitchLabel"]');
      if (valEl) valEl.textContent = `${pct}%`;
      if (lblEl) lblEl.textContent = pitchPercentToLabel(pct);
    } else if (field === 'durationPercent') {
      mod.durationPercent = pct;
      const valEl = card.querySelector('[data-role="durationVal"]');
      const lblEl = card.querySelector('[data-role="durationLabel"]');
      if (valEl) valEl.textContent = `${pct}%`;
      if (lblEl) lblEl.textContent = durationPercentToLabel(pct);
    } else if (field === 'intensityPercent') {
      mod.intensityPercent = pct;
      mod.intensity = pct / 100;
      const valEl = card.querySelector('[data-role="intensityVal"]');
      const lblEl = card.querySelector('[data-role="intensityLabel"]');
      if (valEl) valEl.textContent = `${pct}%`;
      if (lblEl) lblEl.textContent = intensityPercentToLabel(pct);
    }
    markArrangementEdited();
  });

  // =========================================================================
  // 6. BIBLIOTECA DE ARRANJOS (exemplos removíveis + arranjos salvos)
  // =========================================================================

  let customPresets = [];
  let removedBuiltinIds = new Set();
  let pendingDelete = null;
  let statusTimerId = null;

  function setPresetStatus(msg, isError = false) {
    if (!presetStatusMsg) return;
    presetStatusMsg.textContent = msg || '';
    presetStatusMsg.classList.toggle('is-error', Boolean(isError));
    if (statusTimerId !== null) {
      clearTimeout(statusTimerId);
      statusTimerId = null;
    }
    if (msg) {
      statusTimerId = window.setTimeout(() => {
        if (presetStatusMsg) {
          presetStatusMsg.textContent = '';
          presetStatusMsg.classList.remove('is-error');
        }
        statusTimerId = null;
      }, 4200);
    }
  }

  function sanitizeModuleConfig(raw = {}) {
    const instrument = VALID_INSTRUMENTS.has(raw.instrument) ? raw.instrument : 'flauta';
    const fallbackName = INSTRUMENTS[instrument].name;
    const rawName = typeof raw.name === 'string' ? raw.name.trim() : '';
    return {
      name: (rawName || fallbackName).slice(0, 60),
      enabled: raw.enabled !== undefined ? Boolean(raw.enabled) : true,
      solo: Boolean(raw.solo),
      instrument,
      timbreFormula: VALID_TIMBRE_FORMULAS.has(raw.timbreFormula) ? raw.timbreFormula : 'pi',
      pitchPercent: clampPercent(raw.pitchPercent, 58),
      pitchFormula: VALID_PITCH_FORMULAS.has(raw.pitchFormula) ? raw.pitchFormula : 'pi',
      durationPercent: clampPercent(raw.durationPercent, 48),
      durationFormula: VALID_DURATION_FORMULAS.has(raw.durationFormula) ? raw.durationFormula : 'beatty',
      intensityPercent: clampPercent(raw.intensityPercent, 62),
      dynamicsFormula: VALID_DYNAMICS_FORMULAS.has(raw.dynamicsFormula) ? raw.dynamicsFormula : 'sine'
    };
  }

  function generateCustomPresetId() {
    return `custom_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
  }

  function sanitizeArrangementColor(raw) {
    const value = typeof raw === 'string' ? raw.trim().toLowerCase() : '';
    return /^#[0-9a-f]{6}$/.test(value) ? value : DEFAULT_ARRANGEMENT_COLOR;
  }

  function sanitizeSavedPreset(raw = {}, idx = 0) {
    const rawName = typeof raw.name === 'string' ? raw.name.trim() : '';
    const rawId = typeof raw.id === 'string' ? raw.id.trim() : '';
    const id = rawId && !PRESETS[rawId] ? rawId : generateCustomPresetId();
    const savedAt = typeof raw.savedAt === 'string' && raw.savedAt.trim()
      ? raw.savedAt.trim()
      : new Date().toISOString();
    return {
      id,
      name: (rawName || `Arranjo Importado #${idx + 1}`).slice(0, 60),
      color: sanitizeArrangementColor(raw.color),
      savedAt,
      bpm: clampInt(raw.bpm, 45, 130, 74),
      volume: clampInt(raw.volume, 0, 100, 75),
      globalFormula: VALID_GLOBAL_FORMULAS.has(raw.globalFormula) ? raw.globalFormula : 'phi',
      globalScale: VALID_SCALES.has(raw.globalScale) ? raw.globalScale : 'lydian',
      modules: Array.isArray(raw.modules)
        ? raw.modules.filter((m) => m && typeof m === 'object').map((m) => sanitizeModuleConfig(m))
        : []
    };
  }

  function clonePreset(preset) {
    return {
      ...preset,
      modules: preset.modules.map((m) => ({ ...m }))
    };
  }

  function serializeCurrentArrangement() {
    const activeCustom = customPresets.find((p) => p.id === state.activePreset);
    const currentName = activeCustom
      ? activeCustom.name
      : (state.activePreset && PRESETS[state.activePreset] ? PRESETS[state.activePreset].name : 'Arranjo Atual');
    return {
      name: currentName,
      color: sanitizeArrangementColor(activeCustom ? activeCustom.color : undefined),
      bpm: clampInt(state.bpm, 45, 130, 74),
      volume: clampInt(state.volume, 0, 100, 75),
      globalFormula: VALID_GLOBAL_FORMULAS.has(state.globalFormula) ? state.globalFormula : 'phi',
      globalScale: VALID_SCALES.has(state.globalScale) ? state.globalScale : 'lydian',
      modules: state.modules.map((m) => sanitizeModuleConfig(m))
    };
  }

  function parseSavedPresetsRaw(raw) {
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return null;
    return parsed
      .filter((item) => item && typeof item === 'object')
      .map((item, idx) => sanitizeSavedPreset(item, idx));
  }

  function readSavedPresetsFromStorage() {
    try {
      if (typeof localStorage === 'undefined' || !localStorage) return [];
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw !== null) return parseSavedPresetsRaw(raw) || [];
      // Migração única: arranjos salvos no music lab vêm pra suíte.
      const legacy = parseSavedPresetsRaw(localStorage.getItem(LEGACY_STORAGE_KEY));
      if (legacy && legacy.length > 0) {
        writeSavedPresetsToStorage(legacy);
        return legacy;
      }
      return [];
    } catch (_err) {
      return [];
    }
  }

  function readRemovedBuiltinsFromStorage() {
    try {
      if (typeof localStorage === 'undefined' || !localStorage) return new Set();
      const parsed = JSON.parse(localStorage.getItem(REMOVED_BUILTINS_KEY) || '[]');
      if (!Array.isArray(parsed)) return new Set();
      return new Set(parsed.filter((id) => typeof id === 'string' && PRESETS[id]));
    } catch (_err) {
      return new Set();
    }
  }

  function writeRemovedBuiltinsToStorage() {
    try {
      if (typeof localStorage === 'undefined' || !localStorage) return false;
      localStorage.setItem(REMOVED_BUILTINS_KEY, JSON.stringify([...removedBuiltinIds]));
      return true;
    } catch (_err) {
      return false;
    }
  }

  function visibleBuiltinPresets() {
    return Object.values(PRESETS).filter((preset) => !removedBuiltinIds.has(preset.id));
  }

  function writeSavedPresetsToStorage(presets) {
    try {
      if (typeof localStorage === 'undefined' || !localStorage) return false;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(presets));
      return true;
    } catch (_err) {
      return false;
    }
  }

  // =========================================================================
  // Pasta de verdade (File System Access API): cada arranjo seu vira um
  // JSON dentro da pasta escolhida. Sem pasta, localStorage segue sozinho
  // como reserva. O handle fica guardado em IndexedDB pra reconectar.
  // =========================================================================

  let folderHandle = null;
  let folderConnected = false;
  let folderNeedsPermission = false;
  let folderQueue = Promise.resolve();
  const arrangementFileNames = new Map();
  // Nomes .json que já existem na pasta conectada (chave em minúsculas,
  // porque no Windows "A.json" e "a.json" são o mesmo arquivo). Serve pra
  // só usar sufixo numérico quando o nome limpo já é de outro arquivo.
  const folderOccupiedFileNames = new Set();
  const FOLDER_DB_NAME = 'audio_suite_folder_v1';
  const FOLDER_DB_STORE = 'handles';
  const FOLDER_DB_KEY = 'directory';

  function folderSupported() {
    return typeof window !== 'undefined' && typeof window.showDirectoryPicker === 'function';
  }

  function getFolderStatus() {
    return {
      supported: folderSupported(),
      connected: folderConnected,
      needsPermission: folderNeedsPermission,
      folderName: folderHandle && folderHandle.name ? String(folderHandle.name) : ''
    };
  }

  function updateFolderUI() {
    const status = getFolderStatus();
    if (btnConnectFolder) {
      btnConnectFolder.hidden = !status.supported;
      btnConnectFolder.textContent = status.connected
        ? 'Trocar pasta'
        : (status.needsPermission ? 'Reconectar pasta' : 'Conectar pasta');
    }
    if (btnDisconnectFolder) {
      btnDisconnectFolder.hidden = !status.supported || (!status.connected && !status.needsPermission);
    }
    if (!folderStatusEl) return;
    folderStatusEl.classList.toggle('is-connected', status.connected);
    folderStatusEl.classList.toggle('is-pending', status.needsPermission && !status.connected);
    if (!status.supported) {
      folderStatusEl.textContent = 'Salvando só no navegador (este navegador não deixa conectar pasta)';
    } else if (status.connected) {
      folderStatusEl.textContent = `Salvando na pasta "${status.folderName}" e no navegador`;
    } else if (status.needsPermission) {
      folderStatusEl.textContent = `Pasta "${status.folderName}" aguardando permissão. Salvando só no navegador por enquanto.`;
    } else {
      folderStatusEl.textContent = 'Salvando só no navegador';
    }
  }

  function idbRequestToPromise(request) {
    return new Promise((resolve, reject) => {
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error || new Error('IndexedDB falhou.'));
    });
  }

  function openFolderDb() {
    return new Promise((resolve, reject) => {
      if (typeof indexedDB === 'undefined' || !indexedDB) {
        reject(new Error('IndexedDB indisponível.'));
        return;
      }
      const request = indexedDB.open(FOLDER_DB_NAME, 1);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(FOLDER_DB_STORE)) {
          db.createObjectStore(FOLDER_DB_STORE);
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error || new Error('IndexedDB falhou.'));
    });
  }

  async function storeFolderHandle(handle) {
    try {
      const db = await openFolderDb();
      const tx = db.transaction(FOLDER_DB_STORE, 'readwrite');
      await idbRequestToPromise(tx.objectStore(FOLDER_DB_STORE).put(handle, FOLDER_DB_KEY));
      db.close();
      return true;
    } catch (_err) {
      // Handle não clonável (ex.: mock de teste) ou IDB indisponível:
      // a pasta funciona nesta sessão, só não reconecta sozinha depois.
      return false;
    }
  }

  async function readStoredFolderHandle() {
    try {
      const db = await openFolderDb();
      const tx = db.transaction(FOLDER_DB_STORE, 'readonly');
      const handle = await idbRequestToPromise(tx.objectStore(FOLDER_DB_STORE).get(FOLDER_DB_KEY));
      db.close();
      return handle || null;
    } catch (_err) {
      return null;
    }
  }

  async function clearStoredFolderHandle() {
    try {
      const db = await openFolderDb();
      const tx = db.transaction(FOLDER_DB_STORE, 'readwrite');
      await idbRequestToPromise(tx.objectStore(FOLDER_DB_STORE).delete(FOLDER_DB_KEY));
      db.close();
    } catch (_err) { /* sem IDB: nada pra limpar */ }
  }

  async function queryFolderPermission(handle) {
    if (!handle || typeof handle.queryPermission !== 'function') return 'granted';
    try {
      return await handle.queryPermission({ mode: 'readwrite' });
    } catch (_err) {
      return 'prompt';
    }
  }

  async function requestFolderPermission(handle) {
    if (!handle || typeof handle.requestPermission !== 'function') return 'granted';
    try {
      return await handle.requestPermission({ mode: 'readwrite' });
    } catch (_err) {
      return 'denied';
    }
  }

  function isLegacyArrangementFileName(preset, fileName) {
    const safeId = String(preset.id || 'arranjo').replace(/[^a-zA-Z0-9_-]+/g, '-');
    return String(fileName || '').toLowerCase().endsWith(`--${safeId}.json`.toLowerCase());
  }

  // Nome limpo na pasta: "reshardy-amanhecer.json". O id fica só dentro
  // do JSON. Sufixo numérico ("-2", "-3") só quando o nome limpo já é
  // de outro arquivo da pasta.
  function chooseArrangementFileName(preset, releasableFileNames = []) {
    const ownFileName = arrangementFileNames.get(preset.id) || '';
    const slug = slugifyFileName(preset.name);
    // Arquivo próprio já no formato limpo (com ou sem sufixo) fica como
    // está: autosave não fica renomeando à toa.
    if (ownFileName && new RegExp(`^${slug}(-\\d+)?\\.json$`, 'i').test(ownFileName)) {
      return ownFileName;
    }
    // Cópias duplicadas do mesmo arranjo (migração) podem ser
    // sobrescritas: o nome limpo delas é reaproveitado, sem cair no -2.
    const releasable = new Set(releasableFileNames.map((name) => String(name).toLowerCase()));
    let candidate = `${slug}.json`;
    let suffix = 2;
    while (folderOccupiedFileNames.has(candidate.toLowerCase()) &&
           candidate.toLowerCase() !== ownFileName.toLowerCase() &&
           !releasable.has(candidate.toLowerCase())) {
      candidate = `${slug}-${suffix}.json`;
      suffix += 1;
    }
    return candidate;
  }

  function folderArrangementJSON(preset) {
    const item = sanitizeSavedPreset({ ...preset }, 0);
    item.id = preset.id;
    return JSON.stringify({
      format: 'audio-suite-arrangement-v1',
      exportedAt: new Date().toISOString(),
      current: item,
      savedPresets: [item]
    }, null, 2);
  }

  function parseFolderArrangementJSON(text) {
    const parsed = JSON.parse(text);
    let list = [];
    if (Array.isArray(parsed)) {
      list = parsed;
    } else if (parsed && Array.isArray(parsed.savedPresets)) {
      list = parsed.savedPresets;
    } else if (parsed && Array.isArray(parsed.modules)) {
      list = [parsed];
    }
    return list
      .filter((item) => item && typeof item === 'object' && Array.isArray(item.modules))
      .map((item, idx) => {
        const savedAtTime = typeof item.savedAt === 'string' ? Date.parse(item.savedAt) : NaN;
        return {
          preset: sanitizeSavedPreset(item, idx),
          savedAtTime: Number.isFinite(savedAtTime) ? savedAtTime : 0
        };
      });
  }

  async function readArrangementsFromFolder(handle) {
    const entries = [];
    const allJsonFileNames = [];
    let invalidCount = 0;
    const iteratorSource = typeof handle.values === 'function'
      ? handle.values()
      : (typeof handle.entries === 'function' ? handle.entries() : null);
    if (!iteratorSource) throw new Error('Não consegui listar os arquivos da pasta.');
    for await (const rawEntry of iteratorSource) {
      const entry = Array.isArray(rawEntry) ? rawEntry[1] : rawEntry;
      if (!entry || entry.kind !== 'file' || !/\.json$/i.test(entry.name || '')) continue;
      allJsonFileNames.push(entry.name);
      try {
        const file = await entry.getFile();
        const text = await file.text();
        const parsed = parseFolderArrangementJSON(text);
        for (const { preset, savedAtTime } of parsed) {
          entries.push({ preset, fileName: entry.name, presetCount: parsed.length, savedAtTime });
        }
      } catch (_err) {
        invalidCount += 1;
      }
    }
    return { entries, invalidCount, allJsonFileNames };
  }

  async function writeArrangementFile(handle, preset, releasableFileNames = []) {
    const fileName = chooseArrangementFileName(preset, releasableFileNames);
    const fileHandle = await handle.getFileHandle(fileName, { create: true });
    const writable = await fileHandle.createWritable();
    await writable.write(folderArrangementJSON(preset));
    await writable.close();
    // Só mexe no mapa da pasta atual: escrita que ficou na fila de uma
    // pasta trocada/desconectada não polui o estado da nova.
    if (handle === folderHandle) {
      const oldFileName = arrangementFileNames.get(preset.id);
      arrangementFileNames.set(preset.id, fileName);
      folderOccupiedFileNames.add(fileName.toLowerCase());
      if (oldFileName && oldFileName.toLowerCase() !== fileName.toLowerCase()) {
        try { await handle.removeEntry(oldFileName); } catch (_err) { /* arquivo antigo já saiu */ }
        folderOccupiedFileNames.delete(oldFileName.toLowerCase());
      }
    }
    return fileName;
  }

  function queueFolderWrite(preset) {
    if (!folderConnected || !folderHandle || !preset) return Promise.resolve(false);
    const snapshot = clonePreset(preset);
    const handle = folderHandle;
    folderQueue = folderQueue
      .then(() => writeArrangementFile(handle, snapshot))
      .then(() => true)
      .catch((err) => {
        setPresetStatus(`Não consegui salvar na pasta: ${err && err.message ? err.message : 'erro de escrita.'} O arranjo continua salvo no navegador.`, true);
        return false;
      });
    return folderQueue;
  }

  function queueFolderDelete(preset) {
    if (!folderConnected || !folderHandle || !preset) return Promise.resolve(false);
    const handle = folderHandle;
    folderQueue = folderQueue
      .then(async () => {
        // Resolve o nome só na hora de apagar: se a escrita dele ainda
        // estava na fila, ela roda antes e registra o arquivo certo.
        // Sem arquivo conhecido, não apaga nada: chutar o nome limpo
        // poderia apagar o arquivo de outro arranjo em colisão.
        const fileName = arrangementFileNames.get(preset.id);
        if (!fileName) return true;
        try { await handle.removeEntry(fileName); } catch (_err) { /* já não estava lá */ }
        if (handle === folderHandle) {
          arrangementFileNames.delete(preset.id);
          folderOccupiedFileNames.delete(fileName.toLowerCase());
        }
        return true;
      })
      .catch(() => false);
    return folderQueue;
  }

  // Migração ao conectar: grava o arranjo no nome limpo e só depois tira
  // as cópias antigas (nome--id.json) do mesmo id, sem duplicar.
  function queueFolderMigration(preset, extraFileNames) {
    if (!folderConnected || !folderHandle || !preset) return Promise.resolve(false);
    const snapshot = clonePreset(preset);
    const extras = [...extraFileNames];
    const handle = folderHandle;
    folderQueue = folderQueue
      .then(async () => {
        const fileName = await writeArrangementFile(handle, snapshot, extras);
        for (const extra of extras) {
          if (extra.toLowerCase() === fileName.toLowerCase()) continue;
          try { await handle.removeEntry(extra); } catch (_err) { /* já não estava lá */ }
          if (handle === folderHandle) folderOccupiedFileNames.delete(extra.toLowerCase());
        }
        return true;
      })
      .catch((err) => {
        setPresetStatus(`Não consegui renomear na pasta: ${err && err.message ? err.message : 'erro de escrita.'} O arranjo continua salvo no navegador.`, true);
        return false;
      });
    return folderQueue;
  }

  function flushFolderWrites() {
    return folderQueue;
  }

  // Pasta manda no que já existe nela; arranjo que só estava no navegador
  // entra na biblioteca e é escrito na pasta, pra nada se perder ao conectar.
  // O id dentro do JSON manda, não o nome do arquivo: cópia antiga
  // nome--id.json e cópia limpa do mesmo arranjo viram um só, com o
  // conteúdo mais novo, e a migração renomeia pra forma limpa.
  function mergeFolderArrangements(folderEntries) {
    const byId = new Map();
    for (const entry of folderEntries) {
      const group = byId.get(entry.preset.id) || [];
      group.push(entry);
      byId.set(entry.preset.id, group);
    }
    const merged = [];
    const seenIds = new Set();
    const seenNames = new Set();
    const migrations = [];
    let renamedCount = 0;
    for (const [id, group] of byId) {
      const sorted = [...group].sort((a, b) => {
        const aSingle = a.presetCount === 1 ? 0 : 1;
        const bSingle = b.presetCount === 1 ? 0 : 1;
        if (aSingle !== bSingle) return aSingle - bSingle;
        if (b.savedAtTime !== a.savedAtTime) return b.savedAtTime - a.savedAtTime;
        const aLegacy = isLegacyArrangementFileName(a.preset, a.fileName) ? 1 : 0;
        const bLegacy = isLegacyArrangementFileName(b.preset, b.fileName) ? 1 : 0;
        return aLegacy - bLegacy;
      });
      const primary = sorted[0];
      const preset = primary.preset;
      seenIds.add(id);
      seenNames.add(preset.name.trim().toLowerCase());
      merged.push(preset);
      // Arquivo com vários arranjos (backup) não é "dono" de nenhum:
      // a migração grava o arquivo próprio limpo e o backup fica.
      if (primary.presetCount === 1) {
        arrangementFileNames.set(id, primary.fileName);
      }
      const extraFileNames = sorted.slice(1)
        .filter((entry) => entry.presetCount === 1)
        .map((entry) => entry.fileName);
      const primaryLegacy = primary.presetCount === 1 &&
        isLegacyArrangementFileName(preset, primary.fileName);
      if (primary.presetCount !== 1 || primaryLegacy || extraFileNames.length > 0) {
        migrations.push({ preset, extraFileNames });
        if (primaryLegacy || extraFileNames.some((name) => isLegacyArrangementFileName(preset, name))) {
          renamedCount += 1;
        }
      }
    }
    const localOnly = [];
    for (const preset of customPresets) {
      if (seenIds.has(preset.id) || seenNames.has(preset.name.trim().toLowerCase())) continue;
      seenIds.add(preset.id);
      seenNames.add(preset.name.trim().toLowerCase());
      merged.push(preset);
      localOnly.push(preset);
    }
    customPresets = merged;
    writeSavedPresetsToStorage(customPresets);
    return { localOnly, migrations, folderCount: byId.size, renamedCount };
  }

  async function activateFolderHandle(handle) {
    await flushFolderWrites();
    const { entries, invalidCount, allJsonFileNames } = await readArrangementsFromFolder(handle);
    folderHandle = handle;
    folderConnected = true;
    folderNeedsPermission = false;
    arrangementFileNames.clear();
    folderOccupiedFileNames.clear();
    for (const fileName of allJsonFileNames) {
      folderOccupiedFileNames.add(fileName.toLowerCase());
    }
    const { localOnly, migrations, folderCount, renamedCount } = mergeFolderArrangements(entries);
    for (const { preset, extraFileNames } of migrations) queueFolderMigration(preset, extraFileNames);
    for (const preset of localOnly) queueFolderWrite(preset);
    await flushFolderWrites();
    await storeFolderHandle(handle);
    // Se o arranjo ativo sumiu na fusão (pasta tinha outro com mesmo nome),
    // descola sem mexer no som da bancada.
    if (state.activePreset && !activeCustomArrangement() && !PRESETS[state.activePreset]) {
      state.activePreset = '';
      writeActiveArrangementToStorage();
    }
    const storedActiveId = readActiveArrangementFromStorage();
    if (!activeCustomArrangement() && storedActiveId &&
        customPresets.some((preset) => preset.id === storedActiveId)) {
      loadCustomPreset(storedActiveId);
    }
    renderLibrary();
    syncActiveArrangementDOM();
    updateFolderUI();
    setPresetStatus(
      `Pasta conectada: "${handle.name}". ${folderCount} arranjo(s) carregado(s) da pasta` +
      (localOnly.length > 0 ? `, ${localOnly.length} do navegador salvo(s) nela` : '') +
      (renamedCount > 0 ? `, ${renamedCount} arquivo(s) renomeado(s) pra nome limpo` : '') +
      '.' +
      (invalidCount > 0 ? ` ${invalidCount} JSON inválido(s) ignorado(s).` : '')
    );
    return getFolderStatus();
  }

  async function connectFolderWithHandle(handle) {
    if (!handle) throw new Error('Pasta inválida.');
    let permission = await queryFolderPermission(handle);
    if (permission !== 'granted') permission = await requestFolderPermission(handle);
    if (permission !== 'granted') {
      folderHandle = handle;
      folderConnected = false;
      folderNeedsPermission = true;
      updateFolderUI();
      throw new Error('Permissão da pasta não concedida.');
    }
    return activateFolderHandle(handle);
  }

  async function connectFolder() {
    try {
      if (folderNeedsPermission && folderHandle) {
        const permission = await requestFolderPermission(folderHandle);
        if (permission === 'granted') {
          await activateFolderHandle(folderHandle);
        } else {
          updateFolderUI();
          setPresetStatus('Permissão da pasta não concedida. Salvando só no navegador por enquanto.', true);
        }
        return;
      }
      if (!folderSupported()) return;
      let handle;
      try {
        handle = await window.showDirectoryPicker({ mode: 'readwrite' });
      } catch (err) {
        if (err && err.name === 'TypeError') {
          handle = await window.showDirectoryPicker();
        } else {
          throw err;
        }
      }
      await connectFolderWithHandle(handle);
    } catch (err) {
      if (err && err.name === 'AbortError') {
        setPresetStatus('Conexão com a pasta cancelada.');
      } else {
        setPresetStatus(err && err.message ? err.message : 'Não consegui conectar a pasta.', true);
      }
      updateFolderUI();
    }
  }

  async function disconnectFolder() {
    folderHandle = null;
    folderConnected = false;
    folderNeedsPermission = false;
    arrangementFileNames.clear();
    folderOccupiedFileNames.clear();
    await clearStoredFolderHandle();
    updateFolderUI();
    setPresetStatus('Pasta desconectada. Salvando só no navegador. Os arquivos continuam na pasta.');
    return getFolderStatus();
  }

  async function initFolderConnection() {
    updateFolderUI();
    if (!folderSupported()) return getFolderStatus();
    const handle = await readStoredFolderHandle();
    if (!handle) return getFolderStatus();
    folderHandle = handle;
    const permission = await queryFolderPermission(handle);
    if (permission === 'granted') {
      try {
        return await activateFolderHandle(handle);
      } catch (_err) {
        folderConnected = false;
        folderNeedsPermission = true;
        updateFolderUI();
        return getFolderStatus();
      }
    }
    folderConnected = false;
    folderNeedsPermission = true;
    updateFolderUI();
    return getFolderStatus();
  }

  function arrangementRowHtml(preset, kind) {
    const isActive = state.activePreset === preset.id;
    const isPlayingRow = isActive && state.playing;
    const scaleLabel = (SCALES[preset.globalScale] || SCALES.lydian).name;
    const meta = kind === 'builtin' && preset.description
      ? preset.description
      : `${preset.bpm} BPM · ${scaleLabel} · ${preset.modules.length} módulo${preset.modules.length === 1 ? '' : 's'}`;
    const tag = kind === 'builtin'
      ? '<span class="arrangement-tag">Exemplo</span>'
      : '<span class="arrangement-tag mine">Meu arranjo</span>';
    const color = sanitizeArrangementColor(preset.color);
    const editBtn = kind === 'custom'
      ? `<button class="arrangement-edit" data-action="edit" type="button"
                title="Editar nome e cor de ${escapeHtml(preset.name)}"
                aria-label="Editar nome e cor de ${escapeHtml(preset.name)}">Editar</button>`
      : '';
    return `
      <div class="arrangement-row${isActive ? ' active' : ''}${isPlayingRow ? ' playing' : ''}"
           style="--arrangement-color: ${color}"
           data-preset-id="${escapeHtml(preset.id)}" data-kind="${kind}" data-preset-name="${escapeHtml(preset.name)}">
        <span class="arrangement-color-dot" aria-hidden="true"></span>
        <button class="arrangement-play" data-action="play" type="button"
                title="${isPlayingRow ? 'Parar' : 'Tocar'} ${escapeHtml(preset.name)}"
                aria-label="${isPlayingRow ? 'Parar' : 'Tocar'} ${escapeHtml(preset.name)}">${isPlayingRow ? 'Parar' : 'Tocar'}</button>
        <button class="arrangement-load" data-action="load" type="button" title="Carregar ${escapeHtml(preset.name)} pra editar">
          <span class="arrangement-name">${escapeHtml(preset.name)}</span>
          <span class="arrangement-meta">${escapeHtml(meta)}</span>
        </button>
        ${tag}
        <button class="arrangement-download" data-action="download" type="button"
                title="Baixar JSON de ${escapeHtml(preset.name)}"
                aria-label="Baixar JSON de ${escapeHtml(preset.name)}">Baixar</button>
        ${editBtn}
        <button class="arrangement-del" data-action="delete" type="button"
                title="Excluir ${escapeHtml(preset.name)}" aria-label="Excluir ${escapeHtml(preset.name)}">Excluir</button>
      </div>
    `;
  }

  function renderLibrary() {
    if (btnRestoreExamples) {
      btnRestoreExamples.hidden = removedBuiltinIds.size === 0;
    }
    if (!arrangementList) return;
    const builtins = visibleBuiltinPresets();
    if (builtins.length === 0 && customPresets.length === 0) {
      arrangementList.innerHTML = '<div class="arrangement-empty">Biblioteca vazia por aqui.<br>Clique em <strong>Novo arranjo</strong>, escolha nome e cor, e monte o som na bancada limpa. Ele salva sozinho enquanto você mexe.</div>';
      return;
    }
    arrangementList.innerHTML =
      customPresets.map((preset) => arrangementRowHtml(preset, 'custom')).join('') +
      builtins.map((preset) => arrangementRowHtml(preset, 'builtin')).join('');
  }

  // Compat: nome antigo usado no restante do arquivo.
  function renderSavedPresets() {
    renderLibrary();
  }

  function activeCustomArrangement() {
    return customPresets.find((preset) => preset.id === state.activePreset) || null;
  }

  function writeActiveArrangementToStorage() {
    try {
      if (typeof localStorage === 'undefined' || !localStorage) return;
      if (activeCustomArrangement()) {
        localStorage.setItem(ACTIVE_ARRANGEMENT_KEY, state.activePreset);
      } else {
        localStorage.removeItem(ACTIVE_ARRANGEMENT_KEY);
      }
    } catch (_err) { /* sessao sem storage: segue sem restaurar ativo */ }
  }

  function readActiveArrangementFromStorage() {
    try {
      if (typeof localStorage === 'undefined' || !localStorage) return '';
      return localStorage.getItem(ACTIVE_ARRANGEMENT_KEY) || '';
    } catch (_err) {
      return '';
    }
  }

  function syncActiveArrangementDOM() {
    if (!activeArrangementName) return;
    const custom = activeCustomArrangement();
    const builtin = !custom && state.activePreset ? PRESETS[state.activePreset] : null;
    const active = custom || builtin;
    const color = active ? sanitizeArrangementColor(active.color) : '#8a7a63';
    if (activeArrangementDot) activeArrangementDot.style.background = color;
    const wrap = document.getElementById('activeArrangement');
    if (wrap) wrap.style.setProperty('--arrangement-color', color);
    if (custom) {
      activeArrangementLabel.textContent = 'Arranjo ativo';
      activeArrangementName.textContent = custom.name;
    } else if (builtin) {
      activeArrangementLabel.textContent = 'Exemplo ativo';
      activeArrangementName.textContent = `${builtin.name} (mexer nos controles não altera o exemplo)`;
    } else {
      activeArrangementLabel.textContent = 'Nenhum arranjo ativo';
      activeArrangementName.textContent = 'Crie um novo arranjo para começar com a bancada limpa.';
    }
    if (btnEditActiveArrangement) btnEditActiveArrangement.hidden = !custom;
  }

  let autosaveTimerId = null;

  function setAutosaveStatus(msg) {
    if (autosaveStatus) autosaveStatus.textContent = msg || '';
  }

  function autosaveActiveArrangement() {
    const custom = activeCustomArrangement();
    if (!custom) return false;
    const snapshot = serializeCurrentArrangement();
    const idx = customPresets.findIndex((preset) => preset.id === custom.id);
    if (idx === -1) return false;
    customPresets[idx] = {
      ...customPresets[idx],
      ...snapshot,
      id: custom.id,
      name: custom.name,
      color: sanitizeArrangementColor(custom.color),
      savedAt: new Date().toISOString()
    };
    const storedOk = writeSavedPresetsToStorage(customPresets);
    writeActiveArrangementToStorage();
    if (folderConnected) queueFolderWrite(customPresets[idx]);
    renderLibrary();
    syncActiveArrangementDOM();
    setAutosaveStatus(storedOk
      ? (folderConnected ? `Salvo automaticamente na pasta "${folderHandle.name}"` : 'Salvo automaticamente')
      : 'Autosave indisponível nesta sessão');
    return storedOk;
  }

  function scheduleAutosave() {
    if (!activeCustomArrangement()) return;
    setAutosaveStatus('Salvando...');
    if (autosaveTimerId !== null) clearTimeout(autosaveTimerId);
    autosaveTimerId = window.setTimeout(() => {
      autosaveTimerId = null;
      autosaveActiveArrangement();
    }, 300);
  }

  // Qualquer mexida na bancada: arranjo seu salva sozinho; exemplo se descola
  // (o exemplo em si nunca é alterado).
  function markArrangementEdited() {
    if (activeCustomArrangement()) {
      scheduleAutosave();
    } else if (state.activePreset && PRESETS[state.activePreset]) {
      state.activePreset = '';
      writeActiveArrangementToStorage();
      setAutosaveStatus('');
      syncLibraryRowStates();
      syncActiveArrangementDOM();
    }
  }

  function applyArrangement(preset, activeId, syncVolume = false) {
    state.activePreset = activeId;
    state.bpm = clampInt(preset.bpm, 45, 130, 74);
    if (syncVolume && preset.volume !== undefined) {
      state.volume = clampInt(preset.volume, 0, 100, 75);
    }
    state.globalFormula = VALID_GLOBAL_FORMULAS.has(preset.globalFormula) ? preset.globalFormula : 'phi';
    state.globalScale = VALID_SCALES.has(preset.globalScale) ? preset.globalScale : 'lydian';
    state.maestroStep = 0;
    state.chordRootDeg = 0;
    maestroBeatAccum = 0;
    maestroGen = createGenerator(state.globalFormula);
    updateMaestroHarmony(false);

    state.modules = (preset.modules || []).map((m) => createModuleInstance(sanitizeModuleConfig(m)));
    if (audio.initialized) {
      audio.syncTempo(state.bpm);
      if (syncVolume) audio.setVolume(state.volume / 100);
    }
    updateMaestroHeaderDOM();
    renderModules();
    renderSavedPresets();
    writeActiveArrangementToStorage();
    syncActiveArrangementDOM();
  }

  function loadPreset(presetId) {
    const preset = PRESETS[presetId];
    if (!preset) throw new Error(`Preset desconhecido: ${presetId}`);
    if (removedBuiltinIds.has(presetId)) throw new Error(`Preset de exemplo removido: ${presetId}`);
    applyArrangement(preset, preset.id, false);
    setPresetStatus(`Carregado: "${preset.name}"`);
    return getPublicState();
  }

  function findArrangement(kind, id) {
    if (kind === 'builtin') {
      const preset = PRESETS[id];
      return preset && !removedBuiltinIds.has(id) ? preset : null;
    }
    return customPresets.find((p) => p.id === id) || null;
  }

  async function playArrangement(kind, id) {
    const preset = findArrangement(kind, id);
    if (!preset) return false;
    if (state.activePreset === id && state.playing) {
      stopPlayback();
      return true;
    }
    if (kind === 'builtin') loadPreset(id);
    else loadCustomPreset(id);
    if (!state.playing) await startPlayback();
    else syncLibraryRowStates();
    setPresetStatus(`Tocando: "${preset.name}"`);
    return true;
  }

  function deleteBuiltinPreset(id) {
    const preset = PRESETS[id];
    if (!preset || removedBuiltinIds.has(id)) return false;
    removedBuiltinIds.add(id);
    writeRemovedBuiltinsToStorage();
    if (state.activePreset === id) {
      // O som atual continua; só sai da biblioteca.
      state.activePreset = '';
      writeActiveArrangementToStorage();
      setAutosaveStatus('');
      updateMaestroHeaderDOM();
    }
    renderLibrary();
    setPresetStatus(`Exemplo removido: "${preset.name}"`);
    return true;
  }

  function restoreBuiltinPresets() {
    if (removedBuiltinIds.size === 0) return false;
    removedBuiltinIds.clear();
    writeRemovedBuiltinsToStorage();
    renderLibrary();
    setPresetStatus('Exemplos restaurados na biblioteca.');
    return true;
  }

  function slugifyFileName(name) {
    const slug = String(name || 'arranjo')
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-zA-Z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .toLowerCase();
    return slug || 'arranjo';
  }

  function downloadJSONFile(filename, json) {
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function exportArrangementJSON(kind, id) {
    const preset = findArrangement(kind, id);
    if (!preset) return null;
    const item = sanitizeSavedPreset({ ...preset, savedAt: preset.savedAt || new Date().toISOString() }, 0);
    // Id novo no backup: importar não colide com exemplo nem com o original.
    item.id = generateCustomPresetId();
    return JSON.stringify({
      format: 'audio-suite-arrangement-v1',
      exportedAt: new Date().toISOString(),
      current: item,
      savedPresets: [item]
    }, null, 2);
  }

  function downloadArrangement(kind, id) {
    // Arranjo ativo pode ter mexida ainda no debounce do autosave:
    // grava antes pra baixar o estado atual da bancada, não o anterior.
    if (kind === 'custom' && state.activePreset === id) {
      autosaveActiveArrangement();
    }
    const preset = findArrangement(kind, id);
    const json = exportArrangementJSON(kind, id);
    if (!preset || !json) return false;
    downloadJSONFile(`${slugifyFileName(preset.name)}.json`, json);
    setPresetStatus(`Baixado: "${preset.name}" (${slugifyFileName(preset.name)}.json)`);
    return true;
  }

  function requestDeleteArrangement(kind, id) {
    const preset = findArrangement(kind, id);
    if (!preset) return false;
    pendingDelete = { kind, id, name: preset.name };
    if (deleteDialogText) {
      deleteDialogText.textContent = kind === 'builtin'
        ? `Excluir o exemplo "${preset.name}" da biblioteca? Ele não volta no reload (dá pra restaurar os exemplos depois, se quiser).`
        : `Excluir seu arranjo "${preset.name}" da biblioteca?` +
          (folderConnected ? ` O arquivo dele também sai da pasta "${folderHandle.name}".` : '');
    }
    if (deleteConfirmDialog && typeof deleteConfirmDialog.showModal === 'function') {
      if (!deleteConfirmDialog.open) deleteConfirmDialog.showModal();
    } else if (window.confirm(`Excluir "${preset.name}"?`)) {
      confirmDeleteArrangement(false);
    } else {
      pendingDelete = null;
    }
    return true;
  }

  function confirmDeleteArrangement(downloadFirst) {
    if (!pendingDelete) return false;
    const { kind, id, name } = pendingDelete;
    if (downloadFirst) downloadArrangement(kind, id);
    pendingDelete = null;
    if (deleteConfirmDialog && deleteConfirmDialog.open) deleteConfirmDialog.close();
    const removed = kind === 'builtin' ? deleteBuiltinPreset(id) : deleteCustomPreset(id);
    if (removed && downloadFirst) {
      setPresetStatus(`Baixado e excluído: "${name}"`);
    }
    return removed;
  }

  function cancelDeleteArrangement() {
    pendingDelete = null;
    if (deleteConfirmDialog && deleteConfirmDialog.open) deleteConfirmDialog.close();
  }

  function nextAutoPresetName() {
    let num = customPresets.length + 1;
    while (customPresets.some((p) => p.name.trim().toLowerCase() === `meu arranjo #${num}`)) {
      num += 1;
    }
    return `Meu Arranjo #${num}`;
  }

  function saveCustomPreset(name) {
    const trimmed = typeof name === 'string' ? name.trim() : '';
    const finalName = (trimmed || nextAutoPresetName()).slice(0, 60);
    const keyLower = finalName.toLowerCase();
    const existingIdx = customPresets.findIndex((p) => p.name.trim().toLowerCase() === keyLower);
    const snapshot = serializeCurrentArrangement();

    let saved;
    if (existingIdx >= 0) {
      saved = {
        ...customPresets[existingIdx],
        ...snapshot,
        id: customPresets[existingIdx].id,
        name: finalName,
        color: sanitizeArrangementColor(customPresets[existingIdx].color),
        savedAt: new Date().toISOString()
      };
      customPresets[existingIdx] = saved;
    } else {
      let newId = generateCustomPresetId();
      while (customPresets.some((p) => p.id === newId) || PRESETS[newId]) {
        newId = generateCustomPresetId();
      }
      saved = {
        ...snapshot,
        id: newId,
        name: finalName,
        savedAt: new Date().toISOString()
      };
      customPresets.push(saved);
    }

    const storedOk = writeSavedPresetsToStorage(customPresets);
    if (folderConnected) queueFolderWrite(saved);
    state.activePreset = saved.id;
    writeActiveArrangementToStorage();
    updateMaestroHeaderDOM();
    renderSavedPresets();
    setPresetStatus(
      storedOk
        ? `${existingIdx >= 0 ? 'Atualizado' : 'Salvo'}: "${saved.name}"`
        : 'Salvo apenas na sessão (localStorage indisponível)',
      !storedOk
    );
    return clonePreset(saved);
  }

  function listCustomPresets() {
    return customPresets.map(clonePreset);
  }

  function loadCustomPreset(id) {
    const preset = customPresets.find((p) => p.id === id);
    if (!preset) return false;
    applyArrangement(preset, preset.id, true);
    setAutosaveStatus('Salvo automaticamente');
    setPresetStatus(`Carregado: "${preset.name}"`);
    return true;
  }

  function deleteCustomPreset(id) {
    const idx = customPresets.findIndex((p) => p.id === id);
    if (idx === -1) return false;
    const [removed] = customPresets.splice(idx, 1);
    writeSavedPresetsToStorage(customPresets);
    if (folderConnected) queueFolderDelete(removed);
    if (state.activePreset === id) {
      state.activePreset = '';
      writeActiveArrangementToStorage();
      setAutosaveStatus('');
      updateMaestroHeaderDOM();
    }
    renderSavedPresets();
    setPresetStatus(`Removido: "${removed.name}"`);
    return true;
  }

  function arrangementNameTaken(name, exceptId) {
    const key = name.trim().toLowerCase();
    return customPresets.some((preset) => preset.id !== exceptId && preset.name.trim().toLowerCase() === key);
  }

  function createNewArrangement(name, color) {
    const finalName = (typeof name === 'string' ? name.trim() : '').slice(0, 60);
    if (!finalName) throw new Error('Dê um nome ao arranjo.');
    if (arrangementNameTaken(finalName, null)) {
      throw new Error(`Já existe um arranjo chamado "${finalName}". Escolha outro nome.`);
    }
    let newId = generateCustomPresetId();
    while (customPresets.some((preset) => preset.id === newId) || PRESETS[newId]) {
      newId = generateCustomPresetId();
    }
    // Bancada limpa: parâmetros neutros e nenhum módulo.
    const created = {
      id: newId,
      name: finalName,
      color: sanitizeArrangementColor(color),
      savedAt: new Date().toISOString(),
      bpm: 72,
      volume: 75,
      globalFormula: 'phi',
      globalScale: 'lydian',
      modules: []
    };
    customPresets.push(created);
    const storedOk = writeSavedPresetsToStorage(customPresets);
    if (folderConnected) queueFolderWrite(created);
    stopPlayback();
    applyArrangement(created, created.id, true);
    writeActiveArrangementToStorage();
    setAutosaveStatus(storedOk ? 'Salvo automaticamente' : 'Autosave indisponível nesta sessão');
    setPresetStatus(`Novo arranjo criado: "${created.name}". Bancada limpa, adicione módulos para começar.`);
    return clonePreset(created);
  }

  function updateArrangementIdentity(id, name, color) {
    const preset = customPresets.find((item) => item.id === id);
    if (!preset) return false;
    const finalName = (typeof name === 'string' ? name.trim() : '').slice(0, 60);
    if (!finalName) throw new Error('Dê um nome ao arranjo.');
    if (arrangementNameTaken(finalName, id)) {
      throw new Error(`Já existe um arranjo chamado "${finalName}". Escolha outro nome.`);
    }
    preset.name = finalName;
    preset.color = sanitizeArrangementColor(color);
    preset.savedAt = new Date().toISOString();
    writeSavedPresetsToStorage(customPresets);
    if (folderConnected) queueFolderWrite(preset);
    renderLibrary();
    syncActiveArrangementDOM();
    setPresetStatus(`Arranjo atualizado: "${preset.name}"`);
    return clonePreset(preset);
  }

  // Modalzinho de novo arranjo / editar nome e cor.
  let arrangementDialogMode = { type: 'new', id: null };
  let arrangementDialogColor = DEFAULT_ARRANGEMENT_COLOR;

  function buildArrangementColorOptions() {
    if (!arrangementColorOptions || arrangementColorOptions.childElementCount > 0) return;
    arrangementColorOptions.innerHTML = ARRANGEMENT_COLORS.map(([hex, label]) => `
      <label class="color-option" title="${label}">
        <input type="radio" name="arrangementColor" value="${hex}" aria-label="Cor ${label}" />
        <span class="color-swatch" style="background: ${hex}" aria-hidden="true"></span>
        <span class="color-option-name">${label}</span>
      </label>
    `).join('');
    arrangementColorOptions.addEventListener('change', (e) => {
      if (e.target.name !== 'arrangementColor') return;
      arrangementDialogColor = sanitizeArrangementColor(e.target.value);
      if (arrangementCustomColor) arrangementCustomColor.value = arrangementDialogColor;
      if (arrangementCustomColorValue) arrangementCustomColorValue.textContent = arrangementDialogColor;
    });
  }

  function setArrangementDialogColor(color) {
    arrangementDialogColor = sanitizeArrangementColor(color);
    buildArrangementColorOptions();
    if (arrangementColorOptions) {
      for (const radio of arrangementColorOptions.querySelectorAll('input[name="arrangementColor"]')) {
        radio.checked = radio.value === arrangementDialogColor;
      }
    }
    if (arrangementCustomColor) arrangementCustomColor.value = arrangementDialogColor;
    if (arrangementCustomColorValue) arrangementCustomColorValue.textContent = arrangementDialogColor;
  }

  function setArrangementFormError(msg) {
    if (!arrangementFormError) return;
    arrangementFormError.textContent = msg || '';
    arrangementFormError.hidden = !msg;
  }

  function openArrangementDialog(mode, preset) {
    arrangementDialogMode = mode;
    buildArrangementColorOptions();
    setArrangementFormError('');
    if (mode.type === 'edit' && preset) {
      arrangementDialogTitle.textContent = 'Editar nome e cor';
      arrangementDialogText.textContent = 'Troque o nome e a cor deste arranjo. O som continua como está.';
      btnConfirmArrangement.textContent = 'Salvar nome e cor';
      arrangementNameInput.value = preset.name;
      setArrangementDialogColor(preset.color);
    } else {
      arrangementDialogTitle.textContent = 'Novo arranjo';
      arrangementDialogText.textContent = 'Escolha um nome e uma cor. A bancada começa limpa e o arranjo já entra salvo na biblioteca.';
      btnConfirmArrangement.textContent = 'Criar arranjo';
      arrangementNameInput.value = nextAutoPresetName();
      setArrangementDialogColor(ARRANGEMENT_COLORS[customPresets.length % ARRANGEMENT_COLORS.length][0]);
    }
    if (arrangementDialog && typeof arrangementDialog.showModal === 'function') {
      if (!arrangementDialog.open) arrangementDialog.showModal();
    }
    window.setTimeout(() => {
      arrangementNameInput.focus();
      arrangementNameInput.select();
    }, 30);
  }

  function closeArrangementDialog() {
    if (arrangementDialog && arrangementDialog.open) arrangementDialog.close();
  }

  function confirmArrangementDialog() {
    const name = arrangementNameInput ? arrangementNameInput.value : '';
    try {
      if (arrangementDialogMode.type === 'edit') {
        updateArrangementIdentity(arrangementDialogMode.id, name, arrangementDialogColor);
      } else {
        createNewArrangement(name, arrangementDialogColor);
      }
    } catch (err) {
      setArrangementFormError(err && err.message ? err.message : 'Não consegui salvar o arranjo.');
      return false;
    }
    closeArrangementDialog();
    return true;
  }

  function exportPresetsJSON() {
    return JSON.stringify({
      format: 'audio-suite-v1',
      exportedAt: new Date().toISOString(),
      current: serializeCurrentArrangement(),
      savedPresets: listCustomPresets()
    }, null, 2);
  }

  function isPresetLike(obj) {
    return Boolean(obj && typeof obj === 'object' && Array.isArray(obj.modules));
  }

  function importPresetsJSON(jsonStr) {
    let parsed;
    try {
      parsed = typeof jsonStr === 'string' ? JSON.parse(jsonStr) : jsonStr;
    } catch (_err) {
      throw new Error('JSON inválido.');
    }

    let incomingList = [];
    let currentCandidate = null;

    if (Array.isArray(parsed)) {
      incomingList = parsed.filter(isPresetLike).map((item, idx) => sanitizeSavedPreset(item, idx));
    } else if (parsed && typeof parsed === 'object') {
      if (Array.isArray(parsed.savedPresets)) {
        incomingList = parsed.savedPresets.filter(isPresetLike).map((item, idx) => sanitizeSavedPreset(item, idx));
      } else if (isPresetLike(parsed)) {
        incomingList = [sanitizeSavedPreset(parsed, 0)];
      }
      if (isPresetLike(parsed.current)) {
        currentCandidate = sanitizeSavedPreset(parsed.current, 0);
      }
    }

    if (incomingList.length === 0 && !currentCandidate) {
      throw new Error('Nenhum arranjo válido encontrado no JSON.');
    }

    const mergedEntries = [];
    for (const incoming of incomingList) {
      const nameLower = incoming.name.trim().toLowerCase();
      const matchIdx = customPresets.findIndex(
        (p) => p.id === incoming.id || p.name.trim().toLowerCase() === nameLower
      );
      if (matchIdx >= 0) {
        const updated = {
          ...incoming,
          id: customPresets[matchIdx].id
        };
        customPresets[matchIdx] = updated;
        mergedEntries.push(updated);
      } else {
        let uniqueId = incoming.id;
        while (customPresets.some((p) => p.id === uniqueId) || PRESETS[uniqueId]) {
          uniqueId = generateCustomPresetId();
        }
        const added = { ...incoming, id: uniqueId };
        customPresets.push(added);
        mergedEntries.push(added);
      }
    }

    writeSavedPresetsToStorage(customPresets);
    if (folderConnected) {
      for (const entry of mergedEntries) queueFolderWrite(entry);
    }

    if (mergedEntries.length > 0) {
      loadCustomPreset(mergedEntries[0].id);
    } else if (currentCandidate) {
      applyArrangement(currentCandidate, '', true);
    } else {
      renderSavedPresets();
    }

    const importedCount = mergedEntries.length;
    setPresetStatus(
      importedCount > 0
        ? `Importado(s): ${importedCount} arranjo(s)`
        : 'Arranjo atual importado'
    );
    return {
      importedCount,
      totalSaved: customPresets.length
    };
  }

  customPresets = readSavedPresetsFromStorage();
  removedBuiltinIds = readRemovedBuiltinsFromStorage();

  function addModule(customConfig = null) {
    const rotation = [
      { instrument: 'flauta', pitchPercent: 60, pitchFormula: 'pi', durationPercent: 50, durationFormula: 'beatty', timbreFormula: 'pi', intensityPercent: 64, dynamicsFormula: 'sine' },
      { instrument: 'kalimba', pitchPercent: 78, pitchFormula: 'phi', durationPercent: 26, durationFormula: 'thue', timbreFormula: 'phi', intensityPercent: 58, dynamicsFormula: 'phi' },
      { instrument: 'harpa', pitchPercent: 56, pitchFormula: 'harmony', durationPercent: 48, durationFormula: 'e', timbreFormula: 'e', intensityPercent: 60, dynamicsFormula: 'logistic' },
      { instrument: 'sino', pitchPercent: 84, pitchFormula: 'sqrt2', durationPercent: 78, durationFormula: 'primes', timbreFormula: 'sqrt2', intensityPercent: 52, dynamicsFormula: 'sine' },
      { instrument: 'pad', pitchPercent: 28, pitchFormula: 'harmony', durationPercent: 88, durationFormula: 'drone', timbreFormula: 'sine', intensityPercent: 54, dynamicsFormula: 'sine' },
      { instrument: 'tambor', pitchPercent: 22, pitchFormula: 'thue', durationPercent: 20, durationFormula: 'primes', timbreFormula: 'thue', intensityPercent: 66, dynamicsFormula: 'thue' },
      { instrument: 'vento', pitchPercent: 48, pitchFormula: 'fib', durationPercent: 90, durationFormula: 'drone', timbreFormula: 'thue', intensityPercent: 58, dynamicsFormula: 'sine' }
    ];
    const template = customConfig || rotation[state.modules.length % rotation.length];
    const mod = createModuleInstance(template);
    state.modules.push(mod);
    updateMaestroHeaderDOM();
    renderModules();
    markArrangementEdited();
    return serializeModule(mod);
  }

  function resetAllSequences() {
    maestroGen = createGenerator(state.globalFormula);
    state.maestroStep = 0;
    state.chordRootDeg = 0;
    maestroBeatAccum = 0;
    updateMaestroHarmony(false);
    for (const mod of state.modules) {
      resetModuleGenerators(mod);
    }
    updateMaestroHeaderDOM();
    renderModules();
  }

  function stopPlayback() {
    if (!state.playing) {
      updateTransportDOM();
      return getPublicState();
    }
    state.playing = false;
    if (schedulerTimerId !== null) {
      clearInterval(schedulerTimerId);
      schedulerTimerId = null;
    }
    updateTransportDOM();
    return getPublicState();
  }

  async function startPlayback() {
    if (state.playing) return getPublicState();
    await audio.resume();
    audio.setVolume(state.volume / 100);
    audio.syncTempo(state.bpm);
    state.playing = true;
    updateTransportDOM();
    lastTickMs = performance.now();
    for (const mod of state.modules) {
      if (mod.nextTriggerInSec <= 0) mod.nextTriggerInSec = 0;
    }
    schedulerTick();
    schedulerTimerId = window.setInterval(schedulerTick, 30);
    return getPublicState();
  }

  async function togglePlay() {
    return state.playing ? stopPlayback() : startPlayback();
  }

  playPauseBtn.addEventListener('click', () => { togglePlay(); });
  if (stopBtn) stopBtn.addEventListener('click', () => { stopPlayback(); });
  resetBtn.addEventListener('click', () => { resetAllSequences(); });
  addModuleBtn.addEventListener('click', () => { addModule(); });

  bpmSlider.addEventListener('input', (e) => {
    state.bpm = Number(e.target.value);
    bpmValueEl.textContent = `${state.bpm} BPM`;
    if (audio.initialized) audio.syncTempo(state.bpm);
    markArrangementEdited();
  });

  volumeSlider.addEventListener('input', (e) => {
    state.volume = Number(e.target.value);
    volumeValueEl.textContent = `${state.volume}%`;
    if (audio.initialized) audio.setVolume(state.volume / 100);
    markArrangementEdited();
  });

  globalFormulaSelect.addEventListener('change', (e) => {
    state.globalFormula = e.target.value;
    maestroGen = createGenerator(state.globalFormula);
    state.maestroStep = 0;
    state.chordRootDeg = 0;
    maestroBeatAccum = 0;
    updateMaestroHarmony(false);
    updateMaestroHeaderDOM();
    markArrangementEdited();
  });

  globalScaleSelect.addEventListener('change', (e) => {
    state.globalScale = e.target.value;
    updateMaestroHarmony(false);
    updateMaestroHeaderDOM();
    markArrangementEdited();
  });

  if (btnNewArrangement) {
    btnNewArrangement.addEventListener('click', () => {
      openArrangementDialog({ type: 'new', id: null }, null);
    });
  }
  if (btnConnectFolder) {
    btnConnectFolder.addEventListener('click', () => { connectFolder(); });
  }
  if (btnDisconnectFolder) {
    btnDisconnectFolder.addEventListener('click', () => { disconnectFolder(); });
  }
  if (btnEditActiveArrangement) {
    btnEditActiveArrangement.addEventListener('click', () => {
      const custom = activeCustomArrangement();
      if (custom) openArrangementDialog({ type: 'edit', id: custom.id }, custom);
    });
  }
  if (btnConfirmArrangement) {
    btnConfirmArrangement.addEventListener('click', () => { confirmArrangementDialog(); });
  }
  if (btnCancelArrangement) {
    btnCancelArrangement.addEventListener('click', () => { closeArrangementDialog(); });
  }
  if (arrangementNameInput) {
    arrangementNameInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        confirmArrangementDialog();
      }
    });
    arrangementNameInput.addEventListener('input', () => { setArrangementFormError(''); });
  }
  if (arrangementCustomColor) {
    arrangementCustomColor.addEventListener('input', (e) => {
      arrangementDialogColor = sanitizeArrangementColor(e.target.value);
      if (arrangementCustomColorValue) arrangementCustomColorValue.textContent = arrangementDialogColor;
      if (arrangementColorOptions) {
        for (const radio of arrangementColorOptions.querySelectorAll('input[name="arrangementColor"]')) {
          radio.checked = radio.value === arrangementDialogColor;
        }
      }
    });
  }
  if (arrangementDialog) {
    arrangementDialog.addEventListener('click', (e) => {
      const rect = arrangementDialog.getBoundingClientRect();
      const inside = e.clientX >= rect.left && e.clientX <= rect.right &&
        e.clientY >= rect.top && e.clientY <= rect.bottom;
      if (!inside) closeArrangementDialog();
    });
  }

  if (btnExportPresets) {
    btnExportPresets.addEventListener('click', () => {
      downloadJSONFile('audio-suite-arranjos.json', exportPresetsJSON());
      setPresetStatus('Backup baixado: audio-suite-arranjos.json');
    });
  }

  if (btnImportPresets && importPresetsInput) {
    btnImportPresets.addEventListener('click', () => {
      importPresetsInput.value = '';
      importPresetsInput.click();
    });

    importPresetsInput.addEventListener('change', () => {
      const file = importPresetsInput.files && importPresetsInput.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          importPresetsJSON(String(reader.result || ''));
        } catch (err) {
          setPresetStatus(err && err.message ? err.message : 'Erro ao importar JSON.', true);
        }
      };
      reader.onerror = () => {
        setPresetStatus('Falha ao ler arquivo JSON.', true);
      };
      reader.readAsText(file, 'utf-8');
    });
  }

  if (arrangementList) {
    arrangementList.addEventListener('click', (e) => {
      const actionBtn = e.target.closest('[data-action]');
      const row = e.target.closest('.arrangement-row');
      if (!row || !actionBtn) return;
      const id = row.dataset.presetId;
      const kind = row.dataset.kind;
      if (!id || !kind) return;
      if (actionBtn.dataset.action === 'download') {
        downloadArrangement(kind, id);
      } else if (actionBtn.dataset.action === 'delete') {
        requestDeleteArrangement(kind, id);
      } else if (actionBtn.dataset.action === 'edit') {
        const preset = findArrangement(kind, id);
        if (preset && kind === 'custom') openArrangementDialog({ type: 'edit', id }, preset);
      } else if (actionBtn.dataset.action === 'play') {
        playArrangement(kind, id);
      } else if (actionBtn.dataset.action === 'load') {
        if (kind === 'builtin') loadPreset(id);
        else loadCustomPreset(id);
      }
    });
  }

  if (btnRestoreExamples) {
    btnRestoreExamples.addEventListener('click', () => { restoreBuiltinPresets(); });
  }

  if (btnDownloadAndDelete) {
    btnDownloadAndDelete.addEventListener('click', () => { confirmDeleteArrangement(true); });
  }
  if (btnDeleteOnly) {
    btnDeleteOnly.addEventListener('click', () => { confirmDeleteArrangement(false); });
  }
  if (btnCancelDelete) {
    btnCancelDelete.addEventListener('click', () => { cancelDeleteArrangement(); });
  }
  if (deleteConfirmDialog) {
    deleteConfirmDialog.addEventListener('close', () => { pendingDelete = null; });
    deleteConfirmDialog.addEventListener('click', (e) => {
      // Clique no fundo (backdrop) cancela.
      const rect = deleteConfirmDialog.getBoundingClientRect();
      const inside = e.clientX >= rect.left && e.clientX <= rect.right &&
        e.clientY >= rect.top && e.clientY <= rect.bottom;
      if (!inside) cancelDeleteArrangement();
    });
  }

  // =========================================================================
  // 7. LIVE CANVAS 2D WAVEFORM OSCILLOSCOPE
  // =========================================================================

  function renderWaveform() {
    if (!canvas || !canvasCtx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect ? canvas.getBoundingClientRect() : { width: 460, height: 112 };
    const targetW = Math.max(240, Math.floor((rect.width || 460) * dpr));
    const targetH = Math.max(90, Math.floor((rect.height || 112) * dpr));
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }

    const w = canvas.width;
    const h = canvas.height;
    canvasCtx.clearRect(0, 0, w, h);

    canvasCtx.strokeStyle = 'rgba(235, 198, 147, 0.08)';
    canvasCtx.lineWidth = 1 * dpr;
    canvasCtx.beginPath();
    canvasCtx.moveTo(0, h / 2);
    canvasCtx.lineTo(w, h / 2);
    canvasCtx.stroke();

    const accent = SCALES[state.globalScale].accent;
    canvasCtx.strokeStyle = accent;
    canvasCtx.lineWidth = 2.1 * dpr;
    canvasCtx.beginPath();

    if (audio.initialized && audio.analyser && state.playing) {
      audio.analyser.getByteTimeDomainData(audio.timeData);
      const len = audio.timeData.length;
      const slice = w / len;
      for (let i = 0; i < len; i++) {
        const v = audio.timeData[i] / 128.0;
        const y = (v * h) / 2;
        const x = i * slice;
        if (i === 0) canvasCtx.moveTo(x, y);
        else canvasCtx.lineTo(x, y);
      }
    } else {
      const now = (typeof performance !== 'undefined' ? performance.now() : Date.now()) * 0.0018;
      for (let x = 0; x <= w; x += 3) {
        const norm = x / w;
        const y = h / 2 + Math.sin(norm * Math.PI * 4 + now) * (h * 0.06) * Math.sin(norm * Math.PI);
        if (x === 0) canvasCtx.moveTo(x, y);
        else canvasCtx.lineTo(x, y);
      }
    }
    canvasCtx.stroke();
    if (typeof requestAnimationFrame === 'function') {
      requestAnimationFrame(renderWaveform);
    }
  }

  // =========================================================================
  // 8. API PÚBLICA DA SUÍTE (debug e verificação)
  // =========================================================================

  function serializeModule(mod) {
    return {
      id: mod.id,
      name: mod.name,
      enabled: mod.enabled,
      solo: mod.solo,
      audible: isModuleAudible(mod),
      instrument: mod.instrument,
      timbreFormula: mod.timbreFormula,
      pitchPercent: mod.pitchPercent,
      pitchLabel: pitchPercentToLabel(mod.pitchPercent),
      pitchFormula: mod.pitchFormula,
      durationPercent: mod.durationPercent,
      durationLabel: durationPercentToLabel(mod.durationPercent),
      durationFormula: mod.durationFormula,
      intensityPercent: mod.intensityPercent,
      intensityLabel: intensityPercentToLabel(mod.intensityPercent),
      intensity: mod.intensity,
      dynamicsFormula: mod.dynamicsFormula,
      stepCount: mod.stepCount,
      lastNote: mod.lastNote,
      lastDurLabel: mod.lastDurLabel,
      lastDynLabel: mod.lastDynLabel,
      recentValues: [...mod.recentValues]
    };
  }

  function getPublicState() {
    return {
      playing: state.playing,
      bpm: state.bpm,
      volume: state.volume,
      globalFormula: state.globalFormula,
      globalScale: state.globalScale,
      activePreset: state.activePreset,
      activeArrangement: (() => {
        const custom = activeCustomArrangement();
        if (custom) return { id: custom.id, name: custom.name, color: sanitizeArrangementColor(custom.color), kind: 'custom' };
        const builtin = state.activePreset ? PRESETS[state.activePreset] : null;
        return builtin ? { id: builtin.id, name: builtin.name, color: sanitizeArrangementColor(builtin.color), kind: 'builtin' } : null;
      })(),
      removedBuiltinPresets: [...removedBuiltinIds],
      folder: getFolderStatus(),
      savedCount: customPresets.length,
      maestroStep: state.maestroStep,
      chordRootDeg: state.chordRootDeg,
      chordTones: [...state.chordTones],
      chordLabel: state.chordLabel,
      modules: state.modules.map(serializeModule)
    };
  }

  const publicApi = {
    getSequenceSample(formula, count = 15) {
      const gen = createGenerator(formula);
      const digits = [];
      for (let i = 0; i < count; i++) {
        digits.push(gen.next());
      }
      return {
        formula,
        count,
        digits,
        joined: digits.join('')
      };
    },
    loadPreset(id) {
      return loadPreset(id);
    },
    getModules() {
      return state.modules.map(serializeModule);
    },
    addModule(cfg) {
      return addModule(cfg);
    },
    togglePlay() {
      return togglePlay();
    },
    getState() {
      return getPublicState();
    },
    saveCustomPreset(name) {
      return saveCustomPreset(name);
    },
    createNewArrangement(name, color) {
      return createNewArrangement(name, color);
    },
    updateArrangementIdentity(id, name, color) {
      return updateArrangementIdentity(id, name, color);
    },
    listCustomPresets() {
      return listCustomPresets();
    },
    loadCustomPreset(id) {
      return loadCustomPreset(id);
    },
    deleteCustomPreset(id) {
      return deleteCustomPreset(id);
    },
    exportPresetsJSON() {
      return exportPresetsJSON();
    },
    importPresetsJSON(jsonStr) {
      return importPresetsJSON(jsonStr);
    },
    playArrangement(kind, id) {
      return playArrangement(kind, id);
    },
    stop() {
      return stopPlayback();
    },
    deleteBuiltinPreset(id) {
      return deleteBuiltinPreset(id);
    },
    restoreBuiltinPresets() {
      return restoreBuiltinPresets();
    },
    listBuiltinPresets() {
      return visibleBuiltinPresets().map((p) => ({ id: p.id, name: p.name }));
    },
    requestDeleteArrangement(kind, id) {
      return requestDeleteArrangement(kind, id);
    },
    exportArrangementJSON(kind, id) {
      return exportArrangementJSON(kind, id);
    },
    downloadArrangement(kind, id) {
      return downloadArrangement(kind, id);
    },
    folder: {
      getStatus() {
        return getFolderStatus();
      },
      connect() {
        return connectFolder();
      },
      connectWithHandle(handle) {
        return connectFolderWithHandle(handle);
      },
      disconnect() {
        return disconnectFolder();
      },
      flushWrites() {
        return flushFolderWrites();
      }
    }
  };
  window.__AUDIO_SUITE__ = publicApi;
  window.__MUSIC_LAB__ = publicApi;

  // Boot: volta pro arranjo seu que estava ativo; senão exemplo inicial se
  // ainda estiver na biblioteca; biblioteca vazia cai no arranjo neutro.
  const storedActiveId = readActiveArrangementFromStorage();
  if (storedActiveId && customPresets.some((preset) => preset.id === storedActiveId)) {
    loadCustomPreset(storedActiveId);
  } else if (!removedBuiltinIds.has('amanhecer')) {
    loadPreset('amanhecer');
  } else if (customPresets.length > 0) {
    loadCustomPreset(customPresets[0].id);
  } else if (visibleBuiltinPresets().length > 0) {
    loadPreset(visibleBuiltinPresets()[0].id);
  } else {
    applyArrangement(DEFAULT_ARRANGEMENT, '', true);
  }
  renderLibrary();
  updateTransportDOM();
  // Reconecta na pasta guardada, se o navegador deixar sem clique novo.
  initFolderConnection();
  if (typeof requestAnimationFrame === 'function') {
    requestAnimationFrame(renderWaveform);
  }
})();
