'use client';

let sharedCtx = null;
let sharedCompressor = null;

function getAudioOut() {
  if (typeof window === 'undefined') return null;
  if (!sharedCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    sharedCtx = new AC();
    // DynamicsCompressor boosts loudness safely on phone speakers without crackling
    sharedCompressor = sharedCtx.createDynamicsCompressor();
    sharedCompressor.threshold.setValueAtTime(-14, sharedCtx.currentTime);
    sharedCompressor.knee.setValueAtTime(12, sharedCtx.currentTime);
    sharedCompressor.ratio.setValueAtTime(6, sharedCtx.currentTime);
    sharedCompressor.attack.setValueAtTime(0.002, sharedCtx.currentTime);
    sharedCompressor.release.setValueAtTime(0.12, sharedCtx.currentTime);
    sharedCompressor.connect(sharedCtx.destination);
  }
  if (sharedCtx.state === 'suspended') sharedCtx.resume();
  return { ctx: sharedCtx, out: sharedCompressor };
}

function makeImpulseNoise(ctx, duration, sharpness = 10) {
  const len = Math.floor(ctx.sampleRate * duration);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) {
    const t = i / len;
    data[i] = (Math.random() * 2 - 1) * Math.exp(-t * sharpness);
  }
  return buf;
}

// Loud & Realistic Multi-Layered Gunshots (AR, SMG, Shotgun, Sniper, Pistol)
export function playRealGunshot(catKey, volume = 0.95) {
  const audio = getAudioOut();
  if (!audio || volume <= 0.01) return;
  const { ctx, out } = audio;
  const now = ctx.currentTime;

  // High-output gain stage for loud mobile speaker punch
  const master = ctx.createGain();
  master.gain.setValueAtTime(Math.min(2.4, volume * 2.2), now);
  master.connect(out);

  if (catKey === 'shotgun') {
    const blast = ctx.createBufferSource();
    blast.buffer = makeImpulseNoise(ctx, 0.4, 6.5);
    const lpf = ctx.createBiquadFilter();
    lpf.type = 'lowpass';
    lpf.frequency.setValueAtTime(1500, now);
    lpf.frequency.exponentialRampToValueAtTime(140, now + 0.36);
    blast.connect(lpf).connect(master);
    blast.start(now);

    const sub = ctx.createOscillator();
    sub.type = 'triangle';
    sub.frequency.setValueAtTime(160, now);
    sub.frequency.exponentialRampToValueAtTime(26, now + 0.25);
    const g = ctx.createGain();
    g.gain.setValueAtTime(1.2, now);
    g.gain.exponentialRampToValueAtTime(0.005, now + 0.27);
    sub.connect(g).connect(master);
    sub.start(now);
    sub.stop(now + 0.28);
  } else if (catKey === 'sniper') {
    const crack = ctx.createBufferSource();
    crack.buffer = makeImpulseNoise(ctx, 0.58, 5.5);
    const bpf = ctx.createBiquadFilter();
    bpf.type = 'bandpass';
    bpf.frequency.setValueAtTime(2000, now);
    bpf.Q.value = 0.5;
    crack.connect(bpf).connect(master);
    crack.start(now);

    const boom = ctx.createOscillator();
    boom.type = 'sawtooth';
    boom.frequency.setValueAtTime(280, now);
    boom.frequency.exponentialRampToValueAtTime(30, now + 0.34);
    const g = ctx.createGain();
    g.gain.setValueAtTime(1.15, now);
    g.gain.exponentialRampToValueAtTime(0.005, now + 0.36);
    boom.connect(g).connect(master);
    boom.start(now);
    boom.stop(now + 0.38);
  } else if (catKey === 'smg') {
    const pop = ctx.createBufferSource();
    pop.buffer = makeImpulseNoise(ctx, 0.075, 14);
    const bpf = ctx.createBiquadFilter();
    bpf.type = 'bandpass';
    bpf.frequency.setValueAtTime(2350, now);
    bpf.Q.value = 0.55;
    pop.connect(bpf).connect(master);
    pop.start(now);

    const punch = ctx.createOscillator();
    punch.type = 'triangle';
    punch.frequency.setValueAtTime(270, now);
    punch.frequency.exponentialRampToValueAtTime(68, now + 0.05);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.9, now);
    g.gain.exponentialRampToValueAtTime(0.005, now + 0.055);
    punch.connect(g).connect(master);
    punch.start(now);
    punch.stop(now + 0.06);
  } else if (catKey === 'pistol') {
    const snap = ctx.createBufferSource();
    snap.buffer = makeImpulseNoise(ctx, 0.18, 9.5);
    const lpf = ctx.createBiquadFilter();
    lpf.type = 'lowpass';
    lpf.frequency.setValueAtTime(3000, now);
    snap.connect(lpf).connect(master);
    snap.start(now);

    const thump = ctx.createOscillator();
    thump.type = 'sawtooth';
    thump.frequency.setValueAtTime(240, now);
    thump.frequency.exponentialRampToValueAtTime(48, now + 0.13);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.95, now);
    g.gain.exponentialRampToValueAtTime(0.005, now + 0.14);
    thump.connect(g).connect(master);
    thump.start(now);
    thump.stop(now + 0.15);
  } else {
    // Assault Rifle: Sharp loud supersonic crack + heavy chamber thump
    const crack = ctx.createBufferSource();
    crack.buffer = makeImpulseNoise(ctx, 0.095, 13);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1750, now);
    bp.Q.value = 0.55;
    const g1 = ctx.createGain();
    g1.gain.setValueAtTime(1.25, now);
    g1.gain.exponentialRampToValueAtTime(0.005, now + 0.09);
    crack.connect(bp).connect(g1).connect(master);
    crack.start(now);

    const chamber = ctx.createOscillator();
    chamber.type = 'triangle';
    chamber.frequency.setValueAtTime(225, now);
    chamber.frequency.exponentialRampToValueAtTime(52, now + 0.06);
    const g2 = ctx.createGain();
    g2.gain.setValueAtTime(1.05, now);
    g2.gain.exponentialRampToValueAtTime(0.005, now + 0.065);
    chamber.connect(g2).connect(master);
    chamber.start(now);
    chamber.stop(now + 0.07);
  }
}

