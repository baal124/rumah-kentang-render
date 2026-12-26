import * as THREE from './lib/three.module.js';
import {SHOT_DUR} from './timing.js';
// Payung Hitam di Halte — stickman 3D horor hujan: engine Warung/Kucing + rain test.
const cv=document.getElementById('c'),sub=document.getElementById('sub');
const SC=parseFloat(new URLSearchParams(location.search).get('s')||'1');
const renderer=new THREE.WebGLRenderer({canvas:cv,antialias:SC>=1,preserveDrawingBuffer:true});
renderer.setSize(1080*SC,1920*SC,false);cv.style.width=(1080*SC)+'px';cv.style.height=(1920*SC)+'px';
document.getElementById('wrap').style.width=(1080*SC)+'px';document.getElementById('wrap').style.height=(1920*SC)+'px';
sub.style.fontSize=(62*SC)+'px';sub.style.bottom=(195*SC)+'px';
renderer.shadowMap.enabled=false; // malam hujan: bayangan lembut diganti refleksi+genangan, hemat renderrenderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.22;renderer.outputColorSpace=THREE.SRGBColorSpace;
const scene=new THREE.Scene();scene.background=new THREE.Color(0x1c2735);scene.fog=new THREE.FogExp2(0x27364a,0.016);
const camera=new THREE.PerspectiveCamera(42,1080/1920,0.1,220);
{const es=new THREE.Scene();es.background=new THREE.Color(0x2c3c50);
 const warm=new THREE.Mesh(new THREE.PlaneGeometry(10,4),new THREE.MeshBasicMaterial({color:0xffa050}));warm.position.set(-6,3,-6);es.add(warm);
 const sky=new THREE.Mesh(new THREE.PlaneGeometry(16,8),new THREE.MeshBasicMaterial({color:0x546a84}));sky.position.set(0,7,6);sky.rotation.y=Math.PI;es.add(sky);
 const pm=new THREE.PMREMGenerator(renderer);scene.environment=pm.fromScene(es,0.04).texture;}
const hemi=new THREE.HemisphereLight(0x8aa4c4,0x1e2a22,0.95);scene.add(hemi);
const moon=new THREE.DirectionalLight(0xaac4e4,0.85);moon.position.set(-12,16,10);moon.castShadow=false;
moon.shadow.mapSize.set(1024,1024);moon.shadow.camera.left=-22;moon.shadow.camera.right=22;moon.shadow.camera.top=22;moon.shadow.camera.bottom=-22;moon.shadow.bias=-0.0005;
scene.add(moon);scene.add(moon.target);
function mulberry32(seed){let a=seed>>>0;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
const sceneRand=mulberry32(20261227);const rnd=(a,b)=>a+sceneRand()*(b-a);
function tex(w,h,fn,rx=1,ry=1){const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t;}
const woodTex=base=>tex(256,256,(g,w,h)=>{g.fillStyle=base;g.fillRect(0,0,w,h);for(let y=0;y<h;y+=32){g.fillStyle='rgba(0,0,0,.4)';g.fillRect(0,y,w,3);for(let i=0;i<36;i++){g.strokeStyle=`rgba(255,220,170,${rnd(.03,.1)})`;g.beginPath();const yy=y+rnd(4,28);g.moveTo(0,yy);g.bezierCurveTo(w*.3,yy+rnd(-3,3),w*.7,yy+rnd(-3,3),w,yy);g.stroke();}}},2,2);
const asphaltTex=tex(256,256,(g,w,h)=>{g.fillStyle='#232a31';g.fillRect(0,0,w,h);for(let i=0;i<5200;i++){g.fillStyle=`rgba(${170+rnd(-60,60)},${185+rnd(-55,55)},205,${rnd(.05,.26)})`;g.fillRect(rnd(0,w),rnd(0,h),rnd(1,2.6),rnd(1,2.6));}},30,3);
const grassTex=tex(256,256,(g,w,h)=>{g.fillStyle='#1a3020';g.fillRect(0,0,w,h);for(let i=0;i<3200;i++){g.strokeStyle=`rgba(${45+rnd(0,50)},${110+rnd(0,60)},60,${rnd(.25,.6)})`;const x=rnd(0,w),y=rnd(0,h);g.beginPath();g.moveTo(x,y);g.lineTo(x+rnd(-2,2),y-rnd(3,9));g.stroke();}},46,19);
const zincTex=tex(256,128,(g,w,h)=>{g.fillStyle='#66737e';g.fillRect(0,0,w,h);for(let x=0;x<w;x+=16){const gr=g.createLinearGradient(x,0,x+16,0);gr.addColorStop(0,'rgba(16,22,30,.7)');gr.addColorStop(.45,'rgba(225,238,250,.5)');gr.addColorStop(1,'rgba(16,22,30,.7)');g.fillStyle=gr;g.fillRect(x,0,16,h);}for(let i=0;i<260;i++){g.fillStyle=`rgba(140,84,46,${rnd(.05,.22)})`;g.fillRect(rnd(0,w),rnd(0,h),rnd(2,9),rnd(1,3));}for(let y=0;y<h;y+=42){g.fillStyle='rgba(0,0,0,.4)';g.fillRect(0,y,w,3);}},5,2);
const weaveTex=tex(128,128,(g,w,h)=>{g.fillStyle='#c9a45c';g.fillRect(0,0,w,h);g.strokeStyle='rgba(110,80,30,.85)';g.lineWidth=3;for(let i=-h;i<w;i+=14){g.beginPath();g.moveTo(i,0);g.lineTo(i+h,h);g.stroke();g.beginPath();g.moveTo(i+h,0);g.lineTo(i,h);g.stroke();}},3,1);
const std=(c,r=0.82)=>new THREE.MeshStandardMaterial({color:c,roughness:r});
const woodM=c=>new THREE.MeshStandardMaterial({map:woodTex(c),roughness:0.72});
const M={road:new THREE.MeshPhysicalMaterial({map:asphaltTex,roughness:0.2,clearcoat:0.85,clearcoatRoughness:0.25,envMapIntensity:0.5}),
 grass:new THREE.MeshStandardMaterial({map:grassTex,color:0x93a98e,roughness:0.55,envMapIntensity:0.4}),
 black:std(0x14161a,0.55),white:new THREE.MeshPhysicalMaterial({color:0xf0c49c,emissive:0x4a3421,emissiveIntensity:0.22,roughness:0.42,clearcoat:0.35}),
 pale:new THREE.MeshPhysicalMaterial({color:0xf3dbc4,emissive:0x5a6a7e,emissiveIntensity:0.3,roughness:0.42,clearcoat:0.35}),
 chrome:new THREE.MeshStandardMaterial({color:0xd8dee6,roughness:0.16,metalness:1,envMapIntensity:1.7}),
 window:new THREE.MeshStandardMaterial({color:0xffc06a,emissive:0xff9a30,emissiveIntensity:2.4,roughness:0.4}),
 windowDark:new THREE.MeshPhysicalMaterial({color:0x10161f,roughness:0.1,clearcoat:1,envMapIntensity:1.1}),
 lampGlow:new THREE.MeshStandardMaterial({color:0xffd9a0,emissive:0xffa640,emissiveIntensity:4.5}),
 zinc:new THREE.MeshStandardMaterial({map:zincTex,roughness:0.38,metalness:0.62,envMapIntensity:1.1}),
 trunk:std(0x2e2118,0.92),leaf:std(0x1c4426,0.92),
 puddle:new THREE.MeshPhysicalMaterial({color:0x24384e,roughness:0.03,clearcoat:1,envMapIntensity:1.5,transparent:true,opacity:0.62})};
function box(w,h,d,m,x=0,y=0,z=0,parent=scene){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o;}
function cyl(r1,r2,h,m,x=0,y=0,z=0,parent=scene,seg=20){const o=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,seg),m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o;}
function sph(r,m,x=0,y=0,z=0,parent=scene){const o=new THREE.Mesh(new THREE.SphereGeometry(r,28,20),m);o.position.set(x,y,z);o.castShadow=true;parent.add(o);return o;}
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
function limbMesh(r,m,parent){const o=new THREE.Mesh(new THREE.CapsuleGeometry(r,1,6,12),m);o.castShadow=true;parent.add(o);return o;}
function setLimb(o,a,b){const d=new THREE.Vector3().subVectors(b,a),len=Math.max(d.length()-0.001,0.001);o.scale.set(1,len,1);o.position.copy(a).addScaledVector(d,0.5);o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());}
function limb(a,b,r,m,parent){const o=limbMesh(r,m,parent);setLimb(o,a,b);return o;}
function signMesh(w,h,lines,bg,fg,border){const c=document.createElement('canvas');c.width=1024;c.height=Math.round(1024*h/w);const g=c.getContext('2d');
 g.fillStyle=bg;g.fillRect(0,0,c.width,c.height);if(border){g.strokeStyle=border;g.lineWidth=18;g.strokeRect(14,14,c.width-28,c.height-28);}
 g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';
 let fs=Math.min(c.height/(lines.length*1.28),220);g.font=`800 ${fs}px Arial`;
 const mw=Math.max(...lines.map(L=>g.measureText(L).width));if(mw>c.width-80){fs*=(c.width-80)/mw;g.font=`800 ${fs}px Arial`;}
 lines.forEach((L,i)=>g.fillText(L,c.width/2,c.height*(i+0.5)/lines.length));
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;
 const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,0.08),[M.trunk,M.trunk,M.trunk,M.trunk,new THREE.MeshStandardMaterial({map:t,roughness:0.55}),M.trunk]);
 o.castShadow=true;return o;}

// ===== set luar: kampung malam hujan =====
const OUT=new THREE.Group();scene.add(OUT);
const eaveDrips=[];
{const grass=new THREE.Mesh(new THREE.PlaneGeometry(110,48),M.grass);grass.rotation.x=-Math.PI/2;grass.position.set(0,-0.02,-6);grass.receiveShadow=true;OUT.add(grass);
 const road=new THREE.Mesh(new THREE.PlaneGeometry(110,5.0),M.road);road.rotation.x=-Math.PI/2;road.position.set(0,0,0.8);road.receiveShadow=true;OUT.add(road);
 for(let x=-46;x<48;x+=4)box(1.7,0.02,0.17,std(0xd8d2ba,0.4),x,0.012,0.8,OUT);
 for(let i=0;i<9;i++){const g=new THREE.Group();g.position.set(-30+i*7.5+rnd(-2,2),rnd(11,15),-30-rnd(0,8));OUT.add(g);
  for(let j=0;j<6;j++){const s=sph(rnd(1.4,2.6),new THREE.MeshStandardMaterial({color:0x2c3846,roughness:1,emissive:0x18222e,emissiveIntensity:0.5}),j*1.8-4.5,rnd(-0.3,0.4),rnd(-0.5,0.5),g);s.scale.y=0.5;s.castShadow=false;}}}
