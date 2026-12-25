'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';

function createWeaponTexture(baseHex) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = `#${baseHex.toString(16).padStart(6, '0')}`;
  ctx.fillRect(0, 0, 256, 256);

  const isDesert = baseHex === 0xb89f78 || baseHex === 0xc8b28e;
  const palette = isDesert
    ? ['#5c4932', '#dfd0b4', '#3b3328', '#8c7355']
    : ['#181c22', '#2d343e', '#0e1116', '#3f4854'];

  for (let i = 0; i < 45; i++) {
    ctx.fillStyle = palette[i % palette.length];
    ctx.globalAlpha = isDesert ? 0.55 : 0.25;
    ctx.beginPath();
    ctx.ellipse(
      Math.random() * 256,
      Math.random() * 256,
      14 + Math.random() * 40,
      8 + Math.random() * 24,
      Math.random() * Math.PI,
      0,
      Math.PI * 2
    );
    ctx.fill();
  }

  ctx.globalAlpha = 0.14;
  ctx.strokeStyle = '#ffffff';
  for (let y = 0; y < 256; y += 5) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(256, y);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

export function buildDetailedWeapon(gun, skinObj = null, includeArm = true) {
  const root = new THREE.Group();
  const baseColor = skinObj ? skinObj.threeHex : gun.color;
  const accentColor = skinObj ? skinObj.accent : gun.accent;

  const skinTex = createWeaponTexture(baseColor);
  const bodyMat = new THREE.MeshStandardMaterial({
    map: skinTex,
    roughness: 0.36,
    metalness: 0.45,
  });
  const gunMetal = new THREE.MeshStandardMaterial({
    color: 0x16191f,
    roughness: 0.28,
    metalness: 0.9,
  });
  const matteGrip = new THREE.MeshStandardMaterial({
    color: 0x0e1014,
    roughness: 0.72,
    metalness: 0.2,
  });
  const accentGlow = new THREE.MeshBasicMaterial({ color: accentColor });

  const isSniper = gun.catKey === 'sniper';
  const isShotgun = gun.catKey === 'shotgun';
  const isPistol = gun.catKey === 'pistol';
  const isSmg = gun.catKey === 'smg';

  const bodyLen = isSniper ? 0.88 : isPistol ? 0.42 : isSmg ? 0.5 : 0.64;
  const barrelLen = isSniper ? 0.96 : isShotgun ? 0.62 : isPistol ? 0.18 : 0.46;

  const upper = new THREE.Mesh(new THREE.BoxGeometry(0.102, 0.085, bodyLen), bodyMat);
  upper.position.set(0, 0.028, 0);
  root.add(upper);

  const lower = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.072, bodyLen * 0.78), bodyMat);
  lower.position.set(0, -0.042, 0.03);
  root.add(lower);

  for (let i = 0; i < 11; i++) {
    const t = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.013, 0.022), gunMetal);
    t.position.set(0, 0.076, bodyLen * 0.34 - i * 0.055);
    root.add(t);
  }

  const railL = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.014, bodyLen * 0.72), accentGlow);
  railL.position.set(-0.054, 0.032, -0.04);
  const railR = railL.clone();
  railR.position.x = 0.054;
  root.add(railL, railR);

  if (!isPistol) {
    const handguard = new THREE.Mesh(new THREE.BoxGeometry(0.086, 0.08, 0.42), bodyMat);
    handguard.position.set(0, 0.022, -(bodyLen / 2 + 0.18));
    root.add(handguard);

    for (let v = 0; v < 5; v++) {
      const hole = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.016, 0.036), gunMetal);
      hole.position.set(0, 0.022, -(bodyLen / 2 + 0.04 + v * 0.072));
      root.add(hole);
    }

    const stock = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.14, 0.36), matteGrip);
    stock.position.set(0, -0.015, bodyLen / 2 + 0.18);
    root.add(stock);
  }

  const barrelZ = -(bodyLen / 2 + (isPistol ? 0.06 : 0.3) + barrelLen / 2);
  const barrel = new THREE.Mesh(
    new THREE.CylinderGeometry(
      isShotgun ? 0.026 : 0.016,
      isShotgun ? 0.028 : 0.019,
      barrelLen,
      14
    ).rotateX(Math.PI / 2),
    gunMetal
  );
  barrel.position.set(0, 0.03, barrelZ);
  root.add(barrel);

  const muzzleZ = barrelZ - barrelLen / 2 - 0.07;
  const suppressor = new THREE.Mesh(
    new THREE.CylinderGeometry(
      0.026,
      0.026,
      isSniper || gun.style === 'drum_ar' ? 0.22 : 0.1,
      14
    ).rotateX(Math.PI / 2),
    matteGrip
  );
  suppressor.position.set(0, 0.03, muzzleZ);
  root.add(suppressor);

  if (isSniper) {
    const legL = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.28, 8), gunMetal);
    legL.position.set(-0.08, -0.15, -(bodyLen / 2 + 0.28));
    legL.rotation.z = -0.35;
    const legR = legL.clone();
    legR.position.x = 0.08;
    legR.rotation.z = 0.35;
    root.add(legL, legR);
  }

  if (gun.style === 'drum_ar') {
    const drum = new THREE.Mesh(
      new THREE.CylinderGeometry(0.095, 0.095, 0.075, 18).rotateX(Math.PI / 2),
      matteGrip
    );
    drum.position.set(0, -0.145, -0.11);
    root.add(drum);
  } else if (!isPistol) {
    const mag = new THREE.Mesh(
      new THREE.BoxGeometry(0.05, isSniper ? 0.15 : 0.25, isSmg ? 0.062 : 0.1),
      matteGrip
    );
    mag.position.set(0, -0.17, -0.13);
    mag.rotation.x = 0.25;
    root.add(mag);
  }

  const grip = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.19, 0.078), matteGrip);
  grip.position.set(0, -0.14, isPistol ? 0.09 : 0.16);
  grip.rotation.x = -0.32;
  root.add(grip);

  const sight = new THREE.Group();
  sight.position.set(0, 0.148, 0.02);

  if (isSniper || gun.style === 'ak_scope') {
    const tube = new THREE.Mesh(
      new THREE.CylinderGeometry(0.032, 0.036, 0.28, 16).rotateX(Math.PI / 2),
      gunMetal
    );
    sight.add(tube);
  }
  const fw = 0.125;
  const fh = 0.102;
  const ft = 0.015;
  const topF = new THREE.Mesh(new THREE.BoxGeometry(fw, ft, 0.1), bodyMat);
  topF.position.set(0, fh / 2, 0);
  const botF = new THREE.Mesh(new THREE.BoxGeometry(fw, ft, 0.1), bodyMat);
  botF.position.set(0, -fh / 2, 0);
  const leftF = new THREE.Mesh(new THREE.BoxGeometry(ft, fh, 0.1), bodyMat);
  leftF.position.set(-fw / 2 + ft / 2, 0, 0);
  const rightF = new THREE.Mesh(new THREE.BoxGeometry(ft, fh, 0.1), bodyMat);
  rightF.position.set(fw / 2 - ft / 2, 0, 0);
  const redDot = new THREE.Mesh(
    new THREE.SphereGeometry(0.0036, 10, 10),
    new THREE.MeshBasicMaterial({ color: 0xff1e1e })
  );
  const redRing = new THREE.Mesh(
    new THREE.RingGeometry(0.011, 0.0138, 20),
    new THREE.MeshBasicMaterial({ color: 0xff1e1e, transparent: true, opacity: 0.85 })
  );
  if (!isSniper) sight.add(topF, botF, leftF, rightF, redDot, redRing);
  root.add(sight);

  const laserBeam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.0028, 0.0028, 11, 6).rotateX(Math.PI / 2),
    new THREE.MeshBasicMaterial({ color: 0x22ff33, transparent: true, opacity: 0.65 })
  );
  laserBeam.position.set(-0.06, 0.028, -(bodyLen / 2 + 5.7));
  laserBeam.visible = includeArm;
  root.add(laserBeam);

  const laserDot = new THREE.Mesh(
    new THREE.SphereGeometry(0.024, 8, 8),
    new THREE.MeshBasicMaterial({ color: 0x4ade80 })
  );
  laserDot.position.set(-0.06, 0.028, -(bodyLen / 2 + 2.4));
  laserDot.visible = includeArm;
  root.add(laserDot);

  if (includeArm && !isPistol) {
    const glove = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.085, 0.13), matteGrip);
    glove.position.set(-0.025, -0.055, -(bodyLen / 2 + 0.16));
    const forearm = new THREE.Mesh(
      new THREE.CylinderGeometry(0.052, 0.064, 0.48, 12).rotateX(Math.PI / 2.4),
      new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.35, metalness: 0.85 })
    );
    forearm.position.set(-0.14, -0.22, -(bodyLen / 2 - 0.06));
    forearm.rotation.z = -0.35;
    forearm.rotation.y = 0.28;
    root.add(glove, forearm);
  }

  const muzzleFlash = new THREE.Mesh(
    new THREE.SphereGeometry(isShotgun ? 0.15 : 0.09, 8, 8),
    new THREE.MeshBasicMaterial({ color: 0xffd166, transparent: true, opacity: 0.92 })
  );
  muzzleFlash.position.set(0, 0.03, muzzleZ - 0.12);
  muzzleFlash.visible = false;
  root.add(muzzleFlash);

  return {
    root,
    laserBeam,
    laserDot,
    muzzleFlash,
    muzzleLocalPos: new THREE.Vector3(0, 0.03, muzzleZ - 0.14),
  };
}

