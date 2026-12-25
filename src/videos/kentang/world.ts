// LAMPOR Part 1 "Angin dari Selatan" — production world: desa di kaki Merapi.
// Exterior: rumah joglo sederhana (genting + teritisan), rumah tetangga gelap, pos ronda
// dengan kentongan tergantung, pohon beringin besar, jalan tanah, sawah, pagar bambu,
// gunung Merapi di latar. Interior (offset +60 x): ruang tengah, tikar di lantai, dipan
// kosong, pintu kayu dengan celah bawah. Aktor: Darma, Mbah Warsi (kebaya+sanggul),
// Sari (anak) — kartu toon dengan lip flap dari LIP untuk take DAR/WAR/SAR; IBU tidak
// pernah terlihat. Keranda terbang: rangka kayu + kain putih, melintas jauh (s02),
// dekat di atas genting (s15), mengelilingi rumah (s18). Cliffhanger s22: celah bawah
// pintu bercahaya tipis + bayangan dua kaki tidak menapak + tangan Sari ke gagang.
// QA (bal): tidak ada elemen ketimpa/kepotong — staging per shot menjaga jarak antar
// aktor/objek penting, wajah di luar zona caption bawah & watermark kanan atas.
import * as THREE from "three";
import { Batch, boxGeo, V, lam, quad, tri, Kit } from "./build";
import { ctex, grassHD, roofHD, planksHD, cloudHD, rep } from "./paint";
import { Pen } from "./toon";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, twoTone, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor } from "./cast";
import { FPS, SHOTS, camAt, V3, ShotDef, clamp01, smooth, glide, PORCH, YARD, POS, IN, KNOCK_SEG } from "./story";
import { LAYOUT, LIP } from "./plandata";

// ---------------- small helpers ----------------
function quadUp(x0: number, x1: number, z0: number, z1: number, u: number, v: number, dy = 0) {
  const y = dy, g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute([x0, y, z1, x1, y, z1, x1, y, z0, x0, y, z1, x1, y, z0, x0, y, z0], 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 1, 0], 3));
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

