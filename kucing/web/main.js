import * as THREE from './lib/three.module.js';
import {SHOT_DUR} from './timing.js';
const cv=document.getElementById('c'),sub=document.getElementById('sub');
const renderer=new THREE.WebGLRenderer({canvas:cv,antialias:true,preserveDrawingBuffer:true});
const SC=parseFloat(new URLSearchParams(location.search).get('s')||'1');
renderer.setSize(1080*SC,1920*SC,false);cv.style.width=(1080*SC)+'px';cv.style.height=(1920*SC)+'px';
document.getElementById('wrap').style.width=(1080*SC)+'px';document.getElementById('wrap').style.height=(1920*SC)+'px';
sub.style.fontSize=(62*SC)+'px';sub.style.bottom=(195*SC)+'px';
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;renderer.outputColorSpace=THREE.SRGBColorSpace;
const scene=new THREE.Scene();scene.background=new THREE.Color(0x8ec9e8);scene.fog=new THREE.FogExp2(0xbfe0f2,0.005);
const camera=new THREE.PerspectiveCamera(42,1080/1920,0.1,220);
{const es=new THREE.Scene();es.background=new THREE.Color(0x9fc8e8);
 const warm=new THREE.Mesh(new THREE.PlaneGeometry(10,4),new THREE.MeshBasicMaterial({color:0xffc37a}));warm.position.set(-6,4,-6);es.add(warm);
 const sky=new THREE.Mesh(new THREE.PlaneGeometry(16,8),new THREE.MeshBasicMaterial({color:0x7ab8e0}));sky.position.set(0,7,6);sky.rotation.y=Math.PI;es.add(sky);
 const pm=new THREE.PMREMGenerator(renderer);scene.environment=pm.fromScene(es,0.04).texture;}
const hemi=new THREE.HemisphereLight(0xcfe8ff,0x5a7a45,1.25);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xffe3b0,2.4);sun.position.set(-10,18,12);sun.castShadow=true;
sun.shadow.mapSize.set(1024,1024);sun.shadow.camera.left=-20;sun.shadow.camera.right=20;sun.shadow.camera.top=20;sun.shadow.camera.bottom=-20;sun.shadow.bias=-0.0005;
scene.add(sun);scene.add(sun.target);
function mulberry32(seed){let a=seed>>>0;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
const sceneRand=mulberry32(20261227);const rnd=(a,b)=>a+sceneRand()*(b-a);
function tex(w,h,fn,rx=1,ry=1){const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t;}
const woodTex=base=>tex(256,256,(g,w,h)=>{g.fillStyle=base;g.fillRect(0,0,w,h);for(let y=0;y<h;y+=32){g.fillStyle='rgba(0,0,0,.28)';g.fillRect(0,y,w,3);for(let i=0;i<36;i++){g.strokeStyle=`rgba(255,220,170,${rnd(.04,.12)})`;g.beginPath();const yy=y+rnd(4,28);g.moveTo(0,yy);g.bezierCurveTo(w*.3,yy+rnd(-3,3),w*.7,yy+rnd(-3,3),w,yy);g.stroke();}}},2,2);
const roadTex=tex(256,256,(g,w,h)=>{g.fillStyle='#8d8578';g.fillRect(0,0,w,h);for(let i=0;i<4500;i++){g.fillStyle=`rgba(${140+rnd(-40,50)},${130+rnd(-35,45)},${115+rnd(-30,40)},${rnd(.1,.3)})`;g.fillRect(rnd(0,w),rnd(0,h),rnd(1,3),rnd(1,3));}},24,3);
const grassTex=tex(256,256,(g,w,h)=>{g.fillStyle='#4a7a38';g.fillRect(0,0,w,h);for(let i=0;i<3200;i++){g.strokeStyle=`rgba(${70+rnd(0,70)},${150+rnd(0,70)},70,${rnd(.25,.65)})`;const x=rnd(0,w),y=rnd(0,h);g.beginPath();g.moveTo(x,y);g.lineTo(x+rnd(-2,2),y-rnd(3,9));g.stroke();}},22,9);
const roofTex=tex(256,128,(g,w,h)=>{g.fillStyle='#a34a32';g.fillRect(0,0,w,h);for(let x=0;x<w;x+=16){const gr=g.createLinearGradient(x,0,x+16,0);gr.addColorStop(0,'rgba(0,0,0,.45)');gr.addColorStop(.5,'rgba(255,220,190,.3)');gr.addColorStop(1,'rgba(0,0,0,.45)');g.fillStyle=gr;g.fillRect(x,0,16,h);}for(let y=0;y<h;y+=32){g.fillStyle='rgba(0,0,0,.3)';g.fillRect(0,y,w,3);}},4,2);
const batikTex=tex(256,256,(g,w,h)=>{g.fillStyle='#6b3a2a';g.fillRect(0,0,w,h);g.strokeStyle='#e8c87a';g.lineWidth=3;for(let y=0;y<4;y++)for(let x=0;x<4;x++){g.beginPath();g.arc(x*64+32,y*64+32,20,0,7);g.stroke();g.beginPath();g.arc(x*64+32,y*64+32,9,0,7);g.stroke();g.fillStyle='#d97a3a';g.beginPath();g.arc(x*64+32,y*64+32,4,0,7);g.fill();}},2,2);
const sarungTex=tex(256,256,(g,w,h)=>{g.fillStyle='#274156';g.fillRect(0,0,w,h);for(let x=0;x<w;x+=32){g.fillStyle='#3d6a8a';g.fillRect(x,0,14,h);}for(let y=0;y<h;y+=32){g.fillStyle='rgba(232,200,122,.55)';g.fillRect(0,y,w,3);}},3,1);
const weaveTex=tex(128,128,(g,w,h)=>{g.fillStyle='#c9a45c';g.fillRect(0,0,w,h);g.strokeStyle='rgba(110,80,30,.85)';g.lineWidth=3;for(let i=-h;i<w;i+=14){g.beginPath();g.moveTo(i,0);g.lineTo(i+h,h);g.stroke();g.beginPath();g.moveTo(i+h,0);g.lineTo(i,h);g.stroke();}},3,1);
const std=(c,r=0.82)=>new THREE.MeshStandardMaterial({color:c,roughness:r});
const woodM=c=>new THREE.MeshStandardMaterial({map:woodTex(c),roughness:0.82});
const M={road:new THREE.MeshPhysicalMaterial({map:roadTex,roughness:0.55,clearcoat:0.25,envMapIntensity:0.35}),
 grass:new THREE.MeshStandardMaterial({map:grassTex,roughness:0.95}),
 black:std(0x1a1c20,0.6),white:new THREE.MeshPhysicalMaterial({color:0xffffff,emissive:0x44484e,emissiveIntensity:0.28,roughness:0.34,clearcoat:0.45}),
 chrome:new THREE.MeshStandardMaterial({color:0xd8dee6,roughness:0.16,metalness:1,envMapIntensity:1.7}),
 window:new THREE.MeshPhysicalMaterial({color:0xbfe3f2,roughness:0.08,clearcoat:1,envMapIntensity:1.2}),
 roof:new THREE.MeshStandardMaterial({map:roofTex,roughness:0.65}),
 trunk:std(0x4a3524,0.95),leaf:std(0x2e6b34,0.95)};
function box(w,h,d,m,x=0,y=0,z=0,parent=scene){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o;}
function cyl(r1,r2,h,m,x=0,y=0,z=0,parent=scene,seg=20){const o=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,seg),m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o;}
function sph(r,m,x=0,y=0,z=0,parent=scene){const o=new THREE.Mesh(new THREE.SphereGeometry(r,32,24),m);o.position.set(x,y,z);o.castShadow=true;parent.add(o);return o;}
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
function limbMesh(r,m,parent){const o=new THREE.Mesh(new THREE.CapsuleGeometry(r,1,6,14),m);o.castShadow=true;parent.add(o);return o;}
function setLimb(o,a,b){const d=new THREE.Vector3().subVectors(b,a),len=Math.max(d.length()-0.001,0.001);o.scale.set(1,len,1);o.position.copy(a).addScaledVector(d,0.5);o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());}
function limb(a,b,r,m,parent){const o=limbMesh(r,m,parent);setLimb(o,a,b);return o;}
function signMesh(w,h,lines,bg,fg,border){const c=document.createElement('canvas');c.width=1024;c.height=Math.round(1024*h/w);const g=c.getContext('2d');
 g.fillStyle=bg;g.fillRect(0,0,c.width,c.height);if(border){g.strokeStyle=border;g.lineWidth=18;g.strokeRect(14,14,c.width-28,c.height-28);}
 g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';
 let fs=Math.min(c.height/(lines.length*1.28),200);g.font=`800 ${fs}px Arial`;
 const mw=Math.max(...lines.map(L=>g.measureText(L).width));if(mw>c.width-80){fs*=(c.width-80)/mw;g.font=`800 ${fs}px Arial`;}
 lines.forEach((L,i)=>g.fillText(L,c.width/2,c.height*(i+0.5)/lines.length));
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;
 const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,0.08),[M.trunk,M.trunk,M.trunk,M.trunk,new THREE.MeshStandardMaterial({map:t,roughness:0.6}),M.trunk]);
 o.castShadow=true;return o;}