function house(x,z,wall,opts={}){const g=new THREE.Group();g.position.set(x,0,z);const sc=opts.scale||1;g.scale.setScalar(sc);OUT.add(g);const wm=woodM(wall);
 box(5.6,0.22,4.6,wm,0,0.11,0,g);
 box(5.2,3.1,0.18,wm,0,1.77,-2.0,g);box(0.18,3.1,4.2,wm,-2.51,1.77,0,g);box(0.18,3.1,4.2,wm,2.51,1.77,0,g);
 box(5.2,3.1,0.18,wm,0,1.77,2.0,g);
 const roof=new THREE.Mesh(new THREE.ConeGeometry(4.35,1.95,4),opts.old?woodM('#3a2c20'):M.zinc);roof.position.y=4.28;roof.rotation.y=Math.PI/4;roof.scale.set(1.08,1,0.8);if(opts.old)roof.rotation.z=0.035;roof.castShadow=true;g.add(roof);
 const awn=box(4.8,0.07,1.6,opts.old?woodM('#3a2c20'):M.zinc,0,2.95,2.8,g);awn.rotation.x=0.32;if(opts.old)awn.rotation.z=0.05;
 if(opts.sign){const s=signMesh(3.6,0.62,opts.sign,'#14532d','#fff7e0','#fbbf24');s.position.set(0,3.48,3.55);g.add(s);
  for(const bx of[-1.3,1.3])for(const by of[3.3,3.66])box(0.09,0.09,1.5,M.trunk,bx,by,2.85,g);}
 const door=box(1.05,2.25,0.09,woodM('#38281a'),-1.15,1.35,2.12,g);if(opts.old)door.rotation.z=0.04;sph(0.05,M.chrome,-0.78,1.35,2.2,g);
 const winM=opts.old?M.windowDark:M.window;
 box(1.25,1.05,0.08,winM,1.25,2.0,2.12,g);box(0.07,1.05,0.1,M.trunk,1.25,2.0,2.15,g);box(1.25,0.07,0.1,M.trunk,1.25,2.0,2.15,g);
 if(opts.old){const crack=box(0.05,0.9,0.11,M.black,1.05,2.0,2.16,g);crack.rotation.z=0.5;
  for(let i=0;i<5;i++){const b=box(1.15,0.14,0.06,woodM('#4a3826'),1.25,1.62+i*0.2,2.2,g);b.rotation.z=(i%2?0.06:-0.05);}}
 box(4.8,0.16,1.5,wm,0,0.3,2.8,g);
 for(const px of[-2.25,2.25])cyl(0.07,0.08,2.6,M.trunk,px,1.6,3.45,g);
 if(!opts.old){const pl=sph(0.11,M.lampGlow,0.35,2.72,2.3,g);pl.castShadow=false;
  }
 for(let i=0;i<9;i++)eaveDrips.push([x+(-2.2+i*0.55)*sc,2.68*sc,z+3.55*sc]);
 return g;}
// rumah mundur jauh di belakang: halte berdiri sendiri tepi jalan, tanah kosong lebar di antaranya
house(-16,-16.5,'#5f4c38',{scale:1.1});
house(-8.8,-17.5,'#4c5a68',{scale:1.15});
house(-26,-16,'#554636',{scale:1.05});
house(13,-16,'#4a3a2c',{scale:1.18,old:true}); // rumah tua ujung gang, jauh
house(22.5,-17,'#46545e',{scale:1.1});
house(6.2,-18,'#5a4a3a',{scale:1.05});
// jalan tanah basah dari tepi jalan menuju rumah jauh + semak di tanah kosong
{const pathM=new THREE.MeshPhysicalMaterial({color:0x2c2620,roughness:0.28,clearcoat:0.7,clearcoatRoughness:0.3,envMapIntensity:0.6});
 const path=new THREE.Mesh(new THREE.PlaneGeometry(1.7,13.5),pathM);
 path.rotation.x=-Math.PI/2;path.rotation.z=0.06;path.position.set(2.6,0.008,-8.2);path.receiveShadow=true;OUT.add(path);
 const path2=new THREE.Mesh(new THREE.PlaneGeometry(1.4,12.5),pathM);
 path2.rotation.x=-Math.PI/2;path2.rotation.z=-0.1;path2.position.set(-7.6,0.008,-8.4);OUT.add(path2);}
// pagar miring rumah tua (di halaman rumah jauh)
{for(let i=0;i<11;i++){const x=10.4+i*0.62;if(i===5)continue;
  const p=box(0.09,0.95,0.06,M.trunk,x,0.46,-11.4,OUT);p.rotation.z=(i%3-1)*0.07;}
 const r1=box(6.4,0.08,0.06,M.trunk,13.5,0.76,-11.4,OUT);r1.rotation.z=0.02;
 box(6.4,0.08,0.06,M.trunk,13.5,0.34,-11.4,OUT);}
// halte: tiang, atap seng, bangku basah, papan HALTE solid di fasad depan atap
const halte=new THREE.Group();halte.position.set(-2.2,0,-2.0);OUT.add(halte);
{for(const px of[-1.9,1.9])for(const pz of[-0.75,0.85])cyl(0.06,0.07,2.9,M.black,px,1.45,pz,halte);
 const roof=box(4.6,0.09,2.3,M.zinc,0,3.02,0.05,halte);roof.rotation.x=0.14;
 const back=box(4.2,1.7,0.08,new THREE.MeshPhysicalMaterial({color:0x9fc4d8,transparent:true,opacity:0.22,roughness:0.08,clearcoat:1,side:THREE.DoubleSide}),0,1.75,-0.78,halte);back.castShadow=false;
 box(3.6,0.1,0.55,woodM('#6a4e30'),0,0.72,0.1,halte);
 box(3.6,0.09,0.14,woodM('#6a4e30'),0,1.12,-0.42,halte);
 for(const px of[-1.55,1.55])box(0.12,0.72,0.5,M.black,px,0.36,0.1,halte);
 const wet=box(3.55,0.025,0.5,M.puddle,0,0.785,0.1,halte);wet.castShadow=false;
 const s=signMesh(2.5,0.62,['HALTE'],'#7c2d12','#ffffff','#fbbf24');s.position.set(0,3.52,0.95);halte.add(s);
 for(const bx of[-0.95,0.95])box(0.09,0.55,0.09,M.black,bx,3.18,0.95,halte);
 const pl=sph(0.1,M.lampGlow,0,2.78,0.35,halte);pl.castShadow=false;
 const pt=new THREE.PointLight(0xffa050,8,10,1.9);pt.position.set(0,2.72,0.7);halte.add(pt);
 for(let i=0;i<8;i++)eaveDrips.push([-2.2-2.0+i*0.58,2.92,-0.95]);}
// pos ronda
const posRonda=new THREE.Group();posRonda.position.set(6.6,0,-2.6);OUT.add(posRonda);
{box(3.6,0.5,2.6,woodM('#5f4c38'),0,0.25,0,posRonda);
 for(const px of[-1.6,1.6])for(const pz of[-1.05,1.05])cyl(0.07,0.08,2.5,M.trunk,px,1.7,pz,posRonda);
 const roof=new THREE.Mesh(new THREE.ConeGeometry(3.1,1.3,4),M.zinc);roof.position.y=3.55;roof.rotation.y=Math.PI/4;roof.scale.set(1.05,1,0.8);roof.castShadow=true;posRonda.add(roof);
 box(3.2,0.55,0.1,woodM('#6a4e30'),0,0.82,-1.18,posRonda);
 const s=signMesh(2.7,0.58,['POS RONDA'],'#14532d','#fff7e0','#fbbf24');s.position.set(0,3.38,1.9);posRonda.add(s);
 for(const bx of[-1.05,1.05])box(0.08,0.08,1.1,M.trunk,bx,3.05,1.35,posRonda);
 const pl=sph(0.1,M.lampGlow,0,2.62,0.5,posRonda);pl.castShadow=false;
 
 // kentongan gantung
 const ken=cyl(0.13,0.16,0.85,woodM('#8a6a45'),1.35,1.85,0.9,posRonda,14);
 cyl(0.02,0.02,0.6,M.black,1.35,2.55,0.9,posRonda,8);
 for(let i=0;i<7;i++)eaveDrips.push([6.6-1.8+i*0.6,2.95,-1.15]);}
