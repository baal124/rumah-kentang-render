FACE.snore = { eye: ["dash", "dash"], brow: [0, -1], mouth: "o" };
FACE.stubborn = { eye: ["lid", "lid"], brow: [4, -3], mouth: "frown" };
FACE.squint = { eye: ["slit", "slit"], brow: [3, -2], mouth: "dash" };

// ---------------- Roman-era cast (our own designs), built on the Pen / blob / face helpers above ----------------
const STEEL = "#aeb6bf", BRASS = "#d9a845", LEATHER = "#7a4a2a";
export const OUTFITS = {
  legion: { tunic: "#b8322f", cape: "#8f2228", skin: SKIN, helmet: true, armor: true, spear: true, shield: true },
  old: { tunic: "#9c4a3c", cape: "#6e3330", skin: "#f3d6bb", helmet: "old", armor: true, spear: true, shield: false, beard: "#f4f1ea", brows: "#f4f1ea" },
  toga: { tunic: "#f1ead8", skin: "#f5c9a0", toga: "#6b3c8f", hair: "#3b2a20", stout: true },
  civA: { tunic: "#4f7fb8", skin: "#f5c9a0", hair: "#5a3b2a" },
  civB: { tunic: "#d9a441", skin: SKIN, hair: "#2b211c", dress: "#c25a7a" },
  civC: { tunic: "#5d8a3a", skin: "#c99067", hair: "#1e1714", stout: true },
  workA: { tunic: "#8a5d3b", skin: "#f5c9a0", cap: "#c2733a", apron: "#d8c9a6" },
  workB: { tunic: "#3f6a6f", skin: "#ecd0b6", cap: "#5b4a8a", moustache: "#4a3020" },
  raka: { tunic: "#1f8a8c", skin: "#f5c9a0", hair: "#241a14" },
  friend: { tunic: "#e0a32e", skin: "#c99067", hair: "#17110d", stout: true },
  officer: { tunic: "#274b73", skin: "#ecd0b6", cap: "#1d3a5c", badge: true },
  barista: { tunic: "#7a4a2a", skin: "#f5c9a0", cap: "#2e7f86", apron: "#f1ead8" },
  ojek: { tunic: "#3d9b4f", skin: "#c99067", cap: "#2b2b30" },
  passA: { tunic: "#c25a7a", skin: SKIN, hair: "#2b211c", dress: "#8a5aa8" },
  passB: { tunic: "#5d8a3a", skin: "#f5c9a0", hair: "#5a3b2a" },
  rider: { tunic: "#2b6cb8", skin: "#c99067", cap: "#c0302c" },
  ibu: { tunic: "#c25a7a", skin: "#f5c9a0", hijab: "#8a5aa8", dress: "#7a4a8a", stout: true },
  bapak: { tunic: "#3f6a6f", skin: "#c99067", hair: "#17110d", moustache: "#17110d", stout: true },
  anak: { tunic: "#f1ead8", skin: "#f5c9a0", cap: "#c0302c" },
  polisi: { tunic: "#274b73", skin: "#c99067", cap: "#1d3a5c", badge: true },
  doll: { tunic: "#f06414", skin: "#ffd9a8", cap: "#274b73" },
  pemuda: { tunic: "#5d8a3a", skin: "#c99067", hair: "#241a14" },
  pedagang: { tunic: "#d9a441", skin: "#c99067", cap: "#5b4a8a", apron: "#f1ead8" },
  sopir: { tunic: "#8a5d3b", skin: "#ecd0b6", hair: "#2b211c" },
  darma: { tunic: "#7a3b5e", skin: "#f5c9a0", hair: "#241a14", moustache: "#241a14", stout: true },
  penyidik: { tunic: "#24304d", skin: "#c99067", cap: "#1a2338", badge: true },
  penyidik2: { tunic: "#31456e", skin: "#f5c9a0", hair: "#17110d", badge: true },
  pembantu: { tunic: "#d9a441", skin: "#f5c9a0", hijab: "#2e7f86", dress: "#8a5d3b", apron: "#f1ead8" },
  kitiw: { tunic: "#f06414", skin: "#f5c9a0", hair: "#241a14" },
  sari: { tunic: "#c25a7a", skin: "#f5c9a0", hijab: "#2e7f86", dress: "#7a4a8a", apron: "#f6f0e0", stout: true },
  haji: { tunic: "#f1ead8", skin: "#c99067", cap: "#f6f8fa", apron: "#3f6a6f", stout: true },
  dedi: { tunic: "#2e7f86", skin: "#c99067", cap: "#c0302c", apron: "#5a3b2a" },
  rina: { tunic: "#e0a32e", skin: "#f5c9a0", hijab: "#c25a7a", dress: "#5d8a3a" },
  ujang: { tunic: "#3a3f4a", skin: "#c99067", cap: "#e86a17" },
  anakmuda: { tunic: "#2b6cb8", skin: "#f5c9a0", hair: "#17110d" },
  ibu2: { tunic: "#8a5aa8", skin: "#c99067", hijab: "#d9a441", dress: "#3f6a6f", stout: true },
  siswa: { tunic: "#f6f8fa", skin: "#f5c9a0", hair: "#17110d" },
};

/** galea: iron bowl, brass brow band, cheek guards, transverse red crest */
const galea = (p, H, cx, hc, light, thick, ow, old, u) => {
  const crest = old ? "#8d4b3f" : "#d2372f", bowl = old ? "#8f8a7e" : STEEL;
  // crest (behind the bowl top)
  const cy0 = hc - H.b * 0.98;
  const cr = ellPts(cx, cy0, 0.66 * 2 * H.a, 0.42 * 2 * H.b, 180, 360, 0, 40);
  cr.push([cx + 0.66 * 2 * H.a * 0.98, cy0 + 4 * u], [cx - 0.66 * 2 * H.a * 0.98, cy0 + 4 * u]);
  const crP = [...ellPts(cx, cy0 + 2 * u, 0.62 * 2 * H.a, 0.36 * 2 * H.b, 180, 360, 0, 40)];
  p.shadedFill(crP, crest, mul(crest, [0.7, 0.62, 0.7]), light, 0.62 * 2 * H.a, 0.3);
  p.clip(crP, () => { for (let i = -9; i <= 9; i++) p.stroke([[cx + i * 7.4 * u, cy0], [cx + i * 9.4 * u, cy0 - 0.62 * H.b * Math.cos(i / 11)]], 1.4 * u, mul(crest, [0.62, 0.55, 0.62])); });
  if (old) p.clip(crP, () => { for (let i = 0; i < 6; i++) p.ell(cx + (i - 3) * 22 * u, cy0 - 18 * u - (i % 2) * 10 * u, 9 * u, 5 * u, "#6f6a5e", 0); });
  p.inkRing(crP, ow * 0.85, thick);
  p.poly(rrect(cx - 10 * u, cy0 - 6 * u, cx + 10 * u, cy0 + 6 * u, 3 * u), BRASS, 2 * u);
  // bowl: upper head cap
  const bandY = hc - H.b * 0.42;
  const bp = ellPts(cx, bandY, H.a * 1.05, H.b * 0.66, 180, 360, 0, 48);
  p.shadedFill(bp, bowl, mul(bowl, [0.62, 0.64, 0.72]), light, H.a, 0.4);
  p.clip(bp, () => {
    p.stroke(ellPts(cx - 20 * u, bandY - 0.3 * H.b, 0.25 * H.a, 0.18 * H.b, 200, 300, 0, 16), 4 * u, "#ffffff55");
    if (old) for (let i = 0; i < 9; i++) p.ell(cx + Math.sin(i * 2.3) * 0.8 * H.a, bandY - (0.08 + 0.5 * ((i * 0.37) % 1)) * H.b, (3 + (i % 3) * 2) * u, (2 + (i % 2)) * u, "#8a4b22", 0);
  });
  p.inkRing(bp, ow * 0.9, thick);
  p.band([[cx - H.a * 1.04, bandY], [cx + H.a * 1.04, bandY]], old ? "#a88a4a" : BRASS, 7 * u, 1.8 * u, "round");
  for (const s of [-1, 1]) p.dot(cx + s * 0.55 * H.a, bandY, 2.2 * u, "#fff3c4");
};
const cheeks = (p, H, cx, hc, light, ow, old, u) => {
  const bowl = old ? "#8f8a7e" : STEEL;
  for (const s of [-1, 1]) {
    const x0 = cx + s * 0.78 * H.a, x1 = cx + s * 1.07 * H.a, y0 = hc - H.b * 0.42, y1 = hc + H.b * 0.48;
    const pts = [[x0, y0], [x1, y0], [x1 - s * 0.04 * H.a, y1 - 0.1 * H.b], [x0 + s * 0.06 * H.a, y1], [x0 - s * 0.05 * H.a, (y0 + y1) / 2]];
    p.shadedFill(pts, bowl, mul(bowl, [0.62, 0.64, 0.72]), light, 0.2 * H.a, 0.3);
    p.poly(pts, null, ow * 0.8);
    p.dot((x0 + x1) / 2, (y0 + y1) / 2 - 0.05 * H.b, 2.2 * u, BRASS);
  }
};
const cobweb = (p, cx, cy, r, u) => {
  const g = p.g; g.save(); g.globalAlpha = 0.8;
  for (let i = 0; i < 7; i++) { const a = -Math.PI * (0.05 + 0.9 * i / 6); p.stroke([[cx, cy], [cx + Math.cos(a) * r, cy + Math.sin(a) * r]], 1.1 * u, "#f2f2f2"); }
  for (let k = 1; k <= 4; k++) { const rr = r * k / 4.3, pts = []; for (let i = 0; i < 7; i++) { const a = -Math.PI * (0.05 + 0.9 * i / 6); pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]); } p.stroke(pts, 1 * u, "#f2f2f2"); }
  g.restore();
};