// ===== kampung set =====
const OUT=new THREE.Group();scene.add(OUT);
{const grass=new THREE.Mesh(new THREE.PlaneGeometry(110,48),M.grass);grass.rotation.x=-Math.PI/2;grass.position.set(0,-0.02,-6);grass.receiveShadow=true;OUT.add(grass);
 const road=new THREE.Mesh(new THREE.PlaneGeometry(110,4.8),M.road);road.rotation.x=-Math.PI/2;road.position.set(0,0,1.2);road.receiveShadow=true;OUT.add(road);
 for(let x=-46;x<48;x+=4)box(1.7,0.02,0.17,std(0xf2ead2,0.5),x,0.012,1.2,OUT);
 // foreground grass strip + flowers (seeded)
 for(let i=0;i<90;i++){const x=rnd(-24,24),z=rnd(4.2,7.5);
  const f=sph(rnd(0.05,0.09),std([0xf28bb4,0xf6c453,0xffffff,0xe86a5e][i%4],0.7),x,rnd(0.14,0.3),z,OUT);f.castShadow=false;
  cyl(0.012,0.016,0.24,M.leaf,x,0.1,z,OUT).castShadow=false;}
 // clouds
 for(let i=0;i<7;i++){const g=new THREE.Group();g.position.set(-26+i*9+rnd(-2,2),rnd(11,16),-30-rnd(0,8));OUT.add(g);
  for(let j=0;j<5;j++){const s=sph(rnd(1.1,2.1),new THREE.MeshStandardMaterial({color:0xffffff,roughness:1,emissive:0x8899aa,emissiveIntensity:0.25}),j*1.5-3,rnd(-0.3,0.4),rnd(-0.5,0.5),g);s.scale.y=0.55;s.castShadow=false;}}
 const sd=sph(1.5,new THREE.MeshBasicMaterial({color:0xfff2c0}),-19,15,-36,OUT);sd.castShadow=false;}
function house(x,z,wall,signLines,signBg,scale=1){const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(scale);OUT.add(g);const wm=woodM(wall);
 box(5.6,0.22,4.6,wm,0,0.11,0,g);
 box(5.2,3.1,0.18,wm,0,1.77,-2.0,g);box(0.18,3.1,4.2,wm,-2.51,1.77,0,g);box(0.18,3.1,4.2,wm,2.51,1.77,0,g);
 box(5.2,3.1,0.18,wm,0,1.77,2.0,g);
 const roof=new THREE.Mesh(new THREE.ConeGeometry(4.3,1.9,4),M.roof);roof.position.y=4.25;roof.rotation.y=Math.PI/4;roof.scale.set(1.08,1,0.8);roof.castShadow=true;g.add(roof);
 const awn=box(4.6,0.08,1.5,std(0x2e7a6b,0.85),0,2.92,2.75,g);awn.rotation.x=0.3;
 // sign solid on facade header, clear of roof slope and awning
 if(signLines){const s=signMesh(3.6,0.62,signLines,signBg,'#fff7e0','#fbbf24');s.position.set(0,3.42,3.55);g.add(s);
  box(0.09,0.09,1.5,M.trunk,-1.3,3.25,2.85,g);box(0.09,0.09,1.5,M.trunk,1.3,3.25,2.85,g);box(0.09,0.09,1.5,M.trunk,-1.3,3.6,2.85,g);box(0.09,0.09,1.5,M.trunk,1.3,3.6,2.85,g);}
 box(1.05,2.25,0.09,woodM('#4a3220'),-1.15,1.35,2.12,g);sph(0.05,M.chrome,-0.78,1.35,2.2,g);
 box(1.25,1.05,0.08,M.window,1.25,2.0,2.12,g);box(0.07,1.05,0.1,M.trunk,1.25,2.0,2.15,g);box(1.25,0.07,0.1,M.trunk,1.25,2.0,2.15,g);
 box(4.8,0.16,1.5,wm,0,0.3,2.8,g); // teras
 for(const px of[-2.25,2.25])cyl(0.07,0.08,2.55,M.trunk,px,1.55,3.4,g);
 // pots with plants on teras, clear of door path
 for(const px of[-2.0,1.9,2.35]){cyl(0.2,0.15,0.34,std(0xb4532a,0.8),px,0.55,3.15,g);
  for(let i=0;i<5;i++){const lf=sph(0.14,M.leaf,px+rnd(-0.16,0.16),0.88+rnd(0,0.22),3.15+rnd(-0.14,0.14),g);lf.scale.y=0.8;}}
 return g;}
house(-8.6,-5.2,'#c9a06b',['RUMAH BU MINAH'],'#14532d',1.02);
house(8.6,-5.2,'#a8b8c4',['RUMAH PAK DARTO'],'#7c2d12',1.02);
house(-17,-5.8,'#d8b98a',null,null,0.95);house(17,-5.8,'#b8c9a8',null,null,0.95);house(0,-8.6,'#e0cfa8',null,null,0.92);
// fence between houses (pagar sengketa) at x=0, z=-1.4, low with gap center
{for(let i=0;i<13;i++){const x=-3.6+i*0.6;if(Math.abs(x)<0.35)continue;
  box(0.09,0.95,0.06,M.trunk,x,0.48,-1.4,OUT);}
 box(7.6,0.08,0.06,M.trunk,0,0.78,-1.4,OUT);box(7.6,0.08,0.06,M.trunk,0,0.34,-1.4,OUT);
 const gs=signMesh(3.4,0.66,['KAMPUNG RUKUN'],'#14532d','#ffffff','#fbbf24');gs.position.set(0,3.05,-1.32);OUT.add(gs);
 cyl(0.06,0.07,3.3,M.trunk,-1.5,1.65,-1.42,OUT);cyl(0.06,0.07,3.3,M.trunk,1.5,1.65,-1.42,OUT);}
