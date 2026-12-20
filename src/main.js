import * as THREE from 'three';

const root=document.querySelector('#game');
// Retro 1990s-inspired 3D shooter look: chunky geometry, pixelated output, flat shading and distance haze.
const scene=new THREE.Scene();scene.background=new THREE.Color('#829eae');scene.fog=new THREE.Fog('#829eae',34,125);
const camera=new THREE.PerspectiveCamera(82,innerWidth/innerHeight,.1,240);camera.position.set(0,1.7,18);scene.add(camera);
const renderer=new THREE.WebGLRenderer({antialias:false,powerPreference:'high-performance'});renderer.setPixelRatio(1);let renderScale=.30;function resizePixelRenderer(){renderer.setSize(Math.max(240,Math.floor(innerWidth*renderScale)),Math.max(160,Math.floor(innerHeight*renderScale)),false);renderer.domElement.style.width='100%';renderer.domElement.style.height='100%';renderer.domElement.style.imageRendering='pixelated';}resizePixelRenderer();renderer.shadowMap.enabled=false;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.NoToneMapping;root.appendChild(renderer.domElement);
const hemi=new THREE.HemisphereLight(0xd6e0e3,0x3b4038,1.35);scene.add(hemi);const sun=new THREE.DirectionalLight(0xffe5b8,1.45);sun.position.set(-28,42,24);scene.add(sun);
// Lightweight low-poly cloud clusters to replace the empty flat sky.
const cloudMaterial=new THREE.MeshLambertMaterial({color:0xe7edf0,flatShading:true});
const cloudGeometry=new THREE.SphereGeometry(1,8,5);
for(let i=0;i<18;i++){
 const cloud=new THREE.Group();
 const x=((i*47)%170)-85,z=((i*61)%190)-95,y=27+(i%5)*3;
 const width=4.2+(i%4)*1.25;
 for(let j=0;j<5;j++){
  const puff=new THREE.Mesh(cloudGeometry,cloudMaterial);
  puff.position.set((j-2)*width*.34,(j%2)*.48,((j*7)%3-1)*.5);
  puff.scale.set(width*.34,1.05+(j%3)*.22,1.25+(j%2)*.25);
  cloud.add(puff);
 }
 cloud.position.set(x,y,z);scene.add(cloud);
}
const graphicsQuality=document.querySelector('#graphics-quality');
function applyGraphicsQuality(){const q=graphicsQuality?.value||'low';const settings={low:{scale:.30,far:108,fog:88,hemi:1.35,sun:false},medium:{scale:.42,far:180,fog:125,hemi:1.65,sun:true},high:{scale:.62,far:240,fog:180,hemi:1.75,sun:true}}[q]||{scale:.30,far:108,fog:88,hemi:1.35,sun:false};renderScale=settings.scale;camera.far=settings.far;camera.updateProjectionMatrix();scene.fog.far=settings.fog;hemi.intensity=settings.hemi;sun.visible=settings.sun;resizePixelRenderer();}
// Restore the player's saved graphics choice before the first frame, not only when Settings is opened.
try{const savedSettings=JSON.parse(localStorage.getItem('shooter-controls-v1')||'null');if(savedSettings?.quality&&graphicsQuality)graphicsQuality.value=savedSettings.quality;}catch(e){}
applyGraphicsQuality();

const mats={asphalt:new THREE.MeshLambertMaterial({color:'#303438',flatShading:true}),concrete:new THREE.MeshLambertMaterial({color:'#99968b',flatShading:true}),grass:new THREE.MeshLambertMaterial({color:'#4b6247',flatShading:true}),brick:new THREE.MeshLambertMaterial({color:'#9b8c78',flatShading:true}),trim:new THREE.MeshLambertMaterial({color:'#d0c5ad',flatShading:true}),glass:new THREE.MeshLambertMaterial({color:'#3c5964'}),dark:new THREE.MeshLambertMaterial({color:'#171c20'}),yellow:new THREE.MeshLambertMaterial({color:'#c5a447'}),green:new THREE.MeshLambertMaterial({color:'#82968a'}),wood:new THREE.MeshLambertMaterial({color:'#70543d'}),hallway:new THREE.MeshLambertMaterial({color:'#967052'}),enemy:new THREE.MeshLambertMaterial({color:'#788f78',flatShading:true})};
 // Procedural repeating ground textures keep the school detailed without downloading image assets.
 function groundTexture(kind){
  const canvas=document.createElement('canvas');canvas.width=canvas.height=256;
  const ctx=canvas.getContext('2d');
  const base={grass:'#536b48',asphalt:'#35383a',concrete:'#aaa69a',hallway:'#896b50'}[kind];
  ctx.fillStyle=base;ctx.fillRect(0,0,256,256);
  let seed=kind==='grass'?41:kind==='asphalt'?83:kind==='concrete'?127:169;
  const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
  if(kind==='grass'){
   for(let i=0;i<1900;i++){const x=rand()*256,y=rand()*256;ctx.fillStyle=rand()>.5?'rgba(142,157,91,.34)':'rgba(24,48,29,.38)';ctx.fillRect(x,y,1+rand()*3,2+rand()*5);}
   for(let i=0;i<42;i++){ctx.fillStyle='rgba(30,52,29,.18)';ctx.beginPath();ctx.arc(rand()*256,rand()*256,2+rand()*9,0,Math.PI*2);ctx.fill();}
  }else if(kind==='asphalt'){
   for(let i=0;i<2600;i++){const v=Math.floor(65+rand()*90);ctx.fillStyle='rgba('+v+','+v+','+v+',.28)';ctx.fillRect(rand()*256,rand()*256,1+rand()*2,1+rand()*2);}
   ctx.strokeStyle='rgba(18,20,21,.45)';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(22,34);ctx.lineTo(38,47);ctx.lineTo(34,63);ctx.moveTo(188,170);ctx.lineTo(177,184);ctx.lineTo(184,201);ctx.stroke();
  }else if(kind==='concrete'){
   for(let i=0;i<1300;i++){const v=rand()>.5?75:220;ctx.fillStyle='rgba('+v+','+v+','+v+',.22)';ctx.fillRect(rand()*256,rand()*256,1+rand()*2,1+rand()*2);}
   ctx.strokeStyle='rgba(75,72,65,.2)';ctx.lineWidth=2;ctx.strokeRect(1,1,254,254);
  }else{
   for(let y=0;y<256;y+=64)for(let x=0;x<256;x+=64){ctx.strokeStyle='rgba(40,27,18,.24)';ctx.lineWidth=2;ctx.strokeRect(x+1,y+1,62,62);}
   for(let i=0;i<700;i++){ctx.fillStyle='rgba(35,24,16,.16)';ctx.fillRect(rand()*256,rand()*256,1+rand()*2,1+rand()*2);}
  }
  const tex=new THREE.CanvasTexture(canvas);tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.magFilter=THREE.NearestFilter;tex.minFilter=THREE.NearestMipmapLinearFilter;tex.generateMipmaps=true;return tex;
 }
 mats.asphalt.map=groundTexture('asphalt');mats.grass.map=groundTexture('grass');mats.concrete.map=groundTexture('concrete');mats.hallway.map=groundTexture('hallway');
 function texturedFloor(x,z,w,d,y,material){
  const g=new THREE.PlaneGeometry(w,d);
  const uv=g.attributes.uv;
  for(let i=0;i<uv.count;i++){uv.setXY(i,uv.getX(i)*w/4,uv.getY(i)*d/4);}
  g.attributes.uv.needsUpdate=true;
  const mesh=new THREE.Mesh(g,material);mesh.rotation.x=-Math.PI/2;mesh.position.set(x,y,z);scene.add(mesh);return mesh;
 }