// ---------------- village textures ----------------
const dirtRoadTex = () => ctex("lamporRoad", 256, 512, (g, r) => {
  g.fillStyle = "#5a4630"; g.fillRect(0, 0, 256, 512);
  for (let i = 0; i < 4200; i++) { const c = ["#6a543a", "#4c3a28", "#75603f", "#42321f"][Math.floor(r() * 4)]; g.fillStyle = c; g.globalAlpha = 0.3 + r() * 0.4; g.fillRect(r() * 256, r() * 512, 2 + r() * 5, 2 + r() * 5); }
  g.globalAlpha = 0.5; g.fillStyle = "#3c2d1d";
  g.fillRect(52, 0, 26, 512); g.fillRect(178, 0, 26, 512); // wheel ruts
  g.globalAlpha = 0.35; g.fillStyle = "#7d6a48"; g.fillRect(118, 0, 20, 512); // grassy centre strip
  g.globalAlpha = 1;
  for (let i = 0; i < 130; i++) { g.fillStyle = "#8a7a5c"; g.globalAlpha = 0.5; g.beginPath(); g.ellipse(r() * 256, r() * 512, 2 + r() * 4, 1.5 + r() * 2.5, r() * 3, 0, 7); g.fill(); }
  g.globalAlpha = 1;
});
const gedekTex = () => ctex("lamporGedek", 512, 512, (g, r) => {
  // woven bamboo wall (gedek): checker weave in warm tan/brown
  const s = 32;
  for (let y = 0; y < 512 / s; y++) for (let x = 0; x < 512 / s; x++) {
    const over = (x + y) % 2 === 0;
    g.fillStyle = over ? "#a8845c" : "#8a6a44";
    g.fillRect(x * s, y * s, s, s);
    g.fillStyle = over ? "rgba(255,235,200,0.20)" : "rgba(40,25,10,0.22)";
    if (over) g.fillRect(x * s, y * s + 3, s, 5); else g.fillRect(x * s + 3, y * s, 5, s);
    g.strokeStyle = "rgba(50,35,18,0.55)"; g.lineWidth = 2; g.strokeRect(x * s + 1, y * s + 1, s - 2, s - 2);
  }
  for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(60,42,22,${0.05 + r() * 0.1})`; g.fillRect(r() * 512, r() * 512, 2 + r() * 4, 2 + r() * 4); }
});
const plasterWarmTex = () => ctex("lamporPlaster", 512, 512, (g, r) => {
  g.fillStyle = "#c9b28c"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2400; i++) { g.fillStyle = `rgba(${130 + r() * 60},${105 + r() * 45},${70 + r() * 35},${0.05 + r() * 0.07})`; g.fillRect(r() * 512, r() * 512, 2 + r() * 5, 2 + r() * 5); }
  for (let i = 0; i < 6; i++) { const x = r() * 512; const gr = g.createLinearGradient(x, 0, x + 16, 0); gr.addColorStop(0, "rgba(90,70,45,0)"); gr.addColorStop(0.5, "rgba(90,70,45,0.14)"); gr.addColorStop(1, "rgba(90,70,45,0)"); g.fillStyle = gr; g.fillRect(x, 0, 16, 512); }
});
const doorTex = () => ctex("lamporDoor", 256, 512, (g, r) => {
  g.fillStyle = "#4c3520"; g.fillRect(0, 0, 256, 512);
  for (let x = 0; x < 256; x += 64) {
    g.fillStyle = ["#553c24", "#4a331e", "#5d422a", "#503820"][x / 64]; g.fillRect(x + 2, 0, 60, 512);
    for (let i = 0; i < 46; i++) { g.strokeStyle = `rgba(30,18,8,${0.15 + r() * 0.25})`; g.lineWidth = 1.6; const gx = x + 6 + r() * 52; g.beginPath(); g.moveTo(gx, 0); g.bezierCurveTo(gx + 4, 170, gx - 4, 340, gx + 2, 512); g.stroke(); }
    g.fillStyle = "rgba(15,8,3,0.85)"; g.fillRect(x, 0, 3, 512);
  }
  for (const y of [70, 256, 442]) { g.fillStyle = "#3c2814"; g.fillRect(0, y, 256, 34); g.fillStyle = "rgba(255,220,170,0.10)"; g.fillRect(0, y, 256, 4); }
  for (const x of [26, 128, 230]) for (const y of [87, 273, 459]) { g.fillStyle = "#1c1c20"; g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill(); }
});
const tikarTex = () => ctex("lamporTikar", 512, 320, (g) => {
  g.fillStyle = "#b89a62"; g.fillRect(0, 0, 512, 320);
  const cols = ["#a8894f", "#c2a66c", "#96783f", "#b89a62"];
  for (let y = 0; y < 320; y += 16) { g.fillStyle = cols[(y / 16) % 4]; g.fillRect(0, y, 512, 15); }
  for (let x = 0; x < 512; x += 16) { g.fillStyle = "rgba(90,66,30,0.16)"; g.fillRect(x, 0, 2, 320); }
  g.strokeStyle = "#6e2f2a"; g.lineWidth = 14; g.strokeRect(10, 10, 492, 300);
  g.strokeStyle = "#2e4a3e"; g.lineWidth = 5; g.strokeRect(30, 30, 452, 260);
  g.fillStyle = "#6e2f2a";
  for (let x = 64; x < 512; x += 64) { g.save(); g.translate(x, 160); g.rotate(Math.PI / 4); g.fillRect(-13, -13, 26, 26); g.restore(); }
});
const clothTex = () => ctex("lamporCloth", 256, 256, (g, r) => {
  g.fillStyle = "#e6e0d2"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1600; i++) { g.fillStyle = `rgba(150,140,120,${0.05 + r() * 0.1})`; g.fillRect(r() * 256, r() * 256, 2 + r() * 4, 2 + r() * 4); }
  for (let x = 0; x < 256; x += 32) { const gr = g.createLinearGradient(x, 0, x + 32, 0); gr.addColorStop(0, "rgba(120,110,95,0.20)"); gr.addColorStop(0.5, "rgba(255,255,250,0.06)"); gr.addColorStop(1, "rgba(120,110,95,0.20)"); g.fillStyle = gr; g.fillRect(x, 0, 32, 256); }
});
const sawahTex = () => ctex("lamporSawah", 512, 512, (g, r) => {
  g.fillStyle = "#3d5c2e"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 5200; i++) { const c = ["#4a6e38", "#33502a", "#567c40", "#2c4526"][Math.floor(r() * 4)]; g.fillStyle = c; g.globalAlpha = 0.35 + r() * 0.4; g.fillRect(r() * 512, r() * 512, 2, 5 + r() * 8); }
  g.globalAlpha = 1;
});
const footShadowTex = () => ctex("lamporFeetV2", 256, 288, (g) => {
  // v2 (protes bal 04:25): lantai rumah gelap total. Hanya kilau bulan sangat
  // redup merembes dari celah (atas = pintu), cepat mati ke dalam ruangan.
  // TIDAK ada bentuk kaki / coretan terang di lantai; hanya dua bayangan
  // gelap lembut memanjang dari bawah pintu (kaki di luar menghalangi rembesan).
  g.clearRect(0, 0, 256, 288);
  const gr = g.createLinearGradient(0, 0, 0, 288);
  gr.addColorStop(0, "rgba(150,175,215,0.34)");
  gr.addColorStop(0.35, "rgba(130,155,200,0.16)");
  gr.addColorStop(1, "rgba(120,145,190,0)");
  g.fillStyle = gr;
  g.beginPath(); g.moveTo(34, 0); g.lineTo(222, 0); g.lineTo(248, 288); g.lineTo(8, 288); g.closePath(); g.fill();
  const streak = (cx: number, w: number) => {
    const sg = g.createLinearGradient(0, 0, 0, 240);
    sg.addColorStop(0, "rgba(2,3,8,0.55)"); sg.addColorStop(1, "rgba(2,3,8,0)");
    g.fillStyle = sg;
    g.beginPath();
    g.moveTo(cx - w, 0); g.lineTo(cx + w, 0);
    g.lineTo(cx + w * 1.7, 240); g.lineTo(cx - w * 1.7, 240);
    g.closePath(); g.fill();
  };
  streak(150, 17);
  streak(198, 15);
});
const gapFeetTex = () => ctex("lamporGapFeetV2", 512, 160, (g) => {
  // v2: celah bawah pintu TIPIS dan REDUP (cahaya bulan samar dari luar,
  // bukan strip putih menyala). Dua siluet kaki besar terbaca jelas:
  // pergelangan turun dari balik pintu, telapak + jari menghadap ke bawah,
  // ujung kaki berhenti jauh di atas lantai dan di bawahnya masih ada
  // rembesan cahaya redup — kaki itu MELAYANG, tidak menapak.
  g.clearRect(0, 0, 512, 160);
  const gr = g.createLinearGradient(0, 0, 0, 160);
  gr.addColorStop(0, "rgba(126,150,190,0.92)");
  gr.addColorStop(0.72, "rgba(105,128,170,0.88)");
  gr.addColorStop(1, "rgba(88,108,148,0.82)");
  g.fillStyle = gr; g.fillRect(0, 0, 512, 160);
  // lantai di balik celah: pita paling bawah sedikit lebih gelap
  g.fillStyle = "rgba(38,48,74,0.55)"; g.fillRect(0, 138, 512, 22);
  const leg = (cx: number, s: number, flip: number) => {
    g.fillStyle = "rgba(4,5,10,0.98)";
    // pergelangan/betis turun dari atas (hilang di balik pintu)
    g.beginPath();
    g.moveTo(cx - 17 * s, -4); g.lineTo(cx + 17 * s, -4);
    g.lineTo(cx + 13 * s, 52 * s); g.lineTo(cx - 13 * s, 52 * s);
    g.closePath(); g.fill();
    // telapak kaki: membulat, sisi dalam melengkung (lengkung kaki)
    g.beginPath();
    g.moveTo(cx - 15 * s, 44 * s);
    g.bezierCurveTo(cx - 30 * s, 58 * s, cx - 31 * s, 88 * s, cx - 20 * s, 102 * s);
    g.bezierCurveTo(cx - 8 * s, 114 * s, cx + 14 * s, 114 * s, cx + 23 * s, 102 * s);
    g.bezierCurveTo(cx + 31 * s, 90 * s, cx + 27 * s, 60 * s, cx + 15 * s, 44 * s);
    g.closePath(); g.fill();
    // jari-jari kaki di ujung bawah telapak
    for (let i = 0; i < 5; i++) {
      const tx = cx + flip * (i - 2) * 11.5 * s;
      const ty = 110 * s + (2 - Math.abs(i - 2)) * 2.5 * s;
      const r = (7.5 - Math.abs(i - 2) * 1.1) * s;
      g.beginPath(); g.ellipse(tx, ty, r, r * 1.25, 0, 0, 7); g.fill();
    }
  };
  leg(308, 1.0, 1);
  leg(408, 0.94, -1);
});
const kerandaClothTex = () => ctex("lamporKerandaClothV2", 512, 256, (g, r) => {
  // Referensi keranda mayit asli (spill/ref-keranda/): kain penutup hijau tua
  // menjuntai menutupi rangka, lis + rumbai emas di tepi bawah, pita ornamen
  // emas di badan kain. Tanpa kaligrafi palsu: ornamen geometris saja.
  g.fillStyle = "#06331c"; g.fillRect(0, 0, 512, 256);
  for (let x = 0; x < 512; x += 32) { // lipatan kain menjuntai
    const gr = g.createLinearGradient(x, 0, x + 32, 0);
    gr.addColorStop(0, "rgba(0,0,0,0.42)"); gr.addColorStop(0.45, "rgba(120,220,160,0.13)"); gr.addColorStop(1, "rgba(0,0,0,0.42)");
    g.fillStyle = gr; g.fillRect(x, 0, 32, 256);
  }
  for (let i = 0; i < 700; i++) { g.fillStyle = `rgba(0,0,0,${0.04 + r() * 0.08})`; g.fillRect(r() * 512, r() * 256, 2 + r() * 4, 2 + r() * 4); }
  // pita ornamen emas tengah
  g.fillStyle = "rgba(176,138,52,0.92)"; g.fillRect(0, 92, 512, 5); g.fillRect(0, 158, 512, 5);
  g.strokeStyle = "rgba(205,168,74,0.95)"; g.lineWidth = 4;
  for (let x = 24; x < 512; x += 64) {
    g.beginPath();
    g.moveTo(x, 128); g.lineTo(x + 18, 106); g.lineTo(x + 36, 128); g.lineTo(x + 18, 150); g.closePath(); g.stroke();
    g.beginPath(); g.arc(x + 18, 128, 5, 0, 7); g.stroke();
  }
  // lis emas + rumbai di tepi bawah kain
  g.fillStyle = "#b08a34"; g.fillRect(0, 214, 512, 7);
  g.fillStyle = "#c9a24a";
  for (let x = 2; x < 512; x += 10) { g.beginPath(); g.moveTo(x, 221); g.lineTo(x + 5, 221); g.lineTo(x + 2.5, 252); g.closePath(); g.fill(); }
});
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

// ---------------- lip flap ----------------
const TAKE_FRAMES: Record<string, { s: number; e: number }> = {};
for (const t of LAYOUT.takes) TAKE_FRAMES[t.take] = { s: Math.round(t.start * FPS), e: Math.round(t.end * FPS) };
const mouthAt = (name: string, f: number): number => {
  const d = (LIP as unknown as Record<string, { start_f: number; vals: number[] }>)[name];
  if (!d) return 0;
  const i = f - d.start_f;
  return i >= 0 && i < d.vals.length ? d.vals[i] : 0;
};

// ---------------- actors (Pen cards, design space 600x1000, soles y=975) ----------------
type Expr = "neutral" | "worried" | "scared" | "empty" | "happy" | "grave";
const MOUTH_C = "#4a1620";
function face(p: Pen, cx: number, cy: number, s: number, mouth: number, blink: number, expr: Expr, skinShade: string, old = false) {
  const ex = 34 * s, ey = cy;
  // brows
  const raise = expr === "scared" ? -14 * s : expr === "empty" ? -4 * s : 0;
  const tilt = expr === "worried" || expr === "grave" || expr === "scared" ? 10 * s : 0;
  p.line([[cx - ex - 20 * s, ey - 34 * s + raise + tilt], [cx - ex + 18 * s, ey - 38 * s + raise - tilt * 0.4]], "#241726", 6 * s, false);
  p.line([[cx + ex - 18 * s, ey - 38 * s + raise - tilt * 0.4], [cx + ex + 20 * s, ey - 34 * s + raise + tilt]], "#241726", 6 * s, false);
  if (expr === "empty") {
    // wajah kosong: mata putih lebar, pupil titik kecil tidak fokus ke atas
    p.ell(cx - ex, ey, 13 * s, 15 * s, "#f4f1e8", 4 * s);
    p.ell(cx + ex, ey, 13 * s, 15 * s, "#f4f1e8", 4 * s);
    p.dot(cx - ex, ey - 6 * s, 3.2 * s, "#15121c");
    p.dot(cx + ex, ey - 6 * s, 3.2 * s, "#15121c");
  } else if (blink) {
    p.line([[cx - ex - 13 * s, ey], [cx - ex + 13 * s, ey]], "#241726", 5 * s, false);
    p.line([[cx + ex - 13 * s, ey], [cx + ex + 13 * s, ey]], "#241726", 5 * s, false);
  } else {
    const r = expr === "scared" ? 7.5 * s : 6 * s;
    p.dot(cx - ex, ey, r); p.dot(cx + ex, ey, r);
    if (expr === "scared") { p.ell(cx - ex, ey, 14 * s, 16 * s, null, 3.5 * s); p.ell(cx + ex, ey, 14 * s, 16 * s, null, 3.5 * s); }
  }
  if (old) { // keriput halus
    p.line([[cx - ex - 16 * s, ey + 16 * s], [cx - ex + 10 * s, ey + 20 * s]], skinShade, 3.5 * s, false);
    p.line([[cx + ex - 10 * s, ey + 20 * s], [cx + ex + 16 * s, ey + 16 * s]], skinShade, 3.5 * s, false);
    p.line([[cx - 26 * s, ey + 62 * s], [cx - 14 * s, ey + 74 * s]], skinShade, 3.5 * s, false);
    p.line([[cx + 26 * s, ey + 62 * s], [cx + 14 * s, ey + 74 * s]], skinShade, 3.5 * s, false);
  }
  p.line([[cx, ey + 14 * s], [cx - 6 * s, ey + 38 * s], [cx + 3 * s, ey + 42 * s]], skinShade, 4 * s, false); // hidung
  const my = ey + 66 * s;
  if (mouth === 1) p.ell(cx, my, 7 * s, 5 * s, MOUTH_C, 0);
  else if (mouth === 2) p.ell(cx, my + 2 * s, 10 * s, 9 * s, MOUTH_C, 0);
  else if (expr === "happy") p.arc(cx, my - 8 * s, 17 * s, 11 * s, 20, 160, 5 * s);
  else if (expr === "scared") p.ell(cx, my + 2 * s, 8 * s, 10 * s, MOUTH_C, 3 * s);
  else if (expr === "worried" || expr === "grave") p.arc(cx, my + 12 * s, 12 * s, 7 * s, 200, 340, 5 * s);
  else p.line([[cx - 15 * s, my], [cx + 15 * s, my - 1 * s]], "#5a1e28", 5 * s, false);
}

// ---- Darma (28): kaos abu-biru, celana panjang gelap, rambut pendek ----
const DAR_SKIN = "#c99067", DAR_SHIRT = "#4a5d75", DAR_SHIRT_D = "#3a4a5e", DAR_PANTS = "#2c2f38", DAR_PANTS_D = "#20232b";
type DarPose = "stand" | "call" | "gesture" | "sit" | "reach";
const drawDarma = (mouth: number, blink: number, expr: Expr, pose: DarPose) => (p: Pen) => {
  p.ol = 10;
  if (pose === "sit" || pose === "reach") {
    // duduk bersila di tikar (revisi detail: proporsi duduk dipendekkan,
    // dulu torso kepanjangan terbaca berdiri): alas bersilang sol y=975
    p.poly([[188, 900], [412, 900], [444, 975], [156, 975]], "#454b59", 9);
    p.poly([[188, 900], [300, 900], [300, 975], [156, 975]], "#343a46", 0);
    p.line([[210, 930], [392, 962]], DAR_PANTS_D, 10, false);
    p.line([[390, 930], [208, 962]], DAR_PANTS_D, 10, false);
    p.ell(238, 950, 32, 16, DAR_SKIN, 6); p.ell(362, 950, 32, 16, DAR_SKIN, 6);
    p.line([[248, 612], [210, 740], [262, 848]], DAR_SHIRT_D, 36);
    p.dot(266, 854, 15, DAR_SKIN);
    if (pose === "reach") {
      p.line([[352, 612], [452, 720], [520, 842]], DAR_SHIRT, 36); // meraba tikar sebelah
      p.ell(528, 852, 17, 13, DAR_SKIN, 6);                        // telapak di selimut kosong
    } else {
      p.line([[352, 612], [390, 740], [338, 848]], DAR_SHIRT, 36);
      p.dot(334, 854, 15, DAR_SKIN);
    }
    p.poly([[222, 570], [378, 570], [394, 760], [388, 928], [212, 928], [206, 760]], DAR_SHIRT, 11);
    p.poly([[300, 570], [378, 570], [394, 760], [388, 928], [300, 928]], DAR_SHIRT_D, 0);
    // lengan digambar ulang di atas torso supaya terbaca duduk, bukan berdiri
    p.line([[248, 612], [214, 748], [264, 852]], DAR_SHIRT_D, 34); p.dot(268, 858, 15, DAR_SKIN);
    if (pose === "reach") { p.line([[352, 612], [452, 720], [520, 842]], DAR_SHIRT, 34); p.ell(528, 852, 17, 13, DAR_SKIN, 6); }
    else { p.line([[352, 612], [386, 748], [336, 852]], DAR_SHIRT, 34); p.dot(332, 858, 15, DAR_SKIN); }
    p.poly([[266, 564], [334, 564], [322, 602], [278, 602]], DAR_SHIRT_D, 7);
    p.poly([[276, 512], [324, 512], [324, 574], [276, 574]], DAR_SKIN, 0);
    p.ell(300, 432, 74, 90, DAR_SKIN, 11);
    p.ell(300, 362, 77, 50, "#17130f", 9, 180, 360);
    p.poly([[223, 372], [377, 372], [377, 348], [223, 348]], "#17130f", 0);
    face(p, 300, 432, 1, mouth, blink, expr, "#a06a42");
    return;
  }
  // kaki: celana lebih lebar, pinggul menyambung torso, sandal sol y=975 napak tanah
  p.poly([[240, 600], [298, 600], [296, 946], [238, 946]], DAR_PANTS, 9);
  p.poly([[302, 600], [360, 600], [362, 946], [304, 946]], DAR_PANTS_D, 9);
  p.poly([[232, 940], [300, 940], [304, 975], [228, 975]], "#6e4a2a", 7); // sandal cokelat terang, terbaca dari lantai
  p.poly([[300, 940], [368, 940], [372, 975], [296, 975]], "#6e4a2a", 7);
  p.ell(268, 952, 24, 11, DAR_SKIN, 5); p.ell(334, 952, 24, 11, DAR_SKIN, 5); // punggung kaki di sandal
  p.poly([[228, 282], [372, 282], [388, 470], [382, 648], [218, 648], [212, 470]], DAR_SHIRT, 11);
  p.poly([[300, 282], [372, 282], [388, 470], [382, 648], [300, 648]], DAR_SHIRT_D, 0);
  p.line([[250, 322], [208, 472], [214, 596]], DAR_SHIRT_D, 37); // lengan dari dalam bahu
  p.dot(215, 604, 15, DAR_SKIN);
  if (pose === "call") {
    // tangan kanan melengkung ke samping mulut, memanggil
    p.line([[350, 322], [448, 420], [404, 268]], DAR_SHIRT, 37);
    p.dot(400, 258, 15, DAR_SKIN);
  } else if (pose === "gesture") {
    // telapak terbuka ke depan (bertanya / menenangkan)
    p.line([[350, 322], [446, 452], [452, 548]], DAR_SHIRT, 37);
    p.ell(454, 566, 17, 21, DAR_SKIN, 6);
  } else {
    p.line([[350, 322], [394, 472], [388, 596]], DAR_SHIRT, 37);
    p.dot(387, 604, 15, DAR_SKIN);
  }
  p.poly([[268, 276], [332, 276], [320, 316], [280, 316]], DAR_SHIRT_D, 7);
  p.poly([[272, 240], [328, 240], [328, 290], [272, 290]], DAR_SKIN, 0); // leher pendek lebar
  p.ell(300, 166, 75, 91, DAR_SKIN, 11);
  p.ell(300, 96, 78, 51, "#17130f", 9, 180, 360);
  p.poly([[222, 106], [378, 106], [378, 82], [222, 82]], "#17130f", 0);
  face(p, 300, 166, 1, mouth, blink, expr, "#a06a42");
};

// ---- Mbah Warsi (74): kebaya hijau tua, jarik batik, sanggul uban, selendang ----
const WAR_SKIN = "#b57f56", WAR_KEBAYA = "#2e4a3e", WAR_KEBAYA_D = "#223a30", WAR_JARIK = "#5d3a2a", WAR_JARIK_D = "#4a2d20";
const batikDots = (p: Pen, y0: number, y1: number, x0: number, x1: number) => {
  p.g.fillStyle = "rgba(232,205,160,0.55)";
  for (let y = y0; y < y1; y += 44) for (let x = x0 + ((y / 44) % 2) * 26; x < x1; x += 52) {
    p.g.beginPath(); p.g.ellipse(x, y, 9, 13, 0.5, 0, 7); p.g.fill();
    p.g.beginPath(); p.g.ellipse(x, y, 3.5, 5, 0.5, 0, 7); p.g.fillStyle = "rgba(90,50,30,0.7)"; p.g.fill(); p.g.fillStyle = "rgba(232,205,160,0.55)";
  }
};
type WarPose = "stand" | "call" | "point" | "hit" | "sit" | "whisper";
// hit: -1 pemukul turun, 0 terangkat siap, 1 KONTAK ujung pemukul menyentuh
// badan kentongan (revisi bal 2026-12-25: "mbah warsinya ga mukul kentongan")
const drawWarsi = (mouth: number, blink: number, expr: Expr, pose: WarPose, hit = 0) => (p: Pen) => {
  p.ol = 10;
  const head = (cy: number) => {
    p.poly([[272, cy + 70], [328, cy + 70], [328, cy + 132], [272, cy + 132]], WAR_SKIN, 0); // leher lebar
    p.ell(300, cy, 70, 86, WAR_SKIN, 11);
    p.ell(300, cy - 62, 73, 46, "#8d8578", 9, 180, 360);          // rambut uban
    p.poly([[227, cy - 52], [373, cy - 52], [373, cy - 74], [227, cy - 74]], "#8d8578", 0);
    p.ell(300, cy - 116, 34, 30, "#7d7568", 9);                    // sanggul
    p.arc(300, cy - 116, 20, 17, 200, 340, 4, "#5d564c");
    face(p, 300, cy + 2, 0.94, mouth, blink, expr, "#8a5c38", true);
  };
  if (pose === "sit" || pose === "whisper") {
    // duduk bersimpuh: jarik melebar di alas, torso kebaya
    p.poly([[210, 760], [390, 760], [440, 975], [160, 975]], WAR_JARIK, 10);
    p.clip([[210, 760], [390, 760], [440, 975], [160, 975]], () => batikDots(p, 800, 968, 190, 420));
    p.ell(238, 952, 30, 15, WAR_SKIN, 6); p.ell(362, 952, 30, 15, WAR_SKIN, 6); // kaki bersimpuh di alas
    p.poly([[210, 760], [300, 760], [300, 975], [160, 975]], WAR_JARIK_D, 0);
    if (pose === "whisper") {
      p.line([[232, 608], [200, 720], [268, 790]], WAR_KEBAYA_D, 30);
      p.dot(274, 796, 13, WAR_SKIN);
      p.line([[368, 608], [430, 660], [372, 530]], WAR_KEBAYA, 30); // tangan ke bibir
      p.dot(368, 520, 13, WAR_SKIN);
      p.line([[364, 514], [358, 478]], WAR_SKIN, 11, false);        // jari telunjuk di bibir
    } else {
      p.line([[232, 608], [196, 730], [244, 800]], WAR_KEBAYA_D, 30);
      p.line([[368, 608], [404, 730], [356, 800]], WAR_KEBAYA, 30);
      p.dot(250, 806, 13, WAR_SKIN); p.dot(350, 806, 13, WAR_SKIN);
    }
    p.poly([[226, 568], [374, 568], [388, 700], [382, 800], [218, 800], [212, 700]], WAR_KEBAYA, 11);
    p.poly([[300, 568], [374, 568], [388, 700], [382, 800], [300, 800]], WAR_KEBAYA_D, 0);
    p.line([[300, 574], [300, 794]], "#1a2c24", 6, false);
    if (pose === "whisper") {
      p.line([[232, 608], [202, 718], [268, 790]], WAR_KEBAYA_D, 28); p.dot(274, 796, 13, WAR_SKIN);
      p.line([[368, 608], [428, 658], [372, 530]], WAR_KEBAYA, 28); p.dot(368, 520, 13, WAR_SKIN);
      p.line([[364, 514], [358, 478]], WAR_SKIN, 11, false);
    } else {
      p.line([[232, 608], [198, 728], [246, 800]], WAR_KEBAYA_D, 28);
      p.line([[368, 608], [402, 728], [354, 800]], WAR_KEBAYA, 28);
      p.dot(252, 806, 13, WAR_SKIN); p.dot(348, 806, 13, WAR_SKIN);
    }
    p.poly([[214, 742], [386, 742], [384, 782], [216, 782]], "#7a2e2a", 7); // stagen
    head(430);
    return;
  }
  // berdiri: jarik panjang sampai mata kaki
  p.poly([[240, 596], [360, 596], [380, 950], [220, 950]], WAR_JARIK, 10);
  p.clip([[240, 596], [360, 596], [380, 950], [220, 950]], () => batikDots(p, 640, 944, 240, 370));
  p.poly([[240, 596], [300, 596], [300, 950], [220, 950]], WAR_JARIK_D, 0);
  p.poly([[244, 938], [280, 938], [280, 966], [244, 966]], WAR_SKIN, 0); // pergelangan kaki menyambung jarik-kaki
  p.poly([[320, 938], [356, 938], [356, 966], [320, 966]], WAR_SKIN, 0);
  p.ell(262, 962, 30, 14, WAR_SKIN, 6); p.ell(338, 962, 30, 14, WAR_SKIN, 6); // sol y=976 napak tanah
  if (pose === "point") {
    p.line([[254, 330], [140, 392], [66, 404]], WAR_KEBAYA_D, 35); // menunjuk ke rumah: "masuk!"
    p.dot(58, 405, 13, WAR_SKIN);
    p.line([[54, 402], [28, 398]], WAR_SKIN, 10, false);
  } else {
    p.line([[254, 330], [206, 478], [214, 598]], WAR_KEBAYA_D, 35);
    p.dot(213, 608, 13, WAR_SKIN);
  }
  if (pose === "call") {
    p.line([[346, 330], [442, 424], [400, 272]], WAR_KEBAYA, 35);
    p.dot(396, 262, 14, WAR_SKIN);
  } else if (pose === "point") {
    p.line([[346, 330], [394, 478], [386, 598]], WAR_KEBAYA, 35);
    p.dot(387, 608, 13, WAR_SKIN);
  } else if (pose === "hit") {
    // siklus pukulan: siku/tangan/ujung pemukul diinterpolasi turun->angkat->kontak.
    // Kontak: ujung pemukul (590,235) menempel badan kentongan di kanan Warsi
    // (staging menaruh Warsi persis di kiri kentongan, dalam jangkauan).
    const kf = (lo: [number, number], ra: [number, number], co: [number, number]): [number, number] => {
      const seg = (a: [number, number], b: [number, number], u: number): [number, number] => {
        const s = u * u * (3 - 2 * u); return [a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s];
      };
      return hit < 0 ? seg(ra, lo, Math.min(1, -hit)) : seg(ra, co, Math.min(1, hit));
    };
    const elbow = kf([410, 470], [425, 300], [448, 330]);
    const hand = kf([405, 600], [445, 170], [498, 228]);
    const tip = kf([470, 690], [488, 68], [594, 172]);
    p.line([[346, 330], elbow, hand], WAR_KEBAYA, 35);              // lengan kanan memukul
    p.line([hand, tip], "#a8763e", 18);                             // pemukul kayu
    p.ell(tip[0], tip[1], 20, 20, "#c08a48", 6);                    // kepala pemukul
    p.dot(hand[0], hand[1], 14, WAR_SKIN);                          // tangan menggenggam
  } else {
    p.line([[346, 330], [394, 478], [386, 598]], WAR_KEBAYA, 35);
    p.dot(387, 608, 13, WAR_SKIN);
  }
  p.poly([[230, 288], [370, 288], [384, 472], [378, 628], [222, 628], [216, 472]], WAR_KEBAYA, 11);
  p.poly([[300, 288], [370, 288], [384, 472], [378, 628], [300, 628]], WAR_KEBAYA_D, 0);
  p.line([[300, 294], [300, 622]], "#1a2c24", 6, false);
  p.poly([[220, 556], [380, 556], [378, 598], [222, 598]], "#7a2e2a", 7);
  p.poly([[238, 320], [300, 470], [268, 486], [222, 360]], "#8c4a3a", 6); // selendang bahu
  head(172);
};

// ---- Sari (9): kaos kuning, rok merah bata, rambut sebahu + jepit ----
const SAR_SKIN = "#d69c6e", SAR_TOP = "#d9a441", SAR_TOP_D = "#bd8a32", SAR_SKIRT = "#9c4038", SAR_SKIRT_D = "#7e332c";
type SarPose = "play" | "stand" | "sit" | "reach";
const drawSari = (mouth: number, blink: number, expr: Expr, pose: SarPose) => (p: Pen) => {
  p.ol = 10;
  const head = (cy: number) => {
    p.poly([[268, cy + 72], [332, cy + 72], [332, cy + 132], [268, cy + 132]], SAR_SKIN, 0);
    p.ell(300, cy + 6, 84, 96, "#1d1611", 10);                    // rambut sebahu (belakang)
    p.ell(300, cy, 72, 84, SAR_SKIN, 11);
    p.ell(300, cy - 56, 76, 48, "#1d1611", 9, 180, 360);          // poni
    p.poly([[224, cy - 46], [376, cy - 46], [376, cy - 68], [224, cy - 68]], "#1d1611", 0);
    p.poly([[352, cy - 78], [388, cy - 62], [382, cy - 42], [348, cy - 56]], "#e8c45a", 5); // jepit kuning
    face(p, 300, cy + 8, 0.92, mouth, blink, expr, "#b57a4c");
  };
  if (pose === "sit") {
    p.poly([[214, 800], [386, 800], [424, 975], [176, 975]], SAR_SKIRT, 10);
    p.poly([[214, 800], [300, 800], [300, 975], [176, 975]], SAR_SKIRT_D, 0);
    p.ell(244, 954, 28, 15, SAR_SKIN, 6); p.ell(356, 954, 28, 15, SAR_SKIN, 6);
    p.line([[234, 628], [202, 720], [252, 792]], SAR_TOP_D, 34);
    p.line([[366, 628], [398, 720], [348, 792]], SAR_TOP, 34);
    p.dot(258, 798, 13, SAR_SKIN); p.dot(342, 798, 13, SAR_SKIN);
    p.poly([[228, 590], [372, 590], [384, 720], [378, 812], [222, 812], [216, 720]], SAR_TOP, 11);
    p.poly([[300, 590], [372, 590], [384, 720], [378, 812], [300, 812]], SAR_TOP_D, 0);
    p.line([[234, 628], [204, 718], [254, 792]], SAR_TOP_D, 32);
    p.line([[366, 628], [396, 718], [346, 792]], SAR_TOP, 32);
    p.dot(260, 798, 13, SAR_SKIN); p.dot(340, 798, 13, SAR_SKIN);
    head(450);
    return;
  }
  if (pose === "play") {
    // melompat main: satu kaki menekuk, satu tangan ke atas
    p.line([[276, 700], [262, 852], [258, 958]], SAR_SKIN, 34);
    p.line([[324, 700], [386, 800], [340, 884]], SAR_SKIN, 34);
    p.ell(256, 960, 30, 15, "#7a2e2a", 6); p.ell(336, 894, 27, 14, "#7a2e2a", 6); // satu kaki napak (sol 975), satu menekuk main
    p.line([[254, 374], [176, 300], [150, 196]], SAR_TOP_D, 34);
    p.dot(148, 186, 13, SAR_SKIN);
    p.line([[346, 374], [428, 486], [414, 588]], SAR_TOP, 34);
    p.dot(412, 598, 13, SAR_SKIN);
  } else if (pose === "reach") {
    // tangan kanan terangkat lurus ke gagang pintu: telapak di (545,185) design
    p.line([[276, 700], [268, 852], [264, 958]], SAR_SKIN, 34);
    p.line([[324, 700], [332, 852], [336, 958]], SAR_SKIN, 34);
    p.ell(262, 960, 30, 15, "#7a2e2a", 6); p.ell(338, 960, 30, 15, "#7a2e2a", 6); // sol 975 napak
    p.line([[254, 374], [204, 520], [212, 636]], SAR_TOP_D, 34);
    p.dot(213, 646, 13, SAR_SKIN);
    p.line([[346, 374], [462, 292], [538, 192]], SAR_TOP, 34);
    p.ell(548, 184, 16, 19, SAR_SKIN, 6);                          // telapak di gagang
    p.line([[556, 172], [572, 158]], SAR_SKIN, 10, false);         // jari meraih
  } else {
    p.line([[276, 700], [268, 852], [264, 958]], SAR_SKIN, 34);
    p.line([[324, 700], [332, 852], [336, 958]], SAR_SKIN, 34);
    p.ell(262, 960, 30, 15, "#7a2e2a", 6); p.ell(338, 960, 30, 15, "#7a2e2a", 6); // sol 975 napak
    p.line([[254, 374], [206, 520], [214, 636]], SAR_TOP_D, 34);
    p.line([[346, 374], [394, 520], [386, 636]], SAR_TOP, 34);
    p.dot(215, 646, 13, SAR_SKIN); p.dot(385, 646, 13, SAR_SKIN);
  }
  p.poly([[232, 330], [368, 330], [382, 520], [376, 652], [224, 652], [218, 520]], SAR_TOP, 11);
  p.poly([[300, 330], [368, 330], [382, 520], [376, 652], [300, 652]], SAR_TOP_D, 0);
  p.poly([[224, 632], [376, 632], [408, 764], [192, 764]], SAR_SKIRT, 10);
  p.poly([[224, 632], [300, 632], [300, 764], [192, 764]], SAR_SKIRT_D, 0);
  head(212);
};

// ---- tidur di lantai (kartu lebar 1000x400, kepala kiri, selimut) ----
// Revisi2 (bal 21:03, lingkaran hijau): tidur MIRING menyamping seperti
// referensi anak tidur di bantal — wajah PROFIL (dahi-hidung-bibir-dagu
// siluet ke kiri), pipi menempel berat di bantal, rambut menyebar di bantal,
// selimut naik sampai bawah dagu/bahu (tidak ada leher kotak), lengan
// menekuk dengan tangan dekat pipi (bukan tongkat lurus di atas selimut).
const drawLie = (who: "darma" | "sari", blink: number) => (p: Pen) => {
  void blink; // mata selalu terpejam saat tidur
  p.ol = 9;
  const skin = who === "darma" ? DAR_SKIN : SAR_SKIN;
  const skinD = who === "darma" ? "#a8744c" : "#b57a4c";
  const hair = who === "darma" ? "#17130f" : "#1d1611";
  const shirt = who === "darma" ? DAR_SHIRT : SAR_TOP;
  const shirtD = who === "darma" ? DAR_SHIRT_D : SAR_TOP_D;
  const blanket = who === "darma" ? "#4a5d75" : "#9c4038";
  const blanketD = who === "darma" ? "#3a4a5e" : "#7e332c";
  // bantal: membulat, ada cekungan bayangan di bawah kepala (kepala berat menempel)
  p.poly([[36, 276], [70, 252], [268, 242], [306, 268], [312, 366], [284, 382], [48, 384], [28, 362]], "#d8cbb2", 8);
  p.ell(188, 340, 118, 30, "#b7a582", 0); // cekungan bantal tertindih kepala
  p.line([[52, 300], [88, 356]], "#b7a582", 5, false); // lipatan bantal
  // rambut menyebar di bantal (belakang kepala, ke kiri-bawah)
  if (who === "sari") {
    p.ell(196, 252, 108, 88, hair, 9);
    p.line([[110, 300], [86, 348]], hair, 16);
    p.line([[150, 326], [138, 366]], hair, 14);
    p.line([[238, 322], [244, 362]], hair, 14);
  } else {
    p.ell(204, 238, 92, 76, hair, 9);
  }
  // bahu baju menyembul dari bawah rahang menuju selimut (menutup leher)
  p.poly([[214, 292], [296, 248], [356, 272], [344, 356], [238, 362]], shirt, 7);
  p.poly([[296, 248], [356, 272], [344, 356], [300, 356]], shirtD, 0);
  // badan di bawah selimut: tepi kiri naik sampai bawah dagu, gundukan bahu,
  // memanjang ke kanan, kaki di ujung; alas selimut y=384 nempel tikar
  p.poly([[252, 348], [282, 272], [372, 232], [760, 248], [918, 290], [932, 378], [262, 384]], blanket, 10);
  p.poly([[252, 348], [282, 272], [372, 232], [560, 240], [560, 384], [262, 384]], blanketD, 0);
  p.line([[440, 244], [448, 380]], blanketD, 7, false);
  p.line([[706, 252], [712, 380]], blanketD, 7, false);
  p.ell(934, 348, 27, 18, skin, 6); // telapak kaki menyembul dari ujung selimut
  // lengan menekuk natural: pangkal dari bahu di tepi selimut, siku turun,
  // tangan terselip dekat pipi/dagu di atas bantal
  p.line([[336, 296], [308, 348], [238, 340]], shirtD, 34);
  p.line([[336, 296], [308, 348], [238, 340]], shirt, 24);
  p.ell(222, 338, 24, 16, skin, 6); // tangan di bawah pipi
  p.line([[206, 330], [196, 340]], skinD, 4, false); // jari
  p.line([[216, 328], [208, 340]], skinD, 4, false);
  // wajah PROFIL menghadap kiri: dahi -> hidung -> bibir -> dagu -> rahang
  p.poly([
    [214, 172], [172, 176], [146, 196], [136, 226], [134, 240],
    [114, 258], [128, 270], [126, 282], [136, 290], [140, 306],
    [162, 322], [202, 326], [234, 312], [252, 278], [254, 228], [240, 192],
  ], skin, 10);
  // rambut menutup ubun-ubun + belakang kepala, poni jatuh ke dahi
  if (who === "sari") {
    p.poly([[132, 238], [140, 192], [182, 164], [238, 176], [264, 222], [258, 292], [238, 322], [232, 252], [216, 208], [176, 194], [148, 216]], hair, 8);
    p.poly([[224, 176], [258, 190], [250, 212], [218, 198]], "#e8c45a", 5); // jepit kuning
  } else {
    p.poly([[136, 226], [148, 186], [196, 166], [244, 184], [260, 228], [248, 262], [236, 214], [204, 192], [164, 196], [146, 216]], hair, 8);
  }
  // telinga di sisi kepala
  p.ell(216, 262, 15, 19, skin, 5);
  p.arc(216, 262, 7, 10, -70, 110, 4, skinD);
  // alis + mata terpejam melengkung (tidur), hidung/bibir dari siluet profil
  p.line([[148, 232], [182, 228]], "#241726", 6, false);
  p.arc(166, 242, 17, 9, 15, 165, 6); // kelopak terpejam
  p.line([[156, 254], [152, 260]], "#241726", 4, false); // bulu mata
  p.line([[168, 256], [166, 262]], "#241726", 4, false);
  p.dot(128, 264, 3.5, skinD); // lubang hidung
  p.line([[130, 290], [148, 292]], "#5a1e28", 5, false); // bibir
  p.ell(158, 282, 16, 10, skinD, 0); // pipi menempel bantal (bayangan lembut)
};


// ---- Pak Wiryo (tetangga petani, linglung): kemeja pudar, celana kombor,
// caping bambu DI TANGAN (referensi petani pematang), kaki berlumpur betis ----
const WIR_SKIN="#b57f56", WIR_SHIRT="#5d6248", WIR_SHIRT_D="#484d38", WIR_PANTS="#33302a", WIR_PANTS_D="#26241f";
const drawWiryo=(mouth:number,blink:number,expr:Expr)=>(p:Pen)=>{
  p.ol=10;
  // kaki: celana kombor lebar, betis lumpur cokelat, sol y=975 napak pematang
  p.poly([[236,596],[300,596],[298,838],[232,838]],WIR_PANTS,9);
  p.poly([[302,596],[366,596],[370,838],[304,838]],WIR_PANTS_D,9);
  p.poly([[234,826],[298,826],[300,950],[236,950]],"#5a4230",8); // lumpur sampai betis
  p.poly([[304,826],[368,826],[368,950],[306,950]],"#4c3828",8);
  p.poly([[228,940],[302,940],[306,975],[224,975]],"#3d2c1e",7);
  p.poly([[300,940],[374,940],[378,975],[296,975]],"#3d2c1e",7);
  p.ell(266,952,24,11,WIR_SKIN,5); p.ell(336,952,24,11,WIR_SKIN,5);
  // lengan kiri lemas, tangan kanan memegang caping di samping badan
  p.line([[250,322],[206,478],[212,606]],WIR_SHIRT_D,37); p.dot(213,616,15,WIR_SKIN);
  p.line([[350,322],[404,478],[428,606]],WIR_SHIRT,37);
  p.poly([[356,682],[548,682],[452,592]],"#c2a66c",8); // caping bambu kerucut di tangan
  p.poly([[356,682],[452,682],[452,592]],"#a8894f",0);
  p.line([[452,592],[392,682]],"#8a6a3e",4,false);
  p.line([[452,592],[452,682]],"#8a6a3e",4,false);
  p.line([[452,592],[512,682]],"#8a6a3e",4,false);
  p.dot(430,614,15,WIR_SKIN); // tangan menggenggam caping
  // torso kemeja pudar menyambung pinggul
  p.poly([[228,282],[372,282],[388,470],[382,648],[218,648],[212,470]],WIR_SHIRT,11);
  p.poly([[300,282],[372,282],[388,470],[382,648],[300,648]],WIR_SHIRT_D,0);
  p.line([[300,300],[300,640]],"#33382a",6,false);
  p.poly([[268,276],[332,276],[320,316],[280,316]],WIR_SHIRT_D,7);
  p.poly([[272,240],[328,240],[328,290],[272,290]],WIR_SKIN,0); // leher pendek lebar
  p.ell(300,166,73,90,WIR_SKIN,11);
  p.ell(300,98,76,48,"#8d8578",9,180,360); // rambut uban tipis
  p.poly([[224,108],[376,108],[376,84],[224,84]],"#8d8578",0);
  face(p,300,168,0.98,mouth,blink,expr,"#8a5c38",true);
};

// ---------------- beringin (trunk + aerial roots + canopy blobs; canopy group sways) ----------------
function makeBeringin(R: THREE.Group, x: number, z: number, s: number) {
  const g = new THREE.Group();
  const bark = lam("lamporBark", () => ({ color: "#3a2c20" }));
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.34 * s, 0.62 * s, 4.4 * s, 10), bark);
  trunk.position.y = 2.2 * s; trunk.castShadow = true; g.add(trunk);
  for (let i = 0; i < 7; i++) { // akar gantung / banir
    const a = (i / 7) * Math.PI * 2 + 0.4;
    const root = new THREE.Mesh(new THREE.CylinderGeometry(0.05 * s, 0.11 * s, 2.6 * s, 6), bark);
    root.position.set(Math.cos(a) * 0.85 * s, 1.15 * s, Math.sin(a) * 0.85 * s);
    root.rotation.z = Math.cos(a) * 0.32; root.rotation.x = -Math.sin(a) * 0.32;
    root.castShadow = true; g.add(root);
  }
  const canopy = new THREE.Group();
  const blobs: [number, number, number, number][] = [
    [0, 5.6, 0, 2.5], [-1.9, 4.9, 0.5, 1.9], [1.8, 5.0, -0.6, 2.0], [0.3, 6.5, 0.8, 1.8],
    [-0.9, 4.7, -1.5, 1.65], [2.0, 4.6, 1.2, 1.55], [-2.4, 5.6, -0.7, 1.45], [1.0, 4.8, 1.9, 1.4],
    [-1.4, 6.1, 1.3, 1.5],
  ];
  for (let i = 0; i < 4; i++) {
    const [bx, by, bz] = blobs[i + 1];
    const from = new THREE.Vector3(0, 3.9 * s, 0), to = new THREE.Vector3(bx * s, by * s, bz * s);
    const len = from.distanceTo(to);
    const br = new THREE.Mesh(new THREE.CylinderGeometry(0.08 * s, 0.16 * s, len, 7), bark);
    br.position.copy(from).add(to).multiplyScalar(0.5);
    br.lookAt(to); br.rotateX(Math.PI / 2); br.castShadow = true; canopy.add(br);
  }
  blobs.forEach(([bx, by, bz, br], i) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(br * s, 18, 14), leafMats[i % leafMats.length]);
    m.position.set(bx * s, by * s, bz * s);
    m.scale.y = 0.8; m.castShadow = true;
    canopy.add(m);
  });
  g.add(canopy);
  g.position.set(x, 0, z);
  R.add(g);
  return canopy;
}

// ---------------- joglo house (hero + dark neighbours) ----------------
type JogloMats = { wall: THREE.Material; gedek: THREE.Material; roof: THREE.Material; wood: THREE.Material; woodD: THREE.Material; stone: THREE.Material; dark: THREE.Material; door: THREE.Material };
function buildJoglo(b: Batch, M: JogloMats, cx: number, cz: number, s: number, hero: boolean) {
  // front wall at cz + 3.5*s facing +z; body x cx±4*s, z cz±3.5*s, wall top 3.15*s
  const X = (v: number) => cx + v * s, Z = (v: number) => cz + v * s, Y = (v: number) => v * s;
  b.add(boxGeo(V(X(-4.15), 0, Z(-3.65)), V(X(4.15), Y(0.5), Z(3.65)), 1.4), M.stone);            // pondasi batu
  b.add(boxGeo(V(X(-4), Y(0.5), Z(-3.5)), V(X(4), Y(3.15), Z(3.5)), 2.2), hero ? M.wall : M.gedek);
  // lower roof (atap bawah joglo): eaves -> raised plateau
  const e = { x: 5.3, z0: -4.9, z1: 4.7, y: 3.15 }, t = { x: 2.3, z0: -2.6, z1: 2.6, y: 5.05 };
  b.add(quad(V(X(-e.x), Y(e.y), Z(e.z1)), V(X(e.x), Y(e.y), Z(e.z1)), V(X(t.x), Y(t.y), Z(t.z1)), V(X(-t.x), Y(t.y), Z(t.z1)), 8, 3), M.roof); // front slope
  b.add(quad(V(X(e.x), Y(e.y), Z(e.z0)), V(X(-e.x), Y(e.y), Z(e.z0)), V(X(-t.x), Y(t.y), Z(t.z0)), V(X(t.x), Y(t.y), Z(t.z0)), 8, 3), M.roof); // back slope
  b.add(quad(V(X(-e.x), Y(e.y), Z(e.z0)), V(X(-e.x), Y(e.y), Z(e.z1)), V(X(-t.x), Y(t.y), Z(t.z1)), V(X(-t.x), Y(t.y), Z(t.z0)), 7, 3), M.roof); // left slope
  b.add(quad(V(X(e.x), Y(e.y), Z(e.z1)), V(X(e.x), Y(e.y), Z(e.z0)), V(X(t.x), Y(t.y), Z(t.z0)), V(X(t.x), Y(t.y), Z(t.z1)), 7, 3), M.roof);   // right slope
  // clerestory band + upper roof to ridge (along z)
  b.add(boxGeo(V(X(-t.x), Y(t.y), Z(t.z0)), V(X(t.x), Y(5.45), Z(t.z1)), 1.6), M.woodD);
  const ue = { x: 3.0, z0: -3.3, z1: 3.3, y: 5.45 }, ry = 6.7, rz0 = -1.8, rz1 = 1.8;
  b.add(quad(V(X(-ue.x), Y(ue.y), Z(ue.z1)), V(X(ue.x), Y(ue.y), Z(ue.z1)), V(X(0), Y(ry), Z(rz1)), V(X(0), Y(ry), Z(rz0)), 5, 2.4), M.roof);
  b.add(quad(V(X(ue.x), Y(ue.y), Z(ue.z0)), V(X(-ue.x), Y(ue.y), Z(ue.z0)), V(X(0), Y(ry), Z(rz0)), V(X(0), Y(ry), Z(rz1)), 5, 2.4), M.roof);
  b.add(tri(V(X(-ue.x), Y(ue.y), Z(ue.z0)), V(X(ue.x), Y(ue.y), Z(ue.z0)), V(X(0), Y(ry), Z(rz0))), M.roof);
  b.add(tri(V(X(ue.x), Y(ue.y), Z(ue.z1)), V(X(-ue.x), Y(ue.y), Z(ue.z1)), V(X(0), Y(ry), Z(rz1))), M.roof);
  b.add(boxGeo(V(X(-0.16), Y(ry - 0.04), Z(rz0)), V(X(0.16), Y(ry + 0.14), Z(rz1))), M.roof); // bubungan
  if (!hero) return;
  // ---- teritisan (front porch): sloped genting on wooden posts ----
  b.add(quad(V(X(-4.7), Y(2.52), Z(5.55)), V(X(4.7), Y(2.52), Z(5.55)), V(X(4.7), Y(3.02), Z(3.45)), V(X(-4.7), Y(3.02), Z(3.45)), 8, 2), M.roof);
  b.add(boxGeo(V(X(-4.7), Y(2.38), Z(5.42)), V(X(4.7), Y(2.54), Z(5.58))), M.woodD); // front beam
  for (const px of [-4.35, -1.5, 1.5, 4.35]) b.add(boxGeo(V(X(px - 0.09), 0, Z(5.32)), V(X(px + 0.09), Y(2.42), Z(5.5))), M.wood);
  b.add(boxGeo(V(X(-4.5), 0, Z(3.55)), V(X(4.5), Y(0.16), Z(5.6)), 1.6), M.stone);   // porch floor slab
  // front door (centre) + shuttered windows, all dark — desa tidak menyalakan lampu
  b.add(boxGeo(V(X(-0.62), Y(0.16), Z(3.5)), V(X(0.62), Y(2.32), Z(3.62))), M.woodD); // door frame
  b.add(boxGeo(V(X(-0.5), Y(0.18), Z(3.56)), V(X(0.5), Y(2.2), Z(3.66)), 0), M.door);
  for (const wx of [-2.7, 2.7]) {
    b.add(boxGeo(V(X(wx - 0.62), Y(1.15), Z(3.5)), V(X(wx + 0.62), Y(2.45), Z(3.6))), M.woodD);
    b.add(boxGeo(V(X(wx - 0.5), Y(1.27), Z(3.56)), V(X(wx + 0.5), Y(2.33), Z(3.64)), 1.1), M.gedek); // shutter gedek tertutup
    b.add(boxGeo(V(X(wx - 0.05), Y(1.27), Z(3.6)), V(X(wx + 0.05), Y(2.33), Z(3.68))), M.woodD);
  }
  // side windows (dark) so circling shots never see a blank wall
  for (const sx of [-4, 4]) for (const wz of [-1.6, 1.4]) {
    const x0 = sx < 0 ? X(sx - 0.1) : X(sx), x1 = sx < 0 ? X(sx) : X(sx + 0.1);
    b.add(boxGeo(V(x0, Y(1.25), Z(wz - 0.55)), V(x1, Y(2.35), Z(wz + 0.55))), M.dark);
  }
}

// ---------------- the world ----------------
export class World {
  root = new THREE.Group();
  private pool = new Pool();
  private darma: Actor; private warsi: Actor; private sari: Actor; private wiryo: Actor;
  private darmaLie: Actor; private sariLie: Actor;
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight; private fill: THREE.DirectionalLight;
  private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog("#131f38", 18, 170);
  private moon: THREE.Sprite; private moonHalo: THREE.Sprite;
  private clouds: THREE.Mesh[] = [];
  private sunCache = new Map<number, THREE.Vector3>();
  private keranda = new THREE.Group();
  private kerandaShadow: THREE.Mesh;
  private kentonganPivot = new THREE.Group();
  private canopy: THREE.Group;
  private doorPivot = new THREE.Group();
  private gapGlowMat: THREE.MeshBasicMaterial;
  private footMat: THREE.MeshBasicMaterial;
  private gapFeetMat: THREE.MeshBasicMaterial;
  private kerandaCloth: THREE.MeshLambertMaterial;
  private slitMat: THREE.MeshBasicMaterial;
  private blanketProp = new THREE.Group();   // selimut+bantal+jepit kuning Sari (s14/s15)
  private dipanShadow: THREE.Mesh;           // bayangan berat di atas dipan kosong (s10/s13)
  private ropeStub: THREE.Mesh;              // sisa tali kentongan di balok (s07 sesudah putus)
  private leaves: THREE.Points;
  private leafBase: Float32Array;

  constructor(_kit: Kit) {
    const R = this.root;
    // ---- sky + moon + lights (engine, unchanged pattern) ----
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

    // ---- materials ----
    const M = {
      grass: lam("lamporGrass", () => ({ map: grassHD(), color: "#4e6044" })),
      road: lam("lamporRoadM", () => ({ map: rep(dirtRoadTex(), 1, 7) })),
      yard: lam("lamporYard", () => ({ map: rep(dirtRoadTex(), 3, 2), color: "#b9a58c" })),
      sawah: lam("lamporSawahM", () => ({ map: rep(sawahTex(), 6, 6), color: "#9db08c" })),
      sawah2: lam("lamporSawah2", () => ({ map: rep(sawahTex(), 6, 6), color: "#b4c29c" })),
      water: lam("lamporWater", () => ({ color: "#46597a" })),
      bund: lam("lamporBund", () => ({ color: "#4c3d28" })),
      bamboo: lam("lamporBamboo", () => ({ color: "#9a8a58" })),
      bambooD: lam("lamporBambooD", () => ({ color: "#77683f" })),
      wood: lam("lamporWood", () => ({ map: rep(planksHD(), 1, 1), color: "#a8886a" })),
      woodD: lam("lamporWoodD", () => ({ color: "#3c2a18" })),
      stone: lam("lamporStone", () => ({ color: "#7d7668" })),
      dark: lam("lamporDark", () => ({ color: "#0e1016" })),
      mountain: lam("lamporMerapi", () => ({ color: "#3d4f6e" })),
      mountain2: lam("lamporHill", () => ({ color: "#33455f" })),
    };
    const JM: JogloMats = {
      wall: lam("lamporWall", () => ({ map: rep(plasterWarmTex(), 2, 1) })),
      gedek: lam("lamporGedekM", () => ({ map: rep(gedekTex(), 3, 2) })),
      roof: lam("lamporGenting", () => ({ map: roofHD("#5d4234"), side: THREE.DoubleSide })),
      wood: M.wood, woodD: M.woodD, stone: M.stone, dark: M.dark,
      door: lam("lamporDoorM", () => ({ map: doorTex() })),
    };

    const b = new Batch();
    // ---- ground, jalan tanah, halaman, sawah ----
    b.add(quadUp(-80, 80, -70, 40, 40, 28, -0.04), M.grass);
    b.add(quadUp(-1.6, 1.6, -7.0, 30, 1, 1, 0.0), M.road);                       // jalan tanah ke gerbang
    b.add(quadUp(-14, 14, -5.6, -4.0, 6, 1, -0.01), M.road);                     // jalan melintang depan rumah
    b.add(quadUp(-6.6, 6.6, -10.6, -6.6, 1, 1, 0.012), M.yard);                  // halaman tanah
    // sawah berundak kanan + kiri (foreground, zona caption aman: hanya tekstur)
    const terrace = (x0: number, x1: number, z0: number, z1: number, y: number, m: THREE.Material) => {
      b.add(quadUp(x0, x1, z0, z1, 1, 1, y), m);
      b.add(boxGeo(V(x0, y - 0.22, z0), V(x1, y, z0 + 0.28)), M.bund);            // pematang
    };
    terrace(4.6, 36, -3.8, 3.5, 0.10, M.sawah);
    terrace(4.6, 36, 3.5, 11, 0.28, M.sawah2);
    terrace(4.6, 36, 11, 20, 0.46, M.sawah);
    terrace(-36, -4.6, -3.8, 3.5, 0.10, M.sawah2);
    terrace(-36, -4.6, 3.5, 11, 0.28, M.sawah);
    terrace(-36, -4.6, 11, 20, 0.46, M.sawah2);
    b.add(quadUp(5.2, 20, 4.4, 6.2, 1, 1, 0.30), M.water);                       // petak air memantulkan langit
    b.add(quadUp(-18, -5.4, 5.0, 6.8, 1, 1, 0.30), M.water);

    // ---- Merapi + perbukitan latar ----
    const merapi = new THREE.Mesh(new THREE.CylinderGeometry(6, 54, 37, 9, 1), M.mountain);
    merapi.position.set(-8, 18.5, -148); merapi.rotation.y = 0.35; R.add(merapi);
    const crater = new THREE.Mesh(new THREE.CylinderGeometry(7.6, 7.0, 2.2, 9, 1), M.mountain2);
    crater.position.set(-8, 37.4, -148); crater.rotation.y = 0.35; R.add(crater);
    const smoke = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: new THREE.Color(0.55, 0.58, 0.68), transparent: true, opacity: 0.14, depthWrite: false, fog: false }));
    smoke.position.set(-5, 44, -148); smoke.scale.set(20, 8, 1); smoke.layers.set(NOINK); R.add(smoke);
    for (const [hx, hz, hr, hh] of [[-56, -96, 42, 13], [50, -100, 46, 12], [10, -88, 36, 8]] as const) {
      const hill = new THREE.Mesh(new THREE.CylinderGeometry(hr * 0.25, hr, hh, 8, 1), M.mountain2);
      hill.position.set(hx, hh / 2, hz); R.add(hill);
    }

    // ---- rumah joglo utama + tetangga gelap ----
    buildJoglo(b, JM, 0, -14, 1, true);          // front wall z=-10.5, teritisan to z=-8.45
    buildJoglo(b, JM, -14.5, -20, 0.82, false);  // tetangga kiri (gelap)
    buildJoglo(b, JM, 15.5, -23, 0.9, false);    // tetangga kanan (gelap)
    buildJoglo(b, JM, -24, -34, 0.95, false);
    buildJoglo(b, JM, 26, -36, 1.0, false);

    // ---- pagar bambu halaman (bukaan lebar di tengah: sightline ke teritisan bersih) ----
    const fenceRun = (x0: number, x1: number, z: number) => {
      for (let x = x0; x <= x1; x += 0.30) b.add(boxGeo(V(x - 0.035, 0, z - 0.035), V(x + 0.035, 0.92, z + 0.035)), (Math.round(x * 10) % 2 ? M.bamboo : M.bambooD));
      b.add(boxGeo(V(x0 - 0.06, 0.78, z - 0.05), V(x1 + 0.06, 0.86, z + 0.05)), M.bambooD);
      b.add(boxGeo(V(x0 - 0.06, 0.34, z - 0.05), V(x1 + 0.06, 0.42, z + 0.05)), M.bambooD);
    };
    fenceRun(-6.6, -2.5, -6.7);
    fenceRun(2.5, 5.0, -6.7);

    // ---- pos ronda (x 5.9..7.9, z -8.3..-6.5) + kentongan tergantung ----
    const px0 = POS[0] - 1.0, px1 = POS[0] + 1.0, pz0 = POS[2] - 0.9, pz1 = POS[2] + 0.9;
    b.add(boxGeo(V(px0 - 0.15, 0, pz0 - 0.15), V(px1 + 0.15, 0.42, pz1 + 0.15), 1.2), M.wood);       // panggung
    for (const [cx2, cz2] of [[px0, pz0], [px1, pz0], [px0, pz1], [px1, pz1]] as const)
      b.add(boxGeo(V(cx2 - 0.08, 0.42, cz2 - 0.08), V(cx2 + 0.08, 2.5, cz2 + 0.08)), M.woodD);       // tiang
    b.add(boxGeo(V(px0 - 0.1, 2.42, pz1 - 0.08), V(px1 + 0.1, 2.58, pz1 + 0.08)), M.woodD);          // balok depan
    b.add(boxGeo(V(px0 - 0.1, 2.42, pz0 - 0.08), V(px1 + 0.1, 2.58, pz0 + 0.08)), M.woodD);
    b.add(boxGeo(V(px0 - 0.3, 0.42, pz0 + 0.12), V(px1 - 0.3, 1.04, pz0 + 0.52), 1.0), M.wood);       // bangku dalam (badan solid)
    // atap limas pos ronda
    const ry2 = 3.55, ey2 = 2.58;
    b.add(quad(V(px0 - 0.45, ey2, pz1 + 0.45), V(px1 + 0.45, ey2, pz1 + 0.45), V(POS[0], ry2, POS[2]), V(POS[0], ry2, POS[2]), 3, 1.6), JM.roof);
    b.add(quad(V(px1 + 0.45, ey2, pz0 - 0.45), V(px0 - 0.45, ey2, pz0 - 0.45), V(POS[0], ry2, POS[2]), V(POS[0], ry2, POS[2]), 3, 1.6), JM.roof);
    b.add(tri(V(px0 - 0.45, ey2, pz0 - 0.45), V(px0 - 0.45, ey2, pz1 + 0.45), V(POS[0], ry2, POS[2])), JM.roof);
    b.add(tri(V(px1 + 0.45, ey2, pz1 + 0.45), V(px1 + 0.45, ey2, pz0 - 0.45), V(POS[0], ry2, POS[2])), JM.roof);
    const finial = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), M.woodD);
    finial.position.set(POS[0], ry2 + 0.08, POS[2]); R.add(finial);

    // ---- interior ruang tengah (offset +60) ----
    const ox = IN.ox, wz = IN.wallZ;
    b.add(quadUp(ox - 7, ox + 7, wz, 8, 7, 6, 0.0), lam("lamporFloor", () => ({ map: rep(planksHD(), 2, 2), color: "#c09a72" })));
    const wallM = lam("lamporInWall", () => ({ map: rep(gedekTex(), 4, 2), color: "#ecd9b4" }));
    // back wall with door opening (door x ox-1.9..ox-0.9, y 0..2.15)
    b.add(boxGeo(V(ox - 7, 0, wz - 0.18), V(ox - 1.9, 3.4, wz), 1), wallM);
    b.add(boxGeo(V(ox - 0.9, 0, wz - 0.18), V(ox + 7, 3.4, wz), 1), wallM);
    b.add(boxGeo(V(ox - 1.9, 2.15, wz - 0.18), V(ox - 0.9, 3.4, wz)), wallM);
    b.add(boxGeo(V(ox - 7, 0, wz), V(ox - 6.82, 3.4, 8), 1), wallM);   // side walls (out of frame)
    b.add(boxGeo(V(ox + 6.82, 0, wz), V(ox + 7, 3.4, 8), 1), wallM);
    b.add(boxGeo(V(ox - 7, 3.4, wz), V(ox + 7, 3.55, 8), 0, true), M.woodD); // ceiling (bottom face!)
    for (const bx of [ox - 3.4, ox, ox + 3.4]) b.add(boxGeo(V(bx - 0.11, 3.12, wz), V(bx + 0.11, 3.4, 6)), M.woodD); // balok
    for (const sx2 of [ox - 2.9, ox + 4.7]) b.add(boxGeo(V(sx2 - 0.1, 0, -2.5), V(sx2 + 0.1, 3.12, -2.3)), M.wood); // saka guru
    // shuttered windows on back wall (moon slats glow at night)
    for (const wx of [ox - 3.9, ox + 2.9]) {
      b.add(boxGeo(V(wx - 0.55, 1.25, wz - 0.02), V(wx + 0.55, 2.3, wz + 0.08)), M.woodD);
      b.add(boxGeo(V(wx - 0.44, 1.36, wz + 0.04), V(wx + 0.44, 2.19, wz + 0.1), 1.0), lam("lamporShutter", () => ({ map: rep(gedekTex(), 1, 2), color: "#6e5638" })));
    }
    b.add(boxGeo(V(ox - 2.6, 0, wz - 0.85), V(ox - 0.2, 2.4, wz - 0.7)), M.dark); // gelap di balik pintu
    // tikar di lantai
    const tikar = new THREE.Mesh(new THREE.PlaneGeometry(3.9, 2.3), lam("lamporTikarM", () => ({ map: tikarTex(), color: "#e0b57e" })));
    tikar.rotation.x = -Math.PI / 2; tikar.position.set(IN.tikar[0], 0.015, IN.tikar[2]);
    tikar.receiveShadow = true; R.add(tikar);
    // dipan kosong (kanan, menempel dinding belakang-kanan)
    const dx = IN.dipan[0], dz = IN.dipan[2];
    b.add(boxGeo(V(dx - 0.55, 0.42, dz - 1.1), V(dx + 0.55, 0.52, dz + 1.1), 1.0), M.wood);
    for (const [lx, lz] of [[-0.45, -1.0], [0.45, -1.0], [-0.45, 1.0], [0.45, 1.0]] as const)
      b.add(boxGeo(V(dx + lx - 0.06, 0, dz + lz - 0.06), V(dx + lx + 0.06, 0.42, dz + lz + 0.06)), M.woodD);
    b.add(boxGeo(V(dx - 0.5, 0.52, dz - 1.05), V(dx + 0.5, 0.62, dz + 1.05), 1.4), lam("lamporKasur", () => ({ map: clothTex(), color: "#a89880" }))); // kasur tipis kosong
    b.add(boxGeo(V(dx - 0.38, 0.62, dz - 1.0), V(dx + 0.38, 0.76, dz - 0.55)), lam("lamporBantal", () => ({ map: clothTex(), color: "#d8cbb2" }))); // bantal, tak ada yang tidur
    b.add(boxGeo(V(dx - 0.55, 0.52, dz - 1.16), V(dx + 0.55, 1.05, dz - 1.06)), M.wood); // sandaran kepala
    // kendi + gelas di sudut (properti kecil, jauh dari aktor)
    const kendi = new THREE.Mesh(new THREE.SphereGeometry(0.19, 12, 10), lam("lamporKendi", () => ({ color: "#6e4530" })));
    kendi.scale.y = 1.15; kendi.position.set(ox - 3.1, 0.2, -3.9); kendi.castShadow = true; R.add(kendi);
    const kendiNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 0.16, 10), kendi.material);
    kendiNeck.position.set(ox - 3.1, 0.46, -3.9); R.add(kendiNeck);

    b.build(R);

    // moonlight slats through shutters (additive, night only)
    this.slitMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.55, 0.65, 0.95), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
    for (const wx of [ox - 3.9, ox + 2.9]) for (let i = 0; i < 4; i++) {
      const slit = new THREE.Mesh(new THREE.PlaneGeometry(0.82, 0.035), this.slitMat);
      slit.position.set(wx, 1.5 + i * 0.2, wz + 0.115); slit.layers.set(NOINK); R.add(slit);
    }

    // ---- beringin besar kiri + pohon latar ----
    this.canopy = makeBeringin(R, -5.6, -6.8, 0.8);
    makeBeringin(R, -19, -14, 0.85);
    makeBeringin(R, 25, -22, 0.9);
    makeBeringin(R, 11, -30, 1.1);

    // bola kayu mainan Sari di halaman (terpisah dari kakinya)
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.135, 14, 12), lam("lamporBall", () => ({ color: "#9c4038" })));
    ball.position.set(2.18, 0.135, -5.55); ball.castShadow = true; R.add(ball);
    const ballStripe = new THREE.Mesh(new THREE.TorusGeometry(0.135, 0.018, 8, 24), lam("lamporBallStripe", () => ({ color: "#e8dcc2" })));
    ballStripe.position.copy(ball.position); ballStripe.rotation.x = Math.PI / 2.4; R.add(ballStripe);

    // ---- kentongan tergantung di balok depan pos ronda (pivot = titik gantung) ----
    this.kentonganPivot.position.set(5.85, 2.5, -6.55);
    const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.34, 6), M.bambooD);
    rope.position.y = -0.17; this.kentonganPivot.add(rope);
    const kBody = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.19, 0.88, 12), lam("lamporKentongan", () => ({ map: rep(planksHD(), 1, 1), color: "#9a7648" })));
    kBody.position.y = -0.78; kBody.castShadow = true; this.kentonganPivot.add(kBody);
    const kSlit = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.52, 0.03), M.dark);
    kSlit.position.set(0, -0.8, 0.175); this.kentonganPivot.add(kSlit);
    const kTop = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), M.woodD);
    kTop.position.y = -0.32; this.kentonganPivot.add(kTop);
    R.add(this.kentonganPivot);

    // ---- pintu kayu interior (pivot engsel kiri) + celah bawah bercahaya ----
    this.doorPivot.position.set(IN.doorX - 0.5, 0, wz + 0.03);
    const panel = new THREE.Mesh(new THREE.BoxGeometry(1.0, 2.06, 0.07), JM.door);
    panel.position.set(0.5, 1.12, 0); panel.castShadow = true; this.doorPivot.add(panel);
    const knobM = lam("lamporKnob", () => ({ color: "#3a3a40" }));
    const rose = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.03, 14), knobM);
    rose.rotation.x = Math.PI / 2; rose.position.set(0.86, 1.05, 0.06); this.doorPivot.add(rose);
    const lever = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.24, 8), knobM);
    lever.rotation.z = Math.PI / 2 - 0.12; lever.position.set(0.75, 1.065, 0.1); this.doorPivot.add(lever);
    const leverTip = new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 8), knobM);
    leverTip.position.set(0.635, 1.08, 0.1); this.doorPivot.add(leverTip);
    R.add(this.doorPivot);
    // cahaya celah bawah pintu v2: rembesan bulan redup saja (bukan strip
    // putih menyala) + siluet dua kaki melayang + kilau lantai sangat tipis.
    this.gapGlowMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.42, 0.52, 0.74), transparent: true, opacity: 0, depthWrite: false });
    const gap = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.1), this.gapGlowMat);
    gap.position.set(IN.doorX, 0.05, wz - 0.05); gap.layers.set(NOINK); R.add(gap);
    this.footMat = new THREE.MeshBasicMaterial({ map: footShadowTex(), transparent: true, opacity: 0, depthWrite: false });
    this.footMat.color.setRGB(0.85, 0.95, 1.15);
    this.gapFeetMat = new THREE.MeshBasicMaterial({ map: gapFeetTex(), transparent: true, opacity: 0, depthWrite: false });
    const gapFeet = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.16), this.gapFeetMat);
    gapFeet.position.set(IN.doorX, 0.08, wz + 0.075); gapFeet.renderOrder = 3; gapFeet.layers.set(NOINK); R.add(gapFeet);
    const feet = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.35), this.footMat);
    feet.rotation.x = -Math.PI / 2; // tekstur: atas (celah) di sisi pintu (-z), bayangan kaki memanjang ke dalam
    feet.position.set(IN.doorX, 0.02, wz + 0.68); feet.renderOrder = 2; feet.layers.set(NOINK); R.add(feet);

    // ---- keranda terbang v2: model ulang dari referensi keranda mayit asli
    // (spill/ref-keranda/): rangka memanjang, kain penutup hijau tua menjuntai
    // lis+rumbai emas, atap kain melengkung mengikuti bentuk jenazah, tiang
    // sudut berfinial bola, ornamen kepala, dua tiang pikul panjang menjulur
    // depan-belakang. TANPA atap tandu (v1 terbaca kulkas/lemari melayang).
    const K = this.keranda;
    const kWood = lam("lamporKerandaWood", () => ({ color: "#3d2c1c" }));
    const kMetal = lam("lamporKerandaMetal", () => ({ color: "#6a7078" }));
    const kCloth = lam("lamporKerandaCloth", () => ({ map: kerandaClothTex(), color: "#183324" }));
    this.kerandaCloth = kCloth as unknown as THREE.MeshLambertMaterial;
    const kGold = lam("lamporKerandaGold", () => ({ color: "#8f6f2e" }));
    const addK = (geo: THREE.BufferGeometry, mat: THREE.Material, x: number, y: number, z: number, rz = 0) => {
      const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.z = rz; m.castShadow = true; K.add(m); return m;
    };
    // dua tiang pikul panjang di sisi rangka, menjulur jauh depan-belakang
    for (const sz of [-0.54, 0.54]) {
      const pole = addK(new THREE.CylinderGeometry(0.045, 0.045, 4.7, 10), kWood, 0, 0.34, sz);
      pole.rotation.z = Math.PI / 2;
    }
    for (const sx of [-1.05, 0, 1.05]) addK(new THREE.BoxGeometry(0.09, 0.07, 1.16), kWood, sx, 0.4, 0); // palang rangka
    addK(new THREE.BoxGeometry(2.72, 0.1, 1.08), kWood, 0, 0.47, 0);              // alas rangka
    for (const sz of [-0.55, 0.55]) addK(new THREE.BoxGeometry(2.72, 0.07, 0.05), kMetal, 0, 0.55, sz); // lis rangka
    // kaki + tiang sudut berfinial (referensi: tiang logam naik di 4 sudut)
    for (const sx of [-1.3, 1.3]) for (const sz of [-0.5, 0.5]) {
      addK(new THREE.CylinderGeometry(0.04, 0.04, 1.06, 10), kMetal, sx, 0.53, sz);
      addK(new THREE.SphereGeometry(0.065, 12, 10), kMetal, sx, 1.1, sz);
      addK(new THREE.CylinderGeometry(0.055, 0.055, 0.07, 10), kMetal, sx, 0.035, sz); // tapak kaki
    }
    // badan kain hijau menjuntai menutupi rangka sampai lis bawah
    addK(new THREE.BoxGeometry(2.56, 0.58, 1.0), kCloth, 0, 0.81, 0);
    // atap kain melengkung mengikuti jenazah (setengah silinder memanjang)
    const lid = addK(new THREE.CylinderGeometry(0.5, 0.5, 2.56, 24, 1), kCloth, 0, 1.08, 0);
    lid.rotation.z = Math.PI / 2; lid.scale.set(0.68, 1, 1);
    // ujung kain landai turun di kepala+kaki (referensi penutup keranda)
    for (const sx of [-1.34, 1.34]) {
      const slope = addK(new THREE.BoxGeometry(0.42, 0.62, 0.98), kCloth, sx, 0.98, 0);
      slope.rotation.z = sx < 0 ? 0.62 : -0.62;
    }
    // ujung kepala sedikit lebih tinggi + ornamen logam melengkung (referensi)
    const headOrn = addK(new THREE.TorusGeometry(0.3, 0.028, 8, 24, Math.PI), kMetal, -1.38, 1.02, 0);
    headOrn.rotation.y = Math.PI / 2;
    addK(new THREE.SphereGeometry(0.07, 12, 10), kGold, -1.38, 1.36, 0);
    addK(new THREE.CylinderGeometry(0.025, 0.025, 0.34, 8), kMetal, -1.38, 1.18, 0);
    // lis emas bawah kain, keliling
    for (const sz of [-0.51, 0.51]) addK(new THREE.BoxGeometry(2.58, 0.045, 0.03), kGold, 0, 0.53, sz);
    for (const sx of [-1.29, 1.29]) addK(new THREE.BoxGeometry(0.03, 0.045, 1.02), kGold, sx, 0.53, 0);
    K.visible = false;
    R.add(K);
    this.kerandaShadow = new THREE.Mesh(new THREE.CircleGeometry(1.35, 24),
      new THREE.MeshBasicMaterial({ map: poolTex(), color: "#05070d", transparent: true, opacity: 0, depthWrite: false }));
    this.kerandaShadow.rotation.x = -Math.PI / 2;
    this.kerandaShadow.scale.set(1.5, 0.75, 1);
    this.kerandaShadow.renderOrder = 1;
    this.kerandaShadow.layers.set(NOINK);
    R.add(this.kerandaShadow);

    // ---- daun beterbangan (angin selatan) ----
    {
      const n = 46;
      this.leafBase = new Float32Array(n * 3);
      let s2 = 777; const rnd2 = () => (s2 = (s2 * 16807) % 2147483647) / 2147483647;
      for (let i = 0; i < n; i++) {
        this.leafBase[i * 3] = -9 + rnd2() * 18;
        this.leafBase[i * 3 + 1] = 0.3 + rnd2() * 3.4;
        this.leafBase[i * 3 + 2] = -11 + rnd2() * 13;
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(this.leafBase), 3));
      this.leaves = new THREE.Points(g, new THREE.PointsMaterial({ color: "#7d8c4e", size: 0.045, sizeAttenuation: true, transparent: true, opacity: 0 }));
      this.leaves.frustumCulled = false; this.leaves.layers.set(NOINK);
      R.add(this.leaves);
    }

    // ---- properti revisi detail ----
    { // selimut merah teronggok + bantal + jepit kuning tertinggal (N8)
      const blMat = lam("lamporSelimut", () => ({ map: clothTex(), color: "#8e2f2a" }));
      const bl = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.16, 0.72), blMat);
      bl.position.set(61.2, 0.10, -0.55); bl.rotation.y = -0.12; bl.castShadow = true;
      const lump = new THREE.Mesh(new THREE.SphereGeometry(0.42, 16, 10), blMat);
      lump.scale.set(1.25, 0.38, 0.8); lump.position.set(61.05, 0.17, -0.55); lump.castShadow = true;
      const fold = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.05, 0.14),
        lam("lamporSelimutLipat", () => ({ map: clothTex(), color: "#6e2420" })));
      fold.position.set(61.2, 0.20, -0.38); fold.rotation.y = -0.12;
      const pil = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.16, 0.42),
        lam("lamporBantalSari", () => ({ map: clothTex(), color: "#e2d4ba" })));
      pil.position.set(60.5, 0.10, -0.95); pil.rotation.y = 0.25; pil.castShadow = true;
      const clip = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.045, 0.09),
        new THREE.MeshBasicMaterial({ color: "#ffd84a" }));
      clip.position.set(60.5, 0.205, -0.95); clip.rotation.y = 0.5;
      this.blanketProp.add(bl, lump, fold, pil, clip); this.blanketProp.visible = false; R.add(this.blanketProp);
    }
    this.dipanShadow = new THREE.Mesh(new THREE.CircleGeometry(0.62, 24),
      new THREE.MeshBasicMaterial({ map: poolTex(), color: "#04060c", transparent: true, opacity: 0, depthWrite: false }));
    this.dipanShadow.rotation.x = -Math.PI / 2;
    this.dipanShadow.position.set(IN.dipan[0], 0.635, IN.dipan[2] + 0.25);
    this.dipanShadow.scale.set(0.85, 1.5, 1); this.dipanShadow.renderOrder = 2;
    this.dipanShadow.layers.set(NOINK); R.add(this.dipanShadow);
    this.ropeStub = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.011, 0.32, 6),
      new THREE.MeshBasicMaterial({ color: "#8a7350" }));
    this.ropeStub.position.set(5.82, 2.34, -6.45); this.ropeStub.rotation.z = 0.28;
    this.ropeStub.visible = false; R.add(this.ropeStub);

    // ---- actors ----
    const standGeo = new THREE.PlaneGeometry(1.13, 1.88);
    standGeo.translate(0, 0.94, 0);
    this.darma = new Actor(R, standGeo);
    this.warsi = new Actor(R, standGeo);
    this.sari = new Actor(R, standGeo);
    this.wiryo = new Actor(R, standGeo);
    const lieGeo = new THREE.PlaneGeometry(1.95, 0.78);
    lieGeo.translate(0, 0.39, 0);
    this.darmaLie = new Actor(R, lieGeo);
    this.sariLie = new Actor(R, lieGeo);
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
    // Lampor override: golden sun sits behind-left of camera (senja menerangi wajah,
    // bukan backlight biru); night moon stays camera-relative as in the engine preset.
    const azDeg = s.light === "golden" ? 138 : L.az, elDeg = s.light === "golden" ? 19 : L.el;
    const az = THREE.MathUtils.degToRad(azDeg), el = THREE.MathUtils.degToRad(elDeg);
    const hx = fx * Math.cos(az) - fz * Math.sin(az), hz = fz * Math.cos(az) + fx * Math.sin(az);
    v = new THREE.Vector3(hx * Math.cos(el), Math.sin(el), hz * Math.cos(el)).normalize();
    this.sunCache.set(id, v);
    return v;
  }

  update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const s = SHOTS[id - 1], L = LIGHTS[s.light], K = LOOK[s.light];
    const kind = s.kind;
    const ur = clamp01((f - s.a) / Math.max(1, s.b - s.a));
    const c = camAt(id, f);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = 0.2; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const focus = V(...c.look), dist = cam.position.distanceTo(focus);
    cam.layers.enable(NOINK);
    // ---- light rig (engine) ----
    const sunDir = this.shotSun(id, s, L);
    this.hemi.color.set(L.sky); this.hemi.groundColor.set(L.ground); this.hemi.intensity = L.hemiI * (s.light === "night" ? 1.6 : 1.15);
    this.sun.color.set(L.sunCol); this.sun.intensity = L.sunI;
    const Rr = Math.max(24, THREE.MathUtils.clamp(dist * 1.15 + 7, 12, 95));
    this.sun.position.copy(focus).addScaledVector(sunDir, 220); this.sun.target.position.copy(focus);
    const sc = this.sun.shadow.camera;
    sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = 20; sc.far = 480; sc.updateProjectionMatrix();
    this.sun.shadow.bias = L.bias; this.sun.shadow.normalBias = L.normalBias * (Rr / 12);
    this.fill.intensity = 0;
    // Lampor tone overrides (lights.ts untouched): golden = senja hangat; night =
    // bulan cukup terang untuk membaca genting/pintu/tikar tanpa lampu desa.
    if (s.light === "golden") {
      TONE.uLitCol.value.set(1.52, 0.94, 0.58); TONE.uShadeCol.value.set(0.36, 0.27, 0.36); TONE.uShadeLift.value.set(0.08, 0.055, 0.085);
      CHAR.uCharTint.value.set(1.06, 0.89, 0.73);
    } else if (s.light === "night") {
      TONE.uLitCol.value.set(0.9, 0.97, 1.2); TONE.uShadeCol.value.set(0.18, 0.21, 0.37); TONE.uShadeLift.value.set(0.06, 0.07, 0.135);
      CHAR.uCharTint.value.set(0.96, 1.01, 1.13);
    } else {
      TONE.uLitCol.value.set(...L.lit); TONE.uShadeCol.value.set(...L.shade); TONE.uShadeLift.value.set(...L.lift);
      CHAR.uCharTint.value.set(...L.charTint);
    }
    TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term; TONE.uBounce.value.set(...K.bounce); TONE.uSat.value = K.sat;
    CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad;
    CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint);
    // ---- sky, fog, moon, clouds ----
    const su = this.skyMat.uniforms;
    K.sky.c.forEach((h, i) => untone(h, su["c" + i].value));
    const e = K.sky.e.map((deg) => THREE.MathUtils.degToRad(deg));
    su.e.value.set(e[1], e[2], e[3], e[4]);
    const skyDome = this.root.getObjectByName("skyDome");
    if (skyDome) skyDome.position.copy(cam.position);
    const stars = this.root.getObjectByName("stars");
    if (stars) { stars.position.copy(cam.position); (stars as THREE.Points).visible = s.light === "night"; }
    untone(L.fog, this.fog.color); this.fog.near = L.fogNear; this.fog.far = L.fogFar;
    scene.fog = this.fog; scene.background = null;
    this.moon.position.copy(cam.position).addScaledVector(sunDir, 900);
    this.moon.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(1.15)));
    this.moonHalo.position.copy(this.moon.position);
    this.moonHalo.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(7)));
    const moonK = s.light === "night" ? 1 : 0.55;
    (this.moon.material as THREE.SpriteMaterial).opacity = moonK;
    (this.moonHalo.material as THREE.SpriteMaterial).opacity = 0.22 * moonK;
    for (const m of this.clouds) m.lookAt(cam.position.x, m.position.y, cam.position.z);
    this.slitMat.opacity = s.light === "night" ? 0.16 : 0;

    // ---- LAYOUT.glows = cahaya celah pintu (amp), LAYOUT.laugh = segmen ketukan ----
    let glowAmp = 0;
    const glowList: { start: number; end: number; amp?: number }[] =
      (LAYOUT as unknown as { glows?: { start: number; end: number; amp?: number }[] }).glows ?? [];
    for (const g of glowList) {
      const gs = Math.round(g.start * FPS), ge = Math.round(g.end * FPS);
      if (f >= gs && f < ge + 30) {
        const v = smooth((f - gs) / 18) * (f > ge ? Math.max(0, 1 - (f - ge) / 30) : 1) * (g.amp ?? 1);
        if (v > glowAmp) glowAmp = v;
      }
    }

    // ---- wind: beringin sway + daun beterbangan ----
    const wind = kind === "s01_senja_kentongan" ? 1 : kind === "s06_riuh_mendekat" || kind === "s02_warsi_perintah" ? 0.55 : 0.16;
    this.canopy.rotation.z = Math.sin(f * 0.045) * 0.012 * (0.4 + wind);
    this.canopy.rotation.x = Math.sin(f * 0.037 + 1.3) * 0.008 * (0.4 + wind);
    {
      const pos = this.leaves.geometry.attributes.position as THREE.BufferAttribute;
      const t = f / FPS;
      for (let i = 0; i < pos.count; i++) {
        const bx = this.leafBase[i * 3], by = this.leafBase[i * 3 + 1], bz = this.leafBase[i * 3 + 2];
        const drift = ((t * (0.7 + wind * 1.6) + i * 0.37) % 6) / 6;
        pos.setXYZ(i,
          bx + Math.sin(t * 1.7 + i * 2.1) * 0.35 * wind + drift * 3.2 * wind,
          by + Math.sin(t * 2.3 + i * 1.7) * 0.22 * wind,
          bz + drift * 2.0 * wind);
      }
      pos.needsUpdate = true;
      (this.leaves.material as THREE.PointsMaterial).opacity = kind === "s01_senja_kentongan" ? 0.9 : wind > 0.4 ? 0.45 : 0;
    }

    // ================= staging =================
    const blink = (off: number) => ((f + off) % 97 < 3 ? 1 : 0);
    type Place = { x: number; y: number; z: number; scale: number; key: string; draw: (p: Pen) => void; lie?: boolean; bob?: number };
    let darmaP: Place | null = null, warsiP: Place | null = null, sariP: Place | null = null, wiryoP: Place | null = null;
    let darmaLieP: Place | null = null, sariLieP: Place | null = null;
    const darma = (pose: DarPose, expr: Expr, take: string | null, x: number, z: number, scale = 0.94, y = 0, bob = 0): Place => {
      const m = take ? mouthAt(take, f) : 0, bl = blink(31);
      return { x, y, z, scale, bob, key: `darma|${pose}|${expr}|${m}|${bl}`, draw: drawDarma(m, bl, expr, pose) };
    };
    const warsi = (pose: WarPose, expr: Expr, take: string | null, x: number, z: number, scale = 0.9, y = 0, hit = 0): Place => {
      const m = take ? mouthAt(take, f) : 0, bl = blink(57);
      return { x, y, z, scale, key: `warsi|${pose}|${expr}|${m}|${bl}|${Math.round(hit * 20)}`, draw: drawWarsi(m, bl, expr, pose, hit) };
    };
    // Pukulan kentongan sinkron mix (audio_part3.py): tok-tok mulai 5,2 dtk,
    // pasangan +0,28 dtk, periode 1,15 dtk, berhenti 82,47 dtk (tali putus).
    // hit=1 tepat di frame kontak bunyi; ayun turun 0,16 dtk, rebound 0,24 dtk.
    const kentHit = (ff: number): number => {
      const t = ff / FPS, start = 5.2, period = 1.15;
      if (t < start) return -1 + smooth((t - 0.5) / 4.2); // angkat pemukul bersiap
      const local = (t - start) % period;
      let amt = 0;
      for (const c of [0, 0.28]) for (const cc of [c, c + period]) {
        const d = local - cc;
        if (d >= -0.16 && d < 0) amt = Math.max(amt, smooth((d + 0.16) / 0.16));
        else if (d >= 0 && d < 0.24) amt = Math.max(amt, 1 - smooth(d / 0.24));
      }
      return amt;
    };
    const kentSwingHit = () => 0.04 * Math.sin(f * 0.11) + 0.13 * kentHit(f - 2);
    const sari = (pose: SarPose, expr: Expr, take: string | null, x: number, z: number, scale = 0.68, y = 0, bob = 0): Place => {
      const m = take ? mouthAt(take, f) : 0, bl = expr === "empty" ? 0 : blink(13);
      return { x, y, z, scale, bob, key: `sari|${pose}|${expr}|${m}|${bl}`, draw: drawSari(m, bl, expr, pose) };
    };
    const wiryo = (expr: Expr, take: string | null, x: number, z: number, scale = 0.92, y = 0): Place => {
      const m = take ? mouthAt(take, f) : 0, bl = expr === "empty" ? 0 : blink(71);
      return { x, y, z, scale, key: `wiryo|${expr}|${m}|${bl}`, draw: drawWiryo(m, bl, expr) };
    };
    const lie = (who: "darma" | "sari", x: number, z: number, scale: number): Place => {
      const bl = blink(who === "darma" ? 41 : 23);
      return { x, y: 0.02, z, scale, lie: true, key: `lie|${who}|${bl}`, draw: drawLie(who, bl) };
    };

    // keranda + kentongan + pintu defaults (per-shot overrides below)
    this.keranda.visible = false;
    (this.kerandaShadow.material as THREE.MeshBasicMaterial).opacity = 0;
    let kentSwing = Math.sin(f * 0.11) * 0.03 * (0.5 + wind); // ayun pelan kena angin
    let gapK = 0, footK = 0, doorShake = 0, kentDrop = 0, dipanK = 0;
    this.blanketProp.visible = false; this.ropeStub.visible = false;
    const kerandaAt = (x: number, y: number, z: number, yaw: number, scale = 1, bobAmp = 0.06) => {
      this.keranda.visible = true;
      this.keranda.position.set(x, y + Math.sin(f * 0.09) * bobAmp, z);
      this.keranda.rotation.set(Math.sin(f * 0.07) * 0.02, yaw, Math.sin(f * 0.083) * 0.025);
      this.keranda.scale.setScalar(scale);
    };
    const shadowAt = (x: number, y: number, z: number, opacity: number, tiltX = 0, sc = 1) => {
      const m = this.kerandaShadow;
      m.position.set(x, y, z);
      m.rotation.set(-Math.PI / 2 + tiltX, 0, 0);
      m.scale.set(1.5 * sc, 0.75 * sc, 1);
      (m.material as THREE.MeshBasicMaterial).opacity = opacity;
    };
    const knockShake = (times: number[]) => {
      let v = 0;
      for (const t0 of times) { const d = f - t0; if (d >= 0 && d < 9) v += Math.sin(d * 2.6) * 0.012 * (1 - d / 9); }
      return v;
    };

    switch (kind) {
      case "s01_senja_kentongan":
        // Warsi persis di kiri kentongan (x5,85) dalam jangkauan pemukul,
        // kaki napak tanah di depan pos; benar-benar memukul sinkron bunyi.
        warsiP = warsi("hit", "grave", null, 5.08, -5.95, 0.93, 0, kentHit(f));
        kentSwing = kentSwingHit(); break;
      case "s02_warsi_perintah":
        // perintah sambil terus memukul (bunyi kentongan jalan terus di mix)
        warsiP = warsi("hit", "grave", "WAR1", 5.08, -5.95, 0.93, 0, kentHit(f));
        kentSwing = kentSwingHit(); break;
      case "s03_tikar_bertiga":
        darmaLieP = lie("darma", 60.3, 0.55, 0.82);
        sariLieP = lie("sari", 60.75, -0.85, 0.72);
        warsiP = warsi("sit", "scared", null, 59.2, -2.0, 0.9); // dekat pintu, seperti penjaga
        break;
      case "s04_sari_takut":
        sariP = sari("sit", "scared", "SAR1", 60.85, -0.85, 0.7);
        darmaP = darma("sit", "scared", null, 59.95, -0.85, 0.92);
        break;
      case "s05_darma_janji":
        darmaP = darma("sit", "scared", "DAR1", 59.95, -0.85, 0.92);
        sariLieP = lie("sari", 61.16, -0.15, 0.74);
        break;
      case "s06_riuh_mendekat": {
        const kx = -14 + 18 * glide(ur);
        kerandaAt(kx, 9.5, -26, 0, 1.1, 0.08);
        warsiP = warsi("hit", "grave", null, 5.08, -5.95, 0.93, 0, kentHit(f)); // kentongan menjawab
        kentSwing = kentSwingHit(); break; }
      case "s07_tali_putus": {
        // Warsi memukul terus, lalu tali putus di tengah shot: kentongan
        // jatuh ke lantai pos, lengan Warsi turun memegang pemukul.
        const fall = smooth((ur - 0.356) / 0.045); // jatuh sinkron gedebuk 82,7 dtk
        this.ropeStub.visible = fall > 0.05;
        const hit = kentHit(f) * (1 - fall) - fall;
        warsiP = warsi("hit", fall > 0.3 ? "scared" : "grave", null, 5.08, -5.95, 0.93, 0, hit);
        kentSwing = kentSwingHit() * (1 - fall);
        kentDrop = fall * 1.62; break; }
      case "s08_warsi_diam":
        warsiP = warsi("whisper", "grave", "WAR2", 62.3, -1.05, 0.92);
        sariLieP = lie("sari", 61.16, -0.15, 0.74);
        darmaLieP = lie("darma", 60.0, 0.15, 0.75);
        break;
      case "s09_langkah_genting": {
        const kx = -8 + 16 * glide(ur);
        kerandaAt(kx, 7.3, -13.6, 0, 1.3, 0.05);
        shadowAt(kx * 0.94, 4.82, -11.05, 0.58 * Math.sin(Math.PI * clamp01(ur * 1.15)), 0.72, 1.1);
        break; }
      case "s10_atas_dipan":
        sariLieP = lie("sari", 61.15, -0.7, 0.72);
        dipanK = 0.55; break; // langkah berhenti tepat di atas dipan kosong
      case "s11_darma_bisik":
        darmaP = darma("sit", "scared", "DAR2", 59.95, -0.85, 0.92);
        sariLieP = lie("sari", 61.16, -0.15, 0.74);
        warsiP = warsi("sit", "grave", null, 61.6, -1.35, 0.85); // Mbah yang dibisiki
        break;
      case "s12_warsi_nyari":
        warsiP = warsi("whisper", "grave", "WAR3", 62.3, -1.05, 0.92);
        sariLieP = lie("sari", 61.16, -0.15, 0.74);
        break;
      case "s13_welwo_telinga":
        darmaLieP = lie("darma", 60.3, 0.55, 0.82);
        sariLieP = lie("sari", 60.75, -0.85, 0.72);
        dipanK = 0.45 + 0.35 * ur; // dipan berderit seperti diduduki
        doorShake = knockShake([Math.round(141.98 * FPS), Math.round(145.98 * FPS)]); break;
      case "s14_darma_raba":
        darmaP = darma("reach", "scared", "DAR3", 59.95, -0.85, 0.92);
        this.blanketProp.visible = true; // meraba selimut kosong Sari
        break;
      case "s15_tikar_kosong":
        darmaP = darma("reach", "scared", null, 59.6, -0.95, 0.85);
        warsiP = warsi("sit", "scared", null, 61.45, -1.35, 0.82);
        this.blanketProp.visible = true; // selimut hangat + jepit kuning di bantal
        break;
      case "s16_warsi_larang":
        warsiP = warsi("whisper", "grave", "WAR4", 62.3, -1.05, 0.92);
        darmaP = darma("sit", "scared", null, 60.6, -0.3, 0.8);
        this.blanketProp.visible = true;
        break;
      case "s17_darma_hilang":
        darmaP = darma("sit", "scared", "DAR4", 59.95, -0.85, 0.92);
        warsiP = warsi("sit", "grave", null, 61.6, -1.35, 0.85);
        this.blanketProp.visible = true;
        break;
      case "s18_keranda_berat": {
        const kx = -6.5 + 13 * glide(ur);
        kerandaAt(kx, 6.55 + Math.sin(ur * Math.PI) * 0.08, -12.6, 0, 1.55, 0.015); // lebih berat: rendah, bob pelan
        shadowAt(kx * 0.94, 4.82, -11.05, 0.55 * Math.sin(Math.PI * clamp01(ur * 1.1)), 0.72, 1.25);
        break; }
      case "s19_warsi_cari":
        warsiP = warsi("whisper", "grave", "WAR5", 62.3, -1.05, 0.92);
        darmaP = darma("sit", "scared", null, 60.6, -0.3, 0.8);
        this.blanketProp.visible = true;
        break;
      case "card": break;
      default: break;
    }

    // kain keranda menangkap cahaya bulan (glow s15 dari plandata)
    const rim = this.keranda.visible ? 0.028 + glowAmp * 0.04 : 0;
    this.kerandaCloth.emissive.setRGB(rim * 0.35, rim * 1.15, rim * 0.55);
    (this.dipanShadow.material as THREE.MeshBasicMaterial).opacity = dipanK * 0.75;
    // kentongan swing + door gap/feet/shake
    this.kentonganPivot.position.y = 2.5 - kentDrop;
    this.kentonganPivot.rotation.x = kentSwing + kentDrop * 0.55;
    this.kentonganPivot.rotation.z = kentSwing * 0.35;
    const gapTotal = clamp01(gapK + glowAmp * 0.45);
    this.gapGlowMat.opacity = gapTotal * 0.5 * (0.9 + 0.1 * Math.sin(f * 0.23));
    this.footMat.opacity = clamp01(footK + glowAmp * 0.3) * 0.55;
    this.gapFeetMat.opacity = clamp01(footK * 1.15 + glowAmp * 0.3);
    this.doorPivot.rotation.y = doorShake;

    // ---- place actors (billboard yaw to camera, contact via cast shadow) ----
    const place = (actor: Actor, p: Place | null) => {
      actor.mesh.visible = !!p;
      if (!p) return;
      actor.r = p.lie
        ? this.pool.req(p.key, 1024, 410, 1024 / 1000, p.draw)
        : this.pool.req(p.key, 512, 854, 512 / 600, p.draw);
      actor.mesh.position.set(p.x, p.y + (p.bob ?? 0), p.z);
      actor.mesh.scale.setScalar(p.scale);
      actor.mesh.rotation.set(p.lie ? -0.32 : 0, Math.atan2(cam.position.x - p.x, cam.position.z - p.z), 0);
      actor.mesh.castShadow = true;
    };
    place(this.darma, darmaP);
    place(this.warsi, warsiP);
    place(this.sari, sariP);
    place(this.wiryo, wiryoP);
    place(this.darmaLie, darmaLieP);
    place(this.sariLie, sariLieP);
    this.pool.flush();
    for (const a of [this.darma, this.warsi, this.sari, this.wiryo, this.darmaLie, this.sariLie]) if (a.mesh.visible) a.bind();
    return focus;
  }
}