// trees seeded per-tree
function tree(x,z,s=1,seedIndex=0,mango=false){const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(s);OUT.add(g);
 const treeRand=mulberry32(0x5eed0000+seedIndex*7919);const trnd=(a,b)=>a+treeRand()*(b-a);
 const branch=(a,dir,len,r,depth)=>{const b=a.clone().addScaledVector(dir,len);limb(a,b,r,M.trunk,g);
  if(depth<=0)return[b];let tips=[];const n=depth===3?3:2;
  for(let i=0;i<n;i++){const d=dir.clone();d.x+=trnd(-0.55,0.55);d.z+=trnd(-0.4,0.4);d.y+=trnd(-0.05,0.35);d.normalize();
   tips=tips.concat(branch(b,d,len*trnd(0.62,0.78),r*0.62,depth-1));}return tips;};
 const tips=branch(V(0,0,0),V(trnd(-0.06,0.06),1,trnd(-0.04,0.04)).normalize(),1.8,0.19,3);
 const leafGeo=new THREE.IcosahedronGeometry(0.36,0);const per=8,total=tips.length*per+38;
 const inst=new THREE.InstancedMesh(leafGeo,new THREE.MeshStandardMaterial({roughness:0.92,flatShading:true,emissive:0x16300f,emissiveIntensity:0.45}),total);
 const dummy=new THREE.Object3D(),col=new THREE.Color();let idx=0;
 const put=(cx,cy,cz,spread)=>{dummy.position.set(cx+trnd(-spread,spread),cy+trnd(-spread*0.7,spread*0.7),cz+trnd(-spread*0.8,spread*0.8));
  dummy.rotation.set(trnd(0,3),trnd(0,3),trnd(0,3));const sc=trnd(0.65,1.45);dummy.scale.set(sc,sc*trnd(0.7,0.95),sc);dummy.updateMatrix();
  inst.setMatrixAt(idx,dummy.matrix);
  const warm=THREE.MathUtils.clamp(0.5-dummy.position.x*0.3+trnd(-0.2,0.2),0,1);
  col.setHex(0x2e6b34).lerp(new THREE.Color(0x8ab84e),warm*0.6);inst.setColorAt(idx,col);idx++;};
 for(const t of tips)for(let i=0;i<per;i++)put(t.x,t.y+0.15,t.z,0.58);
 for(let i=0;i<38;i++){const a=trnd(0,Math.PI*2),rr=trnd(0.2,1.45);put(Math.cos(a)*rr,4.0+trnd(-0.8,0.9)-rr*0.22,Math.sin(a)*rr*0.7,0.3);}
 inst.count=idx;inst.castShadow=true;inst.receiveShadow=true;g.add(inst);
 if(mango)for(let i=0;i<14;i++){const a=trnd(0,Math.PI*2),rr=trnd(0.7,1.7);
  const mg=sph(0.13,std(i%2?0xf2b84b:0x9ab84e,0.55),Math.cos(a)*rr,trnd(2.7,3.9),Math.sin(a)*rr*0.7,g);mg.scale.y=1.25;}
 return g;}
tree(-13.5,-3.4,1.15,31);tree(13.5,-3.4,1.15,32);tree(-4.6,-4.2,0.95,33);tree(4.6,-4.2,0.95,34);
tree(0,-3.1,1.25,35,true); // pohon mangga tengah
tree(-21,-4.5,1.3,36);tree(21,-4.5,1.3,37);
// bench + table (makan bareng) front center, clear of fence
const tableG=new THREE.Group();tableG.position.set(0,0,2.6);OUT.add(tableG);
{const wm=woodM('#8a6a45');
 box(3.4,0.12,1.15,wm,0,0.98,0,tableG);box(0.13,0.98,0.95,wm,-1.5,0.49,0,tableG);box(0.13,0.98,0.95,wm,1.5,0.49,0,tableG);
 box(3.2,0.11,0.5,wm,0,0.55,1.05,tableG);box(0.12,0.55,0.45,wm,-1.4,0.28,1.05,tableG);box(0.12,0.55,0.45,wm,1.4,0.28,1.05,tableG);
 box(3.2,0.11,0.5,wm,0,0.55,-1.05,tableG);box(0.12,0.55,0.45,wm,-1.4,0.28,-1.05,tableG);box(0.12,0.55,0.45,wm,1.4,0.28,-1.05,tableG);
 const cloth=box(3.0,0.04,0.95,std(0xf3ead8,0.9),0,1.06,0,tableG);}
// birds (seeded positions, flap in render)
const birds=[];
for(let i=0;i<6;i++){const g=new THREE.Group();OUT.add(g);
 const bm=std(0x2a3a4a,0.8);const bd=sph(0.09,bm,0,0,0,g);bd.scale.set(1.6,0.8,0.8);
 const w1=box(0.34,0.02,0.14,bm,-0.2,0.05,0,g),w2=box(0.34,0.02,0.14,bm,0.2,0.05,0,g);
 birds.push({g,w1,w2,seed:rnd(0,20),h:rnd(7.5,10.5),sp:rnd(0.5,0.85)});}

// ===== stickman =====
const eyeM=new THREE.MeshBasicMaterial({color:0x111318});
function makePerson(o){const g=new THREE.Group();scene.add(g);if(o.scale)g.scale.setScalar(o.scale);
 const skin=M.white.clone(),cloth=o.cloth,limbM=std(0x1a1c20,0.6);
 const torso=sph(0.30,cloth,0,1.38,0,g);torso.scale.set(o.wide||0.95,1.3,0.8);
 limb(V(0,1.08,0),V(0,1.72,0),0.13,cloth,g);
 if(o.apron){const ap=box(0.52,0.78,0.06,std(0xd97706,0.8),0,1.28,0.24,g);ap.rotation.x=0.06;box(0.54,0.09,0.065,std(0xb45309,0.8),0,1.68,0.23,g);}
 if(o.skirt)cyl(0.30,0.47,0.95,o.skirt,0,0.72,0,g,24);
 if(o.sarung)cyl(0.33,0.38,0.92,new THREE.MeshStandardMaterial({map:sarungTex,roughness:0.85}),0,0.74,0,g,24);
 if(!o.skirt&&!o.sarung){const tr=cyl(0.235,0.265,0.52,std(o.pants||0x4a4238,0.95),0,0.87,0,g,20);tr.scale.z=0.82;}
 const headG=new THREE.Group();headG.position.set(0,2.08,0);g.add(headG);
 sph(0.42,skin,0,0,0,headG);
 if(o.hijab){const hm=std(o.hijab,0.85);sph(0.47,hm,0,0.07,-0.08,headG);
  const drape=cyl(0.28,0.5,0.66,hm,0,-0.46,-0.11,headG,24);drape.scale.z=0.82;}
 if(o.hat){const hm=new THREE.MeshStandardMaterial({map:weaveTex,roughness:0.9,side:THREE.DoubleSide});
  cyl(0.62,0.66,0.05,hm,0,0.30,0,headG,32);cyl(0.20,0.34,0.30,hm,0,0.46,0,headG,24);}
 if(o.peci)cyl(0.34,0.37,0.24,std(0x111318,0.7),0,0.42,0,headG,24);
 if(o.hair){const hm=std(o.hair,0.9);const cap=sph(0.45,hm,0,0.10,-0.07,headG);cap.scale.set(1,0.92,1);
  sph(0.17,hm,0,0.48,-0.18,headG); // kuncir bun
  for(const s of[-1,1])sph(0.07,std(0xf28bb4,0.7),s*0.16,0.44,-0.1,headG);}
 const eyeL=sph(0.07,eyeM,-0.15,0.03,0.395,headG),eyeR=sph(0.07,eyeM,0.15,0.03,0.395,headG);
 eyeL.castShadow=eyeR.castShadow=false;
 const cheekM=new THREE.MeshBasicMaterial({color:0xf2a0a0,transparent:true,opacity:0.6});
 for(const s of[-1,1]){const ch=sph(0.07,cheekM,s*0.25,-0.12,0.33,headG);ch.scale.set(1,0.7,0.35);ch.castShadow=false;}
 const browL=limb(V(-0.245,0.20,0.345),V(-0.08,0.23,0.385),0.014,eyeM,headG);
 const browR=limb(V(0.08,0.23,0.385),V(0.245,0.20,0.345),0.014,eyeM,headG);
 browL.castShadow=browR.castShadow=false;
 let mouth=null;
 function setMouth(kind){if(mouth){headG.remove(mouth);mouth.geometry.dispose();}
  if(kind==='o'){mouth=new THREE.Mesh(new THREE.TorusGeometry(0.085,0.028,10,26),eyeM);mouth.position.set(0,-0.18,0.40);}
  else{const arc=kind==='smile'||kind==='laugh'?Math.PI*0.9:kind==='frown'?Math.PI*0.7:Math.PI*0.45;
   mouth=new THREE.Mesh(new THREE.TorusGeometry(0.13,0.028,10,28,arc),eyeM);
   mouth.position.set(0,kind==='frown'?-0.26:-0.10,0.395);
   mouth.rotation.z=kind==='frown'?Math.PI*0.15:Math.PI*1.05;}
  headG.add(mouth);}
 const arms={},legs={},hands={};
 for(const s of['L','R']){arms[s+'u']=limbMesh(0.05,limbM,g);arms[s+'f']=limbMesh(0.045,limbM,g);
  hands[s]=sph(0.085,skin,0,0,0,g);
  legs[s+'t']=limbMesh(0.06,limbM,g);legs[s+'s']=limbMesh(0.05,limbM,g);
  legs[s+'shoe']=box(0.15,0.09,0.32,std(o.shoe||0x3a2a1e,0.7),0,0,0,g);}
 const p={g,headG,eyeL,eyeR,browL,browR,setMouth,arms,legs,hands,opts:o,
  expr(kind){const E={smile:[1,0.55,0],laugh:[1,0.32,0.03],flat:[1,1,0],o:[1.6,1.6,0.14],shock:[1.45,1.45,0.15],
   sad:[1.1,1.1,0.05],grumpy:[1.15,0.55,-0.07],think:[1.15,0.8,0.08],warm:[1,0.5,0.02],proud:[1,0.7,0.05]}[kind]||[1,1,0];
   eyeL.scale.set(E[0],E[1],0.55);eyeR.scale.set(E[0],E[1],0.55);
   browL.position.y=E[2];browR.position.y=E[2];
   browL.rotation.z=kind==='grumpy'?-0.5:0;browR.rotation.z=kind==='grumpy'?0.5:0;
   setMouth(kind==='o'||kind==='shock'?'o':kind==='sad'||kind==='grumpy'?'frown':
    kind==='smile'||kind==='laugh'||kind==='warm'||kind==='proud'?'smile':'flat');}};
 p.expr('flat');return p;}
