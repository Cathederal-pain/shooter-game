import * as THREE from 'three';

const root=document.querySelector('#game');
const scene=new THREE.Scene();scene.background=new THREE.Color('#a9b8c0');scene.fog=new THREE.Fog('#a9b8c0',45,190);
const camera=new THREE.PerspectiveCamera(76,innerWidth/innerHeight,.1,260);camera.position.set(0,1.7,18);
const renderer=new THREE.WebGLRenderer({antialias:false,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(devicePixelRatio,1.35));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=false;root.appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xe8f1ff,0x58604c,2.1));const sun=new THREE.DirectionalLight(0xffedce,2.2);sun.position.set(-35,55,30);scene.add(sun);
const mats={asphalt:new THREE.MeshStandardMaterial({color:'#34383a'}),concrete:new THREE.MeshStandardMaterial({color:'#aaa99f'}),grass:new THREE.MeshStandardMaterial({color:'#52664a'}),brick:new THREE.MeshStandardMaterial({color:'#a99b85'}),trim:new THREE.MeshStandardMaterial({color:'#e2d9c8'}),glass:new THREE.MeshStandardMaterial({color:'#496775',metalness:.25,roughness:.25}),dark:new THREE.MeshStandardMaterial({color:'#20252a'}),yellow:new THREE.MeshStandardMaterial({color:'#e6bd45'}),green:new THREE.MeshStandardMaterial({color:'#9ab0a0'}),wood:new THREE.MeshStandardMaterial({color:'#795c43'}),alien:new THREE.MeshStandardMaterial({color:'#829b82'}),eye:new THREE.MeshStandardMaterial({color:'#c8ff78',emissive:'#6caa27',emissiveIntensity:1.5})};
function box(x,y,z,w,h,d,material,group=scene){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);m.position.set(x,y,z);group.add(m);return m}
function cyl(x,y,z,r,h,material,group=scene){const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,10),material);m.position.set(x,y,z);group.add(m);return m}
function label(text,x,y,z){const c=document.createElement('canvas');c.width=512;c.height=128;const ctx=c.getContext('2d');ctx.fillStyle='#20313b';ctx.fillRect(0,0,512,128);ctx.fillStyle='#f5f0df';ctx.font='bold 58px sans-serif';ctx.textAlign='center';ctx.fillText(text,256,82);const tex=new THREE.CanvasTexture(c);const m=new THREE.Mesh(new THREE.PlaneGeometry(5,1.25),new THREE.MeshBasicMaterial({map:tex}));m.position.set(x,y,z);scene.add(m)}
// Outdoor grounds and a marked, generously spaced parking lot.
box(0,-.18,0,180,.3,180,mats.grass);box(0,-.02,10,76,.12,94,mats.asphalt);
for(let x=-34;x<=34;x+=6){box(x,.045,10,.12,.025,80,mats.yellow);}
// School footprint: three storeys, long central facade, two wings, readable window rhythm.
box(0,14.2,-48,74,.5,31,mats.trim);box(0,0,-48,72,.35,30,mats.concrete);box(0,7,-63.35,72,14,.7,mats.brick);box(-35.65,7,-48,.7,14,30,mats.brick);box(35.65,7,-48,.7,14,30,mats.brick);box(-20,7,-33.35,32,14,.7,mats.brick);box(20,7,-33.35,32,14,.7,mats.brick);
box(-27,7,-25,18,14,18,mats.brick);box(27,7,-25,18,14,18,mats.brick);
for(let floor=0;floor<3;floor++){const y=3+floor*4.25;for(let x=-33;x<=33;x+=5.5){box(x,y,-32,.12,2.3,.16,mats.trim);box(x,y,-32,.12,2.1,.12,mats.trim);const win=box(x,y,-32,.12,2.1,.12,mats.glass);win.rotation.y=.03;}}
for(let floor=0;floor<3;floor++){const y=3+floor*4.25;for(let x=-33;x<=33;x+=5.5)box(x,y,-63,.12,2.3,.16,mats.trim);}
for(const x of [-3.8,3.8])box(x,3,-32.85,.25,6,.35,mats.trim);box(0,6,-32.85,8,.25,.35,mats.trim);label('MAIN ENTRANCE',0,8,-31.35);
box(0,1.5,-27,12,.3,9,mats.concrete);for(let x of [-5,5])box(x,2,-30,.25,4,.25,mats.trim);
// Front garden beds, walkway, lamps, trees.
box(-20,.1,-18,13,.25,5,mats.wood);box(20,.1,-18,13,.25,5,mats.wood);
for(let x of [-26,-20,-14,14,20,26]){cyl(x,2.2,-14,.22,4,mats.wood);const crown=new THREE.Mesh(new THREE.SphereGeometry(2.1,8,7),mats.grass);crown.position.set(x,5,-14);scene.add(crown);}
for(let x of [-38,38]){cyl(x,3,2,.12,6,mats.dark);box(x,6,2,.8,.2,.8,mats.trim);}
// Parking vehicles, each with separated body, cabin, wheels, glass and lights.
function car(x,z,color){const g=new THREE.Group();g.position.set(x,0,z);scene.add(g);const bodyMat=new THREE.MeshStandardMaterial({color});box(0,.8,0,4.2,1.15,7,bodyMat,g);box(0,1.65,-.25,3.45,.95,3.65,mats.glass,g);for(const wx of [-1.65,1.65])for(const wz of [-2.25,2.25]){const w=cyl(wx,.55,wz,.62,.35,mats.dark,g);w.rotation.z=Math.PI/2;}for(const wx of [-1.45,1.45])box(wx,1.05,3.53,.55,.28,.08,mats.trim,g);const trunk=box(0,1.45,3.58,3.3,.12,.18,mats.dark,g);return {g,trunk}}
const vehicleObstacles=[];
const carColors=['#526a83','#8b443a','#c4c2b8','#48514b','#9a805b','#405e68','#6b6c78','#a8a39a'];let playerCar;
for(let row=0;row<5;row++)for(let col=0;col<9;col++){const x=-30+col*7.5,z=30+row*12;if(row===0&&col===4){playerCar=car(x,z,'#303d50');}else {const parked=car(x,z,carColors[(row*9+col)%carColors.length]);vehicleObstacles.push({x,z,rx:2.6,rz:3.9});}}
const player={x:0,z:18,yaw:0,pitch:0,speed:0};camera.position.set(0,1.7,18);
let active=false,intro=false,weaponIndex=2,score=0,ammo=[300,300,300],lastShot=0,carExit=false,exitStarted=0,trunkOpen=false;const weapons=['SHOTGUN','CARBINE','PISTOL'];
const enemies=[];function alien(x,z){const g=new THREE.Group();g.position.set(x,0,z);scene.add(g);cyl(0,1.05,0,.42,1.25,mats.alien,g);const head=new THREE.Mesh(new THREE.SphereGeometry(.43,10,8),mats.alien);head.position.y=1.9;g.add(head);for(let ex of [-.17,.17]){const e=new THREE.Mesh(new THREE.SphereGeometry(.075,8,6),mats.eye);e.position.set(ex,1.98,-.36);g.add(e)}for(let sx of [-.48,.48])box(sx,1.05,0,.18,.9,.2,mats.alien,g);enemies.push({g,alive:true,home:new THREE.Vector3(x,0,z),phase:Math.random()*6,state:'wander',hideUntil:0});}
for(let i=0;i<16;i++)alien(-25+(i%4)*16,-42-Math.floor(i/4)*7);
// Simple interior rooms and corridor visible through entrance; modular room bays spaced to avoid overlaps.
const inside=mats.concrete;box(0,.0,-48,68,.18,29,inside);box(0,14.3,-48,68,.25,29,mats.trim);
for(let floor=0;floor<3;floor++){const y=floor*4.25;for(let side of [-1,1]){const x=side*14;for(let bay=0;bay<5;bay++){const z=-59+bay*5.5;box(x,y+1.65,z,10,.18,.18,mats.trim);box(x,y+1.65,z+2.65,.18,3.3,5.3,mats.trim);box(side*9,y+1.5,z+1.3,.14,2.8,1.3,mats.wood);for(let r=0;r<2;r++)for(let c=0;c<2;c++){const dx=side*(11+c*2.4),dz=z+1.3+r*1.8;box(dx,y+.8,dz,1.25,.12,.7,mats.wood);for(let wx of [-.5,.5])box(dx+wx,y+.4,dz,.06,.7,.06,mats.dark);}}}}
for(let floor=0;floor<3;floor++){const y=floor*4.25;for(let x=-30;x<=30;x+=6)box(x,y+3.5,-48,.9,.08,1.5,mats.trim);}
// Trunk pickup props.
const pickupGroup=new THREE.Group();pickupGroup.position.set(0,0,18);scene.add(pickupGroup);box(0,1.3,0,2.3,.18,1.0,mats.dark,pickupGroup);box(-.6,1.55,0,.18,.25,.18,mats.trim,pickupGroup);
const menu=document.querySelector('#main-menu'),hud=document.querySelector('#hud');const scoreEl=document.querySelector('#score'),ammoEl=document.querySelector('#ammo'),weaponEl=document.querySelector('#weapon');
const msg=document.createElement('div');msg.id='message';document.body.appendChild(msg);function announce(t){msg.textContent=t;msg.classList.add('show');setTimeout(()=>msg.classList.remove('show'),2200)}
function start(){menu.hidden=true;hud.hidden=false;active=true;intro=false;carExit=false;exitStarted=performance.now();trunkOpen=false;score=0;ammo=[300,300,300];scoreEl.textContent='SCORE: 0';ammoEl.textContent='AMMO: 300';setWeapon(2);playerCar.trunk.rotation.x=0;pickupGroup.visible=true;for(const e of enemies){e.alive=true;e.state='wander';e.hideUntil=0;e.g.position.copy(e.home);scene.add(e.g);}camera.position.set(0,1.35,30);player.yaw=0;player.pitch=0;announce('You park beside the school. Getting out of the car...');}
document.querySelector('#new-game').onclick=start;document.querySelector('#continue-game').onclick=()=>{if(active){menu.hidden=true;hud.hidden=false}};document.querySelector('#settings').onclick=()=>announce('Settings and control customization are coming next.');
function setWeapon(i){weaponIndex=(i+3)%3;weaponEl.textContent=weapons[weaponIndex];ammoEl.textContent='AMMO: '+ammo[weaponIndex];}
function shoot(){if(!active||!intro||performance.now()-lastShot<([650,115,300][weaponIndex]))return;lastShot=performance.now();if(ammo[weaponIndex]<=0){announce('OUT OF AMMO');return}ammo[weaponIndex]--;ammoEl.textContent='AMMO: '+ammo[weaponIndex];const ray=new THREE.Raycaster();ray.setFromCamera(new THREE.Vector2(0,0),camera);const targets=enemies.filter(e=>e.alive).map(e=>e.g);const hits=ray.intersectObjects(targets,true);if(hits.length){let obj=hits[0].object;while(obj.parent&&!enemies.some(e=>e.g===obj))obj=obj.parent;const enemy=enemies.find(e=>e.g===obj);if(enemy&&enemy.alive){enemy.alive=false;scene.remove(enemy.g);score++;scoreEl.textContent='SCORE: '+score;}}}
document.querySelector('#shoot').onclick=shoot;document.querySelector('#weapon').addEventListener('click',()=>setWeapon((weaponIndex+1)%3));
let lookId=null,lastX=0,lastY=0;renderer.domElement.addEventListener('pointerdown',e=>{if(!active)return;lookId=e.pointerId;lastX=e.clientX;lastY=e.clientY;renderer.domElement.setPointerCapture(e.pointerId)});renderer.domElement.addEventListener('pointermove',e=>{if(lookId!==e.pointerId||!active)return;player.yaw-=(e.clientX-lastX)*.004;player.pitch=THREE.MathUtils.clamp(player.pitch-(e.clientY-lastY)*.004,-1.25,1.25);lastX=e.clientX;lastY=e.clientY});renderer.domElement.addEventListener('pointerup',()=>lookId=null);
const joy=document.querySelector('#joystick');let moveX=0,moveZ=0;joy.addEventListener('pointerdown',e=>{joy.setPointerCapture(e.pointerId);const r=joy.getBoundingClientRect();moveX=(e.clientX-r.left-r.width/2)/(r.width/2);moveZ=(e.clientY-r.top-r.height/2)/(r.height/2)});joy.addEventListener('pointermove',e=>{if(!joy.hasPointerCapture(e.pointerId))return;const r=joy.getBoundingClientRect();moveX=THREE.MathUtils.clamp((e.clientX-r.left-r.width/2)/(r.width/2),-1,1);moveZ=THREE.MathUtils.clamp((e.clientY-r.top-r.height/2)/(r.height/2),-1,1)});for(const ev of ['pointerup','pointercancel'])joy.addEventListener(ev,()=>{moveX=0;moveZ=0});
const keys=new Set();addEventListener('keydown',e=>{keys.add(e.key.toLowerCase());if(e.key==='1')setWeapon(0);if(e.key==='2')setWeapon(1);if(e.key==='3')setWeapon(2);if(e.key===' '){e.preventDefault();shoot()}if(e.key.toLowerCase()==='e')interact()});addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
function interact(){if(!active)return;if(!intro){if(!carExit){announce('Wait for the car-exit animation.');return;}const d=Math.hypot(camera.position.x,camera.position.z-33.5);if(d<5){if(!trunkOpen){trunkOpen=true;playerCar.trunk.rotation.x=-.85;announce('Trunk opened. Take your weapons.');return;}announce('You collect the shotgun, carbine and pistol.');intro=true;setWeapon(2);pickupGroup.visible=false;}else announce('Walk around to the back of your car.');return;}if(camera.position.z<-25&&Math.abs(camera.position.x)<8)announce('School entrance reached. Explore the building.');}
const use=document.createElement('button');use.id='use';use.textContent='USE';document.querySelector('#controls').appendChild(use);use.onclick=interact;
// Axis-aligned collision checks keep the player outside parked cars and solid school walls.
function blocked(x,z){
  if(x < -38 || x > 38 || z < -65 || z > 70) return true;
  for(const o of vehicleObstacles){if(Math.abs(x-o.x)<o.rx && Math.abs(z-o.z)<o.rz)return true;}
  // Collision is applied to the actual school perimeter, not the whole interior.
  if(z < -32.9 && z > -33.9 && Math.abs(x)>4) return true;
  if(z < -63.0 && z > -64.2) return true;
  if(z < -33.5 && z > -63.0 && (x < -35 || x > 35)) return true;
  return false;
}
let last=performance.now();function tick(now){requestAnimationFrame(tick);const dt=Math.min((now-last)/1000,.04);last=now;if(active){camera.rotation.order='YXZ';camera.rotation.set(player.pitch,player.yaw,0);if(!carExit){const t=THREE.MathUtils.clamp((now-exitStarted)/2200,0,1);camera.position.set(2.5*t,1.7,30+Math.sin(t*Math.PI)*.25);if(t>=1){carExit=true;announce('Go to the trunk. Tap USE to open it, then USE again to collect your weapons.');}}else{const f=(keys.has('w')||keys.has('arrowup')?1:0)-(keys.has('s')||keys.has('arrowdown')?1:0)-moveZ;const str=(keys.has('d')?1:0)-(keys.has('a')?1:0)+moveX;const speed=7;const nx=camera.position.x+(Math.sin(player.yaw)*f+Math.cos(player.yaw)*str)*speed*dt;const nz=camera.position.z+(-Math.cos(player.yaw)*f+Math.sin(player.yaw)*str)*speed*dt;if(!blocked(nx,camera.position.z))camera.position.x=nx;if(!blocked(camera.position.x,nz))camera.position.z=nz;if(!intro)pickupGroup.rotation.y=Math.sin(now*.001)*.025;}}
for(const e of enemies){if(!e.alive)continue;
  const dx=e.g.position.x-camera.position.x,dz=e.g.position.z-camera.position.z,dist=Math.hypot(dx,dz);
  if(dist<9&&e.state==='wander'){e.state=Math.random()<.45?'hide':'flee';e.hideUntil=now+7000;}
  if(e.state==='hide'){
    if(now<e.hideUntil){e.g.position.x=e.home.x+Math.sin(e.phase)*.15;e.g.position.z=e.home.z+Math.cos(e.phase)*.15;continue;}
    if(dist>18&&Math.random()<.1)e.state='wander';else {e.hideUntil=now+2500;continue;}
  }
  if(e.state==='flee'&&dist>22)e.state='wander';
  if(e.state==='flee'&&dist>0.1){e.g.position.x+=dx/dist*2.1*dt;e.g.position.z+=dz/dist*2.1*dt;}
  else if(e.state==='wander'){e.g.position.x=e.home.x+Math.sin(now*.00035+e.phase)*.7;e.g.position.z=e.home.z+Math.cos(now*.0003+e.phase)*.7;}
}
renderer.render(scene,camera)}requestAnimationFrame(tick);
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