// lampu jalan hangat + volumetric cone
function lamp(x){const g=new THREE.Group();g.position.set(x,0,-2.3);OUT.add(g);
 cyl(0.05,0.07,4.2,M.black,0,2.1,0,g);const arm=cyl(0.04,0.04,1.15,M.black,0,4.18,0.5,g);arm.rotation.x=Math.PI/2.3;
 const bulb=sph(0.17,M.lampGlow,0,4.05,0.98,g);bulb.castShadow=false;
 const halo=sph(0.36,new THREE.MeshBasicMaterial({color:0xffb060,transparent:true,opacity:0.09,blending:THREE.AdditiveBlending,depthWrite:false}),0,4.05,0.98,g);halo.castShadow=false;
 if(Math.abs(x)<1){const pt=new THREE.PointLight(0xff9540,12,14,1.9);pt.position.set(0,4.0,1.05);g.add(pt);}
 const cone=new THREE.Mesh(new THREE.ConeGeometry(1.9,4.05,28,1,true),new THREE.MeshBasicMaterial({color:0xffa050,transparent:true,opacity:0.08,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));
 cone.position.set(0,2.05,0.98);g.add(cone);}
[-12,-6,0.5,7,13].forEach(lamp);
// pohon basah seeded per-tree
function tree(x,z,s=1,seedIndex=0){const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(s);OUT.add(g);
 const treeRand=mulberry32(0x5eed0000+seedIndex*7919);const trnd=(a,b)=>a+treeRand()*(b-a);
 const branch=(a,dir,len,r,depth)=>{const b=a.clone().addScaledVector(dir,len);limb(a,b,r,M.trunk,g);
  if(depth<=0)return[b];let tips=[];const n=depth===3?3:2;
  for(let i=0;i<n;i++){const d=dir.clone();d.x+=trnd(-0.55,0.55);d.z+=trnd(-0.4,0.4);d.y+=trnd(-0.05,0.35);d.normalize();
   tips=tips.concat(branch(b,d,len*trnd(0.62,0.78),r*0.62,depth-1));}return tips;};
 const tips=branch(V(0,0,0),V(trnd(-0.06,0.06),1,trnd(-0.04,0.04)).normalize(),1.8,0.19,3);
 const leafGeo=new THREE.IcosahedronGeometry(0.35,0);const per=8,total=tips.length*per+36;
 const inst=new THREE.InstancedMesh(leafGeo,new THREE.MeshStandardMaterial({roughness:0.88,flatShading:true,emissive:0x0a1e10,emissiveIntensity:0.5}),total);
 const dummy=new THREE.Object3D(),col=new THREE.Color();let idx=0;
 const put=(cx,cy,cz,spread)=>{dummy.position.set(cx+trnd(-spread,spread),cy+trnd(-spread*0.7,spread*0.7),cz+trnd(-spread*0.8,spread*0.8));
  dummy.rotation.set(trnd(0,3),trnd(0,3),trnd(0,3));const sc2=trnd(0.65,1.45);dummy.scale.set(sc2,sc2*trnd(0.7,0.95),sc2);dummy.updateMatrix();
  inst.setMatrixAt(idx,dummy.matrix);
  const warm=THREE.MathUtils.clamp(0.5-dummy.position.x*0.3+trnd(-0.2,0.2),0,1);
  col.setHex(0x1a4526).lerp(new THREE.Color(0x4d7a36),warm*0.6);inst.setColorAt(idx,col);idx++;};
 for(const t of tips)for(let i=0;i<per;i++)put(t.x,t.y+0.15,t.z,0.56);
 for(let i=0;i<36;i++){const a=trnd(0,Math.PI*2),rr=trnd(0.2,1.4);put(Math.cos(a)*rr,3.95+trnd(-0.8,0.9)-rr*0.22,Math.sin(a)*rr*0.7,0.3);}
 inst.count=idx;inst.castShadow=true;inst.receiveShadow=true;g.add(inst);return g;}
tree(-12.5,-12.5,1.35,51);tree(9.2,-13,1.2,52);tree(-6.5,-13.5,1.15,53);tree(17.5,-12.8,1.45,54);tree(-21,-13.5,1.55,55);tree(24,-13.5,1.55,56);tree(3.2,-14.5,1.05,57);

// rumput detail: rumpun helai melengkung basah, foreground + tanah kosong + background
const grassUniform={value:0};
{const gr=mulberry32(20261228);
 // geometri satu rumpun: 7 helai, tiap helai strip 3 segmen melengkung kena angin
 const posA=[],colA=[],idxA=[];let vi=0;
 const cBase=new THREE.Color(0x081f10),cMid=new THREE.Color(0x143d1e),cTip=new THREE.Color(0x2f6428);
 for(let b=0;b<9;b++){const ang=b/9*Math.PI*2+gr()*0.7,lean=0.08+gr()*0.22,hgt=0.2+gr()*0.2;
  const dx=Math.cos(ang),dz=Math.sin(ang),px=-dz,pz=dx,w0=0.05+gr()*0.028;
  const segs=[[0,0,0,w0,cBase],[lean*0.35,hgt*0.45,0,w0*0.72,cMid],[lean*0.8,hgt*0.8,0,w0*0.42,cTip],[lean,hgt,0,0.004,cTip]];
  for(const [off,y,,w,col] of segs){
   posA.push(dx*off+px*w,y,dz*off+pz*w, dx*off-px*w,y,dz*off-pz*w);
   colA.push(col.r,col.g,col.b,col.r,col.g,col.b);}
  for(let k=0;k<3;k++){const a=vi+k*2;idxA.push(a,a+1,a+2,a+1,a+3,a+2);}
  vi+=8;}
 const tuftGeo=new THREE.BufferGeometry();
 tuftGeo.setAttribute('position',new THREE.Float32BufferAttribute(posA,3));
 tuftGeo.setAttribute('color',new THREE.Float32BufferAttribute(colA,3));
 tuftGeo.setIndex(idxA);tuftGeo.computeVertexNormals();
 const tuftMat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:0.38,envMapIntensity:0.7,
  side:THREE.DoubleSide,emissive:0x0a2412,emissiveIntensity:0.3});
 tuftMat.onBeforeCompile=sh=>{sh.uniforms.uTime=grassUniform;
  sh.vertexShader='uniform float uTime;\n'+sh.vertexShader.replace('#include <begin_vertex>',
   `#include <begin_vertex>
    #ifdef USE_INSTANCING
     float gPhase=instanceMatrix[3][0]*0.85+instanceMatrix[3][2]*1.15;
     float gSway=sin(uTime*2.4+gPhase)*0.6+sin(uTime*5.1+gPhase*1.7)*0.4;
     transformed.x+=gSway*position.y*position.y*0.55;
     transformed.z+=cos(uTime*1.9+gPhase)*position.y*position.y*0.22;
    #endif`);};
 const spots=[];
 const inRoad=(x,z)=>z>-1.85&&z<3.45;
 const inHalte=(x,z)=>x>-4.7&&x<0.3&&z>-3.0&&z<-0.95;
 const inPos=(x,z)=>x>4.6&&x<8.6&&z>-4.2&&z<-1.0;
 const inPath=(x,z)=>(Math.abs(x-2.6)<1.0&&z>-11&&z<-1.6)||(Math.abs(x+7.6)<0.85&&z>-10.6&&z<-2.2);
 // foreground rumput dekat kamera (bawah frame): paling rapat & besar
 for(let i=0;i<5400;i++){const z=3.7+Math.pow(gr(),1.55)*9.2,x=(gr()*2-1)*(9+z*0.85);
  spots.push([x,z,0.62+gr()*0.48]);}
 // tanah kosong antara jalan/halte dan rumah jauh
 for(let i=0;i<3400;i++){const z=-1.9-gr()*11.5,x=(gr()*2-1)*17;
  if(inHalte(x,z)||inPos(x,z)||inPath(x,z))continue;
  spots.push([x,z,0.5+gr()*0.4]);}
 // sekitar rumah jauh & sisi-sisi
 for(let i=0;i<1600;i++){const z=-13-gr()*6.5,x=(gr()*2-1)*24;
  spots.push([x,z,0.6+gr()*0.45]);}
 for(let i=0;i<900;i++){const side=gr()<0.5?-1:1;const x=side*(9+gr()*9),z=-2+gr()*9;
  if(inRoad(x,z))continue;spots.push([x,z,0.62+gr()*0.48]);}
 const inst=new THREE.InstancedMesh(tuftGeo,tuftMat,spots.length);
 const dummy=new THREE.Object3D(),col=new THREE.Color();
 spots.forEach(([x,z,sc],i)=>{dummy.position.set(x,-0.01,z);
  dummy.rotation.set((gr()-0.5)*0.16,gr()*Math.PI*2,(gr()-0.5)*0.16);
  dummy.scale.set(sc*(0.9+gr()*0.45),sc*(0.75+gr()*0.5),sc*(0.9+gr()*0.45));
  dummy.updateMatrix();inst.setMatrixAt(i,dummy.matrix);
  const wet=gr();col.setHex(0x6f9a5e).lerp(new THREE.Color(0x2c5230),wet);
  if(gr()<0.14)col.lerp(new THREE.Color(0xb9d69a),0.3); // helai kena cahaya lampu, basah berkilau
  inst.setColorAt(i,col);});
 inst.receiveShadow=true;OUT.add(inst);
 // semak basah di tanah kosong
 const bushGeo=new THREE.IcosahedronGeometry(0.42,1);
 const bushMat=new THREE.MeshStandardMaterial({roughness:0.5,flatShading:true,emissive:0x0a2010,emissiveIntensity:0.5,envMapIntensity:0.5});
 const bushes=new THREE.InstancedMesh(bushGeo,bushMat,260);
 for(let i=0;i<260;i++){let x=(gr()*2-1)*18,z=-2.2-gr()*8.4;
  if(gr()<0.12){z=4.6+gr()*4;x=(gr()*2-1)*14;}
  if(inHalte(x,z)||inPos(x,z)||inPath(x,z)){x+=3.2;}
  dummy.position.set(x,0.06+gr()*0.07,z);dummy.rotation.set(gr()*3,gr()*3,gr()*3);
  const bs=0.28+gr()*0.42;dummy.scale.set(bs*1.35,bs*0.52,bs);dummy.updateMatrix();
  bushes.setMatrixAt(i,dummy.matrix);
  col.setHex(0x12331a).lerp(new THREE.Color(0x2a542c),gr());bushes.setColorAt(i,col);}
 bushes.receiveShadow=true;OUT.add(bushes);}

// genangan + riak + cipratan titik
const puddles=[];
{const pr=mulberry32(777);
 const spots=[[-1.8,0.9,1.5,0.75],[-5.2,1.9,1.1,0.55],[2.6,0.1,1.25,0.6],[-8.2,0.4,1.3,0.62],[6.8,1.8,1.15,0.58],[0.4,2.5,0.95,0.5],[-3.4,-0.5,0.9,0.48],[5.2,2.6,0.9,0.46],[9.5,0.6,1.2,0.6],[-3.6,5.4,1.25,0.62],[2.8,6.6,1.45,0.7],[-0.6,8.6,1.6,0.78],[5.6,4.8,1.05,0.55],[-6.4,7.4,1.35,0.66],[1.2,-4.6,1.1,0.55],[-4.4,-5.8,1.25,0.6],[7.4,-5.2,1.15,0.58]];
 for(const [px,pz,rx,rz] of spots){const p=new THREE.Mesh(new THREE.CircleGeometry(1,32),M.puddle);
  p.rotation.x=-Math.PI/2;p.position.set(px,0.014,pz);p.scale.set(rx,rz,1);p.receiveShadow=true;OUT.add(p);puddles.push([px,pz,rx,rz]);}
 for(let i=0;i<8;i++){const px=-12+pr()*24,pz=-0.9+pr()*3.6,rx=0.55+pr()*0.7,rz=rx*0.48;
  const p=new THREE.Mesh(new THREE.CircleGeometry(1,26),M.puddle);
  p.rotation.x=-Math.PI/2;p.position.set(px,0.013,pz);p.scale.set(rx,rz,1);OUT.add(p);puddles.push([px,pz,rx,rz]);}}
const ripples=[];
{const rr=mulberry32(4242);const ringGeo=new THREE.RingGeometry(0.82,1,24);
 for(let i=0;i<64;i++){const pd=puddles[Math.floor(rr()*puddles.length)];
  const m=new THREE.Mesh(ringGeo,new THREE.MeshBasicMaterial({color:0xdcecf8,transparent:true,opacity:0.5,depthWrite:false,side:THREE.DoubleSide}));
  m.rotation.x=-Math.PI/2;m.position.set(pd[0]+(rr()-0.5)*pd[2]*1.2,0.024,pd[1]+(rr()-0.5)*pd[3]*1.2);
  m.renderOrder=3;OUT.add(m);ripples.push({m,phase:rr(),speed:0.55+rr()*0.7,max:0.16+rr()*0.3});}}
const splashPts=(()=>{const N=260,pos=new Float32Array(N*3),seed=[];const sr=mulberry32(999);
 for(let i=0;i<N;i++){const pd=puddles[Math.floor(sr()*puddles.length)];
  seed.push([pd[0]+(sr()-0.5)*pd[2]*1.5,pd[1]+(sr()-0.5)*pd[3]*1.5,sr(),0.5+sr()*0.9,(sr()-0.5)*0.22,(sr()-0.5)*0.22]);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));
 const pts=new THREE.Points(g,new THREE.PointsMaterial({color:0xe4f2fc,size:0.045,transparent:true,opacity:0.85,depthWrite:false}));
 pts.renderOrder=4;scene.add(pts);return{pos,seed,g,pts};})();
// kabut tipis
const mists=[];
{const mc=document.createElement('canvas');mc.width=mc.height=128;const mg=mc.getContext('2d');
 const grad=mg.createRadialGradient(64,64,4,64,64,64);grad.addColorStop(0,'rgba(200,218,236,.5)');grad.addColorStop(1,'rgba(200,218,236,0)');
 mg.fillStyle=grad;mg.fillRect(0,0,128,128);const mt=new THREE.CanvasTexture(mc);
 for(let i=0;i<9;i++){const sp=new THREE.Mesh(new THREE.PlaneGeometry(rnd(7,13),rnd(1.6,2.6)),
   new THREE.MeshBasicMaterial({map:mt,transparent:true,opacity:0.3,depthWrite:false}));
  sp.position.set(rnd(-16,16),rnd(0.7,2.2),rnd(-4.5,2.5));sp.renderOrder=5;scene.add(sp);
  mists.push({sp,seed:rnd(0,20),x0:sp.position.x});}}

