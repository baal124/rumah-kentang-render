import * as THREE from './lib/three.module.js';
import * as T from './toon.js';
import * as P from './paint.js';
import { SHOTS, TOTAL, shotAt, camAt, dofAt, LIGHTS, lightFor, actorsAt, worldAt, fxAt } from './story.js';

const W = 1080, H = 1920;
const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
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
const signM = (lines, bg) => { const t = P.tex(P.signBoard(lines, bg)); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return new THREE.MeshBasicMaterial({ map: t }); };
const M = {
  floor: texM(P.floorTiles(21), 14, 5), wall: texM(P.wallPanel(22), 8, 1),
  teal: toon({ color: '#2e7f86' }), tealD: toon({ color: '#1d5a61' }), navy: toon({ color: '#274b73' }),
  cream: toon({ color: '#f2ead8' }), wood: toon({ color: '#8a5a34' }), woodD: toon({ color: '#5a3b2a' }),
  metal: toon({ color: '#9aa7b0' }), metalD: toon({ color: '#5d6b74' }), red: toon({ color: '#c0302c' }),
  yellow: toon({ color: '#f4c95d' }), seat: toon({ color: '#3a6ea8' }), seatB: toon({ color: '#2c5686' }),
  white: toon({ color: '#f6f8fa' }), glass: new THREE.MeshBasicMaterial({ color: '#bfe3f2', transparent: true, opacity: 0.16, depthWrite: false }),
  tarmac: toon({ color: '#8d99a2' }), grass: toon({ color: '#7aa64c' }), coffee: toon({ color: '#6b4226' }),
};
M.signDepart = signM([{ t: 'KEBERANGKATAN', size: 98 }]);
M.signCoffee = signM([{ t: 'KOPI', size: 190, col: '#f4c95d' }], '#4a2e1c');
M.signGate = signM([{ t: 'GATE 7', size: 200, col: '#f4c95d' }]);
M.boardBoarding = signM([{ t: 'GATE 7', size: 110, col: '#f4c95d' }, { t: 'BOARDING', size: 150, col: '#7ee2a0' }]);
M.boardLast = signM([{ t: 'GATE 7', size: 110, col: '#f4c95d' }, { t: 'LAST CALL', size: 150, col: '#ff9a5c' }]);
M.boardClosed = signM([{ t: 'GATE 7', size: 110, col: '#f4c95d' }, { t: 'CLOSED', size: 170, col: '#ff6b6b' }]);
M.boardDelay = signM([{ t: 'GATE 7', size: 100, col: '#f4c95d' }, { t: 'DELAY', size: 190, col: '#ff6b6b' }, { t: '3 JAM', size: 190 }]);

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

