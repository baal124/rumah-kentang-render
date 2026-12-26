import * as THREE from './lib/three.module.js';
import * as T from './toon.js';
import * as P from './paint.js';
import { SHOTS, TOTAL, shotAt, camAt, dofAt, LIGHTS, lightFor, actorsAt, worldAt, fxAt } from './story.js';

const QS = new URLSearchParams(location.search);
const W = +(QS.get('w') || 1080), H = +(QS.get('h') || 1920);
const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false); canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NoToneMapping;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(40, W / H, 0.08, 1500);
const rx = (a) => a * Math.PI / 180;

// ---------- materials ----------
const grad = (() => { const d = new Uint8Array([90, 90, 90, 255, 255, 255, 255, 255]); const t = new THREE.DataTexture(d, 2, 1); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
const toon = (opts) => new THREE.MeshToonMaterial({ gradientMap: grad, ...opts });
const texM = (c, rx_ = 1, ry_ = 1, color = '#ffffff') => toon({ map: P.tex(c, rx_, ry_), color });
const signM = (lines, bg, w = 1024, h = 512) => { const t = P.tex(P.signBoard(lines, bg, w, h)); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return new THREE.MeshBasicMaterial({ map: t }); };
const M = {
  asphalt: texM(P.asphalt(41), 14, 3), sidewalk: texM(P.paving(43), 38, 3),
  grass: texM(P.grass(34), 24, 10), dirt: texM(P.dirt(35), 10, 3, '#c8a878'),
  cream: toon({ color: '#f2ead8' }), wood: toon({ color: '#8a5a34' }), woodD: toon({ color: '#5a3b2a' }),
  metal: toon({ color: '#9aa7b0' }), metalD: toon({ color: '#5d6b74' }), dark: toon({ color: '#2c3038' }),
  red: toon({ color: '#c0302c' }), yellow: toon({ color: '#f4c95d' }), white: toon({ color: '#f6f8fa' }),
  orange: toon({ color: '#e86a17' }), green: toon({ color: '#2e9e4f' }), greenD: toon({ color: '#1f7a3c' }),
  leaf: toon({ color: '#4d8a3a' }), leafD: toon({ color: '#3a6e2c' }), trunk: toon({ color: '#6b4a2e' }),
  window: toon({ color: '#274b73' }), glass: new THREE.MeshBasicMaterial({ color: '#bfe3f2', transparent: true, opacity: 0.16, depthWrite: false }),
  hill: toon({ color: '#5d8a6a' }), hillFar: toon({ color: '#7aa0a8' }), cloud: toon({ color: '#ffffff' }),
  concrete: toon({ color: '#b8b2a4' }), navy: toon({ color: '#274b73' }),
  cardboard: toon({ color: '#b98a56' }), cardboardL: toon({ color: '#cfa06a' }), tape: toon({ color: '#e8dcc0' }),
  bottleGlass: new THREE.MeshBasicMaterial({ color: '#a8d8f0', transparent: true, opacity: 0.5, depthWrite: false }),
  water: toon({ color: '#7ec8f2' }), labelBlue: toon({ color: '#1b6fd8' }), capBlue: toon({ color: '#1b4fd8' }),
  moneyGreen: toon({ color: '#7ab85e' }), moneyPink: toon({ color: '#e88aa0' }),
  billGreen: new THREE.MeshBasicMaterial({ color: '#a8d88a', side: THREE.DoubleSide }),
  billPink: new THREE.MeshBasicMaterial({ color: '#f2b8c8', side: THREE.DoubleSide }),
  sofa: toon({ color: '#3f6a8a' }), sofaD: toon({ color: '#33566e' }), curtain: toon({ color: '#a83a4a' }),
  windowLit: new THREE.MeshBasicMaterial({ color: '#ffe9a8' }), tvScreen: new THREE.MeshBasicMaterial({ color: '#9fd4ff' }),
};
M.signBox = signM([{ t: 'AIR', size: 190, col: '#1b4fd8' }, { t: 'MINERAL', size: 150, col: '#c0302c' }], '#f6f0e0', 1024, 512);

// ---------- ink / normal-depth contract ----------
const NOINK = 'noink'; // userData flag: never outlined (cards, fx, water handled specially)
const ndMat = new THREE.ShaderMaterial({
  vertexShader: `varying vec3 vN; varying float vD; void main(){ vN = normalize(normalMatrix*normal); vec4 mv = modelViewMatrix*vec4(position,1.); vD = -mv.z; gl_Position = projectionMatrix*mv; }`,
  fragmentShader: `varying vec3 vN; varying float vD; void main(){ vec3 n = normalize(vN); if(!gl_FrontFacing) n = -n; gl_FragColor = vec4(n*.5+.5, vD); }`,
  side: THREE.DoubleSide,
});
const cardNd = (map) => new THREE.ShaderMaterial({
  uniforms: { map: { value: map } },
  vertexShader: `varying vec2 vUv; varying float vD; void main(){ vUv=uv; vec4 mv = modelViewMatrix*vec4(position,1.); vD=-mv.z; gl_Position=projectionMatrix*mv; }`,
  fragmentShader: `uniform sampler2D map; varying vec2 vUv; varying float vD; void main(){ if(texture2D(map,vUv).a<.5) discard; gl_FragColor=vec4(0.,0.,0.,vD); }`,
  side: THREE.DoubleSide,
});
const waterNd = new THREE.ShaderMaterial({
  vertexShader: `varying float vD; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); vD=-mv.z; gl_Position=projectionMatrix*mv; }`,
  fragmentShader: `varying float vD; void main(){ gl_FragColor=vec4(.5,1.,.5,vD); }`,
});

// ---------- helpers ----------
const add = (geo, mat, x = 0, y = 0, z = 0, parent = scene, opts = {}) => {
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = opts.cast ?? true; m.receiveShadow = true; parent.add(m); return m;
};
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const uvScale = (geo, su, sv) => { const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * su, uv.getY(i) * sv); return geo; };
/** box with world-scaled UVs per face (texel density 1 tile per `t` metres) */
const tbox = (w, h, d, t = 2) => {
  const g = box(w, h, d), uv = g.attributes.uv;
  const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) for (let k = 0; k < 4; k++) { const i = f * 4 + k; uv.setXY(i, uv.getX(i) * dims[f][0] / t, uv.getY(i) * dims[f][1] / t); }
  return g;
};