const minah=makePerson({cloth:std(0x0f766e,0.8),hijab:0x2e7a4a,apron:true,skirt:std(0x7a4a2a,0.85),shoe:0x7c2d12});
const darto=makePerson({cloth:new THREE.MeshStandardMaterial({map:batikTex,roughness:0.85}),peci:true,sarung:true,wide:1.02,shoe:0x292524});
const pakrt=makePerson({cloth:std(0x2563a8,0.8),hat:true,pants:0x334155,shoe:0x111318});
const nara=makePerson({cloth:std(0xf28bb4,0.8),hair:0x2a1c14,skirt:std(0xf6c453,0.85),shoe:0xb91c1c,scale:0.66});
function pose(p,cfg){const{pos=[0,0,0],rotY=0,lean=0,headYaw=0,headTilt=0,expr=null,
 armL=[[-0.48,1.25,0.05],[-0.5,0.85,0.12]],armR=[[0.48,1.25,0.05],[0.5,0.85,0.12]],
 legL=[[-0.16,0.55,0.02],[-0.17,0.06,0.05]],legR=[[0.16,0.55,0.02],[0.17,0.06,0.05]],bob=0,visible=true}=cfg;
 p.g.visible=visible;p.g.position.set(pos[0],pos[1]+bob,pos[2]);p.g.rotation.set(lean,rotY,0);
 p.headG.rotation.set(headTilt,headYaw,0);if(expr)p.expr(expr);
 setLimb(p.arms.Lu,V(-0.30,1.62,0),V(...armL[0]));setLimb(p.arms.Lf,V(...armL[0]),V(...armL[1]));p.hands.L.position.set(...armL[1]);
 setLimb(p.arms.Ru,V(0.30,1.62,0),V(...armR[0]));setLimb(p.arms.Rf,V(...armR[0]),V(...armR[1]));p.hands.R.position.set(...armR[1]);
 setLimb(p.legs.Lt,V(-0.15,1.08,0),V(...legL[0]));setLimb(p.legs.Ls,V(...legL[0]),V(...legL[1]));
 p.legs.Lshoe.position.set(legL[1][0],Math.max(legL[1][1]-0.02,0.045),legL[1][2]+0.06);
 setLimb(p.legs.Rt,V(0.15,1.08,0),V(...legR[0]));setLimb(p.legs.Rs,V(...legR[0]),V(...legR[1]));
 p.legs.Rshoe.position.set(legR[1][0],Math.max(legR[1][1]-0.02,0.045),legR[1][2]+0.06);}
function walkPose(p,pos,rotY,phase,expr,armSwing=0.35,lean=0.05){const s=Math.sin(phase),c=Math.cos(phase);
 pose(p,{pos,rotY,expr,lean,bob:Math.abs(c)*0.05,
  armL:[[-0.48,1.28,s*armSwing*0.5],[-0.5,0.9,s*armSwing]],
  armR:[[0.48,1.28,-s*armSwing*0.5],[0.5,0.9,-s*armSwing]],
  legL:[[-0.16,0.55,s*0.3],[-0.17,0.06+Math.max(0,c)*0.16,s*0.48]],
  legR:[[0.16,0.55,-s*0.3],[0.17,0.06+Math.max(0,-c)*0.16,-s*0.48]]});}
function sitPose(p,pos,rotY,expr,armL,armR){pose(p,{pos,rotY,expr,
 armL:armL||[[-0.46,1.3,0.3],[-0.4,1.05,0.62]],armR:armR||[[0.46,1.3,0.3],[0.4,1.05,0.62]],
 legL:[[-0.2,0.62,0.48],[-0.2,0.06,0.52]],legR:[[0.2,0.62,0.48],[0.2,0.06,0.52]]});}

// ===== Oyen the cat =====
const cat=new THREE.Group();scene.add(cat);
const catOrange=new THREE.MeshPhysicalMaterial({color:0xe8872e,roughness:0.75,clearcoat:0.25});
const catCream=std(0xfff1dc,0.8),catDark=std(0xb85a14,0.8);
const catBody=new THREE.Group();cat.add(catBody);
{const bd=sph(0.34,catOrange,0,0.42,0,catBody);bd.scale.set(0.92,0.85,1.35);
 const belly=sph(0.27,catCream,0,0.34,0.1,catBody);belly.scale.set(0.8,0.7,1.15);
 for(let i=0;i<4;i++){const st=box(0.34,0.025,0.08,catDark,0,0.675,-0.28+i*0.22,catBody);st.rotation.x=0.18;}
}
const catHead=new THREE.Group();catHead.position.set(0,0.68,0.52);catBody.add(catHead);
const catEars=[];
{sph(0.30,catOrange,0,0,0,catHead);
 const muzzle=sph(0.17,catCream,0,-0.1,0.2,catHead);muzzle.scale.set(1.15,0.75,0.8);
 for(const s of[-1,1]){const ear=new THREE.Group();ear.position.set(s*0.19,0.24,-0.02);catHead.add(ear);
  const e=new THREE.Mesh(new THREE.ConeGeometry(0.13,0.3,4),catOrange);e.position.y=0.13;e.rotation.y=Math.PI/4;e.castShadow=true;ear.add(e);
  const inner=new THREE.Mesh(new THREE.ConeGeometry(0.07,0.18,4),std(0xf2a0b4,0.8));inner.position.set(0,0.11,0.05);inner.rotation.y=Math.PI/4;ear.add(inner);
  ear.rotation.z=s*-0.18;catEars.push(ear);
  const st=box(0.07,0.16,0.04,catDark,s*0.13,0.24,0.22,catHead);st.rotation.x=-0.4;}
 const nose=sph(0.045,std(0xe86a8a,0.6),0,-0.05,0.36,catHead);nose.scale.set(1.3,0.8,0.6);
 for(const s of[-1,1])for(let i=0;i<3;i++)
  limb(V(s*0.12,-0.08+i*0.045,0.33),V(s*0.48,-0.12+i*0.09,0.42),0.006,std(0xffffff,0.6),catHead);}
