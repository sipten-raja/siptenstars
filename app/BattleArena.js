'use client';

import { useEffect, useRef, useState } from 'react';
import { ref, update } from 'firebase/database';
import {
  Bomb,
  Flashlight,
  Gift,
  HeartPulse,
  MapPin,
  PackageOpen,
  Pause,
  RotateCcw,
  RotateCw,
  Skull,
  Users,
  X,
} from 'lucide-react';
import { db } from './firebase';
import { GUNS, RealGpsMap, getDistanceMeters } from './gameData';
import { createWeaponGraphicsEngine, GRAPHICS_PRESETS } from './ThreeGraphicsEngine';
import { playRealGunshot, playCombatSfx } from './soundEngine';

const YAW_STORAGE_KEY = 'lightwar_gun_yaw_offsets_v1';

function getBearing(lat1, lng1, lat2, lng2) {
  const rad = Math.PI / 180;
  const dLng = (lng2 - lng1) * rad;
  const y = Math.sin(dLng) * Math.cos(lat2 * rad);
  const x =
    Math.cos(lat1 * rad) * Math.sin(lat2 * rad) -
    Math.sin(lat1 * rad) * Math.cos(lat2 * rad) * Math.cos(dLng);
  return ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
}

function angleDiff(a, b) {
  const d = Math.abs(a - b) % 360;
  return d > 180 ? 360 - d : d;
}

// Crisp Tactical Bullet (Goli) SVG Icon for the Fire Button
function BulletIcon({ className = 'w-11 h-11' }) {
  return (
    <svg viewBox="0 0 64 64" className={className} fill="none">
      <g transform="rotate(-38 32 32)">
        {/* Glowing fire trail behind bullet */}
        <path
          d="M27 51 L32 61 L37 51"
          fill="#ff6b00"
          opacity="0.85"
        />
        {/* Brass Cartridge Casing */}
        <rect
          x="24"
          y="29"
          width="16"
          height="22"
          rx="2"
          fill="#facc15"
          stroke="#ffffff"
          strokeWidth="2"
        />
        <rect x="22" y="47" width="20" height="4" rx="1.5" fill="#eab308" stroke="#ffffff" strokeWidth="1.5" />
        {/* Sharp Metallic Bullet Tip */}
        <path
          d="M24 29 C24 16 28 7 32 4 C36 7 40 16 40 29 Z"
          fill="#f97316"
          stroke="#ffffff"
          strokeWidth="2"
        />
        <path d="M29 14 C30 11 31 9 32 8" stroke="#fff7ed" strokeWidth="2" strokeLinecap="round" />
      </g>
    </svg>
  );
}