export function WeaponPreview3D({ gun, skin, quality = 'balanced' }) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.innerHTML = '';

    const w = el.clientWidth || 360;
    const h = el.clientHeight || 220;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, w / h, 0.1, 30);
    camera.position.set(0, 0.12, 2.25);

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: quality !== 'smooth' });
    renderer.setSize(w, h);
    renderer.setPixelRatio(quality === 'smooth' ? 1 : Math.min(window.devicePixelRatio, 1.5));
    el.appendChild(renderer.domElement);

    scene.add(new THREE.HemisphereLight(0xffffff, 0x1e293b, 1.4));
    const redRim = new THREE.PointLight(0xff1e42, 4, 8);
    redRim.position.set(-2, 1.2, 1.5);
    scene.add(redRim);
    const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
    keyLight.position.set(2, 3, 3);
    scene.add(keyLight);

    const built = buildDetailedWeapon(gun, skin, false);
    const model = built.root;
    model.rotation.y = Math.PI / 2 - 0.35;
    model.rotation.x = 0.08;
    model.position.set(0.15, 0, 0);
    scene.add(model);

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
      model.rotation.y += (e.clientX - prevX) * 0.012;
      model.rotation.x = Math.max(
        -0.6,
        Math.min(0.6, model.rotation.x + (e.clientY - prevY) * 0.008)
      );
      prevX = e.clientX;
      prevY = e.clientY;
    };
    const onUp = () => {
      dragging = false;
    };

    el.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);

    let animId;
    const animate = () => {
      animId = requestAnimationFrame(animate);
      if (!dragging) model.rotation.y += 0.004;
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
      el.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      renderer.dispose();
    };
  }, [gun, skin, quality]);

  return (
    <div
      ref={ref}
      className="w-full h-full min-h-[190px] cursor-grab active:cursor-grabbing touch-none"
    />
  );
}
