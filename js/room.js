import * as THREE from 'three';

export function createRoom(scene) {
  const width = 12;
  const depth = 12;
  const height = 4.5;
  const wallThickness = 0.25;

  const roomGroup = new THREE.Group();

  // Materyaller
  const floorMaterial = new THREE.MeshStandardMaterial({
    color: 0x3b3d42,
    roughness: 0.88,
    metalness: 0.05
  });

  const wallMaterial = new THREE.MeshStandardMaterial({
    color: 0x6f7278,
    roughness: 0.92,
    metalness: 0.02
  });

  const ceilingMaterial = new THREE.MeshStandardMaterial({
    color: 0x52555c,
    roughness: 0.95,
    metalness: 0.0
  });

  // Zemin (Y = 0)
  const floor = new THREE.Mesh(
    new THREE.BoxGeometry(width, wallThickness, depth),
    floorMaterial
  );
  floor.position.set(0, -wallThickness / 2, 0);
  floor.receiveShadow = true;
  roomGroup.add(floor);

  // Tavan
  const ceiling = new THREE.Mesh(
    new THREE.BoxGeometry(width, wallThickness, depth),
    ceilingMaterial
  );
  ceiling.position.set(0, height + wallThickness / 2, 0);
  roomGroup.add(ceiling);

  // Duvarlar (Kuzey: -Z [kapının olduğu duvar], Güney: +Z, Batı: -X, Doğu: +X)
  const northWall = new THREE.Mesh(
    new THREE.BoxGeometry(width, height, wallThickness),
    wallMaterial
  );
  northWall.position.set(0, height / 2, -depth / 2 - wallThickness / 2);
  northWall.receiveShadow = true;
  roomGroup.add(northWall);

  const southWall = new THREE.Mesh(
    new THREE.BoxGeometry(width, height, wallThickness),
    wallMaterial
  );
  southWall.position.set(0, height / 2, depth / 2 + wallThickness / 2);
  southWall.receiveShadow = true;
  roomGroup.add(southWall);

  const westWall = new THREE.Mesh(
    new THREE.BoxGeometry(wallThickness, height, depth),
    wallMaterial
  );
  westWall.position.set(-width / 2 - wallThickness / 2, height / 2, 0);
  westWall.receiveShadow = true;
  roomGroup.add(westWall);

  const eastWall = new THREE.Mesh(
    new THREE.BoxGeometry(wallThickness, height, depth),
    wallMaterial
  );
  eastWall.position.set(width / 2 + wallThickness / 2, height / 2, 0);
  eastWall.receiveShadow = true;
  roomGroup.add(eastWall);

  // Kapı (Oyuncunun tam karşısında, X = 0, Z = -depth / 2)
  const doorGroup = createDoor();
  doorGroup.position.set(0, 0, -depth / 2);
  roomGroup.add(doorGroup);

  // Işıklandırma
  const ambientLight = new THREE.HemisphereLight(0xdce6f2, 0x2c2e33, 0.75);
  scene.add(ambientLight);

  const ceilingLight = new THREE.PointLight(0xfff4e0, 28, 22, 2);
  ceilingLight.position.set(0, height - 0.35, 0);
  ceilingLight.castShadow = true;
  ceilingLight.shadow.mapSize.width = 1024;
  ceilingLight.shadow.mapSize.height = 1024;
  ceilingLight.shadow.bias = -0.001;
  scene.add(ceilingLight);

  // Tavan armatürü (görsel referans)
  const lampMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.8, 0.08, 0.8),
    new THREE.MeshBasicMaterial({ color: 0xfff7e6 })
  );
  lampMesh.position.set(0, height - 0.04, 0);
  roomGroup.add(lampMesh);

  scene.add(roomGroup);

  return {
    roomGroup,
    doorGroup,
    bounds: {
      minX: -width / 2,
      maxX: width / 2,
      minZ: -depth / 2,
      maxZ: depth / 2
    }
  };
}

function createDoor() {
  const doorGroup = new THREE.Group();

  const doorWidth = 1.25;
  const doorHeight = 2.35;
  const frameSize = 0.1;

  const frameMat = new THREE.MeshStandardMaterial({
    color: 0x222024,
    roughness: 0.7,
    metalness: 0.1
  });

  const panelMat = new THREE.MeshStandardMaterial({
    color: 0x4a3525,
    roughness: 0.75,
    metalness: 0.05
  });

  const handleMat = new THREE.MeshStandardMaterial({
    color: 0xc9b07a,
    roughness: 0.3,
    metalness: 0.85
  });

  // Sol, sağ ve üst kapı kasası
  const leftFrame = new THREE.Mesh(
    new THREE.BoxGeometry(frameSize, doorHeight + frameSize, 0.14),
    frameMat
  );
  leftFrame.position.set(-doorWidth / 2 - frameSize / 2, (doorHeight + frameSize) / 2, 0.04);
  leftFrame.castShadow = true;
  doorGroup.add(leftFrame);

  const rightFrame = new THREE.Mesh(
    new THREE.BoxGeometry(frameSize, doorHeight + frameSize, 0.14),
    frameMat
  );
  rightFrame.position.set(doorWidth / 2 + frameSize / 2, (doorHeight + frameSize) / 2, 0.04);
  rightFrame.castShadow = true;
  doorGroup.add(rightFrame);

  const topFrame = new THREE.Mesh(
    new THREE.BoxGeometry(doorWidth + frameSize * 2, frameSize, 0.14),
    frameMat
  );
  topFrame.position.set(0, doorHeight + frameSize / 2, 0.04);
  topFrame.castShadow = true;
  doorGroup.add(topFrame);

  // Kapı kanadı
  const doorPanel = new THREE.Mesh(
    new THREE.BoxGeometry(doorWidth, doorHeight, 0.07),
    panelMat
  );
  doorPanel.position.set(0, doorHeight / 2, 0.035);
  doorPanel.castShadow = true;
  doorPanel.receiveShadow = true;
  doorGroup.add(doorPanel);

  // Kapı kolu
  const handleBase = new THREE.Mesh(
    new THREE.BoxGeometry(0.05, 0.16, 0.03),
    handleMat
  );
  handleBase.position.set(doorWidth / 2 - 0.16, 1.02, 0.08);
  doorGroup.add(handleBase);

  const handleLever = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 0.025, 0.03),
    handleMat
  );
  handleLever.position.set(doorWidth / 2 - 0.21, 1.02, 0.11);
  doorGroup.add(handleLever);

  return doorGroup;
}
