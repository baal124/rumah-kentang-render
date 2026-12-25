// Shot plan "Datang Terakhir, Duduk Duluan" — timed to voice.mp3 (34.96 s, 30 fps).
// Phrases: 0-143 sampai bandara | 160-174 jalan santai | 178-245 teman panik | 260-362 ojek/koper/kopi |
// 382-459 pengumuman | 473-504 berlari | 518-604 koper mental kopi tumpah | 619-680 pintu ditutup |
// 697-724 petugas menggeleng | 732-814 layar delay | 834-890 duduk kopi | 908-1043 teman tertidur
export const FPS = 30, TOTAL = 1049, DECK = 0;
export const SHOTS = [
  { id: 'hook', a: 0, b: 177, light: 'day' },
  { id: 'friend', a: 178, b: 259, light: 'day' },
  { id: 'ojek', a: 260, b: 381, light: 'day' },
  { id: 'announce', a: 382, b: 472, light: 'day' },
  { id: 'run', a: 473, b: 617, light: 'day' },
  { id: 'gate', a: 618, b: 731, light: 'day' },
  { id: 'delay', a: 732, b: 833, light: 'day' },
  { id: 'sit', a: 834, b: 1048, light: 'warm' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const smooth = (t) => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); };
const lerp = (a, b, t) => a + (b - a) * t;
const lerp3 = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
const ramp = (f, a, b) => clamp((f - a) / (b - a));
const ease = (f, a, b) => smooth(ramp(f, a, b));

// Raka ground path per shot (x,z) — single source for actor, suitcase, cup, camera
export const rakaAt = (f) => {
  const S = shotAt(f);
  switch (S.id) {
    case 'hook': return [lerp(-13.2, -11.4, ease(f, 0, 177)), 0.4];
    case 'ojek': return [lerp(-15.6, -9.2, ease(f, 268, 352)), lerp(-0.6, -1.9, ease(f, 268, 352))];
    case 'announce': return [-8.6, -1.7];
    case 'run': { const t = ramp(f, 473, 617); const e = t * t * (3 - 2 * t) * 0.25 + t * 0.75; return [lerp(-8.6, 13.6, e), lerp(-1.7, 1.9, e)]; }
    case 'gate': return [lerp(13.6, 14.0, ease(f, 618, 645)), 1.5];
    case 'delay': return [13.45, 1.5];
    case 'sit': return [11.45, 0.4];
    default: return [-11.4, 0.4];
  }
};
// walk/run cycle: step phase + bob synced (sample motion system)
const gait = (f, speed) => {
  const ph = (f / 30) * speed;
  return { step: ph % 1, bob: Math.abs(Math.sin(ph * Math.PI * 2)) * (speed > 2 ? 0.055 : 0.028) };
};
const idle = (f, seed) => ({ bob: Math.sin(f * 0.09 + seed * 2.1) * 0.008, tilt: Math.sin(f * 0.06 + seed) * 1.1 });

// ---------- lights (same rig as sample) ----------
export const LIGHTS = {
  day: { az: 130, el: 52, sky: '#d8ecf7', ground: '#8a7a62', hemi: 1.35, sun: '#fff3e0', sunI: 2.3, fog: '#d9e8f0', fogNear: 55, fogFar: 420,
    skyTop: '#3f80d4', skyHor: '#c3daf2', sat: 1.1, vig: 0.2, shadowExt: 16 },
  warm: { az: 95, el: 38, sky: '#f2e2cc', ground: '#8a6a52', hemi: 1.3, sun: '#ffe3b8', sunI: 2.4, fog: '#ecd9bd', fogNear: 55, fogFar: 420,
    skyTop: '#5a86c4', skyHor: '#f2d9ae', sat: 1.12, gain: '#fff4e4', vig: 0.24, shadowExt: 16 },
};
export const lightFor = (S, f) => ({ ...LIGHTS[S.light] });

