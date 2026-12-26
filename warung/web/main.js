import * as THREE from './lib/three.module.js';
import {SHOT_DUR} from './timing.js';
const cv=document.getElementById('c'), sub=document.getElementById('sub');
const renderer=new THREE.WebGLRenderer({canvas:cv,antialias:true,preserveDrawingBuffer:true});
const SC=parseFloat(new URLSearchParams(location.search).get('s')||'1');
renderer.setSize(1080*SC,1920*SC,false);cv.style.width=(1080*SC)+'px';cv.style.height=(1920*SC)+'px';
document.getElementById('wrap').style.width=(1080*SC)+'px';document.getElementById('wrap').style.height=(1920*SC)+'px';
sub.style.fontSize=(62*SC)+'px';sub.style.bottom=(200*SC)+'px';
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.28;renderer.outputColorSpace=THREE.SRGBColorSpace;
const scene=new THREE.Scene();scene.background=new THREE.Color(0x0a1830);scene.fog=new THREE.FogExp2(0x0d1d38,0.014);
const camera=new THREE.PerspectiveCamera(42,1080/1920,0.1,220);
{const es=new THREE.Scene();es.background=new THREE.Color(0x16283f);
 const warm=new THREE.Mesh(new THREE.PlaneGeometry(10,4),new THREE.MeshBasicMaterial({color:0xff9a3c}));warm.position.set(0,3,-6);es.add(warm);
 const cool=new THREE.Mesh(new THREE.PlaneGeometry(14,6),new THREE.MeshBasicMaterial({color:0x33507a}));cool.position.set(0,6,6);cool.rotation.y=Math.PI;es.add(cool);
 const pm=new THREE.PMREMGenerator(renderer);scene.environment=pm.fromScene(es,0.04).texture;}
const hemi=new THREE.HemisphereLight(0x9fc0f0,0x24301e,0.85);scene.add(hemi);
const moon=new THREE.DirectionalLight(0xaac8ff,1.05);moon.position.set(-8,18,10);moon.castShadow=true;
moon.shadow.mapSize.set(1024,1024);moon.shadow.camera.left=-18;moon.shadow.camera.right=18;moon.shadow.camera.top=18;moon.shadow.camera.bottom=-18;moon.shadow.bias=-0.0005;
scene.add(moon);scene.add(moon.target);
function mulberry32(seed){let a=seed>>>0;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
const sceneRand=mulberry32(20261226);const rnd=(a,b)=>a+sceneRand()*(b-a);
function tex(w,h,fn,rx=1,ry=1){const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t;}
const woodTex=base=>tex(256,256,(g,w,h)=>{g.fillStyle=base;g.fillRect(0,0,w,h);for(let y=0;y<h;y+=32){g.fillStyle='rgba(0,0,0,.35)';g.fillRect(0,y,w,3);for(let i=0;i<40;i++){g.strokeStyle=`rgba(255,200,150,${rnd(.03,.1)})`;g.beginPath();const yy=y+rnd(4,28);g.moveTo(0,yy);g.bezierCurveTo(w*.3,yy+rnd(-3,3),w*.7,yy+rnd(-3,3),w,yy);g.stroke();}}},2,2);
const asphaltTex=tex(256,256,(g,w,h)=>{g.fillStyle='#191d24';g.fillRect(0,0,w,h);for(let i=0;i<5000;i++){g.fillStyle=`rgba(${180+rnd(-60,60)},${190+rnd(-60,60)},210,${rnd(.05,.25)})`;g.fillRect(rnd(0,w),rnd(0,h),rnd(1,2.5),rnd(1,2.5));}},30,3);
const roofTex=tex(256,128,(g,w,h)=>{g.fillStyle='#5a3b33';g.fillRect(0,0,w,h);for(let x=0;x<w;x+=16){const gr=g.createLinearGradient(x,0,x+16,0);gr.addColorStop(0,'rgba(0,0,0,.5)');gr.addColorStop(.5,'rgba(255,220,190,.25)');gr.addColorStop(1,'rgba(0,0,0,.5)');g.fillStyle=gr;g.fillRect(x,0,16,h);}},4,2);
const grassTex=tex(256,256,(g,w,h)=>{g.fillStyle='#1d3a22';g.fillRect(0,0,w,h);for(let i=0;i<3000;i++){g.strokeStyle=`rgba(${60+rnd(0,60)},${130+rnd(0,70)},60,${rnd(.2,.6)})`;const x=rnd(0,w),y=rnd(0,h);g.beginPath();g.moveTo(x,y);g.lineTo(x+rnd(-2,2),y-rnd(3,8));g.stroke();}},20,8);
const tileTex=tex(256,256,(g,w,h)=>{g.fillStyle='#8a7a5e';g.fillRect(0,0,w,h);for(let y=0;y<4;y++)for(let x=0;x<4;x++){g.fillStyle=(x+y)%2?'#9a8a6c':'#7d6c52';g.fillRect(x*64+2,y*64+2,60,60);}},6,6);
const batikTex=tex(256,256,(g,w,h)=>{g.fillStyle='#5b3a6e';g.fillRect(0,0,w,h);g.strokeStyle='#e8c87a';g.lineWidth=3;for(let y=0;y<4;y++)for(let x=0;x<4;x++){g.beginPath();g.arc(x*64+32,y*64+32,20,0,7);g.stroke();g.beginPath();g.arc(x*64+32,y*64+32,9,0,7);g.stroke();g.fillStyle='#c96f4a';g.beginPath();g.arc(x*64+32,y*64+32,4,0,7);g.fill();}},2,2);
const sarungTex=tex(256,256,(g,w,h)=>{g.fillStyle='#274156';g.fillRect(0,0,w,h);for(let x=0;x<w;x+=32){g.fillStyle='#3d6a8a';g.fillRect(x,0,14,h);}for(let y=0;y<h;y+=32){g.fillStyle='rgba(232,200,122,.5)';g.fillRect(0,y,w,3);}},3,1);
const weaveTex=tex(128,128,(g,w,h)=>{g.fillStyle='#c9a45c';g.fillRect(0,0,w,h);g.strokeStyle='rgba(110,80,30,.85)';g.lineWidth=3;for(let i=-h;i<w;i+=14){g.beginPath();g.moveTo(i,0);g.lineTo(i+h,h);g.stroke();g.beginPath();g.moveTo(i+h,0);g.lineTo(i,h);g.stroke();}},3,1);
const M={
 road:new THREE.MeshPhysicalMaterial({map:asphaltTex,roughness:0.18,metalness:0.05,clearcoat:0.9,clearcoatRoughness:0.2,envMapIntensity:0.35}),
 grass:new THREE.MeshStandardMaterial({map:grassTex,roughness:0.95}),
 water:new THREE.MeshPhysicalMaterial({color:0x0d2438,roughness:0.08,clearcoat:1,envMapIntensity:0.25}),
 black:new THREE.MeshStandardMaterial({color:0x14161a,roughness:0.55}),
 white:new THREE.MeshPhysicalMaterial({color:0xffffff,emissive:0x555a60,emissiveIntensity:0.35,roughness:0.32,clearcoat:0.5,clearcoatRoughness:0.3}),
 chrome:new THREE.MeshStandardMaterial({color:0xd8dee6,roughness:0.15,metalness:1,envMapIntensity:1.8}),
 window:new THREE.MeshStandardMaterial({color:0xffc06a,emissive:0xff9a30,emissiveIntensity:2.4,roughness:0.4}),
 lampGlow:new THREE.MeshStandardMaterial({color:0xffd9a0,emissive:0xffa640,emissiveIntensity:4}),
 roof:new THREE.MeshStandardMaterial({map:roofTex,roughness:0.6,metalness:0.35}),
 leaf:new THREE.MeshStandardMaterial({color:0x1e4d2a,roughness:0.95}),
 trunk:new THREE.MeshStandardMaterial({color:0x3a2a1e,roughness:0.95}),
 tile:new THREE.MeshStandardMaterial({map:tileTex,roughness:0.5}),
};
const woodM=c=>new THREE.MeshStandardMaterial({map:woodTex(c),roughness:0.8});
const std=(c,r=0.8)=>new THREE.MeshStandardMaterial({color:c,roughness:r});
function box(w,h,d,m,x=0,y=0,z=0,parent=scene){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o;}
function cyl(r1,r2,h,m,x=0,y=0,z=0,parent=scene,seg=20){const o=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,seg),m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o;}
function sph(r,m,x=0,y=0,z=0,parent=scene){const o=new THREE.Mesh(new THREE.SphereGeometry(r,32,24),m);o.position.set(x,y,z);o.castShadow=true;parent.add(o);return o;}
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
function limbMesh(r,m,parent){const o=new THREE.Mesh(new THREE.CapsuleGeometry(r,1,6,14),m);o.castShadow=true;parent.add(o);return o;}
function setLimb(o,a,b){const d=new THREE.Vector3().subVectors(b,a),len=Math.max(d.length()-0.001,0.001);o.scale.set(1,len,1);o.position.copy(a).addScaledVector(d,0.5);o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());}
function limb(a,b,r,m,parent){const o=limbMesh(r,m,parent);setLimb(o,a,b);return o;}
function signMesh(w,h,lines,bg,fg,border){const c=document.createElement('canvas');c.width=1024;c.height=Math.round(1024*h/w);const g=c.getContext('2d');
 g.fillStyle=bg;g.fillRect(0,0,c.width,c.height);if(border){g.strokeStyle=border;g.lineWidth=16;g.strokeRect(12,12,c.width-24,c.height-24);}
 g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';
 let fs=Math.min(c.height/(lines.length*1.25),190);g.font=`800 ${fs}px Arial`;
 const mw=Math.max(...lines.map(L=>g.measureText(L).width));
 if(mw>c.width-70){fs*= (c.width-70)/mw;g.font=`800 ${fs}px Arial`;}
 lines.forEach((L,i)=>g.fillText(L,c.width/2,c.height*(i+0.5)/lines.length));
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;
 const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,0.07),[M.trunk,M.trunk,M.trunk,M.trunk,new THREE.MeshStandardMaterial({map:t,roughness:0.6}),M.trunk]);
 o.castShadow=true;return o;}

