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
};
M.billboard = (() => { const t = P.tex(P.adBillboard()); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return new THREE.MeshBasicMaterial({ map: t }); })();
M.signCart = signM([{ t: 'GORENGAN', size: 150, col: '#ffe9a8' }], '#8a3b1c', 1024, 320);
M.signAngkot = signM([{ t: 'DRAMAGA', size: 170, col: '#173a4d' }], '#f4c95d', 1024, 360);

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

// ---------- world : pagi di jalan Dramaga ----------
const DECK = 0;
const world = new THREE.Group(); scene.add(world);
const beam = (p1, p2, r, mat, parent = world) => {
  const a = new THREE.Vector3(...p1), b = new THREE.Vector3(...p2), d = b.clone().sub(a), len = d.length();
  const m = add(new THREE.CylinderGeometry(r, r, len, 8), mat, 0, 0, 0, parent);
  m.position.copy(a).addScaledVector(d, 0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  return m;
};
// ground layers: grass base, road, sidewalks, grass strip under billboard
const ground = add(new THREE.PlaneGeometry(220, 130), M.grass, 0, -0.08, -34, world, { cast: false }); ground.rotation.x = -Math.PI / 2;
const road = add(new THREE.PlaneGeometry(90, 10.2), M.asphalt, 0, 0, -2.0, world, { cast: false }); road.rotation.x = -Math.PI / 2;
const swF = add(new THREE.PlaneGeometry(90, 10.5), texM(P.paving(43), 38, 9), 0, 0.06, 8.3, world, { cast: false }); swF.rotation.x = -Math.PI / 2;
const swB = add(new THREE.PlaneGeometry(90, 2.8), M.sidewalk, 0, 0.06, -8.45, world, { cast: false }); swB.rotation.x = -Math.PI / 2;
add(tbox(90, 0.13, 0.22, 2), M.concrete, 0, 0.03, 3.08, world, { cast: false });   // curbs
add(tbox(90, 0.13, 0.22, 2), M.concrete, 0, 0.03, -7.08, world, { cast: false });
// lane markings: centre dashes + edge lines
for (let x = -21; x <= 21; x += 2.1) add(tbox(1.15, 0.025, 0.15, 1), M.yellow, x, 0.02, -2.1, world, { cast: false });
for (const z of [2.72, -6.72]) add(tbox(90, 0.025, 0.13, 1), M.white, 0, 0.02, z, world, { cast: false });


for (let i = 0; i < 26; i++) { const gx = -3.9 + i * 0.31, gz = i % 2 ? 3.22 : -7.0; // rumput tepi trotoar
  for (let k = 0; k < 3; k++) { const blade = add(new THREE.ConeGeometry(0.024, 0.17 + (i % 3) * 0.04, 5), k ? M.leaf : M.leafD,
    gx + (k - 1) * 0.05, 0.09, gz + (k % 2) * 0.05, world, { cast: false }); blade.rotation.z = (k - 1) * 0.3; } }

// ---------- billboard PERSEGI BESAR (board 6,0 x 5,4, centre y 6,05, z -12) ----------
const BB = { x: 0, y: 6.05, z: -12, w: 6.0, h: 5.4 };
add(tbox(BB.w + 0.3, BB.h + 0.3, 0.28, 2), M.metalD, BB.x, BB.y, BB.z, world);
{ const f = add(new THREE.PlaneGeometry(BB.w, BB.h), M.billboard, BB.x, BB.y, BB.z + 0.16, world, { cast: false }); f.userData.ndSkip = true; }
add(tbox(BB.w + 0.5, 0.18, 0.5, 1), M.dark, BB.x, BB.y + BB.h / 2 + 0.22, BB.z, world); // top rail + lamps
for (const dx of [-2.2, 0, 2.2]) { add(new THREE.CylinderGeometry(0.05, 0.05, 0.5, 6), M.metalD, BB.x + dx, BB.y + BB.h / 2 + 0.45, BB.z + 0.1, world, { cast: false });
  add(new THREE.SphereGeometry(0.13, 10, 8), M.yellow, BB.x + dx, BB.y + BB.h / 2 + 0.72, BB.z + 0.1, world, { cast: false }); }
for (const dx of [-2.2, 2.2]) {  // poles + braces + concrete feet
  add(new THREE.CylinderGeometry(0.15, 0.18, 3.5, 12), M.metal, BB.x + dx, 1.75, BB.z, world);
  add(tbox(0.9, 0.5, 0.9, 1), M.concrete, BB.x + dx, 0.25, BB.z, world);
  beam([BB.x + dx, 0.9, BB.z], [BB.x + dx * 0.4, 3.3, BB.z], 0.05, M.metalD);
  beam([BB.x + dx, 0.9, BB.z], [BB.x + dx, 0.9, BB.z - 1.6], 0.05, M.metalD);
}
beam([-2.2, 3.15, BB.z], [2.2, 3.15, BB.z], 0.06, M.metalD); // cross bar under board
for (let i = 0; i < 4; i++) add(tbox(0.62, 0.07, 0.07, 1), M.metalD, 2.2, 0.7 + i * 0.55, BB.z + 0.22, world); // foothold rungs on right pole
// snag strap on TOP-RIGHT frame corner where the doll canopy is tangled (v3)
add(tbox(0.55, 0.16, 0.1, 1), M.orange, 2.95, 8.55, BB.z + 0.22, world);
add(tbox(0.16, 0.55, 0.1, 1), M.orange, 3.08, 8.3, BB.z + 0.22, world);

for (const bx of [-2.95, -1.5, 0, 1.5, 2.95]) for (const by of [BB.y - 2.82, BB.y + 2.82]) // baut rangka
  add(new THREE.CylinderGeometry(0.045, 0.045, 0.06, 8), M.yellow, bx, by, BB.z + 0.17, world, { cast: false }).rotation.x = Math.PI / 2;
for (let i = 0; i < 5; i++) { const tx = -3.0 + i * 1.2; // rangka besi diagonal di bawah board
  beam([tx, BB.y - 2.82, BB.z - 0.1], [tx + 1.2, BB.y - 3.35, BB.z - 0.1], 0.04, M.metalD);
  beam([tx, BB.y - 3.35, BB.z - 0.1], [tx + 1.2, BB.y - 2.82, BB.z - 0.1], 0.04, M.metalD); }
beam([-3.0, BB.y - 3.35, BB.z - 0.1], [3.0, BB.y - 3.35, BB.z - 0.1], 0.05, M.metalD);
for (const dx of [-2.2, 0, 2.2]) { // lampu sorot miring ke board
  const sp = add(new THREE.CylinderGeometry(0.09, 0.14, 0.26, 10), M.dark, dx, BB.y + BB.h / 2 + 0.62, BB.z + 0.32, world, { cast: false });
  sp.rotation.x = 0.9; add(new THREE.CircleGeometry(0.085, 10), M.yellow, dx, BB.y + BB.h / 2 + 0.52, BB.z + 0.42, world, { cast: false }); }
for (const off of [-0.24, 0.24]) beam([-2.2 + off, 0.45, BB.z + 0.3], [-2.2 + off, 3.3, BB.z + 0.3], 0.035, M.metalD); // tangga servis tiang kiri
for (let i = 0; i < 8; i++) beam([-2.44, 0.65 + i * 0.36, BB.z + 0.3], [-1.96, 0.65 + i * 0.36, BB.z + 0.3], 0.028, M.metal);
const rope = add(new THREE.CylinderGeometry(0.022, 0.022, 1, 6), M.dark, 0, 0, 0, world, { cast: false });

// ---------- background: skyline, hills, clouds, planters ----------
const shopCols = ['#e8d9b8', '#d9a441', '#a8c8d8', '#e0b8a0', '#b8d8b0', '#d8b8c8'];
for (let i = 0; i < 11; i++) {
  const x = -16.5 + i * 3.3, h = 3.6 + ((i * 37) % 5) * 0.75, z = -20 - (i % 3) * 1.6;
  add(tbox(3.05, h, 2.6, 2), toon({ color: shopCols[i % shopCols.length] }), x, h / 2, z, world);
  const rf = add(tbox(3.3, 0.32, 2.9, 1), toon({ color: i % 2 ? '#8a4a3a' : '#5d6b74' }), x, h + 0.16, z, world);
  for (let wy = 0; wy < Math.floor(h / 1.5); wy++) for (let wx = -1; wx <= 1; wx++)
    add(tbox(0.55, 0.75, 0.06, 1), M.window, x + wx * 0.95, 1.15 + wy * 1.5, z + 1.34, world, { cast: false });
}
for (const [x, y, z, r, mat] of [[-30, -9, -62, 24, M.hill], [28, -11, -66, 27, M.hill], [2, -16, -78, 34, M.hillFar]]) {
  const hill = add(new THREE.SphereGeometry(r, 20, 14), mat, x, y, z, world, { cast: false }); hill.scale.y = 0.62;
}
const clouds = new THREE.Group(); world.add(clouds);
for (const [x, y, z, s] of [[-13, 13.5, -48, 1.6], [9, 15, -52, 2.0], [20, 12, -44, 1.3], [-24, 16, -55, 2.2], [0, 17.5, -58, 1.8]]) {
  const c = new THREE.Group(); c.position.set(x, y, z); clouds.add(c);
  for (const [dx, dy, r] of [[0, 0, 1.5], [-1.5, -0.25, 1.05], [1.5, -0.2, 1.15], [0.4, 0.55, 1.0]]) {
    const b = add(new THREE.SphereGeometry(r, 14, 10), M.cloud, dx, dy, 0, c, { cast: false }); b.scale.set(s, s * 0.55, s * 0.7); b.userData.ndSkip = true;
  }
}
for (const dx of [-2.95, 2.95]) { // planters with bushes on far sidewalk
  add(tbox(1.15, 0.42, 0.6, 1), M.wood, dx, 0.27, -8.3, world);
  for (const ox of [-0.32, 0.05, 0.38]) { const b = add(new THREE.SphereGeometry(0.34, 12, 10), ox === 0.05 ? M.leaf : M.leafD, dx + ox, 0.72, -8.3, world); b.scale.y = 0.85; }
}
for (const [x, z] of [[-1.85, -5.6], [1.95, -5.6]]) { // traffic cones
  add(new THREE.ConeGeometry(0.21, 0.55, 12), M.orange, x, 0.28, z, world);
  add(new THREE.CylinderGeometry(0.145, 0.17, 0.13, 12), M.white, x, 0.3, z, world);
  add(tbox(0.44, 0.06, 0.44, 1), M.orange, x, 0.03, z, world);
}


for (const [tx, tr, th] of [[-2.55, 0.6, 2.9]]) { // pohon utuh di dalam frame semua shot
  add(new THREE.CylinderGeometry(0.11, 0.16, th, 10), M.trunk, tx, th / 2, -9.6, world);
  beam([tx, th * 0.72, -9.6], [tx - tr * 0.55, th + 0.35, -9.6], 0.06, M.trunk);
  beam([tx, th * 0.78, -9.6], [tx + tr * 0.55, th + 0.4, -9.6], 0.06, M.trunk);
  for (const [ox, oy, rr] of [[0, th + tr * 0.95, tr], [-tr * 0.62, th + tr * 0.45, tr * 0.72], [tr * 0.62, th + tr * 0.5, tr * 0.75], [0, th + tr * 0.35, tr * 0.8]]) {
    const b = add(new THREE.SphereGeometry(rr, 14, 11), (ox === 0 && oy > th + tr * 0.8) ? M.leaf : M.leafD, tx + ox, oy, -9.6, world); b.scale.y = 0.88;
  }
}
for (let i = 0; i < 9; i++) { const bx = -3.6 + i * 0.9; if (Math.abs(bx) < 0.6) continue; // semak + bunga tepi trotoar jauh
  const b = add(new THREE.SphereGeometry(0.3, 10, 8), i % 2 ? M.leaf : M.leafD, bx, 0.34, -9.35, world); b.scale.y = 0.75;
  add(new THREE.SphereGeometry(0.07, 8, 6), i % 3 ? M.yellow : M.red, bx + 0.18, 0.55, -9.2, world, { cast: false });
}

// ---------- vehicles ----------
const wheel = (parent, x, y, z, r) => {
  const w = add(new THREE.CylinderGeometry(r, r, 0.2, 16), M.dark, x, y, z, parent); w.rotation.x = Math.PI / 2;
  const hub = add(new THREE.CylinderGeometry(r * 0.45, r * 0.45, 0.22, 12), M.metal, x, y, z, parent); hub.rotation.x = Math.PI / 2;
};

const shadowBlob = (parent, x, z, w, d) => { const b = add(new THREE.PlaneGeometry(w, d),
  new THREE.MeshBasicMaterial({ map: P.tex(P.radial('18,14,26', 0.55)), transparent: true, depthWrite: false }), x, 0.03, z, parent, { cast: false });
  b.rotation.x = -Math.PI / 2; b.userData.ndSkip = true; b.renderOrder = 1; return b; };
const makeCar = (col) => {
  const g = new THREE.Group(); world.add(g); const body = toon({ color: col });
  add(tbox(2.3, 0.52, 1.08, 1), body, 0, 0.56, 0, g);
  add(tbox(2.38, 0.2, 1.12, 1), body, 0, 0.36, 0, g);
  add(tbox(1.3, 0.48, 1.0, 1), body, -0.12, 1.04, 0, g);
  add(tbox(1.34, 0.34, 1.04, 1), M.window, -0.12, 1.06, 0, g);
  add(tbox(1.42, 0.1, 1.06, 1), body, -0.12, 1.32, 0, g);
  for (const dx of [-0.78, 0.78]) for (const dz of [-0.52, 0.52]) wheel(g, dx, 0.27, dz, 0.27);
  for (const dz of [-0.36, 0.36]) add(new THREE.SphereGeometry(0.1, 10, 8), M.yellow, 1.17, 0.62, dz, g, { cast: false });
  add(tbox(0.08, 0.3, 0.7, 1), M.dark, 1.18, 0.44, 0, g);
  add(tbox(0.08, 0.16, 0.8, 1), M.red, -1.18, 0.62, 0, g, { cast: false });

  shadowBlob(g, 0, 0, 2.9, 1.7);
  for (const dz of [-0.58, 0.58]) { add(tbox(0.2, 0.14, 0.06, 1), M.dark, 0.52, 1.12, dz, g, { cast: false });   // spion
    add(tbox(0.16, 0.1, 0.05, 1), M.window, 0.52, 1.12, dz + Math.sign(dz) * 0.035, g, { cast: false }); }
  add(tbox(0.03, 0.62, 0.04, 1), M.dark, 0.28, 0.72, 0.56, g, { cast: false });      // garis pintu
  add(tbox(0.2, 0.05, 0.05, 1), M.dark, 0.05, 0.88, 0.57, g, { cast: false });       // handle
  add(tbox(0.05, 0.18, 0.52, 1), M.white, 1.22, 0.42, 0, g, { cast: false });        // plat depan
  add(tbox(0.05, 0.18, 0.52, 1), M.white, -1.22, 0.44, 0, g, { cast: false });       // plat belakang
  return g;
};
const cars = [makeCar('#c0302c'), makeCar('#2b6cb8'), makeCar('#e8e2d4')];
cars.forEach((c, i) => c.position.set(-2.35 + i * 2.35, 0, -4.6));
// angkot hijau (length 3.0, side to camera, front +x, sliding door on +z side)
const angkot = new THREE.Group(); world.add(angkot);
add(tbox(3.0, 1.18, 1.35, 1), M.green, 0, 0.98, 0, angkot);
add(tbox(3.06, 0.34, 1.4, 1), M.greenD, 0, 0.42, 0, angkot);
add(tbox(2.9, 0.22, 1.3, 1), M.greenD, -0.02, 1.68, 0, angkot);
add(tbox(2.55, 0.5, 1.38, 1), M.window, -0.18, 1.32, 0, angkot);           // window band
for (let i = 0; i < 5; i++) add(tbox(0.09, 0.52, 0.05, 1), M.green, -1.32 + i * 0.57, 1.32, 0.7, angkot, { cast: false });
add(tbox(3.02, 0.16, 1.37, 1), M.yellow, 0, 0.78, 0, angkot, { cast: false }); // stripe
const angkotDoor = new THREE.Group(); angkot.add(angkotDoor);
add(tbox(0.78, 1.3, 0.06, 1), M.greenD, 0, 1.02, 0.7, angkotDoor);
add(tbox(0.62, 0.48, 0.07, 1), M.window, 0, 1.34, 0.7, angkotDoor, { cast: false });
angkotDoor.position.x = 0.95;
add(tbox(0.34, 0.58, 1.08, 1), M.window, 1.44, 1.3, 0, angkot).rotation.z = -0.16; // windshield
for (const dz of [-0.42, 0.42]) add(new THREE.SphereGeometry(0.11, 10, 8), M.yellow, 1.52, 0.72, dz, angkot, { cast: false });
add(tbox(0.14, 0.3, 1.15, 1), M.dark, 1.52, 0.42, 0, angkot);
for (const dx of [-1.05, 1.05]) for (const dz of [-0.62, 0.62]) wheel(angkot, dx, 0.33, dz, 0.33);
add(tbox(0.64, 0.26, 0.38, 1), M.yellow, 0.85, 1.92, 0, angkot);               // roof sign
{ const f = add(new THREE.PlaneGeometry(0.58, 0.2), M.signAngkot, 0.85, 1.92, 0.2, angkot, { cast: false }); f.userData.ndSkip = true; }

shadowBlob(angkot, 0, 0, 3.7, 2.0);
for (const dz of [-0.78, 0.78]) { beam([1.38, 1.25, dz * 0.8], [1.55, 1.38, dz], 0.03, M.dark, angkot);  // spion tangkai
  add(tbox(0.07, 0.3, 0.18, 1), M.dark, 1.56, 1.34, dz, angkot, { cast: false });
  add(tbox(0.04, 0.24, 0.13, 1), M.window, 1.53, 1.34, dz, angkot, { cast: false }); }
add(tbox(0.05, 0.2, 0.6, 1), M.white, 1.6, 0.42, 0, angkot, { cast: false });        // plat
add(tbox(0.22, 0.05, 0.05, 1), M.dark, 0.62, 1.0, 0.71, angkot, { cast: false });    // handle pintu
add(new THREE.CylinderGeometry(0.05, 0.05, 0.4, 8), M.metalD, -1.62, 0.24, -0.4, angkot).rotation.z = Math.PI / 2; // knalpot
angkot.position.set(-0.35, 0, -0.4);

// ---------- gerobak gorengan (width 1.3) ----------
const cart = new THREE.Group(); world.add(cart);
add(tbox(1.3, 0.78, 0.78, 1), M.wood, 0, 0.72, 0, cart);
add(tbox(1.38, 0.09, 0.86, 1), M.woodD, 0, 1.15, 0, cart);
{ const f = add(new THREE.PlaneGeometry(1.16, 0.36), M.signCart, 0, 0.72, 0.41, cart, { cast: false }); f.userData.ndSkip = true; }
const caseG = add(tbox(0.78, 0.52, 0.62, 1), M.glass, -0.2, 1.46, 0, cart, { cast: false }); caseG.userData.ndSkip = true; caseG.renderOrder = 3;
for (let i = 0; i < 12; i++) add(new THREE.SphereGeometry(0.09, 8, 7), i % 3 ? M.orange : toon({ color: '#b5793a' }), -0.48 + (i % 4) * 0.19, 1.28 + Math.floor(i / 4) * 0.15, -0.16 + (i % 2) * 0.3, cart, { cast: false });
add(new THREE.CylinderGeometry(0.24, 0.18, 0.14, 14), M.dark, 0.42, 1.26, 0.05, cart); // wok
add(new THREE.SphereGeometry(0.09, 10, 8), M.yellow, 0.42, 1.82, 0.3, cart, { cast: false }); // lamp
for (const dx of [-0.58, 0.58]) add(new THREE.CylinderGeometry(0.035, 0.035, 1.05, 6), M.woodD, dx, 1.68, 0.3, cart);
for (let i = 0; i < 6; i++) add(tbox(0.24, 0.06, 0.95, 1), i % 2 ? M.red : M.white, -0.6 + i * 0.24, 2.24, 0.02, cart).rotation.x = 0.16; // striped canopy
for (const dz of [-0.44, 0.44]) { const w = add(new THREE.TorusGeometry(0.3, 0.045, 8, 18), M.woodD, -0.35, 0.3, dz, cart);
  for (let k = 0; k < 3; k++) { const sp = add(tbox(0.05, 0.56, 0.04, 1), M.wood, -0.35, 0.3, dz, cart); sp.rotation.z = k * Math.PI / 3; } }
beam([0.62, 0.85, -0.3], [1.05, 0.55, -0.3], 0.035, M.woodD, cart); beam([0.62, 0.85, 0.3], [1.05, 0.55, 0.3], 0.035, M.woodD, cart);
add(tbox(0.07, 0.5, 0.07, 1), M.woodD, 0.55, 0.25, -0.3, cart); add(tbox(0.07, 0.5, 0.07, 1), M.woodD, 0.55, 0.25, 0.3, cart);
shadowBlob(cart, 0, 0, 2.0, 1.4);
cart.position.set(-1.45, 0, 2.3);

// ---------- tangga panjang miring ke boneka ----------
const ladder = new THREE.Group(); world.add(ladder);
const LAD = { base: [1.05, 0.06, -8.3], top: [2.18, 4.62, -11.3] }; // tangga panjang sampai kaki boneka pojok atas (v3)
for (const off of [-0.29, 0.29]) beam([LAD.base[0] + off, LAD.base[1], LAD.base[2]], [LAD.top[0] + off, LAD.top[1], LAD.top[2]], 0.045, M.metal, ladder);
for (let i = 0; i <= 15; i++) { const t = i / 15, x = LAD.base[0] + (LAD.top[0] - LAD.base[0]) * t, y = LAD.base[1] + (LAD.top[1] - LAD.base[1]) * t, z = LAD.base[2] + (LAD.top[2] - LAD.base[2]) * t;
  beam([x - 0.29, y, z], [x + 0.29, y, z], 0.032, M.metalD, ladder); }
ladder.visible = false;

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
  angkot.visible = S.angkot !== false;
  if (S.angkotX !== undefined) angkot.position.x = S.angkotX;
  angkotDoor.position.x = 0.95 - (S.angkotDoor || 0) * 0.72;
  cars.forEach((c, i) => { c.visible = !!S.cars; c.position.x = -2.35 + i * 2.35 + (S.carShift || 0); });
  cart.visible = !!S.cart;
  ladder.visible = (S.ladder || 0) > 0;
  ladder.position.x = (1 - (S.ladder || 0)) * 1.7;
  // snag rope: board TOP-RIGHT corner -> doll canopy flap (doll sway from story)
  const a = new THREE.Vector3(2.98, 8.62, -11.8), b = new THREE.Vector3((S.dollX ?? 2.62) + 0.98, (S.dollY ?? 4.78) + 3.52, -11.5);
  const d = b.clone().sub(a);
  rope.position.copy(a).addScaledVector(d, 0.5);
  rope.scale.set(1, d.length(), 1);
  rope.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  clouds.position.x = Math.sin(f * 0.0016) * 1.4;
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