function box(x,y,z,w,h,d,material,group=scene){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);m.position.set(x,y,z);group.add(m);return m}
function cyl(x,y,z,r,h,material,group=scene){const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,10),material);m.position.set(x,y,z);group.add(m);return m}
function label(){/* Floating room and area labels intentionally disabled. */}
// Outdoor grounds and a marked, generously spaced parking lot.
texturedFloor(0,0,180,180,-.025,mats.grass);texturedFloor(0,10,76,94,.045,mats.asphalt);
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
const ceilingMaterial=new THREE.MeshLambertMaterial({color:'#777b79',flatShading:true});
function roomFloor(x,z,w,d,y=0){texturedFloor(x,z,w,d,y+.002,schoolFloor);}
const solidWalls=[];
const doors=[];
function wall(x,z,w,d,h=3.2,floorY=0){
 box(x,floorY+h/2,z,w,h,d,mats.trim);
 solidWalls.push({x,z,y:floorY,rx:w/2+.18,rz:d/2+.18});
}
function room(x,z,w,d,name,y=0){
 roomFloor(x,z,w,d,y);
 // Solid ceiling slab over every classroom and interior room.
 box(x,y+3.32,z,w+.12,.2,d+.12,ceilingMaterial);
 // Each room has a real doorway on its south side, facing the connected hallway.
 wall(x-w/2,z,w*.0+.22,d,3.2,y);
 wall(x+w/2,z,.22,d,3.2,y);
 wall(x,z-d/2,w,.22,3.2,y);
 const opening=Math.min(2.8,Math.max(1.8,w*.42));
 const side=(w-opening)/2;
 if(side>.16){wall(x-(opening/2+side/2),z+d/2,side,.22,3.2,y);wall(x+(opening/2+side/2),z+d/2,side,.22,3.2,y);}
 // Hinged door panel across the south-facing doorway.
 const doorWidth=Math.min(1.72,opening-.12);
 const door=new THREE.Group();
 door.position.set(x-doorWidth/2,y+1.3,z+d/2);
 const leaf=box(doorWidth/2,0,0,doorWidth,2.6,.16,mats.wood,door);
 box(doorWidth/2,0,-.095,doorWidth-.12,2.42,.035,mats.trim,door);
 box(doorWidth-.22,0,-.12,.055,.2,.055,mats.yellow,door);
 scene.add(door);
 const locked=(doors.length%4===2);
 doors.push({group:door,leaf,room:name||'Room',x,z:z+d/2,y,doorWidth,open:false,locked,destroyed:false,health:3});
 if(name)label(name,x,y+2.35,z);
}
function corridor(x,z,w,d,y=0){roomFloor(x,z,w,d,y);box(x,y+3.32,z,w,.2,d,ceilingMaterial);}
corridor(0,-48,15,62);
// Hallway locker banks: shallow enough to preserve a clear walking lane.
const hallwayHideSpots=[];
const lockers=[];
for(const side of [-1,1])for(let n=0;n<9;n++){
 const z=-39-n*2.15,x=side*6.72;
 // Individual locker body with a hinged door facing the corridor.
 box(x,1.08,z,.62,2.16,.52,mats.trim);
 box(x-side*.02,1.08,z,.53,2.02,.46,mats.dark);
 const door=new THREE.Group();
 door.position.set(x-side*.31,1.08,z-.27);
 const panel=box(0,0,.27,.54,2.02,.045,mats.trim,door);
 box(0,.0,.296,.49,1.91,.018,mats.dark,door);
 for(const ventY of [-.34,-.24])box(0,ventY,.309,.22,.035,.018,mats.glass,door);
 const handle=box(-side*.19,-.02,.326,.035,.16,.035,mats.yellow,door);
 scene.add(door);
 lockers.push({x:side*5.95,z,y:0,side,door,open:false,searched:false});
 hallwayHideSpots.push({x:side*6.72,z,y:0,kind:'locker'});
}
room(-29,-53,20,28,'LIBRARY');
room(-12,-53,12,27,'AUDITORIUM LOBBY');
room(-17,-27,18,13,'STAGE / SUPPORT');
room(-29,-28,20,14,'MUSIC / PRACTICE');
room(-29,-75,20,12,'SCIENCE');
// Individual classroom doors and partitions, following the repeated small-room blocks in the plan.
const classroomHideSpots=[];
const furnitureObstacles=[];
function classroomDesk(x,z,roomName){
 // Two desk clusters, each with a chair and a clear crouch-space beneath the desktop.
 for(const dz of [-2.25,2.25]){
  const hx=x,hz=z+dz;
  box(hx,.78,hz,1.12,.12,.76,mats.wood);
  for(const dx of [-.46,.46])for(const zz of [-.28,.28])box(hx+dx,.39,hz+zz,.07,.78,.07,mats.trim);
  box(hx+.55,.52,hz,.58,.12,.58,mats.wood);
  for(const dx of [.31,.79])for(const zz of [-.2,.2])box(hx+dx,.26,hz+zz,.055,.52,.055,mats.trim);
  box(hx+.55,.79,hz,.58,.08,.58,mats.wood);
  for(const offset of [-.3,.3])classroomHideSpots.push({x:hx+offset,z:hz,y:0,kind:'desk',room:roomName});
  furnitureObstacles.push({x:hx,z:hz,y:0,rx:.66,rz:.46});
  furnitureObstacles.push({x:hx+.55,z:hz,y:0,rx:.36,rz:.36});
 }
 // A simple chalk/white board on the front wall of each classroom.
 box(x,1.95,z-5.38,Math.min(2.8,3.2),1.15,.08,mats.dark);
 box(x,1.95,z-5.31,2.62,.98,.035,mats.glass);
}
function classroomRow(prefix,cx,z,count,width=7.1,depth=11.2){
 const left=cx-(count-1)*width/2;
 for(let i=0;i<count;i++){
  const x=left+i*width;
  room(x,z,width-.18,depth,prefix+' '+(i+1));
  classroomDesk(x,z,prefix+' '+(i+1));
 }
}
classroomRow('West Classroom',-10,-75,5,3.85,11.2);
classroomRow('North Classroom',10,-75,5,3.85,11.2);
classroomRow('East Classroom',29,-75,5,3.45,11.2);
classroomRow('Upper East Classroom',21,-57,5,4.0,14.2);
classroomRow('Middle East Classroom',21,-39,5,4.0,14.2);
classroomRow('Lower East Classroom',21,-21,5,4.0,14.2);
corridor(0,-17,18,12);
room(0,-31,18,12,'CENTRAL HALL');
room(0,-65,18,12,'CLASSROOM HALL');
room(42,-53,18,24,'GYM / ACTIVITY');
room(42,-28,18,20,'ART / SUPPORT');
room(42,-75,18,12,'BAND ROOM');
// Cross-hall connectors run east-west at the classroom door lines.
// They meet the north-south main spine, linking the classroom wings instead
// of leaving the outer classroom rows isolated.
for(const z of [-67.4,-47.9,-29.9])corridor(5.5,z,91,4);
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
// Matching lower-level cross halls connect every lower room wing to its spine.
for(const z of [-67.4,-47.9,-29.9])corridor(5.5,z,91,4,lowerY);
// Lower-level wall-corner hiding points keep enemies from crouching in the open.
const lowerHideSpots=[];
for(const [cx,cz,w,d] of [[-29,-53,20,28],[-12,-53,12,27],[-29,-28,20,14],[-10,-75,15,12],[10,-75,20,12],[29,-75,18,12],[21,-57,23,15],[21,-39,23,15]]){
 for(const sx of [-1,1])for(const sz of [-1,1])lowerHideSpots.push({x:cx+sx*(w/2-1.45),z:cz+sz*(d/2-1.45),y:lowerY,kind:'corner'});
}
for(const z of [-35,-62]){const stair=new THREE.Group();scene.add(stair);for(let i=0;i<9;i++)box(0,lowerY+.3+i*.38,z+i*.55,3.4,.22,.62,mats.trim,stair);}
box(0,.02,-9,16,.12,8,mats.concrete);
 // Proper front entrance: facade, double doors, and a covered entry porch.
 const frontZ=-13.25;
 const facadeMat=new THREE.MeshLambertMaterial({color:'#a9aaa3',flatShading:true});
 const doorMat=new THREE.MeshLambertMaterial({color:'#59483a',flatShading:true});
 const doorGlass=new THREE.MeshLambertMaterial({color:'#78939a',transparent:true,opacity:.72});
 box(-5,1.65,frontZ,6,3.3,.42,facadeMat);
 box(5,1.65,frontZ,6,3.3,.42,facadeMat);
 box(0,3.15,frontZ,4,.3,.5,facadeMat);
 box(-2.05,1.65,frontZ,.28,3.3,.65,facadeMat);
 box(2.05,1.65,frontZ,.28,3.3,.65,facadeMat);
 const entranceController=new THREE.Group();entranceController.position.set(0,0,frontZ);scene.add(entranceController);
 const leftLeaf=new THREE.Group();leftLeaf.position.set(-1.8,1.35,.12);entranceController.add(leftLeaf);
 box(.9,0,0,1.8,2.7,.16,doorMat,leftLeaf);
 box(.9,.12,-.09,1.48,2.25,.035,doorGlass,leftLeaf);
 box(1.58,0,-.13,.07,.22,.06,mats.yellow,leftLeaf);
 const rightLeaf=new THREE.Group();rightLeaf.position.set(1.8,1.35,.12);entranceController.add(rightLeaf);
 box(-.9,0,0,1.8,2.7,.16,doorMat,rightLeaf);
 box(-.9,.12,-.09,1.48,2.25,.035,doorGlass,rightLeaf);
 box(-1.58,0,-.13,.07,.22,.06,mats.yellow,rightLeaf);
 // Door leaves are attached to their own hinge pivots for a proper double-door swing.
 leftLeaf.position.x=-1.8;rightLeaf.position.x=1.8;
 doors.push({group:entranceController,room:'Main Entrance',x:0,z:frontZ,y:0,doorWidth:3.6,open:false,locked:false,destroyed:false,health:3});
 solidWalls.push({x:-5,z:frontZ,y:0,rx:3.05,rz:.35},{x:5,z:frontZ,y:0,rx:3.05,rz:.35});
 box(0,3.35,-13,16,.2,8,ceilingMaterial);
 texturedFloor(0,-14.1,5.2,1.8,.225,mats.concrete);
 box(0,3.62,-11.1,7,.22,4.2,facadeMat);
 for(const x of [-3.15,3.15])box(x,1.8,-11.1,.28,3.6,.28,facadeMat);