// ---------- cameras: smootherstep glides, holds creep ----------
const CAMS = {
  hook: [
    { f: 0, pos: [-10.4, 1.7, 5.9], look: [-12.95, 1.22, 0.2], fov: 40 },
    { f: 55, pos: [-10.5, 1.7, 6.0], look: [-12.7, 1.22, 0.2], fov: 40 },
    { f: 140, pos: [-10.2, 2.15, 7.7], look: [-12.9, 1.38, -0.7], fov: 42 },
    { f: 177, pos: [-10.1, 2.2, 7.9], look: [-12.85, 1.4, -0.7], fov: 42 },
  ],
  friend: [
    { f: 178, pos: [11.7, 1.8, 7.2], look: [11.55, 1.28, 1.6], fov: 40 },
    { f: 259, pos: [11.6, 1.78, 7.4], look: [11.55, 1.28, 1.6], fov: 39 },
  ],
  ojek: [
    { f: 260, pos: [-12.6, 1.95, 8.8], look: [-15.9, 1.15, -1.6], fov: 44 },
    { f: 330, pos: [-8.6, 1.9, 6.4], look: [-11.8, 1.18, -1.8], fov: 41 },
    { f: 381, pos: [-6.6, 1.88, 5.8], look: [-9.35, 1.28, -2.0], fov: 40 },
  ],
  announce: [
    { f: 382, pos: [-5.6, 2.0, 6.7], look: [-8.7, 1.45, -1.9], fov: 41 },
    { f: 430, pos: [-5.9, 2.05, 6.2], look: [-8.7, 1.5, -1.9], fov: 40, roll: -2 },
    { f: 472, pos: [-6.1, 2.1, 6.0], look: [-8.7, 1.5, -1.9], fov: 39, roll: -3 },
  ],
  run: null,
  gate: [
    { f: 618, pos: [11.2, 2.0, 7.8], look: [15.5, 1.6, -1.2], fov: 45 },
    { f: 680, pos: [11.5, 1.95, 7.6], look: [15.6, 1.6, -1.3], fov: 44 },
    { f: 731, pos: [11.8, 1.95, 7.4], look: [15.7, 1.6, -1.4], fov: 43 },
  ],
  delay: [
    { f: 732, pos: [12.4, 2.1, 6.6], look: [15.9, 2.4, -2.4], fov: 43 },
    { f: 790, pos: [13.3, 2.65, 5.2], look: [16.5, 3.7, -3.5], fov: 41, roll: -2 },
    { f: 833, pos: [13.6, 2.75, 5.0], look: [16.5, 3.75, -3.5], fov: 40, roll: -2 },
  ],
  sit: [
    { f: 834, pos: [11.85, 1.92, 7.7], look: [11.85, 1.18, 0.2], fov: 42 },
    { f: 1048, pos: [11.85, 1.86, 7.2], look: [11.85, 1.18, 0.2], fov: 41 },
  ],
};
const KICKS = [{ f: 540, a: 0.035 }, { f: 585, a: 0.045 }, { f: 648, a: 0.05 }, { f: 770, a: 0.04 }];
export const camAt = (f) => {
  const S = shotAt(f);
  let c;
  if (S.id === 'run') {
    const [rx, rz] = rakaAt(f);
    const lead = lerp(2.5, 3.1, ramp(f, 473, 617));
    c = { pos: [rx + lead, 1.95 + Math.sin(f * 0.35) * 0.05, 8.3], look: [rx + 0.15, 1.2, rz - 0.3], fov: 44, roll: Math.sin(f * 0.22) * 1.4 };
  } else {
    const K = CAMS[S.id];
    if (f <= K[0].f) c = { ...K[0] };
    else if (f >= K[K.length - 1].f) c = { ...K[K.length - 1] };
    else for (let i = 0; i < K.length - 1; i++) if (f >= K[i].f && f <= K[i + 1].f) {
      const t = smooth((f - K[i].f) / (K[i + 1].f - K[i].f)), a = K[i], b = K[i + 1];
      c = { pos: lerp3(a.pos, b.pos, t), look: lerp3(a.look, b.look, t), fov: lerp(a.fov, b.fov, t), roll: lerp(a.roll || 0, b.roll || 0, t) };
    }
  }
  for (const k of KICKS) { const d = f - k.f; if (d >= 0 && d < 7) { const s = (d % 2 ? -1 : 1) * k.a * (1 - d / 7); c.look = [c.look[0], c.look[1] + s * 3, c.look[2] + s * 2]; c.roll = (c.roll || 0) + s * 20; } }
  c.flash = f >= 765 && f < 771 ? 0.4 * (1 - (f - 765) / 6) : 0;
  c.shadowAt = c.look;
  return c;
};

