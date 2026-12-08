(function(){
if(typeof THREE==='undefined')return;
if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
const canvas=document.getElementById('bg3d');if(!canvas)return;
const isMobile=matchMedia('(max-width:768px),(pointer:coarse)').matches;

let renderer;
try{renderer=new THREE.WebGLRenderer({canvas,antialias:!isMobile});}
catch(e){canvas.remove();return;}
renderer.setSize(innerWidth,innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio,1));

const scene=new THREE.Scene();
scene.background=new THREE.Color(0x0a0204);
scene.fog=new THREE.FogExp2(0x0a0204,0.014);
const camera=new THREE.PerspectiveCamera(62,innerWidth/innerHeight,0.1,400);
camera.position.set(0,0,24);

scene.add(new THREE.AmbientLight(0xffffff,0.35));
const keyLight=new THREE.PointLight(0x2f5bff,2.2,120);keyLight.position.set(6,8,10);scene.add(keyLight);
const rimLight=new THREE.PointLight(0xA31C1B,1.6,120);rimLight.position.set(-8,-4,-4);scene.add(rimLight);
const crimsonLight=new THREE.PointLight(0x8b0a1a,2.4,140);crimsonLight.position.set(0,-6,-40);scene.add(crimsonLight);

function mat(o){const m=new THREE.MeshStandardMaterial(o);if(o.tint)m.color.set(0xA31C1B);return m;}

// Rotating 3D web rings, positioned behind the hero headline.
const heroWebGroup=new THREE.Group();
heroWebGroup.position.set(4.7,-3.2,0);
scene.add(heroWebGroup);
const webRingMats=[
  new THREE.MeshBasicMaterial({color:0xc8142a,transparent:true,opacity:.42,blending:THREE.AdditiveBlending,depthWrite:false}),
  new THREE.MeshBasicMaterial({color:0x2f5bff,transparent:true,opacity:.34,blending:THREE.AdditiveBlending,depthWrite:false})
];
for(let i=0;i<7;i++){
  const ring=new THREE.Mesh(new THREE.TorusGeometry(2.2+i*2,.035,8,128),webRingMats[i%2]);
  ring.rotation.set(.16+i*.06,.08+i*.035,0);
  heroWebGroup.add(ring);
}
const spokePositions=[],spokeColors=[];
for(let i=0;i<14;i++){
  const angle=i/14*Math.PI*2,color=new THREE.Color(i%2?0x2f5bff:0xc8142a);
  spokePositions.push(0,0,0,Math.cos(angle)*14.2,Math.sin(angle)*14.2,0);
  spokeColors.push(color.r,color.g,color.b,color.r,color.g,color.b);
}
const spokeGeometry=new THREE.BufferGeometry();
spokeGeometry.setAttribute('position',new THREE.BufferAttribute(new Float32Array(spokePositions),3));
spokeGeometry.setAttribute('color',new THREE.BufferAttribute(new Float32Array(spokeColors),3));
heroWebGroup.add(new THREE.LineSegments(spokeGeometry,new THREE.LineBasicMaterial({
  vertexColors:true,transparent:true,opacity:.28,blending:THREE.AdditiveBlending,depthWrite:false
})));
const webOrbiters=[];
for(let i=0;i<10;i++){
  const orbiter=new THREE.Mesh(
    new THREE.SphereGeometry(.13,12,12),
    new THREE.MeshBasicMaterial({color:i%2?0x2f5bff:0xff2a3d})
  );
  orbiter.userData={radius:4+(i%5)*2,angle:i/10*Math.PI*2,speed:.14+(i%3)*.035};
  heroWebGroup.add(orbiter);
  webOrbiters.push(orbiter);
}
const heroCrystals=[];
for(let i=0;i<4;i++){
  const crystal=new THREE.Mesh(
    i%2?new THREE.OctahedronGeometry(.62,0):new THREE.IcosahedronGeometry(.58,0),
    new THREE.MeshBasicMaterial({
      color:i%2?0x2f5bff:0xff2a3d,wireframe:true,transparent:true,opacity:.58,
      blending:THREE.AdditiveBlending,depthWrite:false
    })
  );
  crystal.userData={radius:7+i%2*2.6,angle:i/4*Math.PI*2,speed:i%2?-.12:.1};
  heroWebGroup.add(crystal);
  heroCrystals.push(crystal);
}
const heroCoreWire=new THREE.Group();
heroCoreWire.add(new THREE.Mesh(
  new THREE.IcosahedronGeometry(1.15,1),
  new THREE.MeshBasicMaterial({color:0xc8142a,wireframe:true,transparent:true,opacity:.3})
));
heroCoreWire.add(new THREE.Mesh(
  new THREE.OctahedronGeometry(.78,1),
  new THREE.MeshBasicMaterial({color:0x2f5bff,wireframe:true,transparent:true,opacity:.38})
));
heroWebGroup.add(heroCoreWire);
heroWebGroup.add(new THREE.Mesh(
  new THREE.SphereGeometry(.32,18,18),
  new THREE.MeshBasicMaterial({color:0xff2a3d,transparent:true,opacity:.82})
));

const heroSection=document.getElementById('hero');
if(heroSection&&typeof IntersectionObserver!=='undefined'){
  new IntersectionObserver(entries=>{
    for(let i=0;i<entries.length;i++){
      if(entries[i].target===heroSection){
        heroWebGroup.visible=entries[i].isIntersecting&&entries[i].intersectionRatio>.35;
      }
    }
  },{threshold:[0,.35]}).observe(heroSection);
}

// Skills word cloud
function makeTextSprite(txt,color){
  const c=document.createElement('canvas');const x=c.getContext('2d');
  x.font='700 46px Segoe UI, Arial';c.width=x.measureText(txt).width+40;c.height=74;
  const g=c.getContext('2d');g.font='700 46px Segoe UI, Arial';
  g.shadowColor=color;g.shadowBlur=18;g.fillStyle='#fff';g.textBaseline='middle';g.fillText(txt,20,40);
  const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),transparent:true,opacity:.9}));
  sp.scale.set(c.width/38,c.height/38,1);return sp;
}
const skillWords=['Python','PyTorch','TensorFlow','XGBoost','Docker','Kubernetes','MLflow','FastAPI','LangChain','RAG','OpenCV','SQL','AWS','Transformers'];
const skillsGroup=new THREE.Group();scene.add(skillsGroup);
skillWords.forEach((w,i)=>{const a=i/skillWords.length*Math.PI*2;const sp=makeTextSprite(w,i%2?'#2f5bff':'#ff2a3d');
  sp.position.set(Math.cos(a)*13,Math.sin(a*1.7)*6,-60+Math.sin(a)*8);
  sp.userData={sp:.4+Math.random()*.5,off:Math.random()*6};skillsGroup.add(sp);});

