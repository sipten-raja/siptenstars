'use client';

import { useEffect, useId, useRef } from 'react';
import { motion } from 'framer-motion';

// 1. MILITARY ROOFTOP HELIPAD, MOUNTAINS & SPINNING HELICOPTER BACKGROUND
export function CrimsonBattleBg() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animId;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const embers = Array.from({ length: 48 }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight + window.innerHeight * 0.2,
      r: 0.8 + Math.random() * 2.0,
      vx: -0.35 + Math.random() * 0.9,
      vy: -(0.45 + Math.random() * 1.15),
      alpha: 0.25 + Math.random() * 0.65,
      hue: Math.random() > 0.35 ? '#f59e0b' : '#ef4444',
      flicker: Math.random() * Math.PI,
    }));

    const beacons = [
      { x: 0.22, y: 0.38, color: '#ef4444', rate: 1.2 },
      { x: 0.28, y: 0.32, color: '#ef4444', rate: 1.6 },
      { x: 0.76, y: 0.42, color: '#10b981', rate: 0.9 },
      { x: 0.79, y: 0.4, color: '#ef4444', rate: 1.4 },
    ];

    let bladeAngle = 0;

    const draw = () => {
      animId = requestAnimationFrame(draw);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const w = canvas.width;
      const h = canvas.height;

      // Dusk sky & warm sunset horizon
      const skyGrad = ctx.createLinearGradient(0, 0, 0, h);
      skyGrad.addColorStop(0, '#0a0d14');
      skyGrad.addColorStop(0.35, '#1b1f2a');
      skyGrad.addColorStop(0.52, '#3b241c');
      skyGrad.addColorStop(0.65, '#14161d');
      skyGrad.addColorStop(1, '#07090d');
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, w, h);

      // Golden-amber horizon glow
      const sunGlow = ctx.createRadialGradient(w * 0.52, h * 0.4, 15, w * 0.52, h * 0.4, w * 0.48);
      sunGlow.addColorStop(0, 'rgba(245, 158, 11, 0.26)');
      sunGlow.addColorStop(0.45, 'rgba(239, 68, 68, 0.08)');
      sunGlow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = sunGlow;
      ctx.fillRect(0, 0, w, h);

      // Mountain range silhouette
      ctx.fillStyle = '#11151f';
      ctx.beginPath();
      ctx.moveTo(0, h * 0.62);
      ctx.lineTo(w * 0.14, h * 0.55);
      ctx.lineTo(w * 0.26, h * 0.59);
      ctx.lineTo(w * 0.4, h * 0.51);
      ctx.lineTo(w * 0.55, h * 0.57);
      ctx.lineTo(w * 0.7, h * 0.47);
      ctx.lineTo(w * 0.85, h * 0.54);
      ctx.lineTo(w, h * 0.52);
      ctx.lineTo(w, h);
      ctx.lineTo(0, h);
      ctx.closePath();
      ctx.fill();

      // Radio tower & radar dish
      ctx.fillStyle = '#0a0c12';
      ctx.strokeStyle = '#242936';
      ctx.lineWidth = 1.5;

      const mastX = w * 0.24;
      const mastY = h * 0.58;
      ctx.fillRect(mastX - 3, mastY - 88, 6, 88);
      ctx.beginPath();
      ctx.moveTo(mastX - 15, mastY);
      ctx.lineTo(mastX, mastY - 108);
      ctx.lineTo(mastX + 15, mastY);
      ctx.stroke();

      const dishX = w * 0.33;
      const dishY = h * 0.55;
      ctx.beginPath();
      ctx.arc(dishX, dishY, 20, Math.PI, Math.PI * 2);
      ctx.stroke();
      ctx.fillRect(dishX - 2, dishY, 4, 15);

      // Helipad + military helicopter
      const heliX = w * 0.72;
      const heliY = h * 0.49;
      bladeAngle += 0.3;

      ctx.strokeStyle = 'rgba(245, 158, 11, 0.35)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(heliX, heliY + 36, 74, 17, 0, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = '#0e1219';
      ctx.fillRect(heliX - 34, heliY + 12, 58, 22);
      ctx.beginPath();
      ctx.moveTo(heliX + 24, heliY + 16);
      ctx.lineTo(heliX + 88, heliY + 8);
      ctx.lineTo(heliX + 90, heliY - 4);
      ctx.lineTo(heliX + 74, heliY + 16);
      ctx.closePath();
      ctx.fill();

      // Spinning main rotor blades
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
      ctx.lineWidth = 1.6;
      const rx = Math.cos(bladeAngle) * 64;
      const ry = Math.sin(bladeAngle) * 6;
      ctx.beginPath();
      ctx.moveTo(heliX - 5 - rx, heliY + 6 - ry);
      ctx.lineTo(heliX - 5 + rx, heliY + 6 + ry);
      ctx.stroke();

      // Rooftop concrete floor
      const floorGrad = ctx.createLinearGradient(0, h * 0.56, 0, h);
      floorGrad.addColorStop(0, '#141821');
      floorGrad.addColorStop(0.35, '#0d1017');
      floorGrad.addColorStop(1, '#050609');
      ctx.fillStyle = floorGrad;
      ctx.fillRect(0, h * 0.56, w, h * 0.44);

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
      ctx.lineWidth = 1;
      for (let i = 0; i < w; i += 90) {
        ctx.beginPath();
        ctx.moveTo(i, h * 0.56);
        ctx.lineTo(i, h);
        ctx.stroke();
      }
      for (let j = h * 0.56; j < h; j += 45) {
        ctx.beginPath();
        ctx.moveTo(0, j);
        ctx.lineTo(w, j);
        ctx.stroke();
      }

      // Flashing antenna beacons
      const now = Date.now() * 0.001;
      for (const b of beacons) {
        const flash = (Math.sin(now * Math.PI * b.rate) + 1) * 0.5 > 0.45;
        if (flash) {
          ctx.save();
          ctx.shadowBlur = 12;
          ctx.shadowColor = b.color;
          ctx.fillStyle = b.color;
          ctx.beginPath();
          ctx.arc(w * b.x, h * b.y, 2.8, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      // Floating embers
      for (const e of embers) {
        e.x += e.vx;
        e.y += e.vy;
        e.flicker += 0.04;
        if (e.y < h * 0.22) {
          e.y = h + 10;
          e.x = Math.random() * w;
        }
        if (e.x < -10) e.x = w + 10;
        if (e.x > w + 10) e.x = -10;

        ctx.save();
        ctx.globalAlpha = e.alpha * (0.6 + Math.sin(e.flicker) * 0.4);
        ctx.fillStyle = e.hue;
        ctx.shadowColor = e.hue;
        ctx.shadowBlur = 6;
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    };
    draw();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none bg-[#07090d]">
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent pointer-events-none" />
    </div>
  );
}

// 2. SHARP METALLIC WEAPON RENDERS (Unique SVG IDs so multiple guns render cleanly)
export function RealisticGunArt({
  style = 'drum_ar',
  accent = '#f59e0b',
  skinHex = '#262b33',
  className = 'w-full h-40',
}) {
  const uid = useId().replace(/:/g, '');
  const steelId = `steel-${uid}`;
  const barrelId = `barrel-${uid}`;
  const glowId = `glow-${uid}`;

  const renderRifle =
    style === 'drum_ar' ||
    style === 'ak_scope' ||
    !['deagle', 'heavy_sniper', 'shotgun', 'mp7', 'folding_smg'].includes(style);

  return (
    <svg viewBox="0 0 560 210" className={className} fill="none">
      <defs>
        <linearGradient id={steelId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#64748b" />
          <stop offset="30%" stopColor={skinHex} />
          <stop offset="78%" stopColor="#0f172a" />
          <stop offset="100%" stopColor="#020617" />
        </linearGradient>
        <linearGradient id={barrelId} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#94a3b8" />
          <stop offset="50%" stopColor="#334155" />
          <stop offset="100%" stopColor="#0f172a" />
        </linearGradient>
        <filter id={glowId} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="3.5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* PISTOL: DESERT EAGLE .44 */}
      {style === 'deagle' && (
        <g transform="translate(105, 22)">
          <path d="M30 40 L285 40 L298 52 L285 92 L28 92 Z" fill={`url(#${steelId})`} stroke="#94a3b8" strokeWidth="1.6" />
          <rect x="238" y="46" width="46" height="11" rx="2" fill={accent} opacity="0.9" filter={`url(#${glowId})`} />
          <line x1="42" y1="52" x2="180" y2="52" stroke="#cbd5e1" strokeWidth="2.4" />
          <path d="M54 92 L124 92 L112 174 L48 174 Z" fill="#0b0e14" stroke="#475569" strokeWidth="1.6" />
          <rect x="64" y="104" width="36" height="52" rx="3" fill="#181c24" />
          <path d="M124 92 L185 92 L172 122 L118 122 Z" fill="none" stroke="#64748b" strokeWidth="2.5" />
          <circle cx="145" cy="106" r="5.5" fill="#f59e0b" />
        </g>
      )}

      {/* HEAVY SNIPER: AWM / M82B / RAILGUN */}
      {style === 'heavy_sniper' && (
        <g transform="translate(14, 18)">
          <rect x="330" y="66" width="195" height="12" rx="2" fill={`url(#${barrelId})`} />
          <rect x="515" y="60" width="28" height="24" rx="3" fill="#090b10" stroke="#64748b" strokeWidth="1.5" />
          <line x1="365" y1="84" x2="335" y2="168" stroke="#475569" strokeWidth="5" strokeLinecap="round" />
          <line x1="382" y1="84" x2="422" y2="168" stroke="#64748b" strokeWidth="5" strokeLinecap="round" />
          <path d="M16 64 L138 64 L160 54 L365 54 L365 96 L152 96 L118 120 L20 120 Z" fill={`url(#${steelId})`} stroke="#64748b" strokeWidth="1.8" />
          <rect x="175" y="16" width="144" height="24" rx="4" fill="#090b0f" stroke="#94a3b8" strokeWidth="2" />
          <rect x="156" y="12" width="28" height="32" rx="4" fill="#1e293b" stroke="#cbd5e1" strokeWidth="1.5" />
          <rect x="312" y="12" width="30" height="32" rx="4" fill="#1e293b" stroke="#cbd5e1" strokeWidth="1.5" />
          <line x1="202" y1="40" x2="202" y2="54" stroke="#94a3b8" strokeWidth="6" />
          <line x1="286" y1="40" x2="286" y2="54" stroke="#94a3b8" strokeWidth="6" />
          <rect x="180" y="68" width="165" height="6.5" rx="3" fill={accent} filter={`url(#${glowId})`} />
          <rect x="230" y="96" width="46" height="46" rx="3" fill="#090b0f" stroke="#475569" strokeWidth="1.5" />
          <path d="M152 96 L184 96 L170 152 L142 152 Z" fill="#0b0e14" />
        </g>
      )}

      {/* SHOTGUN: M1887 / M1014 */}
      {style === 'shotgun' && (
        <g transform="translate(24, 28)">
          <rect x="220" y="46" width="275" height="17" rx="2" fill={`url(#${barrelId})`} />
          <rect x="242" y="65" width="222" height="12" rx="2" fill="#1e293b" />
          <rect x="285" y="62" width="102" height="24" rx="4" fill="#090b0f" stroke={accent} strokeWidth="2" />
          <path d="M18 78 L110 50 L255 48 L255 94 L118 94 L28 122 Z" fill={`url(#${steelId})`} stroke="#64748b" strokeWidth="1.8" />
          <rect x="145" y="60" width="92" height="7" rx="2" fill={accent} filter={`url(#${glowId})`} />
        </g>
      )}

      {/* COMPACT SMG: MP5 / MP7 / VECTOR */}
      {(style === 'mp7' || style === 'folding_smg') && (
        <g transform="translate(62, 22)">
          <rect x="18" y="52" width="98" height="8" fill="#64748b" />
          <rect x="18" y="78" width="98" height="7" fill="#475569" />
          <rect x="10" y="44" width="18" height="60" rx="3" fill="#090b0f" stroke="#94a3b8" strokeWidth="1.5" />
          <path d="M110 40 L360 40 L375 58 L360 96 L110 96 Z" fill={`url(#${steelId})`} stroke="#64748b" strokeWidth="1.8" />
          <rect x="175" y="18" width="56" height="22" rx="3" fill="#090b0f" stroke="#94a3b8" strokeWidth="1.5" />
          <circle cx="203" cy="29" r="3.5" fill={accent} filter={`url(#${glowId})`} />
          <rect x="368" y="52" width="68" height="20" rx="3" fill="#090b0f" stroke="#475569" />
          <path d="M205 96 L242 96 L224 180 L186 180 Z" fill="#05070a" stroke={accent} strokeWidth="1.8" />
          <rect x="142" y="60" width="185" height="6.5" rx="2" fill={accent} filter={`url(#${glowId})`} />
        </g>
      )}

      {/* ASSAULT RIFLES: CBY-90 DRUM AR / SCAR / AK-47 / GROZA */}
      {renderRifle && (
        <g transform="translate(20, 15)">
          <rect x="430" y="56" width="94" height="22" rx="4" fill="#090b0f" stroke="#64748b" strokeWidth="1.5" />
          <rect x="295" y="50" width="142" height="35" rx="3" fill={`url(#${steelId})`} stroke="#64748b" strokeWidth="1.5" />
          {[312, 338, 364, 390, 416].map((x) => (
            <circle key={x} cx={x} cy="68" r="4.5" fill="#030406" />
          ))}
          <path d="M16 52 L136 56 L152 44 L305 44 L305 96 L148 96 L118 114 L16 120 Z" fill={`url(#${steelId})`} stroke="#64748b" strokeWidth="1.8" />
          <rect x="170" y="62" width="240" height="6.5" rx="3" fill={accent} filter={`url(#${glowId})`} />
          <rect x="195" y="16" width="76" height="25" rx="4" fill="#090b0f" stroke="#94a3b8" strokeWidth="1.8" />
          <rect x="220" y="40" width="22" height="6" fill="#475569" />
          <circle cx="254" cy="28" r="4" fill="#ef4444" filter={`url(#${glowId})`} />
          <path d="M335 85 L364 85 L344 118 L322 118 Z" fill="#090b0f" stroke="#475569" />
          <path d="M154 96 L184 96 L168 155 L140 155 Z" fill="#090b0f" stroke="#334155" />
          {style === 'drum_ar' ? (
            <g>
              <circle cx="252" cy="136" r="36" fill="#090b0f" stroke="#475569" strokeWidth="2.5" />
              <circle cx="252" cy="136" r="14" fill="#141822" stroke={accent} strokeWidth="2" />
            </g>
          ) : (
            <path d="M235 96 L272 96 Q288 142 304 170 L268 180 Q246 144 235 96 Z" fill="#090b0f" stroke="#475569" strokeWidth="2" />
          )}
        </g>
      )}
    </svg>
  );
}

// 3. TACTICAL SPEC-OPS SOLDIER + ROBO-DOG COMPANION FOR HOME LOBBY
export function TacticalOperativeHero({ gun, skin }) {
  return (
    <motion.div
      animate={{ y: [0, -5, 0] }}
      transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
      className="relative flex flex-col items-center justify-center w-full max-w-lg mx-auto select-none pt-2"
    >
      {/* Subtle Tactical Rim Light */}
      <div
        className="absolute w-64 h-64 md:w-80 md:h-80 rounded-full blur-3xl opacity-25 pointer-events-none"
        style={{ backgroundColor: skin?.accent || gun?.accent || '#f59e0b' }}
      />

      <svg
        viewBox="0 0 400 360"
        className="w-64 h-64 md:w-80 md:h-80 drop-shadow-[0_20px_35px_rgba(0,0,0,0.95)] z-10"
      >
        <defs>
          <linearGradient id="opArmor" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#334155" />
            <stop offset="48%" stopColor="#1e293b" />
            <stop offset="100%" stopColor="#090d14" />
          </linearGradient>
          <linearGradient id="roboMetal" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#475569" />
            <stop offset="55%" stopColor="#1e293b" />
            <stop offset="100%" stopColor="#0f172a" />
          </linearGradient>
        </defs>

        {/* === SPEC-OPS SOLDIER === */}
        {/* Ballistic Helmet + NVG Mount + Headset */}
        <path d="M120 54 C120 20 200 20 200 54 L204 90 C198 108 124 108 118 90 Z" fill="url(#opArmor)" stroke="#64748b" strokeWidth="2" />
        <rect x="146" y="30" width="28" height="18" rx="2" fill="#090b0f" stroke="#64748b" strokeWidth="1.2" />
        <rect x="156" y="22" width="8" height="10" fill="#334155" />
        <rect x="106" y="58" width="12" height="26" rx="4" fill="#0a0b10" stroke="#334155" />
        <rect x="202" y="58" width="12" height="26" rx="4" fill="#0a0b10" stroke="#334155" />

        {/* Balaclava & Dark Ballistic Goggles */}
        <path d="M124 58 L196 58 L188 80 L160 84 L132 80 Z" fill="#0b101b" stroke="#334155" />
        <path d="M130 62 L190 62 L184 74 L136 74 Z" fill="#1e293b" />
        <line x1="138" y1="66" x2="156" y2="66" stroke="#38bdf8" strokeWidth="1.5" opacity="0.6" />

        {/* Tactical Vest & Plate Carrier */}
        <path d="M58 142 L110 110 L210 110 L262 142 L244 256 L76 256 Z" fill="url(#opArmor)" stroke="#475569" strokeWidth="2" />
        <rect x="88" y="148" width="144" height="65" rx="4" fill="#11151d" stroke="#1e293b" />
        {[96, 128, 160, 192].map((x) => (
          <g key={x}>
            <rect x={x} y="156" width="24" height="42" rx="2" fill="#1e293b" stroke="#475569" strokeWidth="1" />
            <line x1={x + 4} y1="165" x2={x + 20} y2="165" stroke="#090d16" strokeWidth="2" />
            <line x1={x + 4} y1="174" x2={x + 20} y2="174" stroke="#090d16" strokeWidth="2" />
          </g>
        ))}

        {/* Chest Squad Tag */}
        <rect x="140" y="122" width="40" height="16" rx="2" fill="#f59e0b" opacity="0.2" />
        <text x="146" y="133" fill="#fbbf24" fontSize="7" fontWeight="900" fontFamily="sans-serif">
          SQUAD
        </text>

        {/* Duty Belt */}
        <rect x="82" y="244" width="156" height="20" rx="3" fill="#090b0f" stroke="#475569" strokeWidth="1.5" />
        <rect x="104" y="246" width="24" height="16" rx="2" fill="#1e293b" />
        <rect x="182" y="246" width="28" height="16" rx="2" fill="#1e293b" />

        {/* Combat Trousers & Knee Pads */}
        <path d="M86 264 L144 264 L138 346 L82 346 Z" fill="#111622" stroke="#334155" strokeWidth="1.8" />
        <path d="M176 264 L234 264 L238 346 L182 346 Z" fill="#111622" stroke="#334155" strokeWidth="1.8" />
        <rect x="94" y="294" width="38" height="22" rx="5" fill="#1e293b" stroke="#475569" />
        <rect x="188" y="294" width="38" height="22" rx="5" fill="#1e293b" stroke="#475569" />

        {/* === TACTICAL ROBO-DOG COMPANION (Bottom Right) === */}
        <g transform="translate(248, 224)">
          {/* Chassis Body */}
          <rect x="26" y="28" width="84" height="32" rx="8" fill="url(#roboMetal)" stroke="#64748b" strokeWidth="1.8" />
          {/* Sensor Head + Glowing Cyan Eyes */}
          <rect x="86" y="10" width="36" height="24" rx="5" fill="#0f172a" stroke="#94a3b8" strokeWidth="1.6" />
          <circle cx="100" cy="22" r="4.5" fill="#22d3ee" />
          <circle cx="113" cy="22" r="4.5" fill="#22d3ee" />
          {/* Antenna */}
          <line x1="42" y1="28" x2="36" y2="8" stroke="#94a3b8" strokeWidth="2" />
          <circle cx="36" cy="8" r="2.5" fill="#f59e0b" />
          {/* 4 Articulated Mech Legs */}
          <path d="M36 58 L24 92 L34 120" stroke="#475569" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M54 58 L46 92 L54 120" stroke="#334155" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M88 58 L80 92 L88 120" stroke="#334155" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M102 58 L112 92 L104 120" stroke="#64748b" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </g>
      </svg>

      {/* Equipped Weapon Held Across Chest */}
      <div className="-mt-36 md:-mt-40 -ml-10 z-20 w-72 md:w-80 -rotate-6 drop-shadow-[0_12px_24px_rgba(0,0,0,0.9)]">
        <RealisticGunArt
          style={gun?.style || 'drum_ar'}
          accent={skin?.accent || gun?.accent || '#f59e0b'}
          skinHex={skin?.hex || '#262b33'}
          className="w-full h-28 md:h-32"
        />
      </div>
    </motion.div>
  );
}
