// Canvas2D painted textures (our own). All deterministic.
import * as THREE from './lib/three.module.js';

export const rng = (seed) => { let s = seed >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); };
const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
export const tex = (c, rx = 1, ry = 1) => {
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
};
const hsl = (h, s, l, a = 1) => `hsla(${h},${s}%,${l}%,${a})`;
const speckle = (g, w, h, r, n, cols, rad = [1, 3]) => { for (let i = 0; i < n; i++) { g.fillStyle = cols[(r() * cols.length) | 0]; g.beginPath(); g.ellipse(r() * w, r() * h, rad[0] + r() * rad[1], rad[0] + r() * rad[1] * 0.7, r() * 3, 0, 7); g.fill(); } };

export function planks(seed = 1, rot = 0) {
  const [c, g] = cv(512, 512), r = rng(seed), n = 8, w = 512 / n;
  for (let i = 0; i < n; i++) {
    const L = 52 + r() * 10, H = 30 + r() * 6;
    g.fillStyle = hsl(H, 42, L); g.fillRect(i * w, 0, w, 512);
    for (let k = 0; k < 14; k++) { g.strokeStyle = hsl(H - 4, 40, L - 10 - r() * 8, 0.5); g.lineWidth = 1 + r() * 2; g.beginPath(); const x = i * w + 4 + r() * (w - 8); g.moveTo(x, 0); g.bezierCurveTo(x + r() * 6 - 3, 170, x + r() * 6 - 3, 340, x + r() * 4 - 2, 512); g.stroke(); }
    const cut = r() * 512; g.fillStyle = 'rgba(40,24,14,.9)'; g.fillRect(i * w, cut, w, 4);
    for (const y of [cut - 18, cut + 18]) { g.fillStyle = '#2b2620'; g.beginPath(); g.arc(i * w + w * 0.3, y, 2.6, 0, 7); g.arc(i * w + w * 0.7, y, 2.6, 0, 7); g.fill(); }
    g.fillStyle = 'rgba(30,18,10,.95)'; g.fillRect(i * w, 0, 3, 512);
    if (r() < 0.5) { g.fillStyle = hsl(H, 40, L - 16, .8); g.beginPath(); g.ellipse(i * w + w / 2, r() * 512, 5, 9, 0, 0, 7); g.fill(); }
  }
  return c;
}
export function beam(seed = 2, base = [30, 40, 40]) {
  const [c, g] = cv(256, 512), r = rng(seed);
  g.fillStyle = hsl(base[0], base[1], base[2]); g.fillRect(0, 0, 256, 512);
  for (let k = 0; k < 40; k++) { g.strokeStyle = hsl(base[0] - 3, base[1], base[2] - 8 - r() * 10, .45); g.lineWidth = 1 + r() * 3; g.beginPath(); const x = r() * 256; g.moveTo(x, 0); g.bezierCurveTo(x + 8, 170, x - 8, 340, x + r() * 10 - 5, 512); g.stroke(); }
  return c;
}
/** rotting pile: wet dark lower part, moss, rot holes, pale fungus streaks */
export function rotten(seed = 3) {
  const [c, g] = cv(256, 1024), r = rng(seed);
  const gr = g.createLinearGradient(0, 0, 0, 1024); gr.addColorStop(0, '#6b4a2e'); gr.addColorStop(0.45, '#4f3722'); gr.addColorStop(0.8, '#33281c'); gr.addColorStop(1, '#22231a');
  g.fillStyle = gr; g.fillRect(0, 0, 256, 1024);
  for (let k = 0; k < 50; k++) { g.strokeStyle = `rgba(20,12,6,${.3 + r() * .4})`; g.lineWidth = 1 + r() * 3; g.beginPath(); const x = r() * 256; g.moveTo(x, 0); g.bezierCurveTo(x + 10, 300, x - 10, 700, x + r() * 10 - 5, 1024); g.stroke(); }
  // moss bands near the water line and patches
  for (let i = 0; i < 260; i++) { const y = 650 + Math.pow(r(), 0.6) * 374; g.fillStyle = hsl(85 + r() * 25, 45, 26 + r() * 14, .85); g.beginPath(); g.ellipse(r() * 256, y, 4 + r() * 12, 3 + r() * 6, 0, 0, 7); g.fill(); }
  for (let i = 0; i < 70; i++) { g.fillStyle = hsl(95, 40, 30 + r() * 10, .8); g.beginPath(); g.ellipse(r() * 256, r() * 650, 3 + r() * 8, 2 + r() * 5, 0, 0, 7); g.fill(); }
  // rot holes with cracks
  for (let i = 0; i < 9; i++) {
    const x = r() * 256, y = 200 + r() * 760, w = 10 + r() * 26, h = 18 + r() * 50;
    g.fillStyle = '#120c08'; g.beginPath(); g.ellipse(x, y, w, h, 0, 0, 7); g.fill();
    g.strokeStyle = '#8a6a48'; g.lineWidth = 3; g.beginPath(); g.ellipse(x - 2, y - 2, w, h, 0, 3.6, 5.6); g.stroke();
    g.strokeStyle = '#120c08'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(x, y - h); g.lineTo(x + 6, y - h - 40 - r() * 60); g.moveTo(x, y + h); g.lineTo(x - 5, y + h + 30 + r() * 50); g.stroke();
  }
  // pale fungus spots
  for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(226,214,180,${.5 + r() * .4})`; g.beginPath(); g.ellipse(r() * 256, 150 + r() * 700, 2 + r() * 4, 2 + r() * 3, 0, 0, 7); g.fill(); }
  return c;
}
export function stone(seed = 4, hue = 36, sat = 14, lig = 66, bw = 128, bh = 64) {
  const [c, g] = cv(512, 512), r = rng(seed);
  g.fillStyle = '#4a4238'; g.fillRect(0, 0, 512, 512);
  for (let row = 0; row < 512 / bh; row++) for (let col = -1; col < 512 / bw + 1; col++) {
    const x = col * bw + (row % 2) * bw / 2, y = row * bh, L = lig - 6 + r() * 12;
    g.fillStyle = hsl(hue + r() * 8 - 4, sat, L); g.beginPath(); g.roundRect(x + 3, y + 3, bw - 6, bh - 6, 6); g.fill();
    g.fillStyle = hsl(hue, sat, L + 7, .6); g.fillRect(x + 6, y + 5, bw - 14, 5);
    g.fillStyle = hsl(hue, sat, L - 12, .5); g.fillRect(x + 6, y + bh - 10, bw - 12, 5);
    speckle(g, 0, 0, r, 0, ['#000']);
    for (let k = 0; k < 6; k++) { g.fillStyle = hsl(hue, sat, L - 8 - r() * 8, .6); g.beginPath(); g.ellipse(x + r() * bw, y + r() * bh, 2 + r() * 5, 1 + r() * 3, 0, 0, 7); g.fill(); }
  }
  return c;
}
export function mossy(c0, seed = 5, amt = 1) {
  const [c, g] = cv(c0.width, c0.height), r = rng(seed); g.drawImage(c0, 0, 0);
  for (let i = 0; i < 500 * amt; i++) { const y = c.height * (0.4 + 0.6 * Math.pow(r(), 0.5)); g.fillStyle = hsl(90 + r() * 30, 40, 28 + r() * 16, .85); g.beginPath(); g.ellipse(r() * c.width, y, 4 + r() * 10, 3 + r() * 6, 0, 0, 7); g.fill(); }
  // ivy strands with leaves
  for (let s = 0; s < 8 * amt; s++) {
    let x = r() * c.width, y = c.height;
    for (let k = 0; k < 40; k++) { x += (r() - 0.5) * 18; y -= 8 + r() * 6; g.fillStyle = hsl(100 + r() * 20, 45, 30 + r() * 15); g.beginPath(); g.ellipse(x, y, 7, 5, r() * 3, 0, 7); g.fill(); g.strokeStyle = '#1d2b14'; g.lineWidth = 1.5; g.stroke(); }
  }
  return c;
}
export function grass(seed = 6) {
  const [c, g] = cv(512, 512), r = rng(seed);
  g.fillStyle = '#6fa04a'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 90; i++) { g.fillStyle = hsl(85 + r() * 20, 42, 38 + r() * 14, .5); g.beginPath(); g.ellipse(r() * 512, r() * 512, 20 + r() * 50, 12 + r() * 30, r() * 3, 0, 7); g.fill(); }
  for (let i = 0; i < 1400; i++) { const x = r() * 512, y = r() * 512; g.strokeStyle = hsl(80 + r() * 30, 45, 30 + r() * 25, .9); g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + r() * 4 - 2, y - 5 - r() * 7); g.stroke(); }
  for (let i = 0; i < 30; i++) { g.fillStyle = ['#f3e27a', '#ffffff', '#e8a0c0'][i % 3]; g.beginPath(); g.arc(r() * 512, r() * 512, 2.5, 0, 7); g.fill(); }
  return c;
}
export function dirt(seed = 7) {
  const [c, g] = cv(512, 512), r = rng(seed);
  g.fillStyle = '#a88a62'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 300; i++) { g.fillStyle = hsl(30 + r() * 10, 25, 40 + r() * 25, .6); g.beginPath(); g.ellipse(r() * 512, r() * 512, 3 + r() * 14, 2 + r() * 8, r() * 3, 0, 7); g.fill(); }
  return c;
}
export function plaster(seed = 8, hue = 40) {
  const [c, g] = cv(256, 256), r = rng(seed);
  g.fillStyle = hsl(hue, 40, 86); g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 40; i++) { g.fillStyle = hsl(hue, 30, 76 + r() * 8, .5); g.beginPath(); g.ellipse(r() * 256, r() * 256, 10 + r() * 30, 6 + r() * 16, 0, 0, 7); g.fill(); }
  g.fillStyle = hsl(hue, 20, 60, .5); g.fillRect(0, 236, 256, 20);
  return c;
}
export function roof(seed = 9) {
  const [c, g] = cv(256, 256), r = rng(seed);
  g.fillStyle = '#7b2e1c'; g.fillRect(0, 0, 256, 256);
  for (let row = 0; row < 8; row++) for (let col = 0; col < 8; col++) {
    const x = col * 32 + (row % 2) * 16, y = row * 32; g.fillStyle = hsl(12 + r() * 8, 58, 42 + r() * 10);
    g.beginPath(); g.ellipse(x + 16, y + 16, 14, 17, 0, 0, Math.PI); g.lineTo(x + 2, y); g.fill();
    g.fillStyle = 'rgba(255,220,180,.25)'; g.fillRect(x + 6, y + 2, 5, 22);
  }
  return c;
}
export function marble(seed = 10) {
  const [c, g] = cv(256, 512), r = rng(seed);
  g.fillStyle = '#efe7d6'; g.fillRect(0, 0, 256, 512);
  for (let i = 0; i < 8; i++) { g.fillStyle = 'rgba(160,140,110,.25)'; g.fillRect(i * 32 + 2, 0, 6, 512); }
  for (let k = 0; k < 10; k++) { g.strokeStyle = 'rgba(150,140,130,.35)'; g.lineWidth = 1.5; g.beginPath(); let x = r() * 256, y = 0; g.moveTo(x, y); while (y < 512) { x += r() * 30 - 15; y += 20 + r() * 30; g.lineTo(x, y); } g.stroke(); }
  return c;
}
export function banner() {
  const [c, g] = cv(256, 512);
  g.fillStyle = '#b8282b'; g.fillRect(0, 0, 256, 512);
  g.fillStyle = '#8a1c22'; for (let i = 0; i < 5; i++) g.fillRect(20 + i * 50, 0, 12, 512);
  g.strokeStyle = '#e6b84a'; g.lineWidth = 12; g.strokeRect(14, 14, 228, 484);
  g.fillStyle = '#e6b84a'; g.font = 'bold 66px DejaVu Serif, serif'; g.textAlign = 'center'; g.fillText('SPQR', 128, 300);
  g.lineWidth = 9; g.beginPath(); g.arc(128, 180, 60, 0.4, Math.PI - 0.4, true); g.stroke();
  for (let i = 0; i < 9; i++) { const a = Math.PI + 0.35 + i * 0.3; g.beginPath(); g.ellipse(128 + Math.cos(a) * 60, 180 - Math.sin(a) * 60 * -1, 10, 5, a, 0, 7); g.fill(); }
  for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(i * 32, 512); g.lineTo(i * 32 + 16, 470); g.lineTo(i * 32 + 32, 512); g.fillStyle = '#000'; g.globalCompositeOperation = 'destination-out'; g.fill(); g.globalCompositeOperation = 'source-over'; }
  return c;
}
/** interior of the helmet, planar-mapped: rusty iron + the carved message */
export function helmetInside(reveal = 1) {
  const [c, g] = cv(1024, 1024), r = rng(77);
  const gr = g.createRadialGradient(512, 512, 40, 512, 512, 520); gr.addColorStop(0, '#6d675e'); gr.addColorStop(0.7, '#575148'); gr.addColorStop(1, '#3a352f');
  g.fillStyle = gr; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 220; i++) { g.fillStyle = hsl(22 + r() * 12, 55, 28 + r() * 16, .35 + r() * .4); g.beginPath(); g.ellipse(r() * 1024, r() * 1024, 4 + r() * 26, 3 + r() * 14, r() * 3, 0, 7); g.fill(); }
  for (let i = 0; i < 90; i++) { g.strokeStyle = `rgba(30,26,22,${.2 + r() * .3})`; g.lineWidth = 1 + r() * 2; g.beginPath(); const x = r() * 1024, y = r() * 1024; g.moveTo(x, y); g.lineTo(x + r() * 60 - 30, y + r() * 60 - 30); g.stroke(); }
  const lines = ['THE BRIDGE', 'IS NOT', 'SAFE'], ys = [400, 530, 670], sz = [104, 112, 150];
  g.textAlign = 'center'; g.textBaseline = 'middle';
  lines.forEach((t, li) => {
    g.font = `bold ${sz[li]}px DejaVu Serif, serif`;
    const w = g.measureText(t).width; let x = 512 - w / 2;
    for (const ch of t) {
      const cw = g.measureText(ch).width, a = (r() - 0.5) * 0.12, dy = (r() - 0.5) * 10;
      g.save(); g.translate(x + cw / 2, ys[li] + dy); g.rotate(a);
      g.fillStyle = '#d6cdbd'; g.fillText(ch, 3, 4);       // lit lower lip of the groove
      g.fillStyle = '#16120f'; g.fillText(ch, 0, 0);       // groove
      g.fillStyle = 'rgba(70,60,50,.9)'; g.fillText(ch, -2, -3);
      g.restore(); x += cw;
    }
  });
  // scratch-out flourish under the words
  g.strokeStyle = '#16120f'; g.lineWidth = 7; g.beginPath(); g.moveTo(330, 765); g.lineTo(700, 760); g.stroke();
  g.strokeStyle = '#cbbfa9'; g.lineWidth = 3; g.beginPath(); g.moveTo(332, 772); g.lineTo(702, 767); g.stroke();
  return c;
}
export function radial(col = '0,0,0', a = 0.55) {
  const [c, g] = cv(128, 128), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, `rgba(${col},${a})`); gr.addColorStop(0.55, `rgba(${col},${a * 0.6})`); gr.addColorStop(1, `rgba(${col},0)`);
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return c;
}

/** glossy terminal floor tiles, painted seams + speckle */
export function floorTiles(seed = 21) {
  const [c, g] = cv(512, 512), r = rng(seed);
  const cols = ['#dfe6ea', '#cfdde6', '#e8e2d4', '#d4e2e8'];
  for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
    g.fillStyle = cols[(x + y) % 4]; g.fillRect(x * 128, y * 128, 128, 128);
    g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(x * 128 + 6, y * 128 + 6, 116, 10);
    for (let k = 0; k < 26; k++) { g.fillStyle = `rgba(90,110,125,${.08 + r() * .14})`; g.beginPath(); g.ellipse(x * 128 + r() * 128, y * 128 + r() * 128, 2 + r() * 6, 1 + r() * 3, r() * 3, 0, 7); g.fill(); }
  }
  g.strokeStyle = '#5d707c'; g.lineWidth = 5;
  for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 128, 0); g.lineTo(i * 128, 512); g.stroke(); g.beginPath(); g.moveTo(0, i * 128); g.lineTo(512, i * 128); g.stroke(); }
  return c;
}
/** painted wall panels */
export function wallPanel(seed = 22) {
  const [c, g] = cv(512, 256), r = rng(seed);
  g.fillStyle = '#f2ead8'; g.fillRect(0, 0, 512, 256);
  for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(190,170,135,${.1 + r() * .18})`; g.beginPath(); g.ellipse(r() * 512, r() * 256, 14 + r() * 40, 6 + r() * 16, 0, 0, 7); g.fill(); }
  g.strokeStyle = '#a08b68'; g.lineWidth = 4;
  for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 128, 0); g.lineTo(i * 128, 256); g.stroke(); }
  g.fillStyle = '#2e7f86'; g.fillRect(0, 216, 512, 40);
  return c;
}
/** diegetic sign board. lines: [{t, size, col}] */
export function signBoard(lines, bg = '#173a4d', w = 1024, h = 512) {
  const [c, g] = cv(w, h);
  g.fillStyle = bg; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#f4c95d'; g.lineWidth = 14; g.strokeRect(16, 16, w - 32, h - 32);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  let total = lines.reduce((s, l) => s + l.size * 1.25, 0);
  let scale = Math.min(1, (h - 72) / total);
  for (const l of lines) { g.font = `900 ${l.size}px Arial, sans-serif`; scale = Math.min(scale, (w - 90) / Math.max(1, g.measureText(l.t).width)); }
  total *= scale;
  let y = h / 2 - total / 2;
  for (const l of lines) {
    const size = l.size * scale;
    g.font = `900 ${size}px Arial, sans-serif`; g.fillStyle = l.col || '#ffffff';
    g.fillText(l.t, w / 2, y + size * 0.62); y += size * 1.25;
  }
  return c;
}