// Camera-relative light wave shown only while the Experience section is in view.
const experienceWaveGroup=new THREE.Group();
experienceWaveGroup.visible=false;
scene.add(experienceWaveGroup);
const experienceCurve=new THREE.CatmullRomCurve3([
  new THREE.Vector3(-35,-1.8,-4),new THREE.Vector3(-24,3.8,-5),
  new THREE.Vector3(-12,1.8,-4),new THREE.Vector3(0,-4.2,-5),
  new THREE.Vector3(12,-2.1,-4),new THREE.Vector3(24,4.2,-5),
  new THREE.Vector3(35,1.2,-4)
]);
experienceWaveGroup.add(new THREE.Mesh(
  new THREE.TubeGeometry(experienceCurve,96,.34,8,false),
  new THREE.MeshBasicMaterial({color:0xff2a3d,transparent:true,opacity:.16,blending:THREE.AdditiveBlending,depthWrite:false})
));
experienceWaveGroup.add(new THREE.Mesh(
  new THREE.TubeGeometry(experienceCurve,96,.075,8,false),
  new THREE.MeshBasicMaterial({color:0xff4656,transparent:true,opacity:.88,blending:THREE.AdditiveBlending,depthWrite:false})
));
const experienceNodes=[];
const experienceNodeColors=[0xff3b4e,0x3975ff,0xb06bff,0xffcf73,0x5fe3ff,0xff3b4e];
[.08,.25,.42,.59,.76,.93].forEach((progress,i)=>{
  const position=experienceCurve.getPointAt(progress);
  const halo=new THREE.Mesh(
    new THREE.SphereGeometry(1.05,16,16),
    new THREE.MeshBasicMaterial({color:experienceNodeColors[i],transparent:true,opacity:.18,blending:THREE.AdditiveBlending,depthWrite:false})
  );
  const core=new THREE.Mesh(
    new THREE.SphereGeometry(.34,16,16),
    new THREE.MeshBasicMaterial({color:experienceNodeColors[i]})
  );
  halo.position.copy(position);core.position.copy(position);
  experienceWaveGroup.add(halo,core);
  experienceNodes.push({halo,phase:i*1.15});
});
const experiencePulse=new THREE.Mesh(
  new THREE.SphereGeometry(.22,12,12),
  new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.95,blending:THREE.AdditiveBlending,depthWrite:false})
);
experienceWaveGroup.add(experiencePulse);
const experienceDirection=new THREE.Vector3();
const experiencePulsePosition=new THREE.Vector3();
let experienceVisible=false;
const experienceSection=document.getElementById('experience');
if(experienceSection&&typeof IntersectionObserver!=='undefined'){
  new IntersectionObserver(entries=>{
    experienceVisible=entries[0].isIntersecting;
    experienceWaveGroup.visible=experienceVisible;
  },{threshold:.04}).observe(experienceSection);
}else{
  experienceVisible=true;
  experienceWaveGroup.visible=true;
}

