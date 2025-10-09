// hooks/use-firebase-client.ts
'use client';

import { useState, useEffect } from 'react';
import { getApps, initializeApp } from 'firebase/app';
import { getFirestore, Firestore } from 'firebase/firestore';
import { getAuth, Auth } from 'firebase/auth';

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

// Initialize Firebase only once
const getFirebaseApp = () => {
  if (typeof window === 'undefined') return null; // Don't initialize on server
  return getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
};

export function useFirestore(): Firestore | null {
  const [db, setDb] = useState<Firestore | null>(null);

  useEffect(() => {
    const app = getFirebaseApp();
    if (app) {
      setDb(getFirestore(app));
    }
  }, []);

  return db;
}

export function useAuth(): Auth | null {
  const [auth, setAuth] = useState<Auth | null>(null);

  useEffect(() => {
    const app = getFirebaseApp();
    if (app) {
      setAuth(getAuth(app));
    }
  }, []);

  return auth;
}