// ===== set indoor: kamar Raka + teras di balik pintu =====
const IN=new THREE.Group();scene.add(IN);IN.visible=false;
let doorPanel,clockHands,winStreaks,sleepBlanket;
{const floor=box(13,0.15,9,woodM('#5a4632'),0,-0.07,1.2,IN);
 const wallM=woodM('#6b5a48');
 // dinding belakang z=-2.2 dengan lubang jendela kiri (x -3.6..-1.9,y1.5..3.1) dan pintu (x0.9..2.1,y0..2.6)
 box(2.9,4.6,0.18,wallM,-5.05,2.3,-2.2,IN);
 box(1.7,1.5,0.18,wallM,-2.75,0.75,-2.2,IN);box(1.7,1.5,0.18,wallM,-2.75,3.85,-2.2,IN);
 box(2.8,4.6,0.18,wallM,-0.5,2.3,-2.2,IN);
 box(1.2,2.0,0.18,wallM,1.5,3.6,-2.2,IN);
 box(4.4,4.6,0.18,wallM,4.3,2.3,-2.2,IN);
 box(0.18,4.6,8,wallM,-6.5,2.3,1.4,IN);box(0.18,4.6,8,wallM,6.5,2.3,1.4,IN);
 // jendela: kusen + kaca gelap hujan + garis tetes
 box(1.85,0.1,0.24,M.trunk,-2.75,3.14,-2.18,IN);box(1.85,0.1,0.24,M.trunk,-2.75,1.46,-2.18,IN);
 box(0.1,1.75,0.24,M.trunk,-3.66,2.3,-2.18,IN);box(0.1,1.75,0.24,M.trunk,-1.84,2.3,-2.18,IN);
 box(0.06,1.6,0.1,M.trunk,-2.75,2.3,-2.18,IN);
 const glass=new THREE.Mesh(new THREE.PlaneGeometry(1.7,1.6),
  new THREE.MeshPhysicalMaterial({color:0x1a2838,transparent:true,opacity:0.82,roughness:0.08,clearcoat:1,envMapIntensity:1.2}));
 glass.position.set(-2.75,2.3,-2.3);IN.add(glass);
 const night=new THREE.Mesh(new THREE.PlaneGeometry(3.4,3.2),new THREE.MeshBasicMaterial({color:0x141e2c}));
 night.position.set(-2.75,2.3,-3.4);IN.add(night);
 const N=46,pos=new Float32Array(N*6),seed=[];const sr=mulberry32(808);
 for(let i=0;i<N;i++)seed.push([-3.55+sr()*1.6,sr(),0.25+sr()*0.5]);
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));
 const lines=new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:0xbcd4ea,transparent:true,opacity:0.75}));
 lines.position.z=-2.26;IN.add(lines);winStreaks={pos,seed,g};
 // pintu berengsel di x=0.9
 const hinge=new THREE.Group();hinge.position.set(0.9,0,-2.2);IN.add(hinge);doorPanel=hinge;
 box(1.2,2.6,0.09,woodM('#4a3421'),0.6,1.3,0,hinge);
 box(0.9,0.9,0.04,woodM('#3c2a1a'),0.6,1.85,0.06,hinge);box(0.9,0.9,0.04,woodM('#3c2a1a'),0.6,0.65,0.06,hinge);
 sph(0.055,M.chrome,1.02,1.3,0.1,hinge);
 box(1.36,0.12,0.26,M.trunk,1.5,2.66,-2.2,IN);
 // teras di balik pintu + latar hujan gelap + tiang + atap seng
 box(4.6,0.16,3.0,woodM('#4e3c2a'),1.5,-0.02,-3.9,IN);
 const wetT=box(4.4,0.03,2.8,M.puddle,1.5,0.07,-3.9,IN);wetT.castShadow=false;
 const backdrop=new THREE.Mesh(new THREE.PlaneGeometry(9,6),new THREE.MeshBasicMaterial({color:0x2a3c50}));
 backdrop.position.set(1.5,2.4,-6.2);IN.add(backdrop);
 for(const px of[-0.5,3.5])cyl(0.06,0.07,2.9,M.trunk,px,1.45,-5.2,IN);
 const troof=box(4.8,0.08,3.2,M.zinc,1.5,3.05,-4.0,IN);troof.rotation.x=-0.16;
 const pl2=sph(0.1,M.lampGlow,1.5,2.78,-2.55,IN);pl2.castShadow=false;
 const pt2=new THREE.PointLight(0xffa050,7,9,1.9);pt2.position.set(1.5,2.7,-2.9);IN.add(pt2);
 // ranjang kiri + bantal + selimut
 const bed=new THREE.Group();bed.position.set(-3.1,0,0.9);IN.add(bed);
 box(3.6,0.32,1.7,woodM('#4e3a26'),0,0.42,0,bed);
 box(3.5,0.24,1.6,std(0xd8d2c2,0.9),0,0.68,0,bed);
 box(0.16,1.15,1.7,woodM('#4e3a26'),-1.85,0.85,0,bed);
 const pillow=box(0.85,0.2,1.05,std(0xf2eee2,0.9),-1.25,0.88,0,bed);pillow.rotation.z=0.06;
 const blanket=box(2.2,0.14,1.66,std(0x2e5a6b,0.9),0.62,0.8,0,bed);blanket.rotation.z=-0.02;
 // gundukan selimut memanjang di atas badan tidur (shot12 saja): pinggang-kaki tertutup, bahu keluar
 sleepBlanket=new THREE.Group();sleepBlanket.position.set(-2.72,0,0.9);IN.add(sleepBlanket);
 const mound=sph(1,std(0x2e5a6b,0.92),0,0.92,0.05,sleepBlanket);mound.scale.set(1.08,0.38,0.85);
 const fold=sph(1,std(0x3a6d80,0.92),-0.82,1.02,0.05,sleepBlanket);fold.scale.set(0.3,0.26,0.82);
 const drape=box(2.05,0.5,0.1,std(0x2a5263,0.92),0,0.62,0.8,sleepBlanket);drape.rotation.x=0.08;
 sleepBlanket.visible=false;
 for(const px of[-1.65,1.65])for(const pz of[-0.72,0.72])box(0.13,0.42,0.13,M.trunk,px,0.21,pz,bed);
 // meja kecil + lampu redup + gelas
 box(1.0,0.08,0.8,woodM('#5a4632'),-0.55,0.78,0.9,IN);
 for(const px of[-0.95,-0.15])box(0.1,0.78,0.7,M.trunk,px,0.39,0.9,IN);
 cyl(0.05,0.09,0.34,M.black,-0.75,0.99,0.9,IN,12);
 const shade=cyl(0.17,0.26,0.3,new THREE.MeshStandardMaterial({color:0xffc98a,emissive:0xff9a40,emissiveIntensity:1.6,roughness:0.7}),-0.75,1.28,0.9,IN,18);
 const lampPt=new THREE.PointLight(0xffa050,6,8,1.9);lampPt.position.set(-0.75,1.35,1.1);IN.add(lampPt);
 cyl(0.09,0.075,0.2,std(0xbfe0f2,0.2),-0.3,0.92,0.85,IN,16);
 // jam dinding: lingkaran, angka titik, jarum jam 3
 const clock=new THREE.Group();clock.position.set(0.1,3.35,-2.05);IN.add(clock);
 const rim=cyl(0.52,0.52,0.09,M.black,0,0,0,clock,36);rim.rotation.x=Math.PI/2;
 const face=cyl(0.46,0.46,0.1,std(0xf4efe0,0.6),0,0,0.012,clock,36);face.rotation.x=Math.PI/2;
 for(let i=0;i<12;i++){const a=i/12*Math.PI*2;
  sph(i%3===0?0.045:0.028,M.black,Math.sin(a)*0.37,Math.cos(a)*0.37,0.075,clock).castShadow=false;}
 const hourH=box(0.055,0.27,0.03,M.black,0.135,0,0.085,clock);hourH.rotation.z=-Math.PI/2;
 const minH=box(0.04,0.4,0.03,M.black,0,0.2,0.09,clock);
 sph(0.05,std(0xb91c1c,0.5),0,0,0.1,clock).castShadow=false;
 clockHands={hourH,minH};
 // poster kecil + lemari kanan
 const poster=signMesh(1.15,1.45,['KAMPUNG','RUKUN'],'#1d3a4a','#ffe9b8','#fbbf24');
 poster.position.set(2.9,2.7,-2.05);IN.add(poster);
 box(1.5,2.9,0.75,woodM('#4e3a26'),5.45,1.45,-1.55,IN);
 box(0.05,2.5,0.06,M.black,5.45,1.45,-1.15,IN);
 sph(0.05,M.chrome,5.32,1.45,-1.12,IN);sph(0.05,M.chrome,5.58,1.45,-1.12,IN);
 // karpet
 const rug=box(3.6,0.03,2.2,std(0x6b2e35,0.95),0.6,0.02,1.5,IN);rug.castShadow=false;
}

// ===== stickman =====
const eyeM=new THREE.MeshBasicMaterial({color:0x0c0e12});
function makePerson(o){const g=new THREE.Group();scene.add(g);if(o.scale)g.scale.setScalar(o.scale);
 const skin=o.pale?M.pale:M.white,cloth=o.cloth,limbM=std(0x14161a,0.6);
 const torso=sph(0.30,cloth,0,1.38,0,g);torso.scale.set(o.wide||0.95,1.3,0.8);
 const core=limb(V(0,1.08,0),V(0,1.72,0),0.13,cloth,g);
 if(o.dress){const dr=cyl(0.29,0.54,1.36,cloth,0,0.66,0,g,26);dr.scale.z=0.84;
  cyl(0.31,0.33,0.1,std(0xd8dce2,0.8),0,1.28,0,g,24);}
 if(o.skirt)cyl(0.30,0.47,0.95,o.skirt,0,0.72,0,g,24);
 let pantsMesh=null;
 if(!o.skirt&&!o.dress){pantsMesh=cyl(0.235,0.265,0.52,std(o.pants||0x2c3138,0.95),0,0.87,0,g,20);pantsMesh.scale.z=0.82;}
 const headG=new THREE.Group();headG.position.set(0,2.08,0);g.add(headG);
 // gaya wajah chibi: kepala bulat besar dagu pendek, outline hitam tebal, telinga kecil
 const outline=new THREE.Mesh(new THREE.SphereGeometry(0.445,28,20),
  new THREE.MeshBasicMaterial({color:0x0c0e12,side:THREE.BackSide}));
 outline.scale.set(1.1,0.97,1.0);outline.castShadow=false;headG.add(outline);
 const headMesh=sph(0.42,skin,0,0,0,headG);headMesh.scale.set(1.08,0.95,0.98);
 const chin=sph(0.2,skin,0,-0.3,0.14,headG);chin.scale.set(1.05,0.62,0.85);
 for(const sd of[-1,1]){const ear=sph(0.085,skin,sd*0.45,-0.04,0,headG);ear.scale.set(0.45,0.85,0.7);}
 const hairM=std(0x111318,0.85);
 function fringe(y,z,r,n,spread){for(let i=0;i<n;i++){const fx=n===1?0:(i/(n-1)-0.5)*2*spread;
   const bump=sph(r,hairM,fx,y-Math.abs(fx)*0.1,z-Math.abs(fx)*0.22,headG);
   bump.scale.set(1.15,0.82,0.8);}}
 if(o.hair){const cap=sph(0.46,hairM,0,0.16,-0.1,headG);cap.scale.set(1.08,0.92,1.0);
  fringe(0.3,0.3,0.15,5,0.3);
  for(const sd of[-1,1]){const side=sph(0.17,hairM,sd*0.42,0.12,-0.02,headG);side.scale.set(0.55,1.25,0.85);}}
 if(o.longHair){const cap=sph(0.455,hairM,0,0.12,-0.1,headG);cap.scale.set(1.06,1.0,1.0);
  fringe(0.32,0.29,0.14,5,0.29);
  const back=sph(0.4,hairM,0,-0.62,-0.3,headG);back.scale.set(0.95,1.9,0.55);
  for(const sd of[-1,1]){const strand=sph(0.16,hairM,sd*0.39,-0.42,0.08,headG);strand.scale.set(0.55,2.5,0.7);
   const wave=sph(0.13,hairM,sd*0.4,-0.95,0.05,headG);wave.scale.set(0.6,1.1,0.7);}}
 if(o.peci){cyl(0.36,0.39,0.26,std(0x111318,0.7),0,0.42,-0.02,headG,26);
  const top=cyl(0.37,0.37,0.05,std(0x1c1f26,0.7),0,0.56,-0.02,headG,26);
  fringe(0.27,0.31,0.11,5,0.27);
  for(const sd of[-1,1]){const side=sph(0.14,hairM,sd*0.42,0.1,-0.02,headG);side.scale.set(0.5,1.1,0.8);}}
 const eyeR2=o.pale?0.062:0.056;
 const eyeL=sph(eyeR2,eyeM,-0.16,0.0,0.4,headG),eyeR=sph(eyeR2,eyeM,0.16,0.0,0.4,headG);
 sph(0.02,std(0x8a5a38,0.7),0,-0.09,0.425,headG).castShadow=false; // hidung titik kecil
 eyeL.castShadow=eyeR.castShadow=false;
 const browL=limb(V(-0.25,0.17,0.35),V(-0.1,0.21,0.39),0.011,eyeM,headG);
 const browR=limb(V(0.1,0.21,0.39),V(0.25,0.17,0.35),0.011,eyeM,headG);
 browL.castShadow=browR.castShadow=false;
 let mouth=null;
 function setMouth(kind){if(mouth){headG.remove(mouth);mouth.geometry.dispose();}
  if(kind==='o'){mouth=new THREE.Mesh(new THREE.TorusGeometry(0.06,0.022,10,26),eyeM);mouth.position.set(0,-0.2,0.41);mouth.scale.set(0.85,1.25,1);}
  else{const arc=kind==='smile'||kind==='laugh'?Math.PI*0.9:kind==='frown'?Math.PI*0.7:Math.PI*0.4;
   mouth=new THREE.Mesh(new THREE.TorusGeometry(0.062,0.02,10,28,arc),eyeM);mouth.scale.set(1.4,0.72,1);
   mouth.position.set(0,kind==='frown'?-0.25:-0.16,0.41);
   mouth.rotation.z=kind==='frown'?Math.PI*0.15:Math.PI*1.05;}
  headG.add(mouth);}
 const arms={},legs={},hands={};
 for(const s of['L','R']){arms[s+'u']=limbMesh(0.05,o.sleeve||limbM,g);arms[s+'f']=limbMesh(0.045,o.sleeve||limbM,g);
  hands[s]=sph(0.085,skin,0,0,0,g);
  legs[s+'t']=limbMesh(0.06,limbM,g);legs[s+'s']=limbMesh(0.05,limbM,g);
  legs[s+'shoe']=box(0.15,0.09,0.32,std(o.shoe||0x241a12,0.7),0,0,0,g);}
 // jas hujan (bal): hood membingkai wajah + resleting + strip reflektif, material glossy basah
 const rainParts=new THREE.Group();g.add(rainParts);rainParts.visible=false;
 let rainMat=null,rainPantsMat=null;
 if(o.raincoat){
  rainMat=new THREE.MeshPhysicalMaterial({color:0xf5b301,roughness:0.22,clearcoat:0.9,clearcoatRoughness:0.25,envMapIntensity:0.9});
  rainPantsMat=new THREE.MeshPhysicalMaterial({color:0xe8a400,roughness:0.28,clearcoat:0.8,clearcoatRoughness:0.3,envMapIntensity:0.8});
  const hood=sph(0.53,rainMat,0,2.12,-0.17,rainParts);hood.scale.set(1.04,1.06,0.95);
  const rim=new THREE.Mesh(new THREE.TorusGeometry(0.47,0.055,12,36),rainMat);
  rim.position.set(0,2.1,0.16);rim.scale.set(1.02,1.08,1);rim.castShadow=true;rainParts.add(rim);
  box(0.055,0.72,0.03,std(0x8a5a00,0.4),0,1.4,0.255,rainParts); // resleting depan
  const stripe=box(0.52,0.075,0.03,new THREE.MeshStandardMaterial({color:0xe8f2f8,emissive:0x9fb6c4,emissiveIntensity:0.55,roughness:0.35}),0,1.18,0.24,rainParts);
  stripe.rotation.x=0.12;
  const collar=cyl(0.24,0.3,0.18,rainMat,0,1.78,-0.02,rainParts,22);collar.scale.z=0.85;}
 const p={g,headG,eyeL,eyeR,browL,browR,setMouth,arms,legs,hands,opts:o,
  setOutfit(rain){if(!o.raincoat)return;rainParts.visible=rain;
   torso.material=rain?rainMat:cloth;core.material=rain?rainMat:cloth;
   for(const s of['L','R']){arms[s+'u'].material=rain?rainMat:(o.sleeve||limbM);
    arms[s+'f'].material=rain?rainMat:(o.sleeve||limbM);
    legs[s+'t'].material=rain?rainPantsMat:limbM;legs[s+'s'].material=rain?rainPantsMat:limbM;}
   if(pantsMesh)pantsMesh.material=rain?rainPantsMat:std(o.pants||0x2c3138,0.95);},
  expr(kind){const E={smile:[1,0.55,0],laugh:[1,0.32,0.03],flat:[1,1,0],o:[1.6,1.6,0.14],shock:[1.5,1.5,0.15],
   sad:[1.1,1.1,0.05],think:[1.15,0.8,0.08],warm:[1,0.5,0.02],tired:[1,0.45,-0.02],ghost:[1.15,1.25,0.02]}[kind]||[1,1,0];
   eyeL.scale.set(E[0]*0.74,E[1]*1.38,0.5);eyeR.scale.set(E[0]*0.74,E[1]*1.38,0.5);
   browL.position.y=E[2];browR.position.y=E[2];
   setMouth(kind==='o'||kind==='shock'?'o':kind==='sad'?'frown':
    kind==='smile'||kind==='laugh'||kind==='warm'?'smile':'flat');}};
 p.expr('flat');return p;}