const catEyeL=sph(0.062,eyeM,-0.12,0.06,0.265,catHead),catEyeR=sph(0.062,eyeM,0.12,0.06,0.265,catHead);
catEyeL.castShadow=catEyeR.castShadow=false;
for(const s of[-1,1]){const hl=sph(0.02,new THREE.MeshBasicMaterial({color:0xffffff}),s*0.12+0.02,0.09,0.32,catHead);hl.castShadow=false;}
let catMouth=null;
function setCatMouth(kind){if(catMouth){catHead.remove(catMouth);catMouth.geometry.dispose();}
 if(kind==='meow'){catMouth=new THREE.Mesh(new THREE.TorusGeometry(0.07,0.024,10,24),std(0x8a3a2a,0.7));catMouth.position.set(0,-0.17,0.34);}
 else{catMouth=new THREE.Mesh(new THREE.TorusGeometry(0.085,0.02,10,24,Math.PI*0.85),eyeM);
  catMouth.position.set(0,-0.11,0.345);catMouth.rotation.z=Math.PI*1.07;}
 catHead.add(catMouth);}
function catExpr(kind){const E={happy:[1,0.45],proud:[1,0.7],flat:[1,1],meow:[1.35,1.35],sleepy:[1,0.25],love:[1.2,0.5]}[kind]||[1,1];
 catEyeL.scale.set(E[0],E[1],0.55);catEyeR.scale.set(E[0],E[1],0.55);
 catEars[0].rotation.z=0.18+(kind==='meow'?-0.15:0);catEars[1].rotation.z=-0.18+(kind==='meow'?0.15:0);
 setCatMouth(kind==='meow'?'meow':'smile');}
const catLegs=[];
for(const[lx,lz]of[[-0.19,0.32],[0.19,0.32],[-0.2,-0.34],[0.2,-0.34]]){
 const lg=limbMesh(0.075,catOrange,catBody);const paw=sph(0.09,catCream,lx,0.06,lz+0.05,catBody);paw.scale.set(1,0.65,1.3);
 catLegs.push({lg,paw,x:lx,z:lz});}
const catTailSegs=[];
for(let i=0;i<5;i++){const sg=limbMesh(0.06-i*0.007,i===4?catCream:catOrange,catBody);catTailSegs.push(sg);}
// collar + bell + note
const collar=new THREE.Mesh(new THREE.TorusGeometry(0.24,0.03,12,32),std(0xb91c1c,0.6));
collar.position.set(0,0.6,0.42);collar.rotation.x=0.5;catBody.add(collar);
const bell=sph(0.07,new THREE.MeshStandardMaterial({color:0xf6c453,roughness:0.25,metalness:0.9,envMapIntensity:1.6}),0,0.38,0.62,catBody);
const catNote=signMesh(0.34,0.26,['SALAM'],'#fef9e7','#7c2d12',null);
catNote.position.set(0.22,0.4,0.6);catNote.rotation.set(-0.15,0.25,0.1);catBody.add(catNote);
function poseCat(pos,rotY,t,mode='walk',expr='happy'){
 cat.visible=true;cat.position.set(pos[0],pos[1],pos[2]);cat.rotation.y=rotY;
 const ph=t*9;
 if(mode==='walk'){catBody.position.y=Math.abs(Math.sin(ph))*0.045;catBody.rotation.x=Math.sin(ph)*0.04;
  catLegs.forEach((L,i)=>{const off=(i===0||i===3)?0:Math.PI;const s=Math.sin(ph+off);
   setLimb(L.lg,V(L.x,0.42,L.z),V(L.x,0.08,L.z+s*0.22));
   L.paw.position.set(L.x,0.06+Math.max(0,Math.cos(ph+off))*0.09,L.z+0.05+s*0.24);});
  catHead.rotation.set(Math.sin(ph*0.5)*0.05,Math.sin(t*1.4)*0.18,0);}
 else if(mode==='sit'){catBody.position.y=0.10;catBody.rotation.x=-0.5;
  catLegs.forEach((L,i)=>{if(i<2){setLimb(L.lg,V(L.x,0.42,L.z),V(L.x,0.2,L.z+0.18));L.paw.position.set(L.x,0.18,L.z+0.24);}
   else{setLimb(L.lg,V(L.x,0.4,L.z),V(L.x*1.5,0.2,L.z+0.35));L.paw.position.set(L.x*1.5,0.18,L.z+0.42);}});
  catHead.rotation.set(-0.1,Math.sin(t*1.1)*0.22,Math.sin(t*2.2)*0.05);}
 else if(mode==='jump'){const j=Math.abs(Math.sin(t*5.2));
  catBody.position.y=j*0.5;catBody.rotation.x=-0.25+j*0.2;
  catLegs.forEach((L,i)=>{setLimb(L.lg,V(L.x,0.42,L.z),V(L.x*1.4,0.14,L.z+(i<2?0.3:-0.3)));
   L.paw.position.set(L.x*1.4,0.12,L.z+(i<2?0.38:-0.38));});
  catHead.rotation.set(-0.15,0,Math.sin(t*5.2)*0.1);}
 else{catBody.position.y=0;catBody.rotation.x=0;
  catLegs.forEach(L=>{setLimb(L.lg,V(L.x,0.42,L.z),V(L.x,0.08,L.z));L.paw.position.set(L.x,0.06,L.z+0.05);});
  catHead.rotation.set(0,Math.sin(t*1.2)*0.2,0);}
 // tail: upright proud curve with wag
 let prev=V(0,0.52,-0.44);
 for(let i=0;i<5;i++){const k=(i+1)/5;
  const p=V(Math.sin(t*3.2-k*2.2)*0.16*k,0.52+k*0.85,-0.44-Math.sin(k*Math.PI*0.62)*0.34);
  setLimb(catTailSegs[i],prev,p);prev=p;}
 catExpr(expr);}

// ===== props =====
function plateFish(){const g=new THREE.Group();
 cyl(0.34,0.26,0.05,std(0xf3ead8,0.4),0,0.03,0,g,28);
 const fb=sph(0.2,std(0x8ab8c9,0.35),-0.03,0.11,0,g);fb.scale.set(1.5,0.45,0.7);
 const tail=new THREE.Mesh(new THREE.ConeGeometry(0.13,0.24,4),std(0x6a98a9,0.4));
 tail.position.set(0.34,0.11,0);tail.rotation.z=-Math.PI/2;tail.rotation.y=Math.PI/4;tail.castShadow=true;g.add(tail);
 sph(0.03,eyeM,-0.24,0.15,0.1,g).castShadow=false;return g;}
