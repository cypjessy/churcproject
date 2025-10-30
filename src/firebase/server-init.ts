
import { initializeApp, getApps, getApp, cert } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { getAuth } from 'firebase-admin/auth';

// IMPORTANT: Path to your service account key file
const serviceAccount = process.env.FIREBASE_SERVICE_ACCOUNT_KEY
  ? JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_KEY)
  : undefined;

let firestore: ReturnType<typeof getFirestore>;
let auth: ReturnType<typeof getAuth>;

// Singleton pattern to initialize Firebase Admin SDK
if (!getApps().length) {
    if (!serviceAccount) {
        console.warn("Firebase Admin SDK not initialized: FIREBASE_SERVICE_ACCOUNT_KEY is not set. Server-side Firebase features will not work.");
    } else {
      initializeApp({
        credential: cert(serviceAccount),
      });
    }
}

// Only get firestore and auth if the app was initialized
if (getApps().length > 0) {
    firestore = getFirestore();
    auth = getAuth();
}


export function initializeFirebase() {
  if (!firestore || !auth) {
    throw new Error("Firebase Admin SDK has not been initialized. Please ensure your FIREBASE_SERVICE_ACCOUNT_KEY is set in your environment variables.");
  }
  return { firestore, auth };
}
