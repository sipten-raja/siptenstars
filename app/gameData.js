'use client';

export const SKINS = [
  { id: 'steel', name: 'Tactical Steel', hex: '#262b33', threeHex: 0x262b33, accent: '#ef4444' },
  { id: 'desert', name: 'Desert Camo', hex: '#b89f78', threeHex: 0xb89f78, accent: '#f59e0b' },
  { id: 'cyan', name: 'Metallic Cyan', hex: '#1e3a5f', threeHex: 0x1e3a5f, accent: '#22d3ee' },
  { id: 'crimson', name: 'Crimson Ops', hex: '#450a0a', threeHex: 0x450a0a, accent: '#ff1e42' },
  { id: 'arctic', name: 'Arctic White', hex: '#cbd5e1', threeHex: 0xcbd5e1, accent: '#38bdf8' },
  { id: 'gold', name: 'Mythic Gold', hex: '#854d0e', threeHex: 0x854d0e, accent: '#facc15', minWins: 10 },
];

// 12 Guns (Fast fireRate for responsive tap + hold rapid fire)
export const GUNS = [
  {
    id: 'deagle',
    name: 'DESERT EAGLE .44',
    category: 'Hand Guns',
    catKey: 'pistol',
    unlockWins: 0,
    damage: 55,
    accuracy: 84,
    fireRate: 210,
    range: 68,
    reloadTime: 1.8,
    magSize: 7,
    maxRangeMeters: 95,
    zoom: 1.6,
    color: 0x94a3b8,
    accent: '#ef4444',
    style: 'deagle',
    desc: 'Heavy .44 Mag hand cannon with crisp armor-piercing recoil.',
  },
  {
    id: 'mp7',
    name: 'MP7A1 COMPACT',
    category: 'SMGs',
    catKey: 'smg',
    unlockWins: 0,
    damage: 26,
    accuracy: 76,
    fireRate: 78,
    range: 58,
    reloadTime: 1.9,
    magSize: 30,
    maxRangeMeters: 115,
    zoom: 1.9,
    color: 0x1e242b,
    accent: '#22d3ee',
    style: 'mp7',
    desc: 'Ultra-fast compact tactical PDW for close-quarter raids.',
  },
  {
    id: 'cby90',
    name: 'CBY-90 DRUM AR',
    category: 'Assault Rifles',
    catKey: 'ar',
    unlockWins: 0,
    damage: 34,
    accuracy: 82,
    fireRate: 88,
    range: 84,
    reloadTime: 2.04,
    magSize: 30,
    maxRangeMeters: 210,
    zoom: 2.5,
    color: 0xb89f78,
    accent: '#ff2e43',
    style: 'drum_ar',
    desc: 'Rapid-fire tactical rifle with red-dot sight & green laser.',
  },
  {
    id: 'm1887',
    name: 'M1887 BREACHER',
    category: 'Shotguns',
    catKey: 'shotgun',
    unlockWins: 2,
    damage: 94,
    accuracy: 65,
    fireRate: 480,
    range: 42,
    reloadTime: 2.3,
    magSize: 2,
    maxRangeMeters: 50,
    zoom: 1.45,
    color: 0x451a03,
    accent: '#f97316',
    style: 'shotgun',
    desc: 'Double-barrel shotgun for close indoor takedowns.',
  },
  {
    id: 'ak47',
    name: 'AK-47 TACTICAL',
    category: 'Assault Rifles',
    catKey: 'ar',
    unlockWins: 2,
    damage: 42,
    accuracy: 78,
    fireRate: 100,
    range: 86,
    reloadTime: 2.2,
    magSize: 30,
    maxRangeMeters: 230,
    zoom: 2.8,
    color: 0x1f2429,
    accent: '#ef4444',
    style: 'ak_scope',
    desc: 'Modernized black-steel AK with vented handguard & scope.',
  },
  {
    id: 'vector',
    name: 'MPX CARBON SMG',
    category: 'SMGs',
    catKey: 'smg',
    unlockWins: 2,
    damage: 29,
    accuracy: 80,
    fireRate: 78,
    range: 64,
    reloadTime: 1.85,
    magSize: 32,
    maxRangeMeters: 130,
    zoom: 2.0,
    color: 0x334155,
    accent: '#38bdf8',
    style: 'folding_smg',
    desc: 'High-speed cyber SMG with extended magazine.',
  },
  {
    id: 'm1014',
    name: 'M1014 COMBAT',
    category: 'Shotguns',
    catKey: 'shotgun',
    unlockWins: 6,
    damage: 82,
    accuracy: 68,
    fireRate: 360,
    range: 48,
    reloadTime: 2.5,
    magSize: 6,
    maxRangeMeters: 60,
    zoom: 1.5,
    color: 0x14532d,
    accent: '#10b981',
    style: 'shotgun',
    desc: 'Semi-auto 6-shell tactical combat shotgun.',
  },
  {
    id: 'scar',
    name: 'SCAR-L DESERT',
    category: 'Assault Rifles',
    catKey: 'ar',
    unlockWins: 6,
    damage: 36,
    accuracy: 88,
    fireRate: 88,
    range: 88,
    reloadTime: 2.0,
    magSize: 30,
    maxRangeMeters: 240,
    zoom: 2.8,
    color: 0xc8b28e,
    accent: '#eab308',
    style: 'drum_ar',
    desc: 'Zero-recoil desert-camo carbine for village gunfights.',
  },
  {
    id: 'groza',
    name: 'GROZA SPEC-OPS',
    category: 'Assault Rifles',
    catKey: 'ar',
    unlockWins: 12,
    damage: 46,
    accuracy: 86,
    fireRate: 85,
    range: 90,
    reloadTime: 1.95,
    magSize: 30,
    maxRangeMeters: 260,
    zoom: 3.0,
    color: 0x1e1b4b,
    accent: '#818cf8',
    style: 'ak_scope',
    desc: 'Elite spec-ops rifle built for unstoppable mid-long fights.',
  },
  {
    id: 'awm',
    name: 'AWM LONGSHOT (8X)',
    category: 'Snipers',
    catKey: 'sniper',
    unlockWins: 30,
    damage: 155,
    accuracy: 98,
    fireRate: 850,
    range: 100,
    reloadTime: 2.8,
    magSize: 5,
    maxRangeMeters: 520,
    zoom: 4.5,
    maxZoom: 8.0,
    color: 0x2c3539,
    accent: '#a3e635',
    style: 'heavy_sniper',
    desc: 'Bolt-action 8x real zoom sniper for 500m+ elimination.',
  },
  {
    id: 'm82b',
    name: 'M82B ANTI-ARMOR',
    category: 'Snipers',
    catKey: 'sniper',
    unlockWins: 30,
    damage: 170,
    accuracy: 96,
    fireRate: 920,
    range: 100,
    reloadTime: 3.0,
    magSize: 8,
    maxRangeMeters: 560,
    zoom: 4.5,
    maxZoom: 8.0,
    color: 0x18181b,
    accent: '#ff1e42',
    style: 'heavy_sniper',
    desc: 'Heavy caliber anti-materiel sniper. 30 Wins.',
  },
  {
    id: 'railgun',
    name: 'ION RAILGUN X',
    category: 'Snipers',
    catKey: 'sniper',
    unlockWins: 30,
    damage: 190,
    accuracy: 100,
    fireRate: 820,
    range: 100,
    reloadTime: 2.6,
    magSize: 6,
    maxRangeMeters: 620,
    zoom: 5.0,
    maxZoom: 8.5,
    color: 0x0f172a,
    accent: '#d946ef',
    style: 'heavy_sniper',
    desc: 'Electromagnetic long-range sniper cannon. 30 Wins.',
  },
];