export default function BattleArena({
  user,
  primaryGun,
  secondaryGun,
  skin,
  roomCode,
  teamNames,
  myTeam,
  friendlyFire,
  settings,
  gpsCoords,
  villageMode,
  onToggleVillage,
  onRequestGps,
  liveRoomPlayers,
  blueRoster,
  redRoster,
  onMatchFinish,
  onExit,
}) {
  const mountRef = useRef(null);
  const videoRef = useRef(null);
  const cropCanvasRef = useRef(null);
  const detectorRef = useRef(null);
  const streamRef = useRef(null);
  const headingRef = useRef(null);
  const engineRef = useRef(null);
  const scanningRef = useRef(false);
  const isFiringRef = useRef(false);

  const holdFireIntervalRef = useRef(null);
  const fireFnRef = useRef(null);

  const activePreset = GRAPHICS_PRESETS[settings.graphics] || GRAPHICS_PRESETS.low;

  const [slots, setSlots] = useState([primaryGun, secondaryGun]);
  const [activeSlot, setActiveSlot] = useState(0);
  const [slotAmmo, setSlotAmmo] = useState([primaryGun.magSize, secondaryGun.magSize]);
  const activeGun = slots[activeSlot];

  const [yawMap, setYawMap] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(YAW_STORAGE_KEY) || '{}');
    } catch {
      return {};
    }
  });

  const [hp, setHp] = useState(300);
  const [medkits, setMedkits] = useState(3);
  const [bombs, setBombs] = useState(1);
  const [eliminated, setEliminated] = useState(false);

  // Live Blue & Red Team Roster (Always tracks HP & alive status for both teams)
  const [roster, setRoster] = useState(() => {
    const map = {};
    const all = [
      ...blueRoster.map((p) => ({ ...p, team: 'blue' })),
      ...redRoster.map((p) => ({ ...p, team: 'red' })),
    ];
    if (!db && redRoster.length === 0) {
      all.push({ uid: 'enemy-bot-1', name: 'RED-1', team: 'red', gunId: 'ak47' });
    }
    all.forEach((p) => {
      map[p.uid] = {
        uid: p.uid,
        name: p.name,
        team: p.team,
        hp: 300,
        medkits: 3,
        alive: true,
        looted: false,
        gunId: p.gunId || 'ak47',
        lat: p.lat || null,
        lng: p.lng || null,
      };
    });
    return map;
  });

  const [showTeamHp, setShowTeamHp] = useState(true);
  const [reloading, setReloading] = useState(false);
  const [aiming, setAiming] = useState(false);
  const [sniperHighZoom, setSniperHighZoom] = useState(false);
  const [activeZoom, setActiveZoom] = useState(1);
  const [digitalScale, setDigitalScale] = useState(1);
  const [torchOn, setTorchOn] = useState(false);
  const [showMapPopup, setShowMapPopup] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);

  const [detectedPeople, setDetectedPeople] = useState([]);
  const [aimLock, setAimLock] = useState({ locked: false, isHeadshot: false, isClose: false });
  const [hitMarker, setHitMarker] = useState(null);
  const [muzzleScreenGlow, setMuzzleScreenGlow] = useState(false);
  const [damageFlash, setDamageFlash] = useState(false);
  const [bombFlash, setBombFlash] = useState(false);
  const [toastMsg, setToastMsg] = useState('');
  const [matchKills, setMatchKills] = useState(0);
  const [shotsFired, setShotsFired] = useState(0);
  const [resultModal, setResultModal] = useState(null);

  const prevHpRef = useRef(300);
  const matchEndedRef = useRef(false);
  const gameRef = useRef({
    aiming: false,
    reloading: false,
    digitalScale: 1,
    aimLock: { locked: false, isHeadshot: false, isClose: false },
    lastShotTime: 0,
  });

  useEffect(() => {
    gameRef.current.aiming = aiming;
    gameRef.current.reloading = reloading;
    gameRef.current.digitalScale = digitalScale;
    gameRef.current.aimLock = aimLock;
    engineRef.current?.setAiming(aiming);
    engineRef.current?.setReloading(reloading);
  }, [aiming, reloading, digitalScale, aimLock]);

  const stopManualFire = () => {
    isFiringRef.current = false;
    if (holdFireIntervalRef.current) {
      clearInterval(holdFireIntervalRef.current);
      holdFireIntervalRef.current = null;
    }
  };

  useEffect(() => () => stopManualFire(), []);

  const flashToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg((prev) => (prev === msg ? '' : prev)), 1500);
  };

  const handleRotateGunAngle = () => {
    const cur = yawMap[activeGun.id] || 0;
    const next = (cur + Math.PI / 2) % (Math.PI * 2);
    const updated = { ...yawMap, [activeGun.id]: next };
    setYawMap(updated);
    engineRef.current?.setYawOffset(next);
    try {
      localStorage.setItem(YAW_STORAGE_KEY, JSON.stringify(updated));
    } catch {}
  };

  // Request live GPS immediately when entering battle so real map locks fast
  useEffect(() => {
    if (!gpsCoords) onRequestGps?.();
  }, []);

  // --- SYNC LIVE FIREBASE PLAYERS ---
  useEffect(() => {
    if (!db || !liveRoomPlayers) return;
    setRoster((prev) => {
      const next = { ...prev };
      Object.values(liveRoomPlayers).forEach((lp) => {
        const curHp = typeof lp.hp === 'number' ? lp.hp : 300;
        const curMed = typeof lp.medkits === 'number' ? lp.medkits : 3;
        next[lp.uid] = {
          ...(next[lp.uid] || {}),
          uid: lp.uid,
          name: lp.name,
          team: lp.team,
          hp: curHp,
          medkits: curMed,
          alive: lp.alive !== false && curHp > 0,
          looted: Boolean(lp.looted),
          gunId: lp.gunId || 'ak47',
          lat: lp.lat || null,
          lng: lp.lng || null,
        };
      });
      return next;
    });

    const me = liveRoomPlayers[user.uid];
    if (me) {
      if (typeof me.medkits === 'number' && me.medkits > medkits) {
        setMedkits(me.medkits);
        playCombatSfx('medkit', settings.volume);
        flashToast('+1 MEDKIT');
      }
      if (typeof me.hp === 'number') {
        if (me.hp < prevHpRef.current) {
          setDamageFlash(true);
          if (navigator.vibrate) navigator.vibrate([100, 35, 100]);
          setTimeout(() => setDamageFlash(false), 240);
        }
        prevHpRef.current = me.hp;
        setHp(me.hp);
        if (me.hp <= 0) {
          stopManualFire();
          setEliminated(true);
        }
      }
    }
  }, [liveRoomPlayers]);

  // --- START CAMERA + LIGHTWEIGHT DELAYED AI ---
  useEffect(() => {
    let active = true;

    const startCamera = async () => {
      try {
        if (document.documentElement.requestFullscreen) {
          await document.documentElement.requestFullscreen();
        }
        if (window.screen?.orientation?.lock) {
          await window.screen.orientation.lock('landscape');
        }
      } catch {}

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: 'environment' },
            width: { ideal: activePreset.cameraWidth },
            height: { ideal: activePreset.cameraHeight },
          },
          audio: false,
        });
        if (!active) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) videoRef.current.srcObject = stream;
      } catch {
        flashToast('ALLOW CAMERA');
      }

      setTimeout(async () => {
        if (!active) return;
        try {
          const tf = await import('@tensorflow/tfjs');
          await tf.ready();
          const cocoSsd = await import('@tensorflow-models/coco-ssd');
          if (!active) return;
          detectorRef.current = await cocoSsd.load({ base: 'lite_mobilenet_v2' });
        } catch {}
      }, 900);
    };

    const onOrient = (e) => {
      if (typeof e.webkitCompassHeading === 'number') headingRef.current = e.webkitCompassHeading;
      else if (typeof e.alpha === 'number') headingRef.current = (360 - e.alpha) % 360;
    };

    window.addEventListener('deviceorientation', onOrient);
    startCamera();

    if (db) {
      update(ref(db, `rooms/${roomCode}/players/${user.uid}`), {
        hp: 300,
        medkits: 3,
        alive: true,
        looted: false,
        gunId: primaryGun.id,
        inGame: true,
      }).catch(() => {});
    }

    return () => {
      active = false;
      stopManualFire();
      window.removeEventListener('deviceorientation', onOrient);
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  // --- REAL CAMERA ZOOM ---
  useEffect(() => {
    const targetZoom = aiming
      ? activeGun.catKey === 'sniper' && sniperHighZoom
        ? activeGun.maxZoom || 8
        : activeGun.zoom || 2.2
      : 1;
    setActiveZoom(targetZoom);

    const applyZoom = async () => {
      const track = streamRef.current?.getVideoTracks()?.[0];
      let hwZoom = 1;
      if (track && typeof track.getCapabilities === 'function') {
        try {
          const caps = track.getCapabilities();
          if (caps.zoom) {
            const clamped = Math.min(caps.zoom.max, Math.max(caps.zoom.min, targetZoom));
            await track.applyConstraints({ advanced: [{ zoom: clamped }] });
            hwZoom = clamped;
          }
        } catch {}
      }
      setDigitalScale(Math.max(1, targetZoom / Math.max(1, hwZoom)));
    };
    applyZoom();
  }, [aiming, sniperHighZoom, activeGun]);

  // --- TEAM ROSTERS & VICTORY CHECK (NO TIMERS!) ---
  const rosterArr = Object.values(roster);
  const blueTeamList = rosterArr.filter((p) => p.team === 'blue');
  const redTeamList = rosterArr.filter((p) => p.team === 'red');
  const aliveBlue = blueTeamList.filter((p) => p.alive);
  const aliveRed = redTeamList.filter((p) => p.alive);
  const deadEnemiesWithLoot = rosterArr.filter(
    (p) => p.team !== myTeam && !p.alive && !p.looted
  );
  const aliveBlueTeammates = aliveBlue.filter((p) => p.uid !== user.uid);

  const declareMatchResult = (outcome) => {
    if (matchEndedRef.current) return;
    matchEndedRef.current = true;
    stopManualFire();
    const acc = shotsFired > 0 ? Math.min(100, Math.round((matchKills / shotsFired) * 100)) : 0;
    const summary = onMatchFinish(outcome, matchKills, acc);
    setResultModal(summary);
  };

  useEffect(() => {
    if (matchEndedRef.current) return;
    if (blueTeamList.length === 0 || redTeamList.length === 0) return;

    if (aliveBlue.length === 0 && aliveRed.length === 0) {
      declareMatchResult('TIE');
    } else if (aliveBlue.length === 0) {
      declareMatchResult(myTeam === 'red' ? 'WIN' : 'LOSS');
    } else if (aliveRed.length === 0) {
      declareMatchResult(myTeam === 'blue' ? 'WIN' : 'LOSS');
    }
  }, [aliveBlue.length, aliveRed.length]);

  // --- ULTRA-LIGHT AI SCANNER (Pauses while firing so old phones stay 60FPS!) ---
  useEffect(() => {
    let active = true;

    const scan = setInterval(async () => {
      if (
        !active ||
        scanningRef.current ||
        isFiringRef.current ||
        !detectorRef.current ||
        !videoRef.current
      ) {
        return;
      }
      const vid = videoRef.current;
      if (vid.readyState < 2 || vid.videoWidth === 0) return;

      scanningRef.current = true;
      try {
        if (!cropCanvasRef.current) cropCanvasRef.current = document.createElement('canvas');
        const canvas = cropCanvasRef.current;
        const vw = vid.videoWidth;
        const vh = vid.videoHeight;
        const scale = Math.max(1, gameRef.current.digitalScale);

        const cropW = vw / scale;
        const cropH = vh / scale;
        const tw = 160;
        const th = Math.max(90, Math.round((160 * vh) / vw));
        canvas.width = tw;
        canvas.height = th;
        canvas
          .getContext('2d')
          .drawImage(vid, (vw - cropW) / 2, (vh - cropH) / 2, cropW, cropH, 0, 0, tw, th);

        const preds = await detectorRef.current.detect(canvas);
        const minConf = scale > 1.5 ? 0.35 : 0.45;
        const people = preds.filter((p) => p.class === 'person' && p.score > minConf);

        const cx = tw / 2;
        const cy = th / 2;
        let lockState = { locked: false, isHeadshot: false, isClose: false };

        const boxes = people.map((p) => {
          const [x, y, w, h] = p.bbox;
          const hit = cx >= x - 10 && cx <= x + w + 10 && cy >= y - 10 && cy <= y + h + 10;
          const headShot = hit && cy <= y + h * 0.24;
          const closeRange = (h / th) / scale > 0.36;
          if (hit) lockState = { locked: true, isHeadshot: headShot, isClose: closeRange };
          return {
            left: `${(x / tw) * 100}%`,
            top: `${(y / th) * 100}%`,
            width: `${(w / tw) * 100}%`,
            height: `${(h / th) * 100}%`,
            headShot,
          };
        });

        setDetectedPeople(boxes);
        setAimLock(lockState);
      } catch {
      } finally {
        scanningRef.current = false;
      }
    }, activePreset.aiScanMs);

    return () => {
      active = false;
      clearInterval(scan);
    };
  }, [activePreset.aiScanMs]);

  // --- THREE.JS WEAPON ENGINE ---
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const engine = createWeaponGraphicsEngine({
      container,
      gun: activeGun,
      skin,
      quality: settings.graphics,
      yawOffset: yawMap[activeGun.id] || 0,
    });

    engineRef.current = engine;
    engine.setAiming(gameRef.current.aiming);
    engine.setReloading(gameRef.current.reloading);

    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, [activeGun, skin, settings.graphics]);

  const applyDamageToTarget = (target, dmg) => {
    const nextHp = Math.max(0, target.hp - dmg);
    const stillAlive = nextHp > 0;

    setRoster((prev) => ({
      ...prev,
      [target.uid]: { ...prev[target.uid], hp: nextHp, alive: stillAlive },
    }));

    if (db) {
      update(ref(db, `rooms/${roomCode}/players/${target.uid}`), {
        hp: nextHp,
        alive: stillAlive,
      }).catch(() => {});
    }

    if (!stillAlive) {
      setMatchKills((k) => k + 1);
      flashToast(`☠ ${target.name}`);
    } else {
      flashToast(`-${dmg}`);
    }
  };

  // --- MANUAL CLICK & HOLD FIRE (FAST + LOUD + MUZZLE FLAME) ---
  const handleFire = () => {
    if (eliminated || reloading || resultModal) {
      stopManualFire();
      return;
    }
    const now = Date.now();
    if (now - gameRef.current.lastShotTime < activeGun.fireRate) return;

    const currentAmmo = slotAmmo[activeSlot];
    if (currentAmmo <= 0) {
      stopManualFire();
      flashToast('RELOAD');
      return;
    }

    gameRef.current.lastShotTime = now;
    setSlotAmmo((prev) => prev.map((a, i) => (i === activeSlot ? a - 1 : a)));
    setShotsFired((s) => s + 1);
    playRealGunshot(activeGun.catKey, settings.volume);
    engineRef.current?.triggerFire();

    // Quick warm flame glow near muzzle corner
    setMuzzleScreenGlow(true);
    setTimeout(() => setMuzzleScreenGlow(false), 60);

    const aliveEnemies = rosterArr.filter(
      (p) => p.uid !== user.uid && p.alive && (friendlyFire || p.team !== myTeam)
    );

    let compassEnemy = null;
    if (aliveEnemies.length > 0 && gpsCoords && headingRef.current !== null) {
      const scored = aliveEnemies
        .filter((p) => p.lat && p.lng)
        .map((p) => ({
          p,
          diff: angleDiff(headingRef.current, getBearing(gpsCoords.lat, gpsCoords.lng, p.lat, p.lng)),
          dist: getDistanceMeters(gpsCoords.lat, gpsCoords.lng, p.lat, p.lng),
        }))
        .filter((x) => x.dist <= Math.min(2000, activeGun.maxRangeMeters))
        .sort((a, b) => a.diff - b.diff || a.dist - b.dist);
      if (scored[0] && scored[0].diff <= 18) compassEnemy = scored[0];
    }

    const lock = gameRef.current.aimLock;
    const confirmedHit = lock.locked || (aiming && compassEnemy && compassEnemy.diff <= 10);

    if (confirmedHit && aliveEnemies.length > 0) {
      const target = compassEnemy?.p || aliveEnemies[0];
      const isClose = compassEnemy ? compassEnemy.dist <= 15 : lock.isClose;
      const isHead = lock.isHeadshot;
      const dmg = isHead ? (isClose ? 150 : 50) : isClose ? 10 : 5;

      playCombatSfx(isHead ? 'headshot' : 'hit', settings.volume);
      setHitMarker(isHead ? 'head' : 'body');
      setTimeout(() => setHitMarker(null), 160);
      applyDamageToTarget(target, dmg);
    }
  };

  fireFnRef.current = handleFire;

  // Tap = instant shot | Hold = continuous high-speed firing on EVERY gun!
  const startManualFire = (e) => {
    e.preventDefault();
    if (eliminated || reloading || resultModal) return;
    isFiringRef.current = true;
    fireFnRef.current?.();
    stopManualFire();
    isFiringRef.current = true;
    holdFireIntervalRef.current = setInterval(() => {
      fireFnRef.current?.();
    }, activeGun.fireRate);
  };

  const handleUseMedkit = () => {
    if (eliminated || medkits <= 0 || hp >= 300) return;
    const nextHp = Math.min(300, hp + 100);
    const nextMed = medkits - 1;
    setHp(nextHp);
    prevHpRef.current = nextHp;
    setMedkits(nextMed);
    playCombatSfx('medkit', settings.volume);
    flashToast('+100 HP');

    setRoster((prev) => ({
      ...prev,
      [user.uid]: { ...prev[user.uid], hp: nextHp, medkits: nextMed },
    }));
    if (db) {
      update(ref(db, `rooms/${roomCode}/players/${user.uid}`), {
        hp: nextHp,
        medkits: nextMed,
      }).catch(() => {});
    }
  };

  const handleShareMedkit = (teammate) => {
    if (myTeam !== 'blue' || medkits <= 0 || eliminated) return;
    const nextMyMed = medkits - 1;
    setMedkits(nextMyMed);
    setShowShareModal(false);
    playCombatSfx('medkit', settings.volume);
    flashToast(`+1 MED → ${teammate.name}`);

    setRoster((prev) => ({
      ...prev,
      [user.uid]: { ...prev[user.uid], medkits: nextMyMed },
      [teammate.uid]: { ...prev[teammate.uid], medkits: (prev[teammate.uid]?.medkits || 0) + 1 },
    }));

    if (db) {
      update(ref(db, `rooms/${roomCode}/players/${user.uid}`), { medkits: nextMyMed }).catch(() => {});
      update(ref(db, `rooms/${roomCode}/players/${teammate.uid}`), {
        medkits: (teammate.medkits || 0) + 1,
      }).catch(() => {});
    }
  };

  const handleThrowBomb = () => {
    if (eliminated || bombs <= 0 || resultModal) return;
    setBombs(0);
    setBombFlash(true);
    playCombatSfx('bomb', settings.volume);
    setTimeout(() => setBombFlash(false), 320);

    const aliveEnemies = rosterArr.filter((p) => p.team !== myTeam && p.alive);
    aliveEnemies.forEach((enemy) => {
      const realDist =
        gpsCoords && enemy.lat && enemy.lng
          ? getDistanceMeters(gpsCoords.lat, gpsCoords.lng, enemy.lat, enemy.lng)
          : gameRef.current.aimLock.isClose
          ? 1
          : 25;
      if (realDist <= 1) applyDamageToTarget(enemy, 50);
    });
  };

  const handleLootEnemy = (deadEnemy) => {
    if (eliminated || deadEnemy.alive || deadEnemy.looted) return;
    const lootedMeds = deadEnemy.medkits || 0;
    const lootGun = GUNS.find((g) => g.id === deadEnemy.gunId) || GUNS[4];

    if (lootedMeds > 0) setMedkits((m) => m + lootedMeds);
    setSlots((prev) => [prev[0], lootGun]);
    setSlotAmmo((prev) => [prev[0], lootGun.magSize]);

    setRoster((prev) => ({
      ...prev,
      [deadEnemy.uid]: { ...prev[deadEnemy.uid], medkits: 0, looted: true },
    }));

    if (db) {
      update(ref(db, `rooms/${roomCode}/players/${deadEnemy.uid}`), {
        medkits: 0,
        looted: true,
      }).catch(() => {});
      update(ref(db, `rooms/${roomCode}/players/${user.uid}`), {
        medkits: medkits + lootedMeds,
      }).catch(() => {});
    }

    playCombatSfx('medkit', settings.volume);
    flashToast(`LOOTED +${lootedMeds} MED`);
  };

  const handleReload = () => {
    if (eliminated || reloading || slotAmmo[activeSlot] === activeGun.magSize) return;
    stopManualFire();
    setReloading(true);
    setAiming(false);
    playCombatSfx('reload', settings.volume);
    setTimeout(() => {
      setSlotAmmo((prev) => prev.map((a, i) => (i === activeSlot ? activeGun.magSize : a)));
      setReloading(false);
    }, 950);
  };

  const toggleTorch = async () => {
    try {
      const track = streamRef.current?.getVideoTracks()?.[0];
      if (!track) return;
      const next = !torchOn;
      await track.applyConstraints({ advanced: [{ torch: next }] });
      setTorchOn(next);
    } catch {}
  };

  const mapPlayers = rosterArr
    .filter((p) => p.uid !== user.uid && p.alive && p.lat && p.lng)
    .map((p) => ({
      id: p.uid,
      name: p.name,
      isAlly: p.team === myTeam,
      lat: p.lat,
      lng: p.lng,
    }));

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-black select-none touch-none text-white">
      {/* LIVE CAMERA */}
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        className="absolute inset-0 w-full h-full object-cover transition-transform duration-150"
        style={{ transform: `scale(${digitalScale})`, transformOrigin: 'center center' }}
      />

      {/* MINIMAL TARGET BRACKETS (NO EXTRA TEXT) */}
      {detectedPeople.map((b, i) => (
        <div
          key={i}
          className={`absolute z-10 pointer-events-none border rounded ${
            b.headShot ? 'border-amber-400' : 'border-red-500/60'
          }`}
          style={{ left: b.left, top: b.top, width: b.width, height: b.height }}
        />
      ))}

      {/* 3D GUN + MUZZLE FLAME LAYER */}
      <div ref={mountRef} className="absolute inset-0 w-full h-full z-10 pointer-events-none" />

      {/* MUZZLE FLAME SCREEN GLOW (Subtle orange fire flash on each shot) */}
      {muzzleScreenGlow && (
        <div
          className="absolute inset-0 z-10 pointer-events-none"
          style={{
            background:
              'radial-gradient(circle at 62% 62%, rgba(255,140,0,0.28) 0%, transparent 42%)',
          }}
        />
      )}

      {damageFlash && (
        <div
          className="absolute inset-0 z-30 pointer-events-none"
          style={{ boxShadow: 'inset 0 0 85px 28px rgba(220,38,38,0.9)' }}
        />
      )}
      {bombFlash && <div className="absolute inset-0 z-30 pointer-events-none bg-orange-400/50" />}

      {/* 4.5X / 8X SNIPER SCOPE */}
      {aiming && activeGun.catKey === 'sniper' && (
        <div className="absolute inset-0 z-10 pointer-events-none flex items-center justify-center">
          <div className="w-[78vmin] h-[78vmin] rounded-full border-4 border-black shadow-[0_0_0_9999px_rgba(0,0,0,0.92)] flex items-center justify-center relative">
            <div className="w-full h-[1.5px] bg-black/85 absolute" />
            <div className="h-full w-[1.5px] bg-black/85 absolute" />
            <div className="w-2.5 h-2.5 rounded-full bg-red-600" />
          </div>
        </div>
      )}

      {/* TOP LEFT: PAUSE + ANGLE + LIVE BLUE & RED TEAM COUNT / HP BARS */}
      <div className="absolute top-3 left-3 z-20 flex flex-col items-start gap-2">
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => {
              stopManualFire();
              onExit();
            }}
            className="w-9 h-9 rounded-full border border-white/50 bg-black/55 flex items-center justify-center active:scale-90"
            title="Exit"
          >
            <Pause className="w-4 h-4" />
          </button>

          {/* Alive Score Pill (Click to show/hide detailed Blue & Red HP bars) */}
          <button
            onClick={() => setShowTeamHp((v) => !v)}
            className="flex items-center gap-2 bg-black/70 border border-white/20 px-2.5 py-1.5 rounded-full text-xs font-black active:scale-95"
            title="Toggle Team HP"
          >
            <span className="text-sky-400">{aliveBlue.length}</span>
            <Users className="w-3.5 h-3.5 text-zinc-400" />
            <span className="text-red-400">{aliveRed.length}</span>
          </button>

          <button
            onClick={handleRotateGunAngle}
            className="w-8 h-8 rounded-full bg-black/60 border border-white/25 flex items-center justify-center text-amber-300 active:scale-90"
            title="Rotate Gun Angle"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* CLEAN LIVE HP PANEL FOR BOTH BLUE & RED TEAMS */}
        {showTeamHp && (
          <div className="grid grid-cols-2 gap-1.5 bg-black/55 backdrop-blur-sm border border-white/15 rounded-xl p-1.5 max-w-[235px]">
            {/* Blue Team HP Bars */}
            <div className="space-y-1">
              {blueTeamList.map((p) => (
                <div key={p.uid} className={`w-24 ${!p.alive ? 'opacity-40' : ''}`}>
                  <div className="flex justify-between text-[8px] font-black leading-none mb-0.5">
                    <span className="text-sky-300 truncate max-w-[58px]">{p.name}</span>
                    <span className="text-white font-mono">{p.alive ? p.hp : '☠'}</span>
                  </div>
                  <div className="w-full h-1.5 bg-black/80 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-sky-400 transition-all"
                      style={{ width: `${Math.max(0, (p.hp / 300) * 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* Red Team HP Bars */}
            <div className="space-y-1 border-l border-white/15 pl-1.5">
              {redTeamList.map((p) => (
                <div key={p.uid} className={`w-24 ${!p.alive ? 'opacity-40' : ''}`}>
                  <div className="flex justify-between text-[8px] font-black leading-none mb-0.5">
                    <span className="text-red-300 truncate max-w-[58px]">{p.name}</span>
                    <span className="text-white font-mono">{p.alive ? p.hp : '☠'}</span>
                  </div>
                  <div className="w-full h-1.5 bg-black/80 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-red-500 transition-all"
                      style={{ width: `${Math.max(0, (p.hp / 300) * 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Own 300 HP Bar */}
        <div className="flex flex-col items-center ml-1 mt-1">
          <span className="text-[11px] font-black font-mono">{hp}</span>
          <div className="w-2 h-24 bg-black/55 border border-white/30 rounded-full overflow-hidden flex flex-col justify-end mt-0.5">
            <div
              className={`w-full transition-all ${hp <= 75 ? 'bg-red-500' : 'bg-emerald-400'}`}
              style={{ height: `${(hp / 300) * 100}%` }}
            />
          </div>
        </div>
      </div>

      {/* TOP CENTER: MINIMAL TOAST + LOOT ICON ONLY (ZERO CLUTTER TEXT) */}
      <div className="absolute top-3 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-1.5">
        {toastMsg && (
          <div className="bg-black/80 border border-amber-400/70 px-3 py-0.5 rounded-full text-xs font-black text-amber-300">
            {toastMsg}
          </div>
        )}

        {!eliminated && deadEnemiesWithLoot.length > 0 && (
          <button
            onClick={() => handleLootEnemy(deadEnemiesWithLoot[0])}
            className="px-3 py-1.5 rounded-full bg-amber-400 text-black text-xs font-black flex items-center gap-1.5 shadow-xl animate-bounce active:scale-95"
          >
            <PackageOpen className="w-4 h-4" /> LOOT
          </button>
        )}
      </div>

      {/* TOP RIGHT: REAL SATELLITE MINI-MAP (ALWAYS VISIBLE, TAP TO EXPAND) + FLASHLIGHT + AMMO */}
      <div className="absolute top-3 right-14 z-20">
        <div
          onClick={() => {
            if (!gpsCoords) onRequestGps?.();
            setShowMapPopup(true);
          }}
          className="relative cursor-pointer active:scale-95 transition"
          title="Open Full Real Map"
        >
          <div className="pointer-events-none">
            <RealGpsMap
              coords={gpsCoords}
              players={mapPlayers}
              compact={true}
              villageMode={villageMode}
            />
          </div>
        </div>
      </div>

      <div className="absolute top-3 right-2.5 z-20 flex flex-col items-end gap-2">
        <button
          onClick={toggleTorch}
          className={`w-9 h-9 rounded-full border flex items-center justify-center ${
            torchOn ? 'bg-amber-400 text-black border-white' : 'bg-black/50 border-white/50'
          }`}
        >
          <Flashlight className="w-4 h-4" />
        </button>

        <div className="flex flex-col items-center">
          <span className="text-[11px] font-black font-mono">
            {slotAmmo[activeSlot]}
          </span>
          <div className="w-2 h-24 bg-black/55 border border-white/30 rounded-full overflow-hidden flex flex-col justify-end mt-0.5">
            <div
              className={`w-full ${slotAmmo[activeSlot] <= 3 ? 'bg-red-500' : 'bg-white'}`}
              style={{ height: `${(slotAmmo[activeSlot] / activeGun.magSize) * 100}%` }}
            />
          </div>
        </div>
      </div>

      {/* CENTER CROSSHAIR */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-20">
        {!aiming && (
          <div
            className={`w-2.5 h-2.5 rounded-full transition-transform ${
              aimLock.isHeadshot
                ? 'bg-amber-400 scale-150 shadow-[0_0_10px_#fbbf24]'
                : aimLock.locked
                ? 'bg-red-500 scale-125 shadow-[0_0_8px_#ef4444]'
                : 'bg-white/75'
            }`}
          />
        )}
        {hitMarker && (
          <div
            className={`absolute text-3xl font-black ${
              hitMarker === 'head' ? 'text-red-500 scale-125' : 'text-white'
            }`}
          >
            ✕
          </div>
        )}
      </div>

      {/* BOTTOM LEFT: CLEAN ICON CONTROLS (MEDKIT, BLUE SHARE, BOMB, AIM) */}
      <div className="absolute bottom-5 left-4 z-20 flex items-end gap-2.5">
        <div className="flex flex-col items-center gap-2">
          {myTeam === 'blue' && medkits > 0 && aliveBlueTeammates.length > 0 && !eliminated && (
            <button
              onClick={() => setShowShareModal(true)}
              className="w-10 h-10 rounded-full bg-blue-600/85 border border-blue-300 flex items-center justify-center active:scale-90"
              title="Give Medkit to Teammate"
            >
              <Gift className="w-4 h-4" />
            </button>
          )}

          <button
            onClick={handleUseMedkit}
            disabled={eliminated || medkits <= 0}
            className={`relative w-12 h-12 rounded-full border flex items-center justify-center active:scale-90 ${
              medkits > 0
                ? 'bg-emerald-600/80 border-emerald-300 text-white'
                : 'bg-black/50 border-zinc-700 text-zinc-500'
            }`}
            title="Use Medkit (+100 HP)"
          >
            <HeartPulse className="w-5 h-5" />
            <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-white text-black text-[10px] font-black flex items-center justify-center">
              {medkits}
            </span>
          </button>

          <button
            onClick={handleThrowBomb}
            disabled={eliminated || bombs <= 0}
            className={`relative w-12 h-12 rounded-full border flex items-center justify-center active:scale-90 ${
              bombs > 0
                ? 'bg-orange-600/80 border-amber-300 text-white'
                : 'bg-black/50 border-zinc-700 text-zinc-500'
            }`}
            title="Bomb (1m Blast)"
          >
            <Bomb className="w-5 h-5" />
            <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-white text-black text-[10px] font-black flex items-center justify-center">
              {bombs}
            </span>
          </button>
        </div>

        <div className="flex flex-col items-center gap-2">
          {aiming && activeGun.catKey === 'sniper' && (
            <button
              onClick={() => setSniperHighZoom((z) => !z)}
              className="px-2.5 py-1 rounded-full bg-lime-400 text-black text-[10px] font-black"
            >
              {sniperHighZoom ? '4.5X' : '8X'}
            </button>
          )}
          <button
            onClick={() => !eliminated && setAiming((a) => !a)}
            className={`w-16 h-16 rounded-full border-2 text-xs font-black backdrop-blur-sm ${
              aiming ? 'bg-white/35 border-white' : 'bg-black/35 border-white/75'
            }`}
          >
            {aiming ? `${activeZoom.toFixed(1)}X` : 'AIM'}
          </button>
        </div>
      </div>

      {/* BOTTOM CENTER: COMPACT 2-GUN PILLS */}
      <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-20 flex gap-1.5 bg-black/65 border border-white/20 p-1 rounded-full">
        {slots.map((g, idx) => (
          <button
            key={`${g.id}-${idx}`}
            onClick={() => {
              if (eliminated) return;
              stopManualFire();
              setActiveSlot(idx);
              setAiming(false);
              setReloading(false);
            }}
            className={`px-3 py-1.5 rounded-full text-[10px] font-black transition ${
              activeSlot === idx ? 'bg-amber-400 text-black' : 'text-zinc-300'
            }`}
          >
            {idx + 1} • {g.name.split(' ')[0]}
          </button>
        ))}
      </div>

      {/* BOTTOM RIGHT: RELOAD ICON + BIG BULLET (GOLI) FIRE BUTTON */}
      <div className="absolute bottom-4 right-4 z-20 flex items-center gap-3">
        <button
          onClick={handleReload}
          disabled={eliminated}
          className="w-12 h-12 rounded-full border border-white/60 bg-black/50 flex items-center justify-center active:scale-90"
          title="Reload"
        >
          <RotateCw className={`w-5 h-5 ${reloading ? 'animate-spin text-amber-400' : 'text-white'}`} />
        </button>

        <button
          onPointerDown={startManualFire}
          onPointerUp={stopManualFire}
          onPointerLeave={stopManualFire}
          onPointerCancel={stopManualFire}
          disabled={eliminated}
          className="w-24 h-24 rounded-full border-[3px] border-amber-300 bg-gradient-to-br from-red-600/80 via-orange-600/75 to-amber-500/80 shadow-[0_0_28px_rgba(239,68,68,0.75)] active:scale-90 active:brightness-125 flex items-center justify-center transition"
          title="Tap or Hold to Fire"
        >
          <BulletIcon className="w-12 h-12 drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)]" />
        </button>
      </div>

      {/* ELIMINATION OVERLAY */}
      {eliminated && !resultModal && (
        <div className="absolute inset-0 z-30 bg-black/75 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center">
          <Skull className="w-14 h-14 text-red-500 mb-2" />
          <h2 className="text-3xl font-black text-red-500 tracking-wider">ELIMINATED</h2>
          <button
            onClick={onExit}
            className="mt-5 px-5 py-2.5 rounded-xl bg-zinc-800 border border-zinc-600 text-xs font-black"
          >
            LOBBY
          </button>
        </div>
      )}

      {/* FULL REAL SATELLITE MAP POPUP */}
      {showMapPopup && (
        <div className="fixed inset-0 z-40 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-2xl h-[75vh] bg-[#0b0e14] border-2 border-emerald-400/60 rounded-2xl p-3 flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-black tracking-widest text-emerald-300 flex items-center gap-1.5">
                <MapPin className="w-4 h-4" /> LIVE GPS MAP
              </h3>
              <button
                onClick={() => setShowMapPopup(false)}
                className="w-8 h-8 rounded-lg bg-red-600 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1">
              <RealGpsMap
                coords={gpsCoords}
                players={mapPlayers}
                fullHeight={true}
                villageMode={villageMode}
                onToggleVillage={onToggleVillage}
                onRequestAccess={onRequestGps}
              />
            </div>
          </div>
        </div>
      )}

      {/* BLUE TEAM MEDKIT SHARE MODAL */}
      {showShareModal && (
        <div className="fixed inset-0 z-40 bg-black/80 flex items-center justify-center p-4">
          <div className="w-full max-w-xs bg-zinc-950 border border-blue-500 rounded-2xl p-4 space-y-3">
            <div className="flex justify-between items-center">
              <h3 className="text-sm font-black text-blue-300">GIVE 1 MEDKIT</h3>
              <button onClick={() => setShowShareModal(false)}>
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-2">
              {aliveBlueTeammates.map((mate) => (
                <button
                  key={mate.uid}
                  onClick={() => handleShareMedkit(mate)}
                  className="w-full py-2.5 px-3 rounded-xl bg-blue-600/25 border border-blue-400/50 text-left text-xs font-black flex justify-between"
                >
                  <span>{mate.name}</span>
                  <span className="text-emerald-300">{mate.hp} HP</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* MATCH RESULT MODAL */}
      {resultModal && (
        <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-[#0c0e13] border-2 border-emerald-400 rounded-2xl p-6 text-center">
            <h2
              className={`text-3xl font-black tracking-widest ${
                resultModal.outcome === 'WIN'
                  ? 'text-emerald-400'
                  : resultModal.outcome === 'TIE'
                  ? 'text-amber-400'
                  : 'text-red-500'
              }`}
            >
              {resultModal.outcome === 'WIN'
                ? '🏆 VICTORY'
                : resultModal.outcome === 'TIE'
                ? '🤝 TIE'
                : '☠️ DEFEAT'}
            </h2>
            <p className="text-xs text-zinc-400 mt-1">
              Wins: <strong className="text-emerald-400">{resultModal.totalWins}</strong>
            </p>

            <div className="grid grid-cols-2 gap-2 mt-4">
              <div className="bg-black border border-zinc-800 rounded-xl p-3">
                <p className="text-[10px] text-zinc-400">KILLS</p>
                <p className="text-2xl font-black">{resultModal.kills}</p>
              </div>
              <div className="bg-black border border-zinc-800 rounded-xl p-3">
                <p className="text-[10px] text-zinc-400">ACCURACY</p>
                <p className="text-2xl font-black text-cyan-400">{resultModal.accuracy}%</p>
              </div>
            </div>

            {resultModal.unlockedNow?.length > 0 && (
              <div className="mt-4 bg-emerald-500/15 border border-emerald-400 rounded-xl p-3">
                <p className="text-[10px] font-black text-emerald-300">UNLOCKED</p>
                {resultModal.unlockedNow.map((g) => (
                  <p key={g.id} className="text-sm font-black text-white mt-1">
                    {g.name}
                  </p>
                ))}
              </div>
            )}

            <button
              onClick={onExit}
              className="w-full mt-5 py-3 rounded-xl bg-gradient-to-r from-purple-600 to-emerald-400 text-black font-black text-xs tracking-widest"
            >
              HOME
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