// ===== outdoor set =====
const OUT=new THREE.Group();scene.add(OUT);
{const grass=new THREE.Mesh(new THREE.PlaneGeometry(100,44),M.grass);grass.rotation.x=-Math.PI/2;grass.position.set(0,-0.02,-5);grass.receiveShadow=true;OUT.add(grass);
 const road=new THREE.Mesh(new THREE.PlaneGeometry(100,4.6),M.road);road.rotation.x=-Math.PI/2;road.position.set(0,0,0.6);road.receiveShadow=true;OUT.add(road);
 for(let x=-44;x<46;x+=4)box(1.8,0.015,0.16,std(0xd8d2b8,0.4),x,0.012,0.6,OUT);
 for(let i=0;i<2;i++){const w=new THREE.Mesh(new THREE.PlaneGeometry(100,2.2),M.water);w.rotation.x=-Math.PI/2;w.position.set(0,0.02-i*0.05,5.4+i*2.4);w.receiveShadow=true;OUT.add(w);
  for(let x=-32;x<34;x+=1.2){const s=cyl(0.012,0.02,rnd(0.25,0.45),M.leaf,x+rnd(-.3,.3),0.18,5.4+i*2.4+rnd(-0.9,0.9),OUT);s.castShadow=false;}}}
{const n=800,pos=new Float32Array(n*3);for(let i=0;i<n;i++){pos[i*3]=rnd(-60,60);pos[i*3+1]=rnd(9,34);pos[i*3+2]=rnd(-45,-18);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));
 OUT.add(new THREE.Points(g,new THREE.PointsMaterial({color:0xcfe0ff,size:0.09,transparent:true,opacity:0.9})));}
const moonDisc=sph(1.1,new THREE.MeshBasicMaterial({color:0xe8efff}),-15,15,-34,OUT);moonDisc.castShadow=false;
function house(x,z,wall,scale=1){const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(scale);OUT.add(g);const wm=woodM(wall);
 for(const[px,pz]of[[-1.7,-1.2],[1.7,-1.2],[-1.7,1.2],[1.7,1.2],[0,1.2],[0,-1.2]])cyl(0.09,0.11,1.5,M.trunk,px,0.75,pz,g);
 box(4.4,0.18,3.4,wm,0,1.55,0,g);box(4.0,2.3,3.0,wm,0,2.8,0,g);
 const roof=new THREE.Mesh(new THREE.ConeGeometry(3.3,1.7,4),M.roof);roof.position.y=4.8;roof.rotation.y=Math.PI/4;roof.scale.set(1.15,1,0.82);roof.castShadow=true;g.add(roof);
 box(0.95,1.7,0.08,woodM('#4a3220'),-0.9,2.45,1.54,g);sph(0.05,M.chrome,-0.55,2.45,1.6,g);
 box(1.1,1.0,0.07,M.window,0.9,3.0,1.53,g);box(0.07,1.0,0.1,M.trunk,0.9,3.0,1.56,g);
 box(4.4,0.14,1.1,wm,0,1.5,2.1,g);for(let i=0;i<4;i++)box(1.0,0.12,0.34,wm,-0.9,1.32-i*0.36,2.75+i*0.3,g);
 const pl=sph(0.11,M.lampGlow,0.2,3.55,1.75,g);pl.castShadow=false;
 const pt=new THREE.PointLight(0xffa050,6,10,1.9);pt.position.set(0.2,3.55,2.1);g.add(pt);
 for(let i=0;i<9;i++)box(0.07,0.75,0.05,M.trunk,-2.4+i*0.6,0.38,3.6,g);
 box(5.0,0.07,0.05,M.trunk,0,0.62,3.6,g);return g;}