// Default fallback coords so real map ALWAYS shows immediately until live GPS locks
const FALLBACK_COORDS = { lat: 25.5941, lng: 85.1376, acc: 0 };

function latLngToWorldPx(lat, lng, zoom) {
  const scale = 256 * Math.pow(2, zoom);
  const x = ((lng + 180) / 360) * scale;
  const sinLat = Math.sin((lat * Math.PI) / 180);
  const clamped = Math.max(-0.9999, Math.min(0.9999, sinLat));
  const y = (0.5 - Math.log((1 + clamped) / (1 - clamped)) / (4 * Math.PI)) * scale;
  return { x, y };
}

export function getDistanceMeters(lat1, lng1, lat2, lng2) {
  const dLat = (lat2 - lat1) * 111320;
  const dLng = (lng2 - lng1) * 111320 * Math.cos((lat1 * Math.PI) / 180);
  return Math.round(Math.hypot(dLat, dLng));
}

// ALWAYS-VISIBLE REAL SATELLITE MAP (0 API Key + OSM Auto-Fallback for Villages)
export function RealGpsMap({
  coords,
  players = [],
  compact = false,
  fullHeight = false,
  villageMode = false,
  showAllies = true,
  showEnemies = true,
  onToggleVillage,
  onRequestAccess,
}) {
  const isLive = Boolean(coords);
  const activeCoords = coords || FALLBACK_COORDS;

  // Keep zoom <= 16 so rural/village satellite imagery loads reliably without blank tiles
  const zoom = villageMode ? 14 : 16;
  const boxW = compact ? 116 : fullHeight ? 520 : 260;
  const boxH = compact ? 116 : fullHeight ? 420 : 160;

  const centerPx = latLngToWorldPx(activeCoords.lat, activeCoords.lng, zoom);
  const cx = Math.floor(centerPx.x / 256);
  const cy = Math.floor(centerPx.y / 256);
  const ox = centerPx.x - cx * 256;
  const oy = centerPx.y - cy * 256;

  let closestEnemyDist = Infinity;
  const mappedPlayers = players
    .filter((p) => (p.isAlly ? showAllies : showEnemies))
    .map((p) => {
      const px = latLngToWorldPx(p.lat, p.lng, zoom);
      const dist = getDistanceMeters(activeCoords.lat, activeCoords.lng, p.lat, p.lng);
      if (!p.isAlly && dist < closestEnemyDist) closestEnemyDist = dist;
      return {
        ...p,
        dist,
        dx: px.x - centerPx.x,
        dy: px.y - centerPx.y,
      };
    });

  const dangerClose = isLive && closestEnemyDist < (villageMode ? 80 : 45);
  const tileRange = fullHeight ? 2 : 1;

  const tiles = [];
  for (let dx = -tileRange; dx <= tileRange; dx++) {
    for (let dy = -tileRange; dy <= tileRange; dy++) {
      const tx = cx + dx;
      const ty = cy + dy;
      tiles.push({
        key: `${zoom}-${tx}-${ty}`,
        satUrl: `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${zoom}/${ty}/${tx}`,
        osmUrl: `https://tile.openstreetmap.org/${zoom}/${tx}/${ty}.png`,
        left: `calc(50% + ${dx * 256 - ox}px)`,
        top: `calc(50% + ${dy * 256 - oy}px)`,
      });
    }
  }

  return (
    <div
      style={{
        width: compact ? boxW : '100%',
        height: fullHeight ? '100%' : boxH,
        minHeight: fullHeight ? 320 : compact ? 116 : 155,
      }}
      className={`relative rounded-xl overflow-hidden bg-[#0e1726] border-2 transition-all ${
        dangerClose
          ? 'border-red-500 shadow-[0_0_20px_rgba(239,68,68,0.9)]'
          : 'border-emerald-400/70 shadow-[0_0_12px_rgba(0,0,0,0.65)]'
      }`}
    >
      {/* Real Satellite Map Tiles with OpenStreetMap Auto-Fallback */}
      <div className="absolute inset-0 pointer-events-none">
        {tiles.map((t) => (
          <img
            key={t.key}
            src={t.satUrl}
            alt=""
            loading="eager"
            onError={(e) => {
              if (!e.currentTarget.dataset.fb) {
                e.currentTarget.dataset.fb = '1';
                e.currentTarget.src = t.osmUrl;
              }
            }}
            className="absolute w-[256px] h-[256px] max-w-none brightness-95 contrast-105"
            style={{ left: t.left, top: t.top }}
          />
        ))}
      </div>

      {dangerClose && (
        <div className="absolute inset-0 bg-red-600/35 animate-pulse pointer-events-none" />
      )}

      {/* Player Markers (Blue = Squad, Red = Enemy) */}
      {mappedPlayers.map((p) => (
        <div
          key={p.id}
          className="absolute z-10 pointer-events-none flex flex-col items-center"
          style={{
            left: `calc(50% + ${Math.max(-boxW / 2 + 10, Math.min(boxW / 2 - 10, p.dx))}px)`,
            top: `calc(50% + ${Math.max(-boxH / 2 + 10, Math.min(boxH / 2 - 10, p.dy))}px)`,
            transform: 'translate(-50%, -50%)',
          }}
        >
          <div
            className={`w-3 h-3 rounded-full border-2 border-white ${
              p.isAlly
                ? 'bg-sky-500 shadow-[0_0_8px_#0ea5e9]'
                : 'bg-red-600 shadow-[0_0_10px_#ef4444]'
            }`}
          />
          {!compact && (
            <span className="mt-0.5 text-[8px] font-black bg-black/80 px-1 rounded text-white whitespace-nowrap">
              {p.name} ({p.dist}m)
            </span>
          )}
        </div>
      ))}

      {/* Self Live Pin */}
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-20 pointer-events-none">
        <div className="w-3 h-3 rounded-full bg-emerald-400 border-2 border-white shadow-[0_0_10px_#34d399]" />
      </div>

      {/* Minimal Top Badge */}
      <div
        className={`absolute top-1 left-1 right-1 z-20 flex justify-between items-center px-1.5 py-0.5 rounded text-[8px] font-black ${
          dangerClose ? 'bg-red-600 text-white' : 'bg-black/75 text-emerald-300'
        }`}
      >
        <span>
          {!isLive
            ? 'GPS LOCKING'
            : closestEnemyDist < Infinity
            ? `${closestEnemyDist}m`
            : 'LIVE GPS'}
        </span>
        {isLive && <span>±{activeCoords.acc}m</span>}
      </div>

      {/* Tap to re-lock live GPS if not granted yet */}
      {!isLive && onRequestAccess && !compact && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onRequestAccess();
          }}
          className="absolute bottom-1.5 left-1.5 z-30 bg-emerald-500 text-black px-2 py-0.5 rounded text-[8px] font-black active:scale-95"
        >
          ALLOW GPS
        </button>
      )}

      {onToggleVillage && !compact && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onToggleVillage();
          }}
          className="absolute bottom-1.5 right-1.5 z-30 bg-black/80 border border-emerald-400/60 px-2 py-0.5 rounded text-[8px] font-black text-emerald-200 active:scale-95"
        >
          {villageMode ? '2KM' : 'ROOM'}
        </button>
      )}
    </div>
  );
}