const raka=makePerson({cloth:std(0x2563a8,0.75),sleeve:std(0x2563a8,0.75),hair:true,pants:0x2c3138,shoe:0x111318,raincoat:true});
const wanita=makePerson({cloth:new THREE.MeshPhysicalMaterial({color:0xf4f6f8,emissive:0x39434e,emissiveIntensity:0.35,roughness:0.55,clearcoat:0.3}),
 sleeve:new THREE.MeshPhysicalMaterial({color:0xf4f6f8,emissive:0x39434e,emissiveIntensity:0.35,roughness:0.55}),
 dress:true,longHair:true,pale:true,shoe:0xd8dce2});
const pakrt=makePerson({cloth:std(0x2e6b8a,0.8),sleeve:std(0x2e6b8a,0.8),peci:true,pants:0x334155,shoe:0x111318});
function pose(p,cfg){const{pos=[0,0,0],rotY=0,rotX=0,rotZ=0,lean=0,headYaw=0,headTilt=0,expr=null,
 armL=[[-0.48,1.25,0.05],[-0.5,0.85,0.12]],armR=[[0.48,1.25,0.05],[0.5,0.85,0.12]],
 legL=[[-0.16,0.55,0.02],[-0.17,0.06,0.05]],legR=[[0.16,0.55,0.02],[0.17,0.06,0.05]],bob=0,visible=true}=cfg;
 p.g.visible=visible;p.g.position.set(pos[0],pos[1]+bob,pos[2]);p.g.rotation.set(rotX+lean,rotY,rotZ);
 p.headG.rotation.set(headTilt,headYaw,0);if(expr)p.expr(expr);
 setLimb(p.arms.Lu,V(-0.30,1.62,0),V(...armL[0]));setLimb(p.arms.Lf,V(...armL[0]),V(...armL[1]));p.hands.L.position.set(...armL[1]);
 setLimb(p.arms.Ru,V(0.30,1.62,0),V(...armR[0]));setLimb(p.arms.Rf,V(...armR[0]),V(...armR[1]));p.hands.R.position.set(...armR[1]);
 setLimb(p.legs.Lt,V(-0.15,1.08,0),V(...legL[0]));setLimb(p.legs.Ls,V(...legL[0]),V(...legL[1]));
 p.legs.Lshoe.position.set(legL[1][0],Math.max(legL[1][1]-0.02,0.045),legL[1][2]+0.06);
 setLimb(p.legs.Rt,V(0.15,1.08,0),V(...legR[0]));setLimb(p.legs.Rs,V(...legR[0]),V(...legR[1]));
 p.legs.Rshoe.position.set(legR[1][0],Math.max(legR[1][1]-0.02,0.045),legR[1][2]+0.06);}
function walkPose(p,pos,rotY,phase,expr,armSwing=0.32,lean=0.05,armRfix=null){const s=Math.sin(phase),c=Math.cos(phase);
 pose(p,{pos,rotY,expr,lean,bob:Math.abs(c)*0.05,
  armL:[[-0.48,1.28,s*armSwing*0.5],[-0.5,0.9,s*armSwing]],
  armR:armRfix||[[0.48,1.28,-s*armSwing*0.5],[0.5,0.9,-s*armSwing]],
  legL:[[-0.16,0.55,s*0.3],[-0.17,0.06+Math.max(0,c)*0.16,s*0.48]],
  legR:[[0.16,0.55,-s*0.3],[0.17,0.06+Math.max(0,-c)*0.16,-s*0.48]]});}

// ===== payung hitam =====
const umbrella=new THREE.Group();scene.add(umbrella);
const umbM=new THREE.MeshPhysicalMaterial({color:0x101216,roughness:0.3,clearcoat:0.9,clearcoatRoughness:0.2,envMapIntensity:1.15,side:THREE.DoubleSide});
const umbM2=new THREE.MeshPhysicalMaterial({color:0x23262e,roughness:0.3,clearcoat:0.9,clearcoatRoughness:0.2,envMapIntensity:1.15,side:THREE.DoubleSide});
{const SEG=8;
 for(let i=0;i<SEG;i++){const seg=new THREE.Mesh(
   new THREE.SphereGeometry(1.18,10,10,i/SEG*Math.PI*2,Math.PI*2/SEG,0,Math.PI*0.46),i%2?umbM:umbM2);
  seg.scale.y=0.52;seg.castShadow=true;umbrella.add(seg);}
 for(let i=0;i<SEG;i++){const a=(i+0.5)/SEG*Math.PI*2;
  const tip=sph(0.028,M.black,Math.cos(a)*1.16,-0.06,Math.sin(a)*1.16,umbrella);tip.castShadow=false;
  limb(V(0,0.52,0),V(Math.cos(a)*1.16,-0.04,Math.sin(a)*1.16),0.014,M.black,umbrella);}
 cyl(0.02,0.028,0.34,M.chrome,0,0.72,0,umbrella,10);sph(0.05,umbM,0,0.92,0,umbrella);
 cyl(0.026,0.026,1.55,M.black,0,-0.78,0,umbrella,12);
 const hook=new THREE.Mesh(new THREE.TorusGeometry(0.13,0.026,10,24,Math.PI),M.black);
 hook.position.set(0.13,-1.56,0);hook.rotation.z=Math.PI;hook.castShadow=true;umbrella.add(hook);}
// kertas kecil di gagang / di tangan
const noteSmall=signMesh(0.42,0.32,['TERIMA','KASIH'],'#fef9e7','#7c2d12',null);scene.add(noteSmall);
const noteBig=signMesh(1.15,0.88,['TERIMA KASIH','SUDAH DIANTAR','PULANG'],'#fef9e7','#7c2d12',null);scene.add(noteBig);
// helm di tangan (shot 11)
const helmetProp=new THREE.Group();scene.add(helmetProp);
{const hm=new THREE.MeshPhysicalMaterial({color:0xc81e2b,roughness:0.3,clearcoat:0.8,envMapIntensity:1.0,side:THREE.DoubleSide});
 const shell=new THREE.Mesh(new THREE.SphereGeometry(0.46,26,16,0,Math.PI*2,0,Math.PI*0.55),hm);
 shell.castShadow=true;helmetProp.add(shell);cyl(0.47,0.47,0.045,hm,0,-0.02,0,helmetProp,26);}

