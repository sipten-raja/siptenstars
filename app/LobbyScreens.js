'use client';

import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowLeftRight,
  ChevronLeft,
  ChevronsLeft,
  ChevronsRight,
  Clock,
  Copy,
  Crosshair,
  Diamond,
  Edit3,
  Lock,
  Radio,
  Shuffle,
  Sliders,
  Trophy,
  UserPlus,
  Volume2,
  X,
} from 'lucide-react';
import { GUNS, SKINS, RealGpsMap, getDistanceMeters } from './gameData';
import { createVaultViewerEngine } from './ThreeGraphicsEngine';
import { RealisticGunArt } from './VisualAssets';

// =========================================================================
// SCREEN 04: EXACT "GUN SELECTION" UI (MATCHES REFERENCE SCREENSHOT + 3D .GLB)
// =========================================================================
export function VaultScreen({
  user,
  onEquipPrimary,
  onEquipSecondary,
  onTestSound,
  onBack,
}) {
  const initialIdx = Math.max(
    0,
    GUNS.findIndex((g) => g.id === (user.equippedGun || 'cby90'))
  );
  const [selectedIdx, setSelectedIdx] = useState(initialIdx);
  const viewerRef = useRef(null);

  const previewGun = GUNS[selectedIdx] || GUNS[0];
  const activeSkin = SKINS.find((s) => s.id === (user.equippedSkin || 'steel')) || SKINS[0];

  const isUnlocked = user.wins >= previewGun.unlockWins;
  const isPrimary = user.equippedGun === previewGun.id;
  const isSecondary = (user.secondaryGun || 'deagle') === previewGun.id;
  const unlockedCount = GUNS.filter((g) => user.wins >= g.unlockWins).length;

  // Mount Live 3D .GLB Gun from public/models/<gun.id>.glb
  useEffect(() => {
    const el = viewerRef.current;
    if (!el) return;
    const viewer = createVaultViewerEngine({
      container: el,
      gun: previewGun,
      skin: activeSkin,
      quality: 'medium',
    });
    return () => viewer.dispose();
  }, [previewGun, activeSkin]);

  const prevGun = () => setSelectedIdx((i) => (i - 1 + GUNS.length) % GUNS.length);
  const nextGun = () => setSelectedIdx((i) => (i + 1) % GUNS.length);

  const powerPct = Math.min(100, Math.round((previewGun.damage / 190) * 100));
  const accPct = previewGun.accuracy;
  const ratePct = Math.min(100, Math.max(18, Math.round((1150 - previewGun.fireRate) / 10.6)));
  const scopePct = Math.min(100, Math.round(((previewGun.maxZoom || previewGun.zoom) / 8.5) * 100));

  return (
    <div
      className="relative h-screen w-screen overflow-hidden text-white flex flex-col justify-between select-none"
      style={{
        background:
          'radial-gradient(ellipse at 50% 45%, #55504a 0%, #2a2724 38%, #141312 72%, #09090a 100%)',
      }}
    >
      {/* Warm Copper/Orange & Studio Bokeh Glow (Matches Gun Selection Reference Background!) */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 88% 58%, rgba(210,115,45,0.42) 0%, transparent 32%), radial-gradient(circle at 38% 36%, rgba(255,255,255,0.12) 0%, transparent 28%), radial-gradient(circle at 18% 72%, rgba(160,130,100,0.22) 0%, transparent 30%)',
        }}
      />

      {/* TOP BAR (Exact Red Back Box + Player + Flag + GUN SELECTION + Right Gems/Wins) */}
      <header className="relative z-30 h-12 bg-black/50 border-b border-white/10 flex items-center justify-between pr-4">
        <div className="flex items-center h-full">
          <button
            onClick={onBack}
            className="w-12 h-full bg-[#cf1717] hover:bg-red-600 flex items-center justify-center active:scale-95 transition shrink-0"
            title="Back"
          >
            <ChevronLeft className="w-7 h-7 text-white stroke-[3]" />
          </button>

          <div className="flex items-center gap-2.5 px-3 h-full bg-zinc-900/70 border-r border-white/10">
            <div className="w-8 h-8 rounded-sm bg-gradient-to-br from-amber-300 to-amber-700 text-black font-black text-xs flex items-center justify-center">
              {user.username.slice(0, 2).toUpperCase()}
            </div>
            <span className="text-xs sm:text-sm font-bold tracking-wider uppercase text-zinc-200 max-w-[105px] truncate">
              {user.username}
            </span>
            <div className="w-7 h-4 rounded-[1px] overflow-hidden border border-white/30 flex flex-col shrink-0">
              <div className="flex-1 bg-[#FF9933]" />
              <div className="flex-1 bg-white flex items-center justify-center">
                <div className="w-1 h-1 rounded-full bg-[#000080]" />
              </div>
              <div className="flex-1 bg-[#138808]" />
            </div>
          </div>

          <div className="h-full px-4 bg-black/85 flex items-center">
            <h1 className="text-base sm:text-xl font-extrabold tracking-widest uppercase text-white">
              GUN SELECTION
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-4 text-xs sm:text-sm font-extrabold font-mono">
          <span className="flex items-center gap-1.5 text-sky-300">
            <Diamond className="w-4 h-4 fill-sky-400 text-sky-200" /> {user.wins}
          </span>
          <span className="flex items-center gap-1.5 text-amber-300">
            <Trophy className="w-4 h-4 text-amber-400" /> {unlockedCount}/{GUNS.length}
          </span>
        </div>
      </header>

      {/* CENTER STAGE */}
      <main className="relative flex-1 w-full">
        {/* Interactive 3D .GLB Gun Canvas */}
        <div
          ref={viewerRef}
          className="absolute inset-0 z-10 w-full h-full cursor-grab active:cursor-grabbing touch-none"
        />

        {/* Translucent Center Padlock When Gun Is Locked */}
        {!isUnlocked && (
          <div className="absolute inset-0 z-20 flex items-center justify-center pointer-events-none">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl bg-white/35 backdrop-blur-sm border border-white/40 flex items-center justify-center shadow-2xl">
              <Lock className="w-9 h-9 sm:w-11 sm:h-11 text-black/80 stroke-[2.5]" />
            </div>
          </div>
        )}

        {/* LEFT "SPECIFICATIONS" BOX (Exact Yellow Bars!) */}
        <div className="absolute top-4 left-4 z-20 w-44 sm:w-56 bg-black/30 backdrop-blur-[2px] border border-white/10 p-3 sm:p-4">
          <h2 className="text-lg sm:text-2xl font-black tracking-wider uppercase text-white leading-none mb-3">
            SPECIFICATIONS
          </h2>

          <div className="space-y-2.5">
            {[
              { label: 'POWER', pct: powerPct },
              { label: 'ACCURACY', pct: accPct },
              { label: 'FIRE RATE', pct: ratePct },
              { label: 'SCOPE', pct: scopePct },
            ].map((stat) => (
              <div key={stat.label}>
                <p className="text-[9px] sm:text-[10px] font-extrabold tracking-widest text-zinc-200 uppercase mb-1">
                  {stat.label}
                </p>
                <div className="w-full h-2 bg-black/75 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-[#d49400] to-[#facc15] transition-all duration-300"
                    style={{ width: `${stat.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <button
            onClick={() => onTestSound(previewGun.catKey)}
            className="mt-3 w-full py-1.5 bg-black/45 hover:bg-white/15 border border-white/15 text-[10px] font-black tracking-widest flex items-center justify-center gap-1.5 active:scale-95 transition"
            title="Test Gun Sound"
          >
            <Volume2 className="w-3.5 h-3.5 text-amber-400" /> SOUND
          </button>
        </div>

        {/* LEFT & RIGHT << >> ARROWS */}
        <button
          onClick={prevGun}
          className="absolute left-4 sm:left-16 top-1/2 -translate-y-1/2 z-20 p-2 text-white/85 hover:text-white active:scale-90 transition"
        >
          <ChevronsLeft className="w-10 h-10 sm:w-12 sm:h-12 stroke-[2.4]" />
        </button>

        <button
          onClick={nextGun}
          className="absolute right-4 sm:right-16 top-1/2 -translate-y-1/2 z-20 p-2 text-white/85 hover:text-white active:scale-90 transition"
        >
          <ChevronsRight className="w-10 h-10 sm:w-12 sm:h-12 stroke-[2.4]" />
        </button>

        {/* BOTTOM-RIGHT WHITE/RED ACTION BUTTON (Exact "BUY $ 1000" Styling!) */}
        <div className="absolute bottom-4 right-4 sm:right-6 z-20 flex flex-col items-end gap-1.5">
          {isUnlocked ? (
            <>
              <button
                onClick={() => onEquipPrimary(previewGun.id)}
                className="min-w-[195px] sm:min-w-[225px] px-5 py-2.5 bg-white hover:bg-zinc-100 shadow-[0_8px_24px_rgba(0,0,0,0.7)] active:scale-95 transition flex items-center justify-center gap-3"
              >
                <span className="text-xl sm:text-2xl font-black tracking-wider text-[#d11a1a]">
                  {isPrimary ? 'EQUIPPED' : 'EQUIP'}
                </span>
                <span className="text-sm sm:text-base font-black text-black">GUN 1</span>
              </button>

              <button
                onClick={() => onEquipSecondary(previewGun.id)}
                className={`px-3.5 py-1 text-[10px] font-black tracking-wider border transition active:scale-95 ${
                  isSecondary
                    ? 'bg-[#facc15] text-black border-yellow-200'
                    : 'bg-black/65 text-zinc-200 border-white/25 hover:border-[#facc15]'
                }`}
              >
                {isSecondary ? '✓ GUN 2' : 'SET GUN 2'}
              </button>
            </>
          ) : (
            <div className="min-w-[205px] sm:min-w-[235px] px-5 py-2.5 bg-white shadow-[0_8px_24px_rgba(0,0,0,0.7)] flex items-center justify-center gap-3">
              <span className="text-lg sm:text-xl font-black tracking-wider text-[#d11a1a]">
                LOCKED
              </span>
              <span className="text-sm sm:text-base font-black text-black">
                {previewGun.unlockWins} WINS
              </span>
            </div>
          )}
        </div>
      </main>

      {/* BOTTOM HORIZONTAL GUN THUMBNAIL STRIP (Exact Reference Boxes + Yellow Highlight!) */}
      <footer className="relative z-30 bg-black/35 px-3 py-2.5">
        <div className="flex gap-2.5 overflow-x-auto pb-0.5">
          {GUNS.map((g, idx) => {
            const open = user.wins >= g.unlockWins;
            const selected = idx === selectedIdx;
            const eqTag =
              user.equippedGun === g.id
                ? 'G1'
                : (user.secondaryGun || 'deagle') === g.id
                ? 'G2'
                : null;

            return (
              <button
                key={g.id}
                onClick={() => setSelectedIdx(idx)}
                className={`relative shrink-0 w-40 sm:w-48 h-24 p-2 transition flex flex-col items-center justify-center ${
                  selected
                    ? 'bg-zinc-800/80 border-2 border-[#facc15] shadow-[0_0_16px_rgba(250,204,21,0.35)]'
                    : 'bg-black/45 border border-white/25 hover:border-white/55'
                }`}
              >
                <RealisticGunArt
                  style={g.style}
                  accent={open ? '#facc15' : '#64748b'}
                  skinHex="#3f3f46"
                  className={`w-full h-16 ${!open ? 'opacity-65' : ''}`}
                />
                <span className="text-[9px] font-extrabold tracking-wider text-zinc-200 truncate max-w-full">
                  {g.name}
                </span>

                {eqTag && (
                  <span className="absolute top-1.5 left-1.5 text-[8px] font-black bg-[#facc15] text-black px-1.5 py-0.5">
                    {eqTag}
                  </span>
                )}

                {!open && (
                  <span className="absolute bottom-1.5 right-1.5">
                    <Lock className="w-4 h-4 fill-white text-black" />
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </footer>
    </div>
  );
}

// =========================================================================
// SCREEN 06: CUSTOM ROOM (UID Gather + Editable Team Names + Host Assign + 2KM Check!)
// =========================================================================
export function CustomRoomScreen({
  roomCode,
  setRoomCode,
  teamNames,
  setTeamNames,
  myTeam,
  setMyTeam,
  friendlyFire,
  setFriendlyFire,
  tieTimerSec,
  setTieTimerSec,
  bluePlayers,
  redPlayers,
  waitingList,
  hostCoords,
  onAddToWaiting,
  onMovePlayer,
  onRemovePlayer,
  onRandomize,
  onShareInvite,
  onStartGame,
  onBack,
}) {
  const [uidText, setUidText] = useState('');
  const [editingNames, setEditingNames] = useState(false);

  const checkDistance = (player) => {
    if (!hostCoords || !player.lat || !player.lng) return null;
    return getDistanceMeters(hostCoords.lat, hostCoords.lng, player.lat, player.lng);
  };

  const outOfRangePlayers = [...bluePlayers, ...redPlayers].filter((p) => {
    const d = checkDistance(p);
    return d !== null && d > 2000;
  });

  return (
    <div className="relative min-h-screen w-screen text-white flex flex-col overflow-x-hidden bg-gradient-to-br from-[#140a2b] via-[#09121a] to-[#061f18]">
      <header className="flex flex-wrap items-center justify-between gap-2 px-3 md:px-5 py-3 bg-black/75 border-b border-white/10 backdrop-blur-md z-20">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-900 border border-white/15 text-xs font-black active:scale-95"
          >
            <ArrowLeft className="w-4 h-4" /> LOBBY
          </button>
          <div>
            <h1 className="text-lg md:text-2xl font-black italic tracking-wider text-purple-200">
              CUSTOM ROOM <span className="text-emerald-400">({bluePlayers.length}V{redPlayers.length})</span>
            </h1>
            <p className="text-[10px] font-bold text-emerald-400 flex items-center gap-1">
              <Radio className="w-3 h-3" /> 2 KM MAX RANGE — Sirf Apne Gao / Basti / Room Ke Players
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center bg-black border border-purple-400/50 rounded-lg px-2.5 py-1 gap-1.5">
            <span className="text-[10px] text-zinc-400 font-bold">ROOM #</span>
            <input
              value={roomCode}
              onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
              className="w-16 bg-transparent text-xs font-mono font-black text-emerald-300 outline-none"
            />
          </div>

          <button
            onClick={() => setEditingNames((v) => !v)}
            className="px-2.5 py-1.5 rounded-lg bg-zinc-900 border border-white/20 text-[10px] font-black flex items-center gap-1"
          >
            <Edit3 className="w-3.5 h-3.5 text-emerald-400" />
            {editingNames ? 'SAVE NAMES' : 'EDIT TEAM NAMES'}
          </button>

          <button
            onClick={() => setFriendlyFire((f) => !f)}
            className={`px-2.5 py-1.5 rounded-lg text-[10px] font-black border ${
              !friendlyFire
                ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300'
                : 'bg-red-500/20 border-red-400 text-red-300'
            }`}
          >
            FRIENDLY FIRE: {friendlyFire ? 'ON' : 'OFF ✓'}
          </button>
        </div>
      </header>

      {outOfRangePlayers.length > 0 && (
        <div className="mx-4 mt-3 p-3 rounded-xl bg-red-600/25 border border-red-500 flex items-center gap-2 text-xs font-bold text-red-200">
          <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
          <span>
            2 KM Geofence Alert: {outOfRangePlayers.map((p) => p.name).join(', ')} 2 km se zyada dur
            hain!
          </span>
        </div>
      )}

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-4 p-3 md:p-5 items-stretch">
        <div className="lg:col-span-4 relative bg-blue-950/40 border-2 border-blue-500/50 rounded-2xl p-4 overflow-hidden flex flex-col justify-between">
          <span className="absolute -bottom-8 -left-3 text-[130px] font-black italic text-blue-400/10 pointer-events-none select-none">
            01
          </span>
          <div className="z-10">
            <div className="flex items-center justify-between gap-2 mb-3">
              {editingNames ? (
                <input
                  value={teamNames.blue}
                  onChange={(e) => setTeamNames((t) => ({ ...t, blue: e.target.value.toUpperCase() }))}
                  className="bg-black/80 border border-blue-400 rounded px-2 py-1 text-sm font-black text-blue-200 w-40 outline-none"
                />
              ) : (
                <h2 className="text-xl font-black italic text-blue-300">
                  {teamNames.blue} <span className="text-xs text-white/70">({bluePlayers.length})</span>
                </h2>
              )}
              <div className="flex gap-1.5">
                {myTeam !== 'blue' && (
                  <button
                    onClick={() => setMyTeam('blue')}
                    className="px-2.5 py-1 rounded bg-blue-600 text-white text-[10px] font-black"
                  >
                    JOIN
                  </button>
                )}
                <button
                  onClick={() => onShareInvite('blue')}
                  className="px-2.5 py-1 rounded bg-black/70 border border-blue-400/60 text-[10px] font-bold text-blue-200"
                >
                  SHARE
                </button>
              </div>
            </div>

            <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
              {bluePlayers.map((p) => {
                const dist = checkDistance(p);
                const tooFar = dist !== null && dist > 2000;
                return (
                  <div
                    key={p.uid}
                    className={`bg-black/70 border px-3 py-2 rounded-xl flex items-center justify-between gap-2 text-xs font-bold ${
                      tooFar ? 'border-red-500' : 'border-blue-500/40'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="truncate text-white">
                        {p.name}{' '}
                        <span className="text-[10px] font-mono text-zinc-400">#{p.uid}</span>
                      </p>
                      <p className="text-[9px] text-emerald-400">
                        {dist === null
                          ? 'BLUE TEAM • 3 Medkits'
                          : tooFar
                          ? `⚠ ${(dist / 1000).toFixed(1)} km (OUT)`
                          : `✓ ${dist}m away`}
                      </p>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        onClick={() => onMovePlayer(p.uid, 'blue', 'red')}
                        className="px-2 py-1 rounded bg-red-600/80 hover:bg-red-500 text-[9px] font-black flex items-center gap-0.5"
                      >
                        <ArrowLeftRight className="w-3 h-3" /> RED
                      </button>
                      {!p.isSelf && (
                        <button
                          onClick={() => onRemovePlayer(p.uid, 'blue')}
                          className="p-1 rounded bg-zinc-800 text-zinc-400 hover:text-red-400"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="lg:col-span-4 bg-gradient-to-b from-purple-900/35 via-zinc-950/90 to-black/95 border-2 border-emerald-400/50 rounded-2xl p-4 flex flex-col justify-between shadow-2xl">
          <div>
            <p className="text-center text-sm font-black italic tracking-widest text-emerald-300">
              CUSTOM WAITING LOBBY
            </p>
            <p className="text-center text-[10px] text-zinc-400 mt-0.5">
              UID dalo → Sab yahan aayenge → Host Blue ya Red team me bhejega
            </p>

            <div className="flex gap-1.5 mt-3">
              <input
                value={uidText}
                onChange={(e) => setUidText(e.target.value)}
                placeholder="Friend / Enemy ki UID ya Naam..."
                className="flex-1 bg-black border border-white/20 rounded-xl px-3 py-2 text-xs font-mono outline-none focus:border-emerald-400"
              />
              <button
                onClick={() => {
                  if (uidText.trim().length >= 3) {
                    onAddToWaiting(uidText.trim());
                    setUidText('');
                  }
                }}
                className="px-3.5 py-2 rounded-xl bg-emerald-400 text-black font-black text-xs active:scale-95"
              >
                + ADD
              </button>
            </div>

            <div className="space-y-2 mt-3 max-h-44 overflow-y-auto">
              {waitingList.length === 0 ? (
                <div className="border border-dashed border-zinc-700 rounded-xl py-7 text-center text-[11px] text-zinc-500">
                  Waiting List khali hai — UID add karo
                </div>
              ) : (
                waitingList.map((w) => (
                  <div
                    key={w.uid}
                    className="bg-zinc-900 border border-emerald-400/40 rounded-xl px-2.5 py-2 flex items-center justify-between text-xs font-black"
                  >
                    <button
                      onClick={() => onMovePlayer(w.uid, 'waiting', 'blue')}
                      className="px-2.5 py-1 rounded bg-blue-600 text-white text-[10px] active:scale-95"
                    >
                      ◀ BLUE
                    </button>
                    <span className="truncate mx-2 text-white">{w.name}</span>
                    <button
                      onClick={() => onMovePlayer(w.uid, 'waiting', 'red')}
                      className="px-2.5 py-1 rounded bg-red-600 text-white text-[10px] active:scale-95"
                    >
                      RED ▶
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="mt-4 space-y-2.5">
            <div className="bg-black/70 border border-white/10 rounded-xl p-2.5 flex items-center justify-between">
              <span className="text-[10px] font-black text-emerald-300 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" /> 1v1 TIE TIMER
              </span>
              <div className="flex gap-1">
                {[60, 120, 180, 300].map((sec) => (
                  <button
                    key={sec}
                    onClick={() => setTieTimerSec(sec)}
                    className={`px-2 py-0.5 rounded text-[10px] font-black ${
                      tieTimerSec === sec ? 'bg-emerald-400 text-black' : 'bg-zinc-800 text-zinc-400'
                    }`}
                  >
                    {sec / 60}m
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={onRandomize}
                className="py-3 rounded-xl bg-zinc-900 border border-zinc-600 text-xs font-black flex items-center justify-center gap-1.5 active:scale-95"
              >
                <Shuffle className="w-4 h-4" /> RANDOMIZE
              </button>
              <button
                onClick={onStartGame}
                disabled={outOfRangePlayers.length > 0}
                className={`py-3 rounded-xl text-xs font-black italic tracking-wider transition ${
                  outOfRangePlayers.length > 0
                    ? 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
                    : 'bg-gradient-to-r from-purple-600 to-emerald-400 text-black shadow-[0_0_24px_rgba(16,185,129,0.5)] active:scale-95'
                }`}
              >
                START BATTLE
              </button>
            </div>
          </div>
        </div>

        <div className="lg:col-span-4 relative bg-red-950/35 border-2 border-red-500/50 rounded-2xl p-4 overflow-hidden flex flex-col justify-between">
          <span className="absolute -bottom-8 -right-3 text-[130px] font-black italic text-red-500/10 pointer-events-none select-none">
            02
          </span>
          <div className="z-10">
            <div className="flex items-center justify-between gap-2 mb-3">
              {editingNames ? (
                <input
                  value={teamNames.red}
                  onChange={(e) => setTeamNames((t) => ({ ...t, red: e.target.value.toUpperCase() }))}
                  className="bg-black/80 border border-red-400 rounded px-2 py-1 text-sm font-black text-red-200 w-40 outline-none"
                />
              ) : (
                <h2 className="text-xl font-black italic text-red-400">
                  {teamNames.red} <span className="text-xs text-white/70">({redPlayers.length})</span>
                </h2>
              )}
              <div className="flex gap-1.5">
                {myTeam !== 'red' && (
                  <button
                    onClick={() => setMyTeam('red')}
                    className="px-2.5 py-1 rounded bg-red-600 text-white text-[10px] font-black"
                  >
                    JOIN
                  </button>
                )}
                <button
                  onClick={() => onShareInvite('red')}
                  className="px-2.5 py-1 rounded bg-black/70 border border-red-400/60 text-[10px] font-bold text-red-200"
                >
                  SHARE
                </button>
              </div>
            </div>

            <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
              {redPlayers.length === 0 ? (
                <div className="border border-dashed border-red-500/40 rounded-xl p-5 text-center text-xs text-red-300/70">
                  Dushman players ko Waiting Lobby se RED me bhejo ya SHARE dabao!
                </div>
              ) : (
                redPlayers.map((p) => {
                  const dist = checkDistance(p);
                  const tooFar = dist !== null && dist > 2000;
                  return (
                    <div
                      key={p.uid}
                      className={`bg-black/70 border px-3 py-2 rounded-xl flex items-center justify-between gap-2 text-xs font-bold ${
                        tooFar ? 'border-amber-400' : 'border-red-500/40'
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="truncate text-white">
                          {p.name}{' '}
                          <span className="text-[10px] font-mono text-zinc-400">#{p.uid}</span>
                        </p>
                        <p className="text-[9px] text-red-300">
                          {dist === null
                            ? 'RED TEAM • 300 HP'
                            : tooFar
                            ? `⚠ ${(dist / 1000).toFixed(1)} km (OUT)`
                            : `✓ ${dist}m away`}
                        </p>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          onClick={() => onMovePlayer(p.uid, 'red', 'blue')}
                          className="px-2 py-1 rounded bg-blue-600/80 hover:bg-blue-500 text-[9px] font-black flex items-center gap-0.5"
                        >
                          <ArrowLeftRight className="w-3 h-3" /> BLUE
                        </button>
                        {!p.isSelf && (
                          <button
                            onClick={() => onRemovePlayer(p.uid, 'red')}
                            className="p-1 rounded bg-zinc-800 text-zinc-400 hover:text-red-400"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// =========================================================================
// SCREEN 05: BATTLEFIELD GPS MAP
// =========================================================================
export function BattlefieldMapScreen({
  coords,
  gpsStatus,
  players,
  villageMode,
  onToggleVillage,
  onRequestAccess,
  onShareCoords,
  onBack,
}) {
  const [showAllies, setShowAllies] = useState(true);
  const [showEnemies, setShowEnemies] = useState(true);

  return (
    <div className="min-h-screen w-screen bg-[#070a0f] text-white flex flex-col">
      <header className="flex items-center justify-between px-4 py-3 bg-black/80 border-b border-white/10">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-900 border border-white/15 text-xs font-black"
          >
            <ArrowLeft className="w-4 h-4" /> LOBBY
          </button>
          <h1 className="text-lg font-black italic tracking-wider">
            BATTLEFIELD <span className="text-emerald-400">GPS MAP</span>
          </h1>
        </div>
        <span className="text-[10px] font-black px-2.5 py-1 rounded bg-emerald-500/15 border border-emerald-400/40 text-emerald-300">
          MAX ZONE: 2.0 KM • {gpsStatus}
        </span>
      </header>

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-3 p-3 md:p-4">
        <div className="lg:col-span-3 bg-[#0d1118] border border-zinc-800 rounded-2xl p-4 flex flex-col justify-between gap-4">
          <div className="space-y-4">
            <div>
              <p className="text-[10px] font-bold text-zinc-400 uppercase mb-2">Map Scale</p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => villageMode && onToggleVillage()}
                  className={`py-2 rounded-xl text-xs font-black border ${
                    !villageMode
                      ? 'bg-emerald-500 text-black border-emerald-400'
                      : 'bg-black/50 border-zinc-700 text-zinc-400'
                  }`}
                >
                  🏠 ROOM
                </button>
                <button
                  onClick={() => !villageMode && onToggleVillage()}
                  className={`py-2 rounded-xl text-xs font-black border ${
                    villageMode
                      ? 'bg-emerald-500 text-black border-emerald-400'
                      : 'bg-black/50 border-zinc-700 text-zinc-400'
                  }`}
                >
                  🌍 GAO (2KM)
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-[10px] font-bold text-zinc-400 uppercase">Markers</p>
              <button
                onClick={() => setShowAllies((v) => !v)}
                className="w-full flex items-center justify-between bg-black/50 border border-zinc-800 rounded-xl px-3 py-2.5 text-xs font-bold"
              >
                <span className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-sky-500" /> Blue Squad
                </span>
                <span className={showAllies ? 'text-emerald-400' : 'text-zinc-600'}>
                  {showAllies ? 'ON ✓' : 'OFF'}
                </span>
              </button>

              <button
                onClick={() => setShowEnemies((v) => !v)}
                className="w-full flex items-center justify-between bg-black/50 border border-zinc-800 rounded-xl px-3 py-2.5 text-xs font-bold"
              >
                <span className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-red-500" /> Red Enemies
                </span>
                <span className={showEnemies ? 'text-emerald-400' : 'text-zinc-600'}>
                  {showEnemies ? 'ON ✓' : 'OFF'}
                </span>
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <button
              onClick={onRequestAccess}
              className="w-full py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-xs font-black"
            >
              📡 REFRESH GPS
            </button>
            <button
              onClick={onShareCoords}
              className="w-full py-2.5 rounded-xl bg-emerald-400 text-black text-xs font-black"
            >
              🔗 SHARE BATTLE ZONE
            </button>
          </div>
        </div>

        <div className="lg:col-span-9 min-h-[380px]">
          <RealGpsMap
            coords={coords}
            players={players}
            fullHeight={true}
            villageMode={villageMode}
            showAllies={showAllies}
            showEnemies={showEnemies}
            onToggleVillage={onToggleVillage}
            onRequestAccess={onRequestAccess}
          />
        </div>
      </div>
    </div>
  );
}

// =========================================================================
// SCREEN 07: FRIENDS & SQUAD
// =========================================================================
export function SocialScreen({ user, roomCode, teamNames, onDirectInvite, onShareInvite, onBack }) {
  const [searchUid, setSearchUid] = useState('');

  return (
    <div className="min-h-screen w-screen bg-gradient-to-br from-[#140a2b] via-[#090d14] to-[#061f18] text-white flex flex-col">
      <header className="flex items-center gap-3 px-4 py-3 bg-black/75 border-b border-white/10">
        <button
          onClick={onBack}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-900 border border-white/15 text-xs font-black"
        >
          <ArrowLeft className="w-4 h-4" /> LOBBY
        </button>
        <h1 className="text-lg font-black italic tracking-wider">
          FRIENDS & <span className="text-emerald-400">SQUAD</span>
        </h1>
      </header>

      <div className="max-w-2xl w-full mx-auto p-4 space-y-4">
        <div className="bg-black/80 border border-purple-400/40 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[10px] font-black tracking-widest text-emerald-400">
              YOUR PERMANENT PLAYER ID
            </p>
            <h2 className="text-2xl font-mono font-black mt-0.5">UID: {user.uid}</h2>
            <p className="text-xs text-zinc-400">
              Apne dosto ko ye UID do taki wo tumhe Custom Room me bula sakein
            </p>
          </div>
          <button
            onClick={() => navigator.clipboard?.writeText(user.uid)}
            className="px-4 py-2.5 rounded-xl bg-emerald-400 text-black font-black text-xs flex items-center gap-1.5 active:scale-95"
          >
            <Copy className="w-4 h-4" /> COPY UID
          </button>
        </div>

        <div className="bg-black/80 border border-white/15 rounded-2xl p-5 space-y-3">
          <h3 className="text-xs font-black tracking-widest uppercase text-purple-300 flex items-center gap-1.5">
            <UserPlus className="w-4 h-4" /> INVITE TO ROOM #{roomCode}
          </h3>
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              value={searchUid}
              onChange={(e) => setSearchUid(e.target.value)}
              placeholder="Player ki 8-Digit UID ya Naam dalo..."
              className="flex-1 bg-zinc-950 border border-zinc-700 rounded-xl px-3.5 py-2.5 text-sm font-mono outline-none focus:border-emerald-400"
            />
            <button
              onClick={() => {
                if (searchUid.trim().length >= 3) {
                  onDirectInvite(searchUid.trim(), 'blue');
                  setSearchUid('');
                }
              }}
              className="px-4 py-2.5 rounded-xl bg-blue-600 text-white font-black text-xs"
            >
              + {teamNames.blue}
            </button>
            <button
              onClick={() => {
                if (searchUid.trim().length >= 3) {
                  onDirectInvite(searchUid.trim(), 'red');
                  setSearchUid('');
                }
              }}
              className="px-4 py-2.5 rounded-xl bg-red-600 text-white font-black text-xs"
            >
              + {teamNames.red}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2">
            <button
              onClick={() => onShareInvite('blue')}
              className="py-2.5 rounded-xl bg-zinc-900 border border-blue-500/40 text-xs font-bold text-blue-300"
            >
              📤 WHATSAPP INVITE ({teamNames.blue})
            </button>
            <button
              onClick={() => onShareInvite('red')}
              className="py-2.5 rounded-xl bg-zinc-900 border border-red-500/40 text-xs font-bold text-red-300"
            >
              📤 WHATSAPP INVITE ({teamNames.red})
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// =========================================================================
// SCREENS 03 & 09: PROFILE + MATCH HISTORY POPUP
// =========================================================================
export function ProfileHistoryModal({ user, level, onClose }) {
  const [filter, setFilter] = useState('ALL');
  const history = user.history || [];
  const filters = ['ALL', ...new Set(['1v2', '2v2', '6v6', '8v12', ...history.map((h) => h.format)])];
  const filtered = history.filter((h) => filter === 'ALL' || h.format === filter);
  const totalGames = (user.wins || 0) + (user.losses || 0) + (user.ties || 0);
  const winRate = totalGames > 0 ? Math.round((user.wins / totalGames) * 100) : 0;

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3">
      <div className="w-full max-w-xl bg-[#0c0e13] border-2 border-purple-500/70 rounded-2xl p-5 shadow-2xl max-h-[90vh] overflow-y-auto text-white">
        <div className="flex justify-between items-start border-b border-zinc-800 pb-3">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-emerald-400 flex flex-col items-center justify-center text-black font-black">
              <span className="text-[8px]">LVL</span>
              <span className="text-xl leading-none">{level}</span>
            </div>
            <div>
              <h2 className="text-xl font-black">{user.username}</h2>
              <p className="text-xs font-mono text-zinc-400">
                UID: <span className="text-emerald-400">{user.uid}</span> • {user.email}
              </p>
            </div>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-lg bg-zinc-800 flex items-center justify-center">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-4 gap-2 mt-4">
          <div className="bg-emerald-500/10 border border-emerald-500/40 rounded-xl p-2.5 text-center">
            <p className="text-[9px] text-emerald-300 font-bold">WINS</p>
            <p className="text-xl font-black text-emerald-400">{user.wins || 0}</p>
          </div>
          <div className="bg-red-500/10 border border-red-500/40 rounded-xl p-2.5 text-center">
            <p className="text-[9px] text-red-300 font-bold">LOSSES</p>
            <p className="text-xl font-black text-red-400">{user.losses || 0}</p>
          </div>
          <div className="bg-purple-500/10 border border-purple-500/40 rounded-xl p-2.5 text-center">
            <p className="text-[9px] text-purple-300 font-bold">TIES</p>
            <p className="text-xl font-black text-purple-400">{user.ties || 0}</p>
          </div>
          <div className="bg-cyan-500/10 border border-cyan-500/40 rounded-xl p-2.5 text-center">
            <p className="text-[9px] text-cyan-300 font-bold">WIN %</p>
            <p className="text-xl font-black text-cyan-400">{winRate}%</p>
          </div>
        </div>

        <div className="mt-4">
          <p className="text-[10px] font-bold text-zinc-400 uppercase mb-2">
            Match History Filters (1v2 / 2v2 / 6v6 / 8v12)
          </p>
          <div className="flex flex-wrap gap-1.5">
            {filters.map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-2.5 py-1 rounded-lg text-[10px] font-black border ${
                  filter === f
                    ? 'bg-emerald-400 text-black border-emerald-200'
                    : 'bg-zinc-900 text-zinc-400 border-zinc-800'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-3 space-y-2 max-h-56 overflow-y-auto">
          {filtered.length === 0 ? (
            <p className="text-xs text-zinc-500 text-center py-6">
              Is filter me abhi koi match record nahi hai.
            </p>
          ) : (
            filtered.map((m) => (
              <div
                key={m.id}
                className="flex justify-between items-center bg-black/60 border border-zinc-800 rounded-xl px-3.5 py-2.5 text-xs"
              >
                <div>
                  <span
                    className={`font-black px-2 py-0.5 rounded mr-2 ${
                      m.result === 'WIN'
                        ? 'bg-emerald-500 text-black'
                        : m.result === 'TIE'
                        ? 'bg-purple-400 text-black'
                        : 'bg-red-600 text-white'
                    }`}
                  >
                    {m.result}
                  </span>
                  <span className="font-bold">{m.teamSize}</span>
                </div>
                <span className="text-zinc-400 font-mono text-[11px]">
                  {m.kills} Hits • {m.date}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

// =========================================================================
// SCREEN 10: SETTINGS MODAL (LOW / MEDIUM / HIGH / ULTRA GRAPHICS)
// =========================================================================
export function SettingsModal({ settings, setSettings, onClose, onLogout }) {
  const activeGfx = ['low', 'medium', 'high', 'ultra'].includes(settings.graphics)
    ? settings.graphics
    : 'medium';

  const tiers = [
    { id: 'low', label: 'LOW', sub: 'Fastest' },
    { id: 'medium', label: 'MEDIUM', sub: 'Balanced' },
    { id: 'high', label: 'HIGH', sub: 'HD HDRI' },
    { id: 'ultra', label: 'ULTRA', sub: 'Max Sharp' },
  ];

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 text-white">
      <div className="w-full max-w-md bg-[#0c0e13] border border-purple-500/40 rounded-2xl p-5 space-y-4">
        <div className="flex justify-between items-center border-b border-zinc-800 pb-3">
          <h2 className="text-lg font-black tracking-widest flex items-center gap-2">
            <Sliders className="w-4 h-4 text-emerald-400" /> SETTINGS
          </h2>
          <button onClick={onClose} className="w-8 h-8 rounded-lg bg-zinc-800 flex items-center justify-center">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div>
          <p className="text-[10px] font-bold text-zinc-400 uppercase mb-1.5">
            3D Graphics Quality (Low-End → High-End Phones)
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {tiers.map((g) => (
              <button
                key={g.id}
                onClick={() => setSettings((s) => ({ ...s, graphics: g.id }))}
                className={`py-2 px-1 rounded-xl border text-center transition ${
                  activeGfx === g.id
                    ? 'bg-emerald-400 border-emerald-200 text-black shadow-lg'
                    : 'bg-zinc-900 border-zinc-800 text-zinc-300 hover:border-zinc-600'
                }`}
              >
                <p className="text-[11px] font-black">{g.label}</p>
                <p
                  className={`text-[8px] font-bold mt-0.5 ${
                    activeGfx === g.id ? 'text-black/75' : 'text-zinc-500'
                  }`}
                >
                  {g.sub}
                </p>
              </button>
            ))}
          </div>
        </div>

        <div>
          <div className="flex justify-between text-[10px] font-bold text-zinc-400 mb-1">
            <span>GUN AUDIO VOLUME</span>
            <span>{Math.round(settings.volume * 100)}%</span>
          </div>
          <input
            type="range"
            min="0"
            max="1"
            step="0.1"
            value={settings.volume}
            onChange={(e) => setSettings((s) => ({ ...s, volume: Number(e.target.value) }))}
            className="w-full accent-emerald-400"
          />
        </div>

        <div>
          <div className="flex justify-between text-[10px] font-bold text-zinc-400 mb-1">
            <span>SCOPE SENSITIVITY</span>
            <span>{settings.sensitivity}%</span>
          </div>
          <input
            type="range"
            min="20"
            max="100"
            value={settings.sensitivity}
            onChange={(e) => setSettings((s) => ({ ...s, sensitivity: Number(e.target.value) }))}
            className="w-full accent-emerald-400"
          />
        </div>

        <div className="flex items-center justify-between bg-black/50 border border-zinc-800 rounded-xl p-3">
          <div>
            <p className="text-xs font-bold">GPS Location Privacy (2KM Zone)</p>
            <p className="text-[10px] text-zinc-500">Sirf active Room ke andar location dikhegi</p>
          </div>
          <button
            onClick={() => setSettings((s) => ({ ...s, shareGps: !s.shareGps }))}
            className={`px-3 py-1 rounded-lg text-[10px] font-black ${
              settings.shareGps ? 'bg-emerald-500 text-black' : 'bg-zinc-800 text-zinc-400'
            }`}
          >
            {settings.shareGps ? 'ACTIVE' : 'HIDDEN'}
          </button>
        </div>

        <button
          onClick={onLogout}
          className="w-full py-2.5 rounded-xl bg-red-950/70 border border-red-600/50 text-xs font-black text-red-300"
        >
          LOGOUT ACCOUNT
        </button>
      </div>
    </div>
  );
}