// ---------- lens ----------
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const dofAt = (f) => {
  const S = shotAt(f), C = camAt(f), [rx, rz] = rakaAt(f);
  switch (S.id) {
    case 'hook': return { focus: dist(C.pos, [rx, 1.4, rz]), cinf: lerp(12, 3, smooth(ramp(f, 55, 140))) };
    case 'friend': return { focus: dist(C.pos, [11.7, 1.4, 2.6]), cinf: 9 };
    case 'ojek': return { focus: dist(C.pos, [rx, 1.4, rz]), cinf: 8 };
    case 'announce': return { focus: dist(C.pos, [rx, 1.5, rz]), cinf: 13 };
    case 'run': return { focus: dist(C.pos, [rx, 1.3, rz]), cinf: 7 };
    case 'gate': return { focus: dist(C.pos, [15.0, 1.5, -1.2]), cinf: 8 };
    case 'delay': return { focus: dist(C.pos, [16.6, 4.05, -3.6]), cinf: 12 };
    case 'sit': return { focus: dist(C.pos, [12.0, 1.25, 0.4]), cinf: 10 };
  }
  return { focus: 8, cinf: 0 };
};

// ---------- world state ----------
export const worldAt = (f) => {
  const S = shotAt(f), [rx, rz] = rakaAt(f);
  const W = { board: 'boarding', door: 0, suit: null, cup: null, puddle: null, plane: S.id === 'friend' || S.id === 'sit', kiosk: S.id !== 'hook', bike: false };
  if (f >= 382 && f < 648) W.board = 'last';
  if (f >= 648 && f < 765) W.board = 'closed';
  if (f >= 765) W.board = 'delay';
  W.door = ease(f, 625, 662);
  const running = S.id === 'run';
  // suitcase + cup are drawn in Raka's card (hand always on handle/cup).
  // Only the parked suitcase beside the bench in the sit shot stays 3D.
  if (S.id === 'sit') W.suit = [10.88, 0, 1.3, 0, 0.18, 0, 0.8];
  if (running && f > 552) { const [px, pz] = rakaAt(565); W.puddle = [px + 0.3, pz + 0.6, lerp(0.4, 1.15, ramp(f, 552, 617))]; }
  return W;
};

// ---------- actors ----------
const blinkAt = (f, seed) => { const per = 38 + (seed * 17) % 31, ph = (f + seed * 13) % per; return ph < 2 ? 0.5 : ph < 4 ? 1 : 0; };
const R = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const q = (x, n = 2) => Math.round(x * 10 ** n) / 10 ** n;

