'use client';

import { initializeApp, getApps } from 'firebase/app';
import { getDatabase } from 'firebase/database';

// Firebase Realtime Database URL baad me yahan quotes me dalna
const DATABASE_URL = '';

let db = null;

if (DATABASE_URL && DATABASE_URL.startsWith('https://')) {
  const app = getApps().length
    ? getApps()[0]
    : initializeApp({ databaseURL: DATABASE_URL });
  db = getDatabase(app);
}

export { db };