// Continuous school shell: fill floor gaps and close every outer edge on both levels.
const shellLeft=-40,shellRight=51,shellBack=-84,shellFront=frontZ;
const shellWidth=shellRight-shellLeft,shellDepth=shellFront-shellBack;
const shellCenterX=(shellLeft+shellRight)/2,shellCenterZ=(shellBack+shellFront)/2;
function closeSchoolLevel(levelY){
 // A continuous floor underneath all rooms and corridors removes exposed ground gaps.
 texturedFloor(shellCenterX,shellCenterZ,shellWidth,shellDepth,levelY-.035,schoolFloor);
 // Continuous perimeter walls on the west, east and rear sides.
 wall(shellLeft,shellCenterZ,.32,shellDepth,3.2,levelY);
 wall(shellRight,shellCenterZ,.32,shellDepth,3.2,levelY);
 wall(shellCenterX,shellBack,shellWidth,.32,3.2,levelY);
 // Front facade is continuous except for the existing double-door entrance.
 if(levelY===0){
  // Keep the main double-door opening centered on the actual entrance at x=0.
  const opening=3.8;
  const leftWidth=38.1,rightWidth=48.9;
  wall(shellLeft+leftWidth/2,shellFront,leftWidth,.32,3.2,levelY);
  wall(2.0+rightWidth/2,shellFront,rightWidth,.32,3.2,levelY);
 }else{
  // The lower floor has no exterior entrance, so its front wall stays fully closed.
  wall(shellCenterX,shellFront,shellWidth,.32,3.2,levelY);
 }
 // A solid roof/ceiling closes the building; existing room ceilings sit flush below it.
 box(shellCenterX,levelY+3.32,shellCenterZ,shellWidth+.32,.22,shellDepth+.32,ceilingMaterial);
}
closeSchoolLevel(0);
closeSchoolLevel(lowerY);
// Parking vehicles, each with separated body, cabin, wheels, glass and lights.
function car(x,z,color){const g=new THREE.Group();g.position.set(x,0,z);scene.add(g);const bodyMat=new THREE.MeshStandardMaterial({color}),interior=new THREE.MeshStandardMaterial({color:'#292d32'}),seatMat=new THREE.MeshStandardMaterial({color:'#474b50'}),dashMat=new THREE.MeshStandardMaterial({color:'#171b20'});box(0,.8,0,4.2,1.15,7,bodyMat,g);box(0,1.65,-.25,3.45,.95,3.65,mats.glass,g);for(const wx of [-1.65,1.65])for(const wz of [-2.25,2.25]){const w=cyl(wx,.55,wz,.62,.35,mats.dark,g);w.rotation.z=Math.PI/2;}for(const wx of [-1.45,1.45])box(wx,1.05,3.53,.55,.28,.08,mats.trim,g);
 // Detailed visible cabin: floor, dashboard, center console, seats, steering wheel and trim.
 box(0,1.18,-.2,3.55,.12,3.5,interior,g);
 box(0,1.72,-1.82,3.45,.58,.42,dashMat,g);
 box(0,1.42,-1.53,.62,.42,.72,interior,g);
 box(0,1.67,-1.54,.46,.12,.42,mats.trim,g);
 box(-.9,1.94,-1.85,.72,.12,.3,mats.dark,g);
 box(.9,1.94,-1.85,.72,.12,.3,mats.dark,g);
 for(const sx of [-.88,.88]){box(sx,1.48,.05,.88,.22,1.02,seatMat,g);box(sx,2.02,.48,.88,1.05,.28,seatMat,g);box(sx,1.52,.48,.72,.08,.08,mats.trim,g);}
 // Steering column and wheel on the driver's side.
 const steering=new THREE.Group();steering.position.set(-.9,1.82,-1.35);g.add(steering);
 const sw=cyl(0,0,0,.38,.075,mats.dark,steering);sw.rotation.x=Math.PI/2;
 box(0,0,0,.07,.07,.72,mats.trim,steering);
 box(0,0,0,.72,.07,.07,mats.trim,steering);
 // Gear selector and handbrake.
 box(.18,1.55,-.55,.16,.38,.2,interior,g);box(.58,1.48,-.45,.12,.3,.12,mats.trim,g);
 // Hinged front passenger door, modeled as a real panel with window and handle.
 const passengerDoor=new THREE.Group();passengerDoor.position.set(1.82,1.12,-1.12);g.add(passengerDoor);
 box(.13,0,.05,.22,.92,1.65,bodyMat,passengerDoor);
 box(.13,.66,.05,.12,.56,1.5,mats.glass,passengerDoor);
 box(.27,.03,-.48,.08,.08,.28,mats.trim,passengerDoor);
 box(.25,-.27,.05,.08,.12,.62,interior,passengerDoor);
 // Driver door also opens, so both front doors have visible hinges.
 const driverDoor=new THREE.Group();driverDoor.position.set(-1.82,1.12,-1.12);g.add(driverDoor);
 box(-.13,0,.05,.22,.92,1.65,bodyMat,driverDoor);
 box(-.13,.66,.05,.12,.56,1.5,mats.glass,driverDoor);
 box(-.27,.03,-.48,.08,.08,.28,mats.trim,driverDoor);
 const trunk=
 // Distinct rear trunk deck and hinged lid, visible from the back of the car.
 box(0,1.405,2.55,3.35,.12,1.55,bodyMat,g);
 box(0,1.12,3.48,3.45,.48,.12,bodyMat,g);
 const trunk=new THREE.Group();trunk.position.set(0,1.49,3.28);g.add(trunk);
 box(0,0,-.68,3.32,.13,1.42,bodyMat,trunk);
 box(0,-.075,-.68,3.05,.035,1.18,mats.dark,trunk);
 box(0,-.12,-1.28,.34,.07,.08,mats.trim,trunk);
 return {g,trunk,passengerDoor,driverDoor}}
const vehicleObstacles=[];
const carColors=['#526a83','#8b443a','#c4c2b8','#48514b','#9a805b','#405e68','#6b6c78','#a8a39a'];let playerCar;
for(let row=0;row<5;row++)for(let col=0;col<9;col++){const x=-30+col*7.5,z=30+row*12;if(row===0&&col===4){playerCar=car(x,z,'#303d50');}else {const parked=car(x,z,carColors[(row*9+col)%carColors.length]);vehicleObstacles.push({x,z,rx:2.6,rz:3.9});}}
// Keep the player's car solid after exiting, so they must walk around to its trunk.
vehicleObstacles.push({x:0,z:30,rx:2.25,rz:3.65});
const player={x:0,z:18,yaw:0,pitch:0,speed:0};camera.position.set(0,1.7,18);
// Opening cinematic set: a small bedroom with a bed, nightstand, alarm clock,
// wardrobe, mirror and school clothes. It is shown before the school sequence.
const bedroomGroup=new THREE.Group();scene.add(bedroomGroup);
const bedroomFloor=new THREE.MeshLambertMaterial({color:'#8c806e'});
const bedroomWall=new THREE.MeshLambertMaterial({color:'#b7aaa0'});
const bedding=new THREE.MeshLambertMaterial({color:'#53647c'});
const woodRoom=new THREE.MeshLambertMaterial({color:'#654b38'});
box(-76,-.08,28,15,.18,14,bedroomFloor,bedroomGroup);
box(-76,1.7,21,.18,3.4,14,bedroomWall,bedroomGroup);
box(-83.4,1.7,28, .18,3.4,14,bedroomWall,bedroomGroup);
box(-76,1.7,35,15,3.4,.18,bedroomWall,bedroomGroup);
box(-76,3.42,28,15,.16,14,bedroomWall,bedroomGroup);
box(-78, .42,27,4.5,.65,7,woodRoom,bedroomGroup);
box(-78,.82,27,4.35,.18,6.8,bedding,bedroomGroup);
box(-78,1.02,24.5,4.2,.28,1.6,new THREE.MeshLambertMaterial({color:'#d6d0c7'}),bedroomGroup);
box(-73.7,.65,24.4,1.5,1.3,1.5,woodRoom,bedroomGroup);
box(-73.7,1.35,24.4,1.55,.12,1.55,bedroomWall,bedroomGroup);
box(-73.7,1.58,24.4,.5,.32,.42,mats.dark,bedroomGroup);
box(-70.2,1.45,27,2.2,2.9,1.2,woodRoom,bedroomGroup);
box(-70.2,1.48,23.2,2.5,2.9,.12,bedroomWall,bedroomGroup);
box(-76,1.65,21.12,3.5,2.3,.08,new THREE.MeshLambertMaterial({color:'#6e8c9a'}),bedroomGroup);
const bedroomCar=new THREE.Group();bedroomCar.position.set(-76,0,44);scene.add(bedroomCar);
const homeCarMat=new THREE.MeshLambertMaterial({color:'#354b5c'});
box(0,.82,0,4.2,1.15,7,homeCarMat,bedroomCar);
box(0,1.62,-.25,3.4,.9,3.6,mats.glass,bedroomCar);
const packedBag=new THREE.Group();packedBag.position.set(0,1.52,2.35);bedroomCar.add(packedBag);
box(0,0,0,1.25,.8,1.05,woodRoom,packedBag);
box(0,.42,0,1.28,.08,1.08,mats.trim,packedBag);
const cinematicOverlay=document.createElement('div');
cinematicOverlay.id='opening-cinematic';
cinematicOverlay.innerHTML='<div class="cinema-caption"></div><div class="mom-message"><div class="mom-name">Mom</div><div class="mom-text">i love you</div></div>';
cinematicOverlay.style.cssText='position:fixed;inset:0;z-index:80;pointer-events:none;display:none;color:white;font-family:Arial,sans-serif';
cinematicOverlay.innerHTML+='<style>#opening-cinematic .cinema-caption{position:absolute;left:0;right:0;bottom:12%;text-align:center;font-size:clamp(18px,3vw,30px);text-shadow:0 2px 5px #000;background:#0008;padding:12px}#opening-cinematic .mom-message{display:none;position:absolute;right:7%;top:12%;width:min(310px,76vw);background:#e8eee9;color:#17221b;border-radius:18px;padding:16px 18px;box-shadow:0 5px 24px #0009;font-size:18px}#opening-cinematic .mom-name{font-weight:bold;font-size:14px;color:#496454;margin-bottom:8px}#opening-cinematic .mom-text{font-size:20px}</style>';
document.body.appendChild(cinematicOverlay);
const cinemaCaption=cinematicOverlay.querySelector('.cinema-caption');
const momMessage=cinematicOverlay.querySelector('.mom-message');
let cinematic=false,cinemaStarted=0;
function beginCinematic(now){
 cinematic=true;cinemaStarted=now;cinematicOverlay.style.display='block';momMessage.style.display='none';
 bedroomGroup.visible=true;bedroomCar.visible=true;packedBag.visible=true;
 camera.position.set(-78,.72,29);player.yaw=0;player.pitch=.08;
}
function updateCinematic(now){
 const t=(now-cinemaStarted)/1000;
 const setCaption=(v)=>{if(cinemaCaption.textContent!==v)cinemaCaption.textContent=v;};
 if(t<3.2){
  setCaption('A new school day...');
  camera.position.set(-78,.72+Math.min(1,t/2.1)*.78,29-Math.min(1,t/2.1)*.6);
  player.yaw=Math.sin(t*.7)*.06;player.pitch=.08-Math.min(1,t/2.1)*.12;
 }else if(t<6.5){
  setCaption('Getting out of bed and getting ready.');
  camera.position.set(-78+Math.min(1,(t-3.2)/3.3)*3.4,1.62,28.4);
  player.yaw=-.18;player.pitch=0;
 }else if(t<9.8){
  setCaption('Getting dressed and grabbing the school bag.');
  camera.position.set(-74.6,1.62,28.4);player.yaw=.22;player.pitch=-.04;
 }else if(t<13.8){
  setCaption('Packing the car for school.');
  const p=Math.min(1,(t-9.8)/4);
  camera.position.set(-76+Math.sin(p*Math.PI)*1.2,1.62,39.5+p*2.1);
  player.yaw=Math.PI;player.pitch=0;
  packedBag.position.y=1.52+p*.22;
 }else if(t<19.8){
  setCaption('Driving to school...');
  const p=(t-13.8)/6;
  bedroomGroup.visible=false;bedroomCar.visible=false;
  camera.position.set(-76*(1-p),1.48+Math.sin(t*8)*.018,41-30*p);
  player.yaw=Math.sin(p*Math.PI)*.035;player.pitch=-.025;
  if(!driveDash){driveDash=new THREE.Group();camera.add(driveDash);
   box(0,-.48,-.72,2.5,.32,.7,homeCarMat,driveDash);
   box(0,-.27,-.45,1.1,.08,.12,mats.dark,driveDash);
  }
 }else if(t<23.2){
  setCaption('A message from Mom');
  momMessage.style.display='block';
  if(driveDash){camera.remove(driveDash);driveDash=null;}
  camera.position.set(0,1.48,11);player.yaw=0;player.pitch=0;
 }else{
  cinematic=false;cinematicOverlay.style.display='none';momMessage.style.display='none';
  camera.position.set(0,1.35,30);player.yaw=0;player.pitch=0;
  carExit=false;exitStarted=now;bedroomGroup.visible=false;bedroomCar.visible=false;
  announce('You arrive at school. Get out and collect your equipment from the trunk.');
 }
}
let driveDash=null;