export const actorsAt = (f, T) => {
  const S = shotAt(f), out = [], [rx, rz] = rakaAt(f);
  const raka = (o, pos = [rx, 0, rz], extra = {}) => out.push(R(T, 'raka', { seed: 5, blink: blinkAt(f, 5), ...o }, pos, extra));
  switch (S.id) {
    case 'hook': {
      const g = gait(f, 1.15), id = idle(f, 5);
      raka({ expr: f > 150 ? 'grin' : 'relief', step: q(g.step, 3), gaitAmp: 8, gaitLift: 20, bob: q(g.bob + id.bob, 3), tilt: q(2 + id.tilt, 1), L: 'grip', suit: true, suitTilt: q(Math.sin(f * 0.24) * 2, 1), R: 'hang', look: 0.25 });
      out.push(R(T, 'passA', { seed: 31, step: q(gait(f + 40, 1.0).step, 3), gaitAmp: 7, gaitLift: 16, bob: q(gait(f + 40, 1.0).bob, 3), blink: blinkAt(f, 31) }, [-15.0 + (f % 300) * 0.008, 0, -2.1], {}));
      out.push(R(T, 'passB', { seed: 32, blink: blinkAt(f, 32), expr: 'neutral' }, [-7.6, 0, -2.3], {}));
      break;
    }
    case 'friend': {
      const pace = Math.sin(f * 0.045) * 0.4, g = gait(f, 1.5);
      out.push(R(T, 'friend', { seed: 9, expr: 'nervous', phone: true, R: 'cheek', L: f % 60 < 30 ? 'up' : 'point', step: q(g.step, 3), gaitAmp: 8, gaitLift: 18, bob: q(g.bob, 3), tilt: q(Math.sin(f * 0.045 + 1.2) * 3, 1), blink: blinkAt(f, 9), look: -0.4 },
        [11.7 + pace, 0, 2.6], {}));
      out.push(R(T, 'officer', { seed: 14, expr: 'neutral', blink: blinkAt(f, 14), bob: q(idle(f, 14).bob, 3), tilt: q(idle(f, 14).tilt, 1) }, [15.4, 0.5, -3.35], { blob: false }));
      break;
    }
    case 'ojek': {
      const walking = f > 268 && f < 352, g = gait(f, 1.25), id = idle(f, 5);
      raka({ expr: 'relief', step: walking ? q(g.step, 3) : 0, gaitAmp: 8, gaitLift: 20, bob: q((walking ? g.bob : 0) + id.bob, 3), tilt: q(2 + id.tilt, 1), L: 'grip', suit: true, suitTilt: q(walking ? Math.sin(f * 0.26) * 2 : 0, 1), R: f < 285 ? 'wave' : f >= 355 ? 'hold' : 'hang', cup: f >= 355, cupSide: 'R', wv: f * 0.5, look: 0.3 });
      out.push(R(T, 'ojek', { seed: 17, expr: 'grin', R: f < 300 ? 'wave' : 'hang', wv: f * 0.45, blink: blinkAt(f, 17), bob: q(idle(f, 17).bob, 3), tilt: q(idle(f, 17).tilt, 1) }, [-16.9, 0, -2.7], {}));
      out.push(R(T, 'barista', { seed: 19, expr: f > 340 ? 'grin' : 'neutral', R: f > 340 && f < 372 ? 'reach' : 'hang', blink: blinkAt(f, 19), bob: q(idle(f, 19).bob, 3), tilt: q(idle(f, 19).tilt, 1) }, [-10.05, 0.32, -4.15], { blob: false }));
      break;
    }
    case 'announce': {
      const shock = f > 405;
      raka({ expr: shock ? 'shock' : 'relief', L: 'grip', suit: true, R: shock ? 'holdUp' : 'hold', cup: true, cupSide: 'R', cupTilt: shock ? -14 : 0, headTilt: shock ? -6 : 0, look: shock ? -0.5 : 0.3, blink: shock ? 0 : blinkAt(f, 5), bob: q(idle(f, 5).bob * (shock ? 0.3 : 1), 3), tilt: q(idle(f, 5).tilt * 0.4, 1) });
      out.push(R(T, 'barista', { seed: 19, expr: shock ? 'nervous' : 'neutral', look: -0.4, blink: blinkAt(f, 19), bob: q(idle(f, 19).bob, 3), tilt: q(idle(f, 19).tilt, 1) }, [-10.05, 0.32, -4.15], { blob: false }));
      break;
    }
    case 'run': {
      const g = gait(f, 2.9);
      const pump = Math.sin(f * 0.61) > 0;
      const suitFlip = Math.max(0, Math.sin(ramp(f, 532, 556) * Math.PI)) * 16 + Math.max(0, Math.sin(ramp(f, 578, 600) * Math.PI)) * 12;
      const spill = Math.max(0, Math.sin(ramp(f, 545, 575) * Math.PI));
      raka({ expr: f > 560 ? 'shock' : 'nervous', step: q(g.step, 3), gaitAmp: 20, gaitLift: 52, bob: q(g.bob, 3), tilt: q(10 + Math.sin(f * 0.61) * 2.5, 1), L: 'grip', suit: true, suitTilt: q(3 + Math.sin(f * 0.55) * 2 + suitFlip * 0.35, 1), suitBounce: q(Math.abs(Math.sin(f * 0.55)) * 4 + suitFlip * 0.2, 1), R: pump ? 'holdUp' : 'hold', cup: true, cupSide: 'R', cupTilt: q(-10 - spill * 38, 1), look: 0.55, blink: blinkAt(f, 5) });
      if (f > 500) out.push(R(T, 'passB', { seed: 32, expr: f > 545 && f < 600 ? 'shock' : 'neutral', L: 'cheek', R: 'cheek', blink: blinkAt(f, 32), bob: q(idle(f, 32).bob, 3), tilt: q(-4 + idle(f, 32).tilt, 1) }, [3.2, 0, -2.2], {}));
      break;
    }
    case 'gate': case 'delay': {
      const pant = S.id === 'gate' && f < 680;
      raka({ expr: S.id === 'delay' && f > 765 ? 'shock' : pant ? 'nervous' : 'stubborn', L: 'grip', suit: true, R: 'hold', cup: true, cupSide: 'R', headTilt: pant ? 5 + Math.sin(f * 0.5) * 2 : 0, bob: q(pant ? Math.abs(Math.sin(f * 0.5)) * 0.03 : idle(f, 5).bob, 3), tilt: q(3 + idle(f, 5).tilt, 1), look: 0.5, blink: blinkAt(f, 5) });
      const shake = f >= 697 && f <= 728 ? 8 * Math.sin((f - 697) / 31 * Math.PI * 3) : 0;
      out.push(R(T, 'officer', { seed: 14, expr: S.id === 'delay' && f > 765 ? 'nervous' : 'stern', headTilt: q(shake, 1), L: 'cross', R: 'cross', look: -0.45, blink: blinkAt(f, 14), bob: q(idle(f, 14).bob, 3), tilt: q(idle(f, 14).tilt, 1) }, [15.4, 0.5, -3.35], { blob: false }));
      break;
    }
    case 'sit': {
      const sip = Math.max(0, Math.sin(ramp(f, 880, 930) * Math.PI)) + Math.max(0, Math.sin(ramp(f, 985, 1030) * Math.PI));
      raka({ seated: true, expr: sip > 0.4 ? 'relief' : 'grin', L: 'belly', R: sip > 0.25 ? 'sip' : 'hold', cup: true, cupSide: 'R', cupTilt: q(-sip * 32, 1), headTilt: q(-sip * 7 + idle(f, 5).tilt, 1), bob: q(idle(f, 5).bob, 3), tilt: q(idle(f, 5).tilt, 1), look: 0.35, blink: blinkAt(f, 5) }, [11.45, 0.02, 0.95], { blob: false });
      out.push(R(T, 'friend', { seed: 9, seated: true, expr: 'snore', blink: 1, headTilt: 13, tilt: 5, L: 'belly', R: 'belly', bob: q(Math.sin(f * 0.07) * 0.012, 3) }, [12.65, 0.02, 0.95], { blob: false }));
      break;
    }
  }
  return out;
};