// ---------- world : airport terminal ----------
const DECK = 0;
const world = new THREE.Group(); scene.add(world);
// floor (glossy tiles) + outside tarmac/grass seen through windows
const floor = add(new THREE.PlaneGeometry(52, 15), M.floor, 0, 0, 0, world, { cast: false }); floor.rotation.x = -Math.PI / 2;
const tarmac = add(new THREE.PlaneGeometry(90, 26), M.tarmac, 0, -0.02, -20, world, { cast: false }); tarmac.rotation.x = -Math.PI / 2;
const grass = add(new THREE.PlaneGeometry(160, 40), M.grass, 0, -0.05, -52, world, { cast: false }); grass.rotation.x = -Math.PI / 2;
// back wall with big windows (z=-6.5): bottom band, top band, pillars, glass
add(tbox(52, 1.0, 0.35, 3), M.wall, 0, 0.5, -6.5, world);
add(tbox(52, 1.7, 0.35, 3), M.wall, 0, 6.15, -6.5, world);
for (let x = -24; x <= 24; x += 6) add(tbox(0.34, 4.3, 0.36, 2), M.tealD, x, 3.15, -6.5, world);
const glass = add(new THREE.PlaneGeometry(52, 4.3), M.glass, 0, 3.15, -6.62, world, { cast: false }); glass.userData.ndSkip = true; glass.renderOrder = 3;
// ceiling beams + hanging lights (kept high, never across faces)
for (let x = -20; x <= 20; x += 8) { add(tbox(0.5, 0.5, 14, 2), M.metalD, x, 6.9, 0, world, { cast: false }); }
for (let x = -12; x <= 12; x += 8) for (const z of [-2.5, 2.5]) {
  add(new THREE.CylinderGeometry(0.03, 0.03, 0.7, 6), M.metalD, x, 6.5, z, world, { cast: false });
  const lamp = add(tbox(1.5, 0.14, 0.5, 1), M.white, x, 6.12, z, world, { cast: false }); lamp.userData.ndSkip = true;
}
// columns (back row only, clear of actor lanes)
for (const x of [-19, -4, 7]) { add(new THREE.CylinderGeometry(0.26, 0.3, 6.6, 14), M.cream, x, 3.3, -5.7, world); add(new THREE.CylinderGeometry(0.36, 0.36, 0.5, 14), M.teal, x, 0.25, -5.7, world); }
// hanging signs
const hangSign = (mat, x, y, z, w, h) => {
  const g = new THREE.Group(); g.position.set(x, y, z); world.add(g);
  for (const dx of [-w / 3, w / 3]) add(new THREE.CylinderGeometry(0.025, 0.025, 1.1, 6), M.metalD, dx, h / 2 + 0.55, 0, g, { cast: false });
  add(box(w, h, 0.12), M.navy, 0, 0, 0, g);
  const f = add(new THREE.PlaneGeometry(w - 0.08, h - 0.08), mat, 0, 0, 0.07, g, { cast: false }); f.userData.ndSkip = true;
  const bk = add(new THREE.PlaneGeometry(w - 0.08, h - 0.08), mat, 0, 0, -0.07, g, { cast: false }); bk.rotation.y = Math.PI; bk.userData.ndSkip = true;
  return g;
};
// departure sign removed: it kept clipping at frame edges during tracking shots
// no hanging gate sign: status board carries GATE 7 (avoid overlap)
// plane outside the windows
const makePlane = (px) => { const plane = new THREE.Group(); plane.position.set(px, 3.95, -27); plane.scale.setScalar(0.35); world.add(plane); const fus = add(new THREE.CylinderGeometry(1.55, 1.55, 17, 20), M.white, 0, 0, 0, plane); fus.rotation.z = Math.PI / 2;
  const nose = add(new THREE.SphereGeometry(1.55, 20, 14), M.white, 8.5, 0, 0, plane); nose.scale.set(1.5, 1, 1);
  add(tbox(17, 0.55, 0.1, 2), M.teal, 0, -0.25, 1.52, plane, { cast: false });
  for (let i = 0; i < 13; i++) add(new THREE.CylinderGeometry(0.17, 0.17, 0.06, 10), M.navy, -6.5 + i * 1.15, 0.45, 1.53, plane, { cast: false }).rotation.x = Math.PI / 2;
  const tail = add(tbox(0.25, 3.4, 1.9, 1), M.teal, -8.2, 2.2, 0, plane); tail.rotation.z = 0.35;
  const wing = add(tbox(3.4, 0.18, 5.6, 1), M.metal, -0.5, -1.15, 2.2, plane); wing.rotation.y = 0.25;
  add(new THREE.CylinderGeometry(0.55, 0.55, 1.5, 14), M.metalD, 0.4, -1.9, 3.4, plane).rotation.z = Math.PI / 2;
  for (const dx of [5.5, -1, -6]) { add(new THREE.CylinderGeometry(0.09, 0.09, 1.3, 6), M.metalD, dx, -2.0, 0.6, plane); add(new THREE.SphereGeometry(0.34, 10, 8), M.metalD, dx, -2.62, 0.6, plane); }
  return plane;
};
const planeG = makePlane(9.6);
// coffee kiosk (x=-9)
const kiosk = new THREE.Group(); kiosk.position.set(-8.6, 0, -4.4); world.add(kiosk);
add(tbox(4.6, 1.15, 1.1, 2), M.wood, 0, 0.58, 0.9, kiosk);
add(tbox(4.9, 0.14, 1.35, 2), M.woodD, 0, 1.22, 0.9, kiosk);
add(tbox(4.6, 2.6, 0.7, 2), M.cream, 0, 1.3, -0.9, kiosk);
for (let i = 0; i < 3; i++) add(tbox(2.2, 0.09, 0.5, 1), M.wood, 1.05, 1.5 + i * 0.55, -0.45, kiosk);
for (let i = 0; i < 9; i++) add(new THREE.CylinderGeometry(0.11, 0.09, 0.3, 8), i % 3 ? M.white : M.yellow, 0.35 + (i % 3) * 0.55 + Math.floor(i / 3) * 0.35, 1.7 + Math.floor(i / 3) * 0.55, -0.45, kiosk);
const roofK = add(tbox(5.4, 0.16, 3.2, 2), M.teal, 0, 3.05, 0, kiosk); roofK.rotation.x = 0.1;
for (const dx of [-2.4, 2.4]) add(new THREE.CylinderGeometry(0.07, 0.07, 3.0, 8), M.woodD, dx, 1.5, 1.35, kiosk);
{ const f = add(new THREE.PlaneGeometry(2.0, 0.66), M.signCoffee, -0.15, 2.42, 1.42, kiosk, { cast: false }); f.userData.ndSkip = true; }
// gate seats: benches with solid front panel (seated legs hide behind it)
const bench = (x, z, n = 4) => {
  const g = new THREE.Group(); g.position.set(x, 0, z); world.add(g);
  add(tbox(n * 0.95, 0.5, 0.14, 1), M.metalD, 0, 0.37, 0.34, g);             // recessed front panel
  add(tbox(n * 0.95, 0.16, 0.85, 1), M.seat, 0, 0.62, 0, g);               // seat slab
  add(tbox(n * 0.95, 0.62, 0.16, 1), M.seatB, 0, 0.98, -0.42, g);          // backrest
  for (let i = 1; i < n; i++) add(tbox(0.05, 0.58, 0.05, 1), M.navy, -n * 0.475 + i * 0.95, 0.98, -0.32, g);
  return g;
};
bench(0, -3.4, 5); bench(12.05, 0.4, 4); bench(-15.5, -3.4, 4);
// gate counter + status board + sliding doors (x=15.5..18.5)
const counter = new THREE.Group(); counter.position.set(15.6, 0, -2.9); world.add(counter);
add(tbox(3.6, 1.2, 1.0, 2), M.navy, 0, 0.6, 0, counter);
add(tbox(3.85, 0.14, 1.25, 2), M.cream, 0, 1.27, 0, counter);
add(tbox(0.7, 0.5, 0.08, 1), M.metalD, 1.15, 1.62, -0.15, counter).rotation.x = -0.12;
const boards = {};
for (const [k, mat] of [['boarding', M.boardBoarding], ['last', M.boardLast], ['closed', M.boardClosed], ['delay', M.boardDelay]]) {
  const g = new THREE.Group(); g.position.set(16.6, 4.05, -3.6); world.add(g);
  add(box(3.5, 1.9, 0.14), M.navy, 0, 0, 0, g);
  const f = add(new THREE.PlaneGeometry(3.38, 1.78), mat, 0, 0, 0.08, g, { cast: false }); f.userData.ndSkip = true;
  boards[k] = g;
}
for (const dx of [-1.2, 1.2]) add(new THREE.CylinderGeometry(0.03, 0.03, 1.6, 6), M.metalD, 16.6 + dx, 5.8, -3.6, world, { cast: false });
const doorL = add(tbox(1.35, 3.4, 0.14, 2), M.teal, 17.9, 1.7, -6.25, world);
const doorR = add(tbox(1.35, 3.4, 0.14, 2), M.tealD, 19.3, 1.7, -6.25, world);
for (const d of [doorL, doorR]) { const win = add(new THREE.PlaneGeometry(0.7, 1.5), M.glass, 0, 0.45, 0.09, d, { cast: false }); win.userData.ndSkip = true; }
add(tbox(3.4, 0.35, 0.3, 1), M.metalD, 18.6, 3.58, -6.25, world);
// queue posts with belt near gate
// plants
for (const [x, z] of [[-5.8, -5.2], [5.2, -5.2]]) {
  add(new THREE.CylinderGeometry(0.42, 0.34, 0.7, 12), M.wood, x, 0.35, z, world);
  const bush = add(new THREE.SphereGeometry(0.55, 12, 10), toon({ color: '#4d8a3a' }), x, 1.05, z, world); bush.scale.y = 1.2;
}
// ojek motorbike at the entrance (parked, driver stands beside it)
const bike = new THREE.Group(); bike.position.set(-17.7, 0, -3.4); bike.rotation.y = 0.5; bike.scale.setScalar(0.85); world.add(bike);
for (const dx of [-0.85, 0.85]) { const w = add(new THREE.TorusGeometry(0.34, 0.11, 10, 20), M.metalD, dx, 0.36, 0, bike); }
add(tbox(1.5, 0.34, 0.4, 1), toon({ color: '#2b6cb8' }), -0.05, 0.72, 0, bike).rotation.z = 0.12;
add(tbox(0.95, 0.18, 0.44, 1), M.metalD, -0.35, 1.0, 0, bike);
add(new THREE.CylinderGeometry(0.05, 0.05, 0.85, 6), M.metal, 0.78, 0.95, 0, bike).rotation.z = -0.5;
add(tbox(0.08, 0.08, 0.72, 1), M.metalD, 0.98, 1.32, 0, bike);
add(new THREE.SphereGeometry(0.17, 10, 8), M.yellow, 0.92, 1.05, 0, bike);
// dynamic props: suitcase, coffee cup, spill puddle
const suitcase = new THREE.Group(); scene.add(suitcase);
add(tbox(0.58, 0.82, 0.26, 1), M.red, 0, 0.48, 0, suitcase);
add(tbox(0.6, 0.1, 0.28, 1), M.woodD, 0, 0.48, 0, suitcase);
for (const dx of [-0.16, 0.16]) add(new THREE.CylinderGeometry(0.025, 0.025, 0.55, 6), M.metal, dx, 1.12, 0, suitcase);
add(tbox(0.42, 0.07, 0.09, 1), M.metalD, 0, 1.4, 0, suitcase);
for (const dx of [-0.2, 0.2]) add(new THREE.SphereGeometry(0.09, 10, 8), M.metalD, dx, 0.09, 0, suitcase);
const cup = new THREE.Group(); scene.add(cup);
add(new THREE.CylinderGeometry(0.11, 0.085, 0.3, 14), M.white, 0, 0, 0, cup);
add(new THREE.CylinderGeometry(0.105, 0.095, 0.13, 14), toon({ color: '#b5793a' }), 0, -0.02, 0, cup);
add(new THREE.CylinderGeometry(0.12, 0.12, 0.05, 14), M.woodD, 0, 0.17, 0, cup);
const puddle = add(new THREE.CircleGeometry(0.5, 20), new THREE.MeshBasicMaterial({ color: '#6b4226', transparent: true, opacity: 0.85 }), 0, 0.015, 0, scene, { cast: false });
puddle.rotation.x = -Math.PI / 2; puddle.userData.ndSkip = true; puddle.visible = false;
// speaker on column for the announcement
add(tbox(0.34, 0.5, 0.3, 1), M.metalD, -4, 3.6, -5.25, world);
add(new THREE.CylinderGeometry(0.13, 0.17, 0.1, 12), M.navy, -4, 3.6, -5.05, world).rotation.x = Math.PI / 2;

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
  for (const k in boards) boards[k].visible = S.board === k;
  planeG.visible = !!S.plane; kiosk.visible = S.kiosk !== false; bike.visible = !!S.bike;
  doorL.position.x = 17.55 - S.door * 0.0 + (1 - S.door) * -0.0; // placeholder, set below
  doorL.position.x = 18.6 - 0.68 - (1 - S.door) * 1.15;
  doorR.position.x = 18.6 + 0.68 + (1 - S.door) * 1.15;
  if (S.suit) { suitcase.visible = true; suitcase.position.set(S.suit[0], S.suit[1], S.suit[2]); suitcase.rotation.set(S.suit[3] || 0, S.suit[4] || 0, S.suit[5] || 0); suitcase.scale.setScalar(S.suit[6] || 1); }
  else suitcase.visible = false;
  if (S.cup) { cup.visible = true; cup.position.set(S.cup[0], S.cup[1], S.cup[2]); cup.rotation.set(S.cup[3] || 0, 0, S.cup[4] || 0); }
  else cup.visible = false;
  if (S.puddle) { puddle.visible = true; puddle.position.set(S.puddle[0], 0.015, S.puddle[1]); puddle.scale.set(S.puddle[2], S.puddle[2] * 0.55, 1); }
  else puddle.visible = false;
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
  // pass A: colour
  renderer.setRenderTarget(rtColor); renderer.setClearColor(0x000000, 1); renderer.clear(); renderer.render(scene, camera);
  // pass B: normal + depth
  const fog = scene.fog; scene.fog = null; const sm = renderer.shadowMap.enabled; renderer.shadowMap.enabled = false; renderer.shadowMap.autoUpdate = false;
  swapForNd(true); renderer.setRenderTarget(rtNd); renderer.setClearColor(0x000000, 0); renderer.clear(); renderer.render(scene, camera); swapForNd(false);
  scene.fog = fog; renderer.shadowMap.enabled = sm; renderer.shadowMap.autoUpdate = true;
  if (window.DEBUG_ND) { const dm = new THREE.MeshBasicMaterial({ map: rtNd.texture }); const ds = fs(dm); renderer.setRenderTarget(null); renderer.render(ds, fsCam); return true; }
  // ink + grade
  const D = dofAt(f);
  inkU.px.value = 2.5; inkU.flash.value = window.DEBUG_E ? -1 : (C.flash || 0); inkU.vig.value = L.vig ?? 0.22;
  renderer.setRenderTarget(rtInk); renderer.render(inkScene, fsCam);
  // lens
  dofU.focus.value = D.focus; dofU.cinf.value = D.cinf; dofU.near.value = D.near ?? 1;
  renderer.setRenderTarget(null); renderer.render(dofScene, fsCam);
  return true;
};
window.TOTAL = TOTAL;
window.ready = true;