// ---------- sky ----------
const skyU = { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, sunDir: { value: new THREE.Vector3() }, sunCol: { value: new THREE.Color() }, sunSize: { value: 0 } };
const sky = new THREE.Mesh(new THREE.SphereGeometry(1200, 32, 16), new THREE.ShaderMaterial({
  uniforms: skyU, side: THREE.BackSide, depthWrite: false, fog: false,
  vertexShader: `varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `uniform vec3 top, hor, sunDir, sunCol; uniform float sunSize; varying vec3 vP;
    void main(){ float h = clamp(vP.y,0.,1.); vec3 c = mix(hor, top, pow(h, .55)); if(vP.y<0.) c = hor;
      float s = dot(normalize(vP), normalize(sunDir)); c += sunCol * (smoothstep(1.-sunSize, 1.-sunSize*.6, s) + .35*pow(max(s,0.), 24.)*step(.001,sunSize));
      gl_FragColor = vec4(c,1.); }`,
}));
sky.userData.sky = true; scene.add(sky);

// ---------- lights ----------
const hemi = new THREE.HemisphereLight('#ffffff', '#ffffff', 1); scene.add(hemi);
const sun = new THREE.DirectionalLight('#ffffff', 2); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03; sun.shadow.radius = 2;
scene.add(sun); scene.add(sun.target);
scene.fog = new THREE.Fog('#ffffff', 40, 600);

// ---------- world : jalan kampung UMKM (fiktif) ----------
const DECK = 0;
const world = new THREE.Group(); scene.add(world);
const beam = (p1, p2, r, mat, parent = world) => {
  const a = new THREE.Vector3(...p1), b = new THREE.Vector3(...p2), d = b.clone().sub(a), len = d.length();
  const m = add(new THREE.CylinderGeometry(r, r, len, 8), mat, 0, 0, 0, parent);
  m.position.copy(a).addScaledVector(d, 0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  return m;
};
const shadowBlob = (parent, x, z, w, d) => { const b = add(new THREE.PlaneGeometry(w, d),
  new THREE.MeshBasicMaterial({ map: P.tex(P.radial('18,14,26', 0.55)), transparent: true, depthWrite: false }), x, 0.03, z, parent, { cast: false });
  b.rotation.x = -Math.PI / 2; b.userData.ndSkip = true; b.renderOrder = 1; return b; };
const sets = {};
for (const n of ['warung', 'bakso', 'online', 'street', 'kopi', 'baju', 'bengkel', 'antre', 'sari', 'night']) { sets[n] = new THREE.Group(); world.add(sets[n]); }
const anim = { steam: [], flags: [], clothes: [], motor: null, lamp: null };

// poster wajah generik: kriwil, melotot, mangap — digambar canvas, teks tidak mirror
function facePoster(lines, bg = '#ffd83d', w = 1024, h = 640) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
  g.fillStyle = bg; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#241726'; g.lineWidth = 18; g.strokeRect(9, 9, w - 18, h - 18);
  const cx = w * 0.30, cy = h * 0.52, rx = w * 0.20, ry = h * 0.36;
  g.fillStyle = '#f06414'; g.beginPath(); g.ellipse(cx, cy + ry * 1.25, rx * 1.15, ry * 0.55, 0, 0, 7); g.fill();
  g.fillStyle = '#f5c9a0'; g.strokeStyle = '#241726'; g.lineWidth = 10;
  g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#241a14';
  for (let k = 0; k < 11; k++) { const a = Math.PI * (0.06 + k * 0.088);
    g.beginPath(); g.ellipse(cx + Math.cos(a) * rx * 0.95, cy - Math.sin(a) * ry * 0.95, rx * 0.30, ry * 0.20, 0, 0, 7); g.fill(); g.stroke(); }
  for (const sd of [-1, 1]) { // mata melotot
    g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(cx + sd * rx * 0.38, cy - ry * 0.18, rx * 0.24, ry * 0.20, 0, 0, 7); g.fill(); g.stroke();
    g.fillStyle = '#241726'; g.beginPath(); g.ellipse(cx + sd * rx * 0.38, cy - ry * 0.18, rx * 0.09, ry * 0.09, 0, 0, 7); g.fill();
    g.lineWidth = 12; g.beginPath(); g.moveTo(cx + sd * rx * 0.62, cy - ry * 0.48); g.lineTo(cx + sd * rx * 0.16, cy - ry * 0.40); g.stroke(); g.lineWidth = 10; }
  g.fillStyle = '#5a1e28'; g.beginPath(); g.ellipse(cx, cy + ry * 0.42, rx * 0.34, ry * 0.30, 0, 0, 7); g.fill(); g.stroke(); // mulut mangap
  g.fillStyle = '#ffffff'; g.fillRect(cx - rx * 0.30, cy + ry * 0.16, rx * 0.60, ry * 0.12);
  g.fillStyle = '#e86a7a'; g.beginPath(); g.ellipse(cx, cy + ry * 0.58, rx * 0.20, ry * 0.12, 0, 0, 7); g.fill();
  g.textAlign = 'left'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  let y = h * 0.30;
  for (const L of lines) { let size = L.size || 92; g.font = '900 ' + size + 'px Arial, sans-serif';
    while (g.measureText(L.t).width > w * 0.44 && size > 30) { size -= 6; g.font = '900 ' + size + 'px Arial, sans-serif'; }
    g.strokeStyle = '#241726'; g.lineWidth = 10; g.strokeText(L.t, w * 0.54, y);
    g.fillStyle = L.col || '#c0302c'; g.fillText(L.t, w * 0.54, y); y += size * 1.18; }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  return new THREE.MeshBasicMaterial({ map: t });
}
const poster = (parent, lines, bg, x, y, z, w = 3.4, h = 2.1) => {
  const m = add(new THREE.PlaneGeometry(w, h), facePoster(lines, bg), x, y, z, parent, { cast: false });
  m.userData.ndSkip = true; return m;
};
const sign = (parent, lines, bg, x, y, z, w = 2.2, h = 1.0) => {
  const m = add(new THREE.PlaneGeometry(w, h), signM(lines, bg, 1024, 512), x, y, z, parent, { cast: false });
  m.userData.ndSkip = true; return m;
};

function streetBase(g, wallCol = '#e8dcc4') {
  const gr = add(new THREE.PlaneGeometry(60, 40), M.asphalt, 0, -0.02, 2, g, { cast: false }); gr.rotation.x = -Math.PI / 2;
  const pv = add(new THREE.PlaneGeometry(18, 7), texM(P.paving(43), 18, 7), 0, 0.01, -2.2, g, { cast: false }); pv.rotation.x = -Math.PI / 2;
  add(tbox(18, 7, 0.4, 2), toon({ color: wallCol }), 0, 3.5, -7.2, g, { cast: false });
  for (const dx of [-5.5, 5.5]) { add(tbox(2.6, 3.2, 0.5, 2), toon({ color: dx < 0 ? '#d9c8a8' : '#c8d4dc' }), dx, 1.6, -6.9, g, { cast: false });
    const r = add(new THREE.ConeGeometry(2.0, 1.1, 4), toon({ color: '#8a3b2a' }), dx, 3.75, -6.9, g, { cast: false }); r.rotation.y = Math.PI / 4; r.scale.z = 0.5; }
  for (const [tx, tz] of [[-3.9, -4.6], [3.9, -4.6]]) {
    add(new THREE.CylinderGeometry(0.11, 0.16, 2.6, 10), M.trunk, tx, 1.3, tz, g);
    for (const [ox, oy, rr] of [[0, 3.35, 0.85], [-0.55, 2.9, 0.6], [0.55, 2.95, 0.62]]) {
      const b = add(new THREE.SphereGeometry(rr, 14, 11), M.leaf, tx + ox, oy, tz, g); b.scale.y = 0.88; } }
  // bendera umbul-umbul berkibar
  beam([-3.2, 6.55, -5.6], [3.2, 6.55, -5.6], 0.02, M.dark, g); // di atas spanduk, tidak melintasi wajah/teks
  const cols = ['#c0302c', '#f4c95d', '#2e9e4f', '#2b6cb8', '#e86a17'];
  for (let i = 0; i < 9; i++) {
    const fl = add(new THREE.PlaneGeometry(0.34, 0.5), new THREE.MeshBasicMaterial({ color: cols[i % 5], side: THREE.DoubleSide }),
      -2.8 + i * 0.7, 6.27, -5.6, g, { cast: false });
    fl.userData.ndSkip = true; fl.userData.k = i; anim.flags.push(fl);
  }
  return g;
}
function stallFrame(g, roofCol, x = 0, z = -4.4, w = 4.6) {
  for (const sd of [-1, 1]) add(new THREE.CylinderGeometry(0.07, 0.07, 3.6, 10), M.woodD, x + sd * w / 2, 1.8, z + 0.9, g);
  const roof = add(tbox(w + 0.9, 0.14, 2.6, 1), toon({ color: roofCol }), x, 3.72, z + 0.35, g); roof.rotation.x = 0.16;
  add(tbox(w, 0.95, 1.1, 1), M.wood, x, 0.48, z + 0.55, g); // meja/etalase bawah
  add(tbox(w + 0.15, 0.1, 1.25, 1), M.woodD, x, 1.0, z + 0.55, g, { cast: false });
  return g;
}
function etalase(g, x, z, items) {
  const glass = add(tbox(2.6, 1.15, 0.85, 1), M.glass, x, 1.65, z, g, { cast: false }); glass.userData.ndSkip = true;
  for (const sd of [-1, 1]) add(tbox(0.08, 1.2, 0.9, 1), M.metalD, x + sd * 1.3, 1.65, z, g, { cast: false });
  add(tbox(2.68, 0.08, 0.92, 1), M.metalD, x, 2.26, z, g, { cast: false });
  add(tbox(2.6, 0.06, 0.8, 1), M.white, x, 1.62, z, g, { cast: false });
  items.forEach((col, i) => { const fx = x - 0.95 + (i % 4) * 0.62, fy = i < 4 ? 1.32 : 1.92;
    const b = add(new THREE.CylinderGeometry(0.24, 0.18, 0.12, 14), M.white, fx, fy, z, g, { cast: false });
    const food = add(new THREE.SphereGeometry(0.19, 12, 9), toon({ color: col }), fx, fy + 0.08, z, g, { cast: false }); food.scale.y = 0.55; });
}
function steamAt(g, x, y, z, n = 3) {
  for (let k = 0; k < n; k++) { const s = add(new THREE.SphereGeometry(0.13, 10, 8),
    new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.75 }), x, y + k * 0.3, z, g, { cast: false });
    s.userData.ndSkip = true; s.userData.base = [x, y, z]; s.userData.k = k; anim.steam.push(s); }
}
function stools(g, xs, z) { for (const x of xs) { add(tbox(0.52, 0.09, 0.52, 1), M.red, x, 0.48, z, g);
  for (const dx of [-0.19, 0.19]) for (const dz of [-0.19, 0.19]) add(tbox(0.08, 0.48, 0.08, 1), M.red, x + dx, 0.24, z + dz, g, { cast: false }); } }

// ----- warung Bu Sari (hook/takut) -----
{
  const g = streetBase(sets.warung); stallFrame(g, '#c0302c');
  poster(g, [{ t: 'WARUNG', size: 96, col: '#1b4fd8' }, { t: 'BU SARI', size: 96 }, { t: 'FREEKITIWWW!', size: 76, col: '#1b4fd8' }], '#ffd83d', 0, 4.85, -5.15, 4.4, 2.0);
  etalase(g, -0.7, -3.85, ['#e8a33a', '#7ab85e', '#c96a2a', '#e88aa0', '#f4c95d', '#a83a4a', '#5d8a3a', '#e86a17']);
  const pot = add(new THREE.CylinderGeometry(0.34, 0.3, 0.4, 16), M.metal, 0.72, 1.28, -3.85, g);
  steamAt(g, 0.72, 1.65, -3.85);
  stools(g, [-1.5, 0, 1.5], -2.2);
  sign(g, [{ t: 'NASI KOPI', size: 120, col: '#ffffff' }, { t: 'GORENGAN', size: 120, col: '#ffd83d' }], '#1b4fd8', 1.72, 2.2, -5.0, 1.32, 0.85);
}
// ----- gerobak bakso -----
{
  const g = streetBase(sets.bakso, '#dfe8d8');
  const cart = new THREE.Group(); cart.position.set(-0.4, 0, -3.9); g.add(cart);
  add(tbox(3.4, 1.05, 1.25, 1), toon({ color: '#2e7f86' }), 0, 0.85, 0, cart);
  add(tbox(3.55, 0.1, 1.4, 1), M.woodD, 0, 1.42, 0, cart, { cast: false });
  const glass = add(tbox(2.0, 1.25, 1.05, 1), M.glass, -0.55, 2.1, 0, cart, { cast: false }); glass.userData.ndSkip = true;
  for (const sd of [-1, 1]) add(tbox(0.08, 1.3, 1.1, 1), M.metalD, -0.55 + sd * 1.0, 2.1, 0, cart, { cast: false });
  add(tbox(2.08, 0.08, 1.12, 1), M.metalD, -0.55, 2.76, 0, cart, { cast: false });
  for (let i = 0; i < 6; i++) { const b = add(new THREE.SphereGeometry(0.15, 12, 9), toon({ color: '#d9c8a8' }),
    -1.25 + (i % 3) * 0.55, 1.75 + Math.floor(i / 3) * 0.55, 0.1, cart, { cast: false }); }
  for (let i = 0; i < 4; i++) add(new THREE.CylinderGeometry(0.2, 0.15, 0.1, 14), M.white, -1.2 + i * 0.45, 1.52, 0.35, cart, { cast: false });
  const pot = add(new THREE.CylinderGeometry(0.48, 0.42, 0.62, 18), M.metal, 1.15, 1.78, 0, cart);
  add(new THREE.CylinderGeometry(0.5, 0.5, 0.08, 18), M.metalD, 1.15, 2.12, 0, cart, { cast: false });
  steamAt(g, 0.75, 2.35, -3.9, 4);
  poster(cart, [{ t: 'BAKSO', size: 110 }, { t: 'MELOTOT!', size: 92, col: '#1b4fd8' }], '#ffffff', -0.55, 3.55, 0.35, 3.1, 1.55);
  poster(cart, [{ t: 'FREE', size: 120 }], '#ffd83d', -0.55, 2.1, 0.56, 1.15, 0.72); // stiker kaca
  for (const sd of [-1, 1]) { const w = add(new THREE.CylinderGeometry(0.42, 0.42, 0.12, 18), M.dark, sd * 1.25, 0.42, 0.68, cart); w.rotation.x = Math.PI / 2;
    const hub = add(new THREE.CylinderGeometry(0.16, 0.16, 0.14, 12), M.metal, sd * 1.25, 0.42, 0.68, cart); hub.rotation.x = Math.PI / 2; }
  beam([1.7, 1.1, 0.3], [2.5, 0.75, 0.3], 0.045, M.woodD, cart); beam([1.7, 1.1, -0.3], [2.5, 0.75, -0.3], 0.045, M.woodD, cart);
  stools(g, [-1.6, 0.2, 1.8], -1.9);
}
// ----- toko online / HP besar -----
{
  const g = streetBase(sets.online, '#d8e4f2');
  const phone = new THREE.Group(); phone.position.set(0.55, 2.55, -4.6); g.add(phone);
  add(tbox(2.5, 4.4, 0.18, 1), M.dark, 0, 0, 0, phone);
  add(tbox(2.28, 4.12, 0.06, 1), toon({ color: '#f6f8fa' }), 0, 0, 0.12, phone, { cast: false });
  add(tbox(2.28, 0.55, 0.07, 1), toon({ color: '#e86a17' }), 0, 1.78, 0.14, phone, { cast: false });
  sign(phone, [{ t: 'TOKO ONLINE', size: 110, col: '#ffffff' }], '#e86a17', 0, 1.78, 0.19, 2.1, 0.5);
  poster(phone, [{ t: 'PROMO!', size: 120 }], '#ffd83d', 0, 0.72, 0.16, 2.05, 1.28);
  for (let r = 0; r < 2; r++) for (let cix = 0; cix < 3; cix++) {
    add(tbox(0.62, 0.62, 0.05, 1), toon({ color: ['#7ab8d8', '#e88aa0', '#7ab85e', '#f4c95d', '#c25a7a', '#5d8a3a'][(r * 3 + cix) % 6] }),
      -0.72 + cix * 0.72, -0.42 - r * 0.85, 0.15, phone, { cast: false });
    add(tbox(0.55, 0.12, 0.05, 1), M.concrete, -0.72 + cix * 0.72, -0.82 - r * 0.85, 0.15, phone, { cast: false }); }
  add(tbox(1.7, 0.34, 0.07, 1), toon({ color: '#e86a17' }), 0, -1.82, 0.15, phone, { cast: false });
  sign(phone, [{ t: 'BELI', size: 130, col: '#ffffff' }], '#e86a17', 0, -1.82, 0.2, 1.5, 0.32);
  stools(g, [-2.2], -2.4);
}
// ----- jalan kampung heboh/antre -----
function streetRow(g) {
  streetBase(g);
  stallFrame(g, '#c0302c', -2.5, -5.0, 3.2); stallFrame(g, '#2e7f86', 2.5, -5.0, 3.2);
  poster(g, [{ t: 'WARUNG', size: 100 }, { t: 'SARI', size: 100, col: '#1b4fd8' }], '#ffd83d', -1.92, 4.55, -5.55, 2.3, 1.35);
  poster(g, [{ t: 'KOPI', size: 110 }, { t: 'MANGAP!', size: 92, col: '#1b4fd8' }], '#ffffff', 1.92, 4.55, -5.55, 2.3, 1.35);
  poster(g, [{ t: 'FREEKITIWWW!', size: 84 }], '#ffd83d', 0, 5.45, -6.2, 3.3, 1.1);
  etalase(g, -2.5, -4.45, ['#e8a33a', '#7ab85e', '#c96a2a', '#e88aa0', '#f4c95d', '#a83a4a', '#5d8a3a', '#e86a17']);
  steamAt(g, 2.5, 1.7, -4.4);
  stools(g, [-1.6, 1.6], -2.6);
}
{ streetRow(sets.street); }
{ streetRow(sets.antre); sign(sets.antre, [{ t: 'ANTRE', size: 150, col: '#ffffff' }, { t: 'DI SINI', size: 150, col: '#ffd83d' }], '#1b4fd8', 0, 2.6, -5.4, 1.9, 1.05); }
// ----- warung kopi -----
{
  const g = streetBase(sets.kopi, '#e2d4b8'); stallFrame(g, '#2e7f86');
  poster(g, [{ t: 'KOPI', size: 110 }, { t: 'MANGAP!', size: 96, col: '#1b4fd8' }], '#ffffff', 0, 4.85, -5.15, 4.2, 1.95);
  const kettle = add(new THREE.CylinderGeometry(0.3, 0.36, 0.55, 16), M.metal, -1.3, 1.35, -3.85, g);
  beam([-1.05, 1.55, -3.85], [-0.72, 1.8, -3.85], 0.05, M.metalD, g);
  steamAt(g, -1.3, 1.85, -3.85);
  for (let i = 0; i < 5; i++) { add(new THREE.CylinderGeometry(0.13, 0.1, 0.2, 12), M.white, -0.4 + i * 0.42, 1.16, -3.7, g, { cast: false });
    add(new THREE.CylinderGeometry(0.11, 0.11, 0.03, 12), toon({ color: '#3a2414' }), -0.4 + i * 0.42, 1.27, -3.7, g, { cast: false }); }
  for (let i = 0; i < 8; i++) add(tbox(0.22, 0.34, 0.03, 1), toon({ color: ['#c0302c', '#f4c95d', '#2e9e4f', '#2b6cb8'][i % 4] }),
    -1.75 + i * 0.5, 2.75, -4.55, g, { cast: false }); // sachet generik tanpa brand
  stools(g, [-1.5, 0, 1.5], -2.2);
  sign(g, [{ t: 'KOPI', size: 160, col: '#ffffff' }, { t: 'HABIS?', size: 140, col: '#ffd83d' }], '#5a3b2a', 1.82, 2.1, -5.0, 1.32, 0.85);
}
// ----- toko baju -----
{
  const g = streetBase(sets.baju, '#e8d8e2'); stallFrame(g, '#c25a7a');
  poster(g, [{ t: 'TOKO BAJU', size: 88 }, { t: 'KRIWIL!', size: 100, col: '#1b4fd8' }], '#ffd83d', 0, 4.9, -5.15, 4.2, 1.9);
  beam([-2.1, 2.85, -4.3], [2.1, 2.85, -4.3], 0.04, M.metalD, g);
  const cols = ['#c0302c', '#2b6cb8', '#f4c95d', '#2e9e4f', '#c25a7a', '#e86a17', '#7a4a8a'];
  cols.forEach((col, i) => { const x = -1.8 + i * 0.6;
    const cloth = new THREE.Group(); cloth.position.set(x, 2.85, -4.3); g.add(cloth);
    beam([0, 0, 0], [-0.24, -0.22, 0], 0.025, M.metalD, cloth); beam([0, 0, 0], [0.24, -0.22, 0], 0.025, M.metalD, cloth);
    add(tbox(0.5, 1.05, 0.09, 1), toon({ color: col }), 0, -0.78, 0, cloth);
    add(tbox(0.5, 0.18, 0.1, 1), M.white, 0, -0.42, 0, cloth, { cast: false });
    cloth.userData.k = i; anim.clothes.push(cloth); });
  stools(g, [1.8], -2.4);
}
// ----- bengkel -----
{
  const g = streetBase(sets.bengkel, '#d4d8dc'); stallFrame(g, '#3a3f4a');
  poster(g, [{ t: 'BENGKEL', size: 92 }, { t: 'UJANG', size: 100, col: '#1b4fd8' }], '#ffffff', 0, 4.85, -5.15, 4.2, 1.95);
  for (const [tx, ty, tz] of [[-2.2, 0.45, -3.6], [-2.2, 1.32, -3.6], [-1.25, 0.45, -3.8], [2.3, 0.45, -3.7]]) {
    const tire = add(new THREE.TorusGeometry(0.42, 0.17, 12, 24), M.dark, tx, ty, tz, g);
    const hub = add(new THREE.CylinderGeometry(0.3, 0.3, 0.12, 18), M.metal, tx, ty, tz, g); hub.rotation.x = Math.PI / 2; }
  poster(g, [{ t: 'FREE', size: 130 }], '#ffd83d', -2.2, 1.32, -3.38, 0.95, 0.6); // stiker ban
  add(tbox(0.85, 0.95, 0.7, 1), toon({ color: '#c0302c' }), 1.35, 0.48, -3.9, g); // kompresor
  const tank = add(new THREE.CylinderGeometry(0.34, 0.34, 0.95, 16), M.metal, 1.35, 1.25, -3.9, g); tank.rotation.z = Math.PI / 2;
  // motor parkir sederhana
  const motor = new THREE.Group(); motor.position.set(0.9, 0, -2.5); g.add(motor); anim.motor = motor;
  for (const dx of [-0.75, 0.75]) { const w = add(new THREE.TorusGeometry(0.34, 0.11, 10, 22), M.dark, dx, 0.45, 0, motor);
    const hub = add(new THREE.CylinderGeometry(0.2, 0.2, 0.1, 14), M.metal, dx, 0.45, 0, motor); hub.rotation.x = Math.PI / 2; }
  add(tbox(1.35, 0.34, 0.42, 1), toon({ color: '#2b6cb8' }), 0, 0.88, 0, motor);
  add(tbox(0.85, 0.16, 0.4, 1), M.dark, -0.18, 1.14, 0, motor);
  beam([0.62, 0.95, 0], [0.82, 1.45, 0], 0.045, M.metalD, motor);
  beam([0.55, 1.48, 0], [1.1, 1.48, 0], 0.04, M.metalD, motor);
  const lampM = add(new THREE.SphereGeometry(0.14, 12, 10), M.yellow, 0.88, 1.3, 0, motor, { cast: false });
}
// ----- warung Sari laris / stok habis -----
{
  const g = streetBase(sets.sari); stallFrame(g, '#c0302c', 0, -4.4, 5.2);
  poster(g, [{ t: 'MAKAN DI SINI', size: 72, col: '#1b4fd8' }, { t: 'DIJAMIN', size: 92 }, { t: 'KENYANG!', size: 92, col: '#1b4fd8' }], '#ffd83d', 0, 5.0, -5.2, 4.9, 2.25);
  etalase(g, -0.9, -3.85, ['#e8a33a', '#7ab85e', '#c96a2a', '#e88aa0', '#f4c95d', '#a83a4a', '#5d8a3a', '#e86a17']);
  sign(g, [{ t: 'STOK HABIS', size: 118, col: '#ffffff' }, { t: 'BESOK LAGI YA', size: 92, col: '#ffd83d' }], '#2c3038', 1.52, 2.35, -4.6, 1.55, 1.0);
  stools(g, [-1.7, 0, 1.7], -2.1);
  steamAt(g, 0.72, 1.6, -3.85);
  add(new THREE.CylinderGeometry(0.34, 0.3, 0.4, 16), M.metal, 0.72, 1.28, -3.85, g);
}
// ----- malam mampir -----
{
  const g = streetBase(sets.night, '#6a6e8c'); stallFrame(g, '#8a2a2a', 0, -4.4, 5.2);
  poster(g, [{ t: 'MAKAN DI SINI', size: 72, col: '#1b4fd8' }, { t: 'DIJAMIN KENYANG!', size: 66 }], '#ffd83d', 0.32, 5.0, -5.2, 4.35, 2.05);
  poster(g, [{ t: 'SHOW', size: 110, col: '#ffffff' }], '#5a3b8a', -2.32, 3.1, -5.3, 1.3, 0.82); // spanduk pertunjukan kecil kalah rame
  etalase(g, -0.9, -3.85, ['#e8a33a', '#7ab85e', '#c96a2a', '#e88aa0', '#f4c95d', '#a83a4a', '#5d8a3a', '#e86a17']);
  for (let i = 0; i < 7; i++) { const bulb = add(new THREE.SphereGeometry(0.14, 12, 10), M.windowLit, -2.4 + i * 0.8, 3.78 - Math.abs(i - 3) * 0.05, -3.35, g, { cast: false });
    bulb.userData.ndSkip = true; }
  beam([-2.6, 3.9, -3.35], [2.6, 3.9, -3.35], 0.02, M.dark, g);
  anim.lamp = add(new THREE.SphereGeometry(0.17, 14, 11), M.windowLit, 2.9, 3.3, -3.6, g, { cast: false });
  add(new THREE.CylinderGeometry(0.05, 0.07, 3.3, 8), M.metalD, 2.9, 1.65, -3.6, g);
  stools(g, [-1.2, 0.6], -2.0);
  const moon = add(new THREE.SphereGeometry(0.9, 18, 14), new THREE.MeshBasicMaterial({ color: '#fff3c4' }), 6.5, 8.5, -30, g, { cast: false });
  moon.userData.ndSkip = true;
}
// ---------- cards ----------
const CW = 1200, CH = 2000, CM = 2.25; // canvas px, card height in metres (design 600x1000 -> 2.25 m)
const cardGeo = new THREE.PlaneGeometry(CM * 0.6, CM); cardGeo.translate(0, CM / 2 - CM * 0.025, 0);
const blobTex = P.tex(P.radial('20,14,30', 0.6));
class Card {
  constructor(scale = 1) {
    [this.c, this.g] = (() => { const c = document.createElement('canvas'); c.width = CW; c.height = CH; return [c, c.getContext('2d')]; })();
    this.t = new THREE.CanvasTexture(this.c); this.t.colorSpace = THREE.SRGBColorSpace; this.t.anisotropy = 4;
    this.mat = new THREE.MeshBasicMaterial({ map: this.t, transparent: true, alphaTest: 0.02, side: THREE.DoubleSide, fog: true });
    this.mesh = new THREE.Mesh(cardGeo, this.mat); this.mesh.userData.nd = cardNd(this.t); this.mesh.castShadow = true;
    this.mesh.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: this.t, alphaTest: 0.5 });
    this.blob = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, fog: true }));
    this.blob.rotation.x = -Math.PI / 2; this.blob.userData.ndSkip = true; this.blob.renderOrder = 1;
    scene.add(this.mesh); scene.add(this.blob); this.key = ''; this.mesh.visible = this.blob.visible = false;
  }
  draw(key, fn) {
    if (key === this.key) return; this.key = key;
    const g = this.g; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, CW, CH); g.setTransform(CW / 600, 0, 0, CH / 1000, 0, 0);
    const p = new T.Pen(g); fn(p); this.t.needsUpdate = true;
  }
}
const cards = []; const getCard = (i) => cards[i] || (cards[i] = new Card());

// ---------- render targets & post ----------
const rtColor = new THREE.WebGLRenderTarget(W, H, { samples: 4, type: THREE.HalfFloatType });
const rtNd = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
const rtInk = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType });
const fsCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), fsGeo = new THREE.PlaneGeometry(2, 2);
const fs = (mat) => { const s = new THREE.Scene(); s.add(new THREE.Mesh(fsGeo, mat)); return s; };
const inkU = { col: { value: rtColor.texture }, nd: { value: rtNd.texture }, res: { value: new THREE.Vector2(W, H) }, px: { value: 1.6 }, fogCol: { value: new THREE.Color() },
  sat: { value: 1.08 }, lift: { value: new THREE.Color(0, 0, 0) }, gain: { value: new THREE.Color(1, 1, 1) }, vig: { value: 0.22 }, flash: { value: 0 } };
const inkScene = fs(new THREE.ShaderMaterial({ uniforms: inkU, vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`,
  fragmentShader: `uniform sampler2D col, nd; uniform vec2 res; uniform float px, sat, vig, flash; uniform vec3 fogCol, lift, gain; varying vec2 vUv;
  float edgeAt(vec2 uv, float r){
    vec4 c = texture2D(nd, uv); if (dot(c.rgb,c.rgb) < .01) return 0.; float d = c.a; vec3 n = c.rgb*2.-1.;
    float e = 0.; float rr = r * clamp(7./d, .62, 1.25);
    for (int i=0;i<16;i++){ float a = float(i)*.785398 + (i>7 ? .39 : 0.); float k = i>7 ? .5 : 1.;
      vec2 o = vec2(cos(a), sin(a))*rr*k/res; vec4 s = texture2D(nd, uv+o);
      float ds = s.a; bool card = dot(s.rgb,s.rgb) < .01;
      if (card && ds > 0.) continue;            // character cards: never outlined by the world ink
      if (card) ds = 1e4;                        // sky
      vec3 ns = s.rgb*2.-1.;
      e = max(e, smoothstep(.006, .02, (ds - d)/d));                           // depth jump, near side only
      if (!card && abs(ds-d)/d < .06) e = max(e, smoothstep(.88, .72, dot(n, ns)) * .9); // crease
    }
    return e * (1. - smoothstep(140., 520., d)*.8);
  }
  void main(){
    vec3 c = texture2D(col, vUv).rgb;
    float e = edgeAt(vUv, px);
    c = mix(c, vec3(.012,.01,.014), e);
    if (flash < -0.5) c = vec3(e);
    float l = dot(c, vec3(.299,.587,.114)); c = mix(vec3(l), c, sat);
    c = c*gain + lift;
    vec2 q = vUv-.5; c *= 1. - vig*dot(q*vec2(1.,.75), q*vec2(1.,.75))*2.2;
    c = mix(c, vec3(1.), flash);
    gl_FragColor = vec4(c,1.); }` }));
