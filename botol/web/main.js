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

// ---------- world : rumah Pak Darma (fiktif) ----------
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
for (const n of ['ext', 'living', 'dining', 'kitchen', 'bedroom', 'warehouse']) { sets[n] = new THREE.Group(); world.add(sets[n]); }
const anim = { flaps: [], bills: [], fans: [], clocks: [], cars: [] };

// botol PET 3D: badan bening, label biru, tutup biru, isi air/gulungan uang
const bottle3d = (parent, x, y, z, s = 1, money = false) => {
  const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(s); parent.add(g);
  const rimM = toon({ color: '#3a6a8a' });
  const body = add(new THREE.CylinderGeometry(0.095, 0.1, 0.5, 16), M.bottleGlass, 0, 0.25, 0, g, { cast: false });
  body.userData.ndSkip = true; body.renderOrder = 3;
  const shoulder = add(new THREE.CylinderGeometry(0.04, 0.095, 0.12, 16), M.bottleGlass, 0, 0.56, 0, g, { cast: false });
  shoulder.userData.ndSkip = true; shoulder.renderOrder = 3;
  add(new THREE.CylinderGeometry(0.04, 0.04, 0.07, 12), toon({ color: '#bfe6f8' }), 0, 0.645, 0, g, { cast: false }); // leher botol terlihat
  for (const [ry, rr] of [[0.015, 0.1], [0.5, 0.096], [0.615, 0.046]]) { // ring outline dasar/bahu/leher
    const ring = add(new THREE.TorusGeometry(rr, 0.008, 6, 24), rimM, 0, ry, 0, g, { cast: false }); ring.rotation.x = Math.PI / 2; }
  if (money) for (let k = 0; k < 4; k++) add(new THREE.CylinderGeometry(0.04, 0.04, 0.19, 10), k % 2 ? M.moneyPink : M.moneyGreen, -0.048 + (k % 2) * 0.096, 0.13 + Math.floor(k / 2) * 0.22, 0, g, { cast: false });
  else add(new THREE.CylinderGeometry(0.088, 0.092, 0.49, 16), toon({ color: '#9fd4f2' }), 0, 0.255, 0, g, { cast: false }); // air penuh sampai bahu, tanpa undakan
  add(new THREE.CylinderGeometry(0.102, 0.102, 0.15, 16, 1, true), M.labelBlue, 0, 0.26, 0, g, { cast: false }); // label polos
  add(new THREE.CylinderGeometry(0.05, 0.05, 0.085, 14), M.capBlue, 0, 0.705, 0, g, { cast: false }); // tutup nempel di leher
  add(new THREE.CylinderGeometry(0.052, 0.052, 0.018, 14), toon({ color: '#0d2f6e' }), 0, 0.67, 0, g, { cast: false }); // ring segel tutup
  return g;
};
// kardus coklat lakban + label AIR MINERAL, flap bisa membuka
const cardboard = (parent, x, y, z, w = 0.95, h = 0.62, d = 0.7, openable = false) => {
  const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g);
  add(tbox(w, h, d, 1), M.cardboard, 0, h / 2, 0, g);
  add(tbox(w + 0.02, 0.07, 0.16, 1), M.tape, 0, h - 0.02, 0, g, { cast: false });
  add(tbox(0.16, 0.07, d + 0.02, 1), M.tape, 0, h - 0.02, 0, g, { cast: false });
  const lab = add(new THREE.PlaneGeometry(w * 0.78, h * 0.42), M.signBox, 0, h * 0.52, d / 2 + 0.012, g, { cast: false });
  lab.userData.ndSkip = true;
  if (openable) for (const sd of [-1, 1]) {
    const pivot = new THREE.Group(); pivot.position.set(sd * w / 2, h, 0); g.add(pivot);
    add(tbox(w / 2, 0.035, d, 1), M.cardboardL, -sd * w / 4, 0.02, 0, pivot);
    pivot.userData.sd = sd; anim.flaps.push(pivot);
  }
  return g;
};
const makeCar = (parent, col, x, z, s = 1) => {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g);
  const body = toon({ color: col });
  add(tbox(2.3, 0.52, 1.08, 1), body, 0, 0.56, 0, g); add(tbox(2.38, 0.2, 1.12, 1), body, 0, 0.36, 0, g);
  add(tbox(1.3, 0.48, 1.0, 1), body, -0.12, 1.04, 0, g); add(tbox(1.34, 0.34, 1.04, 1), M.window, -0.12, 1.06, 0, g);
  add(tbox(1.42, 0.1, 1.06, 1), body, -0.12, 1.32, 0, g);
  for (const dx of [-0.78, 0.78]) for (const dz of [-0.52, 0.52]) {
    const w = add(new THREE.CylinderGeometry(0.27, 0.27, 0.2, 16), M.dark, dx, 0.27, dz, g); w.rotation.x = Math.PI / 2;
    const hub = add(new THREE.CylinderGeometry(0.12, 0.12, 0.22, 12), M.metal, dx, 0.27, dz, g); hub.rotation.x = Math.PI / 2;
  }
  for (const dz of [-0.36, 0.36]) add(new THREE.SphereGeometry(0.1, 10, 8), M.yellow, 1.17, 0.62, dz, g, { cast: false });
  add(tbox(0.08, 0.16, 0.8, 1), M.red, -1.18, 0.62, 0, g, { cast: false });
  add(tbox(0.05, 0.18, 0.52, 1), M.white, 1.22, 0.42, 0, g, { cast: false });
  for (const dz of [-0.58, 0.58]) add(tbox(0.2, 0.14, 0.06, 1), M.dark, 0.52, 1.12, dz, g, { cast: false });
  shadowBlob(g, 0, 0, 2.9, 1.7);
  return g;
};
const interior = (g, wallCol, floorMat, fanX = 0, clockX = 2.35, showWindow = true) => {
  const fl = add(new THREE.PlaneGeometry(26, 22), floorMat, 0, 0, -1, g, { cast: false }); fl.rotation.x = -Math.PI / 2;
  add(tbox(16, 7.5, 0.3, 2), toon({ color: wallCol }), 0, 3.75, -6.6, g, { cast: false });
  add(tbox(16, 0.35, 0.34, 1), M.woodD, 0, 0.18, -6.42, g, { cast: false }); // skirting
  for (const sd of [-1, 1]) { const sw = add(tbox(0.3, 7.5, 14, 2), toon({ color: wallCol }), sd * 5.6, 3.75, -0.5, g, { cast: false }); }
  // jendela bersih + tirai terbaca di sisi luar kaca + rel tirai + mobil lewat di luar
  if (showWindow) {
    add(tbox(2.2, 2.4, 0.12, 1), M.woodD, -2.35, 3.3, -6.4, g, { cast: false }); // kusen
    add(tbox(1.95, 2.15, 0.06, 1), M.window, -2.35, 3.3, -6.36, g, { cast: false }); // kaca
    add(tbox(0.08, 2.15, 0.08, 1), M.woodD, -2.35, 3.3, -6.3, g, { cast: false });
    add(tbox(1.95, 0.08, 0.08, 1), M.woodD, -2.35, 3.3, -6.3, g, { cast: false });
    add(tbox(2.45, 0.1, 0.22, 1), M.woodD, -2.35, 2.06, -6.32, g, { cast: false }); // ambang jendela
    // mobil merah di jendela DIHAPUS atas arahan bal: jendela bersih, tirai tetap terbaca
    const rod = add(new THREE.CylinderGeometry(0.035, 0.035, 3.5, 10), M.metalD, -2.35, 4.66, -6.18, g, { cast: false }); rod.rotation.z = Math.PI / 2; // rel tirai
    for (const sd of [-1, 1]) add(new THREE.SphereGeometry(0.075, 10, 8), M.yellow, -2.35 + sd * 1.78, 4.66, -6.18, g, { cast: false }); // ujung rel
    const foldL = toon({ color: '#c45a6a' }), foldD = toon({ color: '#7e2a38' });
    for (const sd of [-1, 1]) { // panel tirai di luar kusen, tidak menutup kaca
      const px = -2.35 + sd * 1.38;
      for (let k = 0; k < 4; k++) { const fold = add(tbox(0.13, 2.62, 0.09, 1), k % 2 ? foldL : foldD, px - 0.2 + k * 0.135, 3.3, -6.2 + (k % 2) * 0.035, g, { cast: false }); fold.rotation.z = sd * 0.015; }
      add(tbox(0.56, 0.14, 0.12, 1), foldD, px, 4.56, -6.18, g, { cast: false }); // kepala tirai di rel
      add(tbox(0.56, 0.1, 0.12, 1), foldD, px, 2.02, -6.18, g, { cast: false }); // kelim bawah
      add(tbox(0.58, 0.09, 0.14, 1), M.yellow, px, 2.85, -6.16, g, { cast: false }); // pita pengikat tirai
    }
  }
  // jam dinding jarum jalan (posisi per ruangan, tidak bertumpuk elemen lain)
  const clock = new THREE.Group(); clock.position.set(clockX ?? 99, 4.15, -6.38); g.add(clock);
  const face = add(new THREE.CylinderGeometry(0.42, 0.42, 0.07, 24), M.white, 0, 0, 0, clock, { cast: false }); face.rotation.x = Math.PI / 2;
  const rim = add(new THREE.TorusGeometry(0.42, 0.045, 8, 28), M.woodD, 0, 0, 0.03, clock, { cast: false });
  for (let k = 0; k < 12; k++) add(new THREE.SphereGeometry(0.03, 8, 6), M.dark, Math.sin(k * Math.PI / 6) * 0.34, Math.cos(k * Math.PI / 6) * 0.34, 0.05, clock, { cast: false });
  const clockH = new THREE.Group(), clockM = new THREE.Group(); clock.add(clockH, clockM); anim.clocks.push([clockH, clockM]);
  add(tbox(0.05, 0.24, 0.03, 1), M.dark, 0, 0.1, 0.06, clockH, { cast: false });
  add(tbox(0.035, 0.36, 0.03, 1), M.red, 0, 0.15, 0.07, clockM, { cast: false });
  // plafon + balok: titik pasang kipas/lampu jelas, tidak ada yang melayang
  add(tbox(11.4, 0.16, 4.2, 1), M.cream, 0, 5.86, -4.55, g, { cast: false }); // panel plafon, tepi depan jauh dari kamera
  if (fanX !== null) {
    // kipas langit-langit: canopy nempel balok, batang pendek, hub + kubah lampu menyatu, 3 baling proporsional
    const fan = new THREE.Group(); fan.position.set(fanX, 5.16, -4.0); g.add(fan);
    const canopy = add(new THREE.CylinderGeometry(0.09, 0.16, 0.16, 12), M.metalD, 0, 0.54, 0, fan, { cast: false }); // nempel bawah plafon (5.78)
    add(new THREE.CylinderGeometry(0.035, 0.035, 0.5, 8), M.metalD, 0, 0.3, 0, fan, { cast: false }); // batang hub->plafon
    const rotor = new THREE.Group(); fan.add(rotor); anim.fans.push(rotor);
    add(new THREE.CylinderGeometry(0.2, 0.22, 0.17, 16), M.metalD, 0, 0, 0, rotor, { cast: false }); // hub
    const dome = add(new THREE.SphereGeometry(0.16, 14, 10), M.windowLit, 0, -0.11, 0, rotor, { cast: false }); dome.scale.y = 0.62; // lampu menyatu di hub
    for (let k = 0; k < 3; k++) {
      const holder = new THREE.Group(); holder.rotation.y = k * Math.PI * 2 / 3; rotor.add(holder);
      add(tbox(0.34, 0.045, 0.09, 1), M.metalD, 0.3, 0.02, 0, holder, { cast: false }); // lengan baling
      const bl = add(tbox(0.82, 0.05, 0.36, 1), M.wood, 0.62, 0.02, 0, holder, { cast: false });
      bl.rotation.x = 0.2; // pitch baling wajar
    }
  }
  return g;
};

