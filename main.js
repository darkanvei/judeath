import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const canvas = document.querySelector('#universe');
const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x050509, 0.008);
const camera = new THREE.PerspectiveCamera(55, innerWidth / innerHeight, .1, 1200);
camera.position.set(0, 0, 26);
const renderer = new THREE.WebGLRenderer({canvas, antialias:true, alpha:true});
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;

const universe = new THREE.Group(); scene.add(universe);
const ambient = new THREE.AmbientLight(0x7c7187, .55); scene.add(ambient);
const keyLight = new THREE.PointLight(0xd5c5c4, 110, 90); keyLight.position.set(-9, 5, 14); scene.add(keyLight);
const redLight = new THREE.PointLight(0x7b2639, 180, 65); redLight.position.set(12,-7,-4); scene.add(redLight);

function seeded(seed){let x=seed;return()=>{x=(x*1664525+1013904223)>>>0;return x/4294967296;};}
const rand=seeded(918273);
const starGeo=new THREE.BufferGeometry(), positions=[], colors=[], sizes=[];
for(let i=0;i<5200;i++){
  const radius=35+rand()*250, theta=rand()*Math.PI*2, phi=Math.acos(2*rand()-1);
  positions.push(radius*Math.sin(phi)*Math.cos(theta),radius*Math.cos(phi),radius*Math.sin(phi)*Math.sin(theta));
  const warm=rand(); const c=new THREE.Color(warm>.94?0xc78b91:warm>.7?0xb5b4c8:0xaaaeba);
  colors.push(c.r,c.g,c.b); sizes.push(rand()>.985?2.1:.65+rand()*.9);
}
starGeo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
starGeo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
const starMat=new THREE.PointsMaterial({size:.105,vertexColors:true,transparent:true,opacity:.86, sizeAttenuation:true});
const stars=new THREE.Points(starGeo,starMat); universe.add(stars);