const dofU = { src: { value: rtInk.texture }, nd: { value: rtNd.texture }, res: { value: new THREE.Vector2(W, H) }, focus: { value: 5 }, cinf: { value: 0 }, near: { value: 1 } };
const dofScene = fs(new THREE.ShaderMaterial({ uniforms: dofU, vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`,
  fragmentShader: `uniform sampler2D src, nd; uniform vec2 res; uniform float focus, cinf, near; varying vec2 vUv;
  float coc(vec2 uv){ float d = texture2D(nd, uv).a; if (d <= 0.) d = 2000.; float k = 1. - focus/d; return k > 0. ? cinf*k : min(-k*cinf*near, cinf*1.4); }
  void main(){
    float c0 = coc(vUv);
    if (cinf < .5 || c0 < .6) { gl_FragColor = linearToOutputTexel(vec4(texture2D(src, vUv).rgb, 1.)); return; }
    vec3 acc = vec3(0.); float wsum = 0.;
    for (int i=0;i<48;i++){ float fi = float(i); float r = sqrt((fi+.5)/48.); float a = fi*2.39996;
      vec2 o = vec2(cos(a), sin(a))*r*c0/res; float cs = coc(vUv+o);
      float w = smoothstep(r*c0-1.5, r*c0+.5, cs + .5);
      acc += texture2D(src, vUv+o).rgb*w; wsum += w; }
    gl_FragColor = linearToOutputTexel(vec4(acc/max(wsum,1e-3), 1.)); }` }));
// final copy with sRGB handled by the renderer output (we render to screen with linear->sRGB in the shader chunk)
dofScene.children[0].material.toneMapped = false;


// ---------- banner teks dialog (screen-space, gaya tag biru, teks orisinal) ----------
const bannerCanvas = document.createElement('canvas'); bannerCanvas.width = 1024; bannerCanvas.height = 360;
const bannerTex = new THREE.CanvasTexture(bannerCanvas); bannerTex.colorSpace = THREE.SRGBColorSpace;
const bannerMesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.3516),
  new THREE.MeshBasicMaterial({ map: bannerTex, transparent: true, depthTest: false, depthWrite: false, fog: false }));
bannerMesh.renderOrder = 50; bannerMesh.frustumCulled = false;
bannerMesh.userData.nd = new THREE.ShaderMaterial({ uniforms: { dep: { value: 6 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: 'uniform sampler2D map; uniform float dep; varying vec2 vUv; void main(){ if(texture2D(map,vUv).a<.5) discard; gl_FragColor=vec4(0.,0.,0.,dep); }' });
bannerMesh.userData.nd.uniforms.map = { value: bannerTex };
bannerMesh.visible = false; scene.add(bannerMesh);
let bannerKey = '';
function drawBanner(a, b) {
  const key = a + '|' + b; if (key === bannerKey) return; bannerKey = key;
  const g = bannerCanvas.getContext('2d'); g.clearRect(0, 0, 1024, 360);
  const tag = (inset) => { g.beginPath(); g.moveTo(28 + inset, 28 + inset); g.lineTo(852 - inset, 28 + inset); g.lineTo(996 - inset, 180); g.lineTo(852 - inset, 332 - inset); g.lineTo(28 + inset, 332 - inset); g.closePath(); };
  tag(0); g.fillStyle = '#17203a'; g.fill();
  tag(17); g.fillStyle = '#1b4fd8'; g.fill();
  g.textAlign = 'left'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  const fit = (t, maxW, size) => { g.font = '900 ' + size + 'px Arial, sans-serif'; while (g.measureText(t).width > maxW && size > 40) { size -= 6; g.font = '900 ' + size + 'px Arial, sans-serif'; } return size; };
  if (b) { fit(a, 760, 118); g.fillStyle = '#ffffff'; g.fillText(a, 72, 112);
           fit(b, 760, 118); g.fillStyle = '#ffd83d'; g.fillText(b, 72, 238); }
  else { fit(a, 780, 132); g.fillStyle = '#ffffff'; g.fillText(a, 72, 182); }
  bannerTex.needsUpdate = true;
}
function placeBanner(W_, C, D) {
  if (!W_.banner) { bannerMesh.visible = false; return; }
  drawBanner(W_.banner[0], W_.banner[1]);
  bannerMesh.visible = true;
  const t = Math.max(0.001, W_.bannerT ?? 1);
  const dist = 5, hh = 2 * dist * Math.tan(C.fov * Math.PI / 360), hw = hh * 0.28125;
  const w = hw * 0.86 * t;                       // ~49% lebar frame, tidak menutup logo iklan
  bannerMesh.scale.set(w, w, 1);
  bannerMesh.userData.nd.uniforms.dep.value = D.focus;
  const local = new THREE.Vector3(-hw * 0.36, hh * 0.445, -dist);
  bannerMesh.position.copy(camera.localToWorld(local));
  bannerMesh.quaternion.copy(camera.quaternion);
  bannerMesh.rotateZ(-0.012);
}

// ---------- per-frame state ----------
const tmpV = new THREE.Vector3();
function applyLight(L, f) {
  hemi.color.set(L.sky); hemi.groundColor.set(L.ground); hemi.intensity = L.hemi;
  sun.color.set(L.sun); sun.intensity = L.sunI;
  scene.fog.color.set(L.fog); scene.fog.near = L.fogNear; scene.fog.far = L.fogFar;
  skyU.top.value.set(L.skyTop); skyU.hor.value.set(L.skyHor); skyU.sunCol.value.set(L.sunDisc || '#000'); skyU.sunSize.value = L.sunSize || 0;
  inkU.sat.value = L.sat; inkU.gain.value.set(L.gain || '#ffffff'); inkU.lift.value.set(L.lift || '#000000');
  
}
function placeSun(L, focus) {
  // sun direction from azimuth/elevation in world space
  const az = rx(L.az), el = rx(L.el); tmpV.set(Math.cos(el) * Math.cos(az), Math.sin(el), Math.cos(el) * Math.sin(az));
  skyU.sunDir.value.copy(tmpV);
  sun.position.copy(focus).addScaledVector(tmpV, 80); sun.target.position.copy(focus);
  const ext = L.shadowExt || 30, sc = sun.shadow.camera; sc.left = -ext; sc.right = ext; sc.top = ext; sc.bottom = -ext; sc.near = 1; sc.far = 200; sc.updateProjectionMatrix();
}

function worldState(S, f) {
  for (const n in sets) sets[n].visible = (n === S.set);
  anim.steam.forEach((s) => { const t = ((f * 0.018 + s.userData.k / 3) % 1);
    const [bx, by, bz] = s.userData.base;
    s.position.set(bx + Math.sin(f * 0.07 + s.userData.k * 2) * 0.08, by + t * 0.9, bz);
    const sc = 0.65 + t * 1.0; s.scale.set(sc, sc, sc); s.material.opacity = 0.8 * (1 - t * 0.7); });
  anim.flags.forEach((fl) => { fl.rotation.y = Math.sin(f * 0.14 + fl.userData.k * 0.9) * 0.55;
    fl.rotation.z = Math.sin(f * 0.11 + fl.userData.k) * 0.12; });
  anim.clothes.forEach((c) => { c.rotation.z = Math.sin(f * 0.06 + c.userData.k * 1.1) * 0.07; });
  if (anim.motor) anim.motor.position.y = Math.abs(Math.sin(f * 0.3)) * 0.012;
}
function drawActors(list, cam) {
  cards.forEach((c) => { c.mesh.visible = c.blob.visible = false; });
  list.forEach((a, i) => {
    const c = getCard(i);
    c.draw(a.key, a.draw);
    c.mesh.visible = true; c.mesh.position.set(a.x, a.y, a.z);
    const s = a.s || 1; c.mesh.scale.set(s * (a.flip ? -1 : 1), s, s);
    c.mesh.rotation.set(0, Math.atan2(cam.position.x - a.x, cam.position.z - a.z) + (a.yaw || 0), a.roll || 0);
    c.mat.color.set(a.tint || '#ffffff'); c.mat.opacity = a.alpha ?? 1;
    c.mesh.castShadow = a.shadow !== false;
    c.mesh.renderOrder = a.order || 2;
    if (a.blob !== false && a.y < 0.5) { c.blob.visible = true; c.blob.position.set(a.x, (a.ground ?? 0) + 0.02, a.z); c.blob.scale.set(0.95 * s, 0.6 * s, 1); }
  });
}

const helmetState = () => {};

const swapForNd = (on) => {
  scene.traverse((o) => {
    if (!o.isMesh) return;
    if (on) {
      o.userData.mat0 = o.material;
      if (o.userData.ndSkip) { o.userData.vis0 = o.visible; o.visible = false; return; }
      if (o === sky || o.userData.sky) { o.userData.vis0 = o.visible; o.visible = false; return; }
      o.material = o.userData.nd || ndMat;
    } else {
      o.material = o.userData.mat0; if (o.userData.vis0 !== undefined) { o.visible = o.userData.vis0; delete o.userData.vis0; }
    }
  });
};

window.renderFrame = (f) => {
  const S = shotAt(f), L = lightFor(S, f), C = camAt(f);
  applyLight(L, f);
  camera.position.set(...C.pos); camera.up.set(0, 1, 0); camera.lookAt(...C.look); camera.rotateZ(rx(C.roll || 0));
  camera.fov = C.fov; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  const W_ = worldAt(f); worldState(W_, f);
  placeSun(L, new THREE.Vector3(...(C.shadowAt || C.look)));
  drawActors([...actorsAt(f, T), ...fxAt(f, T)], camera);
  helmetState(W_.helmet);
  sky.position.copy(camera.position);
  placeBanner(W_, C, dofAt(f));
  // pass A: colour
  renderer.setRenderTarget(rtColor); renderer.setClearColor(0x000000, 1); renderer.clear(); renderer.render(scene, camera);
  // pass B: normal + depth
  const fog = scene.fog; scene.fog = null; const sm = renderer.shadowMap.enabled; renderer.shadowMap.enabled = false; renderer.shadowMap.autoUpdate = false;
  swapForNd(true); renderer.setRenderTarget(rtNd); renderer.setClearColor(0x000000, 0); renderer.clear(); renderer.render(scene, camera); swapForNd(false);
  scene.fog = fog; renderer.shadowMap.enabled = sm; renderer.shadowMap.autoUpdate = true;
  if (window.DEBUG_ND) { const dm = new THREE.MeshBasicMaterial({ map: rtNd.texture }); const ds = fs(dm); renderer.setRenderTarget(null); renderer.render(ds, fsCam); return true; }
  // ink + grade
  const D = dofAt(f);
  inkU.px.value = 2.5 * W / 1080; inkU.flash.value = window.DEBUG_E ? -1 : (C.flash || 0); inkU.vig.value = L.vig ?? 0.22;
  renderer.setRenderTarget(rtInk); renderer.render(inkScene, fsCam);
  // lens
  dofU.focus.value = D.focus; dofU.cinf.value = D.cinf; dofU.near.value = D.near ?? 1;
  renderer.setRenderTarget(null); renderer.render(dofScene, fsCam);
  return true;
};
window.TOTAL = TOTAL;
window.ready = true;
