'use client';

import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import gsap from 'gsap';
import { buildDetailedWeapon } from './Weapon3D';

// Old-Phone Friendly Presets (Smooth 60FPS even on 2GB-3GB Android devices)
export const GRAPHICS_PRESETS = {
  low: {
    id: 'low',
    label: 'LOW',
    pixelRatio: 1,
    antialias: false,
    hdri: false,
    cameraWidth: 640,
    cameraHeight: 480,
    aiScanMs: 750,
    exposure: 1.05,
  },
  medium: {
    id: 'medium',
    label: 'MEDIUM',
    pixelRatio: 1,
    antialias: false,
    hdri: false,
    cameraWidth: 854,
    cameraHeight: 480,
    aiScanMs: 580,
    exposure: 1.12,
  },
  high: {
    id: 'high',
    label: 'HIGH',
    pixelRatio: 1.25,
    antialias: true,
    hdri: true,
    cameraWidth: 1280,
    cameraHeight: 720,
    aiScanMs: 480,
    exposure: 1.18,
  },
  ultra: {
    id: 'ultra',
    label: 'ULTRA',
    pixelRatio: 1.5,
    antialias: true,
    hdri: true,
    cameraWidth: 1280,
    cameraHeight: 720,
    aiScanMs: 420,
    exposure: 1.24,
  },
};

let sharedLoader = null;
const glbCache = new Map();

function getGltfLoader() {
  if (!sharedLoader) {
    const loader = new GLTFLoader();
    const draco = new DRACOLoader();
    draco.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.7/');
    loader.setDRACOLoader(draco);
    sharedLoader = loader;
  }
  return sharedLoader;
}

function loadCachedGlb(url, onSuccess, onError) {
  if (glbCache.has(url)) {
    const cached = glbCache.get(url);
    if (cached === 'MISSING') onError?.();
    else onSuccess(cached.clone(true));
    return;
  }
  getGltfLoader().load(
    url,
    (gltf) => {
      glbCache.set(url, gltf.scene);
      onSuccess(gltf.scene.clone(true));
    },
    undefined,
    () => {
      glbCache.set(url, 'MISSING');
      onError?.();
    }
  );
}

function normalizeWeaponModel(rawScene, gun, mode = 'fps') {
  const wrapper = new THREE.Group();
  const inner = new THREE.Group();
  inner.add(rawScene);

  const initBox = new THREE.Box3().setFromObject(inner);
  const initSize = new THREE.Vector3();
  initBox.getSize(initSize);

  if (mode === 'fps') {
    if (initSize.x > initSize.z) {
      inner.rotation.y = -Math.PI / 2;
    }
  } else {
    if (initSize.z > initSize.x) inner.rotation.y = Math.PI / 2;
    else inner.rotation.y = Math.PI;
  }

  inner.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(inner);
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  box.getSize(size);
  box.getCenter(center);

  const maxDim = Math.max(size.x, size.y, size.z) || 1;
  const targetSize =
    mode === 'vault'
      ? 2.25
      : gun.catKey === 'sniper'
      ? 1.25
      : gun.catKey === 'pistol'
      ? 0.44
      : gun.catKey === 'smg'
      ? 0.68
      : 0.96;

  const scale = targetSize / maxDim;
  inner.scale.setScalar(scale);
  inner.position.set(-center.x * scale, -center.y * scale, -center.z * scale);

  inner.traverse((child) => {
    if (child.isMesh && child.material) {
      const mats = Array.isArray(child.material) ? child.material : [child.material];
      mats.forEach((m) => {
        if (m.isMeshStandardMaterial || m.isMeshPhysicalMaterial) {
          m.envMapIntensity = 1.2;
          m.needsUpdate = true;
        }
      });
    }
  });

  wrapper.add(inner);
  return wrapper;
}