export function playCombatSfx(type, volume = 0.9) {
  const audio = getAudioOut();
  if (!audio || volume <= 0.01) return;
  const { ctx, out } = audio;
  const now = ctx.currentTime;

  const master = ctx.createGain();
  master.gain.setValueAtTime(Math.min(2.0, volume * 1.6), now);
  master.connect(out);

  if (type === 'headshot') {
    const o = ctx.createOscillator();
    o.type = 'sine';
    o.frequency.setValueAtTime(2500, now);
    o.frequency.exponentialRampToValueAtTime(1650, now + 0.13);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.7, now);
    g.gain.exponentialRampToValueAtTime(0.005, now + 0.14);
    o.connect(g).connect(master);
    o.start(now);
    o.stop(now + 0.15);
  } else if (type === 'hit') {
    const o = ctx.createOscillator();
    o.type = 'triangle';
    o.frequency.setValueAtTime(1550, now);
    o.frequency.exponentialRampToValueAtTime(520, now + 0.045);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.45, now);
    g.gain.exponentialRampToValueAtTime(0.005, now + 0.05);
    o.connect(g).connect(master);
    o.start(now);
    o.stop(now + 0.055);
  } else if (type === 'bomb') {
    const blast = ctx.createBufferSource();
    blast.buffer = makeImpulseNoise(ctx, 0.95, 4.2);
    const lpf = ctx.createBiquadFilter();
    lpf.type = 'lowpass';
    lpf.frequency.setValueAtTime(560, now);
    lpf.frequency.exponentialRampToValueAtTime(50, now + 0.9);
    blast.connect(lpf).connect(master);
    blast.start(now);
  } else if (type === 'medkit') {
    [520, 680, 880].forEach((freq, idx) => {
      const o = ctx.createOscillator();
      o.type = 'sine';
      o.frequency.setValueAtTime(freq, now + idx * 0.08);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.3, now + idx * 0.08);
      g.gain.exponentialRampToValueAtTime(0.005, now + idx * 0.08 + 0.15);
      o.connect(g).connect(master);
      o.start(now + idx * 0.08);
      o.stop(now + idx * 0.08 + 0.16);
    });
  } else if (type === 'reload') {
    [320, 480, 740].forEach((freq, idx) => {
      const o = ctx.createOscillator();
      o.type = 'square';
      o.frequency.setValueAtTime(freq, now + idx * 0.22);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.22, now + idx * 0.22);
      g.gain.exponentialRampToValueAtTime(0.005, now + idx * 0.22 + 0.08);
      o.connect(g).connect(master);
      o.start(now + idx * 0.22);
      o.stop(now + idx * 0.22 + 0.09);
    });
  } else if (type === 'victory') {
    [523, 659, 784, 1046].forEach((freq, idx) => {
      const o = ctx.createOscillator();
      o.type = 'triangle';
      o.frequency.setValueAtTime(freq, now + idx * 0.11);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.35, now + idx * 0.11);
      g.gain.exponentialRampToValueAtTime(0.005, now + idx * 0.11 + 0.24);
      o.connect(g).connect(master);
      o.start(now + idx * 0.11);
      o.stop(now + idx * 0.11 + 0.26);
    });
  }
}
