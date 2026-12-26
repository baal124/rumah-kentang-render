// "Uang di Botol Air Mineral" — satir fiktif, Pak Darma karangan, penyidik generik tanpa logo.
// Voice 120,60 dtk, 3618 frame @30fps. Gerak HIDUP + zoom bermakna (bal), karakter full-body utuh termasuk saat zoom.
import { M, camFromKeys, idle, blinkAt, q, clamp, lerp, ramp } from './motion.js';
export const FPS = 30, TOTAL = 3888, DECK = 0; // +270 frame adegan ditangkap (bal)
export const SHOTS = [
  { id: 'hook', a: 0, b: 185, light: 'interior' }, { id: 'sederhana', a: 186, b: 324, light: 'interior' },
  { id: 'kaya', a: 325, b: 444, light: 'day' }, { id: 'tetangga', a: 445, b: 619, light: 'day' },
  { id: 'malam', a: 620, b: 710, light: 'night' }, { id: 'sambut', a: 711, b: 849, light: 'interior' },
  { id: 'ruangan', a: 850, b: 990, light: 'interior' }, { id: 'gudangbuka', a: 991, b: 1071, light: 'warehouse' },
  { id: 'kardus', a: 1072, b: 1238, light: 'warehouse' }, { id: 'stoktamu', a: 1239, b: 1346, light: 'warehouse' },
  { id: 'kocok', a: 1347, b: 1492, light: 'warehouse' }, { id: 'isiuang', a: 1493, b: 1623, light: 'warehouse' },
  { id: 'botollain', a: 1624, b: 1819, light: 'warehouse' }, { id: 'gunungan', a: 1820, b: 1973, light: 'warehouse' },
  { id: 'pandang', a: 1974, b: 2129, light: 'warehouse' }, { id: 'miliar', a: 2130, b: 2218, light: 'warehouse' },
  { id: 'pucat', a: 2219, b: 2380, light: 'warehouse' }, { id: 'tanya', a: 2381, b: 2511, light: 'warehouse' },
  { id: 'titipan', a: 2512, b: 2671, light: 'warehouse' }, { id: 'lupa', a: 2672, b: 2781, light: 'warehouse' },
  { id: 'pembantu', a: 2782, b: 2896, light: 'warehouse' }, { id: 'hampirbuang', a: 2897, b: 3050, light: 'warehouse' },
  { id: 'getir', a: 3051, b: 3206, light: 'warehouse' }, { id: 'sapu', a: 3207, b: 3401, light: 'warehouse' },
  { id: 'ditangkap', a: 3402, b: 3671, light: 'warehouse' },
  { id: 'mejamakan', a: 3672, b: 3887, light: 'interior' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
const ease = (f, a, b) => M.smooth(ramp(f, a, b));
export const LIGHTS = {
  day: { az: 118, el: 46, sky: '#d8ecf7', ground: '#7a7a5e', hemi: 1.4, sun: '#fff0d8', sunI: 2.35, fog: '#d9e8f0', fogNear: 60, fogFar: 460, skyTop: '#3f80d4', skyHor: '#d6e8f2', sunDisc: '#fff3c4', sunSize: 0.012, sat: 1.12, vig: 0.18, shadowExt: 18 },
  night: { az: 200, el: 38, sky: '#5a6a9a', ground: '#3a3a4a', hemi: 0.95, sun: '#b8c8ff', sunI: 1.15, fog: '#2a3450', fogNear: 40, fogFar: 380, skyTop: '#16224a', skyHor: '#3a4a7a', sunDisc: '#000000', sunSize: 0, sat: 1.05, vig: 0.3, shadowExt: 18 },
  interior: { az: 120, el: 52, sky: '#fff2dd', ground: '#8a7a62', hemi: 1.55, sun: '#ffe8c4', sunI: 1.9, fog: '#e8dcc4', fogNear: 55, fogFar: 420, skyTop: '#e8dcc4', skyHor: '#f2e8d4', sunDisc: '#000000', sunSize: 0, sat: 1.1, vig: 0.2, shadowExt: 16 },
  warehouse: { az: 105, el: 55, sky: '#ffe9c4', ground: '#7a6a52', hemi: 1.5, sun: '#ffd9a0', sunI: 2.0, fog: '#e2d4b4', fogNear: 50, fogFar: 400, skyTop: '#e2d4b4', skyHor: '#efe2c4', sunDisc: '#000000', sunSize: 0, sat: 1.12, vig: 0.22, shadowExt: 16 },
};
export const lightFor = (S) => ({ ...LIGHTS[S.light] });
const CAMS = {
  hook: [{ f: 0, pos: [0, 2.05, 9.6], look: [0, 1.85, -4], fov: 42 }, { f: 185, pos: [0.1, 1.98, 8.7], look: [0.05, 1.8, -4], fov: 42 }],
  sederhana: [{ f: 186, pos: [-0.35, 2.0, 9.2], look: [-0.2, 1.82, -4], fov: 42 }, { f: 324, pos: [0.3, 1.95, 8.8], look: [0.15, 1.8, -4], fov: 42 }],
  kaya: [{ f: 325, pos: [0, 2.1, 9.4], look: [0, 1.9, -5], fov: 43 }, { f: 444, pos: [0, 2.55, 13.6], look: [0, 2.3, -6], fov: 45 }],
  tetangga: [{ f: 445, pos: [0.3, 2.0, 9.2], look: [0.15, 1.85, -4], fov: 42 }, { f: 619, pos: [-0.25, 1.95, 8.8], look: [-0.1, 1.8, -4], fov: 42 }],
  malam: [{ f: 620, pos: [0, 2.35, 12.2], look: [0, 2.05, -5], fov: 44 }, { f: 710, pos: [0.1, 2.15, 10.4], look: [0.05, 1.95, -5], fov: 43 }],
  sambut: [{ f: 711, pos: [-0.3, 2.0, 9.4], look: [-0.15, 1.85, -4], fov: 42 }, { f: 849, pos: [0.25, 1.95, 8.9], look: [0.1, 1.8, -4], fov: 42 }],
  ruangan: [{ f: 850, pos: [-0.7, 2.15, 10.6], look: [-0.4, 1.95, -5], fov: 43 }, { f: 920, pos: [0, 2.05, 9.8], look: [0, 1.9, -5], fov: 42 }, { f: 990, pos: [0.65, 2.1, 10.2], look: [0.35, 1.92, -5], fov: 43 }],
  gudangbuka: [{ f: 991, pos: [0, 2.2, 11.2], look: [0, 2.0, -6], fov: 43 }, { f: 1071, pos: [0.1, 2.05, 9.6], look: [0.05, 1.9, -5], fov: 42 }],
  kardus: [{ f: 1072, pos: [0, 2.05, 9.4], look: [0, 1.9, -5], fov: 42 }, { f: 1238, pos: [0, 2.6, 13.4], look: [0, 2.45, -6], fov: 45 }],
  stoktamu: [{ f: 1239, pos: [0.3, 2.0, 9.2], look: [0.15, 1.85, -4], fov: 42 }, { f: 1346, pos: [-0.2, 1.95, 8.8], look: [-0.08, 1.8, -4], fov: 42 }],
  kocok: [{ f: 1347, pos: [0, 2.15, 10.8], look: [0, 1.95, -4], fov: 43 }, { f: 1492, pos: [-0.15, 1.92, 8.75], look: [-0.2, 1.78, -4], fov: 41 }],
  isiuang: [{ f: 1493, pos: [-0.15, 1.92, 8.75], look: [-0.2, 1.78, -4], fov: 41 }, { f: 1623, pos: [-0.2, 1.9, 8.45], look: [-0.25, 1.76, -4], fov: 40 }],
  botollain: [{ f: 1624, pos: [-0.2, 1.95, 8.6], look: [-0.1, 1.8, -4], fov: 42 }, { f: 1720, pos: [0.35, 2.05, 9.4], look: [0.2, 1.88, -4], fov: 42 }, { f: 1819, pos: [0, 2.1, 10.0], look: [0, 1.92, -4], fov: 43 }],
  gunungan: [{ f: 1820, pos: [0, 1.95, 8.6], look: [0, 1.8, -4], fov: 42 }, { f: 1973, pos: [0, 2.65, 13.8], look: [0, 2.35, -6], fov: 45 }],
  pandang: [{ f: 1974, pos: [0.3, 2.0, 9.2], look: [0.15, 1.85, -4], fov: 42 }, { f: 2129, pos: [-0.3, 1.95, 8.8], look: [-0.15, 1.8, -4], fov: 42 }],
  miliar: [{ f: 2130, pos: [0, 2.2, 11.0], look: [0, 2.0, -5], fov: 43 }, { f: 2218, pos: [0.1, 2.05, 9.7], look: [0.05, 1.88, -4], fov: 42 }],
  pucat: [{ f: 2219, pos: [0.25, 2.1, 10.6], look: [0.2, 1.92, -4], fov: 43 }, { f: 2380, pos: [0.32, 1.92, 8.65], look: [0.3, 1.76, -4], fov: 40 }],
  tanya: [{ f: 2381, pos: [-0.3, 2.0, 9.2], look: [-0.15, 1.85, -4], fov: 42 }, { f: 2511, pos: [0.2, 1.95, 8.8], look: [0.1, 1.8, -4], fov: 42 }],
  titipan: [{ f: 2512, pos: [0.2, 2.05, 9.8], look: [0.15, 1.88, -4], fov: 42 }, { f: 2671, pos: [0.3, 1.92, 8.8], look: [0.28, 1.78, -4], fov: 41 }],
  lupa: [{ f: 2672, pos: [-0.25, 2.0, 9.2], look: [-0.12, 1.85, -4], fov: 42 }, { f: 2781, pos: [0.25, 1.95, 8.8], look: [0.12, 1.8, -4], fov: 42 }],
  pembantu: [{ f: 2782, pos: [0.35, 2.0, 9.4], look: [0.2, 1.85, -4], fov: 42 }, { f: 2896, pos: [-0.15, 1.95, 8.8], look: [-0.05, 1.8, -4], fov: 42 }],
  hampirbuang: [{ f: 2897, pos: [-0.3, 2.05, 9.6], look: [-0.15, 1.88, -4], fov: 42 }, { f: 2970, pos: [0.3, 1.95, 8.7], look: [0.15, 1.8, -4], fov: 42 }, { f: 3050, pos: [0, 2.1, 9.8], look: [0, 1.9, -4], fov: 43 }],
  getir: [{ f: 3051, pos: [0.25, 2.05, 9.8], look: [0.15, 1.88, -4], fov: 42 }, { f: 3206, pos: [0.3, 1.92, 8.8], look: [0.28, 1.78, -4], fov: 41 }],
  sapu: [{ f: 3207, pos: [-0.3, 2.0, 9.4], look: [-0.15, 1.85, -4], fov: 42 }, { f: 3401, pos: [0.2, 1.95, 8.8], look: [0.1, 1.8, -4], fov: 42 }],
  // v5: fase borgol close-up, lalu CUT ke wide tracking menyamping (kamera pan hanya sebagian,
  // rombongan melintasi frame kiri->kanan, background kardus/pintu/gunungan parallax berlawanan)
  ditangkap: [{ f: 3402, pos: [0, 2.05, 9.6], look: [0, 1.88, -4], fov: 42 }, { f: 3545, pos: [0.05, 1.95, 8.7], look: [0.08, 1.8, -4], fov: 41 },
    { f: 3546, pos: [-0.42, 2.0, 11.7], look: [-0.38, 1.5, -4], fov: 45 }, { f: 3578, pos: [-0.21, 2.0, 11.7], look: [-0.19, 1.5, -4], fov: 45 },
    { f: 3609, pos: [0, 2.0, 11.7], look: [0, 1.5, -4], fov: 45 }, { f: 3640, pos: [0.21, 2.0, 11.7], look: [0.19, 1.5, -4], fov: 45 },
    { f: 3671, pos: [0.42, 2.0, 11.7], look: [0.38, 1.5, -4], fov: 45 }],
  mejamakan: [{ f: 3672, pos: [0, 2.2, 11.4], look: [0, 1.95, -4], fov: 43 }, { f: 3887, pos: [0, 1.92, 9.05], look: [0, 1.72, -3], fov: 40 }],
};
const KICKS = [{ f: 1540, a: 0.035 }, { f: 1885, a: 0.03 }, { f: 2995, a: 0.025 }];
export const camAt = (f) => {
  const S = shotAt(f), c = camFromKeys(CAMS[S.id], f, { kicks: KICKS });
  c.flash = (S.id === 'malam' && (f % 47) < 4) ? 0.16 : 0;
  c.shadowAt = [0, 1.2, -2];
  return c;
};
export const dofAt = (f) => {
  const S = shotAt(f);
  if (['kocok', 'isiuang', 'pucat', 'mejamakan', 'titipan', 'getir'].includes(S.id)) return { focus: 5.4, cinf: 3 };
  if (['kaya', 'kardus', 'gunungan', 'malam'].includes(S.id)) return { focus: 10, cinf: 2.5 };
  return { focus: 5.8, cinf: 3.2 };
};
const BANNERS = [
  [18, 178, ['BOTOLNYA', 'DIJAGA!']], [1248, 1340, ['STOK BUAT', 'TAMU!']],
  [1505, 1618, ['ISINYA', 'UANG!']], [2138, 2212, ['RATUSAN', 'MILIAR!']],
  [2390, 2505, ['SEJAK', 'KAPAN?']], [2595, 2665, ['ITU', 'TITIPAN']],
  [3215, 3395, ['SAPUNYA', 'YANG BONGKAR!']], [3414, 3545, ['PAK DARMA', 'DITANGKAP!']], [3730, 3882, ['AIR', 'BENERAN']],
];
const bannerAt = (f) => {
  for (const [a, b, t] of BANNERS) if (f >= a && f <= b)
    return { banner: t, bannerT: Math.min(M.back(ramp(f, a, a + 10)), 1 - ramp(f, b - 8, b)) };
  return { banner: null, bannerT: 0 };
};
export const worldAt = (f) => {
  const S = shotAt(f);
  const W = { set: 'warehouse', door: 1, doorShow: true, flap: 0, pile: 0, flutter: 0, ...bannerAt(f) };
  switch (S.id) {
    case 'hook': case 'sambut': W.set = 'living'; break;
    case 'sederhana': case 'mejamakan': W.set = 'dining'; break;
    case 'kaya': case 'tetangga': case 'malam': W.set = 'ext'; break;
    case 'ruangan': W.set = f < 897 ? 'living' : (f < 944 ? 'kitchen' : 'bedroom'); break;
    case 'gudangbuka': W.door = ease(f, 1005, 1062); break;
    case 'kardus': case 'stoktamu': case 'kocok': break;
    case 'isiuang': W.flutter = f > 1545 ? 1 : 0; W.pile = 0.12 * ease(f, 1545, 1623); break;
    case 'botollain': W.flutter = 1; W.pile = 0.12 + 0.3 * ease(f, 1624, 1819); W.flap = 0.35 * ease(f, 1700, 1819); break;
    case 'gunungan': W.flutter = 1; W.flap = 0.35 + 0.65 * ease(f, 1825, 1920); W.pile = 0.42 + 0.58 * ease(f, 1845, 1960); break;
    default: W.pile = 1; W.flap = 1; W.flutter = ['getir', 'sapu'].includes(S.id) ? 1 : 0; break;
  }
  if (S.id === 'mejamakan') { W.pile = 0; W.flap = 0; W.flutter = 0; }
  if (S.id === 'ditangkap') W.walkLane = f >= 3546 ? 1 : 0; // tumpukan lorong hanya di wide tracking v5
  return W;
};
const R = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const gait = (f, speed) => { const ph = (f / 30) * speed; return { step: ph % 1, bob: Math.abs(Math.sin(ph * Math.PI * 2)) * 0.03 }; };
const HERO = 1.18, MID = 1.04;
export const actorsAt = (f, T) => {
  const S = shotAt(f), out = [];
  const add = (who, o, x, y, z, s, extra = {}) => {
    const id = idle(f, o.seed || 3);
    out.push(R(T, who, { blink: blinkAt(f, o.seed || 3), bob: q(id.bob + (o.bobAdd || 0), 3), tilt: q((o.tilt0 || 0) + id.tilt, 1), ...o }, [x, y, z], { s, ...extra }));
  };
  const laughBob = (seed) => Math.abs(Math.sin(f * 0.32 + seed)) * 0.035;
  const tremble = Math.sin(f * 1.9) * 0.012;
  switch (S.id) {
    case 'hook': {
      add('darma', { seed: 31, expr: 'grin', L: 'hold', R: 'holdUp', bottle: 'water', headTilt: -3, look: 0.2 }, -0.28, 0.06, 3.35, HERO);
      add('pembantu', { seed: 34, expr: 'nervous', L: 'belly', R: 'belly', headTilt: 4 }, 0.72, 0.06, 1.15, MID);
      break;
    }
    case 'sederhana': {
      add('darma', { seed: 31, expr: 'grin', L: 'belly', R: 'thumb', headTilt: -2 }, -0.85, 0.06, 3.35, HERO);
      add('pembantu', { seed: 34, expr: 'smile', L: 'belly', R: 'wave', wv: f * 0.3 }, 0.85, 0.06, 3.3, HERO);
      break;
    }
    case 'kaya': {
      const wide = f > 385;
      add('darma', { seed: 31, expr: 'grin', L: 'hip', R: 'holdUp', watch: true, headTilt: -4 }, wide ? -0.55 : -0.3, 0.06, wide ? 1.1 : 3.35, wide ? MID : HERO);
      add('pembantu', { seed: 34, expr: 'shock', L: 'cheek', R: 'point', headTilt: -5 }, wide ? 0.75 : 0.68, 0.06, wide ? 1.15 : 3.3, wide ? MID : HERO);
      break;
    }
    case 'tetangga': {
      add('ibu', { seed: 12, expr: 'shock', L: 'cheek', R: 'point', headTilt: -6, look: 0.35 }, -0.55, 0.06, 3.35, HERO);
      add('bapak', { seed: 13, expr: 'nervous', L: 'temple', R: 'point', swirl: f * 0.3, headTilt: -5 }, 0.05, 0.06, 1.1, MID);
      add('darma', { seed: 31, expr: 'grin', L: 'wave', R: 'holdUp', watch: true, wv: f * 0.35 }, 0.72, 0.06, 3.3, HERO);
      break;
    }
    case 'malam': {
      const p = ease(f, 625, 700), g = gait(f, 1.6), walking = f > 625 && f < 700;
      add('penyidik', { seed: 32, expr: 'stern', L: 'hold', R: 'holdUp', torch: true, clipboard: true, step: walking ? q(g.step, 3) : 0, gaitAmp: 11, gaitLift: 26, bobAdd: walking ? g.bob : 0 }, lerp(-1.15, -0.55, p), 0.06, lerp(0.6, 3.0, p), 1.12);
      add('penyidik2', { seed: 33, expr: 'stern', L: 'hang', R: 'point', step: walking ? q((g.step + 0.5) % 1, 3) : 0, gaitAmp: 11, gaitLift: 26, bobAdd: walking ? g.bob : 0 }, lerp(1.2, 0.62, p), 0.06, lerp(0.5, 2.95, p), 1.12);
      add('bapak', { seed: 13, expr: 'shock', L: 'holdUp', R: 'holdUp', phoneHold: true, headTilt: -4 }, -1.5, 0.06, -1.1, 1.0);
      add('ibu', { seed: 12, expr: 'shock', L: 'cheek', R: 'cheek', headTilt: -5 }, 1.5, 0.06, -1.1, 1.0);
      break;
    }
    case 'sambut': {
      const g = gait(f, 1.3), walking = f > 740 && f < 825;
      add('darma', { seed: 31, expr: 'grin', L: 'wave', R: 'reach', lift: 0.15, wv: f * 0.4, headTilt: -3 }, -0.62, 0.06, 3.35, HERO);
      add('penyidik', { seed: 32, expr: 'stern', L: 'hold', R: 'holdUp', torch: true, clipboard: true, step: walking ? q(g.step, 3) : 0, gaitAmp: 10, gaitLift: 24, bobAdd: walking ? g.bob : 0 }, lerp(1.25, 0.55, ease(f, 740, 825)), 0.06, lerp(1.2, 3.2, ease(f, 740, 825)), 1.14);
      add('penyidik2', { seed: 33, expr: 'nervous', L: 'hang', R: 'point', headTilt: -4, look: 0.3 }, 0.05, 0.06, 1.1, MID);
      break;
    }
    case 'ruangan': {
      const phase = f < 897 ? 0 : (f < 944 ? 1 : 2);
      add('penyidik', { seed: 32, expr: phase === 2 ? 'nervous' : 'stern', L: 'hold', R: 'point', clipboard: true, headTilt: -4 + phase * 3, look: 0.3 }, -0.58, 0.06, 3.35, HERO);
      add('penyidik2', { seed: 33, expr: 'nervous', L: 'up', R: 'up', headTilt: -3 }, 0.62, 0.06, 3.3, HERO);
      add('darma', { seed: 31, expr: 'grin', L: 'belly', R: 'thumb' }, 0.02, 0.06, 1.1, MID);
      break;
    }
    case 'gudangbuka': {
      add('penyidik', { seed: 32, expr: f > 1040 ? 'shock' : 'stern', L: 'hold', R: 'reach', lift: 0.3, clipboard: true, headTilt: -5 }, -0.58, 0.06, 3.35, HERO);
      add('darma', { seed: 31, expr: 'nervous', L: 'cheek', R: 'hang', sweat: f > 1035, headTilt: 3 }, 0.66, 0.06, 3.3, HERO);
      add('penyidik2', { seed: 33, expr: 'shock', L: 'cheek', R: 'cheek', headTilt: -6 }, 0.02, 0.06, 1.1, MID);
      break;
    }
    case 'kardus': {
      const wide = f > 1140;
      add('penyidik', { seed: 32, expr: 'shock', L: 'hold', R: 'point', clipboard: true, headTilt: -11, look: 0.45 }, wide ? -0.85 : -0.58, 0.06, wide ? 1.1 : 3.35, wide ? MID : HERO);
      add('penyidik2', { seed: 33, expr: 'shock', L: 'up', R: 'up', headTilt: -12, look: 0.45 }, wide ? 0.05 : 0.62, 0.06, wide ? 1.15 : 3.3, wide ? MID : HERO);
      add('darma', { seed: 31, expr: 'nervous', L: 'belly', R: 'belly', sweat: true, headTilt: 4 }, wide ? 0.95 : 0.02, 0.06, 1.1, MID);
      break;
    }
    case 'stoktamu': {
      add('darma', { seed: 31, expr: 'grin', L: 'hip', R: 'point', sweat: true, headTilt: -3, bobAdd: Math.abs(Math.sin(f * 0.22)) * 0.02 }, -0.45, 0.06, 3.35, HERO);
      add('penyidik', { seed: 32, expr: 'nervous', L: 'hold', R: 'temple', swirl: f * 0.3, clipboard: true }, 0.68, 0.06, 3.3, HERO);
      break;
    }
    case 'kocok': {
      const shake = f > 1380 && f < 1445, opening = f >= 1445;
      add('penyidik', { seed: 32, expr: opening ? 'shock' : 'stern', L: 'hold', R: 'holdUp', clipboard: true, bottle: 'money', capOff: opening, bottleTilt: shake ? q(Math.sin(f * 1.15) * 26, 1) : (opening ? -12 : 0), headTilt: -6, look: 0.35 }, -0.42, 0.06, 3.35, HERO);
      add('darma', { seed: 31, expr: 'nervous', L: 'cheek', R: 'cheek', sweat: true, headTilt: 3 }, 0.72, 0.06, 3.3, HERO);
      add('penyidik2', { seed: 33, expr: 'nervous', L: 'belly', R: 'belly', headTilt: -5 }, 0.08, 0.06, 1.1, MID);
      break;
    }
    case 'isiuang': {
      add('penyidik', { seed: 32, expr: 'shock', L: 'hold', R: 'holdUp', clipboard: true, bottle: 'money', capOff: true, bottleTilt: -14, headTilt: -7, look: 0.4, bobAdd: Math.abs(Math.sin(f * 0.3)) * 0.025 }, -0.42, 0.06, 3.35, HERO);
      add('penyidik2', { seed: 33, expr: 'shock', L: 'cheek', R: 'point', headTilt: -6 }, 0.55, 0.06, 3.3, HERO);
      add('darma', { seed: 31, expr: 'shock', L: 'cheek', R: 'cheek', sweat: true, skin: '#f8e3c8' }, 0.05, 0.06, 1.1, MID);
      break;
    }
    case 'botollain': {
      const pop = (f % 62) < 40;
      add('penyidik', { seed: 32, expr: 'shock', L: 'holdUp', R: 'holdUp', bottle: 'money', bottleSide: 'L', capOff: pop, bottleTilt: -10, headTilt: -6 }, -0.62, 0.06, 3.35, HERO);
      add('penyidik2', { seed: 33, expr: 'shock', L: 'hold', R: 'holdUp', bottle: 'money', capOff: !pop, bottleTilt: 12, headTilt: -6, bobAdd: laughBob(2) * 0.6 }, 0.62, 0.06, 3.3, HERO);
      add('darma', { seed: 31, expr: 'nervous', L: 'up', R: 'up', sweat: true, skin: '#f8e3c8', headTilt: 4 }, 0.0, 0.06, 1.1, MID);
      break;
    }
    case 'gunungan': {
      const wide = f > 1885;
      add('penyidik', { seed: 32, expr: 'shock', L: 'up', R: 'up', headTilt: -8, bobAdd: laughBob(1) * 0.7 }, -0.62, 0.06, 3.35, HERO);
      add('penyidik2', { seed: 33, expr: 'shock', L: 'cheek', R: 'point', headTilt: -7 }, 0.62, 0.06, 3.3, HERO);
      add('darma', { seed: 31, expr: 'shock', L: 'cheek', R: 'cheek', sweat: true, skin: '#f8e3c8' }, wide ? -1.42 : 0.0, 0.06, wide ? 1.7 : 1.1, MID);
      break;
    }
    case 'pandang': {
      const lookSide = Math.sin(f * 0.07) > 0 ? 0.5 : -0.5;
      add('penyidik', { seed: 32, expr: 'shock', L: 'hold', R: 'point', clipboard: true, look: lookSide, headTilt: -4 }, -0.58, 0.06, 3.35, HERO);
      add('penyidik2', { seed: 33, expr: 'shock', L: 'point', R: 'cheek', look: -lookSide, headTilt: -4 }, 0.62, 0.06, 3.3, HERO);
      add('darma', { seed: 31, expr: 'nervous', L: 'belly', R: 'belly', sweat: true, skin: '#f8e3c8', headTilt: 5 }, 0.02, 0.06, 1.1, MID);
      break;
    }
    case 'miliar': {
      add('penyidik', { seed: 32, expr: 'shock', L: 'hold', R: 'point', clipboard: true, headTilt: -5, bobAdd: Math.abs(Math.sin(f * 0.28)) * 0.02 }, -0.58, 0.06, 3.35, HERO);
      add('penyidik2', { seed: 33, expr: 'shock', L: 'up', R: 'cheek', headTilt: -7 }, 0.68, 0.06, 3.3, HERO);
      add('darma', { seed: 31, expr: 'nervous', L: 'cheek', R: 'hang', sweat: true, skin: '#f8e3c8' }, 0.05, 0.06, 1.1, MID);
      break;
    }
    case 'pucat': {
      add('darma', { seed: 31, expr: 'nervous', L: 'hold', R: 'holdUp', bottle: 'money', bottleTilt: q(tremble * 500, 1), sweat: true, skin: '#faf0dc', headTilt: 6, tilt0: q(tremble * 160, 1) }, 0.28 + tremble, 0.06, 3.35, HERO);
      add('penyidik', { seed: 32, expr: 'stern', L: 'hold', R: 'point', clipboard: true, headTilt: -3 }, -0.72, 0.06, 1.15, MID);
      break;
    }
    case 'tanya': {
      add('penyidik', { seed: 32, expr: 'stern', L: 'hold', R: 'point', clipboard: true, headTilt: -3, look: 0.35 }, -0.58, 0.06, 3.35, HERO);
      add('darma', { seed: 31, expr: 'nervous', L: 'hold', R: 'holdUp', bottle: 'money', sweat: true, skin: '#faf0dc', headTilt: 5 }, 0.66, 0.06, 3.3, HERO);
      add('penyidik2', { seed: 33, expr: 'nervous', L: 'belly', R: 'belly' }, 0.02, 0.06, 1.1, MID);
      break;
    }
    case 'titipan': {
      const shrug = f > 2590;
      add('darma', { seed: 31, expr: shrug ? 'grin' : 'nervous', L: shrug ? 'up' : 'belly', R: shrug ? 'up' : 'belly', sweat: true, skin: '#f8e3c8', headTilt: shrug ? -4 : 5, bobAdd: shrug ? Math.abs(Math.sin(f * 0.25)) * 0.025 : 0 }, 0.3, 0.06, 3.35, HERO);
      add('penyidik', { seed: 32, expr: 'shock', L: 'hold', R: 'temple', swirl: f * 0.3, clipboard: true }, -0.72, 0.06, 1.15, MID);
      break;
    }
    case 'lupa': {
      add('penyidik', { seed: 32, expr: 'nervous', L: 'hold', R: 'temple', swirl: f * 0.32, clipboard: true, headTilt: -4 }, -0.58, 0.06, 3.35, HERO);
      add('penyidik2', { seed: 33, expr: 'shock', L: 'up', R: 'up', headTilt: -5 }, 0.05, 0.06, 1.1, MID);
      add('darma', { seed: 31, expr: 'grin', L: 'up', R: 'up', sweat: true, skin: '#f8e3c8', headTilt: -3 }, 0.7, 0.06, 3.3, HERO);
      break;
    }
    case 'pembantu': {
      const g = gait(f, 1.35), walking = f > 2800 && f < 2875;
      add('pembantu', { seed: 34, expr: 'nervous', L: 'hold', R: 'hold', broom: true, headTilt: -4, step: walking ? q(g.step, 3) : 0, gaitAmp: 10, gaitLift: 24, bobAdd: walking ? g.bob : 0 }, lerp(-1.2, -0.5, ease(f, 2800, 2875)), 0.06, lerp(1.3, 3.3, ease(f, 2800, 2875)), 1.14);
      add('darma', { seed: 31, expr: 'nervous', L: 'cheek', R: 'hang', sweat: true, skin: '#f8e3c8' }, 0.68, 0.06, 3.3, HERO);
      add('penyidik', { seed: 32, expr: 'stern', L: 'hold', R: 'point', clipboard: true }, 0.05, 0.06, 1.1, MID);
      break;
    }
    case 'hampirbuang': {
      const mime = f > 2960 && f < 3020;
      add('pembantu', { seed: 34, expr: mime ? 'grin' : 'nervous', L: mime ? 'wave' : 'point', R: 'hold', broom: true, wv: f * 0.55, headTilt: -4, bobAdd: mime ? laughBob(3) * 0.6 : 0 }, -0.55, 0.06, 3.35, HERO);
      add('darma', { seed: 31, expr: 'shock', L: 'cheek', R: 'cheek', sweat: true, skin: '#faf0dc', headTilt: 3 }, 0.68, 0.06, 3.3, HERO);
      add('penyidik', { seed: 32, expr: 'shock', L: 'hold', R: 'point', clipboard: true }, 0.02, 0.06, 1.1, MID);
      break;
    }
    case 'getir': {
      const lookPile = f > 3120;
      add('darma', { seed: 31, expr: 'laugh', L: 'belly', R: 'point', sweat: true, skin: '#f8e3c8', headTilt: lookPile ? 8 : -5, look: lookPile ? -0.3 : 0.4, bobAdd: laughBob(1), tilt0: Math.sin(f * 0.32) * 2.5 }, 0.3, 0.06, 3.35, HERO);
      add('pembantu', { seed: 34, expr: 'nervous', L: 'hold', R: 'hold', broom: true, headTilt: -3 }, -0.72, 0.06, 1.15, MID);
      break;
    }
    case 'sapu': {
      add('pembantu', { seed: 34, expr: 'grin', L: 'hold', R: 'holdUp', broom: true, headTilt: -4, bobAdd: Math.abs(Math.sin(f * 0.24)) * 0.025 }, -0.5, 0.06, 3.35, HERO);
      add('penyidik', { seed: 32, expr: 'grin', L: 'hold', R: 'thumb', clipboard: true, headTilt: -3 }, 0.65, 0.06, 3.3, HERO);
      add('darma', { seed: 31, expr: 'laugh', L: 'belly', R: 'belly', bobAdd: laughBob(2) * 0.7 }, 0.02, 0.06, 1.1, MID);
      break;
    }
    case 'ditangkap': {
      // Fase 1 (3402-3545) borgol dipasang close-up frontal: borgol utuh terlihat (v4, tidak diubah).
      // Fase 2 (3546-3671) v5: CUT ke wide tracking menyamping. Rombongan berjalan kiri->kanan
      // melintasi frame (cx -1.02 -> +1.02) melewati tumpukan lorong/pintu/gunungan; kamera pan
      // hanya sebagian (x -0.42 -> +0.42) sehingga perpindahan terbaca dan background parallax
      // berlawanan arah jalan. Lorong z~3.0 bebas kardus (tumpukan lorong z=0.9 di belakang).
      const walkRaw = ramp(f, 3546, 3671), walkP = 0.72 * walkRaw + 0.28 * M.smooth(walkRaw);
      const walking = f >= 3546;
      const g = gait(f, 1.5);
      const blend = ease(f, 3545, 3546); // cut 1 frame ke komposisi wide
      const cx = lerp(0.22, lerp(-1.02, 1.02, walkP), blend);
      const cz = lerp(3.35, 3.0, blend);
      const cs = lerp(HERO, 1.22, blend);
      add('darma', { seed: 31, expr: 'nervous', L: 'belly', R: 'belly', cuffs: true, sweat: true, skin: '#f8e3c8', headTilt: 7, look: walking ? 0.35 : -0.3,
        step: walking ? q(g.step, 3) : 0, gaitAmp: 24, gaitLift: 32, bobAdd: walking ? g.bob : 0 }, cx, 0.06, cz, cs);
      add('penyidik', { seed: 32, expr: 'stern', L: 'hold', R: 'reach', lift: 0.12, clipboard: true, headTilt: -3, look: walking ? 0.35 : 0,
        step: walking ? q((g.step + 0.5) % 1, 3) : 0, gaitAmp: 24, gaitLift: 32, bobAdd: walking ? g.bob : 0 },
        lerp(-0.52, cx - 0.64, blend), 0.06, lerp(3.3, 2.95, blend), lerp(HERO, 1.22, blend));
      add('penyidik2', { seed: 33, expr: 'stern', L: 'reach', R: 'hang', lift: 0.12, headTilt: -3, look: walking ? 0.35 : 0,
        step: walking ? q(g.step, 3) : 0, gaitAmp: 24, gaitLift: 32, bobAdd: walking ? g.bob : 0 },
        lerp(0.9, cx + 0.64, blend), 0.06, lerp(1.5, 2.95, blend), lerp(MID, 1.22, blend));
      // pembantu tidak ikut shot ini (tertutup pengapit di spill pertama)
      break;
    }
    case 'mejamakan': {
      const handsAway = f > 3770;
      add('darma', { seed: 31, expr: 'nervous', L: handsAway ? 'up' : 'cheek', R: handsAway ? 'up' : 'cheek', sweat: true, headTilt: 4, look: -0.25 }, -0.58, 0.06, 3.3, HERO);
      add('penyidik', { seed: 32, expr: 'nervous', L: handsAway ? 'up' : 'hold', R: handsAway ? 'up' : 'point', clipboard: !handsAway, headTilt: 3, look: -0.25 }, 0.58, 0.06, 3.3, HERO);
      break;
    }
  }
  return out;
};
const FX = (key, draw, pos, s, extra = {}) => ({ key, draw, x: pos[0], y: pos[1], z: pos[2], s, blob: false, shadow: false, order: 5, ...extra });
export const fxAt = (f, T) => {
  const S = shotAt(f), out = [];
  if (S.id === 'isiuang' && f >= 1536 && f < 1596) { const t = q((f - 1536) / 60, 2); out.push(FX('burst' + t, (p) => T.fxBurst(p, t, '#ffd83d'), [-0.15, 1.05, 3.0], 1.15)); }
  if (S.id === 'gunungan' && f >= 1878 && f < 1948) { const t = q((f - 1878) / 70, 2); out.push(FX('burstG' + t, (p) => T.fxBurst(p, t, '#ffd83d'), [0, 0.9, -0.4], 1.9)); }
  if (S.id === 'mejamakan') { const t = q(((f - S.a) / 52) % 1, 2); out.push(FX('ring' + t, (p) => T.fxRing(p, t, '#7ec8f2'), [0, 1.02, 1.55], 0.5)); }
  if (S.id === 'hook') { const t = q(((f - S.a) / 56) % 1, 2); out.push(FX('ringH' + t, (p) => T.fxRing(p, t, '#f4c95d'), [0.05, 0.88, 3.0], 0.55)); }
  if (S.id === 'lupa') { const t = q(((f - S.a) / 60) % 1, 2); out.push(FX('stars' + t, (p) => T.fxStars(p, t), [0, 2.0, 1.2], 0.8)); }
  return out;
};
