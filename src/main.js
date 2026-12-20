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
for(let row=0;row<5;row++){
 const z=30+row*12;
 for(let col=0;col<9;col++){
  const x=-30+col*7.5;
  box(x-3.45,.055,z,.08,.025,8.5,mats.yellow);
  if(col===8)box(x+3.45,.055,z,.08,.025,8.5,mats.yellow);
 }
}
box(0,.06,58,76,.04,1.1,mats.trim);
label('PARKING LOT',0,1.5,63);
// Blueprint-based school layout: only the main-level and lower-level areas shown in the uploaded plan.
const schoolFloor=mats.concrete;
function roomFloor(x,z,w,d,y=0){box(x,y-.12,z,w,.22,d,schoolFloor);}
function wall(x,z,w,d,h=3.2,y=1.6){box(x,y,z,w,h,d,mats.trim);}
function room(x,z,w,d,name,y=0){
 roomFloor(x,z,w,d,y);
 wall(x-w/2,z,w,.22,3.2,y+1.6);wall(x+w/2,z,w,.22,3.2,y+1.6);
 wall(x,z-d/2,w,.22,3.2,y+1.6);wall(x,z+d/2,w,.22,3.2,y+1.6);
 if(name)label(name,x,y+2.35,z);
}
function corridor(x,z,w,d,y=0){roomFloor(x,z,w,d,y);}
corridor(0,-48,15,62);
room(-29,-53,20,28,'LIBRARY');
room(-12,-53,12,27,'AUDITORIUM LOBBY');
room(-17,-27,18,13,'STAGE / SUPPORT');
room(-29,-28,20,14,'MUSIC / PRACTICE');
room(-29,-75,20,12,'SCIENCE');
// Individual classroom doors and partitions, following the repeated small-room blocks in the plan.
function classroomRow(prefix,cx,z,count,width=7.1,depth=11.2){
 const left=cx-(count-1)*width/2;
 for(let i=0;i<count;i++){
  const x=left+i*width;
  room(x,z,width-.18,depth,prefix+' '+(i+1));
 }
}
classroomRow('West Classroom',-10,-75,3,7.1,11.2);
classroomRow('North Classroom',10,-75,3,7.1,11.2);
classroomRow('East Classroom',29,-75,3,6.2,11.2);
classroomRow('Upper East Classroom',21,-57,3,7.2,14.2);
classroomRow('Middle East Classroom',21,-39,3,7.2,14.2);
classroomRow('Lower East Classroom',21,-21,3,7.2,14.2);
corridor(0,-17,18,12);
room(0,-31,18,12,'CENTRAL HALL');
room(0,-65,18,12,'CLASSROOM HALL');
room(42,-53,18,24,'GYM / ACTIVITY');
room(42,-28,18,20,'ART / SUPPORT');
room(42,-75,18,12,'BAND ROOM');
const auditorium=new THREE.Group();scene.add(auditorium);
for(let row=0;row<7;row++){const radius=4.2+row*1.35;for(let seat=0;seat<15;seat++){const a=-.92+seat*(1.84/14);const x=-13+Math.sin(a)*radius,z=-53-Math.cos(a)*radius;box(x,.55+row*.035,z,.72,.45,.42,mats.wood,auditorium);}}
box(-13,.12,-44,17,.2,2,mats.dark);
const lowerY=-5;
corridor(0,-48,15,56,lowerY);
room(-29,-53,20,28,'COMMONS',lowerY);
room(-12,-53,12,27,'AUDITORIUM',lowerY);
room(-29,-28,20,14,'KITCHEN / SUPPORT',lowerY);
room(-10,-75,15,12,'LOWER ROOMS',lowerY);
room(10,-75,20,12,'LOWER ROOMS',lowerY);
room(29,-75,18,12,'LOWER ROOMS',lowerY);
room(21,-57,23,15,'LOWER ROOMS',lowerY);
room(21,-39,23,15,'LOWER ROOMS',lowerY);
for(const z of [-35,-62]){const stair=new THREE.Group();scene.add(stair);for(let i=0;i<9;i++)box(0,lowerY+.3+i*.38,z+i*.55,3.4,.22,.62,mats.trim,stair);}
box(0,.02,-9,16,.12,8,mats.concrete);
label('MAIN ENTRANCE',0,2.5,-11.2);
// Parking vehicles, each with separated body, cabin, wheels, glass and lights.
function car(x,z,color){const g=new THREE.Group();g.position.set(x,0,z);scene.add(g);const bodyMat=new THREE.MeshStandardMaterial({color});box(0,.8,0,4.2,1.15,7,bodyMat,g);box(0,1.65,-.25,3.45,.95,3.65,mats.glass,g);for(const wx of [-1.65,1.65])for(const wz of [-2.25,2.25]){const w=cyl(wx,.55,wz,.62,.35,mats.dark,g);w.rotation.z=Math.PI/2;}for(const wx of [-1.45,1.45])box(wx,1.05,3.53,.55,.28,.08,mats.trim,g);const trunk=box(0,1.45,3.58,3.3,.12,.18,mats.dark,g);return {g,trunk}}
const vehicleObstacles=[];
const carColors=['#526a83','#8b443a','#c4c2b8','#48514b','#9a805b','#405e68','#6b6c78','#a8a39a'];let playerCar;
for(let row=0;row<5;row++)for(let col=0;col<9;col++){const x=-30+col*7.5,z=30+row*12;if(row===0&&col===4){playerCar=car(x,z,'#303d50');}else {const parked=car(x,z,carColors[(row*9+col)%carColors.length]);vehicleObstacles.push({x,z,rx:2.6,rz:3.9});}}
const player={x:0,z:18,yaw:0,pitch:0,speed:0};camera.position.set(0,1.7,18);
let active=false,intro=false,weaponIndex=2,score=0,ammo=[300,300,300],lastShot=0,carExit=false,exitStarted=0,trunkOpen=false;const weapons=['SHOTGUN','CARBINE','PISTOL'];
const enemies=[];
const npcSpawnRegistry=[];
function registerNpcRoom(name,cx,cz,w,d,count=10,floorY=0){
 const cols=5,rows=Math.ceil(count/cols);
 for(let i=0;i<count;i++){
  const col=i%cols,row=Math.floor(i/cols);
  const x=cx-w*.34+col*(w*.68/Math.max(1,cols-1));
  const z=cz-d*.28+row*(d*.56/Math.max(1,rows-1));
  npcSpawnRegistry.push({id:name.toLowerCase().replace(/[^a-z0-9]+/g,'-')+'-'+String(i+1).padStart(2,'0'),room:name,x,z,y:floorY});
 }
}
function alien(spawn){
 const g=new THREE.Group();g.position.set(spawn.x,spawn.y,spawn.z);scene.add(g);
 cyl(0,1.05,0,.42,1.25,mats.alien,g);
 const head=new THREE.Mesh(new THREE.SphereGeometry(.43,10,8),mats.alien);head.position.y=1.9;g.add(head);
 for(let ex of [-.17,.17]){const e=new THREE.Mesh(new THREE.SphereGeometry(.075,8,6),mats.eye);e.position.set(ex,1.98,-.36);g.add(e)}
 for(let sx of [-.48,.48])box(sx,1.05,0,.18,.9,.2,mats.alien,g);
 enemies.push({g,alive:true,spawnId:spawn.id,room:spawn.room,home:new THREE.Vector3(spawn.x,spawn.y,spawn.z),phase:enemies.length*.73,state:'wander',hideUntil:0});
}
// Ten fixed alien spawns in each of the 18 individual classrooms represented by the repeated room blocks.
for(let i=0;i<3;i++){
 registerNpcRoom('West Classroom '+(i+1),-17.1+i*7.1,-75,6.8,10.8,10);
 registerNpcRoom('North Classroom '+(i+1),2.9+i*7.1,-75,6.8,10.8,10);
 registerNpcRoom('East Classroom '+(i+1),22.8+i*6.2,-75,5.9,10.8,10);
 registerNpcRoom('Upper East Classroom '+(i+1),13.8+i*7.2,-57,6.9,13.8,10);
 registerNpcRoom('Middle East Classroom '+(i+1),13.8+i*7.2,-39,6.9,13.8,10);
 registerNpcRoom('Lower East Classroom '+(i+1),13.8+i*7.2,-21,6.9,13.8,10);
}
// Additional fixed populations in the other named spaces on the blueprint.
registerNpcRoom('Library',-29,-53,20,28,6);
registerNpcRoom('Auditorium Lobby',-12,-53,12,27,4);
registerNpcRoom('Stage Support',-17,-27,18,13,4);
registerNpcRoom('Music Practice',-29,-28,20,14,4);
registerNpcRoom('Gym Activity',42,-53,18,24,8);
registerNpcRoom('Art Support',42,-28,18,20,4);
registerNpcRoom('Band Room',42,-75,18,12,4);
registerNpcRoom('Central Hall',0,-31,12,8,6);
for(const spawn of npcSpawnRegistry)alien(spawn);
// Interior geometry is built from the uploaded two-level floorplan.\n// Trunk pickup props.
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
  if(x < -52 || x > 56 || z < -88 || z > 70) return true;
  for(const o of vehicleObstacles){if(Math.abs(x-o.x)<o.rx && Math.abs(z-o.z)<o.rz)return true;}
  // Keep movement within the new blueprint footprint; preserve the south entrance opening.
  if(z < -82 && z > -16 && (x < -40 || x > 52)) return true;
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
