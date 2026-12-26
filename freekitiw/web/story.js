// "Freekitiw Buat UMKM" — fiksi generik, Bang Kitiw karangan, tanpa orang/brand asli.
// Voice 114,72 dtk, 3442 frame @30fps. Gerak hidup + zoom bermakna, full-body utuh.
import { M, camFromKeys, idle, blinkAt, q, ramp } from './motion.js';
export const FPS = 30, TOTAL = 3442, DECK = 0;
export const SHOTS = [
  { id: 'hook', a: 0, b: 257, light: 'day' }, { id: 'bakso', a: 258, b: 393, light: 'day' },
  { id: 'online', a: 394, b: 573, light: 'day' }, { id: 'takut', a: 574, b: 815, light: 'day' },
  { id: 'layar', a: 816, b: 1108, light: 'golden' }, { id: 'heboh', a: 1109, b: 1253, light: 'day' },
  { id: 'gerobak', a: 1254, b: 1349, light: 'day' }, { id: 'kopi', a: 1350, b: 1442, light: 'day' },
  { id: 'baju', a: 1443, b: 1567, light: 'day' }, { id: 'bengkel', a: 1568, b: 1707, light: 'day' },
  { id: 'antre', a: 1708, b: 2035, light: 'day' }, { id: 'habis', a: 2036, b: 2193, light: 'golden' },
  { id: 'laris', a: 2194, b: 2540, light: 'day' }, { id: 'stokhabis', a: 2541, b: 2817, light: 'day' },
  { id: 'mampir', a: 2818, b: 3064, light: 'night' }, { id: 'gratis', a: 3065, b: 3273, light: 'night' },
  { id: 'penutup', a: 3274, b: 3441, light: 'night' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
export const LIGHTS = {
  day: { az: 118, el: 46, sky: '#d8ecf7', ground: '#7a7a5e', hemi: 1.4, sun: '#fff0d8', sunI: 2.35, fog: '#d9e8f0', fogNear: 60, fogFar: 460, skyTop: '#3f80d4', skyHor: '#d6e8f2', sunDisc: '#fff3c4', sunSize: 0.012, sat: 1.12, vig: 0.18, shadowExt: 18 },
  golden: { az: 205, el: 30, sky: '#f7d8b8', ground: '#7a5e4a', hemi: 1.25, sun: '#ffb060', sunI: 2.1, fog: '#f0d0a8', fogNear: 55, fogFar: 420, skyTop: '#7a6ab8', skyHor: '#f7c88a', sunDisc: '#ffdf9a', sunSize: 0.02, sat: 1.14, vig: 0.22, shadowExt: 18 },
  night: { az: 200, el: 38, sky: '#8a9ac4', ground: '#5a5a6e', hemi: 2.0, sun: '#ffe2b0', sunI: 2.3, fog: '#46527a', fogNear: 45, fogFar: 420, skyTop: '#24356e', skyHor: '#5a6ea8', sunDisc: '#000000', sunSize: 0, sat: 1.08, vig: 0.16, shadowExt: 18 },
};
export const lightFor = (S) => ({ ...LIGHTS[S.light] });
const cam = (a, b, pa, pb, fa = 42, fb = 42) => [
  { f: a, pos: pa, look: [pa[0] * 0.5, 1.75, -4], fov: fa },
  { f: b, pos: pb, look: [pb[0] * 0.5, 1.72, -4], fov: fb }];
const CAMS = {
  hook: cam(0, 257, [0, 2.2, 11.6], [0.05, 2.05, 10.2], 44, 43),
  bakso: cam(258, 393, [-0.35, 2.1, 10.6], [0.25, 2.02, 9.9]),
  online: cam(394, 573, [0, 2.15, 11.4], [0.15, 2.05, 9.8], 44, 42),
  takut: cam(574, 815, [0.25, 2.1, 10.8], [-0.15, 2.02, 10.0]),
  layar: cam(816, 1108, [0, 2.2, 11.8], [0.1, 2.05, 9.7], 44, 42),
  heboh: cam(1109, 1253, [0, 2.1, 11.2], [0, 2.6, 13.6], 43, 45),
  gerobak: cam(1254, 1349, [-0.3, 2.1, 10.6], [0.25, 2.02, 9.9]),
  kopi: cam(1350, 1442, [0.3, 2.1, 10.6], [-0.25, 2.02, 9.9]),
  baju: cam(1443, 1567, [-0.3, 2.1, 10.8], [0.25, 2.02, 10.0]),
  bengkel: cam(1568, 1707, [0.3, 2.1, 10.8], [-0.25, 2.02, 10.0]),
  antre: cam(1708, 2035, [-0.45, 2.15, 11.4], [0.45, 2.1, 10.8], 44, 44),
  habis: cam(2036, 2193, [0, 2.15, 11.2], [0, 2.6, 13.4], 43, 45),
  laris: cam(2194, 2540, [0, 2.25, 12.2], [0.05, 2.05, 10.4], 44, 42),
  stokhabis: cam(2541, 2817, [-0.25, 2.1, 10.8], [0.2, 2.02, 10.0]),
  mampir: cam(2818, 3064, [0.2, 2.2, 11.8], [-0.05, 2.05, 10.6], 44, 43),
  gratis: cam(3065, 3273, [0, 2.15, 11.2], [0.1, 2.0, 10.0], 43, 41),
  penutup: cam(3274, 3441, [0, 2.1, 11.4], [0, 2.6, 13.8], 43, 45),
};
const KICKS = [{ f: 1065, a: 0.03 }, { f: 2280, a: 0.025 }, { f: 3235, a: 0.03 }];
export const camAt = (f) => {
  const S = shotAt(f), c = camFromKeys(CAMS[S.id], f, { kicks: KICKS });
  c.flash = 0; c.shadowAt = [0, 1.2, -2];
  return c;
};
export const dofAt = (f) => {
  const S = shotAt(f);
  if (['online', 'layar', 'laris', 'gratis'].includes(S.id)) return { focus: 6.2, cinf: 3 };
  if (['heboh', 'habis', 'penutup'].includes(S.id)) return { focus: 10, cinf: 2.5 };
  return { focus: 6.0, cinf: 3.2 };
};
const BANNERS = [
  [20, 245, ['FREEKITIWWW!', '']], [1015, 1055, ['BOLEH PAKAI', 'BUAT JUALAN!']],
  [1058, 1102, ['FREEKITIWWW!', '']], [2285, 2530, ['LARIS', 'MANIS!']],
  [3228, 3268, ['FREEKITIWWW!', '']],
];
const bannerAt = (f) => {
  for (const [a, b, t] of BANNERS) if (f >= a && f <= b)
    return { banner: t, bannerT: Math.min(M.back(ramp(f, a, a + 10)), 1 - ramp(f, b - 8, b)) };
  return { banner: null, bannerT: 0 };
};
const SETS = { hook: 'warung', bakso: 'bakso', online: 'online', takut: 'warung', layar: 'online',
  heboh: 'street', gerobak: 'bakso', kopi: 'kopi', baju: 'baju', bengkel: 'bengkel',
  antre: 'antre', habis: 'antre', laris: 'sari', stokhabis: 'sari', mampir: 'night', gratis: 'night', penutup: 'night' };
export const worldAt = (f) => ({ set: SETS[shotAt(f).id], ...bannerAt(f) });
const R = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const HERO = 1.26, MID = 1.12, SMALL = 0.98;
export const actorsAt = (f, T) => {
  const S = shotAt(f), out = [];
  const add = (who, o, x, y, z, s, extra = {}) => {
    const id = idle(f, o.seed || 3);
    out.push(R(T, who, { blink: blinkAt(f, o.seed || 3), bob: q(id.bob + (o.bobAdd || 0), 3), tilt: q((o.tilt0 || 0) + id.tilt, 1), ...o }, [x, y, z], { s, ...extra }));
  };
  const jump = (seed) => Math.abs(Math.sin(f * 0.22 + seed)) * 0.09;
  const clap = (seed) => Math.abs(Math.sin(f * 0.35 + seed)) * 0.04;
  const walkBob = (seed) => Math.abs(Math.sin(f * 0.3 + seed)) * 0.045;
  switch (S.id) {
    case 'hook':
      add('sari', { seed: 41, expr: 'shock', L: 'belly', R: 'point', headTilt: -4, look: -0.3 }, -0.75, 0.05, 2.6, HERO);
      add('anakmuda', { seed: 42, expr: 'grin', L: 'hang', R: 'holdUp', phoneHold: true, bobAdd: jump(2) }, 0.85, 0.05, 1.7, MID);
      break;
    case 'bakso': case 'gerobak':
      add('haji', { seed: 43, expr: S.id === 'gerobak' ? 'grin' : 'shock', L: 'belly', R: S.id === 'gerobak' ? 'thumb' : 'point', headTilt: 3 }, 0.95, 0.05, 2.2, HERO);
      add('siswa', { seed: 44, expr: 'grin', L: 'hang', R: 'wave', bobAdd: jump(4) }, -1.15, 0.05, 1.5, SMALL);
      break;
    case 'online':
      add('anakmuda', { seed: 42, expr: 'shock', L: 'hang', R: 'holdUp', phoneHold: true, headTilt: -3 }, -1.05, 0.05, 2.4, HERO);
      add('sari', { seed: 41, expr: 'nervous', L: 'belly', R: 'belly', sweat: true, look: 0.4 }, 1.15, 0.05, 1.6, MID);
      break;
    case 'takut':
      add('sari', { seed: 41, expr: 'nervous', L: 'reach', R: 'reach', sweat: true, headTilt: 5, bobAdd: Math.sin(f * 0.5) * 0.012 }, -0.28, 0.05, 2.7, HERO);
      add('haji', { seed: 43, expr: 'nervous', L: 'belly', R: 'belly', sweat: true }, 0.95, 0.05, 1.7, MID);
      add('dedi', { seed: 45, expr: 'shock', L: 'hang', R: 'temple' }, -1.38, 0.05, 1.55, SMALL);
      break;
    case 'layar':
      add('kitiw', { seed: 51, expr: 'grin', curly: true, L: 'up', R: 'wave', headTilt: -5, bobAdd: jump(1) }, 0.55, 0.55, -3.35, 1.28);
      add('anakmuda', { seed: 42, expr: 'grin', L: 'hang', R: 'holdUp', phoneHold: true, bobAdd: clap(3) }, -1.0, 0.05, 2.3, MID);
      add('sari', { seed: 41, expr: 'shock', L: 'belly', R: 'point' }, 1.25, 0.05, 1.5, SMALL);
      break;
    case 'heboh':
      add('sari', { seed: 41, expr: 'grin', L: 'up', R: 'wave', bobAdd: jump(1) }, -1.32, 0.05, 2.0, MID);
      add('haji', { seed: 43, expr: 'grin', L: 'wave', R: 'up', bobAdd: jump(3) }, -0.5, 0.05, 2.6, HERO);
      add('dedi', { seed: 45, expr: 'grin', L: 'up', R: 'up', bobAdd: jump(5) }, 0.55, 0.05, 2.6, HERO);
      add('rina', { seed: 46, expr: 'grin', L: 'wave', R: 'wave', bobAdd: jump(7) }, 1.32, 0.05, 2.0, MID);
      add('siswa', { seed: 44, expr: 'grin', L: 'up', R: 'up', bobAdd: jump(9) }, 0, 0.05, 1.2, SMALL);
      break;
    case 'kopi':
      add('dedi', { seed: 45, expr: 'grin', L: 'belly', R: 'holdUp', headTilt: -3, bobAdd: clap(2) }, 0.95, 0.05, 2.4, HERO);
      add('anakmuda', { seed: 42, expr: 'grin', L: 'hang', R: 'wave', bobAdd: jump(6) }, -1.1, 0.05, 1.6, MID);
      break;
    case 'baju':
      add('rina', { seed: 46, expr: 'grin', L: 'reach', R: 'wave', headTilt: 4, bobAdd: clap(4) }, 1.0, 0.05, 2.4, HERO);
      add('ibu2', { seed: 47, expr: 'grin', L: 'hang', R: 'point', bag: true }, -1.1, 0.05, 1.7, MID);
      break;
    case 'bengkel':
      add('ujang', { seed: 48, expr: 'grin', L: 'hip', R: 'hold', wrench: true, headTilt: -3 }, -0.85, 0.05, 2.5, HERO);
      add('siswa', { seed: 44, expr: 'shock', L: 'hang', R: 'point', bobAdd: jump(8) }, 1.15, 0.05, 1.6, SMALL);
      break;
    case 'antre': case 'habis': {
      const shift = S.id === 'antre' ? Math.sin(f * 0.02) * 0.12 : 0;
      add('siswa', { seed: 44, expr: 'grin', L: 'hang', R: 'wave', bobAdd: jump(2) }, -1.25 + shift, 0.05, 2.5, SMALL);
      add('ibu2', { seed: 47, expr: 'grin', L: 'hang', R: 'belly', bag: true, bobAdd: walkBob(3) }, -0.55 + shift, 0.05, 2.9, MID);
      add('anakmuda', { seed: 42, expr: 'grin', L: 'hang', R: 'holdUp', phoneHold: true, bobAdd: clap(5) }, 0.4 + shift, 0.05, 2.9, MID);
      add('rina', { seed: 46, expr: 'grin', L: 'wave', R: 'wave', bobAdd: jump(6) }, 1.15 + shift, 0.05, 2.5, MID);
      add('haji', { seed: 43, expr: 'grin', L: 'belly', R: 'thumb' }, 0, 0.05, 1.35, SMALL);
      break; }
    case 'laris':
      add('sari', { seed: 41, expr: 'grin', L: 'up', R: 'wave', bobAdd: jump(1) }, -1.05, 0.05, 2.6, HERO);
      add('ibu2', { seed: 47, expr: 'grin', L: 'hang', R: 'point', bag: true, bobAdd: walkBob(4) }, 0.75, 0.05, 2.2, MID);
      add('siswa', { seed: 44, expr: 'grin', L: 'up', R: 'up', bobAdd: jump(7) }, 1.32, 0.05, 1.5, SMALL);
      break;
    case 'stokhabis':
      add('sari', { seed: 41, expr: 'grin', L: 'belly', R: 'point', headTilt: 3 }, -0.7, 0.05, 2.6, HERO);
      add('anakmuda', { seed: 42, expr: 'shock', L: 'hang', R: 'temple' }, 0.95, 0.05, 1.8, MID);
      add('ibu2', { seed: 47, expr: 'nervous', L: 'hang', R: 'belly', bag: true }, -1.32, 0.05, 1.4, SMALL);
      break;
    case 'mampir':
      add('kitiw', { seed: 51, expr: 'shock', curly: true, L: 'hang', R: 'point', headTilt: -6, look: -0.3 }, 0.65, 0.05, 2.7, HERO);
      add('sari', { seed: 41, expr: 'grin', L: 'belly', R: 'wave' }, -1.05, 0.05, 2.0, MID);
      break;
    case 'gratis':
      add('kitiw', { seed: 51, expr: 'grin', curly: true, L: 'hang', R: 'hold', plate: true, headTilt: -4, bobAdd: clap(1) }, 0.55, 0.05, 2.8, HERO);
      add('sari', { seed: 41, expr: 'grin', L: 'belly', R: 'hold', plate: true, bobAdd: clap(3) }, -0.95, 0.05, 2.2, MID);
      break;
    case 'penutup':
      add('kitiw', { seed: 51, expr: 'grin', curly: true, L: 'up', R: 'wave', bobAdd: jump(1) }, 0, 0.05, 2.9, HERO);
      add('sari', { seed: 41, expr: 'grin', L: 'up', R: 'wave', bobAdd: jump(3) }, -1.35, 0.05, 2.3, MID);
      add('haji', { seed: 43, expr: 'grin', L: 'wave', R: 'up', bobAdd: jump(5) }, 1.35, 0.05, 2.3, MID);
      add('dedi', { seed: 45, expr: 'grin', L: 'up', R: 'up', bobAdd: jump(7) }, -0.7, 0.05, 1.5, SMALL);
      add('rina', { seed: 46, expr: 'grin', L: 'wave', R: 'wave', bobAdd: jump(9) }, 0.75, 0.05, 1.5, SMALL);
      break;
  }
  return out;
};
export const fxAt = (f, T) => {
  const S = shotAt(f), out = [];
  if (['heboh', 'penutup'].includes(S.id)) {
    for (let k = 0; k < 7; k++) {
      const t = ((f * 0.012 + k / 7) % 1);
      out.push({ key: 'leaf' + k + Math.round(t * 24), draw: (p) => T.fxLeaf(p, ['#7ab85e', '#f4c95d', '#e88aa0'][k % 3]),
        x: -1.8 + k * 0.6 + Math.sin(f * 0.05 + k) * 0.25, y: 3.6 - t * 3.2, z: 0.6, s: 0.16, blob: false, shadow: false });
    }
  }
  return out;
};