// ---------- 2D effects ----------
const FX = (key, draw, pos, s, extra = {}) => ({ key, draw, x: pos[0], y: pos[1], z: pos[2], s, blob: false, shadow: false, order: 5, ...extra });
export const fxAt = (f, T) => {
  const S = shotAt(f), out = [], [rx, rz] = rakaAt(f);
  if (S.id === 'announce' && f > 390) {
    const t = q(((f - 390) / 42) % 1, 2);
    out.push(FX('ring' + t, (p) => T.fxRing(p, t, '#2e7f86'), [-4, 3.6, -3.7], 0.85));
  }
  if (S.id === 'run') {
    for (let i = 0; i < 4; i++) {
      const t = ((f * 0.06 + i * 0.27) % 1);
      if (f > 545) out.push(FX('drop', (p) => T.fxDrip(p), [rx + 0.42 - t * 0.9, 1.25 - t * 1.15, rz + 0.5], 0.09));
    }
    const t = q(((f - 473) / 26) % 1, 2);
    out.push(FX('puff' + t, (p) => { p.g.translate(150, 700); p.g.scale(1.1, 1.1); T.fxPuff(p, t); }, [rx - 0.7, 0.05, rz + 0.3], 0.5));
  }
  if (S.id === 'gate' && f >= 648 && f < 675) {
    const t = q((f - 648) / 27, 2);
    out.push(FX('puffD' + t, (p) => { p.g.translate(150, 700); T.fxPuff(p, t); }, [18.6, 0.1, -5.9], 0.7));
  }
  if (S.id === 'delay' && f >= 765 && f < 800) {
    const t = q((f - 765) / 35, 2);
    out.push(FX('burst' + t, (p) => T.fxBurst(p, t, '#f4c95d'), [16.6, 4.05, -3.3], 1.15));
  }
  if (S.id === 'sit') {
    const t = q(((f - 834) / 55) % 1, 2);
    out.push(FX('z' + t, (p) => T.fxZ(p, t), [12.85, 1.6, 0.6], 0.5));
  }
  return out;
};