/** front-facing Roman-era character. opts: expr, blink, look, facing, seed, L/R arm poses, tilt, headTilt, bob, nohelmet, light */
export const romanFront = (p, key, opts = {}) => {
  const O = typeof key === "string" ? OUTFITS[key] : key;
  const { expr = "neutral", blink = 0, look = 0, facing = 0, seed = 3, L = "hang", R = O.spear ? "spear" : "hang", tilt = 0, headTilt = 0,
    bob = 0, nohelmet = false, light = rad(-120), web = false, step = 0 } = opts;
  const lid = lidOf(blink), skin = opts.skin ?? O.skin ?? SKIN;
  const H = headBlob(seed, 118, facing), W = 2 * H.a, HH = 2 * H.b, u = W / 100;
  const torsoL = O.stout ? 1.12 : 1.08, legsL = opts.seated ? 1.0 : 1.38, sole = 975;
  const torsoBot = sole - legsL * HH - bob * HH, chin = torsoBot - torsoL * HH, hc = chin - H.b, hipY = torsoBot - 0.12 * HH;
  const thick = thickAngle(light), ow = 5 * u, cx = 300;
  const legCol = mix(O.tunic, INK, 0.62), armCol = mix(O.tunic, INK, 0.5);
  const helmet = !!O.helmet && !nohelmet, old = O.helmet === "old";
  p.rot = null;
  // ---- cape behind everything ----
  if (O.cape) {
    const cp = [[cx - 0.48 * W, chin + 0.08 * HH], [cx + 0.48 * W, chin + 0.08 * HH], [cx + 0.62 * W, sole - 0.55 * HH], [cx + 0.2 * W, sole - 0.45 * HH], [cx - 0.2 * W, sole - 0.5 * HH], [cx - 0.62 * W, sole - 0.55 * HH]];
    p.gradFill(cp, O.cape, mul(O.cape, [0.6, 0.6, 0.7]), light); p.inkRing(cp, ow * 0.8, thick);
  }
  // ---- legs ----
  const dress = !!O.dress;
  if (opts.seated) {
    // seated on a bench: knees at the seat edge, shins hang vertical, shoes flat on the floor
    for (const side of [-1, 1]) {
      const kx = cx + side * 30 * u, ky = sole - 0.72 * HH, ax = cx + side * 32 * u;
      p.stroke(curve([cx + side * 18 * u, hipY], [kx, ky - 0.18 * HH], [kx, ky]), 7 * u, legCol); // thigh under skirt
      p.stroke([[kx, ky], [ax, sole - 6 * u]], 6.4 * u, legCol); // shin
      p.stroke([[ax - side * 4 * u, sole - 3 * u], [ax + side * 15 * u, sole - 2.5 * u]], 8.5 * u + 3, INK);
      p.stroke([[ax - side * 4 * u, sole - 3 * u], [ax + side * 15 * u, sole - 2.5 * u]], 8.5 * u, "#5a3b2a"); // shoe
    }
  }
  for (const side of opts.seated ? [] : [-1, 1]) {
    if (opts.doll) { // kaki boneka lemas terkulai: lutut menekuk, betis menjuntai, sepatu menunduk
      const hx = cx + side * 17 * u, kx = cx + side * 30 * u, ky = hipY + 0.62 * HH;
      const ax = cx + side * 34 * u, ay = sole - 26 * u;
      p.stroke(curve([hx, hipY], [kx, ky - 0.3 * HH], [kx, ky]), 11 * u, INK);
      p.stroke(curve([hx, hipY], [kx, ky - 0.3 * HH], [kx, ky]), 8 * u, "#274b73"); // celana jumpsuit navy
      p.stroke(curve([kx, ky], [ax + side * 6 * u, (ky + ay) / 2], [ax, ay]), 9.5 * u, INK);
      p.stroke(curve([kx, ky], [ax + side * 6 * u, (ky + ay) / 2], [ax, ay]), 6.6 * u, "#274b73");
      for (let k = 0; k < 4; k++) p.stroke([[kx - 6 * u + k * 4 * u, ky + 8 * u + k * 16 * u], [kx - 1 * u + k * 4 * u, ky + 12 * u + k * 16 * u]], 1.8 * u, "#fff3d6"); // jahitan
      p.poly([[ax - 9 * u, ay - 4 * u], [ax + side * 15 * u, ay + 8 * u], [ax + side * 13 * u, ay + 20 * u], [ax - 8 * u, ay + 12 * u]], "#274b73", 3 * u); // sepatu menunduk
      p.stroke([[ax - 8 * u, ay + 12 * u], [ax + side * 13 * u, ay + 20 * u]], 3 * u, "#f6f8fa");
      continue;
    }
    const ph = Math.PI * 2 * (step + (side > 0 ? 0.5 : 0));
    const amp = opts.gaitAmp ?? (step ? 16 : 0);
    const up = Math.max(0, Math.sin(ph)) * (opts.gaitLift ?? 26) * (step ? 1 : 0);
    const swing = Math.cos(ph) * amp * u * (step ? 1 : 0);
    const hx = cx + side * 16 * u, fx = cx + side * 26 * u + swing, fy = sole - 4 * u - up;
    p.stroke(curve([hx, hipY], [(hx + fx) / 2 + swing * 0.35 + side * 2 * u, (hipY + fy) / 2 - up * 0.25], [fx, fy]), 5.8 * u, legCol);
    const sandal = O.helmet ? LEATHER : "#5a3b2a";
    p.stroke([[fx - side * 3 * u, fy], [fx + side * 13 * u, fy + 0.5 * u]], 7.5 * u + 3, INK);
    p.stroke([[fx - side * 3 * u, fy], [fx + side * 13 * u, fy + 0.5 * u]], 7.5 * u, sandal);
    p.stroke([[fx - side * 2 * u, fy + 3.4 * u], [fx + side * 12 * u, fy + 3.9 * u]], 2.6 * u, "#f6f8fa"); // sol sepatu putih
    if (O.helmet) for (let k = 1; k <= 3; k++) p.stroke([[fx - 4 * u, fy - k * 0.07 * HH], [fx + 4 * u, fy - k * 0.07 * HH - 2 * u]], 2 * u, LEATHER);
  }
  // ---- upper body ----
  p.rot = tilt ? [rad(tilt), cx, hipY] : null;
  const T = { a: (0.4 * W) / 1.06 * (O.stout ? 1.12 : 1), b: 0.5 * (torsoBot - (chin - 0.25 * HH)), nTop: 2.2, nBot: 2.6, egg: O.stout ? 0.17 : 0.12, asym: 0.04 * facing, rot: 0, noise: 0.006, seed: seed + 7 };
  const tcx = cx + 3 * u * facing, tcy = torsoBot - T.b, tp = blobPts(tcx, tcy, T);
  const S = (side) => [tcx + side * 0.85 * T.a, chin + 0.12 * HH];
  const arm = (side, pose) => {
    const s = S(side), X = (k) => tcx + side * (T.a * 1.1 + k * u);
    switch (pose) {
      case "spear": return { pts: [s, [X(6), s[1] + 0.42 * HH], [X(10), s[1] + 0.2 * HH]], front: false };
      case "point": return { pts: [s, [X(28), s[1] - 0.02 * HH], [X(62), s[1] - 0.1 * HH]], front: false, finger: true };
      case "up": return { pts: [s, [X(14), s[1] - 0.3 * HH], [X(22), s[1] - 0.75 * HH]], front: false };
      case "flopUp": return { pts: [s, [X(26), s[1] - 0.34 * HH], [X(38), s[1] - 0.52 * HH]], front: false }; // lengan boneka terangkat tapi pergelangan lemas
      case "wave": return { pts: [s, [X(16), s[1] - 0.2 * HH], [X(30 + 10 * Math.sin(opts.wv || 0)), s[1] - 0.62 * HH]], front: false };
      case "hip": return { pts: [s, [X(22), s[1] + 0.3 * HH], [tcx + side * T.a * 0.95, torsoBot - 0.3 * HH]], front: false };
      case "belly": return { pts: [s, [X(8), s[1] + 0.45 * HH], [tcx + side * 0.25 * T.a, torsoBot - 0.35 * HH]], front: true };
      case "temple": return { pts: [s, [X(26), s[1] + 0.05 * HH], [cx + side * (H.a + 16 * u), hc - 0.1 * HH]], front: false, swirl: true };
      case "lift": return { pts: [s, [X(20), s[1] - 0.25 * HH], [X(4), s[1] - 0.82 * HH]], front: false };
      case "shield": return { pts: [s, [X(4), s[1] + 0.4 * HH], [tcx + side * 0.6 * T.a, torsoBot - 0.1 * HH]], front: true };
      case "cross": return { pts: [s, [X(2), s[1] + 0.38 * HH], [tcx - side * 0.45 * T.a, s[1] + 0.32 * HH]], front: true };
      case "reach": { const lf = (opts.lift || 0) * 0.62 * HH; return { pts: [s, [X(42), s[1] - 0.12 * HH - lf * 0.6], [X(82), s[1] - 0.5 * HH - lf]], front: true }; }
      case "cheek": return { pts: [s, [X(16), s[1] + 0.05 * HH], [cx + side * (H.a + 2 * u), hc + 0.25 * H.b]], front: false };
      case "grip": return { pts: [s, [X(14), s[1] + 0.55 * HH], [tcx + side * (T.a + 22 * u), torsoBot + 0.02 * HH]], front: true };
      case "hold": return { pts: [s, [X(24), s[1] + 0.42 * HH], [tcx + side * (T.a + 30 * u), torsoBot - 0.3 * HH]], front: true };
      case "holdUp": return { pts: [s, [X(26), s[1] + 0.3 * HH], [tcx + side * (T.a + 34 * u), torsoBot - 0.52 * HH]], front: true };
      case "sip": return { pts: [s, [X(30), s[1] + 0.3 * HH], [cx + side * (H.a + 16 * u), hc + 0.5 * H.b]], front: true };
      case "bars": return { pts: [s, [X(26), s[1] + 0.62 * HH], [tcx + side * (T.a + 40 * u), torsoBot + 0.28 * HH]], front: true };
      case "thumb": return { pts: [s, [X(20), s[1] + 0.12 * HH], [X(44), s[1] - 0.12 * HH]], front: false, thumb: true };
      default: return { pts: [s, [X(4), s[1] + 0.48 * HH], [X(3), chin + 1.04 * HH]], front: false };
    }
  };
  const arms = [arm(-1, L), arm(1, R)];
  const drawArm = (a) => {
    // grip/hold arms: ink under-stroke + thicker sleeve so the arm reads at phone size
    if (a.front) p.stroke(curve(a.pts[0], a.pts[1], a.pts[2]), 9.5 * u, INK);
    p.stroke(curve(a.pts[0], a.pts[1], a.pts[2]), (a.front ? 6.4 : 5.2) * u, armCol);
    const [hx, hy] = a.pts[2];
    // skin hand with ink outline, drawn last over handle/cup so the grip is unmistakable
    p.ell(hx, hy, 10 * u, 9 * u, skin, 3.2 * u);
    if (a.finger) { const dx = a.pts[2][0] - a.pts[1][0], dy = a.pts[2][1] - a.pts[1][1], l = Math.hypot(dx, dy); p.stroke([[hx, hy], [hx + dx / l * 14 * u, hy + dy / l * 14 * u]], 2.6 * u); }
    if (a.thumb) p.stroke([[hx, hy], [hx + Math.sign(hx - cx) * 6 * u, hy - 12 * u]], 2.6 * u);
  };
  // spear behind
  if (O.spear && R === "spear") {
    const [hx, hy] = arms[1].pts[2], s0 = [hx + 2 * u, sole - 2 * u], s1 = [hx - 3 * u, 70];
    p.band([s0, s1], old ? "#6d5236" : "#8a5a34", 4.2 * u, 1.4 * u, "round");
    const tip = [[s1[0] - 7 * u, s1[1] + 6 * u], [s1[0], s1[1] - 34 * u], [s1[0] + 7 * u, s1[1] + 6 * u], [s1[0], s1[1] + 14 * u]];
    p.poly(tip, old ? "#8b7c6a" : "#c9cfd6", 2 * u);
    if (web) cobweb(p, s1[0] - 2 * u, s1[1] + 60 * u, 70 * u, u);
  }
  for (const a of arms) if (!a.front) drawArm(a);
  // torso
  if (dress) {
    const D = { a: 0.5 * W * 0.98, b: 0.5 * ((sole - 0.35 * HH) - (chin - 0.2 * HH)), nTop: 2.0, nBot: 3.0, egg: 0.35, asym: 0, rot: 0, noise: 0.006, seed: seed + 9 };
    const dp = blobPts(cx, sole - 0.35 * HH - D.b, D);
    p.gradFill(dp, O.dress, mul(O.dress, SH_CLOTH), light); p.inkRing(dp, ow, thick);
  }
  // skirt / pteruges below the torso
  if (!dress) {
    const sk = [[tcx - 0.92 * T.a, torsoBot - 0.2 * HH], [tcx + 0.92 * T.a, torsoBot - 0.2 * HH], [tcx + 1.0 * T.a, torsoBot + 0.3 * HH], [tcx - 1.0 * T.a, torsoBot + 0.3 * HH]];
    p.gradFill(sk, O.tunic, mul(O.tunic, SH_CLOTH), light); p.poly(sk, null, ow * 0.8);
    if (O.armor) for (let i = -3; i <= 3; i++) { const x = tcx + i * 0.27 * T.a, st = [[x - 9 * u, torsoBot - 0.05 * HH], [x + 9 * u, torsoBot - 0.05 * HH], [x + 9 * u, torsoBot + 0.22 * HH], [x - 9 * u, torsoBot + 0.22 * HH]]; p.poly(st, old ? "#5e4632" : LEATHER, 1.6 * u); }
  }
  p.gradFill(tp, O.tunic, mul(O.tunic, SH_CLOTH), light);
  p.clip(tp, () => {
    if (O.armor) {
      const top = chin - 0.1 * HH, bot = torsoBot - 0.25 * HH, n = 5;
      for (let i = 0; i < n; i++) {
        const y0 = top + (bot - top) * i / n, y1 = top + (bot - top) * (i + 1) / n;
        const c = old ? (i % 2 ? "#8d8679" : "#9a9384") : (i % 2 ? "#a7b0ba" : "#bcc4cc");
        p.poly([[tcx - 1.5 * T.a, y0], [tcx + 1.5 * T.a, y0 + 3 * u], [tcx + 1.5 * T.a, y1 + 3 * u], [tcx - 1.5 * T.a, y1]], c, 1.8 * u);
      }
      p.band([[tcx - 1.4 * T.a, torsoBot - 0.2 * HH], [tcx + 1.4 * T.a, torsoBot - 0.2 * HH]], LEATHER, 0.08 * HH, 1.5 * u);
      for (let i = -2; i <= 2; i++) p.dot(tcx + i * 0.3 * T.a, torsoBot - 0.2 * HH, 2.4 * u, BRASS);
      if (old) for (let i = 0; i < 5; i++) p.ell(tcx + Math.sin(i * 1.7) * 0.7 * T.a, top + (bot - top) * ((i * 0.31) % 1), 6 * u, 3 * u, "#8a4b22", 0);
    } else {
      p.band([[tcx - 1.4 * T.a, torsoBot - 0.24 * HH], [tcx + 1.4 * T.a, torsoBot - 0.24 * HH]], O.apron ? "#5a3b2a" : "#e2c27a", 0.05 * HH, 1.2 * u);
      if (O.toga) p.band([[tcx - 1.0 * T.a, chin - 0.1 * HH], [tcx + 1.1 * T.a, torsoBot - 0.1 * HH]], O.toga, 0.16 * HH, 1.6 * u);
      if (O.apron) p.poly([[tcx - 0.55 * T.a, torsoBot - 0.2 * HH], [tcx + 0.55 * T.a, torsoBot - 0.2 * HH], [tcx + 0.6 * T.a, torsoBot + 0.2 * HH], [tcx - 0.6 * T.a, torsoBot + 0.2 * HH]], O.apron, 1.6 * u);
      // kerah, kancing, kantong dada (detail pakaian terbaca di ukuran HP)
      p.poly([[tcx - 0.34 * T.a, chin - 0.06 * HH], [tcx, chin + 0.2 * HH], [tcx - 0.05 * T.a, chin - 0.08 * HH]], mix(O.tunic, INK, 0.35), 1.6 * u);
      p.poly([[tcx + 0.34 * T.a, chin - 0.06 * HH], [tcx, chin + 0.2 * HH], [tcx + 0.05 * T.a, chin - 0.08 * HH]], mix(O.tunic, INK, 0.35), 1.6 * u);
      p.stroke([[tcx, chin + 0.2 * HH], [tcx, torsoBot - 0.28 * HH]], 2 * u, mix(O.tunic, INK, 0.45));
      for (let k = 0; k < 3; k++) p.dot(tcx, chin + (0.34 + k * 0.2) * HH, 3.4 * u, "#f6f8fa");
      p.poly(rrect(tcx + 0.34 * T.a, chin + 0.36 * HH, tcx + 0.72 * T.a, chin + 0.62 * HH, 3 * u), mix(O.tunic, INK, 0.18), 1.8 * u);
      p.stroke([[tcx + 0.34 * T.a, chin + 0.44 * HH], [tcx + 0.72 * T.a, chin + 0.44 * HH]], 1.8 * u, mix(O.tunic, INK, 0.45));
      if (O.badge) { // badge polisi generik di dada kiri penonton: perisai emas + bintang + pita POLISI, tanpa logo lembaga nyata
        const bx = tcx - 0.52 * T.a, by = chin + 0.3 * HH;
        const shield = [[bx - 0.24 * T.a, by], [bx + 0.24 * T.a, by], [bx + 0.24 * T.a, by + 0.17 * HH], [bx, by + 0.3 * HH], [bx - 0.24 * T.a, by + 0.17 * HH]];
        p.poly(shield, "#d9a845", 2.6 * u);
        const inner = [[bx - 0.17 * T.a, by + 0.025 * HH], [bx + 0.17 * T.a, by + 0.025 * HH], [bx + 0.17 * T.a, by + 0.155 * HH], [bx, by + 0.255 * HH], [bx - 0.17 * T.a, by + 0.155 * HH]];
        p.poly(inner, "#1d3a5c", 1.6 * u);
        const star = []; for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, r = (k % 2 ? 0.045 : 0.105) * HH; star.push([bx + Math.cos(a) * r, by + 0.13 * HH + Math.sin(a) * r]); }
        p.poly(star, "#f4c95d", 1.4 * u);
        p.poly(rrect(bx - 0.37 * T.a, by + 0.32 * HH, bx + 0.37 * T.a, by + 0.44 * HH, 3 * u), "#d9a845", 2.2 * u);
        const gbd = p.g; gbd.save(); gbd.translate(bx, by + 0.38 * HH);
        gbd.fillStyle = "#241726"; gbd.font = `900 ${Math.round(7.4 * u)}px Arial Black, Arial`; gbd.textAlign = "center"; gbd.textBaseline = "middle";
        gbd.fillText("POLISI", 0, 0); gbd.restore();
      }
      if (opts.doll) { // harness parasut + jahitan + label vendor: terbaca BONEKA IKLAN, bukan manusia
        for (const sd of [-1, 1]) p.band([[tcx + sd * 0.52 * T.a, chin - 0.02 * HH], [tcx - sd * 0.3 * T.a, torsoBot - 0.3 * HH]], "#274b73", 0.13 * HH, 1.6 * u);
        p.band([[tcx - 1.2 * T.a, torsoBot - 0.34 * HH], [tcx + 1.2 * T.a, torsoBot - 0.34 * HH]], "#274b73", 0.11 * HH, 1.6 * u);
        p.poly(rrect(tcx - 0.2 * T.a, torsoBot - 0.52 * HH, tcx + 0.2 * T.a, torsoBot - 0.24 * HH, 4 * u), "#c7d2da", 2.4 * u); // gesper
        p.poly(rrect(tcx - 0.1 * T.a, torsoBot - 0.45 * HH, tcx + 0.1 * T.a, torsoBot - 0.31 * HH, 3 * u), "#5d6b74", 1.8 * u);
        for (const sd of [-1, 1]) for (let k = 0; k < 5; k++) // jahitan putus-putus sisi badan
          p.stroke([[tcx + sd * 0.88 * T.a, chin + (0.12 + k * 0.17) * HH], [tcx + sd * 0.88 * T.a, chin + (0.2 + k * 0.17) * HH]], 2.2 * u, "#fff3d6");
        p.band([[tcx - 1.2 * T.a, chin + 0.58 * HH], [tcx + 1.2 * T.a, chin + 0.58 * HH]], "#f4c95d", 0.07 * HH, 1.2 * u); // strip reflektif
        const g2 = p.g; g2.save(); g2.translate(tcx, chin + 0.3 * HH); g2.rotate(-0.04);
        g2.fillStyle = "#ffffff"; g2.strokeStyle = INK; g2.lineWidth = 2.2 * u;
        g2.beginPath(); g2.roundRect(-0.62 * T.a, -0.14 * HH, 1.24 * T.a, 0.28 * HH, 4 * u); g2.fill(); g2.stroke();
        g2.fillStyle = "#c0302c"; g2.font = `900 ${Math.round(0.15 * HH)}px Arial Black, Arial`; g2.textAlign = "center"; g2.textBaseline = "middle";
        g2.fillText("IKLAN", 0, 1 * u); g2.restore();
      }
    }
  });
  p.inkRing(tp, ow, thick);
  if (O.armor) for (const s of [-1, 1]) { // shoulder plates
    const sp = ellPts(tcx + s * 0.72 * T.a, chin + 0.1 * HH, 0.42 * T.a, 0.13 * HH, 180, 360, s * 8, 20);
    p.poly(sp, old ? "#9a9384" : "#c5ccd3", 1.8 * u);
  }
  if (O.moss) {/* reserved */}
  // suitcase gripped in the left hand, drawn in card space so the hand never leaves the handle
  if (opts.suit) {
    const [gx, gy] = arms[0].pts[2];
    const [rgx, rgy] = rotAbout([gx, gy], rad(tilt), [cx, hipY]);
    const bounce = (opts.suitBounce || 0) * u;
    p.rot = [rad(tilt + (opts.suitTilt || 0)), rgx, rgy, rgx - gx, rgy - gy];
    // wheels stay planted: bounce only shortens the telescopic rods, body bottom barely lifts
    const bw = 39 * u, top = gy + 30 * u - bounce, bot = sole - 9 * u - bounce * 0.3, scx = gx - 2 * u;
    // contact shadow under both wheels
    p.ell(scx, sole + 2 * u, bw + 6 * u, 7 * u, "#3a2f3a55", 0);
    for (const dx of [-16 * u, 16 * u]) { p.stroke([[gx + dx, gy], [scx + dx, top]], 6 * u, INK); p.stroke([[gx + dx, gy], [scx + dx, top]], 3.6 * u, "#c7d2da"); }
    p.poly(rrect(scx - bw, top, scx + bw, bot, 7 * u), "#c0302c", 4.5 * u);
    p.poly([[scx - bw, top + (bot - top) * 0.52], [scx + bw, top + (bot - top) * 0.52], [scx + bw, top + (bot - top) * 0.64], [scx - bw, top + (bot - top) * 0.64]], "#5a3b2a", 3 * u);
    p.stroke([[scx - bw + 8 * u, top + 10 * u], [scx - bw + 8 * u, bot - 12 * u]], 3 * u, "#e0584f");
    // two big wheels, bottoms exactly on the sole line
    for (const dx of [-bw + 15 * u, bw - 15 * u]) { p.ell(scx + dx, sole - 9 * u - bounce * 0.3, 10 * u, 10 * u, "#2c3038", 2.5 * u); p.dot(scx + dx, sole - 9 * u - bounce * 0.3, 3.4 * u, "#c7d2da"); }
    // light grip bar; the skin hand is drawn over its centre by drawArm
    p.poly(rrect(gx - 25 * u, gy - 7 * u, gx + 25 * u, gy + 7 * u, 6 * u), "#8fa3ae", 3.2 * u);
    p.rot = tilt ? [rad(tilt), cx, hipY] : null;
  }
  for (const a of arms) if (a.front) drawArm(a);
  if (opts.cuffs) { // borgol: dua gelang logam di kedua pergelangan (tangan di depan badan) + rantai pendek utuh
    const wrists = arms.map((a) => { const [hx, hy] = a.pts[2], [ex, ey] = a.pts[1];
      const dx = hx - ex, dy = hy - ey, l = Math.hypot(dx, dy) || 1;
      return [hx - dx / l * 7 * u, hy - dy / l * 7 * u]; });
    const [w0, w1] = wrists;
    for (let k = 1; k <= 5; k++) { const t = k / 6; // rantai melengkung turun di depan perut, mata rantai utuh
      const lx = w0[0] + (w1[0] - w0[0]) * t, ly = w0[1] + (w1[1] - w0[1]) * t + Math.sin(t * Math.PI) * 17 * u;
      p.ell(lx, ly, 6.5 * u, 4.6 * u, null, 5.5 * u); p.ell(lx, ly, 6.5 * u, 4.6 * u, null, 3 * u);
      const gch = p.g; gch.save(); gch.strokeStyle = "#c7d2da"; gch.lineWidth = 3 * u;
      gch.beginPath(); gch.ellipse(lx, ly, 6.5 * u, 4.6 * u, 0, 0, Math.PI * 2); gch.stroke(); gch.restore(); }
    for (const [wx, wy] of wrists) { // gelang: lingkaran logam tebal beroutline tinta, kontras dari baju
      p.arc(wx, wy, 14 * u, 12 * u, 0, 360, 10 * u, INK);
      p.arc(wx, wy, 14 * u, 12 * u, 0, 360, 6 * u, "#c7d2da");
      p.arc(wx, wy, 14 * u, 12 * u, 200, 320, 2.4 * u, "#ffffff");
      p.dot(wx, wy - 12 * u, 3 * u, "#5d6b74"); }
    for (const a of arms) { const [hx, hy] = a.pts[2]; p.ell(hx, hy, 9 * u, 8 * u, skin, 3 * u); } // tangan kulit terlihat di dalam gelang
  }
  if (opts.doll) { // label/tag vendor menggantung di pinggang, berayun seperti label boneka toko
    const tx = tcx + 1.02 * T.a, ty = torsoBot - 0.18 * HH;
    p.stroke([[tx - 6 * u, ty - 14 * u], [tx + 8 * u, ty + 6 * u]], 2 * u, "#5a3b2a");
    const g3 = p.g; g3.save(); g3.translate(tx + 16 * u, ty + 26 * u); g3.rotate(0.28);
    g3.fillStyle = "#f4c95d"; g3.strokeStyle = INK; g3.lineWidth = 2.6 * u;
    g3.beginPath(); g3.roundRect(-30 * u, -20 * u, 60 * u, 42 * u, 5 * u); g3.fill(); g3.stroke();
    g3.fillStyle = "#241726"; g3.beginPath(); g3.arc(-20 * u, -10 * u, 4 * u, 0, Math.PI * 2); g3.fill();
    g3.font = `900 ${Math.round(17 * u)}px Arial Black, Arial`; g3.textAlign = "center"; g3.textBaseline = "middle";
    g3.fillText("PROMO", 2 * u, 2 * u); g3.restore();
  }
  if (opts.suit) { // fingers curled over the grip bar, on top of everything
    const [gx, gy] = arms[0].pts[2];
    p.ell(gx, gy, 10.5 * u, 9.5 * u, skin, 3.4 * u);
    for (const dx of [-5, 0, 5]) p.arc(gx + dx * u, gy + 2 * u, 4.6 * u, 6.5 * u, 0, 180, 1.9 * u);
  }
  // modern props in hands (phone at right hand, coffee cup at left hand)
  if (opts.phone) { const [hx, hy] = arms[1].pts[2]; p.poly(rrect(hx - 9 * u, hy - 30 * u, hx + 9 * u, hy + 8 * u, 4 * u), "#22242c", 2.4 * u); p.poly(rrect(hx - 6 * u, hy - 26 * u, hx + 6 * u, hy + 2 * u, 2 * u), "#9fd4ff", 0); }
  if (opts.cup) {
    const [hx, hy] = arms[opts.cupSide === "R" ? 1 : 0].pts[2];
    const ca = rad(opts.cupTilt || 0), rot = (pts) => pts.map(([x, y]) => [hx + (x - hx) * Math.cos(ca) - (y - hy) * Math.sin(ca), hy + (x - hx) * Math.sin(ca) + (y - hy) * Math.cos(ca)]);
    p.poly(rot([[hx - 13 * u, hy - 34 * u], [hx + 13 * u, hy - 34 * u], [hx + 10 * u, hy + 9 * u], [hx - 10 * u, hy + 9 * u]]), "#ffffff", 2.6 * u);
    p.poly(rot([[hx - 12 * u, hy - 17 * u], [hx + 12 * u, hy - 17 * u], [hx + 11 * u, hy - 1 * u], [hx - 11 * u, hy - 1 * u]]), "#b5793a", 0);
    p.poly(rot(rrect(hx - 14 * u, hy - 42 * u, hx + 14 * u, hy - 32 * u, 3 * u)), "#5a3b2a", 2.2 * u);
    // skin hand wrapped over the cup body, fingers read as arcs
    const [fx2, fy2] = rot([[hx, hy]])[0];
    p.ell(fx2, fy2, 10 * u, 9 * u, skin, 3.2 * u);
    for (const dy of [-4, 1, 6]) p.arc(fx2, fy2 + dy * u, 8.5 * u, 5 * u, 15, 165, 1.8 * u);
  }
  if (opts.bottle) { // botol PET air mineral di tangan: badan bening, label AIR, tutup biru, isi air/gulungan uang generik
    const [hx, hy] = arms[opts.bottleSide === "L" ? 0 : 1].pts[2];
    const ba = rad(opts.bottleTilt || 0), rot = (pts) => pts.map(([x, y]) => [hx + (x - hx) * Math.cos(ba) - (y - hy) * Math.sin(ba), hy + (x - hx) * Math.sin(ba) + (y - hy) * Math.cos(ba)]);
    const bw2 = 17 * u, bTop = hy - 62 * u, bBot = hy + 34 * u;
    // isi dulu (di dalam badan)
    if (opts.bottle === "money") {
      for (let k = 0; k < 5; k++) { const rx2 = hx - 11 * u + (k % 3) * 11 * u, ry2 = bTop + 26 * u + Math.floor(k / 3) * 30 * u;
        p.poly(rot(rrect(rx2 - 6 * u, ry2, rx2 + 6 * u, ry2 + 26 * u, 5 * u)), k % 2 ? "#8fce7a" : "#f2a0a0", 2 * u);
        p.stroke(rot([[rx2 - 6 * u, ry2 + 13 * u], [rx2 + 6 * u, ry2 + 13 * u]]), 2.4 * u, "#c0302c"); }
      if (opts.capOff) for (let k = 0; k < 3; k++) { const px2 = hx - 14 * u + k * 14 * u, py2 = bTop - 26 * u - (k === 1 ? 14 * u : 0);
        p.poly(rot(rrect(px2 - 6 * u, py2, px2 + 6 * u, py2 + 24 * u, 5 * u)), k % 2 ? "#f2a0a0" : "#8fce7a", 2 * u);
        p.stroke(rot([[px2 - 6 * u, py2 + 12 * u], [px2 + 6 * u, py2 + 12 * u]]), 2.4 * u, "#c0302c"); }
    } else {
      p.poly(rot([[hx - bw2 + 2 * u, hy - 30 * u], [hx + bw2 - 2 * u, hy - 30 * u], [hx + bw2 - 2 * u, bBot - 3 * u], [hx - bw2 + 2 * u, bBot - 3 * u]]), "#9fd4ff", 0);
      p.stroke(rot([[hx - bw2 + 3 * u, hy - 30 * u], [hx + bw2 - 3 * u, hy - 30 * u]]), 3 * u, "#ffffff");
    }
    // badan bening + rusuk + label
    p.poly(rot([[hx - 8 * u, bTop], [hx + 8 * u, bTop], [hx + bw2, bTop + 20 * u], [hx + bw2, bBot - 6 * u], [hx + bw2 - 4 * u, bBot], [hx - bw2 + 4 * u, bBot], [hx - bw2, bBot - 6 * u], [hx - bw2, bTop + 20 * u]]), "#dff3ff88", 3.2 * u);
    for (const dy of [-44, -38]) p.stroke(rot([[hx - bw2 + 2 * u, hy + dy * u], [hx + bw2 - 2 * u, hy + dy * u]]), 1.8 * u, "#8fc3dd");
    p.poly(rot([[hx - bw2, hy - 14 * u], [hx + bw2, hy - 14 * u], [hx + bw2, hy + 10 * u], [hx - bw2, hy + 10 * u]]), "#1b6fd8", 2.4 * u);
    const gb = p.g; gb.save(); const [lx, ly] = rot([[hx, hy - 2 * u]])[0]; gb.translate(lx, ly); gb.rotate(ba);
    gb.fillStyle = "#ffffff"; gb.font = `900 ${Math.round(15 * u)}px Arial Black, Arial`; gb.textAlign = "center"; gb.textBaseline = "middle"; gb.fillText("AIR", 0, 0); gb.restore();
    p.stroke(rot([[hx - bw2 + 5 * u, bTop + 24 * u], [hx - bw2 + 5 * u, bBot - 10 * u]]), 4 * u, "#ffffffaa"); // kilap plastik
    // leher + tutup biru (atau tutup lepas melayang di samping)
    p.poly(rot(rrect(hx - 8 * u, bTop - 8 * u, hx + 8 * u, bTop + 2 * u, 2 * u)), "#bfe3f2", 2.4 * u);
    if (opts.capOff) p.poly(rot(rrect(hx + 20 * u, bTop - 30 * u, hx + 36 * u, bTop - 16 * u, 3 * u)), "#1b4fd8", 2.6 * u);
    else { p.poly(rot(rrect(hx - 9 * u, bTop - 20 * u, hx + 9 * u, bTop - 7 * u, 3 * u)), "#1b4fd8", 2.6 * u);
      for (let k = -2; k <= 2; k++) p.stroke(rot([[hx + k * 4 * u, bTop - 19 * u], [hx + k * 4 * u, bTop - 8 * u]]), 1.6 * u, "#0d2f6e"); }
    // tangan kulit melilit badan botol, jari terbaca
    p.ell(hx, hy + 16 * u, 11 * u, 10 * u, skin, 3.2 * u);
    for (const dy of [10, 16, 22]) p.arc(hx, hy + dy * u, 10 * u, 5.5 * u, 15, 165, 1.9 * u);
  }
  if (opts.broom) { // sapu ijuk: gagang dari tangan ke lantai, kepala serat mengembang napak lantai
    const [hx, hy] = arms[opts.broomSide === "L" ? 0 : 1].pts[2];
    const dir = opts.broomSide === "L" ? -1 : 1, fx3 = hx + dir * 46 * u, fy3 = sole - 4 * u;
    p.stroke([[hx - dir * 10 * u, hy - 34 * u], [fx3, fy3 - 52 * u]], 8 * u, INK);
    p.stroke([[hx - dir * 10 * u, hy - 34 * u], [fx3, fy3 - 52 * u]], 5 * u, "#a9743a");
    const fan = [[fx3 - 8 * u, fy3 - 58 * u], [fx3 + 8 * u, fy3 - 58 * u], [fx3 + 30 * u, fy3], [fx3 - 30 * u, fy3]];
    p.poly(fan, "#c9a24a", 3.2 * u);
    for (let k = -3; k <= 3; k++) p.stroke([[fx3 + k * 3 * u, fy3 - 54 * u], [fx3 + k * 9 * u, fy3 - 3 * u]], 1.8 * u, "#8a6a24");
    p.band([[fx3 - 11 * u, fy3 - 50 * u], [fx3 + 11 * u, fy3 - 50 * u]], "#c0302c", 6 * u, 1.6 * u); // ikatan tali
    p.ell(hx, hy, 10.5 * u, 9.5 * u, skin, 3.2 * u);
    for (const dy of [-4, 1, 6]) p.arc(hx, hy + dy * u, 8.5 * u, 5 * u, 15, 165, 1.8 * u);
  }
  if (opts.clipboard) { const [hx, hy] = arms[0].pts[2];
    p.poly(rrect(hx - 24 * u, hy - 58 * u, hx + 24 * u, hy + 14 * u, 4 * u), "#8a5a34", 3 * u);
    p.poly(rrect(hx - 19 * u, hy - 52 * u, hx + 19 * u, hy + 9 * u, 2 * u), "#ffffff", 0);
    for (let k = 0; k < 5; k++) p.stroke([[hx - 14 * u, hy - 40 * u + k * 10 * u], [hx + (k === 4 ? 2 : 14) * u, hy - 40 * u + k * 10 * u]], 2.4 * u, "#5d6b74");
    p.poly(rrect(hx - 10 * u, hy - 64 * u, hx + 10 * u, hy - 50 * u, 3 * u), "#c7d2da", 2.4 * u);
    p.ell(hx, hy + 8 * u, 10 * u, 9 * u, skin, 3.2 * u);
  }
  if (opts.torch) { const [hx, hy] = arms[1].pts[2];
    const beamPts = [[hx + 16 * u, hy - 14 * u], [hx + 118 * u, hy - 52 * u], [hx + 118 * u, hy + 30 * u], [hx + 16 * u, hy + 4 * u]];
    const gt = p.g; gt.save(); gt.globalAlpha = 0.4; p.poly(beamPts, "#ffe9a8", 0); gt.restore();
    p.poly(rrect(hx - 4 * u, hy - 16 * u, hx + 18 * u, hy + 2 * u, 4 * u), "#2c3038", 2.6 * u);
    p.ell(hx + 18 * u, hy - 7 * u, 5 * u, 9 * u, "#fff3c4", 2.4 * u);
    p.ell(hx, hy, 10 * u, 9 * u, skin, 3.2 * u);
  }
  if (opts.watch) { const [hx, hy] = arms[1].pts[2];
    p.ell(hx - 6 * u, hy + 8 * u, 13 * u, 13 * u, "#d9a845", 3.2 * u);
    p.ell(hx - 6 * u, hy + 8 * u, 8 * u, 8 * u, "#fff8e0", 1.8 * u);
    p.stroke([[hx - 6 * u, hy + 8 * u], [hx - 6 * u, hy + 2 * u]], 2 * u); p.stroke([[hx - 6 * u, hy + 8 * u], [hx - 1 * u, hy + 10 * u]], 2 * u);
  }
  if (opts.sweat) { // keringat kecil nempel pelipis: 2 tetes saja, meluncur pelan ikut bob, bukan tetesan melayang
    const slide = (Math.abs(bob) * 260 % 7) * u;
    for (const [sd, dy] of [[1, 0], [-1, 9]]) {
      const sx2 = cx + sd * (H.a - 9 * u), sy2 = hc - 16 * u + dy * u + slide;
      p.poly([[sx2, sy2 - 7 * u], [sx2 + 3.6 * u, sy2 + 3 * u], [sx2 - 3.6 * u, sy2 + 3 * u]], "#a8dcf5", 1.4 * u);
      p.ell(sx2, sy2 + 3 * u, 3.6 * u, 3.2 * u, "#a8dcf5", 0);
    }
  }
  if (opts.motor) { // front-view motorbike in card space; both hands end on the grips
    const gy = torsoBot + 0.28 * HH;
    p.ell(cx, sole - 2 * u, 52 * u, 8 * u, "#3a2f3a55", 0);
    p.ell(cx, sole - 62 * u, 30 * u, 62 * u, "#22242c", 4 * u); // front wheel
    p.ell(cx, sole - 62 * u, 15 * u, 34 * u, "#5d6b74", 3 * u);
    p.poly([[cx - 44 * u, gy + 30 * u], [cx + 44 * u, gy + 30 * u], [cx + 30 * u, sole - 96 * u], [cx - 30 * u, sole - 96 * u]], opts.motorCol || "#2b6cb8", 4 * u); // body shield
    p.ell(cx, gy + 58 * u, 17 * u, 13 * u, "#ffe9a8", 3.4 * u); // headlamp
    p.stroke([[cx - 78 * u, gy], [cx + 78 * u, gy]], 9 * u, INK); p.stroke([[cx - 78 * u, gy], [cx + 78 * u, gy]], 5 * u, "#8fa3ae"); // handlebar
    for (const sd of [-1, 1]) { p.poly(rrect(cx + sd * 78 * u - 16 * u, gy - 8 * u, cx + sd * 78 * u + 16 * u, gy + 8 * u, 6 * u), "#22242c", 3 * u);
      p.stroke([[cx + sd * 70 * u, gy - 4 * u], [cx + sd * 92 * u, gy - 42 * u]], 4 * u, "#5d6b74"); p.ell(cx + sd * 96 * u, gy - 50 * u, 13 * u, 10 * u, "#9fd4ff", 3 * u); } // grips + mirrors
    for (const a of arms) { const [hx, hy] = a.pts[2]; p.ell(hx, hy, 10.5 * u, 9.5 * u, skin, 3.4 * u);
      for (const dx of [-5, 0, 5]) p.arc(hx + dx * u, hy + 2 * u, 4.6 * u, 6.5 * u, 0, 180, 1.9 * u); }
  }
  if (opts.phoneHold) { const [hx, hy] = arms[1].pts[2];
    p.poly(rrect(hx - 15 * u, hy - 58 * u, hx + 15 * u, hy + 6 * u, 5 * u), "#22242c", 3 * u);
    p.poly(rrect(hx - 11 * u, hy - 52 * u, hx + 11 * u, hy - 2 * u, 3 * u), "#9fd4ff", 0);
    p.ell(hx + 5 * u, hy - 44 * u, 4 * u, 4 * u, "#ff6b6b", 0);
    p.ell(hx, hy, 10 * u, 9 * u, skin, 3.2 * u);
    for (const dy of [-5, 0, 5]) p.arc(hx - 3 * u, hy + dy * u, 8 * u, 4.6 * u, 100, 260, 1.8 * u);
  }
  if (opts.parachute) { // kanopi parasut BESAR melilit rangka: tali ke harness, sisi kanan terlipat tersangkut
    const cy = 116, cw = 282;
    const canopy = ellPts(cx, cy, cw, 104, 180, 360, 0, 44);
    canopy.push([cx + cw, cy + 22], [cx + cw * 0.62, cy + 4], [cx + cw * 0.3, cy + 24], [cx, cy + 6], [cx - cw * 0.3, cy + 24], [cx - cw * 0.62, cy + 4], [cx - cw, cy + 22]);
    p.shadedFill(canopy, "#e86a17", mul("#e86a17", SH_CLOTH), light, cw * 0.7);
    p.clip(canopy, () => {
      for (const k of [-0.78, -0.52, -0.26, 0, 0.26, 0.52, 0.78])
        p.poly([[cx + k * cw - 17, cy - 108], [cx + k * cw + 17, cy - 108], [cx + k * cw + 11, cy + 26], [cx + k * cw - 11, cy + 26]], (Math.round(k * 100) % 52 === 0) ? "#c0302c" : "#ffffff", 0);
      p.stroke(ellPts(cx - 90, cy - 46, 120, 40, 195, 300, 0, 16), 10 * u, "#ffffff88"); // kilap plastik
    });
    p.inkRing(canopy, ow, thick);
    // flap kanan terlipat ke bawah = tersangkut/melilit, bukan parasut mulus
    const flap = [[cx + cw * 0.55, cy + 8], [cx + cw * 1.0, cy + 20], [cx + cw * 0.92, cy + 86], [cx + cw * 0.66, cy + 62]];
    p.poly(flap, "#c0302c", 3.4 * u);
    p.poly([[cx + cw * 0.72, cy + 14], [cx + cw * 0.86, cy + 18], [cx + cw * 0.84, cy + 76], [cx + cw * 0.7, cy + 58]], "#ffffff", 2.4 * u);
    // tali parasut ke harness bahu (bukan ke tangan), sebagian melilit kusut di kanan
    for (const sd of [-1, 1]) {
      const hx = tcx + sd * 0.5 * T.a, hy = chin + 0.08 * HH;
      for (const k of [0.98, 0.68, 0.38, 0.12]) p.stroke([[cx + sd * cw * k, cy + 16], [hx, hy]], 2.8 * u, "#3a2f3a");
      p.ell(hx, hy, 7 * u, 7 * u, "#c7d2da", 2.4 * u); // ring harness
    }
    for (let k = 0; k < 3; k++) p.arc(cx + cw * 0.82, cy + 58 + k * 13, 26 - k * 5, 15 - k * 3, 0, 330, 2.6 * u, "#3a2f3a"); // lilitan tali kusut
    p.ell(cx + cw * 0.82, cy + 62, 9 * u, 8 * u, "#5a3b2a", 2.6 * u); // simpul sangkut
  }
  if (opts.backpack) { p.poly(rrect(cx + 0.3 * T.a, chin + 0.3 * HH, cx + 1.18 * T.a, torsoBot - 0.14 * HH, 12 * u), "#2b6cb8", 3.4 * u);
    p.poly(rrect(cx + 0.52 * T.a, chin + 0.6 * HH, cx + 0.98 * T.a, torsoBot - 0.28 * HH, 8 * u), "#f4c95d", 2.6 * u);
    p.band([[tcx - 0.55 * T.a, chin + 0.18 * HH], [tcx + 0.62 * T.a, torsoBot - 0.32 * HH]], "#2b6cb8", 0.09 * HH, 1.6 * u); }
  if (opts.plate) { const [hx, hy] = arms[1].pts[2];
    p.ell(hx + 6 * u, hy - 6 * u, 30 * u, 11 * u, "#f6f8fa", 3.2 * u);
    p.ell(hx + 2 * u, hy - 13 * u, 17 * u, 10 * u, "#ffffff", 2 * u);
    p.ell(hx + 18 * u, hy - 12 * u, 10 * u, 7 * u, "#c96a2a", 2 * u);
    p.ell(hx, hy + 2 * u, 10 * u, 9 * u, skin, 3.2 * u);
    for (const dy of [-3, 2, 7]) p.arc(hx, hy + dy * u, 8.5 * u, 5 * u, 15, 165, 1.8 * u); }
  if (opts.bag) { const [hx, hy] = arms[0].pts[2];
    p.stroke([[hx, hy], [hx - 16 * u, hy + 26 * u]], 4 * u, "#5a3b2a");
    p.stroke([[hx, hy], [hx + 14 * u, hy + 26 * u]], 4 * u, "#5a3b2a");
    p.poly(rrect(hx - 26 * u, hy + 24 * u, hx + 24 * u, hy + 82 * u, 6 * u), "#e86a17", 3.4 * u);
    p.poly(rrect(hx - 26 * u, hy + 24 * u, hx + 24 * u, hy + 40 * u, 6 * u), "#c0302c", 2.4 * u);
    p.ell(hx, hy, 10.5 * u, 9.5 * u, skin, 3.2 * u);
    for (const dy of [-4, 1, 6]) p.arc(hx, hy + dy * u, 8.5 * u, 5 * u, 15, 165, 1.8 * u); }
  if (opts.wrench) { const [hx, hy] = arms[1].pts[2];
    p.stroke([[hx - 6 * u, hy + 14 * u], [hx + 26 * u, hy - 30 * u]], 9 * u, INK);
    p.stroke([[hx - 6 * u, hy + 14 * u], [hx + 26 * u, hy - 30 * u]], 5.5 * u, "#9aa7b0");
    p.arc(hx + 30 * u, hy - 36 * u, 11 * u, 11 * u, 40, 320, 6 * u, "#9aa7b0");
    p.ell(hx, hy, 10.5 * u, 9.5 * u, skin, 3.2 * u); }
  // shield in front, held by the left hand
  if (O.shield && L === "shield") {
    const sx = tcx - 0.55 * T.a, sy = torsoBot + 0.05 * HH, sw = 0.36 * W, sh = 0.78 * HH;
    const sp = rrect(sx - sw, sy - sh, sx + sw, sy + sh, 8 * u);
    p.gradFill(sp, "#c0302c", "#7d1d22", light);
    p.clip(sp, () => {
      p.band([[sx - sw, sy], [sx + sw, sy]], BRASS, 6 * u, 1.2 * u);
      p.band([[sx, sy - sh], [sx, sy + sh]], BRASS, 6 * u, 1.2 * u);
      for (const s of [-1, 1]) { p.stroke([[sx + s * 12 * u, sy - 14 * u], [sx + s * 34 * u, sy - 46 * u], [sx + s * 22 * u, sy - 44 * u], [sx + s * 46 * u, sy - 74 * u]], 3.5 * u, BRASS); p.stroke([[sx + s * 12 * u, sy + 14 * u], [sx + s * 34 * u, sy + 46 * u], [sx + s * 22 * u, sy + 44 * u], [sx + s * 46 * u, sy + 74 * u]], 3.5 * u, BRASS); }
      p.stroke(ellPts(sx - sw * 0.5, sy - sh * 0.7, sw * 0.3, sh * 0.1, 200, 320, 0, 10), 3 * u, "#ffffff44");
    });
    p.ell(sx, sy, 13 * u, 13 * u, "#e6c068", 2.2 * u);
    p.inkRing(sp, ow, thick);
  }
  // ---- head ----
  const [cpx, cpy] = rotAbout([cx, chin], rad(tilt), [cx, hipY]);
  const Ah = tilt + headTilt;
  p.rot = Ah ? [rad(Ah), cx, chin, cpx - cx, cpy - chin] : null;
  if (helmet) galea(p, H, cx, hc, light, thick, ow, old, u);
  const hp = blobPts(cx, hc, H);
  if (O.hijab) { const hj = blobPts(cx, hc + 0.18 * HH, { ...H, a: H.a * 1.28, b: H.b * 1.42 }); p.shadedFill(hj, O.hijab, mul(O.hijab, SH_CLOTH), light, H.a); p.inkRing(hj, ow, thick); }
  if (O.hair && !helmet) { const hb = blobPts(cx, hc - 0.03 * HH, { ...H, a: H.a * 1.04, b: H.b * 1.05 }); p.poly(hb, O.hair, 0); }
  p.shadedFill(hp, skin, mul(skin, SH_SKIN), light, H.a);
  p.inkRing(hp, ow, thick);
  if (helmet) {
    const bandY = hc - H.b * 0.42, bp = ellPts(cx, bandY, H.a * 1.05, H.b * 0.66, 180, 360, 0, 48);
    p.shadedFill(bp, old ? "#8f8a7e" : STEEL, mul(old ? "#8f8a7e" : STEEL, [0.62, 0.64, 0.72]), light, H.a, 0.4);
    p.clip(bp, () => { p.stroke(ellPts(cx - 20 * u, bandY - 0.3 * H.b, 0.25 * H.a, 0.18 * H.b, 200, 300, 0, 16), 5 * u, "#ffffff66");
      if (old) for (let i = 0; i < 9; i++) p.ell(cx + Math.sin(i * 2.3) * 0.8 * H.a, bandY - (0.08 + 0.5 * ((i * 0.37) % 1)) * H.b, (4 + (i % 3) * 2) * u, (2.5 + (i % 2)) * u, "#8a4b22", 0); });
    p.poly(bp, null, ow * 0.9);
    p.band([[cx - H.a * 1.05, bandY], [cx + H.a * 1.05, bandY]], old ? "#a88a4a" : BRASS, 7 * u, 1.8 * u, "round");
    p.poly(rrect(cx - 4 * u, bandY - 0.55 * H.b, cx + 4 * u, bandY - 3 * u, 2 * u), old ? "#a88a4a" : BRASS, 1.5 * u);
    cheeks(p, H, cx, hc, light, ow, old, u);
  } else if (O.cap) hatOn(p, { hat: "cap", cap: O.cap, jacket: O.tunic }, hp, H, cx, hc, light, seed, facing, false);
  else if (O.hair) hatOn(p, { hat: "hair", hair: O.hair, jacket: O.tunic }, hp, H, cx, hc, light, seed, facing, false);
  else if (O.helmet && nohelmet) { // bald old head with white side tufts
    for (const s of [-1, 1]) p.ell(cx + s * 0.9 * H.a, hc - 0.1 * H.b, 0.22 * H.a, 0.3 * H.b, "#f4f1ea", 3 * u);
  }
  if (O.beard) {
    const bd = blobPts(cx + 6 * u * facing, hc + 0.85 * H.b, { a: 0.62 * H.a, b: 0.75 * H.b, nTop: 2.4, nBot: 1.6, egg: -0.35, asym: 0, rot: 0, noise: 0.02, seed: seed + 4 });
    p.shadedFill(bd, O.beard, mul(O.beard, [0.86, 0.86, 0.92]), light, 0.6 * H.a, 0.3);
    p.clip(bd, () => { for (let i = -3; i <= 3; i++) p.stroke([[cx + i * 9 * u, hc + 0.45 * H.b], [cx + i * 7 * u, hc + 1.35 * H.b]], 1.2 * u, "#c9c4bb"); });
    p.inkRing(bd, ow * 0.8, thick);
  }
  faceFront(p, cx, hc, W, expr, facing, look, lid, helmet, skin, O.beard ? O.beard : O.moustache, !!O.stout);
  if (opts.curly) { for (let k = 0; k < 11; k++) { const a = Math.PI * (0.08 + k * 0.084);
      p.ell(cx + Math.cos(a) * H.a * 0.92, hc - Math.sin(a) * H.b * 0.92 - 6 * u, 17 * u, 15 * u, "#241a14", 2.6 * u); }
    for (const sd of [-1, 1]) p.ell(cx + sd * H.a * 1.02, hc - 0.35 * H.b, 14 * u, 16 * u, "#241a14", 2.6 * u); }
  if (opts.doll) { // wajah boneka: mata kancing, senyum jahitan tetap, pipi cat, seam wajah, kilap plastik
    p.ell(cx, hc, H.a * 0.97, H.b * 0.97, skin, 0);
    p.ell(cx - 0.42 * H.a, hc - 0.42 * H.b, 0.3 * H.a, 0.16 * H.b, "#ffffff66", 0);
    for (let k = 0; k < 14; k++) { const a = k / 14 * Math.PI * 2; // jahitan keliling wajah
      p.stroke([[cx + Math.cos(a) * H.a * 0.9, hc + Math.sin(a) * H.b * 0.9], [cx + Math.cos(a + 0.16) * H.a * 0.9, hc + Math.sin(a + 0.16) * H.b * 0.9]], 2.2 * u, "#c98a5a"); }
    for (const sd of [-1, 1]) { const ex = cx + sd * 0.36 * H.a, ey = hc - 0.08 * H.b;
      p.ell(ex, ey, 13 * u, 13 * u, "#241726", 2.6 * u); // mata kancing
      for (const [dx, dy] of [[-4, -4], [4, -4], [-4, 4], [4, 4]]) p.dot(ex + dx * u, ey + dy * u, 1.7 * u, "#f6f8fa");
      p.dot(ex - 5 * u, ey - 6 * u, 2.6 * u, "#ffffff");
      p.ell(cx + sd * 0.62 * H.a, hc + 0.34 * H.b, 15 * u, 10 * u, "#f2a0a0", 0); // pipi cat
    }
    p.arc(cx, hc + 0.28 * H.b, 0.34 * H.a, 0.3 * H.b, 18, 162, 3.4 * u, "#8a3b2a"); // senyum tetap
    for (let k = -2; k <= 2; k++) p.stroke([[cx + k * 13 * u, hc + 0.52 * H.b - Math.abs(k) * 3 * u], [cx + k * 13 * u, hc + 0.62 * H.b - Math.abs(k) * 3 * u]], 2.2 * u, "#8a3b2a"); // jahitan mulut
    if (O.cap) hatOn(p, { hat: "cap", cap: O.cap, jacket: O.tunic }, hp, H, cx, hc, light, seed, facing, false);
  }
  if (O.brows) for (const s of [-1, 1]) p.ell(cx + 7 * u * facing + s * 14 * u, hc - 20 * u, 11 * u, 5 * u, O.brows, 2 * u);
  if (O.beard) { // re-draw the mouth over the beard for open mouths
    if (expr === "shock" || expr === "snore") p.ell(cx + 8 * u * facing, hc + 22 * u, 6 * u, 7 * u, "#5a1e28", 2 * u);
  }
  p.rot = null;
  if (arms.some((a) => a.swirl)) { // cuckoo swirl next to the temple
    const a = arms.find((x) => x.swirl), [hx, hy] = a.pts[2], ph = opts.swirl || 0, pts = [];
    for (let i = 0; i < 40; i++) { const t = i / 40 * Math.PI * 4 + ph, r = (4 + i * 0.7) * u; pts.push([hx + Math.cos(t) * r, hy - 40 * u + Math.sin(t) * r]); }
    p.stroke(pts, 3 * u, "#ffffff"); p.stroke(pts, 1.4 * u, INK);
  }
};