house(-16,-6.8,'#7a5a3a',1.0);house(-9.5,-7.2,'#6b7f8a',1.05);house(10,-7,'#77604e',1.05);house(16.5,-6.6,'#2e6b3e',1.1);house(-23,-7,'#8a6a45',0.95);
function lamp(x,z=-2.2){const g=new THREE.Group();g.position.set(x,0,z);OUT.add(g);
 cyl(0.05,0.07,4.2,M.black,0,2.1,0,g);const arm=cyl(0.04,0.04,1.1,M.black,0,4.15,0.5,g);arm.rotation.x=Math.PI/2.3;
 const bulb=sph(0.16,M.lampGlow,0,4.05,0.95,g);bulb.castShadow=false;
 const pt=new THREE.PointLight(0xff9540,11,13,1.9);pt.position.set(0,4.0,1.0);g.add(pt);
 const cone=new THREE.Mesh(new THREE.ConeGeometry(1.7,4.0,32,1,true),new THREE.MeshBasicMaterial({color:0xffa050,transparent:true,opacity:0.07,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));
 cone.position.set(0,2.05,0.95);g.add(cone);return g;}
[-18,-11,8,15,22].forEach(x=>lamp(x));
// trees: per-tree locked seed (fix pohon berubah-ubah)
function tree(x,z,s=1,seedIndex=0,parent=OUT){const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(s);parent.add(g);
 const treeRand=mulberry32(0x5eed0000+seedIndex*7919);const trnd=(a,b)=>a+treeRand()*(b-a);
 const branch=(a,dir,len,r,depth)=>{const b=a.clone().addScaledVector(dir,len);limb(a,b,r,M.trunk,g);
  if(depth<=0)return[b];let tips=[];const n=depth===3?3:2;
  for(let i=0;i<n;i++){const d=dir.clone();d.x+=trnd(-0.55,0.55);d.z+=trnd(-0.4,0.4);d.y+=trnd(-0.05,0.35);d.normalize();
   tips=tips.concat(branch(b,d,len*trnd(0.62,0.78),r*0.62,depth-1));}return tips;};
 const tips=branch(V(0,0,0),V(trnd(-0.06,0.06),1,trnd(-0.04,0.04)).normalize(),1.7,0.17,3);
 const leafGeo=new THREE.IcosahedronGeometry(0.30,1);const per=16,total=tips.length*per+70;
 const inst=new THREE.InstancedMesh(leafGeo,new THREE.MeshStandardMaterial({roughness:0.92,flatShading:true,emissive:0x0d2412,emissiveIntensity:0.5}),total);
 const dummy=new THREE.Object3D(),col=new THREE.Color();let idx=0;
 const put=(cx,cy,cz,spread)=>{dummy.position.set(cx+trnd(-spread,spread),cy+trnd(-spread*0.7,spread*0.7),cz+trnd(-spread*0.8,spread*0.8));
  dummy.rotation.set(trnd(0,3),trnd(0,3),trnd(0,3));const sc=trnd(0.65,1.45);dummy.scale.set(sc,sc*trnd(0.7,0.95),sc);dummy.updateMatrix();
  inst.setMatrixAt(idx,dummy.matrix);
  const warm=THREE.MathUtils.clamp(0.5+dummy.position.x*0.35+trnd(-0.2,0.2),0,1);
  col.setHex(0x1e4d2a).lerp(new THREE.Color(0x6a9a3e),warm*0.55);inst.setColorAt(idx,col);idx++;};
 for(const t of tips)for(let i=0;i<per;i++)put(t.x,t.y+0.15,t.z,0.55);
 for(let i=0;i<70;i++){const a=trnd(0,Math.PI*2),rr=trnd(0.2,1.35);put(Math.cos(a)*rr,3.75+trnd(-0.75,0.85)-rr*0.22,Math.sin(a)*rr*0.7,0.3);}
 inst.count=idx;inst.castShadow=true;inst.receiveShadow=true;g.add(inst);return g;}
[[-19,-4,1.2],[-13,-8.5,1.4],[-6.5,-4.4,0.95],[6.8,-4.4,1.0],[13,-8.6,1.35],[20,-4.6,1.15]].forEach((a,i)=>tree(...a,i));
// warung exterior at x=0
const warung=new THREE.Group();warung.position.set(0,0,-4.6);OUT.add(warung);
{const wm=woodM('#8a6a45');
 // enlarged building: 7.8 wide, walls to y4.15, front plane stays z2.2 so furniture/props align
 box(7.8,0.2,5.4,wm,0,0.1,-0.4,warung);
 box(7.8,3.95,0.18,wm,0,2.175,-3.0,warung);box(0.18,3.95,5.4,wm,-3.81,2.175,-0.4,warung);box(0.18,3.95,5.4,wm,3.81,2.175,-0.4,warung);
 box(4.2,3.95,0.18,wm,-1.8,2.175,2.2,warung);box(2.38,3.95,0.18,wm,2.71,2.175,2.2,warung);box(7.8,0.75,0.18,wm,0,3.775,2.2,warung);
 const roof=new THREE.Mesh(new THREE.ConeGeometry(5.4,2.1,4),M.roof);roof.position.y=5.2;roof.rotation.y=Math.PI/4;roof.scale.set(1.05,1,0.72);roof.castShadow=true;warung.add(roof);
 const awn=box(6.4,0.08,1.7,std(0x9c3d2e,0.85),0,3.08,3.2,warung);awn.rotation.x=0.32;
 // sign on the front facade header, fully below the roof slope (no visual
 // overlap with the roof), proud of the wall on clear brackets
 const sign=signMesh(4.7,0.66,['WARUNG BU SARI'],'#7c2d12','#fff7e0','#fbbf24');sign.position.set(0,3.80,2.48);warung.add(sign);
 box(0.09,0.09,0.34,M.trunk,-1.7,3.62,2.36,warung);box(0.09,0.09,0.34,M.trunk,1.7,3.62,2.36,warung);
 box(0.09,0.09,0.34,M.trunk,-1.7,3.98,2.36,warung);box(0.09,0.09,0.34,M.trunk,1.7,3.98,2.36,warung);
 box(1.8,1.4,0.07,M.window,-2.2,2.35,2.32,warung);box(0.07,1.4,0.09,M.trunk,-2.2,2.35,2.34,warung);
 const door=box(1.15,2.85,0.08,woodM('#4a3220'),0.95,1.625,2.24,warung);sph(0.05,M.chrome,0.52,1.6,2.32,warung);
 const bell=sph(0.09,M.chrome,0.95,3.18,2.42,warung);
 const bulb=sph(0.13,M.lampGlow,0,2.7,3.3,warung);bulb.castShadow=false;
 const pt=new THREE.PointLight(0xffa050,14,14,1.8);pt.position.set(0,2.7,3.5);warung.add(pt);
 const cone=new THREE.Mesh(new THREE.ConeGeometry(1.9,2.6,32,1,true),new THREE.MeshBasicMaterial({color:0xffa050,transparent:true,opacity:0.08,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));
 cone.position.set(0,1.4,3.3);warung.add(cone);
 // bench + table front
 box(3.0,0.12,0.5,wm,-0.6,0.55,3.6,warung);box(0.12,0.55,0.45,wm,-1.95,0.28,3.6,warung);box(0.12,0.55,0.45,wm,0.75,0.28,3.6,warung);
 box(2.6,0.1,0.8,wm,-0.6,0.92,3.05,warung);box(0.1,0.92,0.7,wm,-1.75,0.46,3.05,warung);box(0.1,0.92,0.7,wm,0.55,0.46,3.05,warung);
 // crates + jars + gas melon
 box(0.7,0.5,0.7,woodM('#6b4e2e'),3.3,0.45,3.2,warung);box(0.6,0.42,0.6,woodM('#7a5a36'),3.25,0.92,3.2,warung);
 const gas=cyl(0.24,0.24,0.55,std(0x2e8b57,0.4),-3.3,0.48,3.1,warung);
 for(let i=0;i<4;i++)cyl(0.13,0.13,0.34,std([0xd97706,0xb45309,0x92400e,0xca8a04][i],0.35),-1.5+i*0.42,1.22,2.95,warung);
 const menu=signMesh(1.25,1.65,['KOPI','NASI','BUNGKUS'],'#1f2937','#fef3c7','#f59e0b');menu.position.set(3.02,1.72,2.52);warung.add(menu);}
// makam at x=26
const makam=new THREE.Group();makam.position.set(26,0,-3.6);OUT.add(makam);
{const stone=std(0x9aa3ad,0.9);
 for(let i=0;i<7;i++){const x=-3.6+i*1.2,z=-0.6-(i%2)*1.3;
  box(0.55,0.85,0.14,stone,x,0.45,z,makam);
  const top=cyl(0.275,0.275,0.14,stone,x,0.88,z,makam);top.rotation.x=Math.PI/2;
  box(0.8,0.16,1.5,std(0x6b7a5e,0.95),x,0.08,z+0.75,makam);}
 for(let i=0;i<11;i++)box(0.07,0.8,0.05,M.trunk,-4.5+i*0.9,0.4,1.5,makam);
 box(9.2,0.07,0.05,M.trunk,0,0.66,1.5,makam);
 const gs=signMesh(2.4,0.7,['MAKAM KAMPUNG'],'#14532d','#ffffff','#fbbf24');gs.position.set(0.9,1.7,1.55);makam.add(gs);
 cyl(0.06,0.07,1.7,M.trunk,0.0,0.85,1.5,makam);cyl(0.06,0.07,1.7,M.trunk,1.8,0.85,1.5,makam);}
tree(29.5,-5.5,1.5,21);tree(22.5,-5,1.1,22);
const mistPlanes=[];
for(let i=0;i<6;i++){const mp=new THREE.Mesh(new THREE.PlaneGeometry(9,2.2),new THREE.MeshBasicMaterial({color:0xcfe0f2,transparent:true,opacity:0.13,depthWrite:false}));
 mp.position.set(23+i*1.6,0.9,-2.6-(i%3));OUT.add(mp);mistPlanes.push(mp);}
// fireflies
const ffN=60,ffPos=new Float32Array(ffN*3),ffSeed=[];
for(let i=0;i<ffN;i++)ffSeed.push([rnd(-22,30),rnd(0.4,3),rnd(-4,3.5),rnd(0,9)]);
const ffGeo=new THREE.BufferGeometry();ffGeo.setAttribute('position',new THREE.BufferAttribute(ffPos,3));
OUT.add(new THREE.Points(ffGeo,new THREE.PointsMaterial({color:0xffd97a,size:0.09,transparent:true,opacity:0.95,blending:THREE.AdditiveBlending,depthWrite:false})));

// ===== interior set at x=60 =====
const IN=new THREE.Group();IN.position.set(60,0,0);scene.add(IN);
let clockHour,clockMin,drawerBox,drawerLeaves,drawerMoney,noteMesh;
{const wm=woodM('#7a5a3a'),wallM=woodM('#93765a');
 const floor=new THREE.Mesh(new THREE.PlaneGeometry(22,24),M.tile);floor.rotation.x=-Math.PI/2;floor.position.set(0,0,4);floor.receiveShadow=true;IN.add(floor);
 box(13,6.6,0.2,wallM,0,3.3,-3.4,IN);box(0.2,6.6,10,wallM,-5.6,3.3,0.5,IN);box(0.2,6.6,10,wallM,5.6,3.3,0.5,IN);box(22,0.2,24,woodM('#5e4226'),0,5.35,4,IN);
 // counter
 box(5.6,1.05,1.0,wm,-0.6,0.53,-0.9,IN);box(5.9,0.1,1.2,woodM('#5e4226'),-0.6,1.1,-0.9,IN);
 // shelves + jars back wall
 for(let s=0;s<2;s++){box(5.4,0.09,0.55,wm,-0.8,2.5+s*0.95,-3.05,IN);
  for(let i=0;i<7;i++){const c=[0xd97706,0xb45309,0x65a30d,0xca8a04,0x9a3412,0x4d7c0f,0xa16207][(i+s)%7];
   cyl(0.17,0.17,0.46,std(c,0.3),-3.1+i*0.78,2.78+s*0.95,-3.05,IN);
   cyl(0.18,0.18,0.07,std(0x78350f,0.6),-3.1+i*0.78,3.04+s*0.95,-3.05,IN);}}
 // etalase glass with gorengan
 const glassM=new THREE.MeshPhysicalMaterial({color:0xcfe8ff,transparent:true,opacity:0.28,roughness:0.08,clearcoat:1});
 box(1.9,0.75,0.8,glassM,1.35,1.55,-0.9,IN);box(1.95,0.07,0.85,M.chrome,1.35,1.95,-0.9,IN);
 for(let i=0;i<8;i++){const g=sph(0.13,std(0xd99a3c,0.7),0.75+(i%4)*0.4,1.32+Math.floor(i/4)*0.3,-0.9+((i%2)-0.5)*0.3,IN);g.scale.y=0.75;}
 // termos + teko on counter
 cyl(0.24,0.26,0.72,std(0x2563eb,0.35),-2.9,1.51,-0.95,IN);cyl(0.15,0.15,0.12,std(0x1e40af,0.4),-2.9,1.93,-0.95,IN);
 // clock
 const clockG=new THREE.Group();clockG.position.set(2.8,3.32,-3.25);IN.add(clockG);
 const face=cyl(0.62,0.62,0.08,std(0xf8f4e8,0.4),0,0,0,clockG,40);face.rotation.x=Math.PI/2;
 const rim=new THREE.Mesh(new THREE.TorusGeometry(0.62,0.055,12,44),std(0x7c2d12,0.5));clockG.add(rim);
 for(let i=0;i<12;i++){const a=i*Math.PI/6;box(0.045,0.13,0.03,M.black,Math.sin(a)*0.5,Math.cos(a)*0.5,0.06,clockG).rotation.z=-a;}
 clockHour=box(0.07,0.36,0.03,M.black,0,0.14,0.07,clockG);clockHour.geometry.translate(0,0.1,0);clockHour.position.set(0,0,0.07);
 clockMin=box(0.05,0.52,0.03,M.black,0,0.2,0.08,clockG);clockMin.geometry.translate(0,0.16,0);clockMin.position.set(0,0,0.08);
 // menu board + sign
 const menu=signMesh(2.0,1.35,['WARUNG','BU SARI'],'#7c2d12','#fff7e0','#fbbf24');menu.position.set(-3.9,3.9,-3.25);IN.add(menu);
 // hanging bulb
 cyl(0.02,0.02,1.1,M.black,0,4.7,0.6,IN);
 const bulb=sph(0.16,M.lampGlow,0,4.05,0.6,IN);bulb.castShadow=false;
 const pt=new THREE.PointLight(0xffb060,20,17,1.7);pt.position.set(0,3.95,0.8);IN.add(pt);
 const cone=new THREE.Mesh(new THREE.ConeGeometry(2.6,4.0,32,1,true),new THREE.MeshBasicMaterial({color:0xffa050,transparent:true,opacity:0.06,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));
 cone.position.set(0,2.05,0.6);IN.add(cone);
 // table + stools front
 box(2.6,0.11,1.05,wm,0.2,0.95,1.7,IN);box(0.12,0.95,0.9,wm,-0.95,0.48,1.7,IN);box(0.12,0.95,0.9,wm,1.35,0.48,1.7,IN);
 for(const sx of[-0.55,0.95]){cyl(0.34,0.3,0.09,woodM('#5e4226'),sx,0.58,2.75,IN);cyl(0.07,0.09,0.55,M.trunk,sx,0.28,2.75,IN);}
 // drawer unit right of counter
 box(1.7,1.5,0.95,wm,3.35,0.75,-0.9,IN);
 drawerBox=new THREE.Group();drawerBox.position.set(3.35,1.12,-0.35);IN.add(drawerBox);
 box(1.45,0.34,0.85,woodM('#5e4226'),0,0,0,drawerBox);
 box(1.5,0.4,0.07,woodM('#8a6a45'),0,0.02,0.46,drawerBox);sph(0.06,M.chrome,0,0.02,0.53,drawerBox);
 drawerLeaves=new THREE.Group();drawerBox.add(drawerLeaves);
 for(let i=0;i<9;i++){const lf=sph(0.16,std(i%2?0x9a6b2f:0xb07f35,0.95),-0.5+(i%3)*0.5,0.2,-0.25+Math.floor(i/3)*0.25,drawerLeaves);lf.scale.set(1.3,0.16,0.8);lf.rotation.y=i*0.7;}
 drawerMoney=new THREE.Group();drawerBox.add(drawerMoney);
 for(let i=0;i<4;i++){const mn=box(0.8,0.04,0.42,std(i%2?0x7a9a6b:0x93b184,0.85),-0.38+i*0.08,0.22+i*0.045,-0.12+i*0.05,drawerMoney);mn.rotation.y=(i-1.5)*0.16;}
 noteMesh=signMesh(0.95,0.55,['TERIMA','KASIH'],'#fef9e7','#7c2d12',null);
 noteMesh.position.set(0.22,0.5,0.24);noteMesh.rotation.x=-0.85;drawerMoney.add(noteMesh);
 drawerMoney.visible=false;
 // door frame right (entrance) + window left glow
 box(1.3,2.9,0.14,woodM('#4a3220'),4.7,1.45,-3.28,IN);sph(0.06,M.chrome,4.25,1.45,-3.18,IN);
 box(1.7,1.3,0.07,M.window,-4.6,2.6,-3.28,IN);box(0.07,1.3,0.09,M.trunk,-4.6,2.6,-3.24,IN);
 // crates, gas, broom
 box(0.75,0.55,0.75,woodM('#6b4e2e'),-4.6,0.28,1.9,IN);cyl(0.24,0.24,0.55,std(0x2e8b57,0.4),-4.55,0.83,1.9,IN);
 const broom=limb(V(5.28,0,-2.55),V(4.95,1.7,-2.8),0.035,M.trunk,IN);
 const bh=cyl(0.05,0.2,0.5,std(0xc9a45c,0.95),5.3,0.22,-2.53,IN);}
// ===== planar reflection (wet road) =====
const reflRT=new THREE.WebGLRenderTarget(768,768,{samples:2});
const reflMat=new THREE.ShaderMaterial({uniforms:{tRefl:{value:reflRT.texture},uTexMatrix:{value:new THREE.Matrix4()},uTime:{value:0}},
 transparent:true,depthWrite:false,
 vertexShader:`uniform mat4 uTexMatrix;varying vec4 vUv4;varying vec3 vWorld;
  void main(){vec4 wp=modelMatrix*vec4(position,1.0);vWorld=wp.xyz;vUv4=uTexMatrix*vec4(position,1.0);gl_Position=projectionMatrix*viewMatrix*wp;}`,
 fragmentShader:`uniform sampler2D tRefl;uniform float uTime;varying vec4 vUv4;varying vec3 vWorld;
  float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  void main(){vec2 p=vWorld.xz;
   float n=sin(p.x*7.0+sin(p.y*11.0)*2.0)*0.5+sin(p.y*17.0+p.x*3.0)*0.5;
   float grain=(hash(floor(p*9.0))-0.5)*0.6;
   vec4 uv=vUv4;uv.xy+=(vec2(n,grain)*0.007)*uv.w;
   vec3 refl=texture2DProj(tRefl,uv).rgb;
   float wet=0.55+0.45*sin(p.x*0.9+sin(p.y*2.3)*1.7);
   float alpha=clamp(0.52+0.38*wet,0.0,0.88);
   gl_FragColor=vec4(refl*vec3(1.05,1.05,1.12),alpha);}`});
const reflPlane=new THREE.Mesh(new THREE.PlaneGeometry(100,4.6),reflMat);
reflPlane.rotation.x=-Math.PI/2;reflPlane.position.set(0,0.006,0.6);reflPlane.renderOrder=2;OUT.add(reflPlane);
const _rp=new THREE.Plane(),_normal=new THREE.Vector3(),_rwp=new THREE.Vector3(),_cwp=new THREE.Vector3(),
 _rot=new THREE.Matrix4(),_look=new THREE.Vector3(),_clip=new THREE.Vector4(),_view=new THREE.Vector3(),
 _target=new THREE.Vector3(),_q=new THREE.Vector4(),_vcam=new THREE.PerspectiveCamera();
function renderReflection(){
 _rwp.setFromMatrixPosition(reflPlane.matrixWorld);_cwp.setFromMatrixPosition(camera.matrixWorld);
 _rot.extractRotation(reflPlane.matrixWorld);_normal.set(0,0,1).applyMatrix4(_rot).normalize();
 _view.subVectors(_rwp,_cwp);if(_view.dot(_normal)>0)return;
 _view.reflect(_normal).negate().add(_rwp);
 _rot.extractRotation(camera.matrixWorld);_look.set(0,0,-1).applyMatrix4(_rot).add(_cwp);
 _target.subVectors(_rwp,_look).reflect(_normal).negate().add(_rwp);
 _vcam.position.copy(_view);_vcam.up.set(0,1,0).applyMatrix4(_rot).reflect(_normal);
 _vcam.lookAt(_target);_vcam.far=camera.far;_vcam.updateMatrixWorld();_vcam.projectionMatrix.copy(camera.projectionMatrix);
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
 reflPlane.visible=false;const prevRT=renderer.getRenderTarget();
 renderer.setRenderTarget(reflRT);renderer.state.buffers.depth.setMask(true);renderer.render(scene,_vcam);
 renderer.setRenderTarget(prevRT);reflPlane.visible=true;}

// ===== stickman characters =====
const eyeM=new THREE.MeshBasicMaterial({color:0x111318});
function makePerson(o){const g=new THREE.Group();scene.add(g);
 const skin=M.white.clone(),cloth=o.cloth,limbM=std(0x1a1c20,0.6);
 const torso=sph(0.30,cloth,0,1.38,0,g);torso.scale.set(o.wide||0.95,1.3,0.8);
 limb(V(0,1.08,0),V(0,1.72,0),0.13,cloth,g);
 if(o.apron){const ap=box(0.52,0.78,0.06,std(0xb91c1c,0.8),0,1.28,0.24,g);ap.rotation.x=0.06;
  box(0.54,0.09,0.065,std(0x991b1b,0.8),0,1.68,0.23,g);}
 if(o.skirt){const sk=cyl(0.30,0.46,0.95,o.skirt,0,0.72,0,g,24);}
 if(o.sarung){const sa=cyl(0.33,0.38,0.92,new THREE.MeshStandardMaterial({map:sarungTex,roughness:0.85}),0,0.74,0,g,24);}
 if(!o.skirt&&!o.sarung){const tr=cyl(0.235,0.265,0.52,std(0x4a4238,0.95),0,0.87,0,g,20);tr.scale.z=0.82;}
 const headG=new THREE.Group();headG.position.set(0,2.08,0);g.add(headG);
 sph(0.42,skin,0,0,0,headG);
 if(o.hijab){const hm=std(o.hijab,0.85);
  // offset shell: front cap sits inside the head sphere, rim forms a clean
  // circle framing the face (hairline covered, eyes/mouth fully clear)
  const cap=sph(0.47,hm,0,0.07,-0.08,headG);
  const drape=cyl(0.28,0.5,0.66,hm,0,-0.46,-0.11,headG,24);drape.scale.z=0.82;}
 if(o.hat){const hm=new THREE.MeshStandardMaterial({map:weaveTex,roughness:0.9,side:THREE.DoubleSide});
  const brim=cyl(0.62,0.66,0.05,hm,0,0.30,0,headG,32);
  const crown=cyl(0.20,0.34,0.30,hm,0,0.46,0,headG,24);}
 if(o.peci){cyl(0.34,0.37,0.24,std(0x111318,0.7),0,0.42,0,headG,24);}
 const eyeL=sph(0.07,eyeM,-0.15,0.03,0.395,headG),eyeR=sph(0.07,eyeM,0.15,0.03,0.395,headG);
 eyeL.castShadow=eyeR.castShadow=false;
 const cheekM=new THREE.MeshBasicMaterial({color:0xf2a0a0,transparent:true,opacity:0.65});
 for(const s of[-1,1]){const ch=sph(0.07,cheekM,s*0.25,-0.12,0.33,headG);ch.scale.set(1,0.7,0.35);ch.castShadow=false;}
 const browL=limb(V(-0.245,0.20,0.345),V(-0.08,0.23,0.385),0.014,eyeM,headG);
 const browR=limb(V(0.08,0.23,0.385),V(0.245,0.20,0.345),0.014,eyeM,headG);
 browL.castShadow=browR.castShadow=false;
 let mouth=null;
 function setMouth(kind){if(mouth){headG.remove(mouth);mouth.geometry.dispose();}
  if(kind==='o'||kind==='yawn'){const r=kind==='yawn'?0.13:0.085;
   mouth=new THREE.Mesh(new THREE.TorusGeometry(r,0.028,10,26),eyeM);mouth.position.set(0,-0.18,0.40);}
  else{const arc=kind==='smile'||kind==='laugh'?Math.PI*0.9:kind==='frown'?Math.PI*0.7:Math.PI*0.45;
   mouth=new THREE.Mesh(new THREE.TorusGeometry(0.13,0.028,10,28,arc),eyeM);
   mouth.position.set(0,kind==='frown'?-0.26:-0.10,0.395);
   mouth.rotation.z=kind==='frown'?Math.PI*0.15:Math.PI*1.05;}
  headG.add(mouth);}
 const arms={},legs={},hands={};
 for(const s of['L','R']){arms[s+'u']=limbMesh(0.05,limbM,g);arms[s+'f']=limbMesh(0.045,limbM,g);
  hands[s]=sph(0.085,skin,0,0,0,g);
  legs[s+'t']=limbMesh(0.06,limbM,g);legs[s+'s']=limbMesh(0.05,limbM,g);
  const shoe=box(0.15,0.09,0.32,std(o.shoe||0x3a2a1e,0.7),0,0,0,g);legs[s+'shoe']=shoe;}
 const p={g,headG,eyeL,eyeR,browL,browR,setMouth,arms,legs,hands,opts:o,
  expr(kind){const E={smile:[1,0.55,0],laugh:[1,0.35,0.03],flat:[1,1,0],o:[1.6,1.6,0.14],shock:[1.45,1.45,0.15],
   sad:[1.1,1.1,0.05],yawn:[1,0.25,0.02],sleepy:[1,0.3,0],think:[1.15,0.8,0.08],warm:[1,0.5,0.02]}[kind]||[1,1,0];
   eyeL.scale.set(E[0],E[1],0.55);eyeR.scale.set(E[0],E[1],0.55);
   browL.position.y=E[2];browR.position.y=E[2];
   browL.rotation.z=0;
   browR.rotation.z=0;
   setMouth(kind==='o'||kind==='shock'?'o':kind==='yawn'?'yawn':kind==='sad'?'frown':
    kind==='smile'||kind==='laugh'||kind==='warm'?'smile':'flat');}};
 p.expr('flat');return p;}
const sari=makePerson({cloth:std(0x0f766e,0.8),hijab:0x6b4423,apron:true,skirt:std(0x334155,0.85),shoe:0x7c2d12});
const wiryo=makePerson({cloth:std(0x6b6257,0.95),hat:true,wide:0.72,shoe:0x292524});
const pakrt=makePerson({cloth:new THREE.MeshStandardMaterial({map:batikTex,roughness:0.85}),peci:true,sarung:true,wide:1.05,shoe:0x111318});
// pose: arms/legs as [elbow/knee, hand/foot] local coords; shoulder/hip fixed
function pose(p,cfg){const{pos=[0,0,0],rotY=0,lean=0,headYaw=0,headTilt=0,expr=null,
 armL=[[-0.48,1.25,0.05],[-0.5,0.85,0.12]],armR=[[0.48,1.25,0.05],[0.5,0.85,0.12]],
 legL=[[-0.16,0.55,0.02],[-0.17,0.06,0.05]],legR=[[0.16,0.55,0.02],[0.17,0.06,0.05]],bob=0,visible=true}=cfg;
 p.g.visible=visible;p.g.position.set(pos[0],pos[1]+bob,pos[2]);p.g.rotation.set(lean,rotY,0);
 p.headG.rotation.set(headTilt,headYaw,0);if(expr)p.expr(expr);
 const shL=V(-0.30,1.62,0),shR=V(0.30,1.62,0),hipL=V(-0.15,1.08,0),hipR=V(0.15,1.08,0);
 setLimb(p.arms.Lu,shL,V(...armL[0]));setLimb(p.arms.Lf,V(...armL[0]),V(...armL[1]));p.hands.L.position.set(...armL[1]);
 setLimb(p.arms.Ru,shR,V(...armR[0]));setLimb(p.arms.Rf,V(...armR[0]),V(...armR[1]));p.hands.R.position.set(...armR[1]);
 setLimb(p.legs.Lt,hipL,V(...legL[0]));setLimb(p.legs.Ls,V(...legL[0]),V(...legL[1]));
 p.legs.Lshoe.position.set(legL[1][0],Math.max(legL[1][1]-0.02,0.045),legL[1][2]+0.06);
 setLimb(p.legs.Rt,hipR,V(...legR[0]));setLimb(p.legs.Rs,V(...legR[0]),V(...legR[1]));
 p.legs.Rshoe.position.set(legR[1][0],Math.max(legR[1][1]-0.02,0.045),legR[1][2]+0.06);
 return{handL:V(...armL[1]),handR:V(...armR[1])};}
function walkPose(p,pos,rotY,phase,expr,armSwing=0.35,lean=0.06){const s=Math.sin(phase),c=Math.cos(phase);
 return pose(p,{pos,rotY,expr,lean,bob:Math.abs(Math.cos(phase))*0.05,
  armL:[[-0.48,1.28,s*armSwing*0.5],[-0.5,0.9,s*armSwing]],
  armR:[[0.48,1.28,-s*armSwing*0.5],[0.5,0.9,-s*armSwing]],
  legL:[[-0.16,0.55,s*0.3],[-0.17,0.06+Math.max(0,c)*0.16,s*0.48]],
  legR:[[0.16,0.55,-s*0.3],[0.17,0.06+Math.max(0,-c)*0.16,-s*0.48]]});}
function sitPose(p,pos,rotY,expr,armL,armR,headYaw=0,headTilt=0){return pose(p,{pos,rotY,expr,headYaw,headTilt,
 armL:armL||[[-0.46,1.3,0.3],[-0.4,1.02,0.62]],armR:armR||[[0.46,1.3,0.3],[0.4,1.02,0.62]],
 legL:[[-0.2,0.62,0.48],[-0.2,0.06,0.52]],legR:[[0.2,0.62,0.48],[0.2,0.06,0.52]]});}
function fadePerson(p,op){p.g.traverse(o=>{if(o.isMesh){if(!o.userData.cloned){o.material=o.material.clone();o.userData.cloned=true;}
 o.material.transparent=op<1;o.material.opacity=op;}});}
// ===== props =====
function coffeeGlass(){const g=new THREE.Group();
 const glass=new THREE.Mesh(new THREE.CylinderGeometry(0.11,0.09,0.24,24,1,true),
  new THREE.MeshPhysicalMaterial({color:0xd8ecff,transparent:true,opacity:0.35,roughness:0.05,clearcoat:1,side:THREE.DoubleSide}));
 glass.position.y=0.12;g.add(glass);
 cyl(0.095,0.085,0.17,std(0x2b1608,0.25),0,0.1,0,g,24);
 cyl(0.1,0.1,0.025,std(0x6b4423,0.4),0,0.19,0,g,24);
 cyl(0.16,0.13,0.03,std(0xf3ead8,0.4),0,0.015,0,g,24);return g;}
function nasiBungkus(){const g=new THREE.Group();
 const leaf=new THREE.Mesh(new THREE.ConeGeometry(0.24,0.42,4),std(0x2f7a3d,0.75));
 leaf.position.y=0.21;leaf.rotation.y=Math.PI/4;leaf.castShadow=true;g.add(leaf);
 const paper=box(0.34,0.05,0.34,std(0xe8dcc0,0.9),0,0.025,0,g);paper.rotation.y=0.3;
 cyl(0.05,0.05,0.06,std(0xb91c1c,0.6),0,0.44,0,g,12);return g;}
function dryLeaf(){const g=new THREE.Group();
 const lf=sph(0.125,std(0xa8732c,0.95),0,0,0,g);lf.scale.set(1.35,0.14,0.8);
 limb(V(-0.2,0,0),V(0.24,0.01,0),0.014,std(0x6b4a1a,0.95),g);return g;}
function teko(){const g=new THREE.Group();
 const body=sph(0.24,M.chrome,0,0.24,0,g);body.scale.y=1.05;
 cyl(0.1,0.13,0.1,M.chrome,0,0.5,0,g);sph(0.05,M.black,0,0.57,0,g);
 const spout=cyl(0.03,0.055,0.34,M.chrome,0.28,0.36,0,g);spout.rotation.z=-0.9;
 const hd=new THREE.Mesh(new THREE.TorusGeometry(0.16,0.03,10,24,Math.PI),M.black);
 hd.position.set(-0.24,0.32,0);hd.rotation.z=Math.PI/2;g.add(hd);return g;}
function flashlight(){const g=new THREE.Group();
 const body=cyl(0.055,0.065,0.34,std(0x374151,0.4),0,0,0.1,g);body.rotation.x=Math.PI/2;
 const head=cyl(0.1,0.07,0.12,M.chrome,0,0,0.32,g);head.rotation.x=Math.PI/2;
 const bulb=sph(0.07,M.lampGlow,0,0,0.39,g);bulb.castShadow=false;
 const beam=new THREE.Mesh(new THREE.ConeGeometry(0.85,4.6,28,1,true),
  new THREE.MeshBasicMaterial({color:0xffe2a8,transparent:true,opacity:0.13,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));
 beam.rotation.x=-Math.PI/2;beam.position.set(0,0,2.65);g.add(beam);
 const spot=new THREE.SpotLight(0xffe2a8,40,16,0.36,0.6,1.3);spot.position.set(0,0,0.4);
 spot.target.position.set(0,-0.4,7);g.add(spot);g.add(spot.target);return g;}
function kentongan(){const g=new THREE.Group();
 const body=cyl(0.13,0.15,0.85,woodM('#6b4e2e'),0,0,0,g,20);
 box(0.05,0.5,0.16,std(0x2a1c10,0.9),0,0,0.1,g);
 cyl(0.02,0.02,0.4,M.trunk,0,0.62,0,g);return g;}
const propCoffee=coffeeGlass(),propCoffee2=coffeeGlass(),propNasi=nasiBungkus(),propNasi2=nasiBungkus(),
 propLeaf=dryLeaf(),propTeko=teko(),propTorch=flashlight(),propKent=kentongan(),
 propCloth=box(0.3,0.36,0.05,std(0xf3ead8,0.95),0,0,0,new THREE.Group());
scene.add(propCoffee,propCoffee2,propNasi,propNasi2,propLeaf,propTeko,propTorch,propKent);
const clothWrap=new THREE.Group();clothWrap.add(propCloth);scene.add(clothWrap);
// steam puffs (deterministic)
const steam=[];for(let i=0;i<10;i++){const s=sph(0.06,new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0.3}),0,-10,0);
 s.castShadow=false;steam.push(s);}
function steamAt(x,y,z,t,scale=1){steam.forEach((s,i)=>{const ph=((t*0.55+i/10)%1);
 s.position.set(x+Math.sin(ph*9+i)*0.05*scale,y+ph*0.55*scale,z);
 s.scale.setScalar((0.5+ph*1.6)*scale);s.material.opacity=0.30*(1-ph);});}
function hideProps(){[propCoffee,propCoffee2,propNasi,propNasi2,propLeaf,propTeko,propTorch,propKent,clothWrap]
 .forEach(p=>{p.visible=false;p.rotation.set(0,0,0);});steam.forEach(s=>s.position.y=-10);}

// ===== shots =====
const SUBS=[
 ['Di ujung kampung, ada warung kecil','yang tidak pernah tutup sebelum jam dua belas malam.'],
 ['Pemiliknya Bu Sari.','Setiap malam ia menunggu satu pembeli terakhir.'],
 ['Tepat jam dua belas, lonceng pintu berbunyi.','Seorang pak tua bertopi anyaman masuk perlahan.'],
 ['Kopi satu, nasi bungkus satu,','seperti biasa ya, Nak.'],
 ['Bu Sari menyeduh kopi panas','dan membungkus nasi dengan daun pisang.'],
 ['Selesai makan, pak tua itu membayar...','bukan dengan uang, tapi selembar daun kering.'],
 ['Bu Sari melongo.','Saat ia menoleh lagi, bangku itu sudah kosong.'],
 ['Malam berikutnya, jam dua belas,','pak tua itu datang lagi. Daunnya menumpuk di laci.'],
 ['Penasaran, malam ketiga','Bu Sari mengikutinya diam-diam dengan senter.'],
 ['Di tikungan dekat makam,','sosok pak tua itu hilang ditelan kabut.'],
 ['Jantung Bu Sari berdegup kencang.','Siapa sebenarnya pembeli terakhir itu?'],
 ['Itu Pak Wiryo, penjaga kampung dulu.','Sudah meninggal dua puluh tahun lalu.'],
 ['Dulu, setiap ronda malam, Pak Wiryo selalu mampir','ke warung ibu Bu Sari, pesan kopi dan nasi bungkus.'],
 ['Mulai malam ini,','kopinya tetap saya siapkan, Pak.'],
 ['Suatu malam, daun kering di laci berubah jadi uang lama,','dengan tulisan kecil: terima kasih.'],
 ['Sejak itu, warung Bu Sari tidak pernah benar-benar tutup jam dua belas.','Selalu ada kopi hangat, untuk penjaga kampung yang setia.']];
const STARTS=[];{let a=0;for(const d of SHOT_DUR){STARTS.push(a);a+=d;}}
const TOTAL=STARTS[15]+SHOT_DUR[15];
const ease=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};
const lerp=(a,b,t)=>a+(b-a)*t;
const lerpV=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)];
function setMood(kind){if(kind==='morning'){scene.background.set(0x87b5d9);scene.fog.color.set(0xa8c8e0);scene.fog.density=0.006;
  hemi.intensity=1.5;moon.intensity=1.6;moon.color.set(0xfff2d8);}
 else if(kind==='flash'){scene.background.set(0x2a2135);scene.fog.color.set(0x3a2c40);scene.fog.density=0.011;
  hemi.intensity=1.05;moon.intensity=1.2;moon.color.set(0xffd9a8);}
 else{scene.background.set(0x0a1830);scene.fog.color.set(0x0d1d38);scene.fog.density=0.014;
  hemi.intensity=0.85;moon.intensity=1.05;moon.color.set(0xaac8ff);}}
