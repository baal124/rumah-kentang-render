// "Penerjun di Billboard" — orisinal, karakter generik. Timing voice.mp3 121,08 dtk, 3632 frame @30fps.
// Framing: hero lane z~3.35 s~1.18 (besar, full-body, margin aman), billboard 7x2,8 UTUH di semua shot.
// Half-width vertikal = dist*tan(fov/2)*0,5625 — semua lane dihitung di dalam margin.
import { M, camFromKeys, idle, blinkAt, q, clamp, lerp, ramp } from './motion.js';
export const FPS = 30, TOTAL = 3632, DECK = 0;
export const SHOTS = [
  { id: 'hook', a: 0, b: 296, light: 'morning' }, { id: 'rider', a: 297, b: 423, light: 'morning' },
  { id: 'crowd', a: 424, b: 512, light: 'morning' }, { id: 'ibu', a: 513, b: 601, light: 'morning' },
  { id: 'live', a: 602, b: 730, light: 'morning' }, { id: 'anak', a: 731, b: 857, light: 'morning' },
  { id: 'yakin', a: 858, b: 987, light: 'morning' }, { id: 'macet', a: 988, b: 1156, light: 'morning' },
  { id: 'sopir', a: 1157, b: 1287, light: 'morning' }, { id: 'manjat', a: 1288, b: 1476, light: 'morning' },
  { id: 'teriak', a: 1477, b: 1682, light: 'morning' }, { id: 'doa', a: 1683, b: 1850, light: 'morning' },
  { id: 'teori', a: 1851, b: 2026, light: 'morning' }, { id: 'polisi', a: 2027, b: 2114, light: 'morning' },
  { id: 'naik', a: 2115, b: 2256, light: 'morning' }, { id: 'sentuh', a: 2257, b: 2347, light: 'morning' },
  { id: 'tawa1', a: 2348, b: 2438, light: 'morning' }, { id: 'twist', a: 2439, b: 2582, light: 'morning' },
  { id: 'sengaja', a: 2583, b: 2828, light: 'morning' }, { id: 'tawa2', a: 2829, b: 3026, light: 'morning' },
  { id: 'foto', a: 3027, b: 3272, light: 'morning' }, { id: 'epilog', a: 3273, b: 3631, light: 'warm' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
const ease = (f, a, b) => M.smooth(ramp(f, a, b));

// boneka penerjun v3 (bal 01:07): pojok ATAS KANAN board, lebih gede, kanopi nyangkut rangka pojok
export const dollAt = (f) => {
  const amp = (f >= 1477 && f <= 1682) ? 1.5 : 1;
  return { x: 2.62 + Math.sin(f * 0.045) * 0.05 * amp, y: 4.78 + Math.sin(f * 0.06 + 1) * 0.03, roll: Math.sin(f * 0.045) * 2.6 * amp };
};

// ---------- lights: pagi cerah -> epilog golden ----------
export const LIGHTS = {
  morning: { az: 118, el: 46, sky: '#d8ecf7', ground: '#7a7a5e', hemi: 1.4, sun: '#fff0d8', sunI: 2.35, fog: '#d9e8f0', fogNear: 60, fogFar: 460,
    skyTop: '#3f80d4', skyHor: '#d6e8f2', sunDisc: '#fff3c4', sunSize: 0.012, sat: 1.12, vig: 0.18, shadowExt: 18 },
  warm: { az: 96, el: 30, sky: '#f2e2cc', ground: '#8a6a52', hemi: 1.32, sun: '#ffe0ae', sunI: 2.45, fog: '#ecd9bd', fogNear: 60, fogFar: 460,
    skyTop: '#5a86c4', skyHor: '#f6dcae', sunDisc: '#ffe9b0', sunSize: 0.02, sat: 1.14, gain: '#fff4e4', vig: 0.22, shadowExt: 18 },
};
export const lightFor = (S) => ({ ...LIGHTS[S.light] });

// ---------- cameras ----------
const CAMS = {
  hook: [{ f: 0, pos: [0, 2.3, 11.6], look: [0, 2.15, -6], fov: 44 }, { f: 150, pos: [0, 2.1, 9.6], look: [0, 1.95, -5], fov: 43 }, { f: 296, pos: [0.15, 2.05, 9.0], look: [0.1, 1.85, -4], fov: 42 }],
  rider: [{ f: 297, pos: [-0.1, 2.0, 8.9], look: [-0.05, 1.8, -4], fov: 42 }, { f: 423, pos: [0.05, 1.95, 8.6], look: [0.05, 1.8, -4], fov: 42 }],
  crowd: [{ f: 424, pos: [0, 2.35, 11.8], look: [0, 2.1, -6], fov: 44 }, { f: 512, pos: [0, 2.3, 11.2], look: [0, 2.05, -6], fov: 44 }],
  ibu: [{ f: 513, pos: [0.1, 2.05, 9.4], look: [0.05, 1.85, -4], fov: 42 }, { f: 601, pos: [0.15, 2.0, 9.1], look: [0.1, 1.82, -4], fov: 42 }],
  live: [{ f: 602, pos: [-0.05, 2.0, 8.8], look: [0, 1.82, -4], fov: 42 }, { f: 730, pos: [0.05, 1.96, 8.55], look: [0.05, 1.8, -4], fov: 42 }],
  anak: [{ f: 731, pos: [0, 1.95, 8.8], look: [0, 1.78, -4], fov: 42 }, { f: 857, pos: [0.08, 1.92, 8.55], look: [0.05, 1.76, -4], fov: 42 }],
  yakin: [{ f: 858, pos: [0.35, 2.6, 10.1], look: [0.3, 2.85, -8], fov: 40 }, { f: 987, pos: [0.42, 2.66, 9.7], look: [0.38, 2.92, -8], fov: 40 }],
  macet: [{ f: 988, pos: [0, 2.65, 14.6], look: [0, 2.25, -6], fov: 46 }, { f: 1156, pos: [0, 2.6, 14.0], look: [0, 2.22, -6], fov: 46 }],
  sopir: [{ f: 1157, pos: [-0.15, 2.25, 12.4], look: [-0.1, 2.05, -4], fov: 44 }, { f: 1287, pos: [-0.1, 2.2, 12.0], look: [-0.08, 2.02, -4], fov: 44 }],
  manjat: [{ f: 1288, pos: [0.55, 2.55, 11.2], look: [0.5, 2.55, -6], fov: 43 }, { f: 1476, pos: [0.6, 2.5, 10.9], look: [0.55, 2.5, -6], fov: 43 }],
  teriak: [{ f: 1477, pos: [0, 2.05, 9.2], look: [0, 1.88, -4], fov: 42 }, { f: 1682, pos: [0.05, 2.0, 8.9], look: [0.05, 1.85, -4], fov: 42 }],
  doa: [{ f: 1683, pos: [-0.15, 2.25, 12.4], look: [-0.1, 2.05, -4], fov: 44 }, { f: 1850, pos: [-0.1, 2.2, 12.0], look: [-0.08, 2.02, -4], fov: 44 }],
  teori: [{ f: 1851, pos: [0, 2.0, 9.0], look: [0, 1.84, -4], fov: 42 }, { f: 2026, pos: [0.08, 1.97, 8.7], look: [0.05, 1.82, -4], fov: 42 }],
  polisi: [{ f: 2027, pos: [0.2, 2.25, 10.8], look: [0.15, 2.05, -5], fov: 43 }, { f: 2114, pos: [0.25, 2.2, 10.4], look: [0.2, 2.02, -5], fov: 43 }],
  naik: [{ f: 2115, pos: [0.45, 2.8, 11.0], look: [0.42, 2.95, -6], fov: 42 }, { f: 2256, pos: [0.52, 2.88, 10.6], look: [0.5, 3.05, -6], fov: 42 }],
  sentuh: [{ f: 2257, pos: [0.6, 2.95, 10.7], look: [0.55, 3.15, -7], fov: 42 }, { f: 2347, pos: [0.65, 3.0, 10.4], look: [0.6, 3.2, -7], fov: 42 }],
  tawa1: [{ f: 2348, pos: [0.3, 2.5, 11.1], look: [0.28, 2.5, -5], fov: 43 }, { f: 2438, pos: [0.35, 2.45, 10.8], look: [0.32, 2.45, -5], fov: 43 }],
  twist: [{ f: 2439, pos: [0.35, 2.6, 10.3], look: [0.3, 2.85, -8], fov: 40 }, { f: 2582, pos: [0.45, 2.68, 9.9], look: [0.42, 2.95, -8], fov: 40 }],
  sengaja: [{ f: 2583, pos: [0, 2.05, 9.2], look: [0, 1.9, -4], fov: 42 }, { f: 2700, pos: [0, 2.3, 11.4], look: [0, 2.15, -5], fov: 44 }, { f: 2828, pos: [0, 2.6, 14.2], look: [0, 2.3, -6], fov: 46 }],
  tawa2: [{ f: 2829, pos: [0, 2.05, 9.2], look: [0, 1.88, -4], fov: 42 }, { f: 3026, pos: [0.05, 2.0, 8.9], look: [0.05, 1.85, -4], fov: 42 }],
  foto: [{ f: 3027, pos: [0, 2.0, 9.0], look: [0, 1.86, -4], fov: 42 }, { f: 3272, pos: [0.08, 1.97, 8.75], look: [0.05, 1.84, -4], fov: 42 }],
  epilog: [{ f: 3273, pos: [0, 2.5, 11.0], look: [0, 2.35, -6], fov: 44 }, { f: 3631, pos: [0, 2.65, 13.8], look: [0, 2.35, -6], fov: 45 }],
};
const KICKS = [{ f: 1452, a: 0.03 }, { f: 2318, a: 0.028 }, { f: 2505, a: 0.04 }];
export const camAt = (f) => {
  const S = shotAt(f), c = camFromKeys(CAMS[S.id], f, { kicks: KICKS });
  c.flash = (f >= 3088 && f < 3095) ? 0.55 * (1 - (f - 3088) / 7) : (f >= 2502 && f < 2509) ? 0.35 * (1 - (f - 2502) / 7) : 0;
  c.shadowAt = [0.4, 1.2, -3];
  return c;
};
export const dofAt = (f) => {
  const S = shotAt(f);
  if (S.id === 'yakin' || S.id === 'twist') return { focus: 19.5, cinf: 3 };
  if (S.id === 'naik' || S.id === 'sentuh') return { focus: 19, cinf: 4.5 };
  if (S.id === 'macet' || S.id === 'epilog') return { focus: 12, cinf: 2.5 };
  if (S.id === 'crowd' || S.id === 'sopir' || S.id === 'doa' || S.id === 'polisi') return { focus: 8.5, cinf: 3.5 };
  return { focus: 5.8, cinf: 3.5 };
};

// ---------- banner dialog (teks orisinal) ----------
const BANNERS = [
  [26, 292, ['NYANGKUT DI', 'BILLBOARD!']], [866, 982, ['ITU', 'MANUSIA?!']],
  [1296, 1468, ['NEKAT', 'MANJAT!']], [2124, 2338, ['PELAN-PELAN,', 'PAK!']],
  [2448, 2576, ['TERNYATA', 'BONEKA!']], [2696, 2822, ['MACET', 'TOTAL!']],
  [3036, 3264, ['SPOT FOTO', 'BARU!']], [3380, 3640, ['SPOT FOTO', 'BARU!']],
];
const bannerAt = (f) => {
  for (const [a, b, t] of BANNERS) if (f >= a && f <= b)
    return { banner: t, bannerT: Math.min(M.back(ramp(f, a, a + 10)), 1 - ramp(f, b - 8, b)) };
  return { banner: null, bannerT: 0 };
};

// ---------- world state ----------
export const worldAt = (f) => {
  const S = shotAt(f), d = dollAt(f);
  const W = { angkot: true, angkotX: 0.05, angkotDoor: 0, cars: false, carShift: 0, cart: false, ladder: 0,
    dollX: d.x, dollY: d.y, ...bannerAt(f) };
  switch (S.id) {
    case 'ibu': W.angkotX = -0.1; W.angkotDoor = ease(f, 520, 548); break;
    case 'live': case 'anak': W.angkotDoor = 1; break;
    case 'yakin': case 'twist': W.angkot = false; break;
    case 'macet': W.cars = true; W.carShift = Math.sin(f * 0.05) * 0.05; break;
    case 'sopir': case 'doa': W.cart = true; W.angkotX = 0.45; W.angkotDoor = 1; break;
    case 'teori': break;
    case 'polisi': W.ladder = 0.06 + 0.94 * ease(f, 2032, 2102); W.angkot = false; break;
    case 'naik': case 'sentuh': W.ladder = 1; W.angkotX = 0.32; break;
    case 'tawa1': W.ladder = 1; break;
    case 'manjat': W.angkotX = 0.3; break;
    case 'sengaja': W.cars = f > 2686; W.carShift = Math.sin(f * 0.05) * 0.05; break;
    case 'epilog': W.cars = true; W.carShift = lerp(-0.15, 0.25, ease(f, 3273, 3631)); break;
  }
  return W;
};

// ---------- actors ----------
const R = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const gait = (f, speed) => { const ph = (f / 30) * speed; return { step: ph % 1, bob: Math.abs(Math.sin(ph * Math.PI * 2)) * 0.03 }; };
// hero lane z 3.35 s 1.18 | mid z 1.0 s 1.04 | back z -7.6 s 0.9
const HERO = 1.18, MID = 1.04;

export const actorsAt = (f, T) => {
  const S = shotAt(f), out = [], d = dollAt(f);
  const add = (who, o, x, y, z, s, extra = {}) => {
    const id = idle(f, o.seed || 3);
    out.push(R(T, who, { blink: blinkAt(f, o.seed || 3), bob: q(id.bob + (o.bobAdd || 0), 3), tilt: q((o.tilt0 || 0) + id.tilt, 1), ...o }, [x, y, z], { s, ...extra }));
  };
  // boneka selalu tergantung di board
  out.push(R(T, 'doll', { seed: 41, expr: 'smile', L: 'flopUp', R: 'flopUp', parachute: true, doll: true, blink: 0, headTilt: q(Math.sin(f * 0.045) * 3, 1) },
    [d.x, d.y, -11.5], { s: 1.78, roll: q(d.roll * Math.PI / 180, 3), blob: false }));
  const laughBob = (seed) => Math.abs(Math.sin(f * 0.32 + seed)) * 0.035;
  switch (S.id) {
    case 'hook': {
      add('rider', { seed: 11, expr: 'shock', L: 'bars', R: f > 120 ? 'point' : 'bars', motor: true, headTilt: -9, look: 0.4 }, -0.58, 0.06, 3.3, 1.12);
      add('ibu', { seed: 12, expr: 'shock', L: 'cheek', R: 'cheek', headTilt: -8, look: 0.35 }, 0.6, 0.06, 3.35, HERO);
      add('bapak', { seed: 13, expr: 'shock', L: 'hang', R: 'up', headTilt: -9, look: 0.4 }, 0.05, 0.06, 1.0, MID);
      break;
    }
    case 'rider': {
      const point = f > 338;
      add('rider', { seed: 11, expr: 'shock', L: 'bars', R: point ? 'point' : 'bars', motor: true, headTilt: point ? -11 : -6, look: 0.45 }, -0.3, 0.06, 3.3, 1.15);
      add('ibu', { seed: 12, expr: 'shock', L: 'cheek', R: 'hang', headTilt: -8 }, 0.95, 0.06, 1.1, MID);
      break;
    }
    case 'crowd': {
      add('ibu', { seed: 12, expr: 'shock', L: 'cheek', R: 'cheek', headTilt: -8 }, -0.62, 0.06, 3.35, HERO);
      add('bapak', { seed: 13, expr: 'shock', L: 'hang', R: 'up', headTilt: -9, wv: f * 0.4 }, 0.62, 0.06, 3.35, HERO);
      add('pemuda', { seed: 14, expr: 'nervous', L: 'point', R: 'hang', headTilt: -8 }, -1.2, 0.06, 1.0, MID);
      add('anak', { seed: 15, expr: 'shock', L: 'up', R: 'up', backpack: true, headTilt: -10 }, 0.05, 0.06, 1.05, 0.88);
      add('pedagang', { seed: 16, expr: 'nervous', L: 'hip', R: 'up', headTilt: -8 }, 1.25, 0.06, 1.0, MID);
      add('sopir', { seed: 17, expr: 'shock', L: 'hang', R: 'cheek', headTilt: -8 }, -2.55, 0.06, -7.6, 0.9);
      add('rider', { seed: 18, expr: 'nervous', L: 'hang', R: 'point', headTilt: -8 }, 2.55, 0.06, -7.6, 0.9);
      break;
    }
    case 'ibu': {
      const g = gait(f, 1.1), stepping = f > 528 && f < 575;
      add('ibu', { seed: 12, expr: 'shock', L: 'cheek', R: 'cheek', headTilt: -7, look: 0.35 }, 0.68, 0.06, 3.35, HERO);
      add('ibu', { seed: 22, expr: 'shock', L: 'cheek', R: 'hang', headTilt: -8, step: stepping ? q(g.step, 3) : 0, gaitAmp: 9, gaitLift: 22, bobAdd: stepping ? g.bob : 0 },
        lerp(-0.95, -0.55, ease(f, 528, 575)), 0.06, lerp(1.7, 2.6, ease(f, 528, 575)), 1.1);
      add('sopir', { seed: 17, expr: 'nervous', L: 'hip', R: 'hang', headTilt: -8 }, 1.28, 0.06, 0.9, MID);
      break;
    }
    case 'live': {
      add('bapak', { seed: 13, expr: 'grin', L: f % 70 < 35 ? 'point' : 'wave', R: 'holdUp', phoneHold: true, wv: f * 0.45, headTilt: -4, look: 0.3 }, -0.3, 0.06, 3.35, HERO);
      add('ibu', { seed: 12, expr: 'shock', L: 'cheek', R: 'cheek', headTilt: -8 }, 0.62, 0.06, 3.35, HERO);
      add('pemuda', { seed: 14, expr: 'grin', L: 'hang', R: 'holdUp', phoneHold: true, headTilt: -7 }, -1.15, 0.06, 1.05, MID);
      break;
    }
    case 'anak': {
      add('anak', { seed: 15, expr: 'shock', L: 'up', R: 'point', backpack: true, headTilt: -11, look: 0.4 }, -0.18, 0.06, 3.4, 0.92);
      add('ibu', { seed: 12, expr: 'nervous', L: 'cheek', R: 'hang', headTilt: -8 }, 0.62, 0.06, 3.35, HERO);
      add('bapak', { seed: 13, expr: 'shock', L: 'hang', R: 'up', headTilt: -9 }, -1.05, 0.06, 1.1, MID);
      break;
    }
    case 'yakin': {
      add('bapak', { seed: 13, expr: 'shock', L: 'point', R: 'cheek', headTilt: -10, look: 0.45 }, -0.6, 0.06, 1.2, MID);
      add('ibu', { seed: 12, expr: 'shock', L: 'cheek', R: 'cheek', headTilt: -10 }, 0.14, 0.06, 1.25, MID);
      add('anak', { seed: 15, expr: 'shock', L: 'up', R: 'up', backpack: true, headTilt: -11 }, 0.84, 0.06, 1.2, 0.88);
      break;
    }
    case 'macet': {
      add('rider', { seed: 11, expr: 'nervous', L: 'bars', R: 'bars', motor: true, headTilt: -8 }, -1.55, 0.06, 0.7, 1.02);
      add('rider', { seed: 18, expr: 'shock', L: 'bars', R: 'point', motor: true, motorCol: '#c0302c', headTilt: -9 }, 1.6, 0.06, 0.7, 1.02);
      add('ibu', { seed: 12, expr: 'shock', L: 'cheek', R: 'cheek', headTilt: -8 }, -0.62, 0.06, 3.35, HERO);
      add('bapak', { seed: 13, expr: 'nervous', L: 'hip', R: 'up', headTilt: -9 }, 0.62, 0.06, 3.35, HERO);
      add('pemuda', { seed: 14, expr: 'shock', L: 'up', R: 'up', headTilt: -9 }, 0.0, 0.06, 1.0, MID);
      break;
    }
    case 'sopir': {
      add('pedagang', { seed: 16, expr: 'shock', L: 'hip', R: 'up', headTilt: -10, look: 0.4 }, -0.5, 0.06, 2.75, 1.12);
      add('sopir', { seed: 17, expr: 'nervous', L: 'hip', R: 'point', headTilt: -9, look: 0.4 }, 0.95, 0.06, 2.9, 1.15);
      add('ibu', { seed: 12, expr: 'shock', L: 'cheek', R: 'hang', headTilt: -8 }, 0.38, 0.06, 1.0, MID);
      break;
    }
    case 'manjat': {
      const up = ease(f, 1300, 1372), down = ease(f, 1408, 1468);
      const climbY = lerp(0.06, 2.32, up) - lerp(0, 2.26, down);
      const tremble = (f > 1372 && f < 1408) ? Math.sin(f * 1.7) * 0.035 : 0;
      const g = gait(f, 1.6), climbing = (f > 1300 && f < 1372) || (f > 1408 && f < 1468);
      add('pemuda', { seed: 14, expr: f > 1372 ? 'nervous' : 'grin', L: 'lift', R: 'lift', step: climbing ? q(g.step, 3) : 0, gaitAmp: 13, gaitLift: 34, headTilt: -9, tilt0: q(tremble * 60, 1) },
        2.2 + tremble, climbY, -11.42, 1.0, { blob: climbY < 0.4 });
      add('ibu', { seed: 12, expr: 'shock', L: 'cheek', R: 'cheek', headTilt: -9 }, -0.28, 0.06, 3.35, HERO);
      add('bapak', { seed: 13, expr: 'shock', L: 'up', R: 'up', headTilt: -10, wv: f * 0.4 }, 0.8, 0.06, 3.35, HERO);
      add('anak', { seed: 15, expr: 'shock', L: 'up', R: 'point', backpack: true, headTilt: -10 }, 0.08, 0.06, 1.05, 0.88);
      break;
    }
    case 'teriak': {
      const wv = f * 0.5;
      add('bapak', { seed: 13, expr: 'shock', L: 'wave', R: 'wave', wv, headTilt: -10 }, -0.6, 0.06, 3.35, HERO);
      add('ibu', { seed: 12, expr: 'shock', L: 'up', R: 'up', headTilt: -10 }, 0.6, 0.06, 3.35, HERO);
      add('pemuda', { seed: 14, expr: 'grin', L: 'wave', R: 'point', wv: wv + 2, headTilt: -9 }, -1.32, 0.06, 1.0, MID);
      add('anak', { seed: 15, expr: 'shock', L: 'up', R: 'up', backpack: true, headTilt: -11 }, 0.02, 0.06, 1.05, 0.88);
      add('pedagang', { seed: 16, expr: 'shock', L: 'up', R: 'wave', wv: wv + 4, headTilt: -9 }, 1.34, 0.06, 1.0, MID);
      break;
    }
    case 'doa': {
      add('ibu', { seed: 12, expr: 'nervous', L: 'belly', R: 'belly', headTilt: 7, look: 0 }, -0.42, 0.06, 2.8, 1.12);
      add('pedagang', { seed: 16, expr: 'grin', L: 'hang', R: 'reach', lift: 0.25, headTilt: -4 }, 0.32, 0.06, 2.7, 1.1);
      add('bapak', { seed: 13, expr: 'nervous', L: 'hang', R: 'hold', phoneHold: true, headTilt: 15, look: 0 }, 1.05, 0.06, 2.85, 1.12);
      break;
    }
    case 'teori': {
      add('bapak', { seed: 13, expr: 'nervous', L: 'point', R: 'temple', swirl: f * 0.3, headTilt: -5 }, -0.58, 0.06, 3.35, HERO);
      add('ibu', { seed: 12, expr: 'shock', L: 'cheek', R: 'point', headTilt: -8 }, 0.6, 0.06, 3.35, HERO);
      add('pemuda', { seed: 14, expr: 'grin', L: 'thumb', R: 'hang', headTilt: -7 }, 0.0, 0.06, 1.05, MID);
      add('anak', { seed: 15, expr: 'nervous', L: 'temple', R: 'hang', swirl: f * 0.35 + 2, backpack: true, headTilt: -6 }, -1.12, 0.06, 1.05, 0.88);
      break;
    }
    case 'polisi': {
      const p = ease(f, 2032, 2102), g = gait(f, 1.5), walking = f > 2032 && f < 2102;
      add('polisi', { seed: 19, expr: 'stern', L: walking ? 'hang' : 'point', R: 'hang', step: walking ? q(g.step, 3) : 0, gaitAmp: 10, gaitLift: 24, bobAdd: walking ? g.bob : 0, headTilt: -8, look: 0.4 },
        lerp(3.42, 1.95, p), 0.06, -7.75, 1.02);
      add('ibu', { seed: 12, expr: 'shock', L: 'cheek', R: 'cheek', headTilt: -8 }, -0.6, 0.06, 3.35, HERO);
      add('bapak', { seed: 13, expr: 'nervous', L: 'hang', R: 'up', headTilt: -9 }, 0.6, 0.06, 3.35, HERO);
      add('anak', { seed: 15, expr: 'shock', L: 'up', R: 'up', backpack: true, headTilt: -10 }, 0.02, 0.06, 1.05, 0.88);
      break;
    }
    case 'naik': case 'sentuh': case 'tawa1': {
      const climb = S.id === 'naik' ? ease(f, 2122, 2248) : 1;
      const px = lerp(1.2, 1.78, climb), py = lerp(0.32, 3.28, climb), pz = lerp(-8.2, -10.55, climb);
      const g = gait(f, 0.9), climbing = S.id === 'naik' && f > 2122 && f < 2248;
      let pose = { L: 'lift', R: 'lift', expr: 'stern', headTilt: -9 };
      if (S.id === 'sentuh') pose = { L: 'lift', R: 'reach', lift: 0.55, expr: f > 2318 ? 'grin' : 'nervous', headTilt: f > 2326 ? 9 : -9, look: f > 2326 ? -0.3 : 0.45 };
      if (S.id === 'tawa1') pose = { L: 'lift', R: 'cheek', expr: 'laugh', headTilt: 6, bobAdd: laughBob(3), tilt0: Math.sin(f * 0.32) * 2.5 };
      add('polisi', { seed: 19, step: climbing ? q(g.step, 3) : 0, gaitAmp: 11, gaitLift: 30, ...pose }, px, py, pz, 1.06, { blob: false });
      if (S.id === 'tawa1') {
        add('ibu', { seed: 12, expr: 'laugh', L: 'cheek', R: 'belly', bobAdd: laughBob(1), tilt0: Math.sin(f * 0.32 + 1) * 2.5 }, -0.58, 0.06, 3.35, HERO);
        add('bapak', { seed: 13, expr: 'laugh', L: 'belly', R: 'point', bobAdd: laughBob(2), tilt0: Math.sin(f * 0.32 + 2) * 2.5 }, 0.62, 0.06, 3.35, HERO);
      } else {
        add('ibu', { seed: 12, expr: 'nervous', L: 'cheek', R: 'cheek', headTilt: -9 }, -0.68, 0.06, 1.05, MID);
        add('bapak', { seed: 13, expr: 'nervous', L: 'belly', R: 'belly', headTilt: -9 }, -0.02, 0.06, 1.1, MID);
        add('anak', { seed: 15, expr: 'shock', L: 'cheek', R: 'cheek', backpack: true, headTilt: -10 }, 0.72, 0.06, 1.05, 0.88);
      }
      break;
    }
    case 'twist': {
      const after = f > 2505;
      add('bapak', { seed: 13, expr: after ? 'laugh' : 'shock', L: 'point', R: 'cheek', headTilt: -10, bobAdd: after ? laughBob(2) : 0 }, -0.6, 0.06, 1.2, MID);
      add('ibu', { seed: 12, expr: after ? 'laugh' : 'shock', L: 'cheek', R: 'cheek', headTilt: -10, bobAdd: after ? laughBob(1) : 0 }, 0.14, 0.06, 1.25, MID);
      add('anak', { seed: 15, expr: after ? 'grin' : 'shock', L: 'up', R: 'up', backpack: true, headTilt: -11 }, 0.84, 0.06, 1.2, 0.88);
      break;
    }
    case 'sengaja': {
      const wide = f > 2686;
      add('pedagang', { seed: 16, expr: 'grin', L: 'hip', R: 'thumb', headTilt: -6, look: 0.35 }, wide ? -0.9 : -0.35, 0.06, wide ? 1.0 : 3.35, wide ? MID : HERO);
      add('ibu', { seed: 12, expr: 'laugh', L: 'cheek', R: 'belly', bobAdd: laughBob(1) }, wide ? 0.85 : 0.62, 0.06, wide ? 1.05 : 3.35, wide ? MID : HERO);
      if (wide) { add('rider', { seed: 11, expr: 'nervous', L: 'bars', R: 'bars', motor: true, headTilt: -8 }, -1.55, 0.06, 0.7, 1.02);
        add('bapak', { seed: 13, expr: 'laugh', L: 'belly', R: 'up', bobAdd: laughBob(2) }, 0.0, 0.06, 3.35, HERO); }
      break;
    }
    case 'tawa2': {
      add('ibu', { seed: 12, expr: 'laugh', L: 'cheek', R: 'belly', bobAdd: laughBob(1), tilt0: Math.sin(f * 0.32 + 1) * 2.5 }, -0.6, 0.06, 3.35, HERO);
      const retitle = f > 2932;
      add('bapak', { seed: 13, expr: retitle ? 'grin' : 'laugh', L: retitle ? 'thumb' : 'belly', R: 'holdUp', phoneHold: true, headTilt: retitle ? -3 : 8, bobAdd: laughBob(2) }, 0.52, 0.06, 3.35, HERO);
      add('pemuda', { seed: 14, expr: 'laugh', L: 'belly', R: 'point', bobAdd: laughBob(4) }, 0.0, 0.06, 1.05, MID);
      break;
    }
    case 'foto': {
      add('ibu', { seed: 12, expr: 'grin', L: 'wave', R: 'thumb', wv: f * 0.35, headTilt: -3 }, -0.38, 0.06, 3.35, HERO);
      add('bapak', { seed: 13, expr: 'grin', L: 'hang', R: 'holdUp', phoneHold: true, headTilt: -3 }, 0.52, 0.06, 3.35, HERO);
      const g = gait(f, 1.25), walking = f > 3152;
      add('anak', { seed: 15, expr: 'grin', L: 'wave', R: 'hang', wv: f * 0.45, backpack: true, step: walking ? q(g.step, 3) : 0, gaitAmp: 10, gaitLift: 24, bobAdd: walking ? g.bob : 0 },
        walking ? lerp(-1.18, 1.0, ease(f, 3152, 3260)) : -1.18, 0.06, 1.55, 0.95);
      break;
    }
    case 'epilog': {
      add('ibu', { seed: 12, expr: 'grin', L: 'wave', R: 'thumb', wv: f * 0.3, headTilt: -3 }, -0.62, 0.06, 3.35, HERO);
      add('bapak', { seed: 13, expr: 'grin', L: 'hang', R: 'holdUp', phoneHold: true, headTilt: -3 }, 0.52, 0.06, 3.35, HERO);
      add('anak', { seed: 15, expr: 'grin', L: 'up', R: 'up', backpack: true, headTilt: -6 }, 0.0, 0.06, 1.05, 0.88);
      add('pemuda', { seed: 14, expr: 'grin', L: 'thumb', R: 'hang' }, -1.45, 0.06, 1.0, MID);
      add('pedagang', { seed: 16, expr: 'grin', L: 'hip', R: 'wave', wv: f * 0.3 + 2 }, 1.5, 0.06, 1.0, MID);
      break;
    }
  }
  return out;
};

// ---------- fx ----------
const FX = (key, draw, pos, s, extra = {}) => ({ key, draw, x: pos[0], y: pos[1], z: pos[2], s, blob: false, shadow: false, order: 5, ...extra });
export const fxAt = (f, T) => {
  const S = shotAt(f), out = [], d = dollAt(f);
  if (S.id === 'yakin' || S.id === 'twist') {
    const t = q(((f - S.a) / 46) % 1, 2);
    out.push(FX('ring' + t, (p) => T.fxRing(p, t, '#f4c95d'), [d.x, 3.9, -11.2], 1.7));
  }
  if (S.id === 'twist' && f >= 2502 && f < 2546) {
    const t = q((f - 2502) / 44, 2);
    out.push(FX('burst' + t, (p) => T.fxBurst(p, t, '#ffd83d'), [d.x, 3.6, -11.1], 1.9));
  }
  if (S.id === 'sentuh' && f >= 2314 && f < 2352) {
    const t = q((f - 2314) / 38, 2);
    out.push(FX('burstS' + t, (p) => T.fxBurst(p, t, '#ffffff'), [2.52, 3.55, -11.15], 0.9));
  }
  if (S.id === 'macet' || (S.id === 'sengaja' && f > 2686)) {
    for (const [cx, off] of [[-1.35, 0], [1.25, 21]]) {
      const t = q(((f + off) / 38) % 1, 2);
      out.push(FX('honk' + cx + t, (p) => T.fxRing(p, t, '#ff9a5c'), [cx, 0.35, -3.2], 0.8));
    }
  }
  if (S.id === 'teori') {
    const t = q(((f - S.a) / 60) % 1, 2);
    out.push(FX('stars' + t, (p) => T.fxStars(p, t), [0, 1.85, 1.2], 0.75));
  }
  if (S.id === 'manjat' && f >= 1462 && f < 1496) {
    const t = q((f - 1462) / 34, 2);
    out.push(FX('puff' + t, (p) => { p.g.translate(150, 700); T.fxPuff(p, t); }, [2.4, 0.1, -11.1], 0.65));
  }
  return out;
};