/** loose helmet prop card (lifted off the old soldier) */
export const helmetCard = (p) => {
  const H = headBlob(3, 118, 0), u = 2 * H.a / 100, hc = 560, light = rad(-120), thick = thickAngle(light), ow = 5 * u;
  galea(p, H, 300, hc, light, thick, ow, true, u);
  const bandY = hc - H.b * 0.42, bp = ellPts(300, bandY, H.a * 1.05, H.b * 0.66, 180, 360, 0, 48);
  // dark inside visible from below
  p.ell(300, bandY, H.a * 1.05, 0.12 * H.b, "#2a221e", 0);
  p.shadedFill(bp, "#8f8a7e", mul("#8f8a7e", [0.62, 0.64, 0.72]), light, H.a, 0.4);
  p.clip(bp, () => { for (let i = 0; i < 9; i++) p.ell(300 + Math.sin(i * 2.3) * 0.8 * H.a, bandY - (0.08 + 0.5 * ((i * 0.37) % 1)) * H.b, (4 + (i % 3) * 2) * u, (2.5 + (i % 2)) * u, "#8a4b22", 0); });
  p.poly(bp, null, ow * 0.9);
  p.band([[300 - H.a * 1.05, bandY], [300 + H.a * 1.05, bandY]], "#a88a4a", 7 * u, 1.8 * u, "round");
  cheeks(p, H, 300, hc, light, ow, true, u);
};