// ===== motor kapcai merah (hadap +x) =====
const motor=new THREE.Group();scene.add(motor);
const motorWheels=[];
{const red=new THREE.MeshPhysicalMaterial({color:0xb91c2e,roughness:0.28,clearcoat:0.9,clearcoatRoughness:0.2,envMapIntensity:1.1});
 const tireM=std(0x14161a,0.85);
 for(const wx of[0.82,-0.82]){const wg=new THREE.Group();wg.position.set(wx,0.42,0);motor.add(wg);
  const tire=new THREE.Mesh(new THREE.TorusGeometry(0.34,0.1,14,32),tireM);tire.castShadow=true;wg.add(tire);
  cyl(0.09,0.09,0.09,M.chrome,0,0,0,wg,16).rotation.x=Math.PI/2;
  for(let i=0;i<5;i++){const sp=box(0.05,0.62,0.04,M.chrome,0,0,0,wg);sp.rotation.z=i*Math.PI/5;}
  motorWheels.push(wg);}
 const body=box(1.35,0.34,0.42,red,-0.12,0.78,0,motor);body.rotation.z=0.05;
 const tank=sph(0.3,red,0.42,0.95,0,motor);tank.scale.set(1.25,0.75,0.85);
 const seat=box(1.05,0.16,0.44,M.black,-0.42,1.06,0,motor);seat.rotation.z=-0.03;
 const wetSeat=box(0.5,0.03,0.4,M.puddle,-0.72,1.16,0,motor);wetSeat.castShadow=false;motor.userData.wetSeat=wetSeat;
 const shield=box(0.14,0.85,0.52,red,0.78,0.85,0,motor);shield.rotation.z=-0.28;
 const fenderF=new THREE.Mesh(new THREE.TorusGeometry(0.46,0.07,10,20,Math.PI*0.8),red);
 fenderF.position.set(0.82,0.46,0);fenderF.rotation.z=Math.PI*0.1;fenderF.castShadow=true;motor.add(fenderF);
 const fenderR=new THREE.Mesh(new THREE.TorusGeometry(0.46,0.07,10,20,Math.PI*0.7),red);
 fenderR.position.set(-0.82,0.46,0);fenderR.rotation.z=Math.PI*0.25;fenderR.castShadow=true;motor.add(fenderR);
 limb(V(0.82,0.42,0.14),V(0.68,1.32,0.1),0.035,M.chrome,motor);
 limb(V(0.82,0.42,-0.14),V(0.68,1.32,-0.1),0.035,M.chrome,motor);
 limb(V(-0.82,0.42,0.16),V(-0.35,0.95,0.18),0.04,M.black,motor);
 limb(V(-0.82,0.42,-0.16),V(-0.35,0.95,-0.18),0.04,M.black,motor);
 // setang
 limb(V(0.68,1.32,0),V(0.6,1.48,0),0.04,M.black,motor);
 const bar=cyl(0.032,0.032,0.78,M.chrome,0.6,1.5,0,motor,12);bar.rotation.x=Math.PI/2;
 for(const s of[-1,1]){const grip=cyl(0.045,0.045,0.2,M.black,0.6,1.5,s*0.36,motor,12);grip.rotation.x=Math.PI/2;
  limb(V(0.6,1.52,s*0.3),V(0.52,1.82,s*0.44),0.018,M.chrome,motor);
  const mir=sph(0.11,M.chrome,0.5,1.86,s*0.46,motor);mir.scale.set(0.45,1,1.25);}
 // lampu depan + cone + cahaya
 const lampH=cyl(0.14,0.17,0.2,M.chrome,0.86,1.28,0,motor,18);lampH.rotation.z=Math.PI/2;
 const bulb=sph(0.115,M.lampGlow,0.97,1.28,0,motor);bulb.castShadow=false;
 const cone=new THREE.Mesh(new THREE.ConeGeometry(1.25,4.6,26,1,true),
  new THREE.MeshBasicMaterial({color:0xffc98a,transparent:true,opacity:0.1,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));
 cone.position.set(3.15,1.05,0);cone.rotation.z=Math.PI/2+0.06;motor.add(cone);motor.userData.cone=cone;
 const pt=new THREE.PointLight(0xffb060,9,11,1.9);pt.position.set(1.4,1.3,0);motor.add(pt);motor.userData.light=pt;
 // lampu belakang merah, knalpot, footstep
 const tail=sph(0.08,new THREE.MeshStandardMaterial({color:0xff2a2a,emissive:0xcc1111,emissiveIntensity:2.2}),-1.02,0.92,0,motor);tail.castShadow=false;
 const exh=cyl(0.07,0.085,0.85,M.chrome,-0.55,0.38,0.3,motor,14);exh.rotation.z=Math.PI/2-0.12;
 for(const s of[-1,1]){box(0.34,0.05,0.16,M.black,0.05,0.42,s*0.34,motor);
  box(0.3,0.05,0.15,M.black,-0.72,0.52,s*0.36,motor);}
 const plate=signMesh(0.42,0.3,['B 2712'],'#14161a','#ffffff',null);
 plate.position.set(-1.08,0.62,0);plate.rotation.y=-Math.PI/2;motor.add(plate);}

// ===== hujan berlapis + tetes =====
const WIND=0.24;
function rainLayer(count,len,opacity,sizeSeed){
 const pos=new Float32Array(count*6),seed=[];const sr=mulberry32(sizeSeed);
 for(let i=0;i<count;i++){const band=sr();let z;
  if(band<0.36)z=3.4+sr()*10.5;          // foreground rumput dekat kamera
  else if(band<0.7)z=-3.2+sr()*6.6;      // jalan + halte
  else z=-19+sr()*15.8;                  // background rumah, pohon, langit
  const xw=11+Math.max(0,-z)*0.75+Math.max(0,z)*0.55;
  seed.push([(sr()*2-1)*xw,sr()*13,z,8.5+sr()*4.5]);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));
 const lines=new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:0xcfe2f2,transparent:true,opacity}));
 lines.renderOrder=6;lines.frustumCulled=false;scene.add(lines);
 return{pos,seed,g,len,count,lines};}
const rainLayers=[rainLayer(1650,0.34,0.3,101),rainLayer(1150,0.55,0.46,202),rainLayer(680,0.82,0.6,303)];
const rimDrips=(()=>{const N=26,pos=new Float32Array(N*6),seed=[];
 const sr=mulberry32(3131);for(let i=0;i<N;i++)seed.push([i/N*Math.PI*2,sr(),0.8+sr()*0.7]);
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));
 const lines=new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:0xdcecf8,transparent:true,opacity:0.75}));
 lines.renderOrder=6;lines.frustumCulled=false;scene.add(lines);return{pos,seed,g,lines};})();
const roofDrips=(()=>{const per=3,N=eaveDrips.length*per,pos=new Float32Array(N*6),seed=[];
 const sr=mulberry32(555);
 for(const e of eaveDrips)for(let i=0;i<per;i++)seed.push([e[0]+(sr()-0.5)*0.2,e[1],e[2],sr(),2.6+sr()*1.4]);
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));
 const lines=new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:0xdcecf8,transparent:true,opacity:0.7}));
 lines.renderOrder=6;lines.frustumCulled=false;scene.add(lines);return{pos,seed,g,lines};})();
// cipratan roda motor / kaki
const wheelSplash=(()=>{const N=110,pos=new Float32Array(N*3),seed=[];
 const sr=mulberry32(60606);
 for(let i=0;i<N;i++)seed.push([(sr()-0.5)*1.6,0.5+sr()*1.1,(sr()-0.5)*1.1,sr()]);
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));
 const pts=new THREE.Points(g,new THREE.PointsMaterial({color:0xeaf6ff,size:0.06,transparent:true,opacity:0.9,depthWrite:false}));
 pts.renderOrder=7;pts.frustumCulled=false;scene.add(pts);return{pos,seed,g,pts};})();

// ===== planar reflection jalan basah =====
const reflRT=new THREE.WebGLRenderTarget(192,192,{samples:2});
const reflMat=new THREE.ShaderMaterial({
 uniforms:{tRefl:{value:reflRT.texture},uTexMatrix:{value:new THREE.Matrix4()},uTime:{value:0}},
 transparent:true,depthWrite:false,
 vertexShader:`uniform mat4 uTexMatrix;varying vec4 vUv4;varying vec3 vWorld;
  void main(){vec4 wp=modelMatrix*vec4(position,1.0);vWorld=wp.xyz;vUv4=uTexMatrix*vec4(position,1.0);
  gl_Position=projectionMatrix*viewMatrix*wp;}`,
 fragmentShader:`uniform sampler2D tRefl;uniform float uTime;varying vec4 vUv4;varying vec3 vWorld;
  float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  void main(){
   vec2 p=vWorld.xz;
   float n=sin(p.x*7.0+sin(p.y*11.0)*2.0+uTime*2.6)*0.5+sin(p.y*17.0+p.x*3.0-uTime*3.4)*0.5;
   float grain=(hash(floor(p*9.0)+floor(uTime*7.0))-0.5)*0.6;
   vec4 uv=vUv4;uv.xy+=(vec2(n,grain)*0.008)*uv.w;
   vec3 refl=texture2DProj(tRefl,uv).rgb;
   float wet=0.6+0.4*sin(p.x*0.9+sin(p.y*2.3)*1.7);
   float alpha=clamp(0.3+0.28*wet,0.0,0.58);
   gl_FragColor=vec4(refl*vec3(0.82,0.84,0.92),alpha);}`});
const reflPlane=new THREE.Mesh(new THREE.PlaneGeometry(110,5.0),reflMat);
reflPlane.rotation.x=-Math.PI/2;reflPlane.position.set(0,0.006,0.8);reflPlane.renderOrder=2;scene.add(reflPlane);
const _rp=new THREE.Plane(),_normal=new THREE.Vector3(),_rwp=new THREE.Vector3(),_cwp=new THREE.Vector3(),
 _rot=new THREE.Matrix4(),_look=new THREE.Vector3(),_clip=new THREE.Vector4(),_view=new THREE.Vector3(),
 _target=new THREE.Vector3(),_q=new THREE.Vector4(),_vcam=new THREE.PerspectiveCamera();
function renderReflection(){
 camera.updateMatrixWorld();reflPlane.updateMatrixWorld();
 _rwp.setFromMatrixPosition(reflPlane.matrixWorld);_cwp.setFromMatrixPosition(camera.matrixWorld);
 _rot.extractRotation(reflPlane.matrixWorld);_normal.set(0,0,1).applyMatrix4(_rot).normalize();
 _view.subVectors(_rwp,_cwp);if(_view.dot(_normal)>0)return;
 _view.reflect(_normal).negate().add(_rwp);
 _rot.extractRotation(camera.matrixWorld);_look.set(0,0,-1).applyMatrix4(_rot).add(_cwp);
 _target.subVectors(_rwp,_look).reflect(_normal).negate().add(_rwp);
 _vcam.position.copy(_view);_vcam.up.set(0,1,0).applyMatrix4(_rot).reflect(_normal);
 _vcam.lookAt(_target);_vcam.far=camera.far;_vcam.updateMatrixWorld(true);_vcam.matrixWorldInverse.copy(_vcam.matrixWorld).invert();_vcam.projectionMatrix.copy(camera.projectionMatrix);
 const tm=reflMat.uniforms.uTexMatrix.value;
 tm.set(0.5,0,0,0.5,0,0.5,0,0.5,0,0,0.5,0.5,0,0,0,1);
 tm.multiply(_vcam.projectionMatrix);tm.multiply(_vcam.matrixWorldInverse);tm.multiply(reflPlane.matrixWorld);
 _rp.setFromNormalAndCoplanarPoint(_normal,_rwp);_rp.applyMatrix4(_vcam.matrixWorldInverse);
 _clip.set(_rp.normal.x,_rp.normal.y,_rp.normal.z,_rp.constant);
 const pm=_vcam.projectionMatrix;
 _q.x=(Math.sign(_clip.x)+pm.elements[8])/pm.elements[0];
 _q.y=(Math.sign(_clip.y)+pm.elements[9])/pm.elements[5];
 _q.z=-1.0;_q.w=(1.0+pm.elements[10])/pm.elements[14];
 _clip.multiplyScalar(2.0/_clip.dot(_q));
 pm.elements[2]=_clip.x;pm.elements[6]=_clip.y;pm.elements[10]=_clip.z+1.0;pm.elements[14]=_clip.w;
 reflPlane.visible=false;
 const prevRT=renderer.getRenderTarget();
 renderer.setRenderTarget(reflRT);renderer.state.buffers.depth.setMask(true);
 renderer.render(scene,_vcam);
 renderer.setRenderTarget(prevRT);reflPlane.visible=true;}

