import * as THREE from 'three';

export class PlayerController {
  constructor(camera, bounds, onLockChange) {
    this.camera = camera;
    this.bounds = bounds;
    this.onLockChange = onLockChange;

    // Fizik ve hareket parametreleri
    this.standHeight = 1.7;
    this.crouchHeight = 0.95;
    this.walkSpeed = 4.5;
    this.sprintSpeed = 7.8;
    this.crouchSpeed = 2.2;
    this.jumpForce = 5.6;
    this.gravity = 15.5;
    this.playerRadius = 0.45;
    this.mouseSensitivity = 0.002;

    // Başlangıç konumu: Kapının tam karşısı (+Z yönünde geride, -Z'ye bakar)
    this.position = new THREE.Vector3(0, 0, 3.2); // feetY = 0
    this.velocityY = 0;
    this.currentEyeHeight = this.standHeight;

    // Bakış açıları (yaw = 0 -> -Z eksenine yani kapıya bakar)
    this.yaw = 0;
    this.pitch = 0;
    this.camera.rotation.order = 'YXZ';

    // Durum bayrakları
    this.isLocked = false;
    this.isGrounded = true;
    this.isCrouching = false;

    this.keys = {
      forward: false,
      backward: false,
      left: false,
      right: false,
      sprint: false
    };

    this.syncCamera();
    this.bindEvents();
  }

  lock() {
    document.body.requestPointerLock();
  }

  bindEvents() {
    document.addEventListener('pointerlockchange', () => {
      this.isLocked = document.pointerLockElement === document.body;
      if (!this.isLocked) {
        this.resetMovementKeys();
      }
      if (this.onLockChange) {
        this.onLockChange(this.isLocked);
      }
    });

    document.addEventListener('mousemove', (e) => {
      if (!this.isLocked) return;

      this.yaw -= e.movementX * this.mouseSensitivity;
      this.pitch -= e.movementY * this.mouseSensitivity;

      const maxPitch = Math.PI / 2 - 0.05;
      this.pitch = Math.max(-maxPitch, Math.min(maxPitch, this.pitch));
    });

    document.addEventListener('keydown', (e) => {
      if (!this.isLocked) return;

      switch (e.code) {
        case 'KeyW': this.keys.forward = true; break;
        case 'KeyS': this.keys.backward = true; break;
        case 'KeyA': this.keys.left = true; break;
        case 'KeyD': this.keys.right = true; break;
        case 'ShiftLeft':
        case 'ShiftRight':
          this.keys.sprint = true;
          break;
        case 'KeyC':
          if (!e.repeat) {
            this.isCrouching = !this.isCrouching;
          }
          break;
        case 'Space':
          e.preventDefault();
          if (this.isGrounded) {
            if (this.isCrouching) {
              this.isCrouching = false;
            }
            this.velocityY = this.jumpForce;
            this.isGrounded = false;
          }
          break;
      }
    });

    document.addEventListener('keyup', (e) => {
      switch (e.code) {
        case 'KeyW': this.keys.forward = false; break;
        case 'KeyS': this.keys.backward = false; break;
        case 'KeyA': this.keys.left = false; break;
        case 'KeyD': this.keys.right = false; break;
        case 'ShiftLeft':
        case 'ShiftRight':
          this.keys.sprint = false;
          break;
      }
    });
  }

  resetMovementKeys() {
    this.keys.forward = false;
    this.keys.backward = false;
    this.keys.left = false;
    this.keys.right = false;
    this.keys.sprint = false;
  }

  update(delta) {
    // 1. Yatay hareket yönü (XZ düzlemi)
    const forwardInput = Number(this.keys.forward) - Number(this.keys.backward);
    const rightInput = Number(this.keys.right) - Number(this.keys.left);

    const isMoving = forwardInput !== 0 || rightInput !== 0;

    if (this.isLocked && isMoving) {
      const forwardX = -Math.sin(this.yaw);
      const forwardZ = -Math.cos(this.yaw);
      const rightX = Math.cos(this.yaw);
      const rightZ = -Math.sin(this.yaw);

      let moveX = forwardX * forwardInput + rightX * rightInput;
      let moveZ = forwardZ * forwardInput + rightZ * rightInput;

      // Çapraz hareketlerde hız artışını engelle
      const length = Math.hypot(moveX, moveZ);
      if (length > 0) {
        moveX /= length;
        moveZ /= length;
      }

      // Aktif hız seçimi (Eğilmişken koşma devre dışı)
      let currentSpeed = this.walkSpeed;
      if (this.isCrouching) {
        currentSpeed = this.crouchSpeed;
      } else if (this.keys.sprint && forwardInput > 0) {
        currentSpeed = this.sprintSpeed;
      }

      this.position.x += moveX * currentSpeed * delta;
      this.position.z += moveZ * currentSpeed * delta;
    }

    // 2. Oda duvar çarpışmaları
    this.position.x = Math.max(
      this.bounds.minX + this.playerRadius,
      Math.min(this.bounds.maxX - this.playerRadius, this.position.x)
    );
    this.position.z = Math.max(
      this.bounds.minZ + this.playerRadius,
      Math.min(this.bounds.maxZ - this.playerRadius, this.position.z)
    );

    // 3. Zıplama ve yerçekimi
    if (!this.isGrounded) {
      this.velocityY -= this.gravity * delta;
      this.position.y += this.velocityY * delta;

      if (this.position.y <= 0) {
        this.position.y = 0;
        this.velocityY = 0;
        this.isGrounded = true;
      }
    }

    // 4. Yumuşak eğilme / kalkma kamera geçişi
    const targetEyeHeight = this.isCrouching ? this.crouchHeight : this.standHeight;
    const lerpFactor = Math.min(1, delta * 12);
    this.currentEyeHeight += (targetEyeHeight - this.currentEyeHeight) * lerpFactor;

    this.syncCamera();
  }

  syncCamera() {
    this.camera.position.set(
      this.position.x,
      this.position.y + this.currentEyeHeight,
      this.position.z
    );
    this.camera.rotation.y = this.yaw;
    this.camera.rotation.x = this.pitch;
  }

  getStateLabel() {
    if (!this.isGrounded) return 'Havada';
    if (this.isCrouching) return 'Eğilmiş';
    if (this.keys.sprint && this.keys.forward) return 'Koşuyor';
    return 'Ayakta';
  }
}
5. js/main.js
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