// Realistic 3D Multi-Layered Muzzle Fire Flame (Aag!) — Zero Per-Shot Allocation
function buildMuzzleFlameGroup(isHeavy) {
  const group = new THREE.Group();
  const mult = isHeavy ? 1.45 : 1.0;

  // Bright white-yellow hot inner flame cone
  const innerMat = new THREE.MeshBasicMaterial({
    color: 0xfff3b0,
    transparent: true,
    opacity: 0.95,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const innerCone = new THREE.Mesh(
    new THREE.ConeGeometry(0.045 * mult, 0.24 * mult, 7).rotateX(-Math.PI / 2),
    innerMat
  );
  innerCone.position.z = -0.11 * mult;
  group.add(innerCone);

  // Fiery orange outer flame jet
  const outerMat = new THREE.MeshBasicMaterial({
    color: 0xff5a00,
    transparent: true,
    opacity: 0.85,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const outerCone = new THREE.Mesh(
    new THREE.ConeGeometry(0.085 * mult, 0.34 * mult, 8).rotateX(-Math.PI / 2),
    outerMat
  );
  outerCone.position.z = -0.16 * mult;
  group.add(outerCone);

  // Cross-star flame burst flares
  const flareMat = new THREE.MeshBasicMaterial({
    color: 0xff9e00,
    transparent: true,
    opacity: 0.9,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const flareGeo = new THREE.PlaneGeometry(0.26 * mult, 0.065 * mult);
  for (let i = 0; i < 3; i++) {
    const f = new THREE.Mesh(flareGeo, flareMat);
    f.rotation.z = (i * Math.PI) / 3;
    f.position.z = -0.04;
    group.add(f);
  }

  group.visible = false;
  return group;
}

// =========================================================================
// 1. ZERO-LAG FIRST-PERSON AR WEAPON ENGINE (BattleArena)
// =========================================================================
export function createWeaponGraphicsEngine({
  container,
  gun,
  skin,
  quality = 'low',
  yawOffset = 0,
  onModelStatus,
}) {
  const preset = GRAPHICS_PRESETS[quality] || GRAPHICS_PRESETS.low;
  container.innerHTML = '';

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(
    68,
    window.innerWidth / window.innerHeight,
    0.04,
    45
  );
  scene.add(camera);

  const renderer = new THREE.WebGLRenderer({
    alpha: true,
    antialias: preset.antialias,
    powerPreference: 'high-performance',
  });
  renderer.setClearColor(0x000000, 0);
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, preset.pixelRatio));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = preset.exposure;
  container.appendChild(renderer.domElement);

  let pmremGenerator = null;
  let envTarget = null;
  if (preset.hdri) {
    pmremGenerator = new THREE.PMREMGenerator(renderer);
    envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
  }

  scene.add(new THREE.HemisphereLight(0xffffff, 0x1e293b, preset.hdri ? 0.95 : 1.5));
  const sunLight = new THREE.DirectionalLight(0xfff5e4, 2.0);
  sunLight.position.set(2.5, 4, 3);
  scene.add(sunLight);

  // Dynamic orange firelight that flashes on the gun metal during shots!
  const muzzleLight = new THREE.PointLight(0xff6b00, 0, 3.5);
  muzzleLight.position.set(0, 0.06, -0.78);

  const weaponRig = new THREE.Group();
  const hipPos = new THREE.Vector3(0.24, -0.24, -0.58);
  const adsPos = new THREE.Vector3(0, -0.145, -0.34);
  const reloadPos = new THREE.Vector3(0.18, -0.16, -0.45);
  weaponRig.position.copy(hipPos);
  weaponRig.add(muzzleLight);
  camera.add(weaponRig);

  const modelPivot = new THREE.Group();
  modelPivot.rotation.y = yawOffset;
  weaponRig.add(modelPivot);

  const isSniper = gun.catKey === 'sniper';
  const isHeavy = gun.catKey === 'shotgun' || isSniper;

  // Real 3D Muzzle Fire Flame (Aag)
  const muzzleFlame = buildMuzzleFlameGroup(isHeavy);
  muzzleFlame.position.set(0, 0.03, -0.7);
  weaponRig.add(muzzleFlame);

  const laserBeam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.0022, 0.0022, 9, 5).rotateX(Math.PI / 2),
    new THREE.MeshBasicMaterial({ color: 0x22ff33, transparent: true, opacity: 0.5 })
  );
  laserBeam.position.set(-0.04, 0.02, -4.8);
  weaponRig.add(laserBeam);

  // Pre-allocated Fixed Smoke Pool (4 meshes — ZERO garbage collection lag!)
  const smokeGeo = new THREE.SphereGeometry(0.05, 5, 5);
  const smokePool = Array.from({ length: 4 }, () => {
    const mat = new THREE.MeshBasicMaterial({ color: 0x262626, transparent: true, opacity: 0 });
    const mesh = new THREE.Mesh(smokeGeo, mat);
    mesh.visible = false;
    scene.add(mesh);
    return {
      mesh,
      vel: new THREE.Vector3(),
      life: 0,
    };
  });
  let smokeIdx = 0;
  const worldMuzzlePos = new THREE.Vector3();

  let activeMesh = null;
  let disposed = false;

  const setMesh = (meshGroup, muzzlePos) => {
    if (activeMesh) modelPivot.remove(activeMesh);
    activeMesh = meshGroup;
    modelPivot.add(activeMesh);
    if (muzzlePos) {
      muzzleFlame.position.copy(muzzlePos);
      muzzleLight.position.copy(muzzlePos);
    }
  };

  loadCachedGlb(
    `/models/${gun.id}.glb`,
    (clonedScene) => {
      if (disposed) return;
      setMesh(normalizeWeaponModel(clonedScene, gun, 'fps'), new THREE.Vector3(0, 0.03, -0.68));
      onModelStatus?.('3D');
    },
    () => {
      if (disposed) return;
      const fb = buildDetailedWeapon(gun, skin, true);
      fb.laserBeam.visible = false;
      fb.laserDot.visible = false;
      fb.muzzleFlash.visible = false;
      setMesh(fb.root, fb.muzzleLocalPos);
      onModelStatus?.('PBR');
    }
  );

  const animState = {
    adsWeight: 0,
    reloadWeight: 0,
    recoilZ: 0,
    recoilRotX: 0,
    isAiming: false,
    isReloading: false,
  };

  let flameTimer = 0;

  const triggerFire = () => {
    const kick = isHeavy ? 0.12 : 0.055;
    gsap.killTweensOf(animState, 'recoilZ,recoilRotX');
    animState.recoilZ = kick;
    animState.recoilRotX = kick * 1.25;
    gsap.to(animState, {
      recoilZ: 0,
      recoilRotX: 0,
      duration: isHeavy ? 0.2 : 0.095,
      ease: 'power2.out',
    });

    // Trigger bright randomized 3D flame burst
    muzzleFlame.visible = true;
    muzzleFlame.rotation.z = Math.random() * Math.PI * 2;
    const fScale = 0.85 + Math.random() * 0.45;
    muzzleFlame.scale.set(fScale, fScale, 0.9 + Math.random() * 0.5);
    muzzleLight.intensity = 5.5;
    flameTimer = 0.065;

    // Recycle 1 smoke puff from pool (0 allocations!)
    const slot = smokePool[smokeIdx];
    smokeIdx = (smokeIdx + 1) % smokePool.length;
    worldMuzzlePos.copy(muzzleFlame.position).applyMatrix4(weaponRig.matrixWorld);
    slot.mesh.position.copy(worldMuzzlePos);
    slot.mesh.scale.setScalar(1);
    slot.mesh.material.opacity = 0.38;
    slot.mesh.visible = true;
    slot.vel.set((Math.random() - 0.5) * 0.014, 0.014, -0.055);
    slot.life = 1;
  };

  const setAiming = (aim) => {
    animState.isAiming = aim;
    gsap.to(animState, {
      adsWeight: aim ? 1 : 0,
      duration: 0.15,
      ease: 'power2.out',
      overwrite: 'auto',
    });
  };

  const setReloading = (rel) => {
    animState.isReloading = rel;
    gsap.to(animState, {
      reloadWeight: rel ? 1 : 0,
      duration: 0.2,
      ease: 'power2.inOut',
      overwrite: 'auto',
    });
  };

  const setYawOffset = (rad) => {
    modelPivot.rotation.y = rad;
  };

  const onResize = () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  };
  window.addEventListener('resize', onResize);

  const clock = new THREE.Clock();
  const tempPos = new THREE.Vector3();
  let animId = null;

  const animate = () => {
    animId = requestAnimationFrame(animate);
    const delta = Math.min(clock.getDelta(), 0.05);
    const elapsed = clock.getElapsedTime();

    if (flameTimer > 0) {
      flameTimer -= delta;
      if (flameTimer <= 0) {
        muzzleFlame.visible = false;
        muzzleLight.intensity = 0;
      }
    }

    tempPos.copy(hipPos).lerp(adsPos, animState.adsWeight);
    tempPos.lerp(reloadPos, animState.reloadWeight);

    const sway = animState.isAiming ? 0.001 : 0.004;
    tempPos.y += Math.sin(elapsed * 2.0) * sway;
    tempPos.z += animState.recoilZ;

    weaponRig.position.copy(tempPos);
    weaponRig.rotation.x = animState.reloadWeight * 0.58 + animState.recoilRotX;
    weaponRig.rotation.z = animState.reloadWeight * -0.3;

    laserBeam.visible = !animState.isAiming && !animState.isReloading;
    weaponRig.visible = !(isSniper && animState.isAiming);

    for (let i = 0; i < smokePool.length; i++) {
      const s = smokePool[i];
      if (s.life > 0) {
        s.mesh.position.add(s.vel);
        s.mesh.scale.multiplyScalar(1.06);
        s.mesh.material.opacity *= 0.87;
        s.life -= 0.075;
        if (s.life <= 0) s.mesh.visible = false;
      }
    }

    renderer.render(scene, camera);
  };

  animate();

  const dispose = () => {
    disposed = true;
    cancelAnimationFrame(animId);
    gsap.killTweensOf(animState);
    window.removeEventListener('resize', onResize);
    smokePool.forEach((s) => {
      scene.remove(s.mesh);
      s.mesh.material.dispose();
    });
    smokeGeo.dispose();
    envTarget?.dispose();
    pmremGenerator?.dispose();
    renderer.dispose();
  };

  return { preset, triggerFire, setAiming, setReloading, setYawOffset, dispose };
}

// =========================================================================
// 2. GUN SELECTION 3D .GLB VIEWER (Vault)
// =========================================================================
export function createVaultViewerEngine({
  container,
  gun,
  skin,
  quality = 'low',
  onModelStatus,
}) {
  container.innerHTML = '';
  const w = container.clientWidth || 640;
  const h = container.clientHeight || 360;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, w / h, 0.1, 30);
  camera.position.set(0, 0.05, 3.15);

  const renderer = new THREE.WebGLRenderer({
    alpha: true,
    antialias: true,
    powerPreference: 'high-performance',
  });
  renderer.setClearColor(0x000000, 0);
  renderer.setSize(w, h);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.35));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.22;
  container.appendChild(renderer.domElement);

  let pmrem = null;
  let envTarget = null;
  if (quality !== 'low') {
    pmrem = new THREE.PMREMGenerator(renderer);
    envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
  }

  scene.add(new THREE.HemisphereLight(0xffffff, 0x27272a, 1.2));
  const keyLight = new THREE.DirectionalLight(0xfff7ed, 2.2);
  keyLight.position.set(3, 4, 4);
  scene.add(keyLight);

  const pivot = new THREE.Group();
  pivot.rotation.set(0.05, -0.18, 0.08);
  scene.add(pivot);

  let disposed = false;

  const attachMesh = (mesh) => {
    pivot.clear();
    pivot.add(mesh);
    gsap.fromTo(
      pivot.scale,
      { x: 0.9, y: 0.9, z: 0.9 },
      { x: 1, y: 1, z: 1, duration: 0.3, ease: 'power2.out' }
    );
  };

  loadCachedGlb(
    `/models/${gun.id}.glb`,
    (cloned) => {
      if (disposed) return;
      attachMesh(normalizeWeaponModel(cloned, gun, 'vault'));
      onModelStatus?.('3D GLB');
    },
    () => {
      if (disposed) return;
      const fb = buildDetailedWeapon(gun, skin, false);
      fb.laserBeam.visible = false;
      fb.laserDot.visible = false;
      fb.muzzleFlash.visible = false;
      fb.root.rotation.y = Math.PI / 2;
      fb.root.scale.setScalar(1.35);
      attachMesh(fb.root);
      onModelStatus?.('3D PBR');
    }
  );

  let dragging = false;
  let prevX = 0;
  let prevY = 0;

  const onDown = (e) => {
    dragging = true;
    prevX = e.clientX;
    prevY = e.clientY;
  };
  const onMove = (e) => {
    if (!dragging) return;
    pivot.rotation.y += (e.clientX - prevX) * 0.011;
    pivot.rotation.x = Math.max(-0.65, Math.min(0.65, pivot.rotation.x + (e.clientY - prevY) * 0.008));
    prevX = e.clientX;
    prevY = e.clientY;
  };
  const onUp = () => {
    dragging = false;
  };

  container.addEventListener('pointerdown', onDown);
  window.addEventListener('pointermove', onMove);
  window.addEventListener('pointerup', onUp);

  const onResize = () => {
    if (!container) return;
    const nw = container.clientWidth || 640;
    const nh = container.clientHeight || 360;
    camera.aspect = nw / nh;
    camera.updateProjectionMatrix();
    renderer.setSize(nw, nh);
  };
  window.addEventListener('resize', onResize);

  const clock = new THREE.Clock();
  let animId = null;

  const animate = () => {
    animId = requestAnimationFrame(animate);
    const t = clock.getElapsedTime();
    if (!dragging) pivot.position.y = Math.sin(t * 1.5) * 0.03;
    renderer.render(scene, camera);
  };
  animate();

  const dispose = () => {
    disposed = true;
    cancelAnimationFrame(animId);
    container.removeEventListener('pointerdown', onDown);
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerup', onUp);
    window.removeEventListener('resize', onResize);
    envTarget?.dispose();
    pmrem?.dispose();
    renderer.dispose();
  };

  return { dispose };
}