// ----- eksterior rumah besar -----
{
  const g = sets.ext;
  const gr = add(new THREE.PlaneGeometry(90, 60), M.grass, 0, -0.05, -14, g, { cast: false }); gr.rotation.x = -Math.PI / 2;
  const rd = add(new THREE.PlaneGeometry(90, 7), M.asphalt, 0, 0, 5.6, g, { cast: false }); rd.rotation.x = -Math.PI / 2;
  const pv = add(new THREE.PlaneGeometry(16, 9), texM(P.paving(43), 16, 9), 0, 0.02, -1.5, g, { cast: false }); pv.rotation.x = -Math.PI / 2;
  add(tbox(9.5, 5.6, 0.6, 2), toon({ color: '#f2e4c8' }), 0, 2.8, -8.6, g); // fasad
  add(tbox(10.3, 0.5, 1.2, 1), M.woodD, 0, 5.85, -8.4, g);
  const roof = add(new THREE.ConeGeometry(6.4, 2.2, 4), toon({ color: '#8a3b2a' }), 0, 7.1, -8.6, g); roof.rotation.y = Math.PI / 4; roof.scale.z = 0.42;
  for (const dx of [-3.4, -1.7, 1.7, 3.4]) for (const dy of [1.9, 4.1]) {
    add(tbox(1.05, 1.25, 0.12, 1), M.woodD, dx, dy, -8.26, g, { cast: false });
    add(tbox(0.88, 1.08, 0.08, 1), M.windowLit, dx, dy, -8.2, g, { cast: false });
    add(tbox(0.07, 1.08, 0.09, 1), M.woodD, dx, dy, -8.16, g, { cast: false });
  }
  add(tbox(1.5, 2.9, 0.16, 1), M.woodD, 0, 1.45, -8.24, g); // pintu utama
  add(new THREE.SphereGeometry(0.09, 10, 8), M.yellow, 0.52, 1.45, -8.1, g, { cast: false });
  for (const dx of [-2.55, 2.55]) { add(new THREE.CylinderGeometry(0.17, 0.2, 3.6, 12), M.cream, dx, 1.8, -7.7, g);
    add(tbox(0.55, 0.3, 0.55, 1), M.cream, dx, 3.72, -7.7, g); add(tbox(0.55, 0.3, 0.55, 1), M.cream, dx, 0.15, -7.7, g); }
  add(tbox(6.4, 0.32, 1.7, 1), toon({ color: '#8a3b2a' }), 0, 3.95, -7.7, g); // kanopi teras
  for (const dx of [-4.6, 4.6]) { add(tbox(2.6, 3.4, 0.5, 2), toon({ color: dx < 0 ? '#d9c8a8' : '#c8d4dc' }), dx * 1.55, 1.7, -9.4, g);
    const r2 = add(new THREE.ConeGeometry(2.1, 1.2, 4), toon({ color: '#5d6b74' }), dx * 1.55, 4.0, -9.4, g); r2.rotation.y = Math.PI / 4; r2.scale.z = 0.5;
    add(tbox(0.8, 1.0, 0.1, 1), M.windowLit, dx * 1.55, 1.9, -9.1, g, { cast: false }); }
  // pagar sisi + gerbang terbuka tengah
  for (const sd of [-1, 1]) for (let i = 0; i < 7; i++) add(tbox(0.09, 1.05, 0.09, 1), M.dark, sd * (1.95 + i * 0.42), 0.52, -0.6, g, { cast: false });
  for (const sd of [-1, 1]) { add(tbox(2.9, 0.09, 0.09, 1), M.dark, sd * 2.6, 1.02, -0.6, g, { cast: false });
    add(tbox(0.34, 1.35, 0.34, 1), M.concrete, sd * 1.2, 0.67, -0.6, g);
    add(new THREE.SphereGeometry(0.17, 12, 10), M.yellow, sd * 1.2, 1.52, -0.6, g, { cast: false }); }
  anim.extCars = [makeCar(g, '#2b6cb8', -2.25, -5.1, 0.82), makeCar(g, '#c0302c', 2.25, -5.1, 0.82), makeCar(g, '#e8e2d4', 0, -5.6, 0.78)];
  for (const [tx, tz] of [[-3.6, -3.2], [3.6, -3.2]]) { add(new THREE.CylinderGeometry(0.11, 0.16, 2.6, 10), M.trunk, tx, 1.3, tz, g);
    for (const [ox, oy, rr] of [[0, 3.35, 0.85], [-0.55, 2.9, 0.6], [0.55, 2.95, 0.62]]) { const b = add(new THREE.SphereGeometry(rr, 14, 11), M.leaf, tx + ox, oy, tz, g); b.scale.y = 0.88; } }
  add(new THREE.CylinderGeometry(0.06, 0.08, 3.4, 8), M.metalD, -3.1, 1.7, 1.8, g); // lampu jalan
  beam([-3.1, 3.35, 1.8], [-2.45, 3.5, 1.8], 0.04, M.metalD, g);
  anim.streetLamp = add(new THREE.SphereGeometry(0.17, 12, 10), M.yellow, -2.4, 3.42, 1.8, g, { cast: false });
  anim.moon = add(new THREE.SphereGeometry(1.1, 18, 14), new THREE.MeshBasicMaterial({ color: '#fff3c4' }), 7.5, 10.5, -42, g, { cast: false });
  anim.moon.userData.ndSkip = true;
  for (let i = 0; i < 40; i++) { const st = add(new THREE.SphereGeometry(0.09, 6, 5), M.white, -16 + (i * 37 % 33), 7 + (i * 13 % 7), -44, g, { cast: false }); st.userData.ndSkip = true; }
  for (let i = 0; i < 8; i++) { const bx = -3.5 + i; if (Math.abs(bx) < 1.2) continue;
    const b = add(new THREE.SphereGeometry(0.32, 10, 8), i % 2 ? M.leaf : M.leafD, bx, 0.3, -1.35, g); b.scale.y = 0.75;
    add(new THREE.SphereGeometry(0.07, 8, 6), i % 3 ? M.yellow : M.red, bx + 0.18, 0.52, -1.2, g, { cast: false }); }
}
// ----- ruang tamu + brankas -----
{
  const g = interior(sets.living, '#e8dcc4', texM(P.floorTiles(21), 10, 8), 1.5);
  const rug = add(new THREE.PlaneGeometry(4.6, 3.2), toon({ color: '#a83a4a' }), 0, 0.02, -1.2, g, { cast: false }); rug.rotation.x = -Math.PI / 2;
  add(tbox(3.1, 0.75, 1.05, 1), M.sofa, 0, 0.55, -4.6, g); add(tbox(3.1, 1.0, 0.32, 1), M.sofa, 0, 1.15, -5.05, g);
  for (const sd of [-1, 1]) add(tbox(0.42, 0.62, 1.05, 1), M.sofaD, sd * 1.55, 0.85, -4.6, g);
  for (const dx of [-0.95, 0, 0.95]) add(tbox(0.82, 0.2, 0.88, 1), M.sofaD, dx, 0.98, -4.55, g, { cast: false });
  add(tbox(2.3, 1.35, 0.12, 1), M.dark, 0.55, 3.1, -6.38, g, { cast: false }); // TV, terpisah dari tirai
  add(tbox(2.12, 1.18, 0.06, 1), M.tvScreen, 0.55, 3.1, -6.3, g, { cast: false });
  // brankas
  const safe = new THREE.Group(); safe.position.set(2.75, 0, -5.2); g.add(safe);
  add(tbox(1.05, 1.35, 0.85, 1), M.metalD, 0, 0.68, 0, safe);
  add(tbox(0.88, 1.18, 0.08, 1), M.dark, 0, 0.68, 0.45, safe, { cast: false });
  const dial = add(new THREE.CylinderGeometry(0.2, 0.2, 0.09, 20), M.metal, -0.18, 0.82, 0.52, safe, { cast: false }); dial.rotation.x = Math.PI / 2;
  add(new THREE.SphereGeometry(0.07, 10, 8), M.yellow, -0.18, 0.82, 0.58, safe, { cast: false });
  beam([0.28, 0.62, 0.52], [0.28, 0.98, 0.52], 0.04, M.metal, safe);
  bottle3d(g, 2.75, 1.36, -5.2, 0.9, false); // botol di atas brankas
  add(tbox(1.7, 0.14, 0.85, 1), M.wood, 0, 0.52, -2.9, g); // meja kopi
  for (const dx of [-0.72, 0.72]) for (const dz of [-0.3, 0.3]) add(tbox(0.1, 0.52, 0.1, 1), M.woodD, dx, 0.26, -2.9 + dz, g);
  bottle3d(g, -0.45, 0.59, -2.9, 0.85, false);
  add(tbox(0.55, 0.07, 0.4, 1), M.red, 0.4, 0.63, -2.9, g, { cast: false }); // buku
  for (const dx of [-3.9, 3.9]) { add(new THREE.CylinderGeometry(0.3, 0.38, 0.55, 12), M.orange, dx, 0.28, -5.4, g);
    for (let k = 0; k < 5; k++) { const lf = add(new THREE.ConeGeometry(0.13, 0.95, 7), M.leaf, dx + Math.sin(k * 1.26) * 0.22, 0.95, -5.4 + Math.cos(k * 1.26) * 0.22, g, { cast: false }); lf.rotation.z = Math.sin(k * 1.26) * 0.45; } }
}
// ----- meja makan -----
{
  const g = interior(sets.dining, '#e2d4b8', texM(P.floorTiles(23), 10, 8), null);
  add(tbox(2.5, 0.16, 1.25, 1), M.wood, 0, 0.82, 1.55, g);
  add(tbox(2.66, 0.07, 1.4, 1), toon({ color: '#f6f0e0' }), 0, 0.93, 1.55, g, { cast: false }); // taplak
  for (const dx of [-1.05, 1.05]) for (const dz of [-0.45, 0.45]) add(tbox(0.13, 0.82, 0.13, 1), M.woodD, dx, 0.41, 1.55 + dz, g);
  for (const dx of [-0.85, 0.85]) { add(tbox(0.62, 0.12, 0.58, 1), M.wood, dx, 0.52, 0.62, g);
    add(tbox(0.62, 0.95, 0.12, 1), M.wood, dx, 1.05, 0.36, g);
    for (const lx of [-0.24, 0.24]) add(tbox(0.09, 0.52, 0.09, 1), M.woodD, dx + lx, 0.26, 0.62, g); }
  anim.diningBottle = bottle3d(g, 0, 0.97, 1.55, 1.3, false); // botol air beneran, hero final
  for (const dx of [-0.8, 0.8]) { const plate = add(new THREE.CylinderGeometry(0.3, 0.22, 0.06, 18), M.white, dx, 0.99, 1.75, g, { cast: false });
    const rice = add(new THREE.SphereGeometry(0.19, 12, 9), M.white, dx - 0.05, 1.05, 1.75, g, { cast: false }); rice.scale.y = 0.55;
    const veg = add(new THREE.SphereGeometry(0.13, 10, 8), M.green, dx + 0.16, 1.04, 1.68, g, { cast: false }); veg.scale.y = 0.6; }
  add(tbox(1.5, 1.05, 0.14, 1), M.woodD, 2.2, 2.92, -6.4, g, { cast: false }); // lukisan di dinding kosong kanan, terpisah jendela/tirai/jam
  add(tbox(1.36, 0.9, 0.08, 1), toon({ color: '#7ab8d8' }), 2.2, 2.92, -6.32, g, { cast: false });
  // isi lukisan terkunci di dalam kanvas (x 1.52..2.88, y 2.47..3.37) dengan margin semua sisi
  const sunP = add(new THREE.SphereGeometry(0.17, 14, 10), M.yellow, 1.82, 3.12, -6.26, g, { cast: false }); sunP.scale.z = 0.25;
  for (const dx of [1.92, 2.42]) { const hillP = add(new THREE.SphereGeometry(0.32, 14, 10), M.leaf, dx, 2.68, -6.26, g, { cast: false }); hillP.scale.set(1.1, 0.48, 0.25); }
  add(tbox(2.6, 1.05, 0.55, 1), M.wood, 2.9, 0.53, -5.9, g); // bufet
  bottle3d(g, 2.35, 1.06, -5.9, 0.9, false); bottle3d(g, 3.45, 1.06, -5.9, 0.9, false);
}
// ----- dapur -----
{
  const g = interior(sets.kitchen, '#d8e4dc', texM(P.floorTiles(25), 10, 8), 1.5, 3.95);
  add(tbox(5.6, 1.05, 0.95, 1), toon({ color: '#e8e2d4' }), 0, 0.53, -5.7, g);
  add(tbox(5.75, 0.12, 1.05, 1), M.dark, 0, 1.11, -5.7, g, { cast: false });
  for (let i = 0; i < 5; i++) { add(tbox(0.95, 0.8, 0.06, 1), toon({ color: '#2e7f86' }), -2.15 + i * 1.08, 0.55, -5.2, g, { cast: false });
    add(new THREE.SphereGeometry(0.05, 8, 6), M.metal, -1.78 + i * 1.08, 0.55, -5.15, g, { cast: false }); }
  for (let i = 0; i < 3; i++) add(tbox(1.15, 1.15, 0.55, 1), toon({ color: '#2e7f86' }), 0.05 + i * 1.25, 3.6, -6.15, g, { cast: false }); // kabinet atas terpisah dari jendela/tirai
  add(tbox(1.15, 2.5, 0.95, 1), M.metal, 3.6, 1.25, -5.7, g); // kulkas
  add(tbox(0.08, 0.7, 0.08, 1), M.metalD, 3.12, 1.55, -5.18, g, { cast: false });
  for (const dx of [-0.5, 0.35]) { const burner = add(new THREE.CylinderGeometry(0.26, 0.26, 0.05, 16), M.dark, dx, 1.2, -5.7, g, { cast: false }); }
  const pot = add(new THREE.CylinderGeometry(0.3, 0.26, 0.34, 16), M.metal, -0.5, 1.4, -5.7, g);
  add(new THREE.CylinderGeometry(0.32, 0.32, 0.06, 16), M.metalD, -0.5, 1.6, -5.7, g, { cast: false });
  anim.steam = [];
  for (let k = 0; k < 3; k++) { const s = add(new THREE.SphereGeometry(0.13, 10, 8), M.white, -0.5, 1.85 + k * 0.3, -5.7, g, { cast: false }); s.userData.ndSkip = true; anim.steam.push(s); }
  bottle3d(g, 1.6, 1.17, -5.6, 0.9, false); bottle3d(g, 2.05, 1.17, -5.75, 0.9, false);
  add(tbox(1.6, 0.12, 0.8, 1), M.wood, -2.9, 0.85, -2.6, g);
  for (const dx of [-3.55, -2.25]) add(tbox(0.12, 0.85, 0.12, 1), M.woodD, dx, 0.43, -2.6, g);
}
// ----- kamar tidur -----
{
  const g = interior(sets.bedroom, '#dcd4e8', texM(P.planks(31), 8, 8), 1.5);
  add(tbox(2.7, 0.55, 3.4, 1), M.woodD, -1.4, 0.42, -4.2, g);
  add(tbox(2.55, 0.35, 3.25, 1), M.white, -1.4, 0.85, -4.2, g, { cast: false });
  add(tbox(2.55, 0.22, 2.1, 1), toon({ color: '#5a7ab8' }), -1.4, 1.0, -3.6, g, { cast: false }); // selimut
  add(tbox(2.7, 1.7, 0.22, 1), M.wood, -1.4, 1.25, -5.95, g);
  for (const dx of [-2.05, -0.75]) { const pil = add(tbox(0.95, 0.24, 0.62, 1), M.white, dx, 1.12, -5.35, g, { cast: false }); pil.rotation.x = -0.25; }
  add(tbox(1.9, 3.1, 0.8, 1), M.wood, 2.9, 1.55, -5.95, g); // lemari
  for (const sd of [-1, 1]) { add(tbox(0.82, 2.85, 0.06, 1), M.woodD, 2.9 + sd * 0.45, 1.55, -5.52, g, { cast: false });
    add(new THREE.SphereGeometry(0.06, 8, 6), M.yellow, 2.9 + sd * 0.12, 1.55, -5.46, g, { cast: false }); }
  add(tbox(0.75, 0.75, 0.6, 1), M.wood, 0.75, 0.38, -5.7, g); // nakas + lampu
  add(new THREE.CylinderGeometry(0.05, 0.09, 0.42, 10), M.metalD, 0.75, 0.97, -5.7, g, { cast: false });
  const shade = add(new THREE.ConeGeometry(0.3, 0.36, 14, 1, true), M.yellow, 0.75, 1.32, -5.7, g, { cast: false });
  bottle3d(g, 0.45, 0.76, -5.55, 0.8, false);
  const rug2 = add(new THREE.PlaneGeometry(3.6, 2.4), toon({ color: '#7a8ac8' }), 0.6, 0.02, -2.2, g, { cast: false }); rug2.rotation.x = -Math.PI / 2;
}
// ----- gudang belakang -----
{
  const g = interior(sets.warehouse, '#cfc4ae', texM(P.paving(47), 12, 9), 0, null, false);
  // Pintu gudang DI DINDING BELAKANG (dinding interior z=-6.6, muka -6.45):
  // lubang pintu gelap + kusen + ambang + engsel, daun berengsel di kusen kiri
  // membuka keluar ke arah kamera dan beristirahat diagonal di sisi kiri.
  // Tidak ada lagi daun pintu melayang di tengah tumpukan kardus.
  add(tbox(2.4, 3.7, 0.1, 1), toon({ color: '#241c14' }), 0, 1.85, -6.44, g, { cast: false }); // lubang pintu (lorong gelap)
  add(tbox(0.55, 3.7, 0.06, 1), toon({ color: '#4a3a26' }), 0.92, 1.85, -6.42, g, { cast: false }); // dinding lorong kena cahaya tipis
  for (const sd of [-1, 1]) add(tbox(0.24, 3.92, 0.26, 1), M.wood, sd * 1.32, 1.96, -6.34, g, { cast: false }); // kusen tegak kayu terang, terbaca lawan daun gelap
  add(tbox(2.88, 0.24, 0.26, 1), M.wood, 0, 3.84, -6.34, g, { cast: false }); // kusen atas
  for (const sd of [-1, 1]) add(tbox(0.09, 3.7, 0.1, 1), M.wood, sd * 1.17, 1.85, -6.34, g, { cast: false }); // trim dalam kusen
  add(tbox(2.8, 0.14, 0.55, 1), M.concrete, 0, 0.07, -6.18, g, { cast: false }); // ambang pintu
  for (const hy of [0.65, 1.85, 3.05]) add(tbox(0.16, 0.3, 0.08, 1), M.metalD, -1.24, hy, -6.3, g, { cast: false }); // plat engsel di kusen
  anim.doorPivot = new THREE.Group(); anim.doorPivot.position.set(-1.2, 0, -6.36); g.add(anim.doorPivot);
  add(tbox(2.4, 3.7, 0.13, 1), M.woodD, 1.2, 1.85, 0, anim.doorPivot);
  add(tbox(1.95, 1.45, 0.06, 1), M.wood, 1.2, 2.72, 0.09, anim.doorPivot, { cast: false }); // panel atas daun
  add(tbox(1.95, 1.25, 0.06, 1), M.wood, 1.2, 0.92, 0.09, anim.doorPivot, { cast: false }); // panel bawah daun
  add(new THREE.SphereGeometry(0.09, 10, 8), M.yellow, 2.16, 1.72, 0.16, anim.doorPivot, { cast: false }); // gagang
  add(tbox(0.2, 0.34, 0.05, 1), M.metalD, 2.16, 1.72, 0.1, anim.doorPivot, { cast: false }); // plat gagang
  // rak besi + tumpukan kardus sampai langit-langit
  for (const sd of [-1, 1]) {
    for (const dx of [0, 1.05, 2.1]) add(tbox(0.1, 5.4, 0.1, 1), M.metalD, sd * (1.55 + dx), 2.7, -5.55, g, { cast: false });
    for (let r = 0; r < 5; r++) add(tbox(3.3, 0.09, 0.95, 1), M.metal, sd * 2.6, 0.55 + r * 1.12, -5.55, g, { cast: false });
    for (let r = 0; r < 5; r++) for (let c = 0; c < 3; c++)
      cardboard(g, sd * (1.62 + c * 1.02), 0.6 + r * 1.12, -5.55, 0.94, 0.98, 0.88, false);
  }
  // tumpukan pengapit pintu (tengah dibiarkan terbuka agar lubang pintu terbaca, kardus tidak tertembus daun)
  for (const sd of [-1, 1]) for (let r = 0; r < 2; r++) cardboard(g, sd * 2.32, r * 0.94, -4.5, 0.94, 0.9, 0.85, false); // digeser keluar + diturunkan agar kusen pintu tidak tertutup
  anim.openBoxes = [];
  for (const [bx, bz] of [[-1.55, -1.9], [1.55, -1.9], [-0.55, -2.75], [0.75, -2.85]]) {
    const ob = cardboard(g, bx, 0, bz, 1.05, 0.72, 0.85, true); anim.openBoxes.push(ob);
    bottle3d(g, bx - 0.25, 0.72, bz, 0.95, true); bottle3d(g, bx + 0.22, 0.72, bz + 0.1, 0.95, true);
  }
  cardboard(g, -2.35, 0, -0.7, 1.0, 0.8, 0.85, false); cardboard(g, -2.3, 0.8, -0.75, 0.92, 0.72, 0.8, false);
  cardboard(g, 2.4, 0, -0.65, 1.0, 0.8, 0.85, false);
  bottle3d(g, 2.4, 0.8, -0.65, 1.0, true); bottle3d(g, -2.3, 1.52, -0.75, 1.0, true);
  // v5: tumpukan lorong di belakang jalur digiring (z=0.9, rombongan z~3.0) untuk parallax
  // tracking menyamping; hanya tampil di wide shot ditangkap (worldState walkLane), tengah
  // dibiarkan terbuka agar pintu + gunungan terbaca saat rombongan melintas di depannya.
  anim.walkLane = new THREE.Group(); anim.walkLane.visible = false; g.add(anim.walkLane);
  for (const [lx, rows] of [[-2.45, 2], [-1.25, 1], [1.25, 2], [2.45, 1]]) {
    for (let r = 0; r < rows; r++) cardboard(anim.walkLane, lx, r * 0.9, 0.9, 0.98, 0.88, 0.85, false);
    bottle3d(anim.walkLane, lx - 0.22, rows * 0.9, 0.9, 0.95, true);
    bottle3d(anim.walkLane, lx + 0.2, rows * 0.9, 0.98, 0.95, true);
  }
  // lampu gudang menyatu di hub kipas plafon (tidak ada bohlam gantung terpisah)
  // gunungan gulungan uang (tumbuh saat twist)
  anim.pile = new THREE.Group(); anim.pile.position.set(0, 0, -0.9); g.add(anim.pile);
  const mound = add(new THREE.ConeGeometry(1.12, 1.55, 22), M.moneyGreen, 0, 0.75, 0, anim.pile);
  for (let k = 0; k < 46; k++) { const a = k * 2.399, rr = 0.25 + (k % 9) * 0.13, yy = Math.max(0.1, 1.5 - rr * 1.12);
    const roll = add(new THREE.CylinderGeometry(0.105, 0.105, 0.4, 10), k % 3 ? M.moneyGreen : M.moneyPink,
      Math.cos(a) * rr, yy, Math.sin(a) * rr * 0.72, anim.pile, { cast: false });
    roll.rotation.set(Math.sin(k * 1.7) * 0.9, k, Math.cos(k * 2.3) * 0.9); }
  for (let k = 0; k < 34; k++) { const bill = add(new THREE.PlaneGeometry(0.42, 0.2), k % 2 ? M.billGreen : M.billPink,
      Math.cos(k * 1.9) * 0.8, 0.35 + (k % 7) * 0.17, Math.sin(k * 1.9) * 0.55, anim.pile, { cast: false });
    bill.rotation.set(-0.7 + (k % 3) * 0.3, k * 0.8, 0.2); bill.userData.ndSkip = true; }
  // uang beterbangan (hidup saat twist)
  for (let k = 0; k < 16; k++) { const bill = add(new THREE.PlaneGeometry(0.4, 0.19), k % 2 ? M.billPink : M.billGreen, 0, -5, 0, g, { cast: false });
    bill.material = bill.material.clone(); bill.material.side = THREE.DoubleSide; bill.userData.ndSkip = true; bill.userData.k = k; anim.bills.push(bill); }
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
  anim.fans.forEach((r, i) => { r.rotation.y = f * 0.17 + Math.sin(f * 0.011 + i * 1.7) * 0.35 + i * 1.3; });
  anim.clocks.forEach(([h, m]) => { m.rotation.z = -f * 0.021; h.rotation.z = -2.1 - f * 0.0018; });
  anim.cars.forEach((c, i) => { c.position.x = -2.82 + ((f * 0.03 + i * 0.37) % 0.94); }); // rentang gerak terkunci di dalam kaca jendela (x -3.33..-1.37)
  if (anim.doorPivot) { anim.doorPivot.rotation.y = -(S.door || 0) * 1.92; anim.doorPivot.visible = true; } // pintu bagian tetap dinding belakang, konsisten semua shot gudang
  anim.flaps.forEach((p, i) => { const t = Math.max(0, Math.min(1, (S.flap || 0) * 1.6 - i * 0.12)); p.rotation.z = p.userData.sd * t * 2.25; });
  if (anim.pile) { const s = Math.max(0.001, (S.pile || 0) * 1.3); anim.pile.scale.set(s, s, s); anim.pile.visible = (S.pile || 0) > 0.02; }
  if (anim.walkLane) anim.walkLane.visible = (S.walkLane || 0) > 0;
  anim.bills.forEach((b) => { const k = b.userData.k, on = (S.flutter || 0) > 0;
    b.visible = on; if (!on) return;
    const ph = f * 0.045 + k * 1.37;
    b.position.set(Math.sin(ph * 1.3 + k) * 1.55, 1.3 + Math.sin(ph * 2.1) * 0.75 + (k % 4) * 0.22, -0.55 + Math.cos(ph + k) * 0.8);
    b.rotation.set(ph * 2.2, ph * 1.7, ph); });
  if (anim.steam) anim.steam.forEach((s, k) => { const t = ((f * 0.02 + k / 3) % 1); s.position.y = 1.8 + t * 0.85; s.position.x = -0.5 + Math.sin(f * 0.08 + k * 2) * 0.07; const sc = 0.7 + t * 0.9; s.scale.set(sc, sc, sc); });
  if (anim.diningBottle) anim.diningBottle.rotation.z = Math.sin(f * 0.06) * 0.022;
  if (anim.streetLamp) anim.streetLamp.material = M.yellow;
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
