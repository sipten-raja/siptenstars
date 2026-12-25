'use client';

import { useState } from 'react';
import {
  Crosshair,
  Home,
  MapPin,
  MessageSquare,
  Send,
  Settings,
  Swords,
  Trophy,
  User,
  Users,
  X,
} from 'lucide-react';
import { GUNS, RealGpsMap } from './gameData';

const BG_CANDIDATES = ['/home.png', '/home.png.png', '/home.jpg', '/home.webp'];

export default function HomeLobby({
  user,
  level,
  primaryGun,
  secondaryGun,
  roomCode,
  blueCount,
  redCount,
  gpsCoords,
  mapPlayers,
  villageMode,
  onToggleVillage,
  onRequestGps,
  isOnline,
  onOpenProfile,
  onOpenSettings,
  onNavigate,
  onStartBattle,
}) {
  const [bgIdx, setBgIdx] = useState(0);
  const [showMapWidget, setShowMapWidget] = useState(false);
  const [showChatBox, setShowChatBox] = useState(false);
  const [chatText, setChatText] = useState('');
  const [messages, setMessages] = useState([
    { id: 1, name: 'HQ', text: '2 KM Zone Active. Ready to deploy!' },
  ]);

  const unlockedCount = GUNS.filter((g) => user.wins >= g.unlockWins).length;
  const xpPct = (user.wins % 2) * 50 + 25;

  const handleSend = (e) => {
    e.preventDefault();
    if (!chatText.trim()) return;
    setMessages((m) =>
      [...m, { id: Date.now(), name: user.username, text: chatText.trim() }].slice(-4)
    );
    setChatText('');
  };

  return (
    <div className="relative h-screen w-screen overflow-hidden text-white flex flex-col justify-between select-none bg-[#0b0618]">
      {/* PERMANENT PURPLE & GREEN + public/home.png */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 20% 25%, rgba(139,92,246,0.55) 0%, rgba(17,12,34,0.92) 45%, #071713 100%), radial-gradient(circle at 82% 75%, rgba(16,185,129,0.45) 0%, transparent 55%)',
          }}
        />
        {bgIdx < BG_CANDIDATES.length && (
          <img
            src={BG_CANDIDATES[bgIdx]}
            alt="Light War AR Home"
            onError={() => setBgIdx((i) => i + 1)}
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
        )}
        <div
          className="absolute inset-0 mix-blend-screen opacity-35"
          style={{
            background:
              'linear-gradient(125deg, rgba(147,51,234,0.65) 0%, rgba(15,23,42,0.1) 48%, rgba(16,185,129,0.65) 100%)',
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0e0720]/70 via-transparent to-[#051a15]/70" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-transparent to-black/75" />
      </div>

      {/* TOP BAR */}
      <header className="relative z-20 flex items-center justify-between px-4 pt-3">
        <button
          onClick={onOpenProfile}
          className="flex items-center gap-2.5 bg-black/55 hover:bg-black/75 border border-purple-400/40 rounded-2xl px-2.5 py-1.5 backdrop-blur-md active:scale-95 transition"
          title="Profile & Match History"
        >
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-purple-500 to-emerald-400 flex flex-col items-center justify-center text-black font-black shadow-md">
            <span className="text-[7px] leading-none">LV</span>
            <span className="text-sm leading-none">{level}</span>
          </div>
          <div className="text-left pr-1">
            <div className="flex items-center gap-1.5">
              <span className="text-xs sm:text-sm font-extrabold tracking-wide">
                {user.username}
              </span>
              <span className="flex items-center gap-0.5 text-[10px] font-black text-emerald-300 bg-emerald-500/20 border border-emerald-400/40 px-1.5 py-0.5 rounded-md">
                <Trophy className="w-3 h-3" /> {user.wins}
              </span>
            </div>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="text-[9px] font-mono text-purple-200/80">#{user.uid}</span>
              <div className="w-14 h-1 bg-white/15 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-purple-400 to-emerald-400"
                  style={{ width: `${xpPct}%` }}
                />
              </div>
            </div>
          </div>
        </button>

        <h1 className="hidden md:block text-xl font-black tracking-[0.25em] text-white/95 drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)]">
          LIGHT WAR <span className="text-emerald-400">AR</span>
        </h1>

        <div className="flex items-center gap-2">
          <div className="hidden sm:flex items-center gap-1.5 bg-black/55 border border-emerald-400/35 px-3 py-2 rounded-xl backdrop-blur-md text-[10px] font-black">
            <span
              className={`w-2 h-2 rounded-full ${
                isOnline ? 'bg-emerald-400 animate-pulse' : 'bg-purple-400'
              }`}
            />
            <span className="text-zinc-200">#{roomCode}</span>
          </div>

          <button
            onClick={() => {
              if (!gpsCoords) onRequestGps();
              setShowMapWidget((v) => !v);
            }}
            className={`w-10 h-10 rounded-xl border backdrop-blur-md flex items-center justify-center active:scale-95 transition ${
              showMapWidget
                ? 'bg-emerald-500 text-black border-emerald-200'
                : 'bg-black/55 hover:bg-emerald-500/30 border-emerald-400/40 text-emerald-300'
            }`}
            title="Satellite GPS Map"
          >
            <MapPin className="w-4 h-4" />
          </button>

          <button
            onClick={onOpenSettings}
            className="w-10 h-10 rounded-xl bg-black/55 hover:bg-purple-600/40 border border-white/20 backdrop-blur-md flex items-center justify-center active:scale-95 transition"
            title="Settings"
          >
            <Settings className="w-4 h-4 text-white" />
          </button>
        </div>
      </header>

      {/* MIDDLE AREA */}
      <main className="relative z-20 flex-1 flex items-center justify-between px-4 pointer-events-none">
        <nav className="pointer-events-auto flex flex-col gap-2.5 bg-black/45 border border-purple-400/30 p-2 rounded-2xl backdrop-blur-md shadow-xl">
          {[
            { id: 'lobby', icon: Home, label: 'Home', active: true },
            { id: 'vault', icon: Crosshair, label: 'Gun Collection', badge: `${unlockedCount}` },
            { id: 'custom', icon: Swords, label: 'Custom Room', badge: `${blueCount}v${redCount}` },
            { id: 'social', icon: Users, label: 'Friends & UID' },
            { id: 'maps', icon: MapPin, label: 'Full GPS Map' },
            { id: 'profile', icon: User, label: 'Profile & Stats' },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => {
                  if (item.id === 'profile') onOpenProfile();
                  else if (item.id !== 'lobby') onNavigate(item.id);
                }}
                title={item.label}
                className={`relative w-12 h-12 rounded-xl flex items-center justify-center transition active:scale-90 ${
                  item.active
                    ? 'bg-gradient-to-br from-purple-600 to-emerald-500 text-white shadow-[0_0_18px_rgba(16,185,129,0.5)]'
                    : 'bg-white/5 hover:bg-purple-500/35 border border-white/10 hover:border-emerald-400/60 text-zinc-200'
                }`}
              >
                <Icon className="w-5 h-5" />
                {item.badge && (
                  <span className="absolute -top-1 -right-1 px-1.5 py-0.5 rounded-md bg-emerald-400 text-black text-[8px] font-black leading-none">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {showMapWidget && (
          <div className="pointer-events-auto absolute top-4 right-4 z-30 w-64 bg-black/85 border border-emerald-400/50 rounded-2xl p-2 backdrop-blur-md shadow-2xl">
            <div className="flex items-center justify-between mb-1.5 px-1">
              <span className="text-[10px] font-black text-emerald-300">2KM SATELLITE GPS</span>
              <button
                onClick={() => setShowMapWidget(false)}
                className="w-5 h-5 rounded bg-white/10 flex items-center justify-center"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
            <RealGpsMap
              coords={gpsCoords}
              players={mapPlayers}
              compact={false}
              villageMode={villageMode}
              onToggleVillage={onToggleVillage}
              onRequestAccess={onRequestGps}
            />
          </div>
        )}

        <div className="pointer-events-auto flex flex-col items-end gap-2.5">
          <button
            onClick={() => onNavigate('vault')}
            title="Open 3D Gun Collection"
            className="flex items-center gap-2.5 bg-black/55 hover:bg-purple-900/50 border border-emerald-400/40 rounded-2xl px-3 py-2 backdrop-blur-md active:scale-95 transition"
          >
            <div className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-400/50 flex items-center justify-center">
              <Crosshair className="w-5 h-5 text-emerald-300" />
            </div>
            <div className="text-left">
              <p className="text-[10px] font-black text-emerald-300 leading-none">
                {primaryGun.name.split(' ')[0]}
              </p>
              <p className="text-[9px] font-bold text-purple-200/80 mt-0.5">
                + {secondaryGun.name.split(' ')[0]}
              </p>
            </div>
          </button>

          <button
            onClick={() => onNavigate('custom')}
            title="Custom Room"
            className="flex items-center gap-2 bg-black/55 hover:bg-black/75 border border-purple-400/40 rounded-xl px-3 py-1.5 backdrop-blur-md text-[10px] font-black active:scale-95"
          >
            <span className="text-sky-400">{blueCount}</span>
            <Swords className="w-3.5 h-3.5 text-purple-300" />
            <span className="text-red-400">{redCount}</span>
          </button>
        </div>
      </main>

      {/* BOTTOM BAR */}
      <footer className="relative z-20 flex items-end justify-between px-4 pb-4">
        <div className="relative">
          {showChatBox && (
            <div className="mb-2 w-72 bg-black/85 border border-purple-400/50 rounded-2xl p-2.5 backdrop-blur-md shadow-2xl">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[10px] font-black text-purple-300">SQUAD CHAT</span>
                <button onClick={() => setShowChatBox(false)}>
                  <X className="w-3.5 h-3.5 text-zinc-400" />
                </button>
              </div>
              <div className="max-h-24 overflow-y-auto space-y-1 text-[10px] mb-2">
                {messages.map((m) => (
                  <p key={m.id}>
                    <strong className="text-emerald-300">{m.name}:</strong>{' '}
                    <span className="text-zinc-200">{m.text}</span>
                  </p>
                ))}
              </div>
              <form onSubmit={handleSend} className="flex gap-1.5">
                <input
                  value={chatText}
                  onChange={(e) => setChatText(e.target.value)}
                  placeholder="Message..."
                  className="flex-1 bg-white/10 rounded-lg px-2.5 py-1.5 text-xs outline-none text-white"
                />
                <button
                  type="submit"
                  className="p-2 rounded-lg bg-emerald-400 text-black active:scale-90"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </form>
            </div>
          )}

          <button
            onClick={() => setShowChatBox((v) => !v)}
            className="w-11 h-11 rounded-2xl bg-black/60 hover:bg-purple-600/40 border border-purple-400/45 backdrop-blur-md flex items-center justify-center active:scale-95 transition"
            title="Squad Chat"
          >
            <MessageSquare className="w-5 h-5 text-emerald-300" />
          </button>
        </div>

        <button
          onClick={onStartBattle}
          className="px-10 py-3.5 rounded-2xl bg-gradient-to-r from-purple-600 via-emerald-500 to-emerald-400 hover:brightness-110 border-2 border-emerald-200/80 text-black font-black text-xl sm:text-2xl tracking-[0.2em] shadow-[0_0_32px_rgba(16,185,129,0.65)] active:scale-95 transition flex items-center gap-2"
        >
          START <span className="text-2xl leading-none">›</span>
        </button>
      </footer>
    </div>
  );
}
