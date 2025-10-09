
'use client';

import { firebaseConfig } from '@/firebase/config';
import { initializeApp, getApps, getApp, type FirebaseApp } from 'firebase/app';
import { getAuth, type Auth } from 'firebase/auth';
import { getFirestore, type Firestore } from 'firebase/firestore';

let firebaseApp: FirebaseApp;
let auth: Auth;
let firestore: Firestore;

// This function handles client-side Firebase initialization.
// It's safe to call multiple times, as it checks if an app is already initialized.
function initializeClientFirebase() {
  if (typeof window !== 'undefined') {
    if (!getApps().length) {
      // Initialize a new app if one doesn't exist
      firebaseApp = initializeApp(firebaseConfig);
    } else {
      // Use the existing app
      firebaseApp = getApp();
    }
    auth = getAuth(firebaseApp);
    firestore = getFirestore(firebaseApp);
  }
}

// Immediately initialize on the client
initializeClientFirebase();

// Export a function to get the initialized services.
// On the server, these will be undefined, which is handled by the providers.
export function initializeFirebase() {
  return { firebaseApp, auth, firestore };
}

// Export hooks and providers
export * from './provider';
export * from './client-provider';
export * from './firestore/use-collection';
export * from './firestore/use-doc';
export * from './auth/use-user';
export * from './non-blocking-updates';
export * from './errors';
export * from './error-emitter';
