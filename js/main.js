import * as THREE from 'three';
import { createRoom } from './room.js';
import { PlayerController } from './player.js';

const overlay = document.getElementById('overlay');
const hud = document.getElementById('hud');

// Sahne ve Kamera
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0e0e10);

const camera = new THREE.PerspectiveCamera(
  72,
  window.innerWidth / window.innerHeight,
  0.1,
  100
);

// Renderer
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
document.body.appendChild(renderer.domElement);

// Modülleri başlat
const room = createRoom(scene);
const player = new PlayerController(camera, room.bounds, (isLocked) => {
  overlay.classList.toggle('hidden', isLocked);
});

overlay.addEventListener('click', () => {
  player.lock();
});

// Pencere boyutu güncellemesi
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// Ana oyun döngüsü
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);

  // Sekme değişiminde fizik patlamasını önlemek için delta sınırı
  const delta = Math.min(clock.getDelta(), 0.05);

  player.update(delta);
  hud.textContent = `Durum: ${player.getStateLabel()}`;

  renderer.render(scene, camera);
}

animate();
