'use client';
import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { getFirestore, Firestore } from 'firebase/firestore';
import { getAuth, Auth } from 'firebase/auth';
import { useMemo } from 'react';
import { firebaseConfig } from '@/firebase/config';

interface FirebaseClientServices {
  app: FirebaseApp;
  db: Firestore;
  auth: Auth;
}

// This function handles client-side Firebase initialization.
// It's safe to call multiple times, as it checks if an app is already initialized.
function getFirebaseClientServices(): FirebaseClientServices {
    const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
    const db = getFirestore(app);
    const auth = getAuth(app);
    return { app, db, auth };
}


/**
 * React hook to get initialized client-side Firebase services.
 * This hook ensures that Firebase is initialized only once on the client
 * and provides stable instances of the services.
 * 
 * @returns {FirebaseClientServices} An object containing the Firebase app, Firestore, and Auth instances.
 */
export function useFirebaseClient(): FirebaseClientServices {
    const services = useMemo(() => {
        // Ensure this only runs on the client
        if (typeof window === 'undefined') {
            // On the server, we return a non-functional placeholder.
            // This case should ideally not be hit if used in client components.
            return null;
        }
        return getFirebaseClientServices();
    }, []);

    if (!services) {
        // This will only happen on the server, and will be replaced by the
        // client-side execution of the hook.
        // We throw an error if anyone tries to actually use this on the server.
        return new Proxy({} as FirebaseClientServices, {
            get: () => {
                throw new Error("useFirebaseClient hook cannot be used on the server.");
            }
        });
    }

    return services;
}