// Ring portal
const ringGroup=new THREE.Group();ringGroup.position.set(0,0,-205);scene.add(ringGroup);
for(let i=0;i<3;i++)ringGroup.add(new THREE.Mesh(new THREE.TorusGeometry(3.5+i*1.6,.12,10,60),mat({
  color:0x17131d,emissive:i%2?0x2f5bff:0x8b0a1a,tint:1,metalness:.55,roughness:.3,transparent:true,opacity:.8
})));

// Stars
const starCount=isMobile?400:1200;const pos=new Float32Array(starCount*3);
for(let i=0;i<starCount;i++){pos[i*3]=(Math.random()-.5)*160;pos[i*3+1]=(Math.random()-.5)*100;pos[i*3+2]=30-Math.random()*250;}
const starGeo=new THREE.BufferGeometry();starGeo.setAttribute('position',new THREE.BufferAttribute(pos,3));
const stars=new THREE.Points(starGeo,new THREE.PointsMaterial({color:0x5a1a22,size:.28,transparent:true,opacity:.9}));scene.add(stars);

// Scroll camera path
const camPath=new THREE.CatmullRomCurve3([new THREE.Vector3(0,0,24),new THREE.Vector3(3,1,8),new THREE.Vector3(0,0,-38),
 new THREE.Vector3(-5,2,-72),new THREE.Vector3(4,-2,-92),new THREE.Vector3(-6,1,-128),new THREE.Vector3(5,-1,-158),new THREE.Vector3(0,0,-192)]);
const lookPath=new THREE.CatmullRomCurve3([new THREE.Vector3(0,0,0),new THREE.Vector3(0,0,-14),new THREE.Vector3(0,0,-62),
 new THREE.Vector3(0,0,-60),new THREE.Vector3(0,0,-105),new THREE.Vector3(0,1,-150),new THREE.Vector3(1,1,-172),new THREE.Vector3(0,0,-207)]);
let scrollT=0,smoothT=0;
function readScroll(){const max=document.documentElement.scrollHeight-innerHeight;scrollT=max>0?Math.min(Math.max(scrollY/max,0),1):0;}
addEventListener('scroll',readScroll,{passive:true});readScroll();
window.__bg3dSetScroll=p=>{if(typeof p==='number')scrollT=Math.min(Math.max(p,0),1);};

// Loop
const clock=new THREE.Clock();let running=true;
document.addEventListener('visibilitychange',()=>{running=!document.hidden;if(running)loop();});
function loop(){
  if(!running)return;requestAnimationFrame(loop);
  const t=clock.getElapsedTime();
  smoothT+=(scrollT-smoothT)*.06;
  camera.position.copy(camPath.getPoint(smoothT));
  camera.position.x+=Math.sin(t*.4)*.35;camera.position.y+=Math.cos(t*.3)*.25;
  camera.lookAt(lookPath.getPoint(smoothT));
  if(heroWebGroup.visible){
    heroWebGroup.rotation.set(.18+Math.sin(t*.3)*.08,t*.16,t*.08);
    heroWebGroup.scale.setScalar(1+Math.sin(t*.5)*.03);
    heroCoreWire.rotation.set(t*.21,t*.32,t*.13);
    webOrbiters.forEach(node=>{
      const angle=node.userData.angle+t*node.userData.speed;
      node.position.set(Math.cos(angle)*node.userData.radius,Math.sin(angle)*node.userData.radius,Math.sin(angle*2)*.65);
    });
    heroCrystals.forEach(node=>{
      const angle=node.userData.angle+t*node.userData.speed;
      node.position.set(Math.cos(angle)*node.userData.radius,Math.sin(angle)*node.userData.radius,Math.sin(angle*1.5)*.8);
      node.rotation.set(t*.3,t*.4,t*.2);
    });
  }
  if(experienceVisible){
    camera.updateMatrixWorld();
    camera.getWorldDirection(experienceDirection);
    experienceWaveGroup.position.copy(camera.position).addScaledVector(experienceDirection,42);
    experienceWaveGroup.quaternion.copy(camera.quaternion);
    experienceWaveGroup.rotateY(.12);
    experienceNodes.forEach(node=>{node.halo.scale.setScalar(1+Math.sin(t*2+node.phase)*.18);});
    const pulseProgress=(t*.12)%1;
    experiencePulse.position.copy(experienceCurve.getPointAt(pulseProgress,experiencePulsePosition));
  }
  skillsGroup.children.forEach(s=>{s.position.y=Math.sin(t*s.userData.sp+s.userData.off)*1.4;s.material.rotation=Math.sin(t*.2+s.userData.off)*.06;});
  ringGroup.children.forEach((r,i)=>{r.rotation.z=t*(.3+i*.15)*(i%2?-1:1);r.rotation.x=Math.sin(t*.3+i)*.4;});
  stars.rotation.z=t*.008;
  keyLight.intensity=2+Math.sin(t*1.3)*.5;rimLight.intensity=1.5+Math.cos(t*1.7)*.4;
  crimsonLight.position.z=camera.position.z-30;crimsonLight.intensity=2.2+Math.sin(t*.9)*.6;
  renderer.render(scene,camera);
}
loop();
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});
})();