function makeNebula(color, opacity, scale, position, seed){
  const count=1250, geo=new THREE.BufferGeometry(), p=[], c=[];
  const r=seeded(seed), base=new THREE.Color(color);
  for(let i=0;i<count;i++){
    const a=r()*Math.PI*2, rad=Math.pow(r(),.7)*scale;
    p.push(Math.cos(a)*rad,Math.sin(a)*rad*.48,(r()-.5)*scale*.23);
    const cc=base.clone().multiplyScalar(.45+r()*.7);c.push(cc.r,cc.g,cc.b);
  }
  geo.setAttribute('position',new THREE.Float32BufferAttribute(p,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(c,3));
  const m=new THREE.PointsMaterial({size:.24,vertexColors:true,transparent:true,opacity,depthWrite:false,blending:THREE.AdditiveBlending});
  const cloud=new THREE.Points(geo,m);cloud.position.set(...position);cloud.rotation.z=.35;universe.add(cloud);return cloud;
}
const clouds=[
 makeNebula(0x4e2948,.22,25,[-23,12,-38],11),
 makeNebula(0x54202d,.16,30,[24,-14,-54],22),
 makeNebula(0x32324f,.12,34,[5,23,-85],33)
];

const planetGroup=new THREE.Group();universe.add(planetGroup);
const planets=[];
const planetSpecs=[
 {name:'VESPER',desc:'A quiet world suspended in the outer dark.',cls:'TERRESTRIAL',sector:'E-09 / VEIL',size:3.1,color:0x75616b,at:[7,1,-10],ring:true},
 {name:'NOCTIS',desc:'An iron-blue sphere beneath a pale corona.',cls:'ICE GIANT',sector:'K-12 / ABYSS',size:2.25,color:0x40536b,at:[-9,-3,-18],ring:false},
 {name:'ELARA',desc:'A distant ember wrapped in drifting dust.',cls:'DUST WORLD',sector:'M-04 / ASH',size:1.7,color:0x8a4b4c,at:[1,8,-26],ring:true},
 {name:'SABLE',desc:'A dark moon at the edge of the mapped sky.',cls:'LUNAR BODY',sector:'Q-21 / VEIL',size:1.25,color:0x77717a,at:[-3,-9,-34],ring:false}
];
planetSpecs.forEach((s,i)=>{
 const g=new THREE.Group();g.position.set(...s.at);
 const geo=new THREE.SphereGeometry(s.size,64,48);
 const mat=new THREE.MeshStandardMaterial({color:s.color,roughness:.88,metalness:.12});
 const sphere=new THREE.Mesh(geo,mat);g.add(sphere);
 const shade=new THREE.Mesh(new THREE.SphereGeometry(s.size*1.012,48,32),new THREE.MeshBasicMaterial({color:0x9c4b5a,transparent:true,opacity:.045,side:THREE.BackSide}));g.add(shade);
 if(s.ring){
  const ring=new THREE.Mesh(new THREE.RingGeometry(s.size*1.35,s.size*1.85,96),new THREE.MeshBasicMaterial({color:i===0?0x9d727a:0x6d515b,side:THREE.DoubleSide,transparent:true,opacity:.36}));
  ring.rotation.x=Math.PI*.38;ring.rotation.y=.2;g.add(ring);
 }
 const moon=new THREE.Mesh(new THREE.SphereGeometry(s.size*.13,24,18),new THREE.MeshStandardMaterial({color:0xb8a9a8,roughness:1}));
 moon.position.set(s.size*1.8,s.size*.65,s.size*.35);g.add(moon);
 planetGroup.add(g);planets.push({group:g,sphere,spec:s});
});

// A sparse orbital dust belt
const dustGeo=new THREE.BufferGeometry(), dust=[];
for(let i=0;i<900;i++){const a=rand()*Math.PI*2,r=11+rand()*5;dust.push(Math.cos(a)*r,Math.sin(a)*r*.28,-17+(rand()-.5)*2);}
dustGeo.setAttribute('position',new THREE.Float32BufferAttribute(dust,3));
const dustBelt=new THREE.Points(dustGeo,new THREE.PointsMaterial({color:0x98727a,size:.055,transparent:true,opacity:.45}));dustBelt.rotation.x=.4;universe.add(dustBelt);

let targetX=0,targetY=0, pointerX=0,pointerY=0, scroll=0, paused=false, active=0;
const clock=new THREE.Clock();
const cardName=document.querySelector('#objectName'), cardDesc=document.querySelector('#objectDescription');
const cardClass=document.querySelector('#objectClass'), cardSector=document.querySelector('#objectSector');
function updateCard(){
 const s=planetSpecs[active];document.querySelector('#objectNumber').textContent=String(active+1).padStart(2,'0');
 cardName.textContent=s.name;cardDesc.textContent=s.desc;cardClass.textContent=s.cls;cardSector.textContent=s.sector;
}
updateCard();
document.querySelector('#nextObject').addEventListener('click',()=>{active=(active+1)%planets.length;updateCard();});
document.querySelector('#exploreBtn').addEventListener('click',()=>{scroll=Math.min(scroll+1,3);targetY+=.12;document.querySelector('#hint').style.opacity=0;});
document.querySelector('#pauseBtn').addEventListener('click',e=>{paused=!paused;e.currentTarget.textContent=paused?'RESUME MOTION':'PAUSE MOTION';});
document.querySelector('#soundToggle').addEventListener('click',e=>{const on=e.currentTarget.getAttribute('aria-pressed')!=='true';e.currentTarget.setAttribute('aria-pressed',String(on));e.currentTarget.innerHTML=`<span class="sound-bars">▂▅▃</span> SOUND ${on?'ON':'OFF'}`;});

let dragging=false,lastX=0,lastY=0;
canvas.addEventListener('pointerdown',e=>{dragging=true;lastX=e.clientX;lastY=e.clientY;canvas.setPointerCapture(e.pointerId);});
canvas.addEventListener('pointermove',e=>{if(dragging){targetX+=(e.clientX-lastX)*.003;targetY+=(e.clientY-lastY)*.003;lastX=e.clientX;lastY=e.clientY;}});
canvas.addEventListener('pointerup',()=>dragging=false);canvas.addEventListener('pointercancel',()=>dragging=false);
addEventListener('wheel',e=>{scroll=Math.max(-2,Math.min(5,scroll+e.deltaY*.0015));},{passive:true});
addEventListener('mousemove',e=>{pointerX=(e.clientX/innerWidth-.5)*2;pointerY=(e.clientY/innerHeight-.5)*2;});
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,2));});

function animate(){
 requestAnimationFrame(animate);const t=clock.getElapsedTime();
 if(!paused){
  stars.rotation.y+=.00012;stars.rotation.x+=.000035;
  clouds.forEach((c,i)=>{c.rotation.z+=.00015*(i+1);});
  planets.forEach((p,i)=>{p.group.rotation.y+=.0015/(i+1);p.sphere.rotation.y+=.0008;});
  dustBelt.rotation.z+=.00035;
 }
 universe.rotation.y+=(targetX*.22-universe.rotation.y)*.025;
 universe.rotation.x+=((targetY*.15+pointerY*.025)-universe.rotation.x)*.025;
 camera.position.z+=(26-scroll*2.2-camera.position.z)*.025;
 camera.position.x+=(pointerX*1.2-camera.position.x)*.018;
 camera.position.y+=(-pointerY*.65-camera.position.y)*.018;
 camera.lookAt(0,0,-12);
 redLight.intensity=165+Math.sin(t*.45)*18;
 document.querySelector('#coordX').textContent=(Math.abs(universe.rotation.x*1000)%90).toFixed(3);
 document.querySelector('#coordY').textContent=(Math.abs(universe.rotation.y*1000)%180).toFixed(3);
 renderer.render(scene,camera);
}
animate();
setTimeout(()=>document.querySelector('#loader').classList.add('done'),1550);
setTimeout(()=>document.querySelector('#hint').style.opacity=0,6500);