/** ZZZ for the sleeping guard */
export const fxZ = (p, t) => {
  const g = p.g; g.save(); g.font = "900 120px Arial Black, Arial"; g.lineJoin = "round";
  for (let i = 0; i < 3; i++) {
    const k = (t + i / 3) % 1, x = 220 + i * 70 + Math.sin(k * 6) * 20, y = 700 - k * 500, s = 0.5 + k * 0.7;
    g.save(); g.translate(x, y); g.scale(s, s); g.globalAlpha = Math.min(1, (1 - k) * 2.5);
    g.lineWidth = 16; g.strokeStyle = INK; g.strokeText("Z", 0, 0); g.fillStyle = "#ffffff"; g.fillText("Z", 0, 0); g.restore();
  }
  g.restore();
};
/** falling leaf */
export const fxLeaf = (p, col) => { p.poly([[300, 380], [420, 470], [300, 620], [180, 470]], col, 14); p.stroke([[300, 400], [300, 600]], 8); };
/** dust cloud puff (k 0..1 growth) */
export const fxDust = (p, k, col = "#e8dcc4") => {
  const g = p.g; g.save(); g.globalAlpha = Math.max(0, 1 - k * k);
  for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2, r = 90 + 150 * k; p.ell(300 + Math.cos(a) * r, 520 + Math.sin(a) * r * 0.6, 120 + 60 * k, 100 + 50 * k, col, 12); }
  p.ell(300, 520, 170 + 110 * k, 140 + 80 * k, col, 0);
  g.restore();
};
export const fxDrip = (p) => p.ell(300, 500, 40, 64, "#9fd4ff", 10);
export const fxWood = (p, seed) => { p.poly([[200, 420], [400, 400], [420, 560], [230, 600]], "#5b3d22", 14); p.stroke([[240, 450], [380, 440]], 6, "#3a2614"); p.ell(330, 520, 26, 18, "#4d7a32", 0); };

export const headCenter = (seed = 3) => { const H = headBlob(seed, 118, 0), HH = 2 * H.b; return 975 - 1.38 * HH - 1.08 * HH - H.b; };
