
import * as THREE from 'three';

const container = document.getElementById('game');

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x777783);
scene.fog = new THREE.Fog(0x777783, 20, 100);

const camera = new THREE.PerspectiveCamera(
  75,
  window.innerWidth / window.innerHeight,
  0.1,
  200
);
camera.position.set(0, 1.7, 8);

const renderer = new THREE.WebGLRenderer({
  antialias: false
});
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(1);
container.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xffffff, 0x555566, 2));

const light = new THREE.DirectionalLight(0xffffff, 1.5);
light.position.set(5, 10, 5);
scene.add(light);

const floor = new THREE.Mesh(
  new THREE.PlaneGeometry(100, 100),
  new THREE.MeshStandardMaterial({ color: 0x777777 })
);
floor.rotation.x = -Math.PI / 2;
scene.add(floor);

function wall(x, y, z, width, height, depth) {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(width, height, depth),
    new THREE.MeshStandardMaterial({ color: 0x999999 })
  );
  mesh.position.set(x, y, z);
  scene.add(mesh);
}

// School hallway
wall(0, 1.5, -15, 30, 3, 0.5);
wall(-15, 1.5, 0, 0.5, 3, 30);
wall(15, 1.5, 0, 0.5, 3, 30);

// Classroom walls and partitions
for (let i = 0; i < 6; i++) {
  const z = -12 + i * 5;
  wall(-9, 1.5, z, 10, 3, 0.3);
  wall(9, 1.5, z, 10, 3, 0.3);
}

// Ceiling
const ceiling = new THREE.Mesh(
  new THREE.PlaneGeometry(30, 30),
  new THREE.MeshStandardMaterial({
    color: 0xcccccc,
    side: THREE.DoubleSide
  })
);
ceiling.rotation.x = Math.PI / 2;
ceiling.position.y = 3;
scene.add(ceiling);

let playing = false;
let score = 0;
let yaw = 0;
let pitch = 0;
let moveX = 0;
let moveZ = 0;

const menu = document.getElementById('main-menu');
const hud = document.getElementById('hud');

document.getElementById('new-game').onclick = () => {
  playing = true;
  score = 0;
  camera.position.set(0, 1.7, 8);
  menu.hidden = true;
  hud.hidden = false;
  document.getElementById('score').textContent = 'SCORE: 0';
};

document.getElementById('continue-game').onclick = () => {
  if (playing) {
    menu.hidden = true;
    hud.hidden = false;
  }
};

document.getElementById('settings').onclick = () => {
  alert('Settings will be added in a later game file.');
};

let looking = false;
let lastX = 0;
let lastY = 0;

renderer.domElement.addEventListener('pointerdown', e => {
  looking = true;
  lastX = e.clientX;
  lastY = e.clientY;
});

window.addEventListener('pointerup', () => {
  looking = false;
});

window.addEventListener('pointermove', e => {
  if (!looking || !playing) return;
  const dx = e.clientX - lastX;
  const dy = e.clientY - lastY;
  yaw -= dx * 0.004;
  pitch -= dy * 0.004;
  pitch = THREE.MathUtils.clamp(pitch, -1.4, 1.4);
  lastX = e.clientX;
  lastY = e.clientY;
});

const joystick = document.getElementById('joystick');

joystick.addEventListener('pointerdown', e => {
  joystick.setPointerCapture(e.pointerId);
  moveX = 0;
  moveZ = -1;
});

joystick.addEventListener('pointermove', e => {
  if (!joystick.hasPointerCapture(e.pointerId)) return;
  const r = joystick.getBoundingClientRect();
  moveX = THREE.MathUtils.clamp(
    (e.clientX - (r.left + r.width / 2)) / 35, -1, 1
  );
  moveZ = -THREE.MathUtils.clamp(
    (e.clientY - (r.top + r.height / 2)) / 35, -1, 1
  );
});

joystick.addEventListener('pointerup', () => {
  moveX = 0;
  moveZ = 0;
});

document.getElementById('shoot').onclick = () => {
  if (playing) {
    // Weapon firing will be added with the weapon system.
  }
};

function animate() {
  requestAnimationFrame(animate);

  if (playing) {
    camera.rotation.order = 'YXZ';
    camera.rotation.y = yaw;
    camera.rotation.x = pitch;

    const speed = 0.09;
    camera.position.x +=
      (Math.cos(yaw) * moveX + Math.sin(yaw) * moveZ) * speed;
    camera.position.z +=
      (-Math.sin(yaw) * moveX + Math.cos(yaw) * moveZ) * speed;
  }

  renderer.render(scene, camera);
}

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

animate();