let active=false,hasStarted=false,intro=false,aiming=false,weaponIndex=2,score=0,ammo=[300,300,300],lastShot=0,carExit=false,exitStarted=0,trunkOpen=false,weaponRecoil=0;const weapons=['SHOTGUN','CARBINE','PISTOL'];
// Chunky first-person weapon models attached to the camera, with separate silhouettes per weapon.
const weaponRig=new THREE.Group();camera.add(weaponRig);weaponRig.position.set(.42,-.38,-.82);
const weaponModels=[];
function makeWeapon(kind){
 const g=new THREE.Group();weaponRig.add(g);
 const metal=new THREE.MeshLambertMaterial({color:'#34383c'}),grip=new THREE.MeshLambertMaterial({color:'#554638'}),steel=new THREE.MeshLambertMaterial({color:'#777b7c'});
 const part=(x,y,z,w,h,d,m)=>box(x,y,z,w,h,d,m,g);
 if(kind==='SHOTGUN'){
  part(0,0,0,.22,.22,.72,metal);part(0,.04,-.48,.13,.13,.78,steel);part(0,-.17,.18,.18,.3,.24,grip);part(0,.15,-.1,.18,.09,.2,metal);
 }else if(kind==='CARBINE'){
  part(0,0,0,.2,.2,.75,metal);part(0,.02,-.58,.09,.09,.75,steel);part(0,-.19,.12,.17,.32,.2,grip);part(0,.16,-.12,.16,.1,.28,metal);part(0,-.02,.45,.14,.13,.45,grip);part(0,.15,-.5,.08,.07,.25,metal);
 }else{
  part(0,0,0,.22,.2,.42,metal);part(0,.01,-.34,.1,.1,.45,steel);part(0,-.18,.07,.17,.3,.18,grip);part(0,.13,-.05,.13,.08,.16,metal);
 }
 g.visible=false;weaponModels.push(g);
}
makeWeapon('SHOTGUN');makeWeapon('CARBINE');makeWeapon('PISTOL');
const muzzleFlash=new THREE.Mesh(new THREE.IcosahedronGeometry(.12,0),new THREE.MeshBasicMaterial({color:'#ffd36a'}));muzzleFlash.position.set(0,.02,-1.08);weaponRig.add(muzzleFlash);muzzleFlash.visible=false;
let weaponEquipped=false;weaponModels[2].visible=false;
const enemies=[];
const hideReservations=new Set();
const npcSpawnRegistry=[];
function registerNpcRoom(name,cx,cz,w,d,count=10,floorY=0){
 // Narrow classrooms use two columns and several rows so ten people do not overlap.
 const cols=w<5?2:w<9?3:5,rows=Math.ceil(count/cols);
 for(let i=0;i<count;i++){
  const col=i%cols,row=Math.floor(i/cols);
  const x=cols===1?cx:cx-(w/2-.55)+col*((w-1.1)/(cols-1));
  const z=cz-d*.36+row*(d*.72/Math.max(1,rows-1));
  npcSpawnRegistry.push({id:name.toLowerCase().replace(/[^a-z0-9]+/g,'-')+'-'+String(i+1).padStart(2,'0'),room:name,x,z,y:floorY});
 }
}
// Enemies are deliberately 2D pixel-art billboards inside the 3D world.
const enemySpriteCache=new Map();
const enemyOutfits=[
 ['#26364b','#202630','#17191d'],['#6b3340','#292b35','#17191d'],
 ['#466b55','#343b48','#28201a'],['#725b3d','#292d38','#202020'],
 ['#453b68','#242633','#17191d'],['#77716a','#30343a','#242424'],
 ['#8a3e28','#292c31','#1d1d1d'],['#315c72','#39343a','#17191d'],
 ['#6c633e','#343b40','#24201c'],['#553d36','#242b39','#161719']
];
const enemyHairColors=['#211a18','#3b261b','#70452a','#b18b4e','#171719','#8b8580','#5b3328','#d0b477'];
const enemySkinTones=['#9b704d','#b9875e','#80583f','#c49a70','#6f4935','#ad8058','#d0a77c','#8c6248'];
function enemySpriteTexture(look,style,index){
 const key=look+'-'+style+'-'+index;
 if(enemySpriteCache.has(key))return enemySpriteCache.get(key);
 const canvas=document.createElement('canvas');canvas.width=64;canvas.height=128;
 const c=canvas.getContext('2d');
 const shirt=enemyOutfits[look][0],pants=enemyOutfits[look][1],shoes=enemyOutfits[look][2];
 const hair=enemyHairColors[(index*3+style)%enemyHairColors.length];
 const skin=enemySkinTones[(index*5+Math.floor(index/7))%enemySkinTones.length];
 // Chunky pixel-art silhouette, drawn without smoothing.
 c.imageSmoothingEnabled=false;
 // legs and shoes
 c.fillStyle=pants;c.fillRect(19,83,11,29);c.fillRect(34,83,11,29);
 c.fillStyle=shoes;c.fillRect(16,109,15,8);c.fillRect(33,109,16,8);
 // torso and outfit variations
 c.fillStyle=shirt;c.fillRect(17,43,30,43);
 if(look===1||look===4||look===9){c.fillStyle=pants;c.fillRect(14,75,36,12);}
 if(look===7){c.fillStyle='#d7d1bd';c.fillRect(17,57,30,3);c.fillRect(17,66,30,3);}
 if(look===3||look===5){c.fillStyle='#25252a';c.fillRect(30,54,4,22);}
 // arms, sleeves and hands
 c.fillStyle=shirt;c.fillRect(10,48,9,29);c.fillRect(45,48,9,29);
 c.fillStyle=skin;c.fillRect(11,73,7,12);c.fillRect(46,73,7,12);
 // neck and head
 c.fillStyle=skin;c.fillRect(27,37,10,10);c.fillRect(20,12,24,27);
 c.fillRect(17,20,4,11);c.fillRect(43,20,4,11);
 // hairstyle silhouettes
 c.fillStyle=hair;
 if(style===2){c.fillRect(17,9,30,9);c.fillRect(15,14,7,8);c.fillRect(42,13,8,9);c.fillRect(19,5,7,7);c.fillRect(29,3,8,8);c.fillRect(39,5,7,7);}
 else{c.fillRect(18,8,29,10);c.fillRect(17,13,6,12);c.fillRect(42,13,6,12);}
 if(style===1||style===5){c.fillRect(17,22,6,26);c.fillRect(42,22,6,26);}
 if(style===3||style===6){c.fillRect(34,13,14,8);c.fillRect(style===3?32:19,17,15,6);}
 if(style===4){c.fillRect(25,3,14,9);c.fillRect(38,6,9,9);}
 if(style===5){c.fillRect(15,39,7,14);c.fillRect(43,39,7,14);}
 // normal human eyes, brows and mouth
 c.fillStyle=hair;c.fillRect(22,19,7,2);c.fillRect(35,19,7,2);
 c.fillStyle='#e4dfd2';c.fillRect(23,22,6,4);c.fillRect(35,22,6,4);
 c.fillStyle=['#5b4635','#526b78','#66734b','#493a32'][(index*3)%4];
 c.fillRect(25,23,3,3);c.fillRect(37,23,3,3);
 c.fillStyle='#171515';c.fillRect(26,23,2,3);c.fillRect(38,23,2,3);
 c.fillStyle='#49332c';c.fillRect(29,33,7,2);
 // subtle pixel shading and backpack
 if(look===2||look===6||look===8){c.fillStyle=pants;c.fillRect(45,47,7,25);}
 const texture=new THREE.CanvasTexture(canvas);
 texture.magFilter=THREE.NearestFilter;texture.minFilter=THREE.NearestFilter;
 texture.generateMipmaps=false;texture.colorSpace=THREE.SRGBColorSpace;
 enemySpriteCache.set(key,texture);return texture;
}
function enemy(spawn){
 const index=enemies.length,look=index%enemyOutfits.length,style=index%7;
 const g=new THREE.Group();g.position.set(spawn.x,spawn.y,spawn.z);scene.add(g);
 const material=new THREE.SpriteMaterial({map:enemySpriteTexture(look,style,index),transparent:true,alphaTest:.08,depthWrite:false});
 const sprite=new THREE.Sprite(material);sprite.position.y=1.3;sprite.scale.set(1.45,2.6,1);
 g.add(sprite);
 enemies.push({g,sprite,arms:[],legs:[],alive:true,spawnId:spawn.id,room:spawn.room,home:new THREE.Vector3(spawn.x,spawn.y,spawn.z),phase:index*.73,state:'wander',hideUntil:0,hideX:spawn.x,hideZ:spawn.z,hideCheckAt:0,panicUntil:0});
}
// Ten fixed enemy spawns in each of the 18 individual classrooms represented by the repeated room blocks.
for(let i=0;i<5;i++){
 registerNpcRoom('West Classroom '+(i+1),-17.7+i*3.85,-75,3.55,10.8,10);
 registerNpcRoom('North Classroom '+(i+1),2.3+i*3.85,-75,3.55,10.8,10);
 registerNpcRoom('East Classroom '+(i+1),22.1+i*3.45,-75,3.15,10.8,10);
 registerNpcRoom('Upper East Classroom '+(i+1),13+i*4,-57,3.7,13.8,10);
 registerNpcRoom('Middle East Classroom '+(i+1),13+i*4,-39,3.7,13.8,10);
 registerNpcRoom('Lower East Classroom '+(i+1),13+i*4,-21,3.7,13.8,10);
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
// Populate the mapped lower level too, using its actual floor height and room footprints.
registerNpcRoom('Lower Commons',-29,-53,18,25,8,lowerY);
registerNpcRoom('Lower Auditorium',-12,-53,10,24,6,lowerY);
registerNpcRoom('Lower Kitchen',-29,-28,18,12,4,lowerY);
registerNpcRoom('Lower West Rooms',-10,-75,13,10,5,lowerY);
registerNpcRoom('Lower Center Rooms',10,-75,18,10,6,lowerY);
registerNpcRoom('Lower East Rooms',29,-75,16,10,5,lowerY);
registerNpcRoom('Lower Northeast Rooms',21,-57,21,13,6,lowerY);
registerNpcRoom('Lower Southeast Rooms',21,-39,21,13,6,lowerY);
for(const spawn of npcSpawnRegistry)enemy(spawn);
// A few classmates begin in small conversations; they separate when the player gets close.
const classmatesByRoom=new Map();
for(const classmate of enemies){
 if(!classmatesByRoom.has(classmate.room))classmatesByRoom.set(classmate.room,[]);
 classmatesByRoom.get(classmate.room).push(classmate);
}
for(const classmates of classmatesByRoom.values()){
 if(classmates.length>=4){
  const first=classmates[1],second=classmates[2];
  first.state='talk';second.state='talk';
  first.talkPartner=second.g.position;second.talkPartner=first.g.position;
 }
}
// Interior geometry is built from the uploaded two-level floorplan.\n// Trunk pickup props.
const pickupGroup=new THREE.Group();pickupGroup.position.set(0,0,33.35);scene.add(pickupGroup);
 // Trunk display tray with all three weapons clearly laid out and visible from behind.
 box(0,1.08,0,2.35,.16,1.42,mats.dark,pickupGroup);
 box(-.78,1.19,0,.08,.08,1.3,mats.trim,pickupGroup);box(.78,1.19,0,.08,.08,1.3,mats.trim,pickupGroup);
 const displayWeapon=(x,z,type)=>{
  const metal=new THREE.MeshLambertMaterial({color:'#34383c'}),steel=new THREE.MeshLambertMaterial({color:'#85898a'}),wood=new THREE.MeshLambertMaterial({color:'#654b38'});
  const g=new THREE.Group();g.position.set(x,1.23,z);pickupGroup.add(g);
  const part=(px,py,pz,w,h,d,m)=>box(px,py,pz,w,h,d,m,g);
  if(type==='shotgun'){part(0,0,0,.16,.14,.88,metal);part(0,.02,-.5,.095,.09,.9,steel);part(0,-.09,.38,.18,.2,.3,wood);part(0,-.02,.16,.13,.12,.18,metal);}
  if(type==='carbine'){part(0,0,0,.15,.14,.8,metal);part(0,.02,-.58,.075,.075,.92,steel);part(0,-.11,.18,.17,.25,.2,wood);part(0,-.02,.5,.16,.13,.42,wood);part(0,.1,-.48,.1,.08,.2,metal);}
  if(type==='pistol'){part(0,0,0,.16,.13,.45,metal);part(0,.02,-.34,.075,.075,.48,steel);part(0,-.13,.12,.14,.28,.16,wood);}
  g.rotation.y=Math.PI/2;return g;
 };
 const trunkShotgun=displayWeapon(-.55,-.28,'shotgun'),trunkCarbine=displayWeapon(0,-.28,'carbine'),trunkPistol=displayWeapon(.55,-.28,'pistol');
 pickupGroup.visible=false;
const menu=document.querySelector('#main-menu'),hud=document.querySelector('#hud');const scoreEl=document.querySelector('#score'),ammoEl=document.querySelector('#ammo'),weaponEl=document.querySelector('#weapon');
const msg=document.createElement('div');msg.id='message';document.body.appendChild(msg);function announce(t){msg.textContent=t;msg.classList.add('show');setTimeout(()=>msg.classList.remove('show'),2200)}
// Synthesized retro effects. Unlock the WebAudio engine directly from touch/click
// because Android WebView keeps audio suspended until a user gesture.
let audioCtx=null,masterVolume=.22;
function unlockAudio(){
 try{
  const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
  if(!audioCtx)audioCtx=new AC();
  if(audioCtx.state==='suspended')audioCtx.resume();
 }catch(e){}
}
function sound(type){
 try{
  unlockAudio();if(!audioCtx||audioCtx.state!=='running'||masterVolume<=0)return;
  const t=audioCtx.currentTime,g=audioCtx.createGain();g.gain.setValueAtTime(masterVolume,t);g.connect(audioCtx.destination);
  const osc=audioCtx.createOscillator(),filter=audioCtx.createBiquadFilter();osc.connect(filter);filter.connect(g);
  if(type==='shot'){
   const base=[82,125,170][weaponIndex];osc.type=weaponIndex===2?'square':'sawtooth';osc.frequency.setValueAtTime(base,t);osc.frequency.exponentialRampToValueAtTime(38,t+.16);filter.type='lowpass';filter.frequency.setValueAtTime(1100,t);filter.frequency.exponentialRampToValueAtTime(180,t+.18);g.gain.setValueAtTime(masterVolume*.8,t);g.gain.exponentialRampToValueAtTime(.001,t+.2);osc.start(t);osc.stop(t+.21);
  }else if(type==='hit'){
   osc.type='square';osc.frequency.setValueAtTime(520,t);osc.frequency.exponentialRampToValueAtTime(190,t+.22);g.gain.setValueAtTime(masterVolume*.45,t);g.gain.exponentialRampToValueAtTime(.001,t+.24);osc.start(t);osc.stop(t+.25);
  }else if(type==='scream'){
   // Layered, descending vocal-like tones make the defeat scream audible on small phone speakers.
   const o2=audioCtx.createOscillator(),g2=audioCtx.createGain(),f2=audioCtx.createBiquadFilter();
   o2.type='triangle';o2.frequency.setValueAtTime(610,t);o2.frequency.linearRampToValueAtTime(790,t+.1);o2.frequency.exponentialRampToValueAtTime(125,t+.72);
   f2.type='bandpass';f2.frequency.value=1050;f2.Q.value=1.1;o2.connect(f2);f2.connect(g2);g2.connect(audioCtx.destination);
   g2.gain.setValueAtTime(masterVolume*.32,t);g2.gain.setValueAtTime(masterVolume*.26,t+.3);g2.gain.exponentialRampToValueAtTime(.001,t+.76);
   osc.type='sawtooth';osc.frequency.setValueAtTime(390,t);osc.frequency.linearRampToValueAtTime(560,t+.13);osc.frequency.exponentialRampToValueAtTime(105,t+.68);filter.type='bandpass';filter.frequency.value=760;filter.Q.value=1.4;g.gain.setValueAtTime(masterVolume*.3,t);g.gain.setValueAtTime(masterVolume*.24,t+.28);g.gain.exponentialRampToValueAtTime(.001,t+.7);osc.start(t);osc.stop(t+.71);o2.start(t);o2.stop(t+.77);
  }else if(type==='step'){
   osc.type='triangle';osc.frequency.setValueAtTime(72,t);osc.frequency.exponentialRampToValueAtTime(35,t+.07);g.gain.setValueAtTime(masterVolume*.18,t);g.gain.exponentialRampToValueAtTime(.001,t+.08);osc.start(t);osc.stop(t+.09);
  }else if(type==='door'){
   osc.type='triangle';osc.frequency.setValueAtTime(105,t);osc.frequency.exponentialRampToValueAtTime(48,t+.16);filter.type='lowpass';filter.frequency.value=420;g.gain.setValueAtTime(masterVolume*.42,t);g.gain.exponentialRampToValueAtTime(.001,t+.18);osc.start(t);osc.stop(t+.19);
  }
 }catch(e){}
}
function start(){hasStarted=true;setAiming(false);menu.hidden=true;hud.hidden=true;active=true;intro=false;carExit=false;exitStarted=performance.now();trunkOpen=false;hideReservations.clear();score=0;ammo=[300,300,300];scoreEl.textContent='SCORE: 0';ammoEl.textContent='AMMO: 300';weaponEquipped=false;setWeapon(2);playerCar.trunk.rotation.x=0;playerCar.passengerDoor.rotation.y=0;playerCar.driverDoor.rotation.y=0;pickupGroup.visible=true;for(const d of doors){d.open=false;d.destroyed=false;d.health=3;d.group.rotation.set(0,0,0);if(!d.group.parent)scene.add(d.group);}for(const l of lockers){l.open=false;l.searched=false;l.door.rotation.set(0,0,0);}for(const e of enemies){e.alive=true;e.state='wander';e.hideSpot=null;e.hideUntil=0;e.hideCheckAt=0;e.hideX=e.home.x;e.hideZ=e.home.z;e.panicUntil=0;e.g.visible=true;e.g.position.copy(e.home);e.g.scale.set(1,1,1);e.g.rotation.set(0,0,0);scene.add(e.g);}currentFloor=0;camera.position.set(-78,.72,29);player.yaw=0;player.pitch=0;beginCinematic(performance.now());}
document.querySelector('#new-game').onclick=()=>{unlockAudio();start();};document.querySelector('#continue-game').onclick=()=>{if(!hasStarted){start();return;}active=true;menu.hidden=true;hud.hidden=false;};
const pauseButton=document.querySelector('#pause-game');
pauseButton.onclick=()=>{if(!active)return;active=false;setAiming(false);hud.hidden=true;menu.hidden=false;announce('GAME PAUSED');};
const settingsPanel=document.querySelector('#settings-panel');
const volumeControl=document.querySelector('#volume-control'),sizeControl=document.querySelector('#size-control'),opacityControl=document.querySelector('#opacity-control'),moveControl=document.querySelector('#move-controls'),hitColorControl=document.querySelector('#hit-color'),hitMarker=document.querySelector('#hit-marker');
let hitMarkerTimer=0;
function showHitMarker(){hitMarker.classList.add('show');clearTimeout(hitMarkerTimer);hitMarkerTimer=setTimeout(()=>hitMarker.classList.remove('show'),180);}
let controlMoveMode=false;
function applyControlSettings(){
 masterVolume=Number(volumeControl.value)/100;
 document.documentElement.style.setProperty('--control-scale',String(Number(sizeControl.value)/100));
 document.documentElement.style.setProperty('--control-alpha',String(Number(opacityControl.value)/100));
 document.documentElement.style.setProperty('--hit-color',hitColorControl.value);
 document.querySelectorAll('#controls button,#joystick').forEach(el=>{el.style.touchAction=controlMoveMode?'none':'none';el.draggable=controlMoveMode;el.style.outline=controlMoveMode?'2px dashed #c9a7ff':'';});
}
function saveControlSettings(){
 let previous={};
 try{previous=JSON.parse(localStorage.getItem('shooter-controls-v1')||'{}')||{};}catch(e){}
 const positions={...(previous.positions||{})};
 // Settings can be opened from the main menu while the HUD is hidden.
 // Hidden controls report a zero-sized rectangle at (0,0); never save that as their layout.
 if(!hud.hidden){
  const bounds=document.querySelector('#controls').getBoundingClientRect();
  document.querySelectorAll('#controls button,#joystick').forEach(el=>{
   const r=el.getBoundingClientRect();
   if(r.width>0&&r.height>0&&bounds.width>0&&bounds.height>0){
    positions[el.id]={left:(r.left-bounds.left)/bounds.width,top:(r.top-bounds.top)/bounds.height};
   }
  });
 }
 const data={volume:volumeControl.value,size:sizeControl.value,opacity:opacityControl.value,hitColor:hitColorControl.value,quality:graphicsQuality.value,positions};
 try{localStorage.setItem('shooter-controls-v1',JSON.stringify(data));}catch(e){}
}
function loadControlSettings(){
 try{
  const d=JSON.parse(localStorage.getItem('shooter-controls-v1')||'null');if(!d)return;
  volumeControl.value=d.volume??22;sizeControl.value=d.size??100;opacityControl.value=d.opacity??75;hitColorControl.value=d.hitColor??'#174b2b';graphicsQuality.value=d.quality??'low';applyGraphicsQuality();
  const entries=Object.entries(d.positions||{});
  // Older versions accidentally saved every hidden control at (0,0). Ignore that corrupt layout.
  const allAtOrigin=entries.length>0&&entries.every(([,p])=>Number(p.left)===0&&Number(p.top)===0);
  if(!allAtOrigin)for(const [id,p] of entries){
   const el=document.getElementById(id);
   if(el&&Number.isFinite(Number(p.left))&&Number.isFinite(Number(p.top))&&p.left>=0&&p.left<=1&&p.top>=0&&p.top<=1){
    el.style.left=(p.left*100)+'%';el.style.top=(p.top*100)+'%';el.style.right='auto';el.style.bottom='auto';
   }
  }
 }catch(e){}
 applyControlSettings();
}
const openSettings=()=>{settingsPanel.hidden=false;loadControlSettings();};document.querySelector('#settings').onclick=openSettings;document.querySelector('#customize-controls').onclick=openSettings;
document.querySelector('#close-settings').onclick=()=>{settingsPanel.hidden=true;saveControlSettings();};
 document.querySelector('#settings').addEventListener('click',unlockAudio,{once:false});
for(const el of [volumeControl,sizeControl,opacityControl])el.addEventListener('input',applyControlSettings);graphicsQuality.addEventListener('change',()=>{applyGraphicsQuality();saveControlSettings();announce('Graphics set to '+graphicsQuality.options[graphicsQuality.selectedIndex].text+'.');});
moveControl.addEventListener('change',()=>{controlMoveMode=moveControl.checked;announce(controlMoveMode?'Drag the control buttons to reposition them.':'Control positioning locked.');applyControlSettings();});
document.querySelector('#save-controls').onclick=()=>{saveControlSettings();controlMoveMode=false;moveControl.checked=false;applyControlSettings();announce('Control layout saved.');};
document.querySelector('#reset-controls').onclick=()=>{try{localStorage.removeItem('shooter-controls-v1');}catch(e){}for(const el of document.querySelectorAll('#controls button,#joystick')){el.style.left='';el.style.top='';el.style.right='';el.style.bottom='';}volumeControl.value=22;sizeControl.value=100;opacityControl.value=75;graphicsQuality.value='low';applyGraphicsQuality();moveControl.checked=false;controlMoveMode=false;applyControlSettings();announce('Controls reset.');};
for(const el of document.querySelectorAll('#controls button,#joystick')){
 let drag=null;
 el.addEventListener('pointerdown',e=>{if(!controlMoveMode)return;drag={x:e.clientX,y:e.clientY,left:el.getBoundingClientRect().left,top:el.getBoundingClientRect().top};el.setPointerCapture(e.pointerId);e.stopPropagation();});
 el.addEventListener('pointermove',e=>{if(!drag||!controlMoveMode)return;const x=Math.max(0,Math.min(innerWidth-el.offsetWidth,drag.left+e.clientX-drag.x)),y=Math.max(0,Math.min(innerHeight-el.offsetHeight,drag.top+e.clientY-drag.y));el.style.left=x+'px';el.style.top=y+'px';el.style.right='auto';el.style.bottom='auto';e.stopPropagation();});
 for(const ev of ['pointerup','pointercancel'])el.addEventListener(ev,()=>{drag=null;});
}
loadControlSettings();
function setWeapon(i){weaponIndex=(i+3)%3;weaponEl.textContent=weapons[weaponIndex];ammoEl.textContent='AMMO: '+ammo[weaponIndex];weaponModels.forEach((g,n)=>g.visible=weaponEquipped&&n===weaponIndex);}
function shoot(){if(!active||!intro||performance.now()-lastShot<([650,115,300][weaponIndex]))return;lastShot=performance.now();sound('shot');if(ammo[weaponIndex]<=0){announce('OUT OF AMMO');return}ammo[weaponIndex]--;weaponRecoil=1;ammoEl.textContent='AMMO: '+ammo[weaponIndex];muzzleFlash.visible=true;setTimeout(()=>{muzzleFlash.visible=false},65);const ray=new THREE.Raycaster();ray.setFromCamera(new THREE.Vector2(0,0),camera);const targets=[...enemies.filter(e=>e.alive).map(e=>e.g),...doors.filter(d=>!d.destroyed&&!d.open).map(d=>d.group)];const hits=ray.intersectObjects(targets,true);if(hits.length){let obj=hits[0].object;let enemy=enemies.find(e=>{let n=obj;while(n){if(n===e.g)return true;n=n.parent;}return false;});if(enemy&&enemy.alive){
 enemy.alive=false;
 if(enemy.hideSpot)hideReservations.delete(enemy.hideSpot);
 // Leave a flat pixel-art body on the floor instead of deleting the defeated character.
 enemy.g.visible=false;
 const corpseMaterial=new THREE.MeshBasicMaterial({map:enemy.sprite.material.map,transparent:true,alphaTest:.08,side:THREE.DoubleSide,depthWrite:false});
 const corpse=new THREE.Mesh(new THREE.PlaneGeometry(1.48,2.55),corpseMaterial);
 corpse.rotation.x=-Math.PI/2;
 corpse.rotation.z=(Math.random()-.5)*.24;
 corpse.position.set(enemy.g.position.x,enemy.home.y+.035,enemy.g.position.z);
 scene.add(corpse);
 // A simple pixelated blood pool/splatter decal beneath the body.
 if(!window.__shooterBloodTexture){
  const canvas=document.createElement('canvas');canvas.width=128;canvas.height=128;
  const ctx=canvas.getContext('2d');ctx.imageSmoothingEnabled=false;
  ctx.fillStyle='#641b20';
  ctx.beginPath();ctx.ellipse(64,65,38,25,-.2,0,Math.PI*2);ctx.fill();
  for(const [x,y,r] of [[25,49,8],[42,25,6],[83,27,7],[103,54,8],[98,86,6],[70,105,7],[31,91,6],[13,67,4],[57,48,5],[78,78,5]]){
   ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();
  }
  window.__shooterBloodTexture=new THREE.CanvasTexture(canvas);
  window.__shooterBloodTexture.magFilter=THREE.NearestFilter;
  window.__shooterBloodTexture.minFilter=THREE.NearestFilter;
 }
 const blood=new THREE.Mesh(new THREE.PlaneGeometry(1.75,1.55),new THREE.MeshBasicMaterial({map:window.__shooterBloodTexture,transparent:true,depthWrite:false,side:THREE.DoubleSide}));
 blood.rotation.x=-Math.PI/2;
 blood.position.set(enemy.g.position.x,enemy.home.y+.018,enemy.g.position.z);
 scene.add(blood);
 // Permanent blood decals splatter onto nearby walls, desks, lockers and other solid surfaces.
 const splatOrigin=new THREE.Vector3(enemy.g.position.x,enemy.home.y+1.05,enemy.g.position.z);
 const splatRay=new THREE.Raycaster();
 const upAxis=new THREE.Vector3(0,0,1);
 const surfaceMeshes=[];
 scene.traverse(node=>{if(node.isMesh&&node!==corpse&&node!==blood&&node.visible)surfaceMeshes.push(node);});
 for(let i=0;i<18;i++){
  const angle=(i/18)*Math.PI*2+(Math.random()-.5)*.22;
  const elevation=(Math.random()-.5)*.62;
  const direction=new THREE.Vector3(Math.cos(angle),elevation,Math.sin(angle)).normalize();
  splatRay.set(splatOrigin,direction);
  splatRay.far=2.65;
  const stainHit=splatRay.intersectObjects(surfaceMeshes,false).find(hit=>hit.distance>.12&&hit.object!==enemy.g);
  if(!stainHit||!stainHit.face)continue;
  const normal=stainHit.face.normal.clone().transformDirection(stainHit.object.matrixWorld).normalize();
  const stain=new THREE.Mesh(new THREE.PlaneGeometry(.28+Math.random()*.34,.3+Math.random()*.42),new THREE.MeshBasicMaterial({map:window.__shooterBloodTexture,transparent:true,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2}));
  stain.position.copy(stainHit.point).addScaledVector(normal,.012);
  stain.quaternion.setFromUnitVectors(upAxis,normal);
  stain.rotateZ(Math.random()*Math.PI*2);
  scene.add(stain);
 }
 showHitMarker();sound('scream');sound('hit');score++;scoreEl.textContent='SCORE: '+score;
}else{const door=doors.find(d=>{let n=obj;while(n){if(n===d.group)return true;n=n.parent;}return false;});if(door&&door.locked){door.health--;announce(door.health>0?'Locked door damaged. Keep shooting!':'Door shot down!');if(door.health<=0){door.destroyed=true;scene.remove(door.group);}}}}}
const aimButton=document.querySelector('#aim');
function setAiming(on){aiming=!!on&&active&&intro;aimButton.classList.toggle('pressed',aiming);aimButton.setAttribute('aria-pressed',String(aiming));aimButton.textContent=aiming?'AIM ON':'AIM';document.querySelector('#hud').classList.toggle('aiming',aiming);}
aimButton.addEventListener('click',()=>setAiming(!aiming));
document.querySelector('#shoot').onclick=()=>{unlockAudio();shoot();};document.querySelector('#weapon').addEventListener('click',()=>setWeapon((weaponIndex+1)%3));
// Keep look and movement as separate touch controls. A joystick touch must never rotate the camera.
let lookId=null,lastX=0,lastY=0;
renderer.domElement.addEventListener('pointerdown',e=>{
 if(!active||e.pointerType==='mouse'&&e.button!==0||lookId!==null)return;
 lookId=e.pointerId;lastX=e.clientX;lastY=e.clientY;
 try{renderer.domElement.setPointerCapture(e.pointerId);}catch(err){}
});
renderer.domElement.addEventListener('pointermove',e=>{
 if(lookId!==e.pointerId||!active)return;
 player.yaw-=(e.clientX-lastX)*.004;
 player.pitch=THREE.MathUtils.clamp(player.pitch-(e.clientY-lastY)*.004,-1.25,1.25);
 lastX=e.clientX;lastY=e.clientY;
});
function endLook(e){if(lookId===e.pointerId)lookId=null;}
renderer.domElement.addEventListener('pointerup',endLook);
renderer.domElement.addEventListener('pointercancel',endLook);
renderer.domElement.addEventListener('lostpointercapture',endLook);

const joy=document.querySelector('#joystick');
let moveX=0,moveZ=0,joyPointerId=null;
function updateJoystick(e){
 const r=joy.getBoundingClientRect();
 if(!r.width||!r.height)return;
 let x=(e.clientX-(r.left+r.width/2))/(r.width/2);
 let z=(e.clientY-(r.top+r.height/2))/(r.height/2);
 const length=Math.hypot(x,z);
 if(length>1){x/=length;z/=length;}
 moveX=x;moveZ=z;
}
function releaseJoystick(e){
 if(joyPointerId!==e.pointerId)return;
 joyPointerId=null;moveX=0;moveZ=0;
}
joy.addEventListener('pointerdown',e=>{
 unlockAudio();if(!active||joyPointerId!==null)return;
 e.preventDefault();e.stopPropagation();
 joyPointerId=e.pointerId;
 try{joy.setPointerCapture(e.pointerId);}catch(err){}
 updateJoystick(e);
});
joy.addEventListener('pointermove',e=>{
 if(joyPointerId!==e.pointerId)return;
 e.preventDefault();e.stopPropagation();updateJoystick(e);
});
joy.addEventListener('pointerup',releaseJoystick);
joy.addEventListener('pointercancel',releaseJoystick);
joy.addEventListener('lostpointercapture',releaseJoystick);
const keys=new Set();addEventListener('keydown',e=>{keys.add(e.key.toLowerCase());if(e.key==='1')setWeapon(0);if(e.key==='2')setWeapon(1);if(e.key==='3')setWeapon(2);if(e.key===' '){e.preventDefault();shoot()}if(e.key.toLowerCase()==='e')interact()});addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
let currentFloor=0;
const stairZones=[{x:0,z:-35},{x:0,z:-62}];
function interact(){
 if(!active)return;
 if(!intro){
  if(!carExit){announce('Wait for the car-exit animation.');return;}
  const d=Math.hypot(camera.position.x,camera.position.z-33.5);
  if(d<2.4){if(!trunkOpen){trunkOpen=true;playerCar.trunk.rotation.x=.85;pickupGroup.visible=true;announce('Your shotgun, carbine and pistol are in the trunk. Tap USE to collect them.');return;}announce('You collect the shotgun, carbine and pistol.');intro=true;weaponEquipped=true;setWeapon(2);pickupGroup.visible=false;}
  else announce('Walk around to the back of your car.');
  return;
 }
 // Use the nearest school door first. Locked doors must be shot down.
 const nearbyDoor=doors.filter(d=>!d.destroyed&&Math.abs(d.y-currentFloor*lowerY)<.2).sort((a,b)=>Math.hypot(camera.position.x-a.x,camera.position.z-a.z)-Math.hypot(camera.position.x-b.x,camera.position.z-b.z))[0];
 if(nearbyDoor&&Math.hypot(camera.position.x-nearbyDoor.x,camera.position.z-nearbyDoor.z)<2.7){
  if(nearbyDoor.locked){announce('Door locked. Shoot the door down.');}
  else if(!nearbyDoor.open){nearbyDoor.open=true;nearbyDoor.group.rotation.y=-.95;sound('door');announce('Door opened.');}
  else{nearbyDoor.open=false;nearbyDoor.group.rotation.y=0;sound('door');announce('Door closed.');}
  return;
 }
 // Lockers can still be opened and searched with USE.
 const nearbyLocker=lockers.find(l=>Math.abs(l.y-currentFloor*lowerY)<.2&&Math.hypot(camera.position.x-l.x,camera.position.z-l.z)<2.8);
 if(nearbyLocker){
  if(!nearbyLocker.open){
   nearbyLocker.open=true;
   nearbyLocker.door.rotation.y=nearbyLocker.side*1.18;sound('door');
   announce('Locker opened. Tap USE again to search inside.');
  }else if(!nearbyLocker.searched){
   nearbyLocker.searched=true;
   announce('You search the locker. It is empty.');
  }else{
   nearbyLocker.open=false;
   nearbyLocker.door.rotation.y=0;sound('door');
   announce('Locker closed.');
  }
  return;
 }
 const stair=stairZones.find(s=>Math.hypot(camera.position.x-s.x,camera.position.z-s.z)<3.5);
 if(stair){
  currentFloor=currentFloor===0?1:0;
  camera.position.y=currentFloor===0?1.7:-3.3;
  announce(currentFloor===0?'You are on the main level.':'You are on the lower level.');
  return;
 }
 if(camera.position.z<-25&&Math.abs(camera.position.x)<8)announce('School entrance reached. Explore the building.');
}
const use=document.createElement('button');use.id='use';use.textContent='USE';document.querySelector('#controls').appendChild(use);use.onclick=interact;
// Axis-aligned collision checks keep the player outside parked cars and solid school walls.
function blocked(x,z,floorY=currentFloor*lowerY,hideType=''){
  if(x < -52 || x > 56 || z < -88 || z > 70) return true;
  for(const o of vehicleObstacles){if(Math.abs(x-o.x)<o.rx && Math.abs(z-o.z)<o.rz)return true;}
  // Locker cabinets occupy real space along both sides of the main hallway.
  if(hideType!=='locker')for(const l of lockers){if(Math.abs(l.y-floorY)<.2&&Math.abs(x-l.x)<.48&&Math.abs(z-l.z)<.43)return true;}
  // Keep players and wandering enemies from clipping through classroom desks and chairs.
  if(hideType!=='desk')for(const o of furnitureObstacles){if(Math.abs(o.y-floorY)<.2&&Math.abs(x-o.x)<o.rx+.2&&Math.abs(z-o.z)<o.rz+.2)return true;}
  // Physical collision against room walls, with openings left clear for doorways.
  for(const w of solidWalls){if(Math.abs(w.y-floorY)<.2&&Math.abs(x-w.x)<w.rx+.28&&Math.abs(z-w.z)<w.rz+.28)return true;}
  for(const d of doors){if(!d.destroyed&&!d.open&&Math.abs(d.y-floorY)<.2&&Math.abs(x-d.x)<d.doorWidth/2+.25&&Math.abs(z-d.z)<.28)return true;}
  // Keep movement within the blueprint footprint.
  if(z < -82 && z > -16 && (x < -40 || x > 52)) return true;
  return false;
}
let last=performance.now(),nextFootstep=0;function tick(now){requestAnimationFrame(tick);const dt=Math.min((now-last)/1000,.04);last=now;if(active){camera.rotation.order='YXZ';if(cinematic){camera.fov=82;camera.updateProjectionMatrix();updateCinematic(now);camera.rotation.set(player.pitch,player.yaw,0);}else{hud.hidden=false;camera.fov=THREE.MathUtils.lerp(camera.fov,aiming?54:82,Math.min(1,dt*10));camera.updateProjectionMatrix();weaponRecoil=THREE.MathUtils.lerp(weaponRecoil,0,Math.min(1,dt*13));weaponRig.position.set(.42,aiming?-.48:-.38+weaponRecoil*.035,aiming?-.92:-.82+weaponRecoil*.16);weaponRig.rotation.x=-weaponRecoil*.12;camera.rotation.set(player.pitch,player.yaw,0);if(!carExit){const t=THREE.MathUtils.clamp((now-exitStarted)/3800,0,1);const open=THREE.MathUtils.clamp(t/.22,0,1);const exit=THREE.MathUtils.clamp((t-.25)/.5,0,1);const close=THREE.MathUtils.clamp((t-.78)/.2,0,1);playerCar.passengerDoor.rotation.y=-1.12*open*(1-close);camera.position.set(2.5*exit,1.7,30+Math.sin(exit*Math.PI)*.25);if(t>=1){playerCar.passengerDoor.rotation.y=0;carExit=true;announce('Go to the trunk. Tap USE to open it, then USE again to collect your weapons.');}}else{const f=(keys.has('w')||keys.has('arrowup')?1:0)-(keys.has('s')||keys.has('arrowdown')?1:0)-moveZ;const str=(keys.has('d')?1:0)-(keys.has('a')?1:0)+moveX;const speed=aiming?5.2:7;if(intro&&(Math.abs(f)+Math.abs(str)>.18)&&now>nextFootstep){sound('step');nextFootstep=now+390;}const nx=camera.position.x+(Math.sin(player.yaw)*f+Math.cos(player.yaw)*str)*speed*dt;const nz=camera.position.z+(-Math.cos(player.yaw)*f+Math.sin(player.yaw)*str)*speed*dt;if(!blocked(nx,camera.position.z))camera.position.x=nx;if(!blocked(camera.position.x,nz))camera.position.z=nz;if(!intro)pickupGroup.rotation.y=Math.sin(now*.001)*.025;}}}
if(active&&!cinematic)for(const e of enemies){if(!e.alive)continue;
  const dx=e.g.position.x-camera.position.x,dz=e.g.position.z-camera.position.z,dist=Math.hypot(dx,dz);
  // Never manually hide living enemies by distance. The old 68-unit cutoff made them
  // pop out and reappear as the player moved around the school. Let the camera's
  // normal frustum/far-plane culling handle visibility instead.
  e.g.visible=true;
  if(dist<45){
   const moving=e.state==='wander'||e.state==='flee';
   const talking=e.state==='talk';
   const gait=moving||talking?Math.sin(now*(talking?.0035:.008)+e.phase):0;
   // The character is a flat camera-facing sprite; movement animation is conveyed by bobbing.
   e.sprite.position.y=1.3+Math.abs(gait)*.045;
   if(talking&&e.talkPartner)e.g.rotation.y=Math.atan2(e.talkPartner.x-e.g.position.x,e.talkPartner.z-e.g.position.z);
   e.g.position.y=e.home.y+(e.state==='hide'?0:Math.abs(gait)*.035);
  }
  if(dist<11&&(e.state==='wander'||e.state==='talk')){
    const choice=Math.random();
    e.state=choice<.38?'hide':choice<.83?'flee':'freeze';
    e.hideUntil=now+7000;e.hideCheckAt=now+10000;e.panicUntil=now+3500;
    const allHideSpots=e.home.y===0?(e.room.includes('Classroom')?classroomHideSpots.filter(s=>s.room===e.room):hallwayHideSpots):lowerHideSpots;
    let spot=null,bestSpotDistance=Infinity;
    for(const candidate of allHideSpots){
      if(hideReservations.has(candidate))continue;
      const candidateDistance=Math.hypot(candidate.x-e.g.position.x,candidate.z-e.g.position.z);
      if(candidateDistance<bestSpotDistance){spot=candidate;bestSpotDistance=candidateDistance;}
    }
    if(spot&&bestSpotDistance<7){e.hideSpot=spot;hideReservations.add(spot);e.hideX=spot.x;e.hideZ=spot.z;e.hideKind=spot.kind||'corner';}
    else{e.hideSpot=null;e.hideX=e.g.position.x;e.hideZ=e.g.position.z;e.hideKind='corner';}
  }
  if(e.state==='hide'){
    // Move toward the remembered hiding place instead of teleporting across the room.
    const hx=e.hideX-e.g.position.x,hz=e.hideZ-e.g.position.z;
    const hideDist=Math.hypot(hx,hz);
    const deskHide=e.hideKind==='desk',lockerHide=e.hideKind==='locker',tightHide=deskHide||lockerHide;
    // Classmates crouch before slipping into the open space beneath their own desk.
    e.g.scale.y=tightHide?.34:(hideDist>1.05?1:.34);
    if(hideDist>(tightHide?.18:1.05)){
      const step=Math.min((tightHide?.9:1.35)*dt,hideDist-(tightHide?.18:1.05));
      const nx=e.g.position.x+hx/hideDist*step,nz=e.g.position.z+hz/hideDist*step;
      if(!blocked(nx,e.g.position.z,e.home.y,e.hideKind))e.g.position.x=nx;
      if(!blocked(e.g.position.x,nz,e.home.y,e.hideKind))e.g.position.z=nz;
      e.g.rotation.y=Math.atan2(hx,hz);
    }else{
      e.g.position.y=e.home.y;
    }
    if(dist>22&&now>=e.hideCheckAt){e.hideCheckAt=now+10000;if(Math.random()<.1){e.state='wander';e.g.scale.y=1;if(e.hideSpot){hideReservations.delete(e.hideSpot);e.hideSpot=null;}}}
    continue;
  }
  if(e.state==='freeze'){
    if(now<e.panicUntil)continue;
    e.state='flee';
  }
  if(e.state==='flee'&&dist>25)e.state='wander';
  if(e.state==='flee'&&dist>0.1){
    const nx=e.g.position.x+dx/dist*1.8*dt,nz=e.g.position.z+dz/dist*1.8*dt;
    if(!blocked(nx,e.g.position.z,e.home.y))e.g.position.x=nx;
    if(!blocked(e.g.position.x,nz,e.home.y))e.g.position.z=nz;
    e.g.rotation.y=Math.atan2(dx,dz);
  }else if(e.state==='wander'){
    // Distant classmates are off-screen, so update their idle wandering less often.
    // Nearby classmates retain full-rate movement for smooth visible animation.
    if(dist>30){
      if(e.nextWanderUpdate&&now<e.nextWanderUpdate)continue;
      e.nextWanderUpdate=now+650;
    }else{
      e.nextWanderUpdate=0;
    }
    const roamX=e.room.includes('Classroom')?.24:.7,roamZ=e.room.includes('Classroom')?.42:.7;
    const nx=e.home.x+Math.sin(now*.00025+e.phase)*roamX,nz=e.home.z+Math.cos(now*.00022+e.phase)*roamZ;
    if(!blocked(nx,nz,e.home.y)){e.g.position.x=nx;e.g.position.z=nz;}
  }
}
renderer.render(scene,camera)}requestAnimationFrame(tick);
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();resizePixelRenderer()});
