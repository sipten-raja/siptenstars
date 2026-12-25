'use client';

import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Camera, KeyRound, Lock, Mail, ShieldCheck, User } from 'lucide-react';
import { CrimsonBattleBg } from './VisualAssets';

const PHOTO_STORAGE_KEY = 'lightwar_creator_login_photo_v1';

export default function AuthScreen({
  loadAccounts,
  saveAccountUpdate,
  onLoginSuccess,
}) {
  const [tab, setTab] = useState('login'); // 'login' | 'signup' | 'forgot'
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [loginPhoto, setLoginPhoto] = useState('');

  const fileInputRef = useRef(null);

  // Load saved login photo from app memory (No public/ folder needed!)
  useEffect(() => {
    try {
      const saved = localStorage.getItem(PHOTO_STORAGE_KEY);
      if (saved) setLoginPhoto(saved);
    } catch {}
  }, []);

  // 1-Tap Photo Picker -> Compresses & saves directly inside app storage
  const handlePickPhoto = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const size = 240;
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
        try {
          localStorage.setItem(PHOTO_STORAGE_KEY, dataUrl);
        } catch {}
        setLoginPhoto(dataUrl);
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  };

  const createNewAccount = (em, uname, pass) => {
    const uid = String(Math.floor(10000000 + Math.random() * 89999999));
    const newAcc = {
      uid,
      email: em,
      username: uname,
      password: pass,
      wins: 0,
      losses: 0,
      ties: 0,
      equippedGun: 'cby90',       // Primary Gun
      secondaryGun: 'deagle',     // Secondary Gun (2 Guns Loadout!)
      equippedSkin: 'steel',
      history: [],
    };
    saveAccountUpdate(newAcc);
    onLoginSuccess(newAcc);
  };

  // Old Account Login (Username or Email + Password)
  const handleLogin = (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    const id = username.trim().toLowerCase();
    const found = loadAccounts().find(
      (a) =>
        (a.username.toLowerCase() === id || a.email.toLowerCase() === id) &&
        a.password === password
    );
    if (!found) {
      setError('Galat Username/Email ya Password! Bhool gaye ho toh Forgot Password dabao.');
      return;
    }
    onLoginSuccess(found);
  };

  // New Account Signup
  const handleSignup = (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    const em = email.trim().toLowerCase();
    const u = username.trim();
    if (!em.includes('@') || u.length < 3 || password.length < 4) {
      setError('Valid Email/Gmail, Username (3+ letters) aur Password (4+ chars) dalo.');
      return;
    }
    const exists = loadAccounts().find(
      (a) => a.username.toLowerCase() === u.toLowerCase() || a.email === em
    );
    if (exists) {
      setError('Ye Account pehle se bana hai — Old Account Login use karo.');
      return;
    }
    createNewAccount(em, u, password);
  };

  // Forgot Password Reset
  const handleForgotReset = (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    const id = email.trim().toLowerCase();
    if (newPassword.length < 4) {
      setError('Naya password kam se kam 4 characters ka rakho.');
      return;
    }
    const accounts = loadAccounts();
    const target = accounts.find(
      (a) => a.email.toLowerCase() === id || a.username.toLowerCase() === id
    );
    if (!target) {
      setError('Is Email ya Username se koi account nahi mila.');
      return;
    }
    saveAccountUpdate({ ...target, password: newPassword });
    setSuccessMsg('Password update ho gaya! Ab naye password se Login karo.');
    setPassword('');
    setNewPassword('');
    setTab('login');
  };

  // Continue with Google / Gmail
  const handleGoogleContinue = () => {
    const gmail = prompt('Apna Google / Gmail ID enter karo (e.g. sipten@gmail.com):');
    if (!gmail || !gmail.includes('@')) return;
    const clean = gmail.trim().toLowerCase();
    const existing = loadAccounts().find((a) => a.email === clean);
    if (existing) {
      onLoginSuccess(existing);
    } else {
      createNewAccount(clean, clean.split('@')[0].slice(0, 12), 'google123');
    }
  };

  return (
    <div className="relative min-h-screen w-screen flex items-center justify-center p-4 text-white overflow-hidden">
      <CrimsonBattleBg />

      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.45 }}
        className="relative z-10 w-full max-w-md bg-black/80 backdrop-blur-xl border border-red-500/40 rounded-3xl p-6 shadow-[0_0_60px_rgba(220,38,38,0.28)]"
      >
        {/* Creator Photo — SIRF Login Screen Par Dikhega, Login ke baad Gayab! */}
        <div className="flex flex-col items-center text-center">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="relative group w-24 h-24 rounded-full p-1 bg-gradient-to-tr from-red-600 via-amber-400 to-red-500 shadow-[0_0_30px_rgba(239,68,68,0.65)] active:scale-95 transition"
            title="Tap karke apni photo lagao"
          >
            {loginPhoto ? (
              <img
                src={loginPhoto}
                alt="Creator"
                className="w-full h-full rounded-full object-cover bg-zinc-900"
              />
            ) : (
              <div className="w-full h-full rounded-full bg-zinc-950 flex flex-col items-center justify-center text-zinc-300">
                <Camera className="w-6 h-6 text-amber-400" />
                <span className="text-[9px] font-black mt-1">SET PHOTO</span>
              </div>
            )}
            <span className="absolute bottom-0 right-0 w-7 h-7 rounded-full bg-red-600 border-2 border-black flex items-center justify-center">
              <Camera className="w-3.5 h-3.5 text-white" />
            </span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handlePickPhoto}
            className="hidden"
          />

          <span className="text-[10px] font-black tracking-[0.35em] text-amber-400 uppercase mt-3">
            REAL-LIFE VILLAGE & ROOM AR
          </span>
          <h1 className="text-3xl font-black italic tracking-wider mt-0.5">
            LIGHT WAR <span className="text-red-500">STRIKE</span>
          </h1>
          <p className="text-[11px] text-zinc-400 mt-1">
            Har Android / Smartphone par smooth 60 FPS battle
          </p>
        </div>

        {/* Mode Tabs */}
        <div className="grid grid-cols-2 gap-1.5 mt-5 bg-zinc-950/90 p-1 rounded-xl border border-zinc-800">
          <button
            type="button"
            onClick={() => {
              setTab('login');
              setError('');
            }}
            className={`py-2 rounded-lg text-xs font-black tracking-wider transition ${
              tab === 'login' ? 'bg-red-600 text-white shadow-lg' : 'text-zinc-400'
            }`}
          >
            OLD ACCOUNT
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('signup');
              setError('');
            }}
            className={`py-2 rounded-lg text-xs font-black tracking-wider transition ${
              tab === 'signup' ? 'bg-red-600 text-white shadow-lg' : 'text-zinc-400'
            }`}
          >
            NEW SIGN UP
          </button>
        </div>

        {/* LOGIN / SIGNUP / FORGOT FORMS */}
        {tab === 'forgot' ? (
          <form onSubmit={handleForgotReset} className="mt-4 space-y-3">
            <p className="text-xs font-bold text-amber-400 flex items-center gap-1.5">
              <KeyRound className="w-4 h-4" /> Password Reset Karo
            </p>
            <div className="relative">
              <Mail className="w-4 h-4 text-zinc-500 absolute left-3.5 top-3.5" />
              <input
                type="text"
                placeholder="Purana Email ya Username dalo"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl pl-10 pr-3.5 py-2.5 text-sm outline-none focus:border-red-500"
              />
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-zinc-500 absolute left-3.5 top-3.5" />
              <input
                type="password"
                placeholder="Naya Password set karo"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl pl-10 pr-3.5 py-2.5 text-sm outline-none focus:border-red-500"
              />
            </div>
            {error && <p className="text-xs text-red-400 font-bold">{error}</p>}
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setTab('login')}
                className="px-4 py-3 rounded-xl bg-zinc-900 border border-zinc-700 text-xs font-black"
              >
                BACK
              </button>
              <button
                type="submit"
                className="flex-1 py-3 rounded-xl bg-amber-400 text-black font-black text-xs tracking-wider"
              >
                RESET PASSWORD
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={tab === 'login' ? handleLogin : handleSignup} className="mt-4 space-y-3">
            {tab === 'signup' && (
              <div className="relative">
                <Mail className="w-4 h-4 text-zinc-500 absolute left-3.5 top-3.5" />
                <input
                  type="email"
                  placeholder="Email / Gmail ID"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl pl-10 pr-3.5 py-2.5 text-sm outline-none focus:border-red-500"
                />
              </div>
            )}

            <div className="relative">
              <User className="w-4 h-4 text-zinc-500 absolute left-3.5 top-3.5" />
              <input
                type="text"
                placeholder={tab === 'login' ? 'Username ya Email' : 'Gaming Username'}
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl pl-10 pr-3.5 py-2.5 text-sm outline-none focus:border-red-500"
              />
            </div>

            <div className="relative">
              <Lock className="w-4 h-4 text-zinc-500 absolute left-3.5 top-3.5" />
              <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl pl-10 pr-3.5 py-2.5 text-sm outline-none focus:border-red-500"
              />
            </div>

            {tab === 'login' && (
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    setTab('forgot');
                    setError('');
                  }}
                  className="text-[11px] font-bold text-amber-400 hover:underline"
                >
                  Forgot Password?
                </button>
              </div>
            )}

            {error && <p className="text-xs text-red-400 font-bold">{error}</p>}
            {successMsg && (
              <p className="text-xs text-emerald-400 font-bold flex items-center gap-1">
                <ShieldCheck className="w-4 h-4" /> {successMsg}
              </p>
            )}

            <button
              type="submit"
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-red-700 via-red-600 to-orange-600 text-white font-black text-sm tracking-widest shadow-[0_0_25px_rgba(220,38,38,0.6)] active:scale-95 transition"
            >
              {tab === 'login' ? 'ENTER BATTLE LOBBY' : 'CREATE ACCOUNT + GET UID'}
            </button>
          </form>
        )}

        <div className="my-4 flex items-center gap-3 text-[10px] text-zinc-500">
          <div className="h-[1px] flex-1 bg-zinc-800" />
          OR
          <div className="h-[1px] flex-1 bg-zinc-800" />
        </div>

        <button
          type="button"
          onClick={handleGoogleContinue}
          className="w-full py-2.5 rounded-xl bg-white hover:bg-zinc-100 text-black font-extrabold text-xs flex items-center justify-center gap-2 active:scale-95 transition"
        >
          <span className="text-red-600 font-black text-base">G</span> Continue with Google / Gmail
        </button>
      </motion.div>
    </div>
  );
}
