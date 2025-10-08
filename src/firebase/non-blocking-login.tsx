'use client';
import {
  Auth, // Import Auth type for type hinting
  signInAnonymously,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  setPersistence,
  browserSessionPersistence,
  // Assume getAuth and app are initialized elsewhere
} from 'firebase/auth';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

/** Initiate anonymous sign-in (non-blocking). */
export function initiateAnonymousSignIn(authInstance: Auth): void {
  // CRITICAL: Call signInAnonymously directly. Do NOT use 'await signInAnonymously(...)'.
  signInAnonymously(authInstance).catch((error) => {
    console.error("Anonymous sign-in failed:", error);
    // Optionally, you can emit a custom event or handle the error in another way.
  });
}

/** Initiate email/password sign-up (non-blocking). */
export function initiateEmailSignUp(authInstance: Auth, email: string, password: string): void {
  // CRITICAL: Call createUserWithEmailAndPassword directly. Do NOT use 'await createUserWithEmailAndPassword(...)'.
  createUserWithEmailAndPassword(authInstance, email, password).catch((error) => {
    console.error("Email sign-up failed:", error);
    // Here you could emit an error to be displayed in the UI, for example
    // errorEmitter.emit('auth-error', { message: error.message });
  });
}

/** Initiate email/password sign-in (non-blocking). */
export function initiateEmailSignIn(authInstance: Auth, email: string, password: string): void {
  // Set persistence to session before signing in.
  setPersistence(authInstance, browserSessionPersistence)
    .then(() => {
      // CRITICAL: Call signInWithEmailAndPassword directly. Do NOT use 'await signInWithEmailAndPassword(...)'.
      signInWithEmailAndPassword(authInstance, email, password).catch((error) => {
        console.error("Email sign-in failed:", error);
        // Handle failed sign-in attempt, maybe show a toast or update UI state
        // errorEmitter.emit('auth-error', { message: 'Invalid credentials. Please try again.' });
      });
    })
    .catch((error) => {
      console.error("Error setting auth persistence:", error);
    });
}
