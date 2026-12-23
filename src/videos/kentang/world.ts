// "Rumah Kentang" Part 1 — production world: night street on Jalan Aceh, THE house (dark, iron fence,
// wild grass, kitchen window that only glows at the laugh), warung kopi at the intersection, three actors
// (rider on the bike, Raka standing, Pak Udin) with RMS-driven lip flap on dialogue takes only.
// Built from the bridge template kit (Batch + house() + prop(), HD painted textures, two-tone shade).
import * as THREE from "three";
import { Batch, boxGeo, V, lam, house, prop, quad, tri, Kit } from "./build";
import { ctex, cobbleHD, grassHD, stoneHD, cloudHD, roofHD, rep } from "./paint";
import { Pen } from "./toon";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, twoTone, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor } from "./cast";
import { FPS, SHOTS, camAt, bikeAt, KITCHEN_POS, WARUNG, GATE_Z, V3, ShotDef, shotAt, clamp01, smooth, glide } from "./story";
import { LAYOUT, LIP } from "./plandata";

// ---------------- small helpers ----------------
function quadUp(x0: number, x1: number, z0: number, z1: number, u: number, v: number, dy = 0) {
  const y = dy, g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute([x0, y, z1, x1, y, z1, x1, y, z0, x0, y, z1, x1, y, z0, x0, y, z0], 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, u, 0, u, v, 0, 0, u, v, 0, v], 2));
  return g;
}
const discTex = () => ctex("moonDisc", 128, 128, (g) => {
  const gr = g.createRadialGradient(64, 64, 40, 64, 64, 64); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.75, "rgba(255,255,255,0.95)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
});
const glowTex = () => ctex("glow", 128, 128, (g) => {
  const gr = g.createRadialGradient(64, 64, 2, 64, 64, 64); gr.addColorStop(0, "rgba(255,255,255,0.85)"); gr.addColorStop(0.35, "rgba(255,255,255,0.28)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
});
const poolTex = () => ctex("lampPool", 128, 128, (g) => {
  const gr = g.createRadialGradient(64, 64, 2, 64, 64, 64); gr.addColorStop(0, "rgba(255,255,255,0.9)"); gr.addColorStop(0.6, "rgba(255,255,255,0.35)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
});
const signTex = () => ctex("warungSign", 512, 112, (g) => {
  g.fillStyle = "#2b1c10"; g.fillRect(0, 0, 512, 112);
  g.strokeStyle = "#c89b5a"; g.lineWidth = 5; g.strokeRect(7, 7, 498, 98);
  g.fillStyle = "#f5c86e"; g.font = "bold 52px Georgia, serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText("WARUNG KOPI", 256, 46);
  g.fillStyle = "#d8b98a"; g.font = "italic 25px Georgia, serif";
  g.fillText("— Pak Udin —", 256, 86);
});

// ---------------- location-match textures (Jalan Aceh + the real Rumah Kentang) ----------------
const plasterTex = () => ctex("plasterAceh", 512, 512, (g, r) => {
  g.fillStyle = "#e8e2d2"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(${140 + r() * 60},${130 + r() * 55},${105 + r() * 45},${0.05 + r() * 0.06})`; g.fillRect(r() * 512, r() * 512, 2 + r() * 5, 2 + r() * 5); }
  for (let i = 0; i < 7; i++) { const x = r() * 512; const gr = g.createLinearGradient(x, 0, x + 14, 0); gr.addColorStop(0, "rgba(105,95,80,0)"); gr.addColorStop(0.5, "rgba(105,95,80,0.13)"); gr.addColorStop(1, "rgba(105,95,80,0)"); g.fillStyle = gr; g.fillRect(x, 0, 14, 512); }
});
const louverTex = () => ctex("louverGreen", 256, 512, (g, r) => {
  // pure slat field (no painted border/stile — the geometry now carries the frame, so the texture tiles cleanly);
  // brightened 2026-12-03 (bal: windows read as bare lines) — stronger green albedo + lighter slat highlights
  g.fillStyle = "#2a7a46"; g.fillRect(0, 0, 256, 512);
  for (let y = 10; y < 512; y += 16) {
    g.fillStyle = "rgba(0,0,0,0.5)"; g.fillRect(0, y, 256, 5);
    g.fillStyle = "rgba(205,240,215,0.38)"; g.fillRect(0, y + 5, 256, 4);
    g.fillStyle = "#359154"; g.fillRect(0, y + 9, 256, 7);
  }
});
const louverGlowTex = () => ctex("louverGlow", 256, 512, (g) => {
  g.clearRect(0, 0, 256, 512);
  for (let y = 10; y < 512; y += 16) {
    const gr = g.createLinearGradient(0, y, 0, y + 6);
    gr.addColorStop(0, "rgba(255,176,84,0.95)"); gr.addColorStop(1, "rgba(255,120,40,0.55)");
    g.fillStyle = gr; g.fillRect(12, y, 232, 6);
  }
});
const ventTex = () => ctex("ventAceh", 128, 84, (g) => {
  g.fillStyle = "#ddd5c2"; g.fillRect(0, 0, 128, 84);
  g.fillStyle = "#241f18";
  for (let x = 10; x < 118; x += 14) for (let y = 10; y < 74; y += 14) g.fillRect(x, y, 7, 7);
});
const gratingTex = () => ctex("doorGrating", 256, 512, (g) => {
  g.fillStyle = "#10131a"; g.fillRect(0, 0, 256, 512);
  g.fillStyle = "#3d454f";
  for (let x = 18; x < 250; x += 26) g.fillRect(x, 8, 7, 496);
  g.fillRect(8, 120, 240, 8); g.fillRect(8, 300, 240, 8); g.fillRect(8, 452, 240, 8);
  g.strokeStyle = "#4a5260"; g.lineWidth = 10; g.strokeRect(0, 0, 256, 512);
  // arch top (bal: door must READ as the arched grating door): corners outside the arch fall back to the
  // dark recess colour, so the flat panel gets an arched silhouette instead of a rectangle
  g.fillStyle = "#0d0f12";
  g.beginPath();
  g.moveTo(0, 0); g.lineTo(256, 0); g.lineTo(256, 512); g.lineTo(0, 512); g.closePath();
  g.moveTo(14, 512); g.lineTo(14, 122); g.arc(128, 122, 114, Math.PI, 0); g.lineTo(242, 512); g.closePath();
  g.fill("evenodd");
  g.strokeStyle = "#7a8392"; g.lineWidth = 12; g.beginPath(); g.arc(128, 122, 114, Math.PI, 0); g.stroke();
});
const dirtTex = () => ctex("yardDirt", 512, 512, (g, r) => {
  g.fillStyle = "#3d3226"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 5200; i++) { const c = ["#4a3d2b", "#33291d", "#55452f", "#2e2419", "#47512e"][Math.floor(r() * 5)]; g.fillStyle = c; g.globalAlpha = 0.25 + r() * 0.4; g.fillRect(r() * 512, r() * 512, 2 + r() * 6, 2 + r() * 6); }
  g.globalAlpha = 1;
  for (let i = 0; i < 260; i++) { g.fillStyle = r() > 0.5 ? "#5c4a2e" : "#6b5836"; g.globalAlpha = 0.5; g.beginPath(); g.ellipse(r() * 512, r() * 512, 3 + r() * 5, 2 + r() * 3, r() * 3, 0, 7); g.fill(); }
  g.globalAlpha = 1;
});
const asphaltTex = () => ctex("asphaltAceh", 256, 1024, (g, r) => {
  g.fillStyle = "#33363c"; g.fillRect(0, 0, 256, 1024);
  for (let i = 0; i < 15000; i++) { const v = 38 + r() * 34; g.fillStyle = `rgb(${v},${v + 2},${v + 7})`; g.fillRect(r() * 256, r() * 1024, 1.6, 1.6); }
  for (let i = 0; i < 26; i++) { g.fillStyle = "rgba(18,19,23,0.16)"; g.beginPath(); g.ellipse(r() * 256, r() * 1024, 14 + r() * 42, 9 + r() * 26, r() * 3, 0, 7); g.fill(); }
  g.fillStyle = "rgba(232,232,228,0.88)"; g.fillRect(9, 0, 5, 1024); g.fillRect(242, 0, 5, 1024); // solid edge lines
  g.fillRect(124, 40, 8, 300); g.fillRect(124, 552, 8, 300); // dashed centre line (2 dashes per 15 m tile)
  g.globalCompositeOperation = "destination-out";
  for (let i = 0; i < 900; i++) g.fillRect(120 + r() * 16, r() * 1024, 2.5, 2.5); // worn paint
  g.globalCompositeOperation = "source-over";
});
const curbTex = (key = "curbBW") => ctex(key, 64, 64, (g) => {
  g.fillStyle = "#e8e8e4"; g.fillRect(0, 0, 64, 64);
  g.fillStyle = "#17181c"; g.fillRect(0, 0, 32, 64);
  g.fillStyle = "rgba(90,90,90,0.35)"; g.fillRect(30, 0, 3, 64); g.fillRect(62, 0, 3, 64);
});
const noParkTex = () => ctex("noPark", 256, 256, (g) => {
  g.clearRect(0, 0, 256, 256);
  g.fillStyle = "#e9e7e0"; g.beginPath(); g.arc(128, 128, 118, 0, 7); g.fill();
  g.strokeStyle = "#c0272d"; g.lineWidth = 34; g.beginPath(); g.arc(128, 128, 100, 0, 7); g.stroke();
  g.fillStyle = "#17181c"; g.font = "bold 150px Georgia, serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText("P", 128, 138);
  g.strokeStyle = "#c0272d"; g.lineWidth = 26; g.beginPath(); g.moveTo(52, 204); g.lineTo(204, 52); g.stroke();
});

// ---------------- the colonial house (the REAL Rumah Kentang + simpler neighbours) ----------------
// front face at x = cx - flip*4.6 (flip +1: house on +x side, front faces -x; flip -1 mirrored).
// single storey: stone base 0..0.95, white walls 0.95..4.3, cornice, dark hip roof (ridge along z).
type ColonialMats = { stone: THREE.Material; plaster: THREE.Material; roof: THREE.Material; louver: THREE.Material; dark: THREE.Material; vent: THREE.Material; grating: THREE.Material };
function buildColonial(b: Batch, M: ColonialMats, cx: number, cz: number, flip: 1 | -1, w: number, hero: boolean, kitchenZ = NaN) {
  const fx = cx - flip * 4.6, bx = cx + flip * 4.6;
  const x0 = Math.min(fx, bx), x1 = Math.max(fx, bx), z0 = cz - w / 2, z1 = cz + w / 2;
  const px = (d: number) => fx - flip * d; // x at distance d proud of the front wall (toward the street)
  const bxr = (xa: number, xb: number) => (xa < xb ? [xa, xb] : [xb, xa]) as [number, number];
  const addBox = (dA: number, dB: number, yA: number, yB: number, zA: number, zB: number, m: THREE.Material, tile = 0) => {
    const [ax, bx2] = bxr(px(dA), px(dB));
    b.add(boxGeo(V(ax, yA, Math.min(zA, zB)), V(bx2, yB, Math.max(zA, zB)), tile), m);
  };
  b.add(boxGeo(V(x0 - 0.12, 0, z0 - 0.12), V(x1 + 0.12, 0.95, z1 + 0.12), 1.4), M.stone);       // rough stone foundation
  b.add(boxGeo(V(x0, 0.95, z0), V(x1, 4.3, z1), 2.6), M.plaster);                              // white walls
  b.add(boxGeo(V(x0 - 0.18, 4.3, z0 - 0.18), V(x1 + 0.18, 4.48, z1 + 0.18)), M.plaster);        // cornice ledge
  for (const pz of [z0 + 0.28, z1 - 0.28]) addBox(-0.07, 0, 0.95, 4.3, pz - 0.17, pz + 0.17, M.plaster); // corner pilasters
  // hip roof (broad eaves)
  const ex0 = x0 - 0.75, ex1 = x1 + 0.75, ez0 = z0 - 0.75, ez1 = z1 + 0.75, ey = 4.42, ry = 6.55;
  const rz0 = cz - w / 2 + 2.3, rz1 = cz + w / 2 - 2.3;
  b.add(quad(V(ex0, ey, ez0), V(ex0, ey, ez1), V(cx, ry, rz1), V(cx, ry, rz0), 7, 3), M.roof);
  b.add(quad(V(ex1, ey, ez1), V(ex1, ey, ez0), V(cx, ry, rz0), V(cx, ry, rz1), 7, 3), M.roof);
  b.add(tri(V(ex0, ey, ez0), V(ex1, ey, ez0), V(cx, ry, rz0)), M.roof);
  b.add(tri(V(ex1, ey, ez1), V(ex0, ey, ez1), V(cx, ry, rz1)), M.roof);
  b.add(boxGeo(V(cx - 0.15, ry - 0.03, rz0), V(cx + 0.15, ry + 0.13, rz1)), M.roof);
  // window pair (tall, green louvered shutters) centred zc, sill y 1.3, top y 3.56
  const winPair = (zc: number, skipPanels: boolean) => {
    addBox(0, 0.09, 1.22, 3.64, zc - 0.78, zc + 0.78, M.plaster);            // white surround
    addBox(0.02, 0.07, 1.3, 3.56, zc - 0.7, zc + 0.7, M.dark);              // recess
    // panels stand PROUD of the surround (front face d=0.17 vs surround 0.09) with real thickness, so at the
    // estab camera's glancing angle they read as green louvered shutters, not flush lines (bal 16:20 catch)
    if (!skipPanels) for (const s of [-1, 1]) addBox(0.06, 0.17, 1.32, 3.54, zc + s * 0.335 - 0.315, zc + s * 0.335 + 0.315, M.louver, 2.1);
    addBox(0.1, 0.18, 1.3, 3.56, zc - 0.05, zc + 0.05, M.dark);              // centre stile (proud of the panels)
    addBox(0.1, 0.18, 2.36, 2.5, zc - 0.7, zc + 0.7, M.dark);                // mid rail
    addBox(0, 0.17, 1.18, 1.3, zc - 0.84, zc + 0.84, M.stone);               // stone sill
  };
  const winSmall = (zc: number) => {
    addBox(0, 0.09, 2.92, 3.86, zc - 0.42, zc + 0.42, M.plaster);
    addBox(0.02, 0.07, 3.0, 3.78, zc - 0.35, zc + 0.35, M.dark);
    addBox(0.06, 0.17, 3.02, 3.76, zc - 0.31, zc + 0.31, M.louver, 2.1);
    addBox(0.1, 0.18, 3.35, 3.43, zc - 0.31, zc + 0.31, M.dark);             // mid rail
  };
  const door = (zc: number) => {
    addBox(0, 0.09, 0.95, 4.02, zc - 0.82, zc + 0.82, M.plaster);           // surround incl. arch band
    addBox(0.06, 0.15, 1.0, 3.94, zc - 0.68, zc + 0.68, M.grating, 0);       // arched iron-grating door — PROUD of the surround front (0.09): at 0.03-0.08 it was buried INSIDE the solid surround box and never rendered (found in the f970 still, 2026-12-03); tile 0 = arch texture maps once
    for (let s = 0; s < 3; s++) addBox(0.08 + s * 0.2, 0.3 + s * 0.2, 0.62 - s * 0.21, 0.83 - s * 0.21, zc - 0.75, zc + 0.75, M.stone); // entry steps (max reach 0.7 m — stays inside the fence line)
  };
  if (hero) {
    winPair(cz - 5.6, false); winSmall(cz - 3.4); door(cz - 0.8);
    winPair(cz + 1.8, true); // kitchen window — panels are direct meshes (they glow at the laugh)
    winPair(cz + 4.6, false); winSmall(cz + 6.6);
    for (const vz of [cz - 5.5, cz, cz + 5.5]) addBox(0.01, 0.06, 3.94, 4.24, vz - 0.26, vz + 0.26, M.vent, 0.5); // roofline vents
    // south side face (faces -z): two shuttered windows
    for (const wx of [cx - 2.4, cx + 1.6]) {
      b.add(boxGeo(V(wx - 0.75, 1.22, z0 - 0.09), V(wx + 0.75, 3.64, z0), 0), M.plaster);
      b.add(boxGeo(V(wx - 0.63, 1.32, z0 - 0.17), V(wx + 0.63, 3.54, z0 - 0.06), 2.1), M.louver);
      b.add(boxGeo(V(wx - 0.8, 1.18, z0 - 0.15), V(wx + 0.8, 1.3, z0), 0), M.stone);
    }
  } else {
    winPair(cz - 2.6, false); door(cz + 0.2); winPair(cz + 2.9, false);
  }
  return { fx, kitchenZ };
}

// ---------------- big mature trees (thick trunk, branches, dense smooth-blob canopy) ----------------
const barkMat = () => lam("barkBig", () => ({ color: "#3a2c20" }));
const leafTexBig = () => ctex("leafBigTex", 256, 256, (g, r) => {
  g.fillStyle = "#2c4630"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2400; i++) {
    const c = ["#38543c", "#223a28", "#42624a", "#1d3323", "#4d7050"][Math.floor(r() * 5)];
    g.fillStyle = c; g.globalAlpha = 0.35 + r() * 0.4;
    g.beginPath(); g.ellipse(r() * 256, r() * 256, 3 + r() * 7, 2 + r() * 5, r() * 3, 0, 7); g.fill();
  }
  g.globalAlpha = 1;
});
const leafMats = ["#314d36", "#2a4230", "#38543a", "#263c2c"].map((c, i) => lam("leafBig" + i, () => ({ map: leafTexBig(), color: c })));
function makeBigTree(R: THREE.Group, x: number, z: number, s: number, seed: number, leanX = 0) {
  const g = new THREE.Group();
  const bark = barkMat();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.2 * s, 0.42 * s, 3.8 * s, 9), bark);
  trunk.position.y = 1.9 * s; trunk.castShadow = true; g.add(trunk);
  const blobs: [number, number, number, number][] = [
    [0, 5.1, 0, 2.35], [-1.7, 4.4, 0.6, 1.85], [1.6, 4.6, -0.7, 1.95], [0.4, 6.0, 0.9, 1.75],
    [-0.8, 4.2, -1.5, 1.6], [1.9, 4.1, 1.3, 1.5], [-2.3, 5.1, -0.6, 1.4], [0.9, 4.3, 1.9, 1.4],
  ];
  for (let i = 0; i < 3; i++) {
    const [bx, by, bz] = blobs[i + 1];
    const from = new THREE.Vector3(0, 3.4 * s, 0), to = new THREE.Vector3(bx * s, by * s, bz * s);
    const len = from.distanceTo(to);
    const br2 = new THREE.Mesh(new THREE.CylinderGeometry(0.07 * s, 0.13 * s, len, 7), bark);
    br2.position.copy(from).add(to).multiplyScalar(0.5);
    br2.lookAt(to); br2.rotateX(Math.PI / 2); br2.castShadow = true; g.add(br2);
  }
  blobs.forEach(([bx, by, bz, br], i) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(br * s, 18, 14), leafMats[i % leafMats.length]);
    m.position.set(bx * s + leanX, by * s, bz * s);
    m.scale.y = 0.82;
    m.castShadow = true;
    g.add(m);
  });
  g.position.set(x, 0, z);
  g.rotation.y = seed * 1.7;
  R.add(g);
  return g;
}

// ---------------- lip flap ----------------
type TakeName = keyof typeof LIP;
const TAKE_FRAMES: Record<string, { s: number; e: number }> = {};
for (const t of LAYOUT.takes) TAKE_FRAMES[t.take] = { s: Math.round(t.start * FPS), e: Math.round(t.end * FPS) };
const LAUGH_SF = Math.round(LAYOUT.laugh.start * FPS), LAUGH_EF = Math.round(LAYOUT.laugh.end * FPS);
const mouthAt = (name: string, f: number): number => {
  const d = (LIP as unknown as Record<string, { start_f: number; vals: number[] }>)[name];
  if (!d) return 0;
  const i = f - d.start_f;
  return i >= 0 && i < d.vals.length ? d.vals[i] : 0;
};
const inTake = (name: string, f: number) => { const t = TAKE_FRAMES[name]; return t && f >= t.s && f < t.e; };
const takeU = (name: string, f: number) => { const t = TAKE_FRAMES[name]; return t ? clamp01((f - t.s) / Math.max(1, t.e - t.s)) : 0; };

// ---------------- the rider (Pen card 600x600, seat point (300, 400), facing LEFT) + mouth flap ----------------
const OJOL = "#1f9d4d", OJOL_D = "#17753a", PANTS = "#23262e", PANTS_D = "#15171c", SKIN_R = "#c99067", MOUTH_C = "#4a1620";
const drawRider = (mouth: number, blink: number) => (p: Pen) => {
  p.ol = 11;
  p.line([[228, 158], [140, 238], [60, 342]], OJOL_D, 30);
  p.line([[306, 388], [168, 512], [228, 588]], PANTS_D, 34);
  p.line([[296, 384], [152, 516]], PANTS, 38);
  p.line([[152, 516], [214, 592]], PANTS, 34);
  p.poly([[188, 584], [252, 584], [258, 606], [186, 606]], "#101114", 8);
  p.poly([[262, 148], [300, 168], [316, 250], [322, 356], [306, 398], [258, 398], [204, 330], [188, 238], [206, 172]], OJOL, 12);
  p.poly([[262, 148], [300, 168], [316, 250], [322, 356], [306, 398], [282, 398], [282, 180]], OJOL_D, 0);
  p.poly([[206, 262], [308, 300], [310, 322], [204, 284]], "#d7dde2", 0);
  p.line([[224, 156], [130, 262], [54, 344]], OJOL, 32);
  p.dot(50, 348, 15, SKIN_R);
  p.ell(192, 66, 53, 61, SKIN_R, 11);
  p.ell(192, 60, 59, 64, "#14532d", 11, 180, 360);
  p.poly([[128, 52], [156, 48], [152, 92], [126, 86]], "#20242c", 7);
  p.poly([[128, 66], [196, 60], [252, 68], [254, 78], [130, 78]], "#0e3a1f", 6);
  if (blink) p.line([[142, 74], [164, 74]], "#241726", 5, false);
  else p.dot(153, 74, 5.5);
  p.line([[140, 58], [166, 52]], "#241726", 5, false);
  if (mouth === 0) p.line([[140, 104], [158, 106]], "#5a1e28", 5, false);
  else if (mouth === 1) p.ell(149, 106, 4.5, 3, MOUTH_C, 0);
  else p.ell(149, 107, 6, 5.5, MOUTH_C, 0);
};

// ---------------- Raka standing (front, 600x1000) ----------------
export type RakaExpr = "neutral" | "worried" | "nervous" | "laugh" | "curious" | "tense";
const drawRakaStand = (mouth: number, blink: number, expr: RakaExpr) => (p: Pen) => {
  p.ol = 10;
  const SKIN = "#d29a6b";
  // legs + shoes
  p.poly([[248, 610], [292, 610], [290, 930], [246, 930]], PANTS, 9);
  p.poly([[308, 610], [352, 610], [354, 930], [310, 930]], PANTS_D, 9);
  p.poly([[238, 928], [296, 928], [298, 958], [234, 958]], "#101114", 7);
  p.poly([[302, 928], [360, 928], [364, 958], [300, 958]], "#101114", 7);
  // arms (down, slight bend)
  p.line([[222, 340], [196, 470], [204, 596]], OJOL_D, 34);
  p.line([[378, 340], [404, 470], [396, 596]], OJOL, 34);
  p.dot(205, 606, 14, SKIN); p.dot(395, 606, 14, SKIN);
  // torso: ojol jacket
  p.poly([[228, 300], [372, 300], [388, 470], [380, 628], [220, 628], [212, 470]], OJOL, 11);
  p.poly([[300, 300], [372, 300], [388, 470], [380, 628], [300, 628]], OJOL_D, 0);
  p.poly([[216, 428], [384, 428], [386, 452], [214, 452]], "#d7dde2", 0); // reflective stripe
  p.line([[300, 306], [300, 622]], "#0d5c2a", 6, false); // zipper
  p.poly([[272, 296], [328, 296], [318, 336], [282, 336]], "#14532d", 7); // collar
  // neck + head
  p.poly([[278, 246], [322, 246], [322, 306], [278, 306]], SKIN, 0);
  p.ell(300, 168, 76, 92, SKIN, 11);
  p.ell(300, 96, 79, 52, "#17130f", 9, 180, 360); // hair
  p.poly([[221, 108], [379, 108], [379, 84], [221, 84]], "#17130f", 0);
  // brows by expr
  const browL: [number, number][] = expr === "worried" || expr === "nervous" || expr === "tense" ? [[248, 148], [282, 140]] : expr === "curious" ? [[248, 138], [282, 136]] : [[248, 144], [282, 144]];
  const browR: [number, number][] = expr === "worried" || expr === "nervous" || expr === "tense" ? [[318, 140], [352, 148]] : expr === "curious" ? [[318, 136], [352, 138]] : [[318, 144], [352, 144]];
  p.line(browL, "#241726", 6, false); p.line(browR, "#241726", 6, false);
  if (blink) { p.line([[252, 168], [280, 168]], "#241726", 5, false); p.line([[320, 168], [348, 168]], "#241726", 5, false); }
  else { p.dot(266, 168, 6); p.dot(334, 168, 6); }
  p.line([[298, 178], [292, 202], [300, 206]], "#b57a4c", 4, false); // nose
  if (expr === "nervous") p.ell(352, 128, 4, 7, "#9fd4ff", 2); // sweat drop
  // mouth: flap overrides expr mouth
  if (mouth === 1) p.ell(300, 232, 6, 4.5, MOUTH_C, 0);
  else if (mouth === 2) p.ell(300, 234, 9, 8, MOUTH_C, 0);
  else if (expr === "laugh") p.arc(300, 224, 16, 10, 20, 160, 5);
  else if (expr === "worried" || expr === "tense") p.arc(300, 240, 11, 6, 200, 340, 5);
  else p.line([[286, 232], [314, 231]], "#5a1e28", 5, false);
};

// ---------------- Raka SEATED on the warung bangku (front, 600x1000) — Part 3 ----------------
// Same design space as standing; head centre y=338 -> ~1,24 m world (seated eye height).
// Stool drawn behind the figure inside the card so it billboards with him.
const drawRakaSeated = (mouth: number, blink: number, expr: RakaExpr) => (p: Pen) => {
  p.ol = 10;
  const SKIN = "#d29a6b";
  // bangku (stool): seat plank + legs, drawn first (behind the figure)
  p.poly([[200, 800], [230, 800], [226, 972], [196, 972]], "#382818", 8);
  p.poly([[370, 800], [400, 800], [404, 972], [374, 972]], "#382818", 8);
  p.poly([[182, 764], [418, 764], [424, 802], [176, 802]], "#4a3421", 9);
  // legs seated: thighs (knees forward) then shins down to shoes on the floor
  p.poly([[248, 742], [300, 742], [304, 846], [244, 846]], PANTS, 9);
  p.poly([[300, 742], [352, 742], [356, 846], [304, 846]], PANTS_D, 9);
  p.poly([[246, 842], [302, 842], [300, 950], [244, 950]], PANTS, 9);
  p.poly([[306, 842], [358, 842], [360, 950], [308, 950]], PANTS_D, 9);
  p.poly([[236, 948], [300, 948], [302, 976], [232, 976]], "#101114", 7);
  p.poly([[306, 948], [366, 948], [368, 976], [304, 976]], "#101114", 7);
  // arms resting toward the knees
  p.line([[224, 512], [194, 642], [234, 768]], OJOL_D, 34);
  p.line([[376, 512], [406, 642], [366, 768]], OJOL, 34);
  p.dot(238, 778, 14, SKIN); p.dot(362, 778, 14, SKIN);
  // torso: ojol jacket (shorter than standing — hips at the seat line)
  p.poly([[228, 470], [372, 470], [388, 640], [380, 788], [220, 788], [212, 640]], OJOL, 11);
  p.poly([[300, 470], [372, 470], [388, 640], [380, 788], [300, 788]], OJOL_D, 0);
  p.poly([[216, 598], [384, 598], [386, 622], [214, 622]], "#d7dde2", 0); // reflective stripe
  p.line([[300, 476], [300, 782]], "#0d5c2a", 6, false); // zipper
  p.poly([[272, 466], [328, 466], [318, 506], [282, 506]], "#14532d", 7); // collar
  // neck + head
  p.poly([[278, 416], [322, 416], [322, 476], [278, 476]], SKIN, 0);
  p.ell(300, 338, 76, 92, SKIN, 11);
  p.ell(300, 266, 79, 52, "#17130f", 9, 180, 360); // hair
  p.poly([[221, 278], [379, 278], [379, 254], [221, 254]], "#17130f", 0);
  const browL: [number, number][] = expr === "worried" || expr === "nervous" || expr === "tense" ? [[248, 318], [282, 310]] : expr === "curious" ? [[248, 308], [282, 306]] : [[248, 314], [282, 314]];
  const browR: [number, number][] = expr === "worried" || expr === "nervous" || expr === "tense" ? [[318, 310], [352, 318]] : expr === "curious" ? [[318, 306], [352, 308]] : [[318, 314], [352, 314]];
  p.line(browL, "#241726", 6, false); p.line(browR, "#241726", 6, false);
  if (blink) { p.line([[252, 338], [280, 338]], "#241726", 5, false); p.line([[320, 338], [348, 338]], "#241726", 5, false); }
  else { p.dot(266, 338, 6); p.dot(334, 338, 6); }
  p.line([[298, 348], [292, 372], [300, 376]], "#b57a4c", 4, false); // nose
  if (expr === "nervous") p.ell(352, 298, 4, 7, "#9fd4ff", 2); // sweat drop
  if (mouth === 1) p.ell(300, 402, 6, 4.5, MOUTH_C, 0);
  else if (mouth === 2) p.ell(300, 404, 9, 8, MOUTH_C, 0);
  else if (expr === "laugh") p.arc(300, 394, 16, 10, 20, 160, 5);
  else if (expr === "worried" || expr === "tense") p.arc(300, 410, 11, 6, 200, 340, 5);
  else p.line([[286, 402], [314, 401]], "#5a1e28", 5, false);
};

// ---------------- Pak Udin (front, 600x1000, older, peci + grey moustache) ----------------
export type UdinExpr = "neutral" | "serious" | "grave" | "quiet";
const drawUdin = (mouth: number, blink: number, expr: UdinExpr) => (p: Pen) => {
  p.ol = 10;
  const SKIN = "#bd8256", SHIRT = "#6e5136", SHIRT_D = "#59402a";
  // lower body (mostly behind the counter): dark sarong
  p.poly([[232, 620], [368, 620], [378, 940], [222, 940]], "#2e2a33", 9);
  p.line([[252, 660], [246, 920]], "#3d3745", 5, false);
  p.line([[348, 660], [354, 920]], "#3d3745", 5, false);
  // arms resting forward (on the counter)
  p.line([[224, 350], [200, 480], [238, 590]], SHIRT_D, 36);
  p.line([[376, 350], [400, 480], [362, 590]], SHIRT, 36);
  p.dot(242, 600, 15, SKIN); p.dot(358, 600, 15, SKIN);
  // torso: worn brown shirt
  p.poly([[226, 302], [374, 302], [390, 480], [382, 636], [218, 636], [210, 480]], SHIRT, 11);
  p.poly([[300, 302], [374, 302], [390, 480], [382, 636], [300, 636]], SHIRT_D, 0);
  p.line([[300, 340], [300, 630]], "#4a3520", 5, false); // button line
  for (const y of [380, 440, 500, 560]) p.dot(300, y, 3.5, "#2e2115");
  p.poly([[270, 298], [330, 298], [316, 344], [284, 344]], "#7d5c3d", 7); // collar
  // neck + head (older: forehead lines, heavier brows)
  p.poly([[276, 250], [324, 250], [324, 308], [276, 308]], SKIN, 0);
  p.ell(300, 172, 78, 94, SKIN, 11);
  p.line([[258, 118], [342, 118]], "#a06a3e", 3.5, false); // forehead lines
  p.line([[264, 132], [336, 132]], "#a06a3e", 3, false);
  // grey side hair + black peci
  p.ell(226, 168, 12, 34, "#8f8a80", 0); p.ell(374, 168, 12, 34, "#8f8a80", 0);
  p.poly([[224, 128], [376, 128], [368, 62], [232, 62]], "#141216", 9);
  p.ell(300, 62, 68, 12, "#141216", 0);
  const bY = expr === "neutral" ? 150 : 146;
  p.line([[246, bY + 4], [284, bY]], "#3a3230", 8, false);
  p.line([[316, bY], [354, bY + 4]], "#3a3230", 8, false);
  if (blink) { p.line([[252, 172], [282, 172]], "#241726", 5, false); p.line([[318, 172], [348, 172]], "#241726", 5, false); }
  else { p.dot(267, 172, 6.5); p.dot(333, 172, 6.5); }
  p.line([[298, 182], [291, 208], [300, 212]], "#96683c", 4.5, false);
  // grey moustache (mouth hides just under it)
  p.line([[272, 224], [328, 224]], "#9a958a", 11, false);
  p.line([[278, 231], [322, 231]], "#8a857a", 7, false);
  if (mouth === 1) p.ell(300, 242, 6, 4, MOUTH_C, 0);
  else if (mouth === 2) p.ell(300, 244, 9, 7.5, MOUTH_C, 0);
  else if (expr === "quiet") p.line([[288, 240], [312, 240]], "#4a1620", 5, false);
  else p.arc(300, 248, 10, 5, 200, 340, 5);
};

// ---------------- lamp rig ----------------
type Lamp = { head: THREE.MeshBasicMaterial; glow: THREE.SpriteMaterial; pool: THREE.MeshBasicMaterial; flicker: boolean };
const LAMPS: { x: number; z: number; flicker?: boolean }[] = [
  // bal 16:17 catch ("itu lampu jalan nyatu sama pohon?"): lamps moved to the CURB edge (x +-5.5, trees at
  // +-5.9) and staggered to the MIDPOINTS between sidewalk trees, so no lamp shares a sight-line with a
  // trunk from the street cameras and every head clears the nearest canopy. Old spots were 1,0-1,5 m from
  // the -8.5 / -33 trees and exactly in line with the -29.5 / -52 trees from the estab camera.
  // nearest-tree distances now: +x: 10,4-13,5 m; -x: 5,25-13 m (was 1,0-1,5 m on the -x side).
  { x: -5.5, z: 14 }, { x: 5.5, z: 2 }, { x: -5.5, z: -13.75, flicker: true },
  { x: 5.5, z: -19 }, { x: -5.5, z: -38.5 }, { x: 5.5, z: -37.5 },
];
const WARUNG_SHOTS = ["warungW", "udin1", "rakaW1", "udin2", "rakaW2", "udin3", "rakaW3", "udin4",
  "p3warungW", "p3raka1", "p3udin1", "p3udin2", "p3udin3", "p3udin4", "p3udin5", "p3udin6", "p3raka2", "p3raka3", "p3raka4", "p4udin", "p4raka"];

export class World {
  root = new THREE.Group();
  private pool = new Pool();
  private rider: Actor;
  private raka: Actor;
  private udin: Actor;
  private bike = new THREE.Group();
  private wheels: THREE.Group[] = [];
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight; private fill: THREE.DirectionalLight;
  private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog("#131f38", 18, 170);
  private moon: THREE.Sprite; private moonHalo: THREE.Sprite;
  private clouds: THREE.Mesh[] = [];
  private lamps: Lamp[] = [];
  private sunCache = new Map<number, THREE.Vector3>();
  private kitchenMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.015, 0.02, 0.045) });
  private kitchenGlowMat2 = new THREE.MeshBasicMaterial({ map: louverGlowTex(), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  private kitchenGlow: THREE.SpriteMaterial;
  private kitchenSpill: THREE.MeshBasicMaterial;
  private hlLamp: THREE.MeshBasicMaterial;
  private hlGlow: THREE.SpriteMaterial;
  private hlPool: THREE.MeshBasicMaterial;

  constructor(kit: Kit) {
    const R = this.root;
    // ---- sky + moon + lights ----
    this.skyMat = new THREE.ShaderMaterial({
      uniforms: { c0: { value: new THREE.Color() }, c1: { value: new THREE.Color() }, c2: { value: new THREE.Color() },
        c3: { value: new THREE.Color() }, c4: { value: new THREE.Color() }, e: { value: new THREE.Vector4() } },
      vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: `uniform vec3 c0, c1, c2, c3, c4; uniform vec4 e; varying vec3 vP;
        void main(){ float el = asin(clamp(normalize(vP).y, -1.0, 1.0));
          vec3 c = mix(c0, c1, smoothstep(0.0, e.x, el));
          c = mix(c, c2, smoothstep(e.x, e.y, el));
          c = mix(c, c3, smoothstep(e.y, e.z, el));
          c = mix(c, c4, smoothstep(e.z, e.w, el));
          gl_FragColor = vec4(c, 1.0); }`,
      side: THREE.BackSide, depthWrite: false, fog: false,
    });
    const sky = new THREE.Mesh(new THREE.SphereGeometry(1100, 48, 24), this.skyMat);
    sky.renderOrder = -1; sky.frustumCulled = false; sky.layers.set(NOINK);
    sky.name = "skyDome";
    R.add(sky);
    this.moon = new THREE.Sprite(new THREE.SpriteMaterial({ map: discTex(), color: new THREE.Color(1.15, 1.22, 1.4), fog: false, depthWrite: false }));
    this.moonHalo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: new THREE.Color(0.45, 0.55, 0.85), fog: false, depthWrite: false, transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending }));
    for (const m of [this.moon, this.moonHalo]) { m.frustumCulled = false; m.layers.set(NOINK); R.add(m); }
    {
      const n = 260, pos = new Float32Array(n * 3);
      let s = 12345; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
      for (let i = 0; i < n; i++) {
        const a = rnd() * Math.PI * 2, e = 0.12 + rnd() * 1.3, r = 1000;
        pos[i * 3] = Math.cos(a) * Math.cos(e) * r; pos[i * 3 + 1] = Math.sin(e) * r; pos[i * 3 + 2] = Math.sin(a) * Math.cos(e) * r;
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      const pts = new THREE.Points(g, new THREE.PointsMaterial({ color: "#aebfff", size: 1.7, sizeAttenuation: false, fog: false, transparent: true, opacity: 0.75 }));
      pts.frustumCulled = false; pts.layers.set(NOINK);
      pts.name = "stars";
      R.add(pts);
    }
    this.hemi = new THREE.HemisphereLight("#2a3a5f", "#11141f", 0.5);
    this.sun = new THREE.DirectionalLight("#b9c8ff", 1.6);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(1024, 1024);
    this.fill = new THREE.DirectionalLight("#9fb8ff", 0);
    R.add(this.hemi, this.sun, this.sun.target, this.fill, this.fill.target);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + 0.7, d = 620 + (i % 3) * 60;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: cloudHD(i % 4, LOOK.night.cloud), color: new THREE.Color(0.8, 0.86, 1.05), transparent: true, depthWrite: false, fog: false }));
      const w = 130 + (i % 4) * 24;
      m.position.set(Math.cos(a) * d, 165 + (i % 4) * 30, Math.sin(a) * d); m.scale.set(w, w / 2, 1);
      m.layers.set(NOINK);
      this.clouds.push(m); R.add(m);
    }

    // ---- ground + street + houses (one static batch) ----
    const b = new Batch();
    const M = {
      grass: lam("grassHD", () => ({ map: grassHD(), color: "#5f7052" })),
      cobble: lam("cobbleHD", () => ({ map: cobbleHD() })),
      walk: lam("walkHD", () => ({ map: stoneHD("walkHD", ["#8d8578", "#7e776b", "#968e80", "#847d70"], "#5d574d") })),
      iron: twoTone(new THREE.MeshPhongMaterial({ color: "#2e3138", specular: "#7a7a7a", shininess: 50 }), 0.15),
      dirt: lam("yardDirt", () => ({ map: rep(dirtTex(), 3, 3) })),
      asphalt: lam("asphaltAceh", () => ({ map: rep(asphaltTex(), 1, 10) })),
      concrete: lam("sidewalkAceh", () => ({ map: stoneHD("sidewalkAceh", ["#7c766c", "#736d63", "#847e73", "#6e6860"], "#57534c") })),
      wallLow: lam("plotWall", () => ({ color: "#8f887b" })),
    };
    const CM: ColonialMats = {
      stone: lam("colonialStone", () => ({ map: stoneHD("colonialStone", ["#9a8f7d", "#8d8271", "#a79b87", "#84796a"], "#6b6257") })),
      plaster: lam("colonialPlaster", () => ({ map: rep(plasterTex(), 2, 1) })),
      roof: lam("colonialRoof", () => ({ map: roofHD("#4a4038"), side: THREE.DoubleSide })),
      louver: lam("colonialLouver", () => ({ map: louverTex(), emissive: "#173824" })),
      dark: lam("colonialDark", () => ({ color: "#101216" })),
      vent: lam("colonialVent", () => ({ map: ventTex() })),
      grating: lam("colonialGrating", () => ({ map: gratingTex() })),
    };
    const woodM = lam("warungWood", () => ({ color: "#503a24" }));
    const woodD = lam("warungWoodD", () => ({ color: "#382818" }));
    const roofM = lam("warungRoof", () => ({ color: "#5d2f24" }));
    b.add(quadUp(-70, 70, -95, 42, 35, 34, -0.03), M.grass);
    b.add(quadUp(-3.6, 3.6, -95, 42, 1.8, 34, 0), M.cobble);
    b.add(quadUp(3.6, 6.6, -95, 42, 1, 34, 0.012), M.walk);
    b.add(quadUp(-6.6, -3.6, -95, 42, 1, 34, 0.012), M.walk);
    let si = 1;
    for (let z = -64; z < 26; z += 9.4) {
      if (!(z > -44 && z < 8)) { house(b, 11, z, -Math.PI / 2, 9, 8, [7, 8.4, 9.8][si % 3], si % 8); si++; }
      if (!(z > -42 && z < 30)) { house(b, -11, z + 4.2, Math.PI / 2, 9, 8, [8.4, 9.8, 7][si % 3], (si + 3) % 8); si++; }
    }
    house(b, -9, -76, Math.PI, 9, 8, 9.8, 5);
    house(b, 4, -78, Math.PI, 9, 8, 8.4, 2);
    // THE house — remodelled to the REAL Rumah Kentang (Jalan Aceh): single-storey white Dutch
    // colonial, stone foundation, dark hip roof, GREEN louvered shutters, arched iron-grating
    // door off-centre, roofline vents. Front at x = 7.5, centred z = -18 — ALWAYS dark.
    buildColonial(b, CM, 12.1, -18, 1, 15, true);
    // simpler colonial neighbours, set back behind the sidewalk like the real street
    buildColonial(b, CM, 11.6, -0.5, 1, 9, false);
    buildColonial(b, CM, 11.6, -35.5, 1, 9, false);
    buildColonial(b, CM, -11.6, -2, -1, 9, false);
    buildColonial(b, CM, -11.6, -31, -1, 9, false);
    // ---- iron fence + gate for THE house (front x = 6.75, z -25.5..-10.5; gate z -14.2..-11.4) ----
    for (let z = -25.5; z <= -10.4; z += 2.14) b.add(boxGeo(V(6.7, 0, z - 0.05), V(6.8, 1.5, z + 0.05)), M.iron);
    for (const [z0, z1] of [[-25.5, -14.2], [-11.4, -10.5]] as const) {
      b.add(boxGeo(V(6.72, 0.32, z0), V(6.78, 0.4, z1)), M.iron);
      b.add(boxGeo(V(6.72, 1.22, z0), V(6.78, 1.3, z1)), M.iron);
      for (let z = z0 + 0.15; z < z1; z += 0.3) b.add(boxGeo(V(6.735, 0.06, z - 0.02), V(6.765, 1.32, z + 0.02)), M.iron);
    }
    // the yard: dark dirt + leaf litter (per the reference photo), NOT lawn
    b.add(quadUp(6.8, 17.1, -25.7, -10.3, 1, 1, 0.014), M.dirt);
    // yard grass tufts (inside the fence, kept clear of the fence line and the gate swing)
    for (const [gx, gz, gh] of [[7.15, -24.6, 0.5], [7.2, -22.9, 0.38], [7.1, -19.8, 0.55], [7.25, -17.2, 0.42], [7.15, -15.8, 0.36], [7.2, -11.2, 0.48]] as const) {
      b.add(boxGeo(V(gx - 0.09, 0, gz - 0.09), V(gx + 0.09, gh, gz + 0.09)), M.grass);
    }
    // street trees in the sidewalk rows (tall — canopies reach over the road)
    const trees = ["tree_oak", "tree_default", "tree_detailed", "tree_fat", "tree-high-round", "tree"];
    let ti = 0;
    for (let z = -58; z < 30; z += 13.5) {
      if ((z < -30 || z > -4) && z + 6 !== -38.5 && z !== -31) prop(b, kit, trees[ti++ % trees.length], 5.9, 0, z + 6, 9 + (ti % 3), ti * 2.3);
    }
    prop(b, kit, "tree_oak", 5.9, 0, -29.5, 9, 0.7); // south of the hero plot, kept off the facade
    for (const [tz, th] of [[-44, 11], [-33, 10], [-19, 12], [-8.5, 10], [27, 11], [38, 10]] as const) {
      prop(b, kit, trees[ti++ % trees.length], -5.9, 0, tz, th, ti * 1.9);
    }
    // shrubs in the SIDE yards only (bal 16:20 catch: "tumbuhan juga nyatu sama pager"). The front strip
    // between fence (x 6.7) and house wall (x 7.5) is only 0.75 m deep — a bush blob (extent ~0.8 x h) can
    // NEVER sit there without cutting the rails. Side-yard placements keep >= 0.5 m air to wall, fence,
    // and the big-tree trunks on every side (extents: h 1.0 -> 0.80, h 1.15 -> 0.92, h 0.95 -> 0.76, h 1.05 -> 0.84).
    prop(b, kit, "plant_bush", 8.6, 0, -27.6, 1.0, 1.3);          // south yard, west
    prop(b, kit, "plant_bushDetailed", 13.8, 0, -27.2, 1.15, 0.4); // south yard, east
    prop(b, kit, "plant_bush", 12.6, 0, -29.8, 0.95, 2.2);         // south yard, deep
    prop(b, kit, "plant_bushLarge", 12.3, 0, -8.9, 1.05, 2.1);     // north yard

    // ---- Jalan Aceh street segment (bal 13:41: match the real street) ----
    // wide asphalt with dashed centre line + solid edge lines, over the template cobble
    b.add(quadUp(-5.3, 5.3, -75, 46, 1, 10, 0.02), M.asphalt);
    // raised sidewalks (the -x one pauses at the warung frontage, whose slab takes over)
    b.add(boxGeo(V(5.3, 0, -46), V(6.95, 0.13, 46), 1.6), M.concrete);
    b.add(boxGeo(V(-6.95, 0, -46), V(-5.3, 0.13, 16.5), 1.6), M.concrete);
    b.add(boxGeo(V(-6.95, 0, 23.8), V(-5.3, 0.13, 46), 1.6), M.concrete);
    // plot fences for the neighbour houses (low wall + posts + rails), hero plot keeps its iron fence
    const plotFence = (sx: number, zA: number, zB: number) => {
      b.add(boxGeo(V(sx - 0.09, 0, zA), V(sx + 0.09, 0.45, zB)), M.wallLow);
      b.add(boxGeo(V(sx - 0.05, 1.24, zA), V(sx + 0.05, 1.32, zB)), M.iron);
      b.add(boxGeo(V(sx - 0.05, 0.78, zA), V(sx + 0.05, 0.84, zB)), M.iron);
      for (let z = zA + 0.4; z < zB; z += 1.7) b.add(boxGeo(V(sx - 0.07, 0, z - 0.06), V(sx + 0.07, 1.34, z + 0.06)), M.wallLow);
    };
    plotFence(6.92, -46, -40.6); plotFence(6.92, -30.4, -25.9); plotFence(6.92, -10.1, 46);
    plotFence(-6.92, -46, -26); plotFence(-6.92, -25.5, 16.5); plotFence(-6.92, 23.8, 46);

    // ---- WARUNG KOPI (intersection, -x side, front facing +x toward the street) ----
    b.add(quadUp(-18, -3.4, 2, 30, 2, 2, 0.006), M.dirt);                              // dark dirt apron (kills the neon lawn behind the stall)
    b.add(boxGeo(V(-10.3, 0, 16.7), V(-5.5, 0.09, 23.5)), M.walk);                    // floor slab
    b.add(boxGeo(V(-10.3, 0, 16.7), V(-9.95, 2.5, 23.5)), woodD);                     // back wall
    b.add(boxGeo(V(-10.3, 0, 23.15), V(-6.0, 2.5, 23.5)), woodD);                      // side wall (far)
    b.add(boxGeo(V(-10.45, 2.6, 16.45), V(-5.35, 2.74, 23.75)), roofM);               // roof slab
    b.add(boxGeo(V(-5.9, 2.28, 16.7), V(-5.6, 2.6, 23.5)), woodM);                    // front beam (sign mounts here)
    b.add(boxGeo(V(-6.8, 0, 17.6), V(-6.05, 1.04, 22.4)), woodM);                     // counter body
    b.add(boxGeo(V(-6.9, 1.04, 17.5), V(-5.95, 1.1, 22.5)), woodD);                   // counter top
    b.add(boxGeo(V(-5.95, 0.42, 21.9), V(-5.35, 0.5, 23.3)), woodM);                  // bench seat (outside, clear of counter + road)
    b.add(boxGeo(V(-5.9, 0, 22.0), V(-5.78, 0.42, 22.16)), woodD);                   // bench legs
    b.add(boxGeo(V(-5.9, 0, 23.02), V(-5.78, 0.42, 23.18)), woodD);
    b.add(boxGeo(V(-8.9, 0, 21.6), V(-8.2, 0.46, 22.3)), woodD);                      // inner stool block (behind counter line of sight)
    b.build(R);
    // warung poles (cylinders, direct meshes)
    const poleM2 = lam("warungPole", () => ({ color: "#3a2a18" }));
    for (const pz of [17.1, 23.1]) {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 2.6, 8), poleM2);
      pole.position.set(-5.75, 1.3, pz); pole.castShadow = true;
      R.add(pole);
    }
    // sign on the front beam, facing the street (+x)
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(2.7, 0.59), new THREE.MeshBasicMaterial({ map: signTex() }));
    sign.position.set(-5.44, 2.44, 20.1); sign.rotation.y = Math.PI / 2;
    sign.layers.set(NOINK);
    R.add(sign);
    // counter props — spaced apart, all sitting ON the counter top (y = 1.1), nothing interpenetrating
    const steel = twoTone(new THREE.MeshPhongMaterial({ color: "#7d838c", specular: "#c8c8c8", shininess: 55 }), 0.15);
    const glassM = twoTone(new THREE.MeshPhongMaterial({ color: "#a8c4b0", specular: "#dddddd", shininess: 70 }), 0.2);
    const kettle = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.24, 12), steel);
    kettle.position.set(-6.42, 1.22, 18.7); kettle.castShadow = true; R.add(kettle);
    const kettleLid = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 0.05, 10), steel);
    kettleLid.position.set(-6.42, 1.36, 18.7); R.add(kettleLid);
    for (const [jz, jr] of [[20.6, 0.075], [21.15, 0.065], [21.65, 0.075]] as const) {
      const jar = new THREE.Mesh(new THREE.CylinderGeometry(jr, jr, 0.21, 10), glassM);
      jar.position.set(-6.42, 1.205, jz); jar.castShadow = true; R.add(jar);
    }
    for (const cz of [19.5, 19.85]) {
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.035, 0.09, 10), glassM);
      cup.position.set(-6.3, 1.145, cz); R.add(cup);
    }
    // hanging lamp over the counter (warm point of light)
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.55, 6), poleM2);
    cord.position.set(-6.6, 2.32, 20.0); R.add(cord);
    const wLampMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 2.2, 1.05) });
    const wLamp = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 10), wLampMat);
    wLamp.position.set(-6.6, 2.02, 20.0); wLamp.layers.set(NOINK); R.add(wLamp);
    const wGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: new THREE.Color(1.0, 0.66, 0.3), transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false }));
    wGlow.position.copy(wLamp.position); wGlow.scale.set(2.2, 2.2, 1); wGlow.layers.set(NOINK); R.add(wGlow);
    const wPool = new THREE.Mesh(new THREE.CircleGeometry(1.5, 20), new THREE.MeshBasicMaterial({ map: poolTex(), color: "#ff9a3c", transparent: true, opacity: 0.22, blending: THREE.AdditiveBlending, depthWrite: false }));
    wPool.rotation.x = -Math.PI / 2; wPool.position.set(-6.6, 1.115, 20.0); wPool.layers.set(NOINK); R.add(wPool);

    // ---- the kitchen window of THE house: green louvered shutters; warm light leaks through
    // the slats ONLY while the laugh sounds (glow planes in front of the shutter panels) ----
    const shutterMat = lam("kitchenShutter", () => ({ map: louverTex(), emissive: "#173824" }));
    for (const s of [-1, 1]) {
      const panel = new THREE.Mesh(new THREE.BoxGeometry(0.1, 2.22, 0.63), shutterMat);
      panel.position.set(7.37, KITCHEN_POS[1], KITCHEN_POS[2] + s * 0.335);
      panel.castShadow = true;
      R.add(panel);
      const glowPlane = new THREE.Mesh(new THREE.PlaneGeometry(0.63, 2.22), this.kitchenGlowMat2);
      glowPlane.position.set(7.30, KITCHEN_POS[1], KITCHEN_POS[2] + s * 0.335);
      glowPlane.rotation.y = -Math.PI / 2;
      glowPlane.layers.set(NOINK);
      R.add(glowPlane);
    }
    this.kitchenGlow = new THREE.SpriteMaterial({ map: glowTex(), color: new THREE.Color(1.0, 0.62, 0.26), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
    const kGlow = new THREE.Sprite(this.kitchenGlow);
    kGlow.position.set(KITCHEN_POS[0] - 0.35, KITCHEN_POS[1], KITCHEN_POS[2]); kGlow.scale.set(2.4, 2.4, 1);
    kGlow.layers.set(NOINK);
    R.add(kGlow);
    this.kitchenSpill = new THREE.MeshBasicMaterial({ map: poolTex(), color: "#ff9a3c", transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
    const kSpill = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 2.2), this.kitchenSpill);
    kSpill.rotation.set(-Math.PI / 2, 0, 0.5); kSpill.position.set(5.6, 0.025, KITCHEN_POS[2]);
    kSpill.layers.set(NOINK);
    R.add(kSpill);
    // gate (direct mesh group, slightly ajar on its hinge at z = -14.2)
    const gate = new THREE.Group();
    const gateMat = M.iron;
    const gFrameT = new THREE.Mesh(boxGeo(V(0, 1.24, 0), V(0.05, 1.32, 2.8)), gateMat);
    const gFrameB = new THREE.Mesh(boxGeo(V(0, 0.3, 0), V(0.05, 0.38, 2.8)), gateMat);
    gate.add(gFrameT, gFrameB);
    for (let gz = 0.25; gz < 2.8; gz += 0.31) gate.add(new THREE.Mesh(boxGeo(V(0.01, 0.05, gz), V(0.04, 1.3, gz + 0.03)), gateMat));
    gate.position.set(6.75, 0, -14.2);
    gate.rotation.y = 0.1;
    R.add(gate);

    // ---- big mature trees crowding THE house (bal's emphasis: "pohon-pohonnya") ----
    makeBigTree(R, 10.5, -28.6, 1.05, 3, 0);      // yard, south side — canopy over the roof corner
    makeBigTree(R, 9.5, -8.2, 1.0, 5, 0);         // yard, north side
    makeBigTree(R, 15.8, -27.5, 1.05, 7, 0);      // behind the house, SE corner
    makeBigTree(R, 6.15, -8.6, 0.9, 11, -0.7);    // street tree by the fence's north end — canopy leans over the road (kept out of the house2 sightline)

    // ---- black-and-white striped curbs (vertical faces toward the road) ----
    const curbSeg = (sx: number, zA: number, zB: number) => {
      const len = zB - zA;
      const m = new THREE.MeshLambertMaterial({ map: rep(curbTex("curb" + sx + zA), Math.round(len / 0.61), 1) });
      const curb = new THREE.Mesh(new THREE.PlaneGeometry(len, 0.13), m);
      curb.position.set(sx * 5.31, 0.065, (zA + zB) / 2);
      curb.rotation.y = sx > 0 ? -Math.PI / 2 : Math.PI / 2;
      R.add(curb);
    };
    curbSeg(1, -46, 46); curbSeg(-1, -46, 16.5); curbSeg(-1, 23.8, 46);

    // ---- utility poles + sagging wires ----
    const poleWood = lam("utilPole", () => ({ color: "#2e241a" }));
    const wireMat = new THREE.MeshBasicMaterial({ color: "#0a0c10" });
    const poleTops: Record<string, THREE.Vector3> = {};
    for (const [px2, pz2, key] of [[6.35, -40, "a"], [6.35, -4, "b"], [6.35, 32, "c"], [-6.35, -22, "d"], [-6.35, 30, "e"]] as const) {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.1, 7.6, 8), poleWood);
      pole.position.set(px2, 3.8, pz2); pole.castShadow = true; R.add(pole);
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.09, 1.7), poleWood);
      arm.position.set(px2, 6.95, pz2); R.add(arm);
      poleTops[key] = new THREE.Vector3(px2, 7.05, pz2);
    }
    const wire = (p1: THREE.Vector3, p2: THREE.Vector3, sag: number) => {
      const mid = p1.clone().add(p2).multiplyScalar(0.5); mid.y -= sag;
      const curve = new THREE.QuadraticBezierCurve3(p1, mid, p2);
      const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 20, 0.022, 5), wireMat);
      tube.layers.set(NOINK);
      R.add(tube);
    };
    wire(poleTops.a, poleTops.b, 0.7); wire(poleTops.b, poleTops.c, 0.7);
    wire(poleTops.d, poleTops.e, 0.9);
    wire(poleTops.b, new THREE.Vector3(-6.35, 7.0, -5), 0.55);       // crossing span
    wire(poleTops.b, new THREE.Vector3(8.2, 4.7, -10.9), 0.3);       // drop wire to the house corner

    // ---- red-white no-parking sign (as in the reference photo) ----
    const npPole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 2.7, 8), poleWood);
    npPole.position.set(-5.8, 1.35, -30); npPole.castShadow = true; R.add(npPole);
    const npSign = new THREE.Mesh(new THREE.CircleGeometry(0.42, 28), new THREE.MeshBasicMaterial({ map: noParkTex(), transparent: true, side: THREE.DoubleSide }));
    npSign.position.set(-5.8, 2.35, -30); npSign.layers.set(NOINK);
    R.add(npSign);

    // ---- street lamps ----
    const poleM = lam("lampPole", () => ({ color: "#23262c" }));
    for (const L of LAMPS) {
      const grp = new THREE.Group();
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.065, 3.3, 8), poleM);
      pole.position.y = 1.65; pole.castShadow = true;
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.7), poleM);
      arm.position.set(0, 3.26, L.x > 0 ? -0.3 : 0.3);
      const headMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(3.4, 2.4, 1.15) });
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 10), headMat);
      head.position.set(0, 3.22, L.x > 0 ? -0.58 : 0.58);
      head.layers.set(NOINK);
      const glowMat = new THREE.SpriteMaterial({ map: glowTex(), color: new THREE.Color(1.0, 0.66, 0.3), transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false });
      const glow = new THREE.Sprite(glowMat);
      glow.position.copy(head.position); glow.scale.set(2.9, 2.9, 1); glow.layers.set(NOINK);
      const poolMat = new THREE.MeshBasicMaterial({ map: poolTex(), color: "#ff9a3c", transparent: true, opacity: 0.30, blending: THREE.AdditiveBlending, depthWrite: false });
      const pool = new THREE.Mesh(new THREE.CircleGeometry(2.3, 24), poolMat);
      pool.rotation.x = -Math.PI / 2; pool.position.set(0, 0.145, L.x > 0 ? -0.58 : 0.58);
      pool.layers.set(NOINK);
      grp.add(pole, arm, head, glow, pool);
      grp.position.set(L.x, 0, L.z);
      R.add(grp);
      this.lamps.push({ head: headMat, glow: glowMat, pool: poolMat, flicker: !!L.flicker });
    }

    // ---- the motorbike (primitives; forward = -z, ground y = 0) ----
    const bike = this.bike;
    const tyre = twoTone(new THREE.MeshPhongMaterial({ color: "#17181d", specular: "#555555", shininess: 30 }), 0.15);
    const green = lam("bikeGreen", () => ({ color: "#14532d" }));
    const dark = lam("bikeDark", () => ({ color: "#26282e" }));
    const chrome = twoTone(new THREE.MeshPhongMaterial({ color: "#8a8f98", specular: "#c8c8c8", shininess: 60 }), 0.15);
    const seatM = lam("bikeSeat", () => ({ color: "#1d1a17" }));
    const mkWheel = (z: number) => {
      const spin = new THREE.Group();
      const tyreM = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.085, 10, 24), tyre);
      tyreM.geometry.rotateY(Math.PI / 2);
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.09, 10), chrome);
      hub.geometry.rotateZ(Math.PI / 2);
      spin.add(tyreM, hub);
      for (let k = 0; k < 3; k++) {
        const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.6, 0.045), dark);
        spoke.rotation.x = (k * Math.PI) / 3;
        spin.add(spoke);
      }
      spin.position.set(0, 0.33, z);
      spin.traverse((o) => { (o as THREE.Mesh).castShadow = true; });
      bike.add(spin);
      this.wheels.push(spin);
      return spin;
    };
    mkWheel(-0.62); mkWheel(0.62);
    const add = (geo: THREE.BufferGeometry, mat: THREE.Material, x: number, y: number, z: number, rx = 0, ry = 0, rz = 0) => {
      const m = new THREE.Mesh(geo, mat);
      m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.castShadow = true;
      bike.add(m); return m;
    };
    add(new THREE.BoxGeometry(0.24, 0.2, 0.72), green, 0, 0.56, -0.02, -0.06);
    add(new THREE.BoxGeometry(0.27, 0.36, 0.2), green, 0, 0.76, -0.47, -0.24);
    add(new THREE.BoxGeometry(0.3, 0.05, 0.42), dark, 0, 0.4, 0.02);
    add(new THREE.BoxGeometry(0.23, 0.15, 0.3), green, 0, 0.8, -0.3, 0.18);
    add(new THREE.BoxGeometry(0.25, 0.09, 0.58), seatM, 0, 0.9, 0.24);
    add(new THREE.CylinderGeometry(0.024, 0.024, 0.72, 8), chrome, -0.07, 0.68, -0.53, -0.24);
    add(new THREE.CylinderGeometry(0.024, 0.024, 0.72, 8), chrome, 0.07, 0.68, -0.53, -0.24);
    add(new THREE.CylinderGeometry(0.02, 0.02, 0.54, 8), dark, 0, 1.06, -0.44, 0, 0, Math.PI / 2);
    add(new THREE.BoxGeometry(0.44, 0.42, 0.36), green, 0, 1.14, 0.55);
    add(new THREE.BoxGeometry(0.46, 0.05, 0.38), dark, 0, 1.37, 0.55);
    add(new THREE.CylinderGeometry(0.035, 0.035, 0.62, 8), chrome, 0.13, 0.3, 0.28, Math.PI / 2);
    this.hlLamp = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 2.3, 1.7) });
    const hl = new THREE.Mesh(new THREE.CircleGeometry(0.065, 14), this.hlLamp);
    hl.position.set(0, 0.97, -0.545); hl.rotation.y = Math.PI;
    hl.layers.set(NOINK);
    bike.add(hl);
    this.hlGlow = new THREE.SpriteMaterial({ map: glowTex(), color: new THREE.Color(1.0, 0.9, 0.66), transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false });
    const hlGlow = new THREE.Sprite(this.hlGlow);
    hlGlow.position.set(0, 0.97, -0.62); hlGlow.scale.set(1.15, 1.15, 1); hlGlow.layers.set(NOINK);
    bike.add(hlGlow);
    this.hlPool = new THREE.MeshBasicMaterial({ map: poolTex(), color: "#ffedb8", transparent: true, opacity: 0.26, blending: THREE.AdditiveBlending, depthWrite: false });
    const hlPool = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 3.4), this.hlPool);
    hlPool.rotation.x = -Math.PI / 2; hlPool.position.set(0, 0.022, -1.9);
    hlPool.layers.set(NOINK);
    bike.add(hlPool);
    R.add(bike);

    // ---- actors ----
    const riderGeo = new THREE.PlaneGeometry(1.5, 1.5);
    riderGeo.translate(0, 0.25, 0);
    this.rider = new Actor(R, riderGeo);
    const standGeo = new THREE.PlaneGeometry(1.13, 1.88);
    standGeo.translate(0, 0.94, 0);
    this.raka = new Actor(R, standGeo);
    this.udin = new Actor(R, standGeo);
  }

  private shotSun(id: number, s: ShotDef, L: LightPreset) {
    let v = this.sunCache.get(id);
    if (v) return v;
    let fx = 0, fz = 0;
    for (let f = s.a; f < s.b; f += 5) {
      const c = camAt(id, f), x = c.look[0] - c.pos[0], z = c.look[2] - c.pos[2], n = Math.hypot(x, z) || 1;
      fx += x / n; fz += z / n;
    }
    const n = Math.hypot(fx, fz) || 1; fx /= n; fz /= n;
    const az = THREE.MathUtils.degToRad(L.az), el = THREE.MathUtils.degToRad(L.el);
    const hx = fx * Math.cos(az) - fz * Math.sin(az), hz = fz * Math.cos(az) + fx * Math.sin(az);
    v = new THREE.Vector3(hx * Math.cos(el), Math.sin(el), hz * Math.cos(el)).normalize();
    this.sunCache.set(id, v);
    return v;
  }

  update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const s = SHOTS[id - 1], L = LIGHTS[s.light], K = LOOK[s.light];
    const kind = s.kind;
    const ur = (f - s.a) / Math.max(1, s.b - s.a);
    const c = camAt(id, f);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = 0.2; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const focus = V(...c.look), dist = cam.position.distanceTo(focus);
    cam.layers.enable(NOINK);
    // ---- light rig ----
    const sunDir = this.shotSun(id, s, L);
    this.hemi.color.set(L.sky); this.hemi.groundColor.set(L.ground); this.hemi.intensity = L.hemiI;
    this.sun.color.set(L.sunCol); this.sun.intensity = L.sunI;
    const Rr = Math.max(24, THREE.MathUtils.clamp(dist * 1.15 + 7, 12, 95));
    this.sun.position.copy(focus).addScaledVector(sunDir, 220); this.sun.target.position.copy(focus);
    const sc = this.sun.shadow.camera;
    sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = 20; sc.far = 480; sc.updateProjectionMatrix();
    this.sun.shadow.bias = L.bias; this.sun.shadow.normalBias = L.normalBias * (Rr / 12);
    this.fill.intensity = 0;
    TONE.uLitCol.value.set(...L.lit); TONE.uShadeCol.value.set(...L.shade); TONE.uShadeLift.value.set(...L.lift);
    TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term; TONE.uBounce.value.set(...K.bounce); TONE.uSat.value = K.sat;
    CHAR.uCharTint.value.set(...L.charTint); CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad;
    CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint);
    // ---- sky, fog, moon, clouds ----
    const su = this.skyMat.uniforms;
    K.sky.c.forEach((h, i) => untone(h, su["c" + i].value));
    const e = K.sky.e.map((deg) => THREE.MathUtils.degToRad(deg));
    su.e.value.set(e[1], e[2], e[3], e[4]);
    const skyDome = this.root.getObjectByName("skyDome");
    if (skyDome) skyDome.position.copy(cam.position);
    const stars = this.root.getObjectByName("stars");
    if (stars) stars.position.copy(cam.position);
    untone(L.fog, this.fog.color); this.fog.near = L.fogNear; this.fog.far = L.fogFar;
    scene.fog = this.fog; scene.background = null;
    this.moon.position.copy(cam.position).addScaledVector(sunDir, 900);
    this.moon.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(1.6)));
    this.moonHalo.position.copy(this.moon.position);
    this.moonHalo.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(15)));
    for (const m of this.clouds) m.lookAt(cam.position.x, m.position.y, cam.position.z);
    // ---- lamp flicker: the lamp by the house stutters during house1 and the noni climax ----
    const flickerActive = kind === "house1" || kind === "p2kitchen" || (kind === "noni" && f >= LAUGH_SF);
    for (const lamp of this.lamps) {
      let k = 1;
      if (lamp.flicker && flickerActive) k = (f * 7919) % 7 < 3 ? 0.15 : 0.75;
      lamp.head.color.setRGB(3.4 * k, 2.4 * k, 1.15 * k);
      lamp.glow.opacity = 0.5 * k;
      lamp.pool.opacity = 0.30 * k;
    }
    // ---- kitchen window glow: Part 1 = the laugh window; Part 2 = LAYOUT.glows list
    // (hum at the kitchen, then fainter returns as Noni "comes closer") ----
    let kk = 0;
    const glowList: { start: number; end: number; amp?: number }[] =
      (LAYOUT as unknown as { glows?: { start: number; end: number; amp?: number }[] }).glows ??
      [{ start: LAYOUT.laugh.start, end: LAYOUT.laugh.end, amp: 1 }];
    for (const g of glowList) {
      const gs = Math.round(g.start * FPS), ge = Math.round(g.end * FPS);
      if (f >= gs && f < ge + 30) {
        const v = smooth((f - gs) / 18) * (0.72 + 0.28 * Math.sin(f * 0.32)) * (f > ge ? Math.max(0, 1 - (f - ge) / 30) : 1) * (g.amp ?? 1);
        if (v > kk) kk = v;
      }
    }
    this.kitchenMat.color.setRGB(0.015 + 2.5 * kk, 0.02 + 1.45 * kk, 0.045 + 0.5 * kk);
    this.kitchenGlowMat2.opacity = 0.92 * kk;
    this.kitchenGlow.opacity = 0.5 * kk;
    this.kitchenSpill.opacity = 0.13 * kk;
    // ---- headlight: Part 1 OFF from the laugh on; Part 2 engineOff=0 (dark all part) ----
    const engineOffF = Math.round(((LAYOUT as unknown as { engineOff?: number }).engineOff ?? LAYOUT.laugh.start) * FPS);
    const hlK = f >= engineOffF ? 0 : 1;
    this.hlLamp.color.setRGB(2.6 * hlK, 2.3 * hlK, 1.7 * hlK);
    this.hlGlow.opacity = 0.5 * hlK;
    this.hlPool.opacity = 0.26 * hlK;

    // ================= staging =================
    const warung = WARUNG_SHOTS.includes(kind) || kind === "pulang" || kind === "p3rideN7";
    const bp = bikeAt(f);
    let bikeVisible = true, riderVisible = true, bikeYaw = 0, wheelSpin = true;
    let riderMouth = 0;
    if (kind === "estab" || kind === "house2" || kind === "p2hum" || kind === "p2voice2" ||
        kind === "p3houseN2" || kind === "p3kitchenN3" || kind === "p3fireN4" || kind === "p3houseN5" ||
        kind === "p3streetN6" || kind === "p3final" || kind === "p4kitchen" || kind === "p4voice1" || kind === "p4voice2" || kind === "p4fade" || kind === "p4thanks" || kind === "p4street" || kind === "p4house" || kind === "card") { bikeVisible = false; riderVisible = false; }
    if (warung) {
      bikeVisible = true; bikeYaw = 0.5;
      riderVisible = (kind === "pulang" || kind === "p3rideN7") && ur >= 0.3;
      if ((kind === "pulang" || kind === "p3rideN7") && ur >= 0.3) bikeYaw = Math.atan2(bp[0] - WARUNG.park[0], bp[2] - WARUNG.park[2]) * 0; // bike model faces -z already
    }
    if (kind === "bau1") riderMouth = mouthAt("RAK1", f);
    if (kind === "bau2") riderMouth = mouthAt("RAK2", f);
    if (kind === "rakaF") riderMouth = mouthAt("RAK6", f);
    // Part 2: Raka on the parked bike at the gate for every dialogue shot
    if (kind === "p2call") riderMouth = mouthAt("RAK1", f);
    if (kind === "p2face") riderMouth = mouthAt("RAK2", f);
    if (kind === "p2call2") riderMouth = mouthAt("RAK3", f);
    if (kind === "p2face2") riderMouth = mouthAt("RAK4", f);
    if (kind === "p2call3") riderMouth = mouthAt("RAK5", f);
    if (kind === "p2back") riderMouth = mouthAt("RAK6", f);
    if (kind === "p4call") riderMouth = mouthAt("RAK1", f);
    if (kind === "p4face") riderMouth = mouthAt("RAK2", f);
    if (kind === "p4face2") riderMouth = mouthAt("RAK3", f);
    // idle vibration at the fence + bau2 shiver
    let vib = 0;
    if (kind === "pagar" || kind === "noni" || kind === "rakaF") vib = 0.0022 * Math.sin(f * 3.1);
    if (kind === "bau2" && inTake("RAK2", f) && takeU("RAK2", f) < 0.3) vib = 0.006 * Math.sin(f * 2.6);
    const bob = bikeVisible && (kind === "ride1" || kind === "order" || kind === "titik" || ((kind === "pulang" || kind === "p3rideN7") && ur >= 0.3)) ? 0.004 * Math.sin(f * 2.1) : vib;
    this.bike.visible = bikeVisible;
    this.bike.position.set(bp[0], bob, bp[2]);
    this.bike.rotation.y = bikeYaw;
    const moving = kind === "ride1" || kind === "order" || kind === "titik" || ((kind === "pulang" || kind === "p3rideN7") && ur >= 0.3);
    if (wheelSpin && moving) { const spin = -f * (3.0 / 0.33) / FPS; for (const w of this.wheels) w.rotation.x = spin; }
    // rider card
    const blinkR = f % 89 < 3 ? 1 : 0;
    const a = this.rider;
    a.mesh.visible = riderVisible && bikeVisible;
    if (a.mesh.visible) {
      a.r = this.pool.req(`rider|${riderMouth}|${blinkR}`, 512, 512, 512 / 600, drawRider(riderMouth, blinkR));
      a.mesh.position.set(bp[0], 0.92 + bob * 0.5, bp[2] + 0.18);
      a.mesh.rotation.set(0, Math.atan2(cam.position.x - bp[0], cam.position.z - bp[2]), 0);
      a.mesh.castShadow = true;
    }
    // ---- Raka standing (warung + pulang) ----
    const rakaA = this.raka;
    let rakaVisible = warung, rakaExpr: RakaExpr = "neutral", rakaMouth = 0;
    let rakaPos: V3 = WARUNG.raka;
    let rakaSeated = false; // Part 3: conversation at the warung happens SEATED on the bangku
    if (kind === "p3warungW") {
      const wu = clamp01((f - s.a) / (3.2 * FPS));
      rakaPos = [WARUNG.park[0] + (WARUNG.raka[0] - WARUNG.park[0]) * glide(wu), 0, WARUNG.park[2] + (WARUNG.raka[2] - WARUNG.park[2]) * glide(wu)];
      rakaExpr = "worried";
      rakaSeated = wu >= 1; // arrived at the bangku -> sits down for the talk
    }
    if (kind === "p3raka1") { rakaSeated = true; rakaMouth = mouthAt("RAK1", f); rakaExpr = "worried"; }
    if (kind === "p3raka2") { rakaSeated = true; rakaMouth = mouthAt("RAK2", f); rakaExpr = "curious"; }
    if (kind === "p3raka3") { rakaMouth = mouthAt("RAK3", f); rakaExpr = "tense"; } // berdiri, mantap
    if (kind === "p3raka4") { rakaMouth = mouthAt("RAK4", f); rakaExpr = "neutral"; }
    if (kind === "p3udin1" || kind === "p3udin3" || kind === "p3udin5") { rakaSeated = true; rakaExpr = "worried"; }
    if (kind === "p3udin2" || kind === "p3udin4") { rakaSeated = true; rakaExpr = "tense"; }
    if (kind === "p3udin6") { rakaExpr = "tense"; } // Raka sudah berdiri menghadapi Udin
    if (kind === "p4udin") { rakaSeated = true; rakaExpr = "neutral"; }
    if (kind === "p4raka") { rakaSeated = true; rakaMouth = mouthAt("RAK4", f); rakaExpr = "neutral"; }
    if (kind === "p3rideN7") {
      if (ur >= 0.3) rakaVisible = false;
      else {
        const back = clamp01((ur - 0.14) / 0.16);
        rakaPos = [WARUNG.raka[0] + (WARUNG.park[0] - WARUNG.raka[0]) * glide(back), 0, WARUNG.raka[2] + (WARUNG.park[2] - WARUNG.raka[2]) * glide(back)];
        rakaExpr = "neutral";
      }
    }
    if (kind === "warungW") {
      const wu = clamp01((f - s.a) / (3.2 * FPS));
      rakaPos = [WARUNG.park[0] + (WARUNG.raka[0] - WARUNG.park[0]) * glide(wu), 0, WARUNG.park[2] + (WARUNG.raka[2] - WARUNG.park[2]) * glide(wu)];
      rakaExpr = "worried";
    }
    if (kind === "rakaW1") { rakaMouth = mouthAt("RAK3", f); rakaExpr = "worried"; }
    if (kind === "rakaW2") { rakaMouth = mouthAt("RAK4", f); rakaExpr = "curious"; }
    if (kind === "rakaW3") { rakaMouth = mouthAt("RAK5", f); rakaExpr = "nervous"; }
    if (kind === "udin1" || kind === "udin3") rakaExpr = "worried";
    if (kind === "udin2" || kind === "udin4") rakaExpr = "tense";
    if (kind === "pulang") {
      if (ur >= 0.3) rakaVisible = false;
      else {
        const back = clamp01((ur - 0.14) / 0.16);
        rakaPos = [WARUNG.raka[0] + (WARUNG.park[0] - WARUNG.raka[0]) * glide(back), 0, WARUNG.raka[2] + (WARUNG.park[2] - WARUNG.raka[2]) * glide(back)];
        rakaExpr = inTake("N6", f) && takeU("N6", f) < 0.3 ? "laugh" : "neutral";
      }
    }
    rakaA.mesh.visible = rakaVisible;
    if (rakaVisible) {
      const blinkK = (f + 31) % 97 < 3 ? 1 : 0;
      const walkBob = (kind === "warungW" && ur < 0.24) || (kind === "p3warungW" && ur < 0.24) || (kind === "pulang" && ur > 0.14 && ur < 0.3) || (kind === "p3rideN7" && ur > 0.14 && ur < 0.3) ? Math.abs(Math.sin(f * 0.55)) * 0.03 : 0;
      rakaA.r = rakaSeated
        ? this.pool.req(`rakaS|${rakaMouth}|${blinkK}|${rakaExpr}`, 512, 854, 512 / 600, drawRakaSeated(rakaMouth, blinkK, rakaExpr))
        : this.pool.req(`raka|${rakaMouth}|${blinkK}|${rakaExpr}`, 512, 854, 512 / 600, drawRakaStand(rakaMouth, blinkK, rakaExpr));
      rakaA.mesh.position.set(rakaPos[0], walkBob, rakaPos[2]);
      rakaA.mesh.rotation.set(0, Math.atan2(cam.position.x - rakaPos[0], cam.position.z - rakaPos[2]), 0);
      rakaA.mesh.castShadow = true;
    }
    // ---- Pak Udin (warung shots) ----
    const udinA = this.udin;
    let udinExpr: UdinExpr = "neutral", udinMouth = 0, udinLean = 0;
    if (kind === "udin1") { udinMouth = mouthAt("UDN1", f); udinExpr = "serious"; }
    if (kind === "udin2") { udinMouth = mouthAt("UDN2", f); udinExpr = "grave"; udinLean = smooth(takeU("UDN2", f) * 1.4); }
    if (kind === "udin3") { udinMouth = mouthAt("UDN3", f); udinExpr = "grave"; }
    if (kind === "udin4") { udinMouth = mouthAt("UDN4", f); udinExpr = "quiet"; }
    // Part 3: Pak Udin tells the whole story — UDN1..UDN6 all land in his own shots
    if (kind === "p3udin1") { udinMouth = mouthAt("UDN1", f); udinExpr = "serious"; }
    if (kind === "p3udin2") { udinMouth = mouthAt("UDN2", f); udinExpr = "grave"; udinLean = smooth(takeU("UDN2", f) * 1.4); }
    if (kind === "p3udin3") { udinMouth = mouthAt("UDN3", f); udinExpr = "grave"; }
    if (kind === "p3udin4") { udinMouth = mouthAt("UDN4", f); udinExpr = "quiet"; }
    if (kind === "p3udin5") { udinMouth = mouthAt("UDN5", f); udinExpr = "grave"; }
    if (kind === "p3udin6") { udinMouth = mouthAt("UDN6", f); udinExpr = "serious"; }
    if (kind === "p4udin") { udinMouth = mouthAt("UDN1", f); udinExpr = "serious"; }
    if (kind === "p4raka") udinExpr = "quiet";
    if (kind === "p3warungW") udinExpr = inTake("N1", f) && takeU("N1", f) > 0.8 ? "serious" : "neutral";
    if (kind === "warungW") udinExpr = inTake("N4", f) && takeU("N4", f) > 0.68 ? "serious" : "neutral";
    udinA.mesh.visible = warung;
    if (warung) {
      const blinkU = (f + 57) % 113 < 3 ? 1 : 0;
      udinA.r = this.pool.req(`udin|${udinMouth}|${blinkU}|${udinExpr}`, 512, 854, 512 / 600, drawUdin(udinMouth, blinkU, udinExpr));
      udinA.mesh.position.set(WARUNG.udin[0] + 0.14 * udinLean, 0, WARUNG.udin[2] + 0.05 * udinLean);
      udinA.mesh.rotation.set(0, Math.atan2(cam.position.x - WARUNG.udin[0], cam.position.z - WARUNG.udin[2]), 0);
      udinA.mesh.castShadow = true;
    }
    this.pool.flush();
    if (a.mesh.visible) a.bind();
    if (rakaA.mesh.visible) rakaA.bind();
    if (udinA.mesh.visible) udinA.bind();
    return focus;
  }
}
