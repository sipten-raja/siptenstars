'use client';

import { useEffect, useState } from 'react';
import { ref, set, update, onValue, remove, onDisconnect } from 'firebase/database';
import { db } from './firebase';
import { GUNS, SKINS, getDistanceMeters } from './gameData';
import { playRealGunshot, playCombatSfx } from './soundEngine';
import AuthScreen from './AuthScreen';
import HomeLobby from './HomeLobby';
import BattleArena from './BattleArena';
import {
  VaultScreen,
  CustomRoomScreen,
  BattlefieldMapScreen,
  SocialScreen,
  ProfileHistoryModal,
  SettingsModal,
} from './LobbyScreens';

const STORAGE_KEY = 'lightwar_strike_accounts_v3';
const SESSION_KEY = 'lightwar_strike_session_v3';

export default function Home() {
  // Active Screen: 'auth' | 'lobby' | 'vault' | 'maps' | 'custom' | 'social' | 'game'
  const [screen, setScreen] = useState('auth');
  const [user, setUser] = useState(null);

  // Modals & Settings
  const [showProfile, setShowProfile] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [toast, setToast] = useState('');
  const [settings, setSettings] = useState({
    graphics: 'balanced',
    volume: 0.85,
    sensitivity: 70,
    shareGps: true,
  });

  // Custom Room State (Editable Blue/Red Names, Waiting Lobby, 1v1 Tie Timer)
  const [roomCode, setRoomCode] = useState('8492');
  const [teamNames, setTeamNames] = useState({ blue: 'BLUE SQUAD', red: 'RED FORCE' });
  const [myTeam, setMyTeam] = useState('blue');
  const [friendlyFire, setFriendlyFire] = useState(false);
  const [tieTimerSec, setTieTimerSec] = useState(120); // Default 2 min, editable on Home & Custom!
  const [waitingList, setWaitingList] = useState([]);
  const [customSlots, setCustomSlots] = useState({ blue: [], red: [] });
  const [liveRoomPlayers, setLiveRoomPlayers] = useState({});

  // Real GPS State (2 KM Geofence)
  const [gpsCoords, setGpsCoords] = useState(null);
  const [gpsStatus, setGpsStatus] = useState('OFFLINE');
  const [villageMode, setVillageMode] = useState(true);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast((prev) => (prev === msg ? '' : prev)), 2400);
  };

  // --- ACCOUNT STORAGE ---
  const loadAccounts = () => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    } catch {
      return [];
    }
  };

  const saveAccountUpdate = (updatedUser) => {
    const accounts = loadAccounts();
    const idx = accounts.findIndex((a) => a.uid === updatedUser.uid);
    if (idx !== -1) accounts[idx] = updatedUser;
    else accounts.push(updatedUser);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(accounts));
    localStorage.setItem(SESSION_KEY, updatedUser.uid);
    setUser(updatedUser);
  };

  useEffect(() => {
    const savedUid = localStorage.getItem(SESSION_KEY);
    if (savedUid) {
      const found = loadAccounts().find((a) => a.uid === savedUid);
      if (found) {
        setUser(found);
        setScreen('lobby');
      }
    }
  }, []);

  // --- LIVE GPS TRACKER ---
  const requestGps = () => {
    if (!('geolocation' in navigator)) {
      setGpsStatus('NO GPS');
      return;
    }
    setGpsStatus('LOCATING...');
    navigator.geolocation.watchPosition(
      (pos) => {
        const coords = {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          acc: Math.round(pos.coords.accuracy),
        };
        setGpsCoords(coords);
        setGpsStatus('ONLINE');

        if (db && user && roomCode && settings.shareGps) {
          update(ref(db, `rooms/${roomCode}/players/${user.uid}`), {
            lat: coords.lat,
            lng: coords.lng,
            lastSeen: Date.now(),
          }).catch(() => {});
        }
      },
      () => setGpsStatus('DENIED'),
      { enableHighAccuracy: true, maximumAge: 1500 }
    );
  };

  // --- FIREBASE REAL-TIME MULTI-PHONE SYNC ---
  useEffect(() => {
    if (!db || !user || !roomCode || screen === 'auth') return;

    const myRef = ref(db, `rooms/${roomCode}/players/${user.uid}`);
    set(myRef, {
      uid: user.uid,
      name: user.username,
      team: myTeam,
      hp: 300,
      medkits: 3,
      alive: true,
      looted: false,
      gunId: user.equippedGun || 'cby90',
      lat: settings.shareGps ? gpsCoords?.lat || null : null,
      lng: settings.shareGps ? gpsCoords?.lng || null : null,
      inGame: screen === 'game',
      lastSeen: Date.now(),
    }).catch(() => {});

    onDisconnect(myRef).remove().catch(() => {});

    const unsub = onValue(ref(db, `rooms/${roomCode}/players`), (snap) => {
      setLiveRoomPlayers(snap.val() || {});
    });

    return () => unsub();
  }, [user?.uid, roomCode, myTeam, screen === 'auth', settings.shareGps]);

  // --- BUILD COMBINED ROSTERS ---
  const liveList = Object.values(liveRoomPlayers);
  const bluePlayers = [
    ...liveList
      .filter((p) => p.team === 'blue')
      .map((p) => ({ ...p, isSelf: p.uid === user?.uid })),
    ...(!db && user && myTeam === 'blue'
      ? [{ uid: user.uid, name: `${user.username} (You)`, team: 'blue', isSelf: true }]
      : []),
    ...customSlots.blue.filter((s) => !liveList.some((l) => l.uid === s.uid)),
  ];
  const redPlayers = [
    ...liveList
      .filter((p) => p.team === 'red')
      .map((p) => ({ ...p, isSelf: p.uid === user?.uid })),
    ...(!db && user && myTeam === 'red'
      ? [{ uid: user.uid, name: `${user.username} (You)`, team: 'red', isSelf: true }]
      : []),
    ...customSlots.red.filter((s) => !liveList.some((l) => l.uid === s.uid)),
  ];

  // --- HOST CUSTOM ROOM CONTROLS ---
  const addToWaiting = (uidOrName) => {
    const clean = uidOrName.trim();
    if (
      waitingList.some((w) => w.uid === clean) ||
      bluePlayers.some((p) => p.uid === clean) ||
      redPlayers.some((p) => p.uid === clean)
    ) {
      showToast('Ye player pehle se room me hai');
      return;
    }
    setWaitingList((prev) => [
      ...prev,
      { uid: clean, name: /^\d+$/.test(clean) ? `OP-${clean.slice(-4)}` : clean },
    ]);
    showToast(`✅ ${clean} Waiting Lobby me aa gaya`);
  };

  const movePlayer = (uid, fromZone, toTeam) => {
    // If host moves themselves between Blue & Red
    if (uid === user?.uid) {
      setMyTeam(toTeam);
      return;
    }

    // If live Firebase player, update their team directly!
    if (db && liveRoomPlayers[uid]) {
      update(ref(db, `rooms/${roomCode}/players/${uid}`), { team: toTeam }).catch(() => {});
      showToast(`Team updated → ${toTeam === 'blue' ? teamNames.blue : teamNames.red}`);
      return;
    }

    let targetObj = null;
    if (fromZone === 'waiting') {
      targetObj = waitingList.find((w) => w.uid === uid);
      setWaitingList((w) => w.filter((x) => x.uid !== uid));
    } else {
      targetObj = customSlots[fromZone].find((p) => p.uid === uid);
      setCustomSlots((prev) => ({
        ...prev,
        [fromZone]: prev[fromZone].filter((x) => x.uid !== uid),
      }));
    }

    if (targetObj) {
      setCustomSlots((prev) => ({
        ...prev,
        [toTeam]: [...prev[toTeam], { ...targetObj, team: toTeam }],
      }));
    }
  };

  const removePlayer = (uid, team) => {
    setCustomSlots((prev) => ({
      ...prev,
      [team]: prev[team].filter((p) => p.uid !== uid),
    }));
  };

  const randomizeWaiting = () => {
    if (waitingList.length === 0) return;
    const nextBlue = [...customSlots.blue];
    const nextRed = [...customSlots.red];
    waitingList.forEach((w, idx) => {
      if (idx % 2 === 0) nextBlue.push({ ...w, team: 'blue' });
      else nextRed.push({ ...w, team: 'red' });
    });
    setCustomSlots({ blue: nextBlue, red: nextRed });
    setWaitingList([]);
    showToast('🎲 Waiting Players Blue & Red me assign ho gaye');
  };

  const directInvite = (uidOrName, team) => {
    const clean = uidOrName.trim();
    const obj = {
      uid: clean,
      name: /^\d+$/.test(clean) ? `OP-${clean.slice(-4)}` : clean,
      team,
    };
    setCustomSlots((prev) => ({ ...prev, [team]: [...prev[team], obj] }));
    showToast(`✅ ${obj.name} → ${team === 'blue' ? teamNames.blue : teamNames.red}`);
  };

  const shareInvite = (team) => {
    const tName = team === 'blue' ? teamNames.blue : teamNames.red;
    const msg = `🔥 LIGHT WAR STRIKE AR (2 KM VILLAGE/ROOM BATTLE)\nRoom Code: #${roomCode}\nJoin Team: ${tName}\nLink: ${window.location.href}`;
    navigator.clipboard?.writeText(msg);
    showToast(`📋 ${tName} Invite Copy ho gaya — WhatsApp pe bhejo!`);
  };

  // --- ENFORCE 2 KM MAX DISTANCE BEFORE STARTING BATTLE ---
  const handleStartBattle = () => {
    if (gpsCoords && liveList.length > 1) {
      const tooFar = liveList.find(
        (p) =>
          p.uid !== user?.uid &&
          p.lat &&
          p.lng &&
          getDistanceMeters(gpsCoords.lat, gpsCoords.lng, p.lat, p.lng) > 2000
      );
      if (tooFar) {
        showToast(`⛔ ${tooFar.name} 2 KM se zyada dur hai! Sirf same gao/room me khel sakte ho.`);
        return;
      }
    }
    if (!gpsCoords) requestGps();
    setScreen('game');
  };

  // --- RECORD MATCH RESULT (WIN / LOSS / TIE) & UNLOCK GUNS ---
  const handleMatchFinish = (outcome, kills, accuracy) => {
    if (!user) return { outcome, totalWins: 0, kills, accuracy, unlockedNow: [] };
    const nextWins = outcome === 'WIN' ? (user.wins || 0) + 1 : user.wins || 0;
    const nextLosses = outcome === 'LOSS' ? (user.losses || 0) + 1 : user.losses || 0;
    const nextTies = outcome === 'TIE' ? (user.ties || 0) + 1 : user.ties || 0;

    const unlockedNow = GUNS.filter(
      (g) => nextWins >= g.unlockWins && (user.wins || 0) < g.unlockWins
    );

    const fmt = `${Math.max(1, bluePlayers.length)}v${Math.max(1, redPlayers.length)}`;
    const record = {
      id: Date.now(),
      format: fmt,
      result: outcome,
      kills,
      teamSize: fmt.replace('v', ' vs '),
      date: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    saveAccountUpdate({
      ...user,
      wins: nextWins,
      losses: nextLosses,
      ties: nextTies,
      history: [record, ...(user.history || [])],
    });

    if (outcome === 'WIN') playCombatSfx('victory', settings.volume);
    return { outcome, totalWins: nextWins, kills, accuracy, unlockedNow };
  };

  const handleLogout = () => {
    if (db && user && roomCode) {
      remove(ref(db, `rooms/${roomCode}/players/${user.uid}`)).catch(() => {});
    }
    localStorage.removeItem(SESSION_KEY);
    setUser(null);
    setShowSettings(false);
    setScreen('auth');
  };

  // --- ACTIVE WEAPON & SKIN OBJECTS ---
  const primaryGun = GUNS.find((g) => g.id === (user?.equippedGun || 'cby90')) || GUNS[2];
  const secondaryGun = GUNS.find((g) => g.id === (user?.secondaryGun || 'deagle')) || GUNS[0];
  const activeSkin = SKINS.find((s) => s.id === (user?.equippedSkin || 'steel')) || SKINS[0];
  const userLevel = user ? Math.floor((user.wins || 0) / 2) + 1 : 1;

  const mapPlayers = db
    ? liveList
        .filter((p) => p.uid !== user?.uid && p.lat && p.lng && p.alive !== false)
        .map((p) => ({ id: p.uid, name: p.name, isAlly: p.team === myTeam, lat: p.lat, lng: p.lng }))
    : gpsCoords
    ? [
        { id: 'demo-e1', name: 'RED-1', isAlly: false, lat: gpsCoords.lat + 0.00045, lng: gpsCoords.lng + 0.00035 },
        { id: 'demo-a1', name: 'BLUE-1', isAlly: true, lat: gpsCoords.lat - 0.00022, lng: gpsCoords.lng + 0.00018 },
      ]
    : [];

  return (
    <>
      {toast && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[60] bg-red-600 border border-amber-300 text-white px-4 py-2 rounded-xl text-xs font-black shadow-2xl">
          {toast}
        </div>
      )}

      {screen === 'auth' && (
        <AuthScreen
          loadAccounts={loadAccounts}
          saveAccountUpdate={saveAccountUpdate}
          onLoginSuccess={(acc) => {
            localStorage.setItem(SESSION_KEY, acc.uid);
            setUser(acc);
            setScreen('lobby');
          }}
        />
      )}

      {screen === 'lobby' && user && (
        <HomeLobby
          user={user}
          level={userLevel}
          primaryGun={primaryGun}
          secondaryGun={secondaryGun}
          skin={activeSkin}
          roomCode={roomCode}
          teamNames={teamNames}
          myTeam={myTeam}
          blueCount={bluePlayers.length}
          redCount={redPlayers.length}
          gpsCoords={gpsCoords}
          mapPlayers={mapPlayers}
          villageMode={villageMode}
          onToggleVillage={() => setVillageMode((v) => !v)}
          onRequestGps={requestGps}
          tieTimerSec={tieTimerSec}
          setTieTimerSec={setTieTimerSec}
          isOnline={Boolean(db)}
          onOpenProfile={() => setShowProfile(true)}
          onOpenSettings={() => setShowSettings(true)}
          onNavigate={(target) => setScreen(target)}
          onStartBattle={handleStartBattle}
        />
      )}

      {screen === 'vault' && user && (
        <VaultScreen
          user={user}
          onEquipPrimary={(id) => {
            saveAccountUpdate({ ...user, equippedGun: id });
            showToast('🔫 Gun 1 (Primary) Updated!');
          }}
          onEquipSecondary={(id) => {
            saveAccountUpdate({ ...user, secondaryGun: id });
            showToast('🔫 Gun 2 (Secondary) Updated!');
          }}
          onEquipSkin={(skinId) => {
            saveAccountUpdate({ ...user, equippedSkin: skinId });
            showToast('🎨 Skin Applied!');
          }}
          onTestSound={(catKey) => playRealGunshot(catKey, settings.volume)}
          onBack={() => setScreen('lobby')}
        />
      )}

      {screen === 'custom' && user && (
        <CustomRoomScreen
          roomCode={roomCode}
          setRoomCode={setRoomCode}
          teamNames={teamNames}
          setTeamNames={setTeamNames}
          myTeam={myTeam}
          setMyTeam={setMyTeam}
          friendlyFire={friendlyFire}
          setFriendlyFire={setFriendlyFire}
          tieTimerSec={tieTimerSec}
          setTieTimerSec={setTieTimerSec}
          bluePlayers={bluePlayers}
          redPlayers={redPlayers}
          waitingList={waitingList}
          hostCoords={gpsCoords}
          onAddToWaiting={addToWaiting}
          onMovePlayer={movePlayer}
          onRemovePlayer={removePlayer}
          onRandomize={randomizeWaiting}
          onShareInvite={shareInvite}
          onStartGame={handleStartBattle}
          onBack={() => setScreen('lobby')}
        />
      )}

      {screen === 'maps' && user && (
        <BattlefieldMapScreen
          coords={gpsCoords}
          gpsStatus={gpsStatus}
          players={mapPlayers}
          villageMode={villageMode}
          onToggleVillage={() => setVillageMode((v) => !v)}
          onRequestAccess={requestGps}
          onShareCoords={() => shareInvite('red')}
          onBack={() => setScreen('lobby')}
        />
      )}

      {screen === 'social' && user && (
        <SocialScreen
          user={user}
          roomCode={roomCode}
          teamNames={teamNames}
          onDirectInvite={directInvite}
          onShareInvite={shareInvite}
          onBack={() => setScreen('lobby')}
        />
      )}

      {screen === 'game' && user && (
        <BattleArena
          user={user}
          primaryGun={primaryGun}
          secondaryGun={secondaryGun}
          skin={activeSkin}
          roomCode={roomCode}
          teamNames={teamNames}
          myTeam={myTeam}
          friendlyFire={friendlyFire}
          tieTimerSec={tieTimerSec}
          settings={settings}
          gpsCoords={gpsCoords}
          villageMode={villageMode}
          onToggleVillage={() => setVillageMode((v) => !v)}
          onRequestGps={requestGps}
          liveRoomPlayers={liveRoomPlayers}
          blueRoster={bluePlayers}
          redRoster={redPlayers}
          onMatchFinish={handleMatchFinish}
          onExit={() => setScreen('lobby')}
        />
      )}

      {showProfile && user && (
        <ProfileHistoryModal
          user={user}
          level={userLevel}
          onClose={() => setShowProfile(false)}
        />
      )}

      {showSettings && (
        <SettingsModal
          settings={settings}
          setSettings={setSettings}
          onClose={() => setShowSettings(false)}
          onLogout={handleLogout}
        />
      )}
    </>
  );
}