// ===== shots =====
const SUBS=[
 ['Di kampung ini, halte terakhir udah lama ga dipakai.','Tiap hujan deras tengah malam, ada yang nunggu di sana.'],
 ['Namanya Raka. Pulang kerja jam dua belas malam,','hujan turun deras banget.'],
 ['Wah, hujannya','ga berhenti-berhenti ini.'],
 ['Di halte kosong itu, dia lihat perempuan berdiri.','Payung hitam, baju putih, diam menghadap jalan.'],
 ['Mbak, hujannya deras.','Mau saya antar sampai ujung kampung?'],
 ['Perempuan itu ga jawab. Cuma ngangguk pelan,','lalu naik ke motornya.'],
 ['Sepanjang jalan, dia diam.','Tangannya dingin banget di bahu Raka.'],
 ['Mbak tinggal di mana?','Rumah yang mana?'],
 ['Dia nunjuk rumah tua di ujung gang.','Rumah yang udah kosong sepuluh tahun.'],
 ['Pas Raka nengok ke belakang, jok motornya kosong.','Cuma basah, kayak habis diduduki.'],
 ['Kamu nganter siapa, Ka? Rumah itu kosong','sejak anaknya meninggal kecelakaan pas hujan.'],
 ['Malam itu Raka ga bisa tidur.','Hujan masih deras, petir sesekali.'],
 ['Jam tiga pagi, ada suara tetesan air','di teras rumahnya.'],
 ['Pas pintu dibuka, payung hitam itu berdiri di teras.','Basah, masih netes.'],
 ['Di gagangnya ada kertas kecil.','Tulisannya: terima kasih udah diantar pulang.'],
 ['Sejak malam itu, tiap hujan deras, Raka berhenti di halte.','Biar dia ga nunggu sendirian lagi.']];
const STARTS=[];{let a=0;for(const d of SHOT_DUR){STARTS.push(a);a+=d;}}
const TOTAL=STARTS[15]+SHOT_DUR[15];
const ease=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};
const lerp=(a,b,t)=>a+(b-a)*t;
const lerpV=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)];
const CAM=[
 [[-7.50,2.80,19.90],[-6.00,2.50,18.60],[-1.40,2.15,-1.20],[-1.20,2.05,-1.00]],
 [[-4.50,2.20,18.40],[-2.50,2.00,17.60],[-0.50,1.85,0.20],[0.80,1.85,0.20]],
 [[4.80,2.00,17.20],[4.10,1.80,16.30],[0.10,1.95,0.40],[0.10,1.90,0.40]],
 [[-6.20,2.10,17.20],[-5.40,1.90,16.30],[-1.70,2.15,-1.20],[-1.60,2.10,-1.10]],
 [[-0.50,2.30,18.90],[0.30,2.10,18.00],[0.00,2.05,-0.60],[0.00,2.00,-0.50]],
 [[-0.50,2.30,18.90],[0.30,2.10,18.00],[0.00,2.05,-0.60],[0.00,2.00,-0.50]],
 [[-3.50,2.20,21.70],[2.50,2.10,21.10],[0.00,2.05,0.40],[3.20,2.05,0.40]],
 [[-1.50,2.10,21.10],[1.50,2.00,20.50],[0.80,2.05,0.40],[2.40,2.05,0.40]],
 [[2.70,2.60,22.40],[3.50,2.40,21.40],[6.10,2.25,-1.20],[6.30,2.20,-1.10]],
 [[4.60,2.00,19.20],[3.90,1.80,18.40],[1.60,1.95,0.40],[1.60,1.90,0.40]],
 [[4.40,2.45,17.80],[5.00,2.30,17.00],[6.35,2.05,-2.20],[6.45,2.00,-2.10]],
 [[-1.75,2.80,13.70],[-1.35,2.65,13.00],[-2.45,1.60,-0.20],[-2.45,1.55,-0.20]],
 [[0.50,2.70,13.10],[0.20,2.50,12.30],[-1.20,2.45,-0.80],[-1.10,2.40,-0.80]],
 [[1.20,2.60,13.50],[1.50,2.40,12.70],[1.20,2.25,-1.40],[1.30,2.20,-1.40]],
 [[-0.35,2.30,11.90],[-0.05,2.20,11.20],[0.35,2.30,-0.20],[0.35,2.25,-0.20]],
 [[-7.00,2.70,19.60],[-5.60,2.40,18.40],[-1.20,2.15,-1.00],[-1.00,2.05,-0.90]]
];
// pose naik motor: dir=+1 hadap kanan, -1 hadap kiri. mx,mz posisi motor.
function riderPose(mx,mz,dir,expr,headYaw=0,footDown=false){
 const rotY=dir>0?Math.PI/2:-Math.PI/2;
 pose(raka,{pos:[mx-dir*0.18,0.58,mz],rotY,expr,headYaw,lean:0.1,
  armL:[[-0.5,1.32,0.42],[-0.38,1.0,0.78]],armR:[[0.5,1.32,0.42],[0.38,1.0,0.78]],
  legL:[[-0.34,0.62,0.34],[-0.36,footDown?-0.5:0.02,footDown?0.18:0.24]],
  legR:[[0.34,0.62,0.34],[0.36,0.02,0.24]]});}
function passengerPose(mx,mz,dir,armMode){
 const rotY=dir>0?Math.PI/2:-Math.PI/2;
 const armL=armMode==='point'?[[-0.52,1.72,0.4],[-0.72,2.18,0.92]]:
   [[-0.5,1.5,0.45],[-0.34,1.72,0.98]]; // tangan kiri di bahu Raka / nunjuk
 pose(wanita,{pos:[mx-dir*0.88,0.66,mz],rotY,expr:'ghost',headTilt:0.08,
  armL,armR:[[0.52,1.36,0.3],[0.44,1.12,0.42]],
  legL:[[-0.3,0.55,0.3],[-0.38,0.0,0.18]],legR:[[0.3,0.55,0.3],[0.38,0.0,0.18]]});
 return [mx-dir*0.88+dir*0.42,0.66+1.12,mz-0.44];} // grip payung dunia approx
function setMotor(mx,mz,dir,moving,t,lightOn=true){
 motor.visible=true;motor.position.set(mx,0,mz);motor.rotation.y=dir>0?0:Math.PI;
 motor.rotation.z=moving?Math.sin(t*23)*0.006:0;
 const spin=moving?t*9:2.2;motorWheels.forEach(w=>w.rotation.z=-dir*spin);
 motor.userData.cone.visible=lightOn;motor.userData.light.visible=lightOn;
 motor.userData.wetSeat.visible=true;}
function setUmbrella(grip,tilt=0.1){
 umbrella.visible=true;
 umbrella.position.set(grip[0]-0.22,grip[1]+1.56,grip[2]);
 umbrella.rotation.set(0.05,0,tilt);
 return{x:umbrella.position.x-0.08,z:umbrella.position.z,y:umbrella.position.y+0.05,r:1.14};}
function standingGrip(pos,rotY,handLocal){
 const c=Math.cos(rotY),s=Math.sin(rotY);
 return[pos[0]+handLocal[0]*c+handLocal[2]*s,pos[1]+handLocal[1],pos[2]-handLocal[0]*s+handLocal[2]*c];}