function setClock(h,m){clockHour.rotation.z=-((h%12)+m/60)*Math.PI/6;clockMin.rotation.z=-(m/60)*Math.PI*2;}
// camera keyframes per shot [fromPos,toPos,fromLook,toLook]
const CAM=[
 [[-9.5,3.8,19.5],[-6.5,3.3,17.5],[0,2.2,-2.5],[0.2,2.2,-2.2]],
 [[57.2,2.9,10.0],[58.0,2.7,9.0],[59.9,1.75,-0.6],[60.0,1.8,-0.7]],
 [[63.6,3.0,11.6],[63.0,2.8,10.8],[62.6,1.8,-0.6],[62.2,1.8,0.2]],
 [[56.5,2.7,9.8],[57.3,2.55,8.9],[60.15,1.8,1.2],[60.25,1.8,1.3]],
 [[56.8,2.8,8.6],[57.5,2.65,7.8],[59.85,1.6,-0.5],[59.9,1.55,-0.5]],
 [[57.2,2.7,9.6],[57.9,2.55,8.8],[60.15,1.45,1.5],[60.2,1.4,1.55]],
 [[56.6,2.8,9.4],[57.4,2.65,8.5],[60.0,1.75,0.8],[60.1,1.7,1.1]],
 [[56.1,3.2,12.6],[57.1,3.0,11.6],[61.35,1.6,0.2],[61.45,1.55,0.4]],
 [[3.4,3.0,12.4],[7.0,2.8,11.8],[9.6,1.6,-0.2],[13.6,1.6,-0.2]],
 [[19.0,2.9,11.2],[21.0,2.7,10.4],[24.4,1.6,-1.6],[25.8,1.6,-2.0]],
 [[19.0,2.7,11.2],[19.7,2.55,10.4],[24.0,1.85,-0.6],[24.3,1.9,-0.6]],
 [[56.4,2.9,10.0],[57.2,2.75,9.1],[60.15,1.8,0.8],[60.2,1.8,0.9]],
 [[-8.6,3.5,18.0],[-5.8,3.1,16.0],[0.2,2.1,-1.8],[0.4,2.1,-1.6]],
 [[56.8,2.8,9.4],[57.6,2.65,8.5],[60.05,1.65,1.0],[60.15,1.6,1.3]],
 [[59.6,2.7,7.4],[60.3,2.5,6.4],[62.7,1.3,-0.2],[62.9,1.25,-0.25]],
 [[-7.8,3.6,18.5],[-5.2,3.2,16.5],[0.3,2.1,-1.4],[0.6,2.1,-1.2]]];