function bowlRendang(){const g=new THREE.Group();
 cyl(0.36,0.24,0.22,std(0x2e6b8a,0.35),0,0.11,0,g,28);
 cyl(0.38,0.38,0.04,std(0xf3ead8,0.4),0,0.23,0,g,28);
 for(let i=0;i<7;i++){const m=sph(0.11,std(i%2?0x7a3a1a:0x8a4a22,0.65),Math.cos(i*2.4)*0.17,0.28,Math.sin(i*2.4)*0.17,g);m.scale.y=0.75;}
 const chili=new THREE.Mesh(new THREE.ConeGeometry(0.045,0.24,10),std(0xd92b2b,0.5));
 chili.position.set(0.1,0.36,0.05);chili.rotation.z=1.1;chili.castShadow=true;g.add(chili);return g;}
function esTeh(){const g=new THREE.Group();
 const glass=new THREE.Mesh(new THREE.CylinderGeometry(0.13,0.105,0.34,24,1,true),
  new THREE.MeshPhysicalMaterial({color:0xd8ecff,transparent:true,opacity:0.35,roughness:0.05,clearcoat:1,side:THREE.DoubleSide}));
 glass.position.y=0.17;g.add(glass);
 cyl(0.115,0.1,0.27,std(0xb45a14,0.25),0,0.15,0,g,24);
 const straw=cyl(0.018,0.018,0.42,std(0xd92b6b,0.5),0.05,0.42,0,g,10);straw.rotation.z=-0.22;
 for(let i=0;i<3;i++){const ice=box(0.09,0.09,0.09,new THREE.MeshPhysicalMaterial({color:0xeaf6ff,transparent:true,opacity:0.75,roughness:0.15}),Math.cos(i*2.2)*0.05,0.3,Math.sin(i*2.2)*0.05,g);ice.rotation.set(i,i*2,0);}return g;}
function kerupuk(){const g=new THREE.Group();
 cyl(0.36,0.28,0.05,std(0xf3ead8,0.4),0,0.03,0,g,28);
 for(let i=0;i<6;i++){const k=sph(0.16,std(0xf6e3c0,0.7),Math.cos(i*1.7)*0.15,0.1+Math.floor(i/3)*0.09,Math.sin(i*1.7)*0.15,g);
  k.scale.set(1,0.32,1);k.rotation.y=i;}return g;}
function noteCard(){return signMesh(0.64,0.46,['SALAM'],'#fef9e7','#7c2d12',null);}
function kueBox(){const g=new THREE.Group();
 box(0.55,0.2,0.42,std(0xf28bb4,0.7),0,0.1,0,g);box(0.57,0.05,0.44,std(0xd96a9a,0.7),0,0.22,0,g);
 box(0.1,0.26,0.44,std(0xf6c453,0.6),0,0.12,0,g);return g;}
const propFish=plateFish(),propFish2=plateFish(),propBowl=bowlRendang(),propBowl2=bowlRendang(),
 propTeh=esTeh(),propTeh2=esTeh(),propKerupuk=kerupuk(),propKerupuk2=kerupuk(),
 propNote=noteCard(),propKue=kueBox();
scene.add(propFish,propFish2,propBowl,propBowl2,propTeh,propTeh2,propKerupuk,propKerupuk2,propNote,propKue);
const ALLPROPS=[propFish,propFish2,propBowl,propBowl2,propTeh,propTeh2,propKerupuk,propKerupuk2,propNote,propKue];
function hideProps(){ALLPROPS.forEach(p=>{p.visible=false;p.rotation.set(0,0,0);});}
function show(p,x,y,z,ry=0){p.visible=true;p.position.set(x,y,z);p.rotation.y=ry;}

// ===== shots =====
const SUBS=[
 ['Di kampung kami, ada kucing oren bernama Oyen.','Setiap pagi, ia keliling kampung seperti ketua RT.'],
 ['Rumah pertama selalu rumah Bu Minah.','Oyen duduk manis, menunggu ikan kecil dan titipan salam.'],
 ['Yen, titip salam buat Pak Darto ya.','Bilang, rendangnya sudah matang.'],
 ['Dengan catatan kecil di kalungnya, Oyen berjalan bangga','melewati jalan kampung yang mulai ramai.'],
 ['Pak Darto membaca catatan itu.','Wajah galaknya berubah jadi senyum malu-malu.'],
 ['Bilang ke Bu Minah, nanti saya bawa kerupuk sama es teh.','Jangan sampai kehabisan.'],
 ['Bu Minah tertawa mendengar balasan itu.','Sudah bertahun-tahun mereka tidak saling menyapa.'],
 ['Warga lain ikut menitip salam, kue, dan kabar.','Rute Oyen makin panjang, langkahnya makin semangat.'],
 ['Oyen ini bukan kucing biasa.','Dia ini ketua RT yang sebenarnya!'],
 ['Dulu, Pak Darto dan Bu Minah musuhan','gara-gara pagar dan pohon mangga.'],
 ['Suatu pagi, Oyen duduk tepat di tengah pagar.','Ia mengeong keras sampai keduanya menoleh.'],
 ['Bu Minah datang membawa semangkuk rendang.','Tangannya gemetar, tapi senyumnya tulus.'],
 ['Saya minta maaf ya, Bu. Pagar boleh miring,','yang penting kita jangan ikut miring.'],
 ['Keduanya tertawa dan berjabat tangan.','Nara bertepuk tangan, Pak RT dua jempol.'],
 ['Siang itu mereka makan bareng di bawah pohon mangga.','Oyen dapat ikan paling besar.'],
 ['Sejak itu kampung kami makin rukun.','Ketua RT Oyen tetap keliling menyapa semua warga.']];
const STARTS=[];{let a=0;for(const d of SHOT_DUR){STARTS.push(a);a+=d;}}
const TOTAL=STARTS[15]+SHOT_DUR[15];
const ease=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};
const lerp=(a,b,t)=>a+(b-a)*t;
const lerpV=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)];
// wide view cameras [from,to,lookFrom,lookTo]
const CAM=[
 [[-8.5,4.2,20.5],[-6.0,3.8,18.6],[0,1.7,-1.6],[0.4,1.6,-1.2]],
 [[-13.6,3.5,14.2],[-12.7,3.3,13.2],[-7.9,1.6,-0.8],[-7.7,1.55,-0.7]],
 [[-13.2,3.3,13.6],[-12.4,3.1,12.7],[-7.8,1.55,-0.6],[-7.6,1.5,-0.5]],
 [[-5.5,3.6,16.5],[-2.5,3.4,15.6],[0,1.3,0.2],[2.0,1.3,0.2]],
 [[13.6,3.5,14.2],[12.7,3.3,13.2],[7.9,1.6,-0.7],[7.7,1.55,-0.6]],
 [[13.2,3.3,13.6],[12.4,3.1,12.7],[7.8,1.55,-0.5],[7.6,1.5,-0.4]],
 [[-13.2,3.3,13.6],[-12.4,3.1,12.7],[-7.8,1.55,-0.6],[-7.6,1.5,-0.5]],
 [[-7.0,3.8,17.5],[-4.2,3.5,16.4],[0.2,1.4,0],[2.2,1.4,0]],
 [[-5.6,3.1,12.8],[-4.8,2.9,11.8],[-0.6,1.5,-0.2],[-0.4,1.45,-0.1]],
 [[-6.8,3.5,15.0],[-5.4,3.2,13.8],[0,1.6,-1.2],[0.2,1.55,-1.1]],
 [[-5.8,3.2,13.6],[-4.9,3.0,12.5],[0,1.55,-0.9],[0.2,1.5,-0.8]],
 [[-6.2,3.2,13.8],[-5.3,3.0,12.7],[-0.8,1.5,-0.4],[-0.5,1.45,-0.3]],
 [[5.9,3.2,13.8],[5.1,3.0,12.7],[0.9,1.5,-0.4],[0.6,1.45,-0.3]],
 [[-6.0,3.4,14.6],[-4.9,3.1,13.4],[0.1,1.55,-0.2],[0.2,1.5,-0.1]],
 [[-6.4,3.5,15.2],[-5.2,3.2,14.0],[0,1.35,1.6],[0.1,1.3,1.7]],
 [[-8.5,4.2,20.8],[-6.0,3.8,18.8],[0,1.7,-0.8],[0.3,1.6,-0.6]]];