/** aspal: speckle batu, tambalan, retak halus */
export function asphalt(seed = 41) {
  const [c, g] = cv(512, 512), r = rng(seed);
  g.fillStyle = '#43484f'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(${58 + r() * 22},${62 + r() * 22},${68 + r() * 22},.55)`;
    g.beginPath(); g.ellipse(r() * 512, r() * 512, 26 + r() * 80, 16 + r() * 46, r() * 3, 0, 7); g.fill(); }
  speckle(g, 512, 512, r, 2600, ['#565d66', '#33383f', '#6a717b', '#2c3036'], [0.7, 2.2]);
  g.strokeStyle = 'rgba(24,26,30,.75)'; g.lineWidth = 2;
  for (let i = 0; i < 7; i++) { let x = r() * 512, y = r() * 512; g.beginPath(); g.moveTo(x, y);
    for (let k = 0; k < 6; k++) { x += r() * 70 - 35; y += r() * 70 - 35; g.lineTo(x, y); } g.stroke(); }
  g.fillStyle = 'rgba(20,22,26,.5)'; g.fillRect(60, 300, 150, 90); g.fillRect(360, 60, 110, 130);
  return c;
}
/** paving trotoar: blok beton + nat + speckle */
export function paving(seed = 43) {
  const [c, g] = cv(512, 512), r = rng(seed);
  g.fillStyle = '#8f887a'; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 4; y++) for (let x = 0; x < 2; x++) {
    const L = 72 + r() * 8; g.fillStyle = hsl(42, 14, L); g.fillRect(x * 256 + 4, y * 128 + 4, 248, 120);
    g.fillStyle = 'rgba(255,255,255,.28)'; g.fillRect(x * 256 + 8, y * 128 + 8, 240, 8);
    g.fillStyle = 'rgba(90,80,64,.35)'; g.fillRect(x * 256 + 8, y * 128 + 112, 240, 8);
  }
  speckle(g, 512, 512, r, 1500, ['#a39a88', '#7d7666', '#b5ad9c'], [0.7, 2.4]);
  return c;
}

/** Iklan billboard persegi besar ala billboard Indonesia asli — brand fiktif orisinal
 *  "TERBANG!" minuman energi: logo bersayap, kaleng oversized, headline, badge promo,
 *  strip bawah QR generik + sosmed + S&K mungil. Bukan brand/logo asli. */
export function adBillboard() {
  const W = 1400, H = 1260, [c, g] = cv(W, H);
  const grad = g.createLinearGradient(0, 0, W, H);
  grad.addColorStop(0, '#0a2f7a'); grad.addColorStop(0.55, '#0f6fc4'); grad.addColorStop(1, '#19b5e8');
  g.fillStyle = grad; g.fillRect(0, 0, W, H);
  // sunburst rays dari belakang kaleng
  g.save(); g.translate(430, 660);
  for (let i = 0; i < 24; i++) { g.rotate(Math.PI / 12); g.fillStyle = i % 2 ? 'rgba(255,255,255,0.10)' : 'rgba(255,216,61,0.13)';
    g.beginPath(); g.moveTo(0, 0); g.lineTo(1050, -70); g.lineTo(1050, 70); g.closePath(); g.fill(); }
  g.restore();
  // awan + bintang
  const cloud = (x, y, s, a) => { g.save(); g.globalAlpha = a; g.fillStyle = '#ffffff';
    for (const [dx, dy, r] of [[0, 0, 62], [-58, 12, 44], [58, 10, 48], [8, -26, 46]]) { g.beginPath(); g.ellipse(x + dx * s, y + dy * s, r * s, r * 0.62 * s, 0, 0, 7); g.fill(); } g.restore(); };
  cloud(180, 300, 1, 0.9); cloud(1210, 250, 0.8, 0.85); cloud(1080, 900, 0.9, 0.55); cloud(150, 920, 0.7, 0.5);
  const star = (x, y, r, col) => { g.fillStyle = col; g.beginPath();
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r;
      const px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr; i ? g.lineTo(px, py) : g.moveTo(px, py); } g.closePath(); g.fill(); };
  star(118, 150, 30, '#ffd83d'); star(1280, 470, 24, '#ffffff'); star(760, 180, 20, '#ffd83d'); star(90, 640, 20, '#ffffff');
  // gelombang oranye bawah
  g.fillStyle = '#f06414'; g.beginPath(); g.moveTo(0, 1060);
  g.bezierCurveTo(320, 960, 620, 1140, 940, 1040); g.bezierCurveTo(1160, 975, 1300, 1030, 1400, 990);
  g.lineTo(1400, 1260); g.lineTo(0, 1260); g.closePath(); g.fill();
  g.fillStyle = '#ffb03a'; g.beginPath(); g.moveTo(0, 1105);
  g.bezierCurveTo(340, 1015, 640, 1180, 960, 1090); g.bezierCurveTo(1170, 1032, 1310, 1080, 1400, 1045);
  g.lineTo(1400, 1260); g.lineTo(0, 1260); g.closePath(); g.fill();
  // ---- logo brand di atas ----
  const wing = (x, y, s, flip) => { g.save(); g.translate(x, y); g.scale(flip * s, s); g.fillStyle = '#ffd83d'; g.strokeStyle = '#241726'; g.lineWidth = 7;
    for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(0, i * 26); g.quadraticCurveTo(-120 - i * 18, -34 + i * 22, -190 - i * 26, -6 + i * 30);
      g.quadraticCurveTo(-110 - i * 14, 16 + i * 26, 0, 30 + i * 26); g.closePath(); g.fill(); g.stroke(); } g.restore(); };
  wing(330, 272, 0.92, 1); wing(870, 272, 0.92, -1); // logo geser kiri: pojok kanan atas buat boneka (v3)
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  g.font = '900 168px Arial Black, Arial'; g.lineWidth = 26; g.strokeStyle = '#241726';
  g.strokeText('TERBANG!', 600, 272); g.fillStyle = '#ffffff'; g.fillText('TERBANG!', 600, 272);
  g.fillStyle = '#c0302c'; g.strokeStyle = '#241726'; g.lineWidth = 6;
  g.beginPath(); g.roundRect(370, 356, 460, 58, 29); g.fill(); g.stroke();
  g.font = '900 40px Arial, sans-serif'; g.fillStyle = '#ffffff'; g.fillText('MINUMAN ENERGI', 600, 387);
  // ---- kaleng oversized ----
  g.save(); g.translate(415, 745); g.rotate(-0.1); g.scale(0.92, 0.92);
  g.fillStyle = 'rgba(10,20,50,0.35)'; g.beginPath(); g.ellipse(26, 330, 215, 42, 0, 0, 7); g.fill();
  const canG = g.createLinearGradient(-185, 0, 185, 0);
  canG.addColorStop(0, '#b53a08'); canG.addColorStop(0.28, '#f06414'); canG.addColorStop(0.52, '#ffb03a'); canG.addColorStop(0.78, '#f06414'); canG.addColorStop(1, '#a83208');
  g.fillStyle = canG; g.strokeStyle = '#241726'; g.lineWidth = 10;
  g.beginPath(); g.roundRect(-185, -300, 370, 630, 46); g.fill(); g.stroke();
  g.fillStyle = '#d7dee5'; g.beginPath(); g.ellipse(0, -300, 185, 42, 0, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#9aa7b0'; g.beginPath(); g.ellipse(0, -306, 120, 27, 0, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#5d6b74'; g.beginPath(); g.ellipse(0, -308, 34, 12, 0, 0, 7); g.fill();
  g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(-185, -70); g.quadraticCurveTo(0, -150, 185, -70); g.lineTo(185, 120); g.quadraticCurveTo(0, 40, -185, 120); g.closePath(); g.fill();
  wing(-120, -52, 0.34, 1); wing(120, -52, 0.34, -1);
  g.font = '900 74px Arial Black, Arial'; g.lineWidth = 12; g.strokeStyle = '#241726';
  g.strokeText('TERBANG!', 0, 28); g.fillStyle = '#0f6fc4'; g.fillText('TERBANG!', 0, 28);
  g.font = '900 44px Arial, sans-serif'; g.fillStyle = '#ffffff'; g.fillText('JERUK LANGIT', 0, 196);
  g.font = '700 38px Arial, sans-serif'; g.fillStyle = '#ffe9a8'; g.fillText('250 ml', 0, 252);
  g.fillStyle = 'rgba(255,255,255,0.5)'; g.beginPath(); g.roundRect(-150, -270, 52, 560, 26); g.fill();
  g.restore();
  // cipratan + es + irisan jeruk di sekitar kaleng
  const r = rng(77);
  for (let i = 0; i < 26; i++) { const a = r() * Math.PI * 2, d = 250 + r() * 150;
    g.fillStyle = i % 3 ? '#bfeaff' : '#ffd83d'; g.beginPath();
    g.ellipse(415 + Math.cos(a) * d, 745 + Math.sin(a) * d * 0.82, 7 + r() * 13, 5 + r() * 9, a, 0, 7); g.fill(); }
  for (const [x, y, s, rot] of [[180, 430, 54, 0.4], [660, 470, 46, -0.3], [620, 930, 58, 0.25]]) {
    g.save(); g.translate(x, y); g.rotate(rot); g.fillStyle = 'rgba(210,242,255,0.92)'; g.strokeStyle = '#7fc4e8'; g.lineWidth = 5;
    g.beginPath(); g.roundRect(-s / 2, -s / 2, s, s, 12); g.fill(); g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.85)'; g.beginPath(); g.roundRect(-s / 2 + 8, -s / 2 + 8, s * 0.4, s * 0.28, 8); g.fill(); g.restore(); }
  g.save(); g.translate(700, 880); g.fillStyle = '#ffb03a'; g.strokeStyle = '#241726'; g.lineWidth = 7;
  g.beginPath(); g.arc(0, 0, 78, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#ffe9a8'; g.beginPath(); g.arc(0, 0, 62, 0, 7); g.fill();
  g.fillStyle = '#f06414'; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4;
    g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 54, a + 0.06, a + Math.PI / 4 - 0.06); g.closePath(); g.fill(); } g.restore();
  // ---- headline kanan ----
  g.textAlign = 'center';
  const head = [['SEKALI TEGUK,', '#ffffff'], ['LANGSUNG', '#ffd83d'], ['TERBANG!', '#ffffff']];
  head.forEach(([t, col], i) => { g.font = '900 76px Arial Black, Arial'; g.lineWidth = 15; g.strokeStyle = '#241726';
    g.strokeText(t, 925, 560 + i * 94); g.fillStyle = col; g.fillText(t, 925, 560 + i * 94); }); // headline geser kiri dari boneka (v3)
  // ---- badge promo starburst ----
  g.save(); g.translate(1052, 388); g.rotate(0.24); g.scale(0.82, 0.82); g.fillStyle = '#c0302c'; g.strokeStyle = '#ffffff'; g.lineWidth = 9; // badge geser kiri (v3)
  g.beginPath(); for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12, rr = i % 2 ? 108 : 138;
    const px = Math.cos(a) * rr, py = Math.sin(a) * rr; i ? g.lineTo(px, py) : g.moveTo(px, py); } g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#ffffff'; g.font = '900 52px Arial Black, Arial'; g.fillText('PROMO', 0, -34);
  g.font = '900 76px Arial Black, Arial'; g.fillStyle = '#ffd83d'; g.fillText('50%', 0, 38); g.restore();
  // ---- strip bawah: QR generik + sosmed + S&K ----
  g.fillStyle = '#ffffff'; g.strokeStyle = '#241726'; g.lineWidth = 6;
  g.beginPath(); g.roundRect(215, 1092, 132, 132, 14); g.fill(); g.stroke();
  const qr = rng(1234); g.fillStyle = '#241726';
  for (let yy = 0; yy < 9; yy++) for (let xx = 0; xx < 9; xx++) if (qr() > 0.52) g.fillRect(229 + xx * 12, 1106 + yy * 12, 10, 10);
  for (const [x, y] of [[229, 1106], [313, 1106], [229, 1190]]) { g.fillRect(x, y, 34, 34); g.fillStyle = '#ffffff'; g.fillRect(x + 7, y + 7, 20, 20); g.fillStyle = '#241726'; g.fillRect(x + 13, y + 13, 8, 8); }
  g.textAlign = 'left'; g.fillStyle = '#241726';
  g.font = '900 46px Arial, sans-serif'; g.fillText('@terbang.id', 382, 1132);
  g.font = '700 34px Arial, sans-serif'; g.fillText('Scan buat promo tiap hari!', 382, 1182);
  g.font = '600 25px Arial, sans-serif'; g.fillStyle = 'rgba(36,23,38,0.75)';
  g.fillText('*Syarat & ketentuan berlaku. Promo sampai akhir bulan.', 382, 1222);
  // bingkai iklan
  g.strokeStyle = '#ffd83d'; g.lineWidth = 16; g.strokeRect(14, 14, W - 28, H - 28);
  return c;
}