const INDOOR=new Set([1,2,3,4,5,6,7,11,13,14]);
// bal: wider view everywhere — pull cameras back 22% from look targets, raise slightly
const WIDE=[1.02,1.22,1.42,1.22,1.22,1.22,1.22,1.22,1.32,1.15,1.15,1.22,1.02,1.22,1.12,1.02];
CAM.forEach((c,si)=>{for(const i of[0,1]){const L=c[i+2],f=WIDE[si];
 c[i]=[L[0]+(c[i][0]-L[0])*f,c[i][1]+0.35,L[2]+(c[i][2]-L[2])*f];}});
window.renderFrame=f=>{
 const t=Math.min(f/30,TOTAL-0.001);
 let shot=0;while(shot<15&&t>=STARTS[shot+1])shot++;
 const lt=t-STARTS[shot],dur=SHOT_DUR[shot],u=lt/dur;
 const indoor=INDOOR.has(shot);
 OUT.visible=!indoor;IN.visible=indoor;
 setMood(shot===11?'morning':shot===12?'flash':'night');
 hideProps();fadePerson(wiryo,1);
 pose(sari,{visible:false});pose(wiryo,{visible:false});pose(pakrt,{visible:false});
 drawerBox.position.z=-0.35;drawerLeaves.visible=true;drawerMoney.visible=false;
 const cam=CAM[shot],ce=ease(u);
 camera.position.set(...lerpV(cam[0],cam[1],ce));
 camera.lookAt(...lerpV(cam[2],cam[3],ce));
 const cx=indoor?60:camera.position.x;
 moon.position.set(cx-8,18,10);moon.target.position.set(cx,0,0);
 // fireflies + mist
 if(!indoor){for(let i=0;i<ffN;i++){const s=ffSeed[i];
   ffPos[i*3]=s[0]+Math.sin(t*0.7+s[3])*0.8;ffPos[i*3+1]=s[1]+Math.sin(t*1.3+s[3]*2)*0.3;ffPos[i*3+2]=s[2]+Math.cos(t*0.5+s[3])*0.5;}
  ffGeo.attributes.position.needsUpdate=true;
  mistPlanes.forEach((mp,i)=>{mp.position.x=23+i*1.6+Math.sin(t*0.25+i*1.7)*0.7;
   mp.material.opacity=shot===9?0.22:0.10;mp.lookAt(camera.position.x,0.9,camera.position.z);});}
 const W=Math.sin(t*2.2)*0.03; // breathing sway
 if(shot===0){ // wide warung, sari silhouette at door
  pose(sari,{pos:[0.85,0,-0.05],rotY:0.15,expr:'sleepy',
   armL:[[-0.48,1.28,0.1],[-0.5,0.9,0.2]],armR:[[0.48,1.3,0.25],[0.42,1.05,0.5]]});
  propCoffee.visible=true;propCoffee.position.set(-0.6,1.02,-1.55);steamAt(-0.6,1.3,-1.55,t,0.8);}
 if(shot===1){setClock(11,55+u*5);
  const wipe=Math.sin(t*7)*0.09;
  pose(sari,{pos:[59.4,0,-1.95],rotY:0.25,expr:u>0.55?'yawn':'sleepy',headTilt:u>0.55?-0.12:0.08,
   armL:[[-0.44,1.32,0.38],[-0.3,1.28,0.62]],armR:[[0.42,1.36,0.4],[0.05+wipe,1.34,0.66]]});
  propCoffee.visible=true;propCoffee.position.set(59.02,1.16,-1.2);
  clothWrap.visible=true;clothWrap.position.set(59.35+wipe,1.42,-1.28);clothWrap.rotation.set(0.15,0.3,0.1);}
 if(shot===2){setClock(12,0);
  // path: in the door, forward along the right wall (x64.65 clears the
  // drawer unit x62.5-64.2), then left across the open floor in front of it
  let x,z,ry;
  if(u<0.45){const k=ease(u/0.45);x=64.65;z=lerp(-2.85,1.95,k);ry=0;}
  else if(u<0.58){const k=ease((u-0.45)/0.13);x=64.65;z=1.95;ry=lerp(0,-Math.PI/2,k);}
  else{const k=ease((u-0.58)/0.42);x=lerp(64.65,62.15,k);z=1.95;ry=-Math.PI/2;}
  walkPose(wiryo,[x,0,z],ry,t*4.6,'flat',0.22,0.14);
  pose(sari,{pos:[59.75,0,-1.9],rotY:0.7,expr:u>0.4?'o':'sleepy',headYaw:0.3,
   armL:[[-0.44,1.3,0.3],[-0.35,1.05,0.55]],armR:[[0.46,1.32,0.3],[0.4,1.02,0.58]]});}
 if(shot===3){setClock(12,2);
  const talk=Math.sin(t*9)*0.05;
  sitPose(wiryo,[60.65,0,2.75],Math.PI+0.35,'warm',
   [[-0.46,1.32,0.32],[-0.38,1.04,0.6]],[[0.5,1.42,0.35],[0.55,1.28+talk,0.66]],0.15,talk*0.6);
  pose(sari,{pos:[59.3,0,0.08],rotY:0.55,expr:'smile',headTilt:0.06,
   armL:[[-0.44,1.3,0.3],[-0.35,1.05,0.55]],armR:[[0.46,1.32,0.3],[0.4,1.02,0.58]]});}
 if(shot===4){setClock(12,4);
  const pour=ease(Math.min(u*2.2,1))*(u>0.8?1-ease((u-0.8)/0.2):1);
  pose(sari,{pos:[59.55,0,-1.95],rotY:0.35,expr:'smile',headTilt:0.14,
   armL:[[-0.44,1.3,0.38],[-0.32,1.18,0.6]],
   armR:[[0.5,1.45,0.4],[0.38,1.52,0.78]]});
  propTeko.visible=true;propTeko.position.set(60.02,1.4,-1.28);propTeko.rotation.z=-0.55*pour;
  propCoffee.visible=true;propCoffee.position.set(60.42,1.15,-1.28);
  if(pour>0.3)steamAt(60.42,1.45,-1.28,t,1);
  propNasi.visible=true;propNasi.position.set(59.85,1.15,-0.6);}
 if(shot===5){setClock(12,20);
  const reach=ease(Math.min(u*1.8,1));
  sitPose(wiryo,[60.65,0,2.75],Math.PI+0.2,'warm',
   [[-0.46,1.32,0.32],[-0.38,1.04,0.6]],
   [[0.5,1.35,0.4],[lerp(0.42,0.1,reach),lerp(1.05,1.22,reach),lerp(0.6,0.95,reach)]],0.1,0.08);
  pose(sari,{pos:[59.9,0,0.8],rotY:0.6,expr:u>0.55?'o':'smile',headTilt:0.1,
   armL:[[-0.44,1.3,0.3],[-0.35,1.05,0.55]],
   armR:[[0.5,1.35,0.45],[lerp(0.42,0.5,reach),lerp(1.02,1.22,reach),lerp(0.58,0.95,reach)]]});
  propCoffee.visible=true;propCoffee.position.set(60.55,1.01,1.55);steamAt(60.55,1.3,1.55,t,0.7);
  propNasi.visible=true;propNasi.position.set(60.0,1.01,1.85);
  propLeaf.visible=true;
  propLeaf.position.set(lerp(60.45,60.55,reach),lerp(1.24,1.32,reach),lerp(2.0,1.78,reach));
  propLeaf.rotation.set(0.22,0.4,0.08);}
 if(shot===6){setClock(12,22);
  const turn=ease(Math.min(u*1.6,1));
  pose(sari,{pos:[59.55,0,0.75],rotY:lerp(0.85,1.85,turn),expr:'shock',headYaw:lerp(0,-0.65,turn),
   armL:[[-0.44,1.3,0.3],[-0.35,1.05,0.55]],
   armR:[[0.5,1.45,0.4],[0.45,1.55,0.7]]});
  propLeaf.visible=true;propLeaf.position.set(59.55+Math.sin(lerp(0.85,1.85,turn)+0.5)*0.75,1.62,0.75+Math.cos(lerp(0.85,1.85,turn)+0.5)*0.75);
  propLeaf.rotation.set(0.25,0.4,0.08);
  propCoffee.visible=true;propCoffee.position.set(60.55,1.01,1.55);}
 if(shot===7){setClock(12,0);
  drawerBox.position.z=lerp(-0.35,0.25,ease(Math.min(u*1.5,1)));
  sitPose(wiryo,[60.65,0,2.75],Math.PI+0.3,'warm');
  pose(sari,{pos:[61.7,0,1.3],rotY:0.9,expr:'think',headTilt:0.16,
   armL:[[-0.44,1.3,0.3],[-0.35,1.05,0.55]],
   armR:[[0.5,1.4,0.4],[0.55,1.35,0.72]]});
  propCoffee.visible=true;propCoffee.position.set(60.55,1.01,1.55);steamAt(60.55,1.3,1.55,t,0.7);
  propNasi.visible=true;propNasi.position.set(60.0,1.01,1.85);}
 if(shot===8){
  const wx=lerp(10.0,17.5,u),sx=lerp(6.4,13.5,u);
  walkPose(wiryo,[wx,0,-0.5],Math.PI/2,t*4.8,'flat',0.2,0.14);
  const bob=Math.abs(Math.cos(t*5.6))*0.05;
  pose(sari,{pos:[sx,bob,1.15],rotY:Math.PI/2-0.12,expr:'think',lean:0.1,
   armL:[[-0.48,1.28,Math.sin(t*5.6)*0.18],[-0.5,0.9,Math.sin(t*5.6)*0.36]],
   armR:[[0.46,1.38,0.42],[0.42,1.3,0.78]],
   legL:[[-0.16,0.55,Math.sin(t*5.6)*0.3],[-0.17,0.06+Math.max(0,Math.cos(t*5.6))*0.16,Math.sin(t*5.6)*0.48]],
   legR:[[0.16,0.55,-Math.sin(t*5.6)*0.3],[0.17,0.06+Math.max(0,-Math.cos(t*5.6))*0.16,-Math.sin(t*5.6)*0.48]]});
  propTorch.visible=true;propTorch.position.set(sx+0.82,1.3+bob,0.83);propTorch.rotation.set(0.1,Math.PI/2-0.12,0);}
 if(shot===9){
  const wx=lerp(21.5,26.5,ease(u));
  fadePerson(wiryo,Math.max(0,1-ease((u-0.45)/0.5)));
  walkPose(wiryo,[wx,0,-1.3],Math.PI/2,t*4.4,'flat',0.18,0.14);
  pose(sari,{pos:[20.6,0,0.9],rotY:Math.PI/2-0.2,expr:u>0.55?'shock':'think',lean:0.08,
   armL:[[-0.48,1.28,0.1],[-0.5,0.92,0.2]],
   armR:[[0.46,1.4,0.42],[0.42,1.34,0.78]]});
  propTorch.visible=true;propTorch.position.set(21.45,1.34,0.64);propTorch.rotation.set(0.1,Math.PI/2-0.2,0);}
 if(shot===10){
  const shake=Math.sin(t*26)*0.035;
  pose(sari,{pos:[22.6,0,0.7],rotY:Math.PI/2-0.55,expr:'shock',headTilt:-0.06,lean:-0.04,
   armL:[[-0.46,1.45,0.35],[-0.18,1.62,0.5]],
   armR:[[0.46,1.35,0.42],[0.42+shake,1.18,0.72]]});
  propTorch.visible=true;propTorch.position.set(23.43+shake,1.18,0.72);propTorch.rotation.set(0.22,Math.PI/2-0.55,0);}
 if(shot===11){setClock(8,10);
  const talk=Math.sin(t*8)*0.06;
  pose(pakrt,{pos:[60.9,0,2.8],rotY:Math.PI+0.4,expr:'sad',headTilt:0.1+talk*0.4,
   armL:[[-0.5,1.35,0.35],[-0.42,1.15,0.62]],
   armR:[[0.52,1.45,0.4],[0.58,1.32+talk,0.68]]});
  pose(sari,{pos:[59.4,0,0.55],rotY:0.95,expr:u>0.45?'shock':'think',headTilt:0.08,
   armL:[[-0.44,1.35,0.35],[-0.2,1.5,0.5]],
   armR:[[0.46,1.32,0.3],[0.4,1.05,0.55]]});
  propCoffee.visible=true;propCoffee.position.set(60.15,1.01,1.7);steamAt(60.15,1.3,1.7,t,0.7);}
 if(shot===12){
  const wx=lerp(-5.5,0.05,ease(Math.min(u*1.25,1)));
  const stopped=u>0.8;
  if(stopped){pose(wiryo,{pos:[wx,0,-0.3],rotY:0.5,expr:'laugh',lean:0.05,
    armL:[[-0.48,1.3,0.3],[-0.45,1.0,0.55]],
    armR:[[0.52,1.5,0.35],[0.55,1.72,0.5]]});}
  else walkPose(wiryo,[wx,0,-0.3],Math.PI/2,t*5.2,'smile',0.3,0.08);
  propKent.visible=true;
  propKent.position.set(wx+(stopped?0.72:0.55),stopped?1.28:0.95+Math.abs(Math.sin(t*5.2))*0.08,stopped?-0.1:0.05);
  propKent.rotation.z=stopped?Math.sin(t*10)*0.14:0.15;
  propCoffee.visible=true;propCoffee.position.set(-0.6,1.02,-1.55);steamAt(-0.6,1.3,-1.55,t,0.8);
  propNasi.visible=true;propNasi.position.set(-1.25,1.0,-1.5);}
 if(shot===13){setClock(12,0);
  const place=ease(Math.min(u*1.7,1));
  pose(sari,{pos:[59.7,0,0.85],rotY:1.15,expr:'warm',headTilt:0.12,
   armL:[[-0.46,1.35,0.4],[lerp(-0.35,-0.15,place),lerp(1.25,1.08,place),lerp(0.6,0.85,place)]],
   armR:[[0.48,1.38,0.42],[lerp(0.42,0.3,place),lerp(1.28,1.1,place),lerp(0.65,0.88,place)]]});
  propCoffee.visible=true;
  propCoffee.position.set(lerp(60.15,60.55,place),lerp(1.22,1.01,place),lerp(1.35,1.55,place));
  steamAt(propCoffee.position.x,propCoffee.position.y+0.28,propCoffee.position.z,t,0.8);
  propNasi.visible=true;propNasi.position.set(60.0,1.01,1.85);}
 if(shot===14){setClock(12,5);
  const open=ease(Math.min(u*1.6,1));
  drawerBox.position.z=lerp(-0.35,0.35,open);
  const swap=u>0.4;drawerLeaves.visible=!swap;drawerMoney.visible=swap;
  pose(sari,{pos:[62.15,0,0.55],rotY:0.75,expr:swap?'shock':'think',headTilt:0.22,
   armL:[[-0.44,1.3,0.3],[-0.35,1.05,0.55]],
   armR:[[0.5,1.4,0.45],[0.58,1.32,0.8]]});
  if(swap&&u<0.8)steamAt(63.35,1.6,-0.1,t,0.9);}
 if(shot===15){
  pose(sari,{pos:[-1.85,0,-0.3],rotY:0.35,expr:'warm',headTilt:0.05,
   armL:[[-0.48,1.3,0.2],[-0.5,0.95,0.3]],
   armR:[[0.55,1.75,0.3],[0.72,2.15+Math.sin(t*6)*0.12,0.45]]});
  fadePerson(wiryo,0.4);
  sitPose(wiryo,[0.75,0,-0.4],0.25,'warm');
  propCoffee.visible=true;propCoffee.position.set(-0.35,1.02,-1.55);steamAt(-0.35,1.3,-1.55,t,0.8);
  propNasi.visible=true;propNasi.position.set(0.25,1.0,-1.5);}
 // subtitle phrase by progress
 const phrases=SUBS[shot];
 sub.textContent=u<0.52?phrases[0]:phrases[1];
 reflMat.uniforms.uTime.value=t;
 if(!indoor)renderReflection();
 renderer.render(scene,camera);
};
window.ready=true;window.renderFrame(0);