window.renderFrame=f=>{
 const t=Math.min(f/30,TOTAL-0.001);
 let shot=0;while(shot<15&&t>=STARTS[shot+1])shot++;
 const lt=t-STARTS[shot],dur=SHOT_DUR[shot],u=lt/dur;
 const indoor=shot>=11&&shot<=14;
 OUT.visible=!indoor;IN.visible=indoor;
 reflPlane.visible=!indoor;
 rainLayers.forEach(l=>l.lines.visible=!indoor);
 roofDrips.lines.visible=!indoor;splashPts.pts.visible=!indoor;
 mists.forEach(m=>m.sp.visible=!indoor);
 pose(raka,{visible:false});pose(wanita,{visible:false});pose(pakrt,{visible:false});
 raka.setOutfit(!indoor); // jas hujan + celana jas hujan di semua shot luar, lepas di dalam rumah
 sleepBlanket.visible=false;raka.legs.Lshoe.visible=true;raka.legs.Rshoe.visible=true;
 for(const s of['L','R']){raka.legs[s+'t'].visible=true;raka.legs[s+'s'].visible=true;}
 motor.visible=false;umbrella.visible=false;noteSmall.visible=false;noteBig.visible=false;helmetProp.visible=false;
 wheelSplash.pts.visible=false;
 let canopy={x:0,z:0,y:-10,r:0.01};
 const cam=CAM[shot],ce=ease(u);
 camera.position.set(...lerpV(cam[0],cam[1],ce));
 camera.lookAt(...lerpV(cam[2],cam[3],ce));
 // petir jauh: kilat halus di momen tertentu tiap shot
 const flashT=[1.4,4.6,2.2,5.4,3.1,4.8,2.6,3.4,4.4,5.8,3.6,2.4,4.2,5.0,3.0,4.8][shot];
 const flash=Math.max(0,1-Math.abs(lt-flashT)*7)*0.55+Math.max(0,1-Math.abs(lt-flashT-0.28)*9)*0.35;
 hemi.intensity=(indoor?0.75:0.95)+flash;moon.intensity=0.85+flash*0.9;
 scene.background.setHex(indoor?0x141a24:0x1c2735);
 if(flash>0.25&&!indoor)scene.background.setHex(0x3a4c63);
 const sway=Math.sin(t*2.1)*0.015;grassUniform.value=t;
 if(shot===0){ // halte kosong, sosok samar jauh di bawah lampu kanan
  pose(wanita,{pos:[2.9,0,-1.45],rotY:-0.2,expr:'ghost',headTilt:0.1,
   armR:[[0.52,1.36,0.3],[0.44,1.12,0.42]]});
  canopy=setUmbrella(standingGrip([2.9,0,-1.45],-0.2,[0.44,1.12,0.42]),0.1+sway);}
 if(shot===1){const mx=lerp(-4.6,0.6,ease(u));
  setMotor(mx,0.9,1,true,t);riderPose(mx,0.9,1,'tired');
  wheelSplash.pts.visible=true;wheelSplash.pts.position.set(mx-0.9,0,0.9);}
 if(shot===2){setMotor(0.2,0.9,1,false,t);riderPose(0.2,0.9,1,'tired',-0.15,true);
  raka.headG.rotation.x=-0.22+Math.sin(t*1.6)*0.05;}
 if(shot===3){const wp=[-2.0,0,-1.5];
  pose(wanita,{pos:wp,rotY:0.12,expr:'ghost',headTilt:0.1+Math.sin(t*0.9)*0.02,
   armR:[[0.52,1.36,0.3],[0.44,1.12,0.42]]});
  canopy=setUmbrella(standingGrip(wp,0.12,[0.44,1.12,0.42]),0.1+sway);}
 if(shot===4||shot===5){setMotor(1.9,0.9,-1,false,t);riderPose(1.9,0.9,-1,shot===4?'smile':'think',0.35,true);
  if(shot===4){ // gestur nawarin: tangan kiri terangkat ke arah perempuan
   setLimb(raka.arms.Lu,V(-0.3,1.62,0),V(-0.62,1.5,0.35));
   setLimb(raka.arms.Lf,V(-0.62,1.42,0.4),V(-0.86,1.5+Math.sin(t*5)*0.04,0.66));
   raka.hands.L.position.set(-0.86,1.5+Math.sin(t*5)*0.04,0.66);}
  if(shot===4){const wp=[-2.0,0,-1.5];
   pose(wanita,{pos:wp,rotY:lerp(0.12,0.65,ease(u)),expr:'ghost',headTilt:0.1,
    armR:[[0.52,1.36,0.3],[0.44,1.12,0.42]]});
   canopy=setUmbrella(standingGrip(wp,lerp(0.12,0.65,ease(u)),[0.44,1.12,0.42]),0.1+sway);}
  else{ // ngangguk, jalan ke motor, naik
   if(u<0.3){const wp=[-2.0,0,-1.5];
    pose(wanita,{pos:wp,rotY:0.65,expr:'ghost',headTilt:0.1+Math.max(0,Math.sin(u/0.3*Math.PI))*0.3,
     armR:[[0.52,1.36,0.3],[0.44,1.12,0.42]]});
    canopy=setUmbrella(standingGrip(wp,0.65,[0.44,1.12,0.42]),0.1+sway);}
   else if(u<0.72){const k=ease((u-0.3)/0.42);
    const wp=[lerp(-2.0,2.78,k),0,lerp(-1.5,0.55,k)];
    walkPose(wanita,wp,1.25,t*5.2,'ghost',0.12,0.03,[[0.52,1.36,0.3],[0.44,1.12,0.42]]);
    canopy=setUmbrella(standingGrip(wp,1.25,[0.44,1.12,0.42]),0.1+sway);}
   else{const grip=passengerPose(1.9,0.9,-1,'shoulder');
    canopy=setUmbrella(grip,0.1+sway);}}}
 if(shot===6||shot===7){const mx=shot===6?lerp(-3.2,3.4,ease(u)):lerp(0.2,3.6,ease(u));
  setMotor(mx,0.9,1,true,t);
  riderPose(mx,0.9,1,shot===6?'think':'flat',shot===7?-0.55:0.2);
  const grip=passengerPose(mx,0.9,1,'shoulder');
  canopy=setUmbrella(grip,0.12+sway);
  wheelSplash.pts.visible=true;wheelSplash.pts.position.set(mx-0.95,0,0.9);}
 if(shot===8){setMotor(4.4,0.9,1,false,t);riderPose(4.4,0.9,1,'think',0.5,true);
  const grip=passengerPose(4.4,0.9,1,'point');
  canopy=setUmbrella(grip,0.1+sway);}
 if(shot===9){setMotor(3.4,0.9,1,false,t);
  const turn=ease((u-0.25)/0.4);
  riderPose(3.4,0.9,1,turn>0.5?'shock':'flat',lerp(0.2,-2.5,turn),true);
  raka.g.rotation.y=lerp(Math.PI/2,Math.PI/2-0.85,turn);raka.headG.rotation.y=lerp(0.2,-1.15,turn);}
 if(shot===10){ // berteduh di bawah atap pos ronda, motor parkir tepi jalan kena hujan
  setMotor(4.45,1.3,1,false,t,false);
  pose(pakrt,{pos:[7.2,0,-1.12],rotY:-0.6,expr:'sad',headTilt:0.08+Math.sin(t*6)*0.03,
   armL:[[-0.52,1.42,0.42],[-0.66,1.2,0.8]],armR:[[0.52,1.5,0.42],[0.68,1.36+Math.sin(t*6)*0.05,0.82]]});
  pose(raka,{pos:[5.95,0,-1.1],rotY:0.85,expr:'shock',headTilt:0.05,
   armL:[[-0.5,1.3,0.4],[-0.55,1.02,0.72]],armR:[[0.5,1.32,0.4],[0.55,1.08,0.7]]});
  helmetProp.visible=true;helmetProp.position.set(4.2,1.02,1.3);helmetProp.rotation.set(0.4,0.6,0.2);}
 if(shot===11){ // tidur miring natural: kepala profil samping di bantal, leher-bahu nyambung,
  // badan memanjang di bawah selimut, mata terbuka gelisah, sesekali gelisah bergeser
  doorPanel.rotation.y=0;sleepBlanket.visible=true;
  raka.legs.Lshoe.visible=false;raka.legs.Rshoe.visible=false;
  for(const s of['L','R']){raka.legs[s+'t'].visible=false;raka.legs[s+'s'].visible=false;} // kaki di bawah selimut
  const toss=Math.sin(t*0.9)*0.02;
  pose(raka,{pos:[-2.05,1.14,0.9],rotZ:Math.PI/2+toss,expr:'sad',
   armL:[[-0.42,1.78,0.12],[-0.4,2.02,0.28]], // lengan bawah di bawah kepala/bantal
   armR:[[0.34,1.4,0.34],[0.14,1.06,0.5]],   // lengan atas istirahat di atas selimut depan
   legL:[[-0.14,0.55,0.04],[-0.15,0.1,0.06]],
   legR:[[0.16,0.58,0.14],[0.18,0.16,0.2]]});
  raka.headG.rotation.set(0.06,0.12,0.05+Math.sin(t*1.3)*0.03);
  raka.eyeL.scale.y=1.3;raka.eyeR.scale.y=1.3; // mata terbuka lebar gelisah
  raka.browL.position.y=0.1;raka.browR.position.y=0.1;}
 if(shot===12){doorPanel.rotation.y=0;
  pose(raka,{pos:[-1.75,0.52,1.72],rotY:0.35,expr:'think',headYaw:0.55,headTilt:0.12,
   armL:[[-0.48,1.3,0.35],[-0.52,1.0,0.62]],armR:[[0.5,1.45,0.35],[0.42,1.78,0.5]],
   legL:[[-0.22,0.5,0.42],[-0.24,-0.48,0.5]],legR:[[0.22,0.5,0.42],[0.24,-0.48,0.5]]});}
 if(shot===13){const open=ease((u-0.12)/0.38);doorPanel.rotation.y=-open*1.95;
  pose(raka,{pos:[0.15,0,-0.55],rotY:0.5,expr:open>0.5?'shock':'think',headYaw:0.3,
   armL:[[-0.5,1.35,0.4],[-0.62,1.15,0.75]],armR:[[0.52,1.4,0.42],[0.66,1.28,0.8]]});
  umbrella.visible=true;umbrella.position.set(1.5,2.02,-3.05);umbrella.rotation.set(0.04,0,0.05);
  canopy={x:1.42,z:-3.05,y:2.07,r:1.14};
  noteSmall.visible=open>0.4;noteSmall.position.set(1.66,0.92,-3.02);noteSmall.rotation.set(-0.1,0.25,0.12);}
 if(shot===14){doorPanel.rotation.y=-1.85;
  // tangan pegang tepi bawah kertas, tidak nutup tulisan; kertas sejajar badan
  pose(raka,{pos:[0.35,0,0.15],rotY:0.45,expr:'warm',headTilt:0.16,
   armL:[[-0.56,1.32,0.42],[-0.62,1.04,0.84]],armR:[[0.56,1.32,0.42],[0.62,1.04,0.84]]});
  noteBig.visible=true;noteBig.position.set(0.73,1.24,0.94);noteBig.rotation.set(-0.06,0.45,0);
  // payung tetap di teras di balik pintu terbuka, tidak masuk/nembus dinding
  umbrella.visible=true;umbrella.position.set(1.5,2.02,-3.05);umbrella.rotation.set(0.04,0,0.05);
  canopy={x:1.42,z:-3.05,y:2.07,r:1.14};}
 if(shot===15){setMotor(-0.4,1.0,1,false,t);
  const rp=[-2.05,0,-0.85];
  pose(raka,{pos:rp,rotY:0.25,expr:'warm',headTilt:0.06,
   armR:[[0.52,1.36,0.3],[0.44,1.12,0.42]]});
  canopy=setUmbrella(standingGrip(rp,0.25,[0.44,1.12,0.42]),0.1+sway);}
 // hujan + tetes (luar) / garis jendela (indoor)
 if(!indoor){
  for(const layer of rainLayers){
   for(let i=0;i<layer.count;i++){const sd=layer.seed[i];
    let y=13-((sd[1]+t*sd[3])%13);
    let x=sd[0]+(13-y)*WIND;let z=sd[2];
    // hujan tidak nembus atap halte / pos ronda: geser ke tepi depan atap
    if(y<3.15&&x>-4.55&&x<0.15&&z>-2.95&&z<-0.95)z=-0.88;
    else if(y<3.3&&x>4.7&&x<8.5&&z>-4.15&&z<-1.05)z=-0.68; // di luar tepi atap pos ronda
    const dx=x-canopy.x,dz=z-canopy.z,d2=dx*dx+dz*dz;
    if(d2<canopy.r*canopy.r&&y<canopy.y+0.12){
     const d=Math.sqrt(d2)||0.001,push=(canopy.r+0.03)/d;
     x=canopy.x+dx*push;const zz=canopy.z+dz*push;
     layer.pos.set([x,y,zz,x-WIND*layer.len,y+layer.len,zz],i*6);continue;}
    layer.pos.set([x,y,z,x-WIND*layer.len,y+layer.len,z],i*6);}
   layer.g.attributes.position.needsUpdate=true;}
  rimDrips.lines.visible=umbrella.visible;
  if(umbrella.visible)for(let i=0;i<rimDrips.seed.length;i++){const[a,ph,sp]=rimDrips.seed[i];
   const fall=((ph+t*sp)%1),y=canopy.y-0.08-fall*1.6;
   const x=canopy.x+Math.cos(a)*(canopy.r+0.02)+fall*WIND*1.6,z=canopy.z+Math.sin(a)*(canopy.r+0.02);
   rimDrips.pos.set([x,y,z,x-WIND*0.16,y+0.16,z],i*6);}
  rimDrips.g.attributes.position.needsUpdate=true;
  for(let i=0;i<roofDrips.seed.length;i++){const[ex,ey,ez,ph,sp]=roofDrips.seed[i];
   const fall=((ph+t*sp)%1),y=ey-fall*ey;
   roofDrips.pos.set([ex+fall*WIND*ey*0.55,y,ez,ex+fall*WIND*ey*0.55-WIND*0.2,y+0.2,ez],i*6);}
  roofDrips.g.attributes.position.needsUpdate=true;
  for(const r of ripples){const uu=((r.phase+t*r.speed)%1);
   const sc2=0.04+uu*r.max;r.m.scale.set(sc2,sc2*0.55,1);r.m.material.opacity=0.55*(1-uu);}
  for(let i=0;i<splashPts.seed.length;i++){const[px,pz,ph,sp,vx,vz]=splashPts.seed[i];
   const uu=((ph+t*sp)%1);
   splashPts.pos.set([px+vx*uu,0.03+Math.sin(uu*Math.PI)*0.16,pz+vz*uu],i*3);}
  splashPts.g.attributes.position.needsUpdate=true;
  if(wheelSplash.pts.visible){for(let i=0;i<wheelSplash.seed.length;i++){
    const[vx,vy,vz,ph]=wheelSplash.seed[i];const uu=((ph+t*2.6)%1);
    wheelSplash.pos.set([vx*uu-uu*0.7,0.05+vy*uu*(1-uu)*1.4,vz*uu],i*3);}
   wheelSplash.g.attributes.position.needsUpdate=true;}
  for(const m of mists){m.sp.position.x=m.x0+Math.sin(t*0.14+m.seed)*1.6;m.sp.lookAt(camera.position);}
 }else{
  rimDrips.lines.visible=umbrella.visible;
  if(umbrella.visible)for(let i=0;i<rimDrips.seed.length;i++){const[a,ph,sp]=rimDrips.seed[i];
   const fall=((ph+t*sp)%1),y=canopy.y-0.08-fall*1.9;
   const x=canopy.x+Math.cos(a)*(canopy.r+0.02),z=canopy.z+Math.sin(a)*(canopy.r+0.02);
   if(z>-2.38){rimDrips.pos.set([x,-1,-3.2,x,-1,-3.2],i*6);continue;} // tetes hanya di teras luar, tidak masuk rumah
   rimDrips.pos.set([x,y,z,x,y+0.16,z],i*6);}
  rimDrips.g.attributes.position.needsUpdate=true;
  for(let i=0;i<winStreaks.seed.length;i++){const[wx,ph,sp]=winStreaks.seed[i];
   const fall=((ph+t*sp)%1),y=3.05-fall*1.5;
   winStreaks.pos.set([wx,y,0,wx,y+0.22,0],i*6);}
  winStreaks.g.attributes.position.needsUpdate=true;
 }
 const phrases=SUBS[shot];
 sub.textContent=u<0.52?phrases[0]:phrases[1];
 if(!indoor){reflMat.uniforms.uTime.value=t;renderReflection();}
 renderer.render(scene,camera);
};
window.ready=true;window.renderFrame(0);