window.renderFrame=f=>{
 const t=Math.min(f/30,TOTAL-0.001);
 let shot=0;while(shot<15&&t>=STARTS[shot+1])shot++;
 const lt=t-STARTS[shot],dur=SHOT_DUR[shot],u=lt/dur;
 hideProps();catNote.visible=true;tableG.visible=(shot===14);
 pose(minah,{visible:false});pose(darto,{visible:false});pose(pakrt,{visible:false});pose(nara,{visible:false});
 cat.visible=false;
 const cam=CAM[shot],ce=ease(u);
 camera.position.set(...lerpV(cam[0],cam[1],ce));
 camera.lookAt(...lerpV(cam[2],cam[3],ce));
 // warm afternoon for final shot
 if(shot===15){scene.background.set(0xf2c99a);scene.fog.color.set(0xf2d8b8);sun.color.set(0xffb070);sun.intensity=2.1;}
 else{scene.background.set(0x8ec9e8);scene.fog.color.set(0xbfe0f2);sun.color.set(0xffe3b0);sun.intensity=2.4;}
 birds.forEach(b=>{const bx=((t*b.sp+b.seed)%56)-28;
  b.g.position.set(bx,b.h+Math.sin(t*1.3+b.seed)*0.5,-16-Math.sin(b.seed)*5);
  b.g.rotation.y=Math.PI/2;const flap=Math.sin(t*11+b.seed*3)*0.65;
  b.w1.rotation.z=flap;b.w2.rotation.z=-flap;});
 const wave=Math.sin(t*6)*0.14;
 if(shot===0){ // wide pagi, oyen keliling
  poseCat([lerp(-4.6,3.6,ease(u)),0,1.35],Math.PI/2,t,'walk','proud');
  pose(minah,{pos:[-3.95,0,-0.7],rotY:0.5,expr:'smile',
   armR:[[0.55,1.8,0.25],[0.7,2.2+wave,0.4]]});
  pose(darto,{pos:[4.15,0,-0.7],rotY:-0.4,expr:'flat'});
  pose(pakrt,{pos:[-2.2,0,-1.0],rotY:0.25,expr:'smile',
   armR:[[0.55,1.8,0.25],[0.7,2.2-wave,0.4]]});
  pose(nara,{pos:[2.4,0,0.1],rotY:-0.3,expr:'laugh',bob:Math.abs(Math.sin(t*5))*0.1,
   armL:[[-0.55,1.8,0.25],[-0.7,2.2+wave,0.4]],armR:[[0.55,1.8,0.25],[0.7,2.2-wave,0.4]]});}
 if(shot===1){ // rumah bu minah, piring ikan
  pose(minah,{pos:[-7.6,0,-0.85],rotY:0.35,expr:'warm',headTilt:0.14,
   armL:[[-0.46,1.32,0.42],[-0.3,1.12,0.78]],armR:[[0.46,1.32,0.42],[0.3,1.12,0.78]]});
  show(propFish,-7.55,1.13,-0.05,0.4);
  poseCat([-6.15,0,0.55],-2.5,t,'sit','love');
  catNote.visible=false;}
 if(shot===2){ // titip salam, pasang catatan
  const reach=ease(Math.min(u*1.8,1));
  pose(minah,{pos:[-7.7,0,-0.7],rotY:0.55,expr:'smile',headTilt:0.12,lean:0.14*reach,
   armL:[[-0.46,1.3,0.4],[-0.32,1.05,0.72]],
   armR:[[0.5,1.4,0.45],[lerp(0.42,0.62,reach),lerp(1.1,0.92,reach),lerp(0.66,0.95,reach)]]});
  poseCat([-6.3,0,0.6],-2.35,t,'sit',u>0.6?'happy':'flat');
  catNote.visible=u>0.45;
  if(u<=0.45)show(propNote,-6.95,1.02,0.28,0.55);
  show(propFish,-8.35,0.38,0.15,0.4);}
 if(shot===3){ // jalan bangga bawa catatan
  poseCat([lerp(-3.7,3.7,ease(u)),0,1.3],Math.PI/2,t,'walk','proud');
  pose(pakrt,{pos:[-1.15,0,-0.9],rotY:0.3,expr:'smile',
   armR:[[0.55,1.8,0.25],[0.7,2.2+wave,0.4]]});
  pose(nara,{pos:[1.8,0,-0.4],rotY:-0.2,expr:'laugh',bob:Math.abs(Math.sin(t*5.4))*0.1,
   armL:[[-0.55,1.8,0.25],[-0.7,2.2-wave,0.4]],armR:[[0.55,1.8,0.25],[0.7,2.2+wave,0.4]]});
  show(propKue,-2.45,0.02,-0.75,0.3);}
 if(shot===4){ // darto baca catatan
  const soft=ease((u-0.35)/0.5);
  pose(darto,{pos:[7.7,0,-0.8],rotY:-0.4,expr:soft>0.5?'warm':'grumpy',headTilt:0.18,
   armL:[[-0.46,1.38,0.45],[-0.26,1.3,0.82]],armR:[[0.46,1.38,0.45],[0.26,1.3,0.82]]});
  show(propNote,7.42,1.32,0.02,-0.4);
  poseCat([6.35,0,0.55],2.45,t,'sit',soft>0.5?'happy':'flat');}
 if(shot===5){ // darto titip balik kerupuk+es teh
  pose(darto,{pos:[7.7,0,-0.75],rotY:-0.45,expr:'smile',headTilt:Math.sin(t*7)*0.04,
   armL:[[-0.5,1.35,0.42],[-0.55,1.1,0.8]],armR:[[0.5,1.42,0.45],[0.6,1.24+Math.sin(t*7)*0.05,0.82]]});
  show(propKerupuk,7.02,1.1,0.02,0.3);
  show(propTeh,8.18,1.24,0.05);
  poseCat([6.3,0,0.6],2.4,t,'sit','happy');}
 if(shot===6){ // minah tertawa
  pose(minah,{pos:[-7.65,0,-0.75],rotY:0.45,expr:'laugh',headTilt:-0.1+Math.sin(t*8)*0.05,bob:Math.abs(Math.sin(t*8))*0.05,
   armL:[[-0.46,1.38,0.42],[-0.28,1.32,0.8]],armR:[[0.5,1.45,0.4],[0.5,1.62,0.62]]});
  show(propNote,-7.95,1.34,0.02,0.45);
  poseCat([-6.3,0,0.6],-2.4,t,'sit','happy');}
 if(shot===7){ // rute warga
  poseCat([lerp(-3.9,3.9,ease(u)),0,1.25],Math.PI/2,t,'walk','proud');
  pose(pakrt,{pos:[-1.5,0,-0.8],rotY:0.35,expr:'laugh',
   armL:[[-0.5,1.4,0.4],[-0.55,1.15,0.78]],armR:[[0.55,1.8,0.25],[0.7,2.2+wave,0.4]]});
  show(propKue,-2.18,1.14,-0.02,0.3);
  pose(nara,{pos:[0.4,0,-0.6],rotY:0.1,expr:'laugh',bob:Math.abs(Math.sin(t*5.6))*0.11,
   armL:[[-0.55,1.8,0.25],[-0.7,2.2+wave,0.4]],armR:[[0.55,1.8,0.25],[0.7,2.2-wave,0.4]]});
  pose(minah,{pos:[3.4,0,-0.85],rotY:-0.3,expr:'smile',
   armR:[[0.55,1.8,0.25],[0.7,2.2-wave,0.4]]});}
 if(shot===8){ // pak rt bangga
  pose(pakrt,{pos:[-1.5,0,-0.55],rotY:0.3,expr:'laugh',headTilt:-0.06,
   armL:[[-0.58,1.55,0.35],[-0.72,1.85,0.55]],armR:[[0.58,1.55,0.35],[0.72,1.85,0.55]]});
  poseCat([0.35,0,0.75],-0.25,t,'sit','proud');
  pose(nara,{pos:[1.85,0,-0.35],rotY:-0.35,expr:'o',
   armL:[[-0.5,1.45,0.35],[-0.3,1.62,0.55]],armR:[[0.5,1.45,0.35],[0.3,1.62,0.55]]});}
 if(shot===9){ // musuhan pagar mangga
  pose(minah,{pos:[-2.15,0,-0.35],rotY:-Math.PI/2+0.25,expr:'grumpy',headYaw:-0.3,
   armL:[[-0.48,1.3,0.15],[-0.15,1.15,0.42]],armR:[[0.48,1.3,0.15],[0.15,1.15,0.42]]});
  pose(darto,{pos:[2.15,0,-0.35],rotY:Math.PI/2-0.25,expr:'grumpy',headYaw:0.3,
   armL:[[-0.48,1.3,0.15],[-0.15,1.15,0.42]],armR:[[0.48,1.3,0.15],[0.15,1.15,0.42]]});
  poseCat([0,0,0.85],0.15,t,'sit','flat');
  catHead.rotation.y=Math.sin(t*1.6)*0.7;}
 if(shot===10){ // oyen di tengah pagar mengeong
  const turn=ease((u-0.3)/0.45);
  poseCat([0,0.82,-1.4],0.1,t,'sit',u>0.35?'meow':'proud');
  pose(minah,{pos:[-2.3,0,-0.2],rotY:lerp(-Math.PI/2+0.25,-0.75,turn),expr:turn>0.5?'o':'grumpy',headYaw:lerp(-0.3,0.45,turn)});
  pose(darto,{pos:[2.3,0,-0.2],rotY:lerp(Math.PI/2-0.25,0.75,turn),expr:turn>0.5?'o':'grumpy',headYaw:lerp(0.3,-0.45,turn)});}
 if(shot===11){ // minah bawa rendang
  const tremble=Math.sin(t*17)*0.012;
  pose(minah,{pos:[-1.55,0,0.15],rotY:0.85,expr:'warm',headTilt:0.1,
   armL:[[-0.46,1.34,0.45],[-0.3,1.14+tremble,0.84]],armR:[[0.46,1.34,0.45],[0.3,1.14-tremble,0.84]]});
  show(propBowl,-0.92,1.15,0.62,0.3);
  pose(darto,{pos:[1.7,0,-0.15],rotY:-0.8,expr:'o',headTilt:0.06});
  poseCat([0.15,0,1.15],-0.5,t,'sit','happy');}
 if(shot===12){ // darto minta maaf
  pose(darto,{pos:[1.6,0,0.1],rotY:-0.85,expr:'warm',headTilt:0.14+Math.sin(t*6)*0.03,
   armL:[[-0.52,1.4,0.42],[-0.6,1.12,0.82]],armR:[[0.52,1.5,0.45],[0.66,1.34,0.85]]});
  show(propKerupuk,2.32,1.12,0.52,0.3);
  show(propTeh,0.98,1.34,0.72);
  pose(minah,{pos:[-1.65,0,-0.1],rotY:0.85,expr:'smile',headTilt:0.08,
   armL:[[-0.46,1.34,0.45],[-0.3,1.14,0.84]],armR:[[0.46,1.34,0.45],[0.3,1.14,0.84]]});
  show(propBowl,-1.02,1.15,0.55,0.3);
  poseCat([0.1,0,1.25],0.2,t,'sit','happy');}
 if(shot===13){ // jabat tangan
  const shake=Math.sin(t*7)*0.05;
  pose(minah,{pos:[-1.15,0,0.05],rotY:1.05,expr:'laugh',bob:Math.abs(Math.sin(t*7))*0.04,
   armR:[[0.52,1.42,0.5],[0.62,1.28+shake,0.92]]});
  pose(darto,{pos:[1.15,0,0.05],rotY:-1.05,expr:'laugh',bob:Math.abs(Math.cos(t*7))*0.04,
   armL:[[-0.52,1.42,0.5],[-0.62,1.28+shake,0.92]]});
  pose(nara,{pos:[-2.7,0,0.55],rotY:0.45,expr:'laugh',bob:Math.abs(Math.sin(t*8))*0.12,
   armL:[[-0.5,1.5,0.45],[-0.18,1.66+shake,0.72]],armR:[[0.5,1.5,0.45],[0.18,1.66-shake,0.72]]});
  pose(pakrt,{pos:[2.75,0,0.4],rotY:-0.45,expr:'laugh',
   armL:[[-0.58,1.55,0.35],[-0.72,1.88,0.55]],armR:[[0.58,1.55,0.35],[0.72,1.88,0.55]]});
  poseCat([0,0,1.35],0.1,t,'jump','happy');}
 if(shot===14){ // makan bareng
  sitPose(minah,[-2.15,0.12,2.6],1.15,'laugh',
   [[-0.46,1.34,0.42],[-0.32,1.12,0.8]],[[0.5,1.45,0.45],[0.55,1.3+Math.sin(t*8)*0.06,0.82]]);
  sitPose(darto,[2.15,0.12,2.6],-1.15,'laugh',
   [[-0.5,1.45,0.45],[-0.55,1.3+Math.cos(t*8)*0.06,0.82]],[[0.46,1.34,0.42],[0.32,1.12,0.8]]);
  sitPose(pakrt,[0,0.12,1.5],0.1,'smile');
  sitPose(nara,[-1.4,0.12,3.62],0.25,'laugh',
   [[-0.5,1.45,0.42],[-0.45,1.32+Math.sin(t*9)*0.07,0.8]],[[0.46,1.34,0.42],[0.32,1.12,0.8]]);
  show(propBowl,-0.55,1.08,2.45,0.3);show(propKerupuk,0.55,1.08,2.45,0.2);
  show(propTeh,-1.25,1.08,2.85);show(propTeh2,1.25,1.08,2.85);
  show(propBowl2,0,1.08,2.95,0.5);
  poseCat([0,0.62,3.72],0.15,t,'sit','love');
  show(propFish,0.75,1.08,3.0,0.2);}
 if(shot===15){ // wide sore rukun
  poseCat([lerp(-2.6,2.2,ease(u)),0,1.5],Math.PI/2,t,'walk','proud');
  pose(minah,{pos:[-3.4,0,-0.5],rotY:0.45,expr:'laugh',
   armR:[[0.55,1.8,0.25],[0.7,2.2+wave,0.4]]});
  pose(darto,{pos:[3.5,0,-0.5],rotY:-0.45,expr:'laugh',
   armL:[[-0.55,1.8,0.25],[-0.7,2.2-wave,0.4]]});
  pose(pakrt,{pos:[-1.2,0,-0.9],rotY:0.2,expr:'smile',
   armR:[[0.55,1.8,0.25],[0.7,2.2-wave,0.4]]});
  pose(nara,{pos:[1.4,0,-0.2],rotY:-0.2,expr:'laugh',bob:Math.abs(Math.sin(t*5.2))*0.11,
   armL:[[-0.55,1.8,0.25],[-0.7,2.2+wave,0.4]],armR:[[0.55,1.8,0.25],[0.7,2.2-wave,0.4]]});}
 const phrases=SUBS[shot];
 sub.textContent=u<0.52?phrases[0]:phrases[1];
 renderer.render(scene,camera);
};
window.ready=true;window.renderFrame(0);